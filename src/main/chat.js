// Chat tab: the panel talks to Claude through the Claude Code CLI on this computer (the user's own sign-in, their
// MCP servers: framelly and DaVinci Resolve, Claude in Chrome, their memory and skills). One CLI process per message
// (`claude -p` with JSON lines in and out, `--model` the one picked for the conversation); a conversation continues by
// session id. Every conversation is kept (chat-history.js) and listed in the tab's sidebar; opening the tab on another
// Resolve project shows that project's newest conversation. What the CLI prints is turned into panel events by
// chat-events.js and sent on 'chat:event' with the conversation's id (`cid`): one message is answered at a time, and
// the user may look at other conversations meanwhile. A tool that needs the user's OK comes as an 'ask' event; the
// panel's answer goes back on the CLI's stdin.
//
// Claude reaches Resolve through the MCP servers, the same way a Claude Code window does (automation.js sees those
// calls and keeps its lock). The one Resolve call made here is the project's name (projectName), to pick the conversation.

const CHAT_MIN_W = 420, CHAT_MIN_H = 560;       // the window's smallest size while the Chat tab is shown
const BASE_MIN_W = 340, BASE_MIN_H = 480;       // window.js MIN_W / MIN_H: what it goes back to
const MAX_KEPT = 200;                           // messages kept in a conversation file
const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9.\-[\]]{0,63}$/;   // a model alias or name for --model ('' = the user's default)

module.exports = { CHAT_MIN_H, CHAT_MIN_W, chatIpc, chatStop, findCli };

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const state = require('./state');
const { APP_DATA_DIR, DATA_DIR } = require('./config');
const { currentTimeline } = require('./resolve');
const { dlog } = require('./log');
const { buildArgs, cliCandidates, createStreamReader, permissionReply, userLine } = require('./chat-events');
const { chatTitle, createChatStore, newChatId } = require('./chat-history');

const CHAT_DIR = path.join(APP_DATA_DIR, 'chat');                    // one file per conversation + index.json
const OLD_CHAT_FILE = path.join(APP_DATA_DIR, 'chat.json');          // the single conversation of the first version
const ALLOWED = ['mcp__framelly', 'mcp__DaVinci_Resolve', 'Read', 'Glob', 'Grep'];
const DISALLOWED = ['AskUserQuestion'];                              // Claude asks in the chat itself
const SYSTEM_PROMPT = 'You are answering inside the Chat tab of the Framelly panel in DaVinci Resolve. The user reads you '
    + 'in a small chat window: keep replies short, in plain Markdown (short paragraphs and lists, no wide tables, no file '
    + 'links; web links are fine). Act on the open timeline with the framelly and DaVinci Resolve MCP tools. A tool that '
    + 'needs approval shows the user an Allow / Deny prompt in the chat: when they deny it, go on without it. To show '
    + 'the user a frame, call get_frame or get_image: the still appears in the chat. When you need the user to choose, '
    + 'ask in your reply and stop.';

let child = null;          // the running CLI process
let turn = null;           // { convo, assistant, stopped, done, asks: Map(id -> ask event) } for the running message
let convo = null;          // the conversation the panel shows (chat-history.js shape; saved once it has a message)
let lastProject = '';      // the last project name Resolve gave
let shownFor = null;       // the project the shown conversation was picked for (null = none picked yet)
let store = null;
function chats() { return store || (store = createChatStore(CHAT_DIR, { maxKept: MAX_KEPT })); }

function send(ev) {
    try { if (state.mainWindow && !state.mainWindow.isDestroyed()) state.mainWindow.webContents.send('chat:event', ev); } catch (e) {
        /* the window is closing: the turn still ends and is saved */
    }
}

// ------------------------------------------------------------------ the conversation file

// The current Resolve project's name ('' = none open). One cheap call, on the timeline the poll already holds; while
// Resolve is closing or does not answer within 2 s, the last name is used.
async function projectName() {
    if (state.isQuitting || state.resolveGoing) return lastProject;
    try {
        const ask = (async () => { const { project } = await currentTimeline(5000); return project ? String(await project.GetName() || '') : ''; })();
        ask.catch(() => { /* answered below */ });
        const late = new Promise(resolve => setTimeout(() => resolve(null), 2000));
        const name = await Promise.race([ask, late]);
        if (name !== null) lastProject = name;
    } catch (e) { /* Resolve is not connected: keep the last name */ }
    return lastProject;
}

// A conversation not saved yet (it is saved with its first message).
function freshConvo(project, model) {
    const now = Date.now();
    return { id: newChatId(now), title: 'New chat', renamed: false, project: String(project || ''), model: cleanModel(model),
        lastModel: '', created: now, updated: now, sessionId: '', always: [], messages: [] };
}
function cleanModel(m) { const s = String(m || '').trim(); return MODEL_RE.test(s) ? s : ''; }

