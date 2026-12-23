// Chat tab: talk to Claude from the panel. The main process runs the Claude Code CLI (src/main/chat.js) with the
// framelly and DaVinci Resolve tools; this file draws the shown conversation as its events arrive
// (window.sa.onChatEvent), the sidebar of all conversations (open, rename, delete, search), the model picker and the
// composer. Markdown is read by chat/format.js and built with createEl (never as HTML).
//
// One message is answered at a time. Every event names its conversation (cid): the shown one is drawn live, another
// one only updates the sidebar and the tab button (busy dot, amber when it waits for an OK).

const CHAT_DRAFT_KEY = 'sa.chat.draft';
const CHAT_MODEL_KEY = 'sa.chat.model';       // the model new chats start with ('' = the user's Claude Code default)
const CHAT_SIDE_KEY = 'sa.chat.side';         // the sidebar is docked open (wide window)
const CHAT_SIDE_DOCK = '(min-width: 760px)';  // narrower: the sidebar slides over the chat (chat-tab.css)
const CHAT_SUGGESTIONS = [
    'What is on this timeline?',
    'Check the subtitles for typos',
    'Run my job prompt on this timeline'
];
// The aliases Claude Code takes for --model: each is the newest model of its family on the user's subscription.
const CHAT_MODELS = [
    { id: '', name: 'Default', about: 'Your Claude Code setting' },
    { id: 'fable', name: 'Fable', about: 'Most capable, for the hardest jobs' },
    { id: 'opus', name: 'Opus', about: 'Deep work and long edits' },
    { id: 'sonnet', name: 'Sonnet', about: 'Smart and quick for everyday work' },
    { id: 'haiku', name: 'Haiku', about: 'Fastest, for quick answers' }
];

const chat = {
    ready: false,
    cli: true,
    project: '',         // the open Resolve project
    id: '',              // the shown conversation
    title: 'New chat',
    saved: false,        // the shown conversation has a message (so it is in the list)
    model: '',           // its model alias
    runningId: '',       // the conversation being answered ('' = none)
    asking: '',          // the conversation waiting for an OK ('' = none)
    list: [],            // [{ id, title, project, model, updated }] newest first
    resolved: {},        // alias -> the model the CLI last reported for it
    search: '',
    live: null,          // { el, body, textEl, text, typing, tools: Map(id -> row) } for the answer being written
    raf: 0,
    minOn: false,
    stick: true
};

// ------------------------------------------------------------------ drawing a conversation

function chatSpanNodes(spans) {
    return spans.map(s => {
        if (s.t === 'b') return createEl('strong', '', s.s);
        if (s.t === 'i') return createEl('em', '', s.s);
        if (s.t === 'code') return createEl('code', 'chat-code', s.s);
        if (s.t === 'link') {
            return createEl('a', { class: 'chat-link', href: s.href, title: s.href, text: s.s,
                onclick: (e) => { e.preventDefault(); window.sa.chat({ op: 'link', url: s.href }); } });      // in the default browser
        }
        return s.s;
    });
}

function chatMarkdown(text) { return chatBlockNodes(chatBlocks(text)); }

// One node per block.
function chatBlockNodes(blocks) {
    return blocks.map(b => {
        if (b.type === 'h') return createEl('div', 'chat-h chat-h' + Math.min(3, b.level), chatSpanNodes(b.spans));
        if (b.type === 'code') return createEl('pre', 'chat-pre', b.text);
        if (b.type === 'hr') return createEl('hr', 'chat-hr');
        if (b.type === 'quote') return createEl('blockquote', 'chat-quote', chatSpanNodes(b.spans));
        if (b.type === 'ul' || b.type === 'ol') {
            return createEl(b.type, { class: 'chat-list', start: b.type === 'ol' && b.start > 1 ? b.start : null },
                b.items.map(it => createEl('li', {}, chatSpanNodes(it))));
        }
        if (b.type === 'table') {
            return createEl('div', 'chat-table-wrap', [createEl('table', 'chat-table',
                b.rows.map((r, i) => createEl('tr', {}, r.map(c => createEl(i ? 'td' : 'th', {}, chatSpanNodes(c))))))]);
        }
        return createEl('p', 'chat-p', chatSpanNodes(b.spans));
    });
}

