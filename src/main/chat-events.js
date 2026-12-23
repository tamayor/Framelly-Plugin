// Chat tab, pure parts (test/main/chat-events.test.js): what the Claude Code CLI prints with
// `--output-format stream-json` turned into the few events the panel draws, the CLI's arguments, and where to look
// for the CLI. No Electron, no Resolve, no process: chat.js owns those.
//
// Panel events:
//   { type: 'init', sessionId, model, servers: [{ name, status }] }      the CLI started and connected its MCP servers
//   { type: 'text', text }                                               more of the answer (appended to the open text part)
//   { type: 'textEnd' }                                                  the open text part is complete
//   { type: 'tool', id, label, detail }                                  Claude started a tool
//   { type: 'toolDone', id, ok, images: [dataUrl] }                      the tool answered (stills it returned)
//   { type: 'ask', id, tool, label, detail }                              Claude needs the user's OK for a tool (Allow / Deny)
//   { type: 'done', ok, sessionId, error, denied: [label], seconds }     the turn ended

module.exports = { MAX_IMAGE_CHARS, askDetail, buildArgs, cliCandidates, createStreamReader, permissionReply, toolDetail, toolLabel, userLine };

// A still bigger than this (base64 characters) is left out of the chat; the tool still got it.
function MAX_IMAGE_CHARS() { return 6 * 1024 * 1024; }

// mcp__framelly__place -> "Framelly · place", mcp__DaVinci_Resolve__run_script -> "DaVinci Resolve · run script".
function toolLabel(name) {
    const n = String(name || '');
    const m = /^mcp__(.+?)__(.+)$/.exec(n);
    if (!m) return n || 'tool';
    const server = m[1].replace(/_/g, ' ').replace(/^framelly$/i, 'Framelly');
    return server + ' · ' + m[2].replace(/_/g, ' ');
}

// One short line saying what the tool was asked: the first few plain values of its input.
function toolDetail(input, max) {
    const limit = max || 90;
    if (!input || typeof input !== 'object') return '';
    const parts = [];
    for (const [k, v] of Object.entries(input)) {
        if (v === null || v === undefined || v === '') continue;
        let s;
        if (typeof v === 'string') s = v.replace(/\s+/g, ' ').trim();
        else if (typeof v === 'number' || typeof v === 'boolean') s = k + ' ' + v;
        else if (Array.isArray(v)) s = k + ' ×' + v.length;
        else continue;
        if (s) parts.push(s);
        if (parts.join(' · ').length >= limit) break;
    }
    const out = parts.join(' · ');
    return out.length > limit ? out.slice(0, limit - 1) + '…' : out;
}

// What a permission prompt shows: the whole shell command, the file, or the tool's plain values.
function askDetail(tool, input) {
    const i = input && typeof input === 'object' ? input : {};
    if (tool === 'Bash' && typeof i.command === 'string') return i.command.slice(0, 2000);
    if (typeof i.file_path === 'string') return i.file_path;
    if (typeof i.url === 'string') return i.url;
    return toolDetail(i, 400);
}

// One line for the CLI's stdin (`--input-format stream-json`): the user's message ...
function userLine(text) {
    return JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: String(text) }] } }) + '\n';
}
// ... and the answer to a permission prompt (`--permission-prompt-tool stdio`). `input` is the tool's own input, sent back.
function permissionReply(id, allow, input) {
    const response = allow ? { behavior: 'allow', updatedInput: input || {} }
        : { behavior: 'deny', message: 'The user did not allow this in the Framelly chat. Go on without it, or ask what they would like instead.' };
    return JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response } }) + '\n';
}