// A conversation by id: the one being answered or shown is the live object, others come from their file.
function getConvo(id) {
    if (turn && !turn.done && turn.convo.id === id) return turn.convo;
    if (convo && convo.id === id) return convo;
    return chats().load(id);
}

function saveConvo(c) {
    if (!c || !c.messages.length) return;
    if (!chats().save(c)) dlog('[chat] conversation not saved', c.id);
}

// The conversation to show for `project`: the shown one while the project is the same, otherwise that project's
// newest conversation (or a new one). The first version's single conversation becomes this project's.
function convoFor(project, model) {
    if (convo && shownFor === project) return convo;
    shownFor = project;
    const adopted = fs.existsSync(OLD_CHAT_FILE) ? chats().adopt(OLD_CHAT_FILE, project) : null;
    const latest = adopted || chats().latestFor(project);
    convo = (latest && chats().load(latest.id)) || freshConvo(project, model);
    return convo;
}

// ------------------------------------------------------------------ the CLI

function findCli() {
    return cliCandidates(os.homedir(), process.platform, process.env).find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }) || '';
}

// Claude works from the folder that holds the Framelly data folder (its project memory is kept per folder).
function workDir() {
    const parent = path.dirname(DATA_DIR);
    try { if (fs.statSync(parent).isDirectory()) return parent; } catch (e) { /* fall through */ }
    return os.homedir();
}

function cliEnv(cli) {
    const env = { ...process.env };
    // The panel runs in Resolve's Electron: none of that belongs to the CLI or to the MCP servers it starts.
    for (const k of Object.keys(env)) if (/^(ELECTRON_|CLAUDECODE$|CLAUDE_CODE_ENTRYPOINT$)/.test(k)) delete env[k];
    const sep = process.platform === 'win32' ? ';' : ':';
    const extra = process.platform === 'win32' ? [] : ['/opt/homebrew/bin', '/usr/local/bin', path.join(os.homedir(), '.local', 'bin')];
    env.PATH = [path.dirname(cli), env.PATH || '/usr/bin:/bin', ...extra].join(sep);     // `node` for the framelly MCP script
    return env;
}

// What the assistant message keeps of an event (the same parts the panel draws; stills are not kept).
function keep(ev) {
    const a = turn && turn.assistant;
    if (!a) return;
    const last = a.parts[a.parts.length - 1];
    if (ev.type === 'text') {
        if (last && last.kind === 'text' && last.open) last.text += ev.text;
        else a.parts.push({ kind: 'text', text: ev.text, open: true });
    } else if (ev.type === 'textEnd') {
        if (last && last.kind === 'text') delete last.open;
    } else if (ev.type === 'tool') {
        a.parts.push({ kind: 'tool', id: ev.id, label: ev.label, detail: ev.detail, state: 'run' });
    } else if (ev.type === 'toolDone') {
        const t = a.parts.find(p => p.kind === 'tool' && p.id === ev.id);
        if (t) t.state = ev.ok ? 'ok' : 'err';
    }
}

function finish(ev) {
    if (!turn || turn.done) return;
    turn.done = true;
    turn.asks.clear();
    try { if (child && child.stdin && !child.stdin.destroyed) child.stdin.end(); } catch (e) { /* the CLI is gone */ }
    const c = turn.convo;
    const a = turn.assistant;
    for (const p of a.parts) { delete p.open; if (p.kind === 'tool' && p.state === 'run') p.state = turn.stopped ? 'stop' : 'err'; }
    if (ev.sessionId) c.sessionId = ev.sessionId;
    if (turn.stopped) a.note = 'Stopped.';
    else if (!ev.ok) a.note = ev.error || 'Claude stopped with an error.';
    else if (ev.denied && ev.denied.length) a.note = 'Not allowed: ' + ev.denied.join(', ') + '.';
    c.messages.push(a);
    c.updated = Date.now();
    saveConvo(c);
    send({ type: 'done', cid: c.id, ok: !!ev.ok && !turn.stopped, stopped: !!turn.stopped, note: a.note || '', seconds: ev.seconds || 0, model: c.lastModel || '' });
}

