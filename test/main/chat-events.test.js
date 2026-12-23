// Chat tab: the Claude Code CLI's stream turned into panel events, its arguments and where it is looked for.
const test = require('node:test');
const assert = require('node:assert/strict');
const env = require('../helpers/env');

const { askDetail, buildArgs, cliCandidates, createStreamReader, permissionReply, toolDetail, toolLabel, userLine } = env.main('chat-events.js');

const line = (o) => JSON.stringify(o) + '\n';
function run(lines, chunk) {
    const out = [];
    const r = createStreamReader(e => out.push(e));
    const all = lines.join('');
    if (chunk) for (let i = 0; i < all.length; i += chunk) r.feed(all.slice(i, i + chunk));
    else r.feed(all);
    r.end();
    return out;
}

test('tool names read as "Server · tool"', () => {
    assert.equal(toolLabel('mcp__framelly__place_stack'), 'Framelly · place stack');
    assert.equal(toolLabel('mcp__DaVinci_Resolve__run_script'), 'DaVinci Resolve · run script');
    assert.equal(toolLabel('Read'), 'Read');
});

test('tool detail is one short line of the plain values', () => {
    assert.equal(toolDetail({ text: 'Hello\n  there', subtitle: 12, parts: { a: 1 }, ids: [1, 2] }), 'Hello there · subtitle 12 · ids ×2');
    assert.ok(toolDetail({ script: 'x'.repeat(400) }).length <= 90);
    assert.equal(toolDetail(null), '');
});

test('a streamed answer: deltas once, tools, stills and the result', () => {
    const img = { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } };
    const out = run([
        'Warning: something the CLI printed\n',
        line({ type: 'system', subtype: 'init', session_id: 's1', model: 'm', mcp_servers: [{ name: 'framelly', status: 'connected' }] }),
        line({ type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hi ' } } }),
        line({ type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'text_delta', text: 'there' } } }),
        line({ type: 'assistant', message: { content: [{ type: 'text', text: 'Hi there' }] } }),
        line({ type: 'stream_event', event: { type: 'content_block_stop' } }),
        line({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'mcp__framelly__get_frame', input: { subtitle: 3 } }] } }),
        line({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: [img, { type: 'text', text: 'ok' }] }] } }),
        line({ type: 'result', subtype: 'success', is_error: false, session_id: 's1', duration_ms: 4200, permission_denials: [{ tool_name: 'Bash' }, { tool_name: 'Bash' }] })
    ], 7);       // fed in 7-character pieces: lines are put back together
    assert.deepEqual(out.map(e => e.type), ['init', 'text', 'text', 'textEnd', 'tool', 'toolDone', 'done']);
    assert.equal(out[0].sessionId, 's1');
    assert.equal(out[1].text + out[2].text, 'Hi there');
    assert.deepEqual(out[4], { type: 'tool', id: 't1', label: 'Framelly · get frame', detail: 'subtitle 3' });
    assert.deepEqual(out[5], { type: 'toolDone', id: 't1', ok: true, images: ['data:image/png;base64,AAAA'] });
    assert.deepEqual(out[6], { type: 'done', ok: true, sessionId: 's1', denied: ['Bash'], error: '', seconds: 4 });
});

test('an answer that was not streamed still shows, and an error result carries its text', () => {
    const out = run([
        line({ type: 'assistant', message: { content: [{ type: 'text', text: 'Whole answer' }] } }),
        line({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't9', is_error: true, content: 'no' }] } }),
        JSON.stringify({ type: 'result', subtype: 'error_during_execution', is_error: true, result: 'Not signed in' })     // no newline at the end
    ]);
    assert.deepEqual(out.map(e => e.type), ['text', 'textEnd', 'toolDone', 'done']);
    assert.equal(out[0].text, 'Whole answer');
    assert.equal(out[2].ok, false);
    assert.equal(out[3].ok, false);
    assert.equal(out[3].error, 'Not signed in');
});

test('arguments: JSON lines both ways, permission prompts on stdin, resume and the tool lists', () => {
    const base = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
        '--permission-prompt-tool', 'stdio'];
    assert.deepEqual(buildArgs({}), base);
    const a = buildArgs({ sessionId: 'abc', allowed: ['mcp__framelly', 'Read'], disallowed: ['AskUserQuestion'], systemPrompt: 'short', chrome: true });
    assert.deepEqual(a.slice(base.length), ['--chrome', '--resume', 'abc', '--append-system-prompt', 'short',
        '--allowedTools', 'mcp__framelly', 'Read', '--disallowedTools', 'AskUserQuestion']);
});

test('a tool that needs the user\'s OK comes as an ask, and the answer goes back as one JSON line', () => {
    const out = run([line({ type: 'control_request', request_id: 'r1', request: { subtype: 'can_use_tool', tool_name: 'Bash', input: { command: 'ffmpeg -i a.mov b.mp4', description: 'Convert' } } })]);
    assert.deepEqual(out, [{ type: 'ask', id: 'r1', tool: 'Bash', label: 'Bash', detail: 'ffmpeg -i a.mov b.mp4', input: { command: 'ffmpeg -i a.mov b.mp4', description: 'Convert' } }]);
    assert.equal(askDetail('Write', { file_path: '/a/b.txt', content: 'x' }), '/a/b.txt');
    assert.equal(askDetail('mcp__claude-in-chrome__navigate', { url: 'https://x.y', tabId: 3 }), 'https://x.y');

    const yes = JSON.parse(permissionReply('r1', true, { command: 'ls' }));
    assert.deepEqual(yes, { type: 'control_response', response: { subtype: 'success', request_id: 'r1', response: { behavior: 'allow', updatedInput: { command: 'ls' } } } });
    const no = JSON.parse(permissionReply('r1', false));
    assert.equal(no.response.response.behavior, 'deny');
    assert.ok(no.response.response.message);
    assert.ok(permissionReply('r1', true).endsWith('\n') && userLine('hi').endsWith('\n'));
    assert.deepEqual(JSON.parse(userLine('hi "there"\nyou')).message.content, [{ type: 'text', text: 'hi "there"\nyou' }]);
});

test('the CLI is looked for in the usual places, an override first', () => {
    const mac = cliCandidates('/Users/x', 'darwin', { FRAMELLY_CLAUDE: '/custom/claude' });
    assert.equal(mac[0], '/custom/claude');
    assert.ok(mac.includes('/opt/homebrew/bin/claude') && mac.includes('/Users/x/.local/bin/claude'));
    const win = cliCandidates('C:\\Users\\x', 'win32', { APPDATA: 'C:\\Users\\x\\AppData\\Roaming' });
    assert.equal(win[0], 'C:\\Users\\x\\AppData\\Roaming\\npm\\claude.cmd');
});

test('a very long line in many chunks reads the same as in one', () => {
    const lines = [
        line({ type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hi '.repeat(50000) } } }),
        line({ type: 'result', subtype: 'success', result: 'ok' })
    ];
    const whole = run(lines);
    assert.ok(whole.length >= 1);
    assert.deepEqual(run(lines, 65536), whole);
    assert.deepEqual(run(lines, lines[0].length), whole, 'a chunk that ends on the line end');
});
