// Prompt tab > Instructions memory (src/renderer/js/library/prompt/instructions.js): the pure parts.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadPanelScripts } = require('../helpers/renderer');

const plain = (v) => JSON.parse(JSON.stringify(v));
const P = loadPanelScripts(['library/prompt/instructions.js']);

test('a stored rule splits into its text and date', () => {
    assert.deepEqual(plain(P.instrSplitRule('F2. Helvetica Neue Bold (104 px) (2026-12-19)')), { id: 'F2', text: 'Helvetica Neue Bold (104 px)', date: '2026-12-19' });
    assert.deepEqual(plain(P.instrSplitRule('No whooshes')), { id: '', text: 'No whooshes', date: '' });
    assert.equal(P.instrRuleRef('K3. No whooshes (2026-12-19)'), 'K3');
    assert.equal(P.instrRuleRef('No whooshes (2026-12-19)'), 'No whooshes');
});

test('the chips list every category in order, then the file\'s own sections', () => {
    const cats = [{ name: 'Cuts', hint: 'pacing' }, { name: 'SFX', hint: 'sounds' }];
    const doc = { outline: { sections: [{ section: 'Thumbnails', rules: ['a'] }, { section: 'SFX', rules: ['b', 'c'] }, { section: '', rules: ['d'] }] } };
    assert.deepEqual(plain(P.instrSections(doc, cats)).map(s => [s.section, s.rules.length]), [['Cuts', 0], ['SFX', 2], ['Thumbnails', 1], ['Notes', 1]]);
    assert.deepEqual(plain(P.instrSections(null, cats)).map(s => s.rules.length), [0, 0]);
    doc.outline.variations = [{ name: 'Events', when: '', sections: [{ section: 'Cuts', rules: ['fast'] }] }];
    assert.deepEqual(plain(P.instrSections(doc, cats, 'Events')).map(s => [s.section, s.rules.length]), [['Cuts', 1], ['SFX', 0]]);
    assert.deepEqual(plain(P.instrSections(doc, cats, 'Gone')).map(s => s.rules.length), [0, 0]);
});