// o: { text, id (the conversation the panel shows), model ('' = the user's Claude Code default) }
async function chatSend(o) {
    const msg = String((o && o.text) || '').trim();
    if (!msg) return { ok: false, error: 'Type a message first.' };
    // a finished turn's CLI may still be exiting: it no longer blocks the next message
    if (child && turn && !turn.done) return { ok: false, error: 'Claude is still answering ' + (convo && turn.convo.id !== convo.id ? 'in another chat.' : 'the last message.') };
    if (state.resolveGoing) return { ok: false, error: 'DaVinci Resolve is closing.' };
    const cli = findCli();
    if (!cli) return { ok: false, error: 'Claude Code was not found on this computer.', noCli: true };

    if (o && o.id && (!convo || convo.id !== o.id)) convo = getConvo(o.id) || convo;
    const c = convo || convoFor(lastProject);
    if (!c.messages.length && !c.renamed) c.title = chatTitle(msg);
    if (o && o.model !== undefined) c.model = cleanModel(o.model);
    c.messages.push({ role: 'user', text: msg });
    c.updated = Date.now();
    saveConvo(c);
    const mine = turn = { convo: c, assistant: { role: 'assistant', parts: [] }, stopped: false, done: false, asks: new Map() };
    const out = (ev) => send({ ...ev, cid: c.id });

    const args = buildArgs({ sessionId: c.sessionId, model: c.model, allowed: ALLOWED, disallowed: DISALLOWED, systemPrompt: SYSTEM_PROMPT, chrome: true });
    let proc;
    try {
        proc = spawn(cli, args, { cwd: workDir(), env: cliEnv(cli), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, shell: /\.cmd$/i.test(cli) });
    } catch (e) {
        finish({ ok: false, error: 'Claude Code did not start: ' + String(e && e.message || e) });
        return { ok: false, error: 'Claude Code did not start.' };
    }
    child = proc;
    let errTail = '';
    const reader = createStreamReader((ev) => {
        if (turn !== mine) return;
        if (ev.type === 'done') { finish(ev); return; }
        if (ev.type === 'init') {
            if (ev.sessionId) c.sessionId = ev.sessionId;
            if (ev.model) { c.lastModel = ev.model; chats().setResolved(c.model, ev.model); }
            out(ev);
            return;
        }
        if (ev.type === 'ask') {
            // a tool the user allowed for this whole chat is answered at once
            if (c.always.includes(ev.tool)) { answer(proc, ev.id, true, ev.input); return; }
            mine.asks.set(ev.id, ev);
            out(askForPanel(ev));
            return;
        }
        keep(ev);
        out(ev);
    });
    proc.stdout.setEncoding('utf8');
    proc.stdout.on('data', (d) => reader.feed(d));
    proc.stderr.setEncoding('utf8');
    proc.stderr.on('data', (d) => { errTail = (errTail + d).slice(-600); });
    proc.on('error', (e) => { errTail = String(e && e.message || e); });
    proc.on('close', (code) => {
        reader.end();
        if (child === proc) child = null;
        if (turn !== mine) return;
        // no result line: the CLI died, was stopped, or is signed out
        if (!mine.done) {
            let error = errTail.trim().split('\n').pop() || ('Claude Code ended (code ' + code + ').');
            // a conversation the CLI no longer has: the next message starts a new one
            if (/No conversation found/i.test(errTail) && c.sessionId) { c.sessionId = ''; error = 'That conversation could not be continued. Send the message again to start a new one.'; }
            // a model the subscription does not offer
            else if (/model/i.test(errTail) && c.model) error = 'The model "' + c.model + '" could not be used: ' + error;
            finish({ ok: false, error });
        }
    });
    proc.stdin.on('error', () => { /* the CLI closed before reading: 'close' reports it */ });
    proc.stdin.write(userLine(msg));        // stdin stays open for permission answers; finish() closes it
    return { ok: true, id: c.id, title: c.title };
}

function askForPanel(ev) { return { type: 'ask', id: ev.id, tool: ev.tool, label: ev.label, detail: ev.detail }; }
function answer(proc, id, allow, input) {
    try { proc.stdin.write(permissionReply(id, allow, input)); return true; } catch (e) { return false; }
}

// The user's answer to a permission prompt. always: the tool is allowed for the rest of this conversation.
function chatAnswer(o) {
    const ev = turn && turn.asks.get(o.id);
    if (!ev || !child) return { ok: false, error: 'That request is no longer waiting.' };
    turn.asks.delete(o.id);
    if (o.allow && o.always) {
        const c = turn.convo;
        if (!c.always.includes(ev.tool)) { c.always.push(ev.tool); saveConvo(c); }
    }
    return { ok: answer(child, o.id, !!o.allow, ev.input) };
}

