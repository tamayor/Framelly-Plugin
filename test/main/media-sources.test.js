// Settings > Online sources (src/main/media-sources.js): cleaning a user's entry, and the merged list.
const test = require('node:test');
const assert = require('node:assert/strict');
const env = require('../helpers/env');

const M = env.main('media-sources');

test('the starter list has Destockd first and every link is https', () => {
    assert.equal(M.DEFAULT_SOURCES[0].id, 'destockd');
    assert.equal(M.DEFAULT_SOURCES.length, 12);
    assert.equal(M.DEFAULT_SOURCES.find(s => s.id === 'bfxr').kind, 'sfx');
    for (const s of M.DEFAULT_SOURCES) assert.match(s.url, /^https:\/\//, s.name);
});

test('cleanSource takes a bare domain, keeps {q} and refuses what is not a web link', () => {
    const s = M.cleanSource({ name: '  Prelinger ', url: 'archive.org/details/prelinger', kind: 'video', note: ' old ads ' });
    assert.equal(s.url, 'https://archive.org/details/prelinger');
    assert.equal(s.name, 'Prelinger');
    assert.equal(s.kind, 'video');
    assert.equal(s.note, 'old ads');
    assert.equal(M.cleanSource({ url: 'https://example.com/s?q={q}' }).url, 'https://example.com/s?q={q}');
    assert.equal(M.cleanSource({ url: 'https://www.example.com' }).name, 'example.com');
    assert.equal(M.cleanSource({ url: 'https://example.com', kind: 'nope' }).kind, 'both');
    assert.equal(M.cleanSource({ url: 'https://example.com', kind: 'sfx' }).kind, 'sfx');
    for (const url of ['', 'javascript:alert(1)', 'file:///etc/passwd', 'https://user:pw@example.com', 'localhost']) assert.equal(M.cleanSource({ url }), null, url);
});

test('mergeSources hides starters, adds the user\'s own and drops broken ones', () => {
    const r = M.mergeSources({ hidden: ['nasa', 'met'], own: [{ id: 'own-a', name: 'A', url: 'https://a.example.com' }, { id: 'bad', url: 'nope' }] });
    assert.equal(r.hiddenCount, 2);
    assert.ok(!r.sources.some(s => s.id === 'nasa'));
    const last = r.sources[r.sources.length - 1];
    assert.deepEqual([last.id, last.own], ['own-a', true]);
    assert.equal(r.sources.length, 12 - 2 + 1);
    assert.equal(M.mergeSources(null).sources.length, 12);
});

test('linkOf puts the search words where {q} is', () => {
    assert.equal(M.linkOf({ url: 'https://x.org/s?q={q}' }, 'crowd running'), 'https://x.org/s?q=crowd%20running');
    assert.equal(M.linkOf({ url: 'https://x.org/s?q={q}' }), 'https://x.org/s?q=');
    assert.equal(M.linkOf({ url: 'https://x.org/' }, 'a'), 'https://x.org/');
});