// Reads the CLI's stdout: feed(chunk) as it arrives, end() when the process closes. Each complete JSON line becomes
// zero or more panel events, handed to onEvent in order.
function createStreamReader(onEvent) {
    let buf = '';
    let streamed = false;      // the open text block arrived as deltas (so the full message that follows is a repeat)
    let textOpen = false;
    const emit = (ev) => { try { onEvent(ev); } catch (e) { /* the panel's problem, not the stream's */ } };
    const closeText = () => { if (textOpen) { textOpen = false; emit({ type: 'textEnd' }); } };

    function take(msg) {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'system' && msg.subtype === 'init') {
            emit({
                type: 'init', sessionId: msg.session_id || '', model: msg.model || '',
                servers: (msg.mcp_servers || []).map(s => ({ name: String(s.name || ''), status: String(s.status || '') }))
            });
            return;
        }
        if (msg.type === 'stream_event') {
            const e = msg.event || {};
            if (e.type === 'content_block_delta' && e.delta && e.delta.type === 'text_delta' && e.delta.text) {
                streamed = true; textOpen = true;
                emit({ type: 'text', text: e.delta.text });
            } else if (e.type === 'content_block_stop') {
                closeText();
            }
            return;
        }
        if (msg.type === 'assistant' && msg.message && Array.isArray(msg.message.content)) {
            for (const b of msg.message.content) {
                if (b.type === 'text' && b.text) {
                    // streamed: the deltas already carried this text; the full message only closes the block
                    if (streamed) closeText();
                    else { emit({ type: 'text', text: b.text }); emit({ type: 'textEnd' }); }
                    streamed = false;
                } else if (b.type === 'tool_use') {
                    closeText();
                    emit({ type: 'tool', id: b.id || '', label: toolLabel(b.name), detail: toolDetail(b.input) });
                }
            }
            return;
        }
        if (msg.type === 'user' && msg.message && Array.isArray(msg.message.content)) {
            for (const b of msg.message.content) {
                if (b.type !== 'tool_result') continue;
                const images = [];
                for (const c of Array.isArray(b.content) ? b.content : []) {
                    const src = c && c.type === 'image' && c.source;
                    if (src && src.type === 'base64' && src.data && src.data.length <= MAX_IMAGE_CHARS()
                        && /^image\/(png|jpeg|webp|gif)$/.test(src.media_type || '')) {
                        images.push('data:' + src.media_type + ';base64,' + src.data);
                    }
                }
                emit({ type: 'toolDone', id: b.tool_use_id || '', ok: !b.is_error, images });
            }
            return;
        }
        if (msg.type === 'control_request' && msg.request && msg.request.subtype === 'can_use_tool') {
            const r = msg.request;
            emit({ type: 'ask', id: msg.request_id || '', tool: String(r.tool_name || ''), label: toolLabel(r.tool_name), detail: askDetail(r.tool_name, r.input), input: r.input || {} });
            return;
        }
        if (msg.type === 'result') {
            closeText();
            const denied = [...new Set((msg.permission_denials || []).map(d => toolLabel(d && d.tool_name)))];
            const ok = !msg.is_error;
            emit({
                type: 'done', ok, sessionId: msg.session_id || '', denied,
                error: ok ? '' : String(msg.result || msg.subtype || 'Claude stopped with an error.'),
                seconds: Math.round((Number(msg.duration_ms) || 0) / 1000)
            });
        }
    }

    function line(s) {
        const t = s.trim();
        if (!t || t[0] !== '{') return;
        let msg;
        try { msg = JSON.parse(t); } catch (e) { return; }      // a warning the CLI printed between events
        take(msg);
    }

    return {
        feed(chunk) {
            const s = String(chunk);
            buf += s;
            // buf never holds a line end between calls: a chunk without one completes nothing, and a picture's line (MBs in
            // 64 KB chunks) is not searched again from its start every time
            if (s.indexOf('\n') < 0) return;
            let i;
            while ((i = buf.indexOf('\n')) >= 0) { line(buf.slice(0, i)); buf = buf.slice(i + 1); }
        },
        end() { if (buf) { line(buf); buf = ''; } closeText(); }
    };
}

// Arguments for one turn. The message goes in on stdin as a JSON line (userLine), which stays open for the answers to
// permission prompts.
//   sessionId   continue that conversation (the CLI keeps it on disk)
//   allowed     tools that run without asking; for anything else the user's own Claude Code settings decide, and what
//               they leave open comes back as an 'ask' event
//   disallowed  tools Claude does not get here
//   chrome      Claude in Chrome (the user's browser extension)
function buildArgs(o) {
    const opts = o || {};
    const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
        '--permission-prompt-tool', 'stdio'];
    if (opts.chrome) args.push('--chrome');
    if (opts.sessionId) args.push('--resume', String(opts.sessionId));
    if (opts.model) args.push('--model', String(opts.model));
    if (opts.systemPrompt) args.push('--append-system-prompt', String(opts.systemPrompt));
    if (opts.allowed && opts.allowed.length) args.push('--allowedTools', ...opts.allowed.map(String));
    if (opts.disallowed && opts.disallowed.length) args.push('--disallowedTools', ...opts.disallowed.map(String));
    return args;
}

// Where the Claude Code CLI may be, most likely first. The panel is started by Resolve, so PATH is the bare system one.
function cliCandidates(home, platform, env) {
    const e = env || {};
    const j = (...p) => p.join(platform === 'win32' ? '\\' : '/');
    const out = [];
    if (e.FRAMELLY_CLAUDE) out.push(e.FRAMELLY_CLAUDE);
    if (platform === 'win32') {
        if (e.APPDATA) out.push(j(e.APPDATA, 'npm', 'claude.cmd'));
        out.push(j(home, '.local', 'bin', 'claude.exe'), j(home, '.claude', 'local', 'claude.exe'));
    } else {
        out.push('/opt/homebrew/bin/claude', '/usr/local/bin/claude', j(home, '.local', 'bin', 'claude'),
            j(home, '.claude', 'local', 'claude'), j(home, '.npm-global', 'bin', 'claude'), j(home, '.volta', 'bin', 'claude'),
            '/usr/bin/claude');
    }
    return out;
}