const CHAT_TOOL_MARK = { run: '', ok: '✓', err: '!', stop: '–' };
function chatToolRow(p) {
    return createEl('div', { class: 'chat-tool ' + (p.state || 'run'), title: p.detail || '' }, [
        createEl('span', 'chat-tool-mark', CHAT_TOOL_MARK[p.state || 'run']),
        createEl('span', 'chat-tool-name', p.label || 'tool'),
        p.detail ? createEl('span', 'chat-tool-detail', p.detail) : null
    ]);
}
function chatSetToolState(row, st) {
    row.classList.remove('run', 'ok', 'err', 'stop');
    row.classList.add(st);
    row.firstChild.textContent = CHAT_TOOL_MARK[st] || '';
}

// A tool that needs the user's OK: what it is, what it would do, and the three answers.
function chatAskCard(ev) {
    const card = createEl('div', { class: 'chat-ask', dataset: { ask: ev.id } });
    const reply = (allow, always) => {
        card.remove();
        window.sa.chat({ op: 'answer', id: ev.id, allow, always });
        chat.asking = '';
        chatSyncBadges();
        chatSetStatus(allow ? 'Claude is working…' : 'Not allowed. Claude goes on without it.', 'busy');
    };
    card.append(
        createEl('div', 'chat-ask-title', ['Claude wants to use ', createEl('b', '', ev.label || ev.tool || 'a tool')]),
        ev.detail ? createEl('pre', 'chat-pre chat-ask-detail', ev.detail) : null,
        createEl('div', 'chat-ask-acts', [
            createEl('button', { class: 'primary', type: 'button', text: 'Allow', onclick: () => reply(true, false) }),
            createEl('button', { type: 'button', text: 'Always in this chat', title: 'Allow ' + (ev.label || ev.tool) + ' for the rest of this conversation', onclick: () => reply(true, true) }),
            createEl('button', { class: 'ghost', type: 'button', text: 'Deny', onclick: () => reply(false, false) })
        ])
    );
    return card;
}

function chatNote(text, bad) { return createEl('div', 'chat-note' + (bad ? ' bad' : ''), text); }

function chatUserEl(text) { return createEl('div', 'chat-msg user', [createEl('div', 'chat-bubble', text)]); }

function chatAssistantEl(msg) {
    const body = createEl('div', 'chat-body');
    let lastText = null;
    for (const p of (msg && msg.parts) || []) {
        if (p.kind === 'text') body.append(lastText = createEl('div', 'chat-text', chatMarkdown(p.text)));
        else if (p.kind === 'tool') { body.append(chatToolRow(p)); lastText = null; }
    }
    if (msg && msg.note) body.append(chatNote(msg.note, !/^Stopped/.test(msg.note)));
    return { el: createEl('div', 'chat-msg assistant', [body]), body, lastText };
}

function chatNearBottom() {
    const box = $('chatScroll');
    return box.scrollHeight - box.scrollTop - box.clientHeight < 80;
}
function chatToBottom(force) {
    const box = $('chatScroll');
    if (force || chat.stick) box.scrollTop = box.scrollHeight;
}

function chatRenderAll(messages, current, asks) {
    const list = $('chatList');
    list.replaceChildren();
    if (chat.raf) { cancelAnimationFrame(chat.raf); chat.raf = 0; }
    for (const m of messages || []) list.append(m.role === 'user' ? chatUserEl(m.text) : chatAssistantEl(m).el);
    chat.live = null;
    if (current) chatOpenLive(current);
    for (const a of asks || []) chatLiveEvent(a);
    chatShowEmpty();
    chatToBottom(true);
}

function chatShowEmpty() {
    const empty = !$('chatList').childElementCount;
    $('chatEmpty').classList.toggle('hidden', !empty || !chat.cli);
    $('chatNoCli').classList.toggle('hidden', chat.cli);
}

