// Chat tab: Claude's Markdown read into blocks and spans (js/library/chat/format.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadPanelScripts } = require('../helpers/renderer');

const ctx = loadPanelScripts(['library/chat/format.js']);
const plain = (v) => JSON.parse(JSON.stringify(v));       // objects made in the vm context compare by value

test('inline: bold, italic, code and links', () => {
    assert.deepEqual(plain(ctx.chatInline('a **b** *c* `d` [e](https://x.y) [f](src/a.js)')), [
        { t: 'text', s: 'a ' }, { t: 'b', s: 'b' }, { t: 'text', s: ' ' }, { t: 'i', s: 'c' }, { t: 'text', s: ' ' },
        { t: 'code', s: 'd' }, { t: 'text', s: ' ' }, { t: 'link', s: 'e', href: 'https://x.y' }, { t: 'text', s: ' f' }
    ]);
    assert.deepEqual(plain(ctx.chatInline('2 * 3 * 4 <b>x</b>')), [{ t: 'text', s: '2 * 3 * 4 <b>x</b>' }]);
});

test('inline: a bare web address is a link, without the sentence\'s full stop', () => {
    assert.deepEqual(plain(ctx.chatInline('see https://example.com/a?b=1.')), [
        { t: 'text', s: 'see ' }, { t: 'link', s: 'https://example.com/a?b=1', href: 'https://example.com/a?b=1' }, { t: 'text', s: '.' }
    ]);
});

test('blocks: paragraphs, headings, lists, code, table, quote, rule', () => {
    const b = plain(ctx.chatBlocks([
        '## Title', 'one', 'two', '', '- a', '- b', '  more', '', '3. c', '4. d', '', '```js', 'x = 1', '```', '',
        '| A | B |', '|---|---|', '| 1 | 2 |', '', '> said', '---'
    ].join('\n')));
    assert.deepEqual(b.map(x => x.type), ['h', 'p', 'ul', 'ol', 'code', 'table', 'quote', 'hr']);
    assert.equal(b[0].level, 2);
    assert.equal(b[1].spans[0].s, 'one\ntwo');
    assert.equal(b[2].items.length, 2);
    assert.equal(b[2].items[1].map(s => s.s).join(''), 'b more');
    assert.equal(b[3].start, 3);
    assert.equal(b[4].text, 'x = 1');
    assert.equal(b[5].rows.length, 2);
    assert.equal(b[5].rows[1][1][0].s, '2');
    assert.ok(b.every(x => !('open' in x)));
});

test('a code fence still open (the answer is streaming) runs to the end', () => {
    const b = plain(ctx.chatBlocks('text\n```\nline 1\nline 2'));
    assert.deepEqual(b.map(x => x.type), ['p', 'code']);
    assert.equal(b[1].text, 'line 1\nline 2');
});

test('model names read as people say them', () => {
    assert.equal(ctx.chatModelName('claude-opus-4-8'), 'Opus 4.8');
    assert.equal(ctx.chatModelName('claude-haiku-4-5-20251001'), 'Haiku 4.5');
    assert.equal(ctx.chatModelName('claude-fable-5'), 'Fable 5');
    assert.equal(ctx.chatModelName('claude-sonnet-5[1m]'), 'Sonnet 5');
    assert.equal(ctx.chatModelName('something-else'), 'something-else');
    assert.equal(ctx.chatModelName(''), '');
});

test('conversations are grouped by when they last changed', () => {
    const now = new Date(2026, 11, 19, 10, 0).getTime();
    const at = (d, h) => new Date(2026, 11, d, h || 9).getTime();
    assert.equal(ctx.chatWhenGroup(at(19, 1), now), 'Today');
    assert.equal(ctx.chatWhenGroup(at(18, 23), now), 'Yesterday');
    assert.equal(ctx.chatWhenGroup(at(14), now), 'Previous 7 days');
    assert.equal(ctx.chatWhenGroup(at(1), now), 'Previous 30 days');
    assert.equal(ctx.chatWhenGroup(new Date(2026, 9, 3).getTime(), now), 'October 2026');
});