// A web link from an answer, opened in the default browser.
function chatOpenLink(url) {
    if (!/^https?:\/\//i.test(String(url || ''))) return { ok: false };
    require('electron').shell.openExternal(String(url));
    return { ok: true };
}

// Stops the running message (the Stop button, a new chat, or the panel quitting).
function chatStop() {
    const proc = child;
    if (!proc) return { ok: true, running: false };
    if (turn && !turn.done) turn.stopped = true;
    try { proc.kill('SIGTERM'); } catch (e) { /* already gone */ }
    setTimeout(() => { try { if (proc.exitCode === null && proc.signalCode === null) proc.kill('SIGKILL'); } catch (e) { /* gone */ } }, 2000).unref();
    return { ok: true, running: true };
}
process.on('exit', () => { try { if (child) child.kill('SIGKILL'); } catch (e) { /* quitting */ } });

// ------------------------------------------------------------------ the window's smallest size on the Chat tab

// on: the window cannot be made smaller than CHAT_MIN_W x CHAT_MIN_H (and grows to it now if it is smaller);
// off: back to the panel's usual minimum. Skipped while the window is collapsed to its header bar (window.js).
function chatMinSize(on) {
    const w = state.mainWindow;
    if (!w || w.isDestroyed()) return { ok: false };
    const [, curMinH] = w.getMinimumSize();
    if (curMinH > 0 && curMinH < 100) return { ok: false, collapsed: true };
    if (!on) { w.setMinimumSize(BASE_MIN_W, BASE_MIN_H); return { ok: true, on: false }; }
    w.setMinimumSize(CHAT_MIN_W, CHAT_MIN_H);
    const b = w.getBounds();
    if (b.width < CHAT_MIN_W || b.height < CHAT_MIN_H) {
        const { screen } = require('electron');
        const wa = screen.getDisplayMatching(b).workArea;
        const width = Math.min(wa.width, Math.max(b.width, CHAT_MIN_W)), height = Math.min(wa.height, Math.max(b.height, CHAT_MIN_H));
        const x = Math.max(wa.x, Math.min(b.x, wa.x + wa.width - width)), y = Math.max(wa.y, Math.min(b.y, wa.y + wa.height - height));
        w.setBounds({ x, y, width, height }, false);
    }
    return { ok: true, on: true, width: CHAT_MIN_W, height: CHAT_MIN_H };
}

// ------------------------------------------------------------------ the panel's calls ('chat:call')

// What the panel draws for the shown conversation, plus the list for the sidebar.
function view() {
    const c = convo;
    const running = !!child && !!turn && !turn.done;
    const here = running && turn.convo.id === c.id;
    return {
        ok: true, cli: !!findCli(), running, runningId: running ? turn.convo.id : '', project: lastProject,
        convo: { id: c.id, title: c.title, project: c.project, model: c.model || '', lastModel: c.lastModel || '', messages: c.messages, saved: c.messages.length > 0 },
        // the message being answered right now and its open permission prompts (the panel was reloaded mid-answer)
        current: here ? turn.assistant : null,
        asks: here ? [...turn.asks.values()].map(askForPanel) : [],
        list: chats().list(),
        resolved: chats().resolvedModels(),
        minSize: { width: CHAT_MIN_W, height: CHAT_MIN_H }
    };
}

// op: 'state' (default) the conversation to show (the open project's newest, unless the project is the same as last
// time) · 'open' { id } · 'new' { model } · 'rename' { id, title } · 'delete' { id } · 'send' { text, id, model } ·
// 'model' { model } (the shown conversation's model) · 'stop' · 'answer' { id, allow, always } (a permission prompt) ·
// 'list' (the sidebar) · 'link' { url } · 'minSize' { on }.
async function chatIpc(event, o) {
    const op = (o && o.op) || 'state';
    if (op === 'send') return chatSend(o);
    if (op === 'stop') return chatStop();
    if (op === 'answer') return chatAnswer(o);
    if (op === 'link') return chatOpenLink(o.url);
    if (op === 'minSize') return chatMinSize(!!o.on);
    if (op === 'list') {
        const running = !!child && !!turn && !turn.done;
        return { ok: true, list: chats().list(), running, runningId: running ? turn.convo.id : '' };
    }
    if (op === 'open') {
        const c = getConvo(o.id);
        if (!c) return { ok: false, error: 'That chat is no longer there.' };
        convo = c;
        return view();
    }
    if (op === 'new') {
        convo = freshConvo(lastProject, o.model);
        shownFor = lastProject;
        return view();
    }
    if (op === 'model') {
        if (convo) { convo.model = cleanModel(o.model); saveConvo(convo); }
        return { ok: true, model: convo ? convo.model : '' };
    }
    if (op === 'rename') {
        const title = String(o.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        const c = getConvo(o.id);
        if (!c || !title) return { ok: false };
        Object.assign(c, { title, renamed: true });
        saveConvo(c);
        return { ok: true, list: chats().list() };
    }
    if (op === 'delete') {
        if (turn && !turn.done && turn.convo.id === o.id) { chatStop(); turn = null; }
        chats().remove(o.id);
        if (convo && convo.id === o.id) convo = freshConvo(lastProject, convo.model);
        return view();
    }
    // 'state': a message being answered keeps its conversation on screen
    const project = await projectName();
    const running = !!child && !!turn && !turn.done;
    if (!convo || (!running && shownFor !== project)) convoFor(project, o.model);
    return view();
}