// The answer being written: its element, the open text block (a reloaded answer goes on in its last block) and the
// tool rows by id.
function chatOpenLive(msg) {
    const a = chatAssistantEl(msg);
    const parts = (msg && msg.parts) || [];
    const tools = new Map();
    const rows = a.body.querySelectorAll('.chat-tool');
    parts.filter(p => p.kind === 'tool').forEach((p, i) => { if (rows[i]) tools.set(p.id, rows[i]); });
    const last = parts[parts.length - 1];
    const open = last && last.kind === 'text' && last.open && a.lastText;
    const typing = createEl('div', { class: 'chat-typing', 'aria-label': 'Claude is working' }, [createEl('i'), createEl('i'), createEl('i')]);
    a.body.append(typing);
    chat.live = { el: a.el, body: a.body, typing, textEl: open ? a.lastText : null, text: open ? last.text : '', tools };
    $('chatList').append(a.el);
    return chat.live;
}

function chatDrawLiveText() {
    chat.raf = 0;
    const L = chat.live;
    if (!L || !L.textEl) return;
    // Only the blocks that changed since the last redraw (usually the last one) are built again: a long answer costs
    // no more per frame than a short one, and a selection in its finished part stays.
    const blocks = chatBlocks(L.text), sigs = blocks.map(b => JSON.stringify(b));
    const had = L.drawnEl === L.textEl ? L.drawn : [];
    let same = 0;
    while (same < had.length && same < sigs.length && had[same] === sigs[same]) same++;
    while (L.textEl.childNodes.length > same) L.textEl.lastChild.remove();
    L.textEl.append(...chatBlockNodes(blocks.slice(same)));
    L.drawnEl = L.textEl; L.drawn = sigs;
    chatToBottom();
}

// ------------------------------------------------------------------ events from the CLI

function chatOnEvent(ev) {
    if (!ev || !chat.ready) return;
    if (ev.cid && ev.cid !== chat.id) { chatBackgroundEvent(ev); return; }
    chatLiveEvent(ev);
}

// An event of a conversation that is not on screen.
function chatBackgroundEvent(ev) {
    if (ev.type === 'ask') {
        chat.asking = ev.cid;
        chatSyncBadges();
        const s = chat.list.find(c => c.id === ev.cid);
        chatSetStatus('Claude needs your OK in "' + (s ? s.title : 'another chat') + '".', 'ask');
    } else if (ev.type === 'done') {
        chatSetRunning('');
        chatRefreshList();
        chatSetStatus(chatIdleStatus(), '');
    }
}

function chatLiveEvent(ev) {
    if (ev.type === 'init') {
        const off = (ev.servers || []).filter(s => /framelly|resolve/i.test(s.name) && s.status === 'failed').map(s => s.name);
        if (ev.model) { chat.resolved[chat.model] = ev.model; chatDrawModel(); }
        chatSetStatus(off.length ? 'Not connected: ' + off.join(', ') : 'Claude is working…', off.length ? 'bad' : 'busy');
        return;
    }
    const L = chat.live || chatOpenLive(null);
    chat.stick = chatNearBottom();
    if (ev.type === 'text') {
        if (!L.textEl) { L.textEl = createEl('div', 'chat-text'); L.text = ''; L.body.insertBefore(L.textEl, L.typing); }
        L.text += ev.text;
        if (!chat.raf) chat.raf = requestAnimationFrame(chatDrawLiveText);       // at most one redraw of the open block per frame
    } else if (ev.type === 'textEnd') {
        if (chat.raf) { cancelAnimationFrame(chat.raf); chatDrawLiveText(); }
        L.textEl = null;
    } else if (ev.type === 'tool') {
        const row = chatToolRow({ label: ev.label, detail: ev.detail, state: 'run' });
        L.tools.set(ev.id, row);
        L.body.insertBefore(row, L.typing);
        L.textEl = null;
        chatSetStatus(ev.label + '…', 'busy');
        chatToBottom();
    } else if (ev.type === 'toolDone') {
        const row = L.tools.get(ev.id);
        if (row) chatSetToolState(row, ev.ok ? 'ok' : 'err');
        for (const src of ev.images || []) {
            const img = createEl('img', { class: 'chat-img', src, alt: 'Frame from the timeline', onload: () => chatToBottom() });
            L.body.insertBefore(img, L.typing);
        }
        chatSetStatus('Claude is working…', 'busy');
    } else if (ev.type === 'ask') {
        L.body.insertBefore(chatAskCard(ev), L.typing);
        chat.asking = chat.id;
        chatSyncBadges();
        chatSetStatus('Claude needs your OK.', 'ask');
        chatToBottom(true);
    } else if (ev.type === 'done') {
        L.body.querySelectorAll('.chat-ask').forEach(c => c.remove());
        if (chat.raf) { cancelAnimationFrame(chat.raf); chatDrawLiveText(); }
        L.typing.remove();
        L.body.querySelectorAll('.chat-tool.run').forEach(r => chatSetToolState(r, ev.stopped ? 'stop' : 'err'));
        if (ev.note) L.body.append(chatNote(ev.note, !ev.stopped));
        chat.live = null;
        chatSetRunning('');
        const by = ev.model ? ' · ' + chatModelName(ev.model) : '';
        chatSetStatus(ev.stopped ? 'Stopped.' : ev.ok ? (ev.seconds ? 'Done in ' + ev.seconds + ' s' : 'Done') + by + '.' : 'Claude stopped with an error.', ev.ok ? 'ok' : ev.stopped ? '' : 'bad');
        chatRefreshList();
        chatToBottom();
    }
}

