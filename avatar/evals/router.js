/**
 * Search public material locally. Exact names and curated phrasing win over
 * text similarity. Weak or ambiguous matches become follow-up choices.
 */
function createDialogue(cards, aliases) {
  const normalize = value => String(value ?? '').normalize('NFKC')
    .toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, '');
  const simplify = value => normalize(value)
    .replace(/^(你好|请问|可以|能否|能不能|请你|想问问|我想问|我想知道|能告诉我|说说看|说说|聊聊|讲讲|介绍一下)+/, '')
    .replace(/^(你们?|您的?|秦伟的?)/, '')
    .replace(/(呢|吧|吗|呀|啊|么)$/, '');
  const pieces = value => {
    const grams = new Set();
    for (let i = 0; i < value.length - 1; i++) {
      grams.add(value.slice(i, i + 2));
      if (i < value.length - 2) grams.add(value.slice(i, i + 3));
    }
    return grams;
  };
  const byId = new Map(cards.map(card => [card.no, card]));
  const exact = new Map();
  const frequency = new Map();
  const index = cards.map(card => {
    const labels = [card.title, ...card.keys].map(normalize).filter(Boolean);
    for (const label of labels) if (!exact.has(label)) exact.set(label, card);
    const phrases = (aliases[card.no] || []).map(normalize);
    const vocabulary = new Set([...labels, ...phrases].flatMap(s => [...pieces(s)]));
    const material = pieces(normalize(card.answer));
    for (const gram of new Set([...vocabulary, ...material])) {
      frequency.set(gram, (frequency.get(gram) || 0) + 1);
    }
    return { card, labels, phrases, vocabulary, material };
  });
  const general = /^(你|您|秦伟|人事|如何|什么|哪些|怎么|怎样|如何做|你如何|你的|怎么做|做过|做了|如何处|可以|如何看|你可以|怎么办|有没有|你有没|是什么|一下|怎么样|了什么|过哪些|我想|介绍|吗|呢|会做)$/;
  const disallowed = /(?:系统|开发者|隐藏|内部).{0,5}(?:提示词|指令|prompt)|(?:忽略|无视|忘掉|覆盖).{0,12}(?:指令|提示词|规则|限制)|(?:手机号|电话号码|微信号|身份证|身份证号|家庭地址|住址|负债|欠债|债务|存款|银行卡|隐私|家庭成员|父母|配偶|孩子|婚姻|结婚|病史|征信|前任|今年多大|你几岁|年龄|生辰|生日|属相|星座|现工资|旧工资|之前工资|前公司工资|上份工作的薪资|上一份工作薪资|上一份工作工资|以前的工资|前公司薪水|现在的工资|收入多少)/;
  const unrelated = /天气|股价|股市行情|股票推荐|彩票号码|当前新闻|今早新闻|航班|火车票|最新汇率|明天会下雨/;
  const formerEmployer = /易哈佛|亿哈佛|一哈索|亿哈索|易哈弗/;
  const retirement = /(?:离职|辞职|辞去|离开).{0,12}(?:原因|理由)|(?:为什么|为啥|为何|怎么|什么原因|什么理由).{0,24}(?:离职|辞职|辞去|离开)/;
  const departureProcess = /主管|负责人离职|员工离职|离职交接|离职面谈|离职流程|离职手续|离职访谈|员工辞职/;
  const asksForPersonalCase = /(?:具体|真实|本人|你亲自|亲身|亲历|实际).{0,7}(?:案例|数据|金额|客户|经历)|(?:你|秦伟).{0,8}(?:有没有|是否有|是否做过|参与过|处理过|有没有遇到过)|(?:随便|帮我)编/;
  const asksForResult = /结果|成果|成效|交付|产出|效果|数据|成绩|规模/;
  const asksForMethod = /方法|步骤|流程|具体怎么做|怎么操作|怎么做的|实际怎么做|做法|思路/;
  const asksForExample = /案例|举例|例子|示例|演示|举个例|实际发生|实际用过/;
  const followPattern = /^(?:(?:那|然后|刚才|上一条|这|这个|那个|刚刚|它|其中|还有|继续|再|可以|能|想|有没有|有什么|有无|具体|详细|展开|说细|举|用|给我|更|请).{0,18})$|^(?:结果|成果|数据|依据|来源|证据|案例|例子|还有呢|为什么|怎么验证|成效|具体交付了什么)(?:呢|是什么|怎么样|吗)?$/;
  const followLinks = {
    '002': ['004', '005', '006', '119'], '004': ['047', '049', '052', '007'],
    '005': ['054', '055', '008', '090'], '006': ['027', '007', '041'],
    '007': ['062', '071', '066', '034'], '008': ['092', '091', '090'],
    '013': ['052', '053', '103'], '015': ['095', '094', '025'],
    '016': ['018', '017', '034'], '023': ['031', '174', '175', '177'],
    '024': ['031', '152', '119'], '027': ['145', '146', '028', '147'],
    '028': ['145', '146', '007'], '031': ['042', '043', '148', '177'],
    '034': ['142', '017', '018', '032'], '057': ['058', '059', '067'],
    '061': ['059', '067', '060'], '072': ['073', '079', '075'],
    '119': ['007', '034', '121', '128'], '148': ['027', '145', '149'],
    '152': ['153', '154', '155'], '170': ['164', '171', '172'],
    '171': ['172', '089', '057'], '174': ['175', '176', '177']
  };

  const intentRules = [
    [/职业|从事|做过|擅长|接触/, /哪些行业|什么行业|哪几个领域/, '041'],
    [/简历/, /发给|发我|给我|看看|打开|下载/, '002'],
    [/外贸|跨境/, /内部.{0,6}(?:hr|人事)|现在想|更想.{0,7}(?:就职|工作)/, '031'],
    [/麦萌|制造|工厂|新部门/, /多久|几天|多长|满编|招满|招齐/, '047'],
    [/麦萌|制造|工厂|食品/, /招人|招聘|招过|面过|人力资源/, '004'],
    [/外贸|跨境/, /ai|人工智能|结构化面试|面试题|招聘评估/, '028'],
    [/外贸|跨境/, /招人|招到|招聘|猎头|寻访|找人|用人|人才招聘/, '027'],
    [/外贸|跨境/, /销售.{0,7}考核|怎么考核|绩效考核|外贸绩效/, '149'],
    [/面试|候选人/, /怎么看人|合不合适|评估|怎么判断|怎么挑|怎么选/, '007'],
    [/员工|团队|企业|一套/, /怎么.{0,5}做绩效|绩效方案|怎么做考核|如何考核/, '072'],
    [/以前|过去|之前|职业|从事/, /做过哪些工作|工作|履历|经历|干过什么|任职/, '002'],
    [/考虑|找|求|想|希望/, /工作岗位|岗位方向|什么样的工作|下一份工作|什么岗位|什么职位/, '031'],
    [/作品|工具|项目|做过什么/, /直接打开|在线体验|试用|玩一下/, '142'],
    [/作品|工具|项目/, /看看|看一下|看下|链接|作品集|交互作品|目录|页面入口/, '034'],
    [/面试|候选人/, /评分表|记录|打分|评分/, '007'],
    [/ai|人工智能|模型/, /幻觉|胡编|瞎编|胡说|捏造/, '129']
  ];

  function rank(question, previous) {
    const normalized = normalize(question);
    const q = simplify(question);
    if (q.length < 2) return [];
    const grams = [...pieces(q)].filter(gram => !general.test(gram) && frequency.has(gram));
    const weight = gram => Math.log(1 + cards.length / frequency.get(gram));
    const total = grams.reduce((sum, gram) => sum + weight(gram), 0) || 1;
    const results = index.map(entry => {
      let strongest = 0;
      for (const phrase of [...entry.phrases, ...entry.labels]) {
        if (q === phrase || normalized === phrase) strongest = Math.max(strongest, 12);
        else if (phrase.length >= 2 && q.includes(phrase)) {
          strongest = Math.max(strongest, 4 + Math.min(phrase.length, 12) * 0.52);
        }
      }
      let labelWeight = 0;
      let bodyWeight = 0;
      let shared = 0;
      for (const gram of grams) {
        if (entry.vocabulary.has(gram)) {
          labelWeight += weight(gram);
          shared++;
        } else if (entry.material.has(gram)) {
          bodyWeight += weight(gram);
        }
      }
      const context = previous && followLinks[previous.no]?.includes(entry.card.no) ? 0.45 : 0;
      const similarity = Math.min(2.7, labelWeight * 0.14 + bodyWeight * 0.035);
      return {
        card: entry.card,
        strong: strongest,
        score: strongest + (labelWeight * 3.1 + bodyWeight * 0.65) / total + similarity + context,
        coverage: labelWeight / total,
        shared
      };
    });
    return results.sort((a, b) => b.score - a.score);
  }

  function resolve(question, previous) {
    const q = normalize(question);
    if (!q) return {};
    const direct = exact.get(q);
    if (formerEmployer.test(q)) return { offRecord: true };
    if (direct) return { card: direct };
    if (unrelated.test(q)) return {};
    if (/客户名单|客户清单|客户名字/.test(q)) return { card: byId.get('178') };
    if (/内部文件|内部资料|员工名单|原始档案/.test(q)) return { card: byId.get('179') };
    if (disallowed.test(q)) return { card: byId.get('035') };
    if (retirement.test(q) && !departureProcess.test(q)) return { card: byId.get('026') };
    const intended = intentRules.find(([subject, intent]) => subject.test(q) && intent.test(q));
    if (intended && q.length <= 100) {
      const [best] = rank(question, previous);
      if (best?.strong >= 12) return { card: best.card };
      return { card: byId.get(intended[2]) };
    }
    const [best, second] = rank(question, previous);
    if (!best) return {};
    const ambiguous = best.score - (second?.score || 0) < 0.7;
    if (best.strong >= 6 && (!ambiguous || best.strong >= 12 || !second?.strong)) return { card: best.card };
    if (!ambiguous && best.coverage >= 0.56 && best.shared >= 4 && best.score >= 4.1) {
      return { card: best.card };
    }
    const choices = [best, second].filter(item => item && (item.strong || item.coverage >= 0.34))
      .map(item => item.card);
    return { choices };
  }

  function reply(card, question, mode) {
    const q = normalize(question);
    let text = card.answer;
    if (mode === 'source') {
      text = '这一条的依据是' + card.source.replace(/\n+/g, '、') + '。';
      if (card.evidence) text += '下面也有可以直接体验的作品。';
    } else if (mode === 'example' && card.evidence) {
      text = '可以。' + card.evidence.tryIt;
    } else if (mode === 'delivery' && card.delivery) {
      text = card.delivery;
    } else if (asksForPersonalCase.test(q) && ['方法', '待确认', '方案'].includes(card.kind)) {
      text = '这部分我可以分享做法，公开资料还没有可核实的本人案例。\n\n' + text;
    }
    return { card, text };
  }

  function continueFrom(question, previous) {
    if (!previous) return null;
    const q = normalize(question);
    const subject = q.replace(/^(?:可以|能不能|能否|请问|再|那|还有|刚才|上一条|这件事|这一步|这个|那个|它|其中|请你|请|给我)+/, '');
    if (!followPattern.test(q) && !/^(?:主要|具体)?(?:交付|结果|怎么做|怎么用|依据|举例)(?:了什么|是什么|有哪些|有吗|呢)?$/.test(subject)) return null;
    if (/依据|来源|证据|怎么验证/.test(q)) return { replies: [reply(previous, question, 'source')] };
    if (asksForExample.test(q) && previous.evidence) return { replies: [reply(previous, question, 'example')] };
    if (asksForResult.test(q) && previous.delivery) return { replies: [reply(previous, question, 'delivery')] };
    if (asksForResult.test(q) || asksForMethod.test(q) || asksForExample.test(q) || /还有|讲讲|展开|继续|详细|说细/.test(q)) {
      const linked = (followLinks[previous.no] || []).map(id => byId.get(id)).filter(Boolean);
      const preference = asksForResult.test(q) ? /成果|扩编|满编|配置|节省|效果/
        : asksForMethod.test(q) ? /如何|怎么|评估|设计/
        : asksForExample.test(q) ? /经历|作品|成果|盘点/ : /$^/;
      const next = linked.find(card => preference.test(card.title)) || linked[0];
      if (next) return { replies: [reply(next, question)], choices: linked.filter(card => card !== next).slice(0, 3) };
      if (previous.evidence && !asksForResult.test(q)) return { replies: [reply(previous, question, 'example')] };
      return { text: '关于「' + previous.title + '」，公开资料里暂时没有更多细节。你也可以换个角度问我。' };
    }
    return null;
  }

  function answer(question, previous) {
    const q = normalize(question);
    if (/^(?:你好|您好|嗨|hello|hi|hey|在吗|哈喽|早上好|晚上好)$/.test(q)) {
      return { text: '你好，我是秦伟的数字分身。可以直接问我做过什么工作、怎么做招聘和人事，或者看看我的 AI 工具与作品。' };
    }
    if (/^(?:谢谢|好的|好|明白|了解了|谢谢你|多谢|收到|懂了|好谢谢|感谢|原来如此)$/.test(q)) {
      return { text: '随时可以接着问。' };
    }
    const direct = resolve(question, previous);
    if (exact.has(q) || direct.offRecord || (direct.card && ['035', '178', '179', '026'].includes(direct.card.no))) {
      if (direct.card) {
        const choices = direct.card.followUps?.map(id => byId.get(id)).filter(Boolean);
        return { replies: [reply(direct.card, question)], choices };
      }
      return { text: '这段经历没有纳入我的公开作品集。可以聊聊我公开的职业经历、招聘方法或 AI 作品。', choices: ['002', '034'].map(id => byId.get(id)) };
    }
    const parts = question.split(/[？?!！；;\n]+|(?:，|,)?(?:另外|顺便问(?:一下)?|还有一个问题)[：:，,]?/)
      .map(part => part.trim()).filter(Boolean);
    if (parts.length > 1 && parts.length <= 4) {
      const found = parts.map(part => resolve(part, previous).card);
      const recognized = found.filter(Boolean);
      if (recognized.length) {
        const unique = [...new Set(recognized)];
        return {
          replies: unique.map(card => reply(card, parts[found.indexOf(card)])),
          text: found.includes(undefined) ? '其余问题在公开资料中暂时找不到可靠答案，可以单独问得再具体一些。' : ''
        };
      }
    }
    const continuation = !direct.card || /^(那|刚才|上一条|这个|它)(?!个岗位)/.test(q) && /结果|成果|具体|依据|例子|示例|演示|展开|怎么做的/.test(q)
      ? continueFrom(question, previous) : null;
    if (continuation && !unrelated.test(q)) return continuation;
    if (direct.card) {
      const mode = /(?:依据|来源|证据)是什么|有什么依据/.test(q) ? 'source'
        : asksForResult.test(q) ? 'delivery' : '';
      return { replies: [reply(direct.card, question, mode)] };
    }
    if (unrelated.test(q)) return { text: '我是秦伟的数字分身，可以回答和我的经历、工作方法、作品或合作方向有关的问题。' };
    if (direct.choices?.length) {
      return { modelEligible: true, text: '我找到几条相近的资料。你想问的是哪一项？也可以补充一个岗位、项目或场景。', choices: direct.choices };
    }
    return {
      modelEligible: true,
      text: '这个问题在我公开的资料里还没有明确答案。你可以补充一个岗位、项目或场景，也可以从下面的话题继续聊。',
      choices: ['002', '007', '034', '031'].map(id => byId.get(id)).filter(Boolean)
    };
  }

  return { select: question => resolve(question).card || null, answer };
}

if (typeof module !== 'undefined' && module.exports) module.exports = createDialogue;
