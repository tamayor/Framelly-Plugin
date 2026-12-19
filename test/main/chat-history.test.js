// Chat tab history (src/main/chat-history.js): one file per conversation, an index for the sidebar, earlier files taken over.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const env = require('../helpers/env');

const { chatTitle, createChatStore, newChatId } = env.main('chat-history.js');

function tmpDir() { return fs.mkdtempSync(path.join(os.tmpdir(), 'framelly-chat-')); }
function convo(id, over) {
    return { id, title: 't ' + id, renamed: false, project: 'P', model: '', lastModel: '', created: 1, updated: 1, sessionId: '', always: [], messages: [{ role: 'user', text: 'hi' }], ...over };
}

test('ids are short, safe file names; titles are the first line, shortened', () => {
    assert.match(newChatId(1700000000000, () => 0.5), /^c[a-z0-9]{4,24}$/);
    assert.notEqual(newChatId(1, () => 0.1), newChatId(1, () => 0.2));
    assert.equal(chatTitle('\n  Check   the subs\nfor typos'), 'Check the subs');
    assert.equal(chatTitle(''), 'New chat');
    const long = chatTitle('x'.repeat(100));
    assert.equal(long.length, 60);
    assert.ok(long.endsWith('…'));
});

test('conversations are saved, listed newest first, renamed and deleted', () => {
    const dir = tmpDir();
    const s = createChatStore(dir);
    assert.deepEqual(s.list(), []);
    s.save(convo('caaaa1', { updated: 10, project: 'A' }));
    s.save(convo('cbbbb2', { updated: 30, project: 'B' }));
    s.save(convo('ccccc3', { updated: 20, project: 'A' }));
    assert.deepEqual(s.list().map(c => c.id), ['cbbbb2', 'ccccc3', 'caaaa1']);
    assert.equal(s.latestFor('A').id, 'ccccc3');
    assert.equal(s.latestFor('Z'), null);
    assert.equal(s.load('caaaa1').messages[0].text, 'hi');
    assert.equal(s.load('../index'), null);                         // not an id: never read
    assert.equal(s.save(convo('../x')), false);

    // a second store (the panel restarted) reads the same list from the index
    const again = createChatStore(dir);
    assert.deepEqual(again.list().map(c => c.id), ['cbbbb2', 'ccccc3', 'caaaa1']);
    assert.ok(again.remove('cbbbb2'));
    assert.equal(fs.existsSync(path.join(dir, 'cbbbb2.json')), false);
    assert.deepEqual(again.list().map(c => c.id), ['ccccc3', 'caaaa1']);
});

test('a conversation file the index does not know (a crash between writes) is picked up', () => {
    const dir = tmpDir();
    createChatStore(dir).save(convo('caaaa1'));
    fs.writeFileSync(path.join(dir, 'cdddd4.json'), JSON.stringify(convo('cdddd4', { updated: 99 })));
    assert.deepEqual(createChatStore(dir).list().map(c => c.id), ['cdddd4', 'caaaa1']);
});

test("the earlier per-project files and the first version's chat.json become conversations", () => {
    const dir = tmpDir();
    fs.writeFileSync(path.join(dir, 'Client A 12_04.json'), JSON.stringify({ project: 'Client A 12/04', sessionId: 's1', always: ['Bash'],
        messages: [{ role: 'user', text: 'What is on this timeline?' }, { role: 'assistant', parts: [] }] }));
    fs.writeFileSync(path.join(dir, 'No project.json'), JSON.stringify({ messages: [] }));          // empty: dropped
    const s = createChatStore(dir);
    const l = s.list();
    assert.equal(l.length, 1);
    assert.equal(l[0].project, 'Client A 12/04');
    assert.equal(l[0].title, 'What is on this timeline?');
    const c = s.load(l[0].id);
    assert.equal(c.sessionId, 's1');
    assert.deepEqual(c.always, ['Bash']);
    assert.deepEqual(fs.readdirSync(dir).sort(), [l[0].id + '.json', 'index.json'].sort());

    const old = path.join(tmpDir(), 'chat.json');
    fs.writeFileSync(old, JSON.stringify({ sessionId: 's0', messages: [{ role: 'user', text: 'first' }] }));
    const adopted = s.adopt(old, 'Project B');
    assert.equal(adopted.project, 'Project B');
    assert.equal(fs.existsSync(old), false);
    assert.equal(s.latestFor('Project B').id, adopted.id);
});

test('the model each alias last resolved to is remembered', () => {
    const dir = tmpDir();
    const s = createChatStore(dir);
    s.setResolved('opus', 'claude-opus-4-8');
    s.setResolved('', 'claude-opus-4-8');
    assert.deepEqual(createChatStore(dir).resolvedModels(), { opus: 'claude-opus-4-8', '': 'claude-opus-4-8' });
});

test('long conversations keep their newest messages', () => {
    const dir = tmpDir();
    const s = createChatStore(dir, { maxKept: 3 });
    const c = convo('ceeee5', { messages: [1, 2, 3, 4, 5].map(n => ({ role: 'user', text: String(n) })) });
    s.save(c);
    assert.deepEqual(s.load('ceeee5').messages.map(m => m.text), ['3', '4', '5']);
});