// ------------------------------------------------------------------ status, running, badges

function chatSetStatus(msg, kind) { showStatus(msg, kind, { target: 'chatStatus' }); }

// Each conversation belongs to the Resolve project it was started on: the idle status row says which.
function chatIdleStatus() {
    if (chat.runningId && chat.runningId !== chat.id) return 'Claude is answering in another chat.';
    const s = chat.list.find(c => c.id === chat.id);
    const p = s ? s.project : chat.project;
    return p ? 'Project: ' + p : 'No project open in Resolve';
}

function chatSetRunning(id) {
    chat.runningId = id || '';
    if (!chat.runningId) chat.asking = '';
    const here = !!chat.runningId && chat.runningId === chat.id;
    $('tabChat').classList.toggle('running', here);
    $('chatSend').classList.toggle('hidden', here);
    $('chatStop').classList.toggle('hidden', !here);
    chatSyncBadges();
    chatSyncSend();
}

// The tab button: a dot while Claude works (amber when it waits for an OK); the sidebar marks the same conversation.
function chatSyncBadges() {
    $('tabBtnChat').classList.toggle('busy', !!chat.runningId);
    $('tabBtnChat').classList.toggle('asking', !!chat.asking);
    $('chatSideBtn').classList.toggle('busy', !!chat.runningId && chat.runningId !== chat.id);
    for (const el of $('chatHist').querySelectorAll('.chat-hist-item')) {
        el.classList.toggle('busy', el.dataset.id === chat.runningId);
        el.classList.toggle('asking', el.dataset.id === chat.asking);
    }
}

function chatSyncSend() {
    $('chatSend').disabled = !!chat.runningId || !chat.cli || !$('chatInput').value.trim();
}

// ------------------------------------------------------------------ the shown conversation

// Draws what chat.js view() returned: the conversation, the list and the models.
function chatApply(r) {
    if (!r || r.ok === false || !r.convo) { chatSetStatus((r && r.error) || 'Chat is not available.', 'bad'); return; }
    chat.cli = !!r.cli;
    chat.project = r.project || '';
    chat.id = r.convo.id;
    chat.title = r.convo.title || 'New chat';
    chat.saved = !!r.convo.saved;
    chat.model = r.convo.model || '';
    chat.list = r.list || [];
    chat.resolved = r.resolved || {};
    if (!r.running) chat.asking = '';
    else if ((r.asks || []).length) chat.asking = r.convo.id;
    chatRenderAll(r.convo.messages, r.current, r.asks);
    chatSetRunning(r.running ? r.runningId : '');
    chatDrawTitle();
    chatDrawModel();
    chatDrawList();
    if (!(r.asks || []).length) {
        const here = r.running && r.runningId === chat.id;
        chatSetStatus(!chat.cli ? '' : here ? 'Claude is working…' : chatIdleStatus(), here ? 'busy' : '');
    }
}

