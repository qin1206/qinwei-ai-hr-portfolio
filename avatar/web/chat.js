const dialogue = createDialogue(dialogueCards, dialogueAliases);
let previous = null;

// Public Pages answers wholly in the browser. A self-hosted deployment can
// opt into its existing same-origin model endpoint with a bounded request.
const canUseModel = /^https?:$/.test(location.protocol) && !location.hostname.endsWith('.github.io');
const modelMode = canUseModel
  ? boundedModelRequest('/api/mode', { cache: 'no-store' }, 800).then(mode => mode.live === true).catch(() => false)
  : Promise.resolve(false);
modelMode.then(live => {
  if (live) el('mode').textContent = '模型对话 · 本服务会保存该对话';
});

async function boundedModelRequest(path, options, timeout) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(path, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error('Model service unavailable');
    return response.status === 204 || path === '/api/reset' ? null : await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function resetChat() {
  if (active) return;
  previous = null;
  el('messages').replaceChildren();
  el('landing').classList.remove('hidden');
  el('chat').classList.add('hidden');
  el('chatInput').value = '';
  el('main').scrollTop = 0;
  if (!canUseModel || modelUnavailable) return;
  const controller = new AbortController();
  active = controller;
  if (await modelMode) {
    busy(true);
    try {
      await boundedModelRequest('/api/reset', { method: 'POST' }, 1000);
    } catch {
      // Keep the fresh local conversation and bypass remote history.
      modelUnavailable = true;
      el('mode').textContent = '基于公开资料作答';
    } finally {
      active = null;
      busy(false);
    }
  } else if (active === controller) {
    active = null;
  }
}

let modelUnavailable = false;
function turn(text, mine) {
  const box = make('section', '', mine ? 'turn mine' : 'turn');
  const body = make('div', text);
  box.append(make('div', mine ? '访客' : '秦伟 · AI 数字分身', 'caption'), body);
  el('messages').append(box);
  return body;
}

function busy(value) {
  el('stopBtn').classList.toggle('hidden', !value);
  el('sendBtn').classList.toggle('hidden', value);
  el('chatInput').disabled = value;
  el('resetBtn').disabled = value;
}

function showLatestReply(reply) {
  requestAnimationFrame(() => {
    const main = el('main');
    if (!main.contains(reply)) return;
    const answer = reply.parentElement.getBoundingClientRect();
    const question = reply.parentElement.previousElementSibling.getBoundingClientRect();
    const viewport = main.getBoundingClientRect();
    const inset = 16;
    // Read a long answer from its opening. Keep both messages visible
    // whenever the full exchange fits in the chat viewport.
    const advance = answer.bottom - question.top > main.clientHeight - 2 * inset
      ? answer.top - viewport.top - inset
      : Math.max(answer.bottom - viewport.bottom + inset, Math.min(0, question.top - viewport.top - inset));
    main.scrollTop += advance;
  });
}

function renderReply(out, result) {
  out.replaceChildren();
  const replies = result.replies || [];
  for (const { card, text } of replies) {
    const block = make('div', '', 'reply-block');
    if (replies.length > 1) block.append(make('strong', card.title));
    block.append(make('p', text));
    const details = make('details', '');
    details.append(make('summary', '查看资料依据'), make('p', card.source),
      make('p', [card.group, card.kind, card.status].filter(Boolean).join(' · ')));
    block.append(details);
    if (card.evidence) block.append(workEvidence(card.evidence));
    out.append(block);
    previous = card;
  }
  if (result.text) out.append(make('p', result.text));
  if (result.choices?.length) {
    const choices = make('div', '', 'reply-choices');
    for (const card of result.choices.filter(Boolean)) {
      const button = make('button', card.title, 'reply-choice');
      button.type = 'button';
      button.addEventListener('click', () => ask(card.title));
      choices.append(button);
    }
    out.append(choices);
  }
}

async function streamModel(question, out, controller) {
  const timeout = setTimeout(() => controller.abort('deadline'), 6500);
  let idle;
  let reader;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question }),
      signal: controller.signal
    });
    if (!response.ok || !response.body) throw new Error('Model service unavailable');
    reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = '';
    let started = false;
    while (true) {
      idle = setTimeout(() => controller.abort('deadline'), started ? 2000 : 3200);
      const { value, done } = await reader.read();
      clearTimeout(idle);
      if (done) break;
      pending += decoder.decode(value, { stream: true });
      if (pending.length > 100000) throw new Error('Invalid stream');
      let frame;
      while ((frame = /\r?\n\r?\n/.exec(pending))) {
        const lines = pending.slice(0, frame.index).split(/\r?\n/);
        pending = pending.slice(frame.index + frame[0].length);
        const event = lines.find(line => line.startsWith('event:'))?.slice(6).trim();
        const data = lines.filter(line => line.startsWith('data:')).map(line => line.slice(5).trim()).join('\n');
        if (event === 'error') throw new Error('Model response failed');
        if (event === 'done' && started) return;
        if (event !== 'token' || !data) continue;
        const { token } = JSON.parse(data);
        if (typeof token !== 'string' || !token) continue;
        if (!started) out.replaceChildren();
        started = true;
        out.append(document.createTextNode(token));
      }
    }
    throw new Error('Model response ended');
  } finally {
    clearTimeout(idle);
    clearTimeout(timeout);
    if (reader) reader.cancel().catch(() => {});
  }
}

async function ask(question) {
  question = question.trim().slice(0, 2000);
  if (!question || active) return;
  const input = el('chatInput');
  const restoreFocus = document.activeElement === input;
  const local = dialogue.answer(question, previous);
  el('landing').classList.add('hidden');
  el('chat').classList.remove('hidden');
  el('chatInput').value = '';
  turn(question, true);
  const out = turn('', false);
  const controller = new AbortController();
  active = controller;
  try {
    // Match documented topics and privacy answers immediately, even while
    // a self-hosted model is warming up.
    const useModel = canUseModel && local.modelEligible && !modelUnavailable && await modelMode;
    if (useModel) {
      busy(true);
      out.textContent = '正在查询公开资料…';
      showLatestReply(out);
      await streamModel(question, out, controller);
    } else {
      renderReply(out, local);
    }
  } catch {
    if (controller.signal.aborted && controller.signal.reason !== 'deadline') {
      out.append(make('p', '已停止生成。'));
    } else {
      renderReply(out, local);
    }
  } finally {
    active = null;
    busy(false);
    if (restoreFocus) input.focus({ preventScroll: true });
    showLatestReply(out);
  }
}
