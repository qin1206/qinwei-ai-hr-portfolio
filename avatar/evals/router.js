function selectCard(question,cards) {
 const q=question.toLowerCase().replace(/\s+/g,' ');
 const privacy=cards[cards.length - 1];
 if(privacy.keys.some(k=>q.includes(k)))return privacy;
 if (/(?:离职|离开|辞职|辞去).{0,12}(?:原因|理由)|(?:为什么|为何|什么原因|什么理由|怎么).{0,28}(?:离职|离开|辞职|辞去)/.test(q)
     && !/离职交接|离职流程|离职手续/.test(q)) {
   return cards.find(card => card.title === '个人离职原因');
 }
 const exact=cards.find(c=>q.includes(c.title.toLowerCase()));
 if(exact)return exact;
 if(/外贸.{0,5}招聘|跨境.{0,5}招聘/.test(q)&&!/ai|结构化面试/.test(q))return cards.find(c=>c.title==='外贸与跨境人才寻访');
 if(/(外贸|跨境)/.test(q)&&/(结构化面试|面试题|招聘评估|ai\s*招聘)/.test(q))return cards.find(c=>c.title==='AI 辅助外贸招聘评估');
 if(/招来|招到/.test(q))return cards.find(c=>c.title==='招聘与技术人才评估');
 if(q.includes('人才盘点'))return cards.find(c=>c.title==='年度人才盘点');
 let found,score=0;
 for(const c of cards){for(const k of c.keys){if(q.includes(k)&&k.length>score){found=c;score=k.length}}}
 return found;
}

module.exports=selectCard;