function chatDrawTitle() {
    $('chatTitle').textContent = chat.title;
    $('chatTitle').disabled = !chat.saved;
}

async function chatLoad() {
    chatApply(await window.sa.chat({ op: 'state', model: store.get(CHAT_MODEL_KEY) || '' }));
}

async function chatOpen(id) {
    if (chatNarrow()) chatSide(false);
    if (id === chat.id) return;
    chatApply(await window.sa.chat({ op: 'open', id }));
    $('chatInput').focus();
}

async function chatNewChat() {
    if (chatNarrow()) chatSide(false);
    chatApply(await window.sa.chat({ op: 'new', model: store.get(CHAT_MODEL_KEY) || '' }));
    chatSetStatus('New chat.', '');
    $('chatInput').focus();
}

async function chatRefreshList() {
    const r = await window.sa.chat({ op: 'list' });
    if (!r || !Array.isArray(r.list)) return;
    chat.list = r.list;
    if (!r.running) chat.runningId = '';
    const s = chat.list.find(c => c.id === chat.id);
    if (s) { chat.saved = true; chat.title = s.title; chatDrawTitle(); }
    chatDrawList();
    chatSyncBadges();
}

// ------------------------------------------------------------------ sidebar: every conversation

function chatNarrow() { return !window.matchMedia(CHAT_SIDE_DOCK).matches; }

function chatSide(open) {
    $('tabChat').classList.toggle('side-open', !!open);
    $('chatSideBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!chatNarrow()) store.setFlag(CHAT_SIDE_KEY, !!open);
    if (open && chatNarrow()) setTimeout(() => $('chatSearch').focus(), 0);
}

function chatDrawList() {
    const box = $('chatHist');
    box.replaceChildren();
    const q = chat.search.trim().toLowerCase();
    const items = chat.list.filter(s => !q || (s.title + ' ' + s.project).toLowerCase().includes(q));
    if (!items.length) { box.append(createEl('div', 'chat-hist-empty', q ? 'No chats match.' : 'No chats yet.')); return; }
    const now = Date.now();
    let group = '';
    for (const s of items) {
        const g = chatWhenGroup(s.updated, now);
        if (g !== group) { group = g; box.append(createEl('div', 'chat-hist-group', g)); }
        box.append(chatHistItem(s));
    }
    chatSyncBadges();
}

function chatHistItem(s) {
    const title = createEl('span', 'chat-hist-title', s.title);
    const item = createEl('div', { class: 'chat-hist-item' + (s.id === chat.id ? ' on' : ''), role: 'listitem', dataset: { id: s.id } }, [
        createEl('button', { class: 'chat-hist-open', type: 'button', title: s.title + (s.project ? '\n' + s.project : ''), onclick: () => chatOpen(s.id) }, [
            title,
            createEl('span', 'chat-hist-proj', s.project || 'No project')
        ]),
        createEl('button', { class: 'chat-hist-more', type: 'button', 'aria-label': 'Rename or delete', title: 'Rename or delete',
            onclick: (e) => { e.stopPropagation(); chatItemMenu(e.currentTarget, s, title); } }, '⋯')
    ]);
    return item;
}

// Rename / Delete for a conversation (its ⋯ in the sidebar, or the title in the header).
function chatItemMenu(anchor, s, titleEl) {
    openPop(anchor, 'pop-menu', (pop) => {
        pop.setAttribute('role', 'menu');
        pop.append(
            createEl('button', { class: 'pop-item', type: 'button', role: 'menuitem', onclick: () => { closePop(); chatRename(titleEl, s); } }, [createEl('span', 'pop-label', 'Rename')]),
            createEl('button', { class: 'pop-item danger', type: 'button', role: 'menuitem', onclick: () => { closePop(); chatDelete(anchor, s); } }, [createEl('span', 'pop-label', 'Delete')])
        );
    });
}

// The title becomes a text box: Enter or leaving it saves, Esc keeps the old title.
function chatRename(titleEl, s) {
    const input = createEl('input', { class: 'chat-rename', type: 'text', value: s.title, 'aria-label': 'Chat name', spellcheck: 'false' });
    let done = false;
    const end = async (save) => {
        if (done) return;
        done = true;
        const t = input.value.trim();
        input.replaceWith(titleEl);
        if (!save || !t || t === s.title) return;
        titleEl.textContent = t;
        const r = await window.sa.chat({ op: 'rename', id: s.id, title: t });
        if (r && r.ok) {
            chat.list = r.list || chat.list;
            if (s.id === chat.id) { chat.title = t; chatDrawTitle(); }
            chatDrawList();
        }
    };
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); end(true); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); }
    });
    input.addEventListener('blur', () => end(true));
    input.addEventListener('click', (e) => e.stopPropagation());
    titleEl.replaceWith(input);
    input.focus();
    input.select();
}

function chatDelete(anchor, s) {
    openConfirmPop(anchor, {
        title: 'Delete this chat?',
        message: '"' + s.title + '" is removed from this computer.' + (s.id === chat.runningId ? ' Claude stops answering it.' : ''),
        confirmText: 'Delete',
        onConfirm: async () => {
            const shown = s.id === chat.id;
            const r = await window.sa.chat({ op: 'delete', id: s.id });
            if (shown) { chatApply(r); chatSetStatus('Chat deleted.', ''); return; }
            if (!r || !r.list) return;
            chat.list = r.list;
            if (!r.running) chatSetRunning('');
            chatDrawList();
        }
    });
}

// ------------------------------------------------------------------ the model

function chatModelLabel(id) {
    const m = CHAT_MODELS.find(x => x.id === id);
    const real = chat.resolved[id || ''];
    if (m && m.id && real) return chatModelName(real);
    return m ? m.name : id;
}

function chatDrawModel() {
    $('chatModelName').textContent = chatModelLabel(chat.model);
    const real = chat.resolved[chat.model || ''];
    $('chatModel').title = 'Model for this chat' + (real ? ': ' + real : '');
}

function chatModelMenu() {
    openPop($('chatModel'), 'pop-menu chat-model-pop', (pop) => {
        pop.setAttribute('role', 'menu');
        pop.append(createEl('div', 'pop-title', 'Model'));
        for (const m of CHAT_MODELS) {
            const real = chat.resolved[m.id];
            pop.append(createEl('button', { class: 'pop-item chat-model-item' + (m.id === chat.model ? ' on' : ''), type: 'button', role: 'menuitemradio',
                'aria-checked': m.id === chat.model ? 'true' : 'false', onclick: () => { closePop(); chatPickModel(m.id); } }, [
                createEl('span', 'pop-check', m.id === chat.model ? '✓' : ''),
                createEl('span', 'chat-model-text', [
                    createEl('span', 'chat-model-line', [createEl('b', '', m.name), real ? createEl('span', 'chat-model-real', chatModelName(real)) : null]),
                    createEl('span', 'chat-model-about', m.about)
                ])
            ]));
        }
        pop.append(createEl('div', 'chat-model-note', 'Used from the next message. The list follows your Claude subscription.'));
    });
}

function chatPickModel(id) {
    chat.model = id;
    store.set(CHAT_MODEL_KEY, id);          // new chats start with it too
    window.sa.chat({ op: 'model', model: id });
    chatDrawModel();
    $('chatInput').focus();
}

// ------------------------------------------------------------------ composer

// The box grows with what is typed, up to the cap its CSS sets (then it scrolls).
function chatGrowInput() {
    const ta = $('chatInput');
    if (!ta.offsetParent) return;                 // the tab is hidden: nothing to measure
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 2 + 'px';
}

async function chatSubmit() {
    const ta = $('chatInput');
    const text = ta.value.trim();
    if (!text || chat.runningId || !chat.cli) return;
    $('chatList').append(chatUserEl(text));
    ta.value = '';
    store.remove(CHAT_DRAFT_KEY);
    chatGrowInput();
    chatSetRunning(chat.id);
    chatShowEmpty();
    chat.stick = true;
    chatOpenLive(null);
    chatToBottom(true);
    chatSetStatus('Starting Claude…', 'busy');
    const r = await window.sa.chat({ op: 'send', text, id: chat.id, model: chat.model });
    if (!r || r.ok === false || r.error) {
        const msg = (r && r.error) || 'The message could not be sent.';
        if (chat.live) { chat.live.typing.remove(); chat.live.body.append(chatNote(msg, true)); chat.live = null; }
        chatSetRunning('');
        chatSetStatus(msg, 'bad');
        if (r && r.noCli) { chat.cli = false; chatShowEmpty(); chatSyncSend(); }
        return;
    }
    if (!chat.saved) { chat.saved = true; chat.title = r.title || chat.title; chatDrawTitle(); }
    chatRefreshList();
}

// ------------------------------------------------------------------ the tab

// While the Chat tab is shown the window has a larger smallest size (src/main/chat.js chatMinSize).
function chatApplyMinSize() {
    const on = document.body.classList.contains('tab-chat');
    $('tabBtnChat').classList.toggle('on', on);
    if (on === chat.minOn) return;
    chat.minOn = on;
    window.sa.chat({ op: 'minSize', on });
    if (!on) { closePop(); return; }
    chatGrowInput(); chatToBottom(true); setTimeout(() => $('chatInput').focus(), 0);
    if (!chat.runningId) chatLoad();        // the project may have changed since the tab was last shown
}

function initChatTab() {
    if (!$('tabChat') || !window.sa.chat) return;
    const ta = $('chatInput');
    ta.value = store.get(CHAT_DRAFT_KEY) || '';
    ta.addEventListener('input', () => { store.set(CHAT_DRAFT_KEY, ta.value); chatGrowInput(); chatSyncSend(); });
    ta.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); chatSubmit(); }
    });
    $('chatSend').addEventListener('click', chatSubmit);
    $('chatStop').addEventListener('click', () => { chatSetStatus('Stopping…', 'busy'); window.sa.chat({ op: 'stop' }); });
    $('chatNew').addEventListener('click', chatNewChat);
    $('chatSideNew').addEventListener('click', chatNewChat);
    $('chatRetry').addEventListener('click', chatLoad);
    $('chatModel').addEventListener('click', (e) => { e.stopPropagation(); chatModelMenu(); });
    $('chatTitle').addEventListener('click', (e) => {
        e.stopPropagation();
        const s = chat.list.find(c => c.id === chat.id);
        if (s) chatItemMenu(e.currentTarget, s, e.currentTarget);
    });

    // the sidebar: docked on a wide window (open as last left), sliding over the chat on a narrow one
    $('chatSideBtn').addEventListener('click', () => chatSide(!$('tabChat').classList.contains('side-open')));
    $('chatSideClose').addEventListener('click', () => chatSide(false));
    $('chatShade').addEventListener('click', () => chatSide(false));
    $('chatSearch').addEventListener('input', (e) => { chat.search = e.target.value; chatDrawList(); });
    $('chatSearch').addEventListener('keydown', (e) => { if (e.key === 'Escape' && chatNarrow()) chatSide(false); });
    const dock = window.matchMedia(CHAT_SIDE_DOCK);
    const follow = () => chatSide(dock.matches ? store.flag(CHAT_SIDE_KEY, true) : false);
    dock.addEventListener('change', follow);
    follow();

    for (const s of CHAT_SUGGESTIONS) {
        $('chatSuggest').append(createEl('button', { class: 'chat-chip', type: 'button', text: s, onclick: () => { ta.value = s; chatGrowInput(); chatSyncSend(); ta.focus(); } }));
    }
    $('chatScroll').addEventListener('scroll', () => { chat.stick = chatNearBottom(); }, { passive: true });
    window.sa.onChatEvent(chatOnEvent);

    // The tab bar (core/bootstrap.js setTab) only swaps the body's tab-* class: this tab follows that class.
    new MutationObserver(chatApplyMinSize).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    // window.js puts the usual minimum back when the window re-opens from its collapsed bar
    if (window.sa.onCollapsed) window.sa.onCollapsed((phase) => { if (phase === 'expanded' && chat.minOn) window.sa.chat({ op: 'minSize', on: true }); });
    window.addEventListener('resize', () => { if (chat.minOn) { chatGrowInput(); chatToBottom(); } });

    chat.ready = true;
    chatSyncSend();
    chatLoad();
}
