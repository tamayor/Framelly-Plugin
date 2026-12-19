// Client instructions (src/main/instructions.js): the memory folder's file format, matching, rule ids and rule edits.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const env = require('../helpers/env');

const I = env.main('instructions');

test('cleanName keeps a plain file name and refuses an empty one', () => {
    assert.equal(I.cleanName('  Maya.md '), 'Maya');
    assert.equal(I.cleanName('../../etc/passwd'), 'etc passwd');
    assert.equal(I.cleanName('_history'), 'history');
    assert.throws(() => I.cleanName(' / '), /Name the client/);
});

test('parseDoc and serializeDoc round-trip the header; a hand-written file has none', () => {
    const text = I.serializeDoc({ level: 'Client', match: ['Mayatalks', ' acme', 'acme'], body: '# Maya\n\n## Titles\n- Bold' });
    assert.equal(text, '---\nlevel: client\nmatch: mayatalks, acme\n---\n# Maya\n\n## Titles\n- Bold\n');
    assert.deepEqual(I.parseDoc(text), { level: 'client', match: ['mayatalks', 'acme'], keywords: [], summary: '', body: '# Maya\n\n## Titles\n- Bold' });
    assert.deepEqual(I.parseDoc('# Lee\n- advisor'), { level: null, match: [], keywords: [], summary: '', body: '# Lee\n- advisor' });
    assert.equal(I.serializeDoc({ body: '# Lee' }), '# Lee\n');
    const who = I.serializeDoc({ level: 'client', keywords: ['finance', 'CPF', 'Finance'], summary: 'Financial planner\nat Acme.', body: '# M' });
    assert.equal(who, '---\nlevel: client\nkeywords: finance, CPF\nsummary: Financial planner at Acme.\n---\n# M\n');
    assert.deepEqual([I.parseDoc(who).keywords, I.parseDoc(who).summary], [['finance', 'CPF'], 'Financial planner at Acme.']);
});

test('matchClients: General always, others by whole words of the name or a match word, general to specific', () => {
    const list = [{ client: 'Maya 27 rules', level: 'series', match: ['27 rules'] }, { client: 'Maya', match: ['mayatalks'] },
        { client: 'General', match: [] }, { client: 'Lee', match: [] }, { client: 'List reel', level: 'type', match: ['rules'] }];
    assert.deepEqual(I.matchClients('Maya-261204-5 27 rules r1', list).map(c => c.client), ['General', 'List reel', 'Maya', 'Maya 27 rules']);
    assert.deepEqual(I.matchClients('@mayatalks 120 days', list).map(c => c.client), ['General', 'Maya']);
    assert.deepEqual(I.matchClients('Mayan Leeds', list).map(c => c.client), ['General']);
    assert.deepEqual(I.matchClients('', list).map(c => c.client), ['General']);
});

test('addNote adds a numbered rule under its category, makes a missing one, and does not repeat a rule', () => {
    let r = I.addNote('# Maya', { note: 'Helvetica Neue Bold', section: 'Titles', date: '2026-12-19' });
    assert.equal(r.body, '# Maya\n\n## Titles & text\n\n- F1. Helvetica Neue Bold (2026-12-19)');
    assert.equal(r.id, 'F1');
    r = I.addNote(r.body + '\n\n## Process\n\n- N1. Send 01 first', { note: 'Left aligned', section: 'titles', date: '2026-12-20' });
    assert.equal(r.body, '# Maya\n\n## Titles & text\n\n- F1. Helvetica Neue Bold (2026-12-19)\n- F2. Left aligned (2026-12-20)\n\n## Process\n\n- N1. Send 01 first');
    const again = I.addNote(r.body, { note: '- left aligned', date: '2026-12-21' });
    assert.deepEqual([again.added, again.id, again.body], [false, 'F2', r.body]);
    assert.match(I.addNote(r.body, { note: 'Ask before music' }).body, /## Notes\n\n- X1. Ask before music$/);
    assert.throws(() => I.addNote('', {}), /give the rule/);
});

test('categories: other names land in the category, and new sections go in the fixed order', () => {
    assert.equal(I.canonSection('sfx'), 'SFX');
    assert.equal(I.canonSection('## brolls'), 'B-roll');
    assert.equal(I.canonSection('effectx'), 'Effects');
    assert.equal(I.canonSection('Music'), 'Music vibe');
    assert.equal(I.canonSection('Thumbnails'), 'Thumbnails');
    let body = '# W';
    for (const [section, note] of [['music', 'Calm piano'], ['cuts', 'No punch-ins'], ['Thumbnails', 'Face left'], ['', 'Loose'], ['sfx', 'No whooshes'], ['subs', '3 words']]) body = I.addNote(body, { section, note }).body;
    const ol = I.outline(body);
    assert.deepEqual(ol.sections.map(x => x.section), ['Cuts', 'Subtitles', 'SFX', 'Music vibe', 'Thumbnails', 'Notes']);
    assert.deepEqual(ol.sections.map(x => x.rules[0].split('.')[0]), ['C1', 'E1', 'K1', 'L1', 'X1', 'X2']);
    assert.deepEqual(I.outline('# W\n- loose\n\n## Cuts\n- a\n  more\n- b'), { title: 'W', sections: [{ section: '', rules: ['loose'] }, { section: 'Cuts', rules: ['a more', 'b'] }], variations: [] });
});

test('rule ids: hand-written rules get numbered, the legend sits under the title, and numbering is stable', () => {
    const body = I.numberBody('# W\n- loose\n\n## Cuts\n- C4. kept\n- new one\n\n## My own\n- mine\n\n# Variation: Events\n## Cuts\n- fast');
    const lines = body.split('\n');
    assert.equal(lines[0], '# W');
    assert.match(lines[2], /^> Legend: .*A Type & format · B Sequence pattern · C Cuts .* N Process · X other notes\.$/);
    assert.match(lines[3], /^> Variations: /);
    assert.deepEqual(lines.filter(l => l.startsWith('- ')), ['- X1. loose', '- C4. kept', '- C5. new one', '- X2. mine', '- C1. fast']);
    assert.equal(I.numberBody(body), body);
    assert.ok(!I.numberBody('# W\n\n## Cuts\n- a').includes('> Variations'));
    assert.deepEqual(I.ruleId('- F12. Bold'), { id: 'F12', letter: 'F', n: 12 });
    assert.equal(I.ruleId('Bold. Always'), null);
});

test('a rule is pointed at by its id: reworded it keeps the id, removed its number is not handed out again at once', () => {
    const body = '# W\n\n## Titles & text\n\n- F1. Poppins, centred\n- F2. Gold #FFD24D\n\n## Process\n\n- N1. Send point 01 first';
    let r = I.addNote(body, { note: 'Helvetica Neue Bold, left', replaces: 'f1', date: '2026-12-19' });
    assert.deepEqual([r.added, r.replaced, r.id], [true, true, 'F1']);
    assert.match(r.body, /- F1\. Helvetica Neue Bold, left \(2026-12-19\)\n- F2\. Gold #FFD24D/);
    r = I.addNote(body, { note: '', replaces: 'F2.' });
    assert.deepEqual([r.added, r.replaced, r.id], [false, true, 'F2']);
    assert.ok(!r.body.includes('Gold'));
    // moved to another category: a new id there
    r = I.addNote(body, { note: 'Always send point 01 first', replaces: 'N1', section: 'cuts' });
    assert.equal(r.id, 'C1');
    assert.ok(!r.body.includes('N1.'));
    // the last rule of a category replaced within it keeps F2, a new one after it is F3
    r = I.addNote(body, { note: 'Gold on one phrase only', replaces: 'F2', section: 'titles' });
    assert.equal(r.id, 'F2');
    assert.equal(I.addNote(r.body, { note: 'No italics', section: 'titles' }).id, 'F3');
    assert.equal(I.addNote(body, { note: 'x', replaces: 'F9' }).replaced, false);
});

test('variations: their own rules and numbers under the base, a When line, and a replaced rule found in any part', () => {
    let r = I.addNote('# W\n\n## Cuts\n\n- C1. No punch-ins', { variation: 'Events', when: 'team events, montage', section: 'music', note: 'Upbeat', date: '2026-12-19' });
    assert.equal(r.body, '# W\n\n## Cuts\n\n- C1. No punch-ins\n\n# Variation: Events\nWhen: team events, montage\n\n## Music vibe\n\n- L1. Upbeat (2026-12-19)');
    assert.deepEqual([r.id, r.variation], ['L1', 'Events']);
    r = I.addNote(r.body, { variation: 'events', section: 'cuts', note: 'Fast, on the beat' });
    assert.equal(r.id, 'C1');
    r = I.addNote(r.body, { variation: 'Simple', note: 'Subtitles only', section: 'subs' });
    r = I.addNote(r.body, { section: 'sfx', note: 'No whooshes' });
    const ol = I.outline(r.body);
    assert.deepEqual(ol.sections.map(x => x.section), ['Cuts', 'SFX']);
    assert.deepEqual(ol.variations.map(v => [v.name, v.when, v.sections.map(x => x.section).join()]), [['Events', 'team events, montage', 'Cuts,Music vibe'], ['Simple', '', 'Subtitles']]);
    // the rule to change lives in a variation, the new one goes to the base
    r = I.addNote(r.body, { note: 'Music calm on every video', section: 'music', replaces: 'upbeat' });
    assert.deepEqual([r.added, r.replaced], [true, true]);
    assert.ok(!r.body.includes('Upbeat'));
    assert.equal(I.outline(r.body).sections.map(x => x.section).join(), 'Cuts,SFX,Music vibe');
    // an id is looked for in the named variation first: Events C1, not the base's C1
    r = I.addNote(r.body, { variation: 'Events', note: '', replaces: 'C1' });
    assert.ok(r.body.includes('- C1. No punch-ins') && !r.body.includes('Fast, on the beat'));
    assert.equal(I.setWhen('When: old\n\n## Cuts\n\n- a', 'new one'), 'When: new one\n\n## Cuts\n\n- a');
    assert.equal(I.setWhen('When: old\n\n## Cuts\n\n- a', ''), '## Cuts\n\n- a');
    assert.equal(I.addNote('# W', { variation: 'Creative', when: 'skits' }).body, '# W\n\n# Variation: Creative\nWhen: skits');
});

test('addNote replaces by words too: in place, moved when a section is named, or only removed', () => {
    const body = '# W\n\n## Titles\n\n- Poppins Medium, centred\n  with a thin gold line\n- Gold #FFD24D\n\n## Process\n\n- Send point 01 first';
    let r = I.addNote(body, { note: 'Helvetica Neue Bold, left', replaces: 'poppins medium', date: '2026-12-19' });
    assert.deepEqual([r.added, r.replaced], [true, true]);
    assert.equal(r.body, '# W\n\n## Titles\n\n- F1. Helvetica Neue Bold, left (2026-12-19)\n- Gold #FFD24D\n\n## Process\n\n- Send point 01 first');
    r = I.addNote(body, { note: 'Gold only on one phrase', replaces: 'gold #ffd24d', section: 'Thumbnails' });
    assert.ok(!r.body.includes('- Gold #FFD24D'));
    assert.match(r.body, /## Thumbnails\n\n- X1\. Gold only on one phrase$/);
    r = I.addNote(body, { note: '', replaces: 'point 01' });
    assert.deepEqual([r.added, r.replaced], [false, true]);
    assert.ok(!r.body.includes('point 01'));
    assert.equal(I.addNote(body, { note: 'New', replaces: 'not there' }).replaced, false);
});

test('remember makes the file, changes a rule, keeps the earlier version; get_rules gets what fits the timeline', () => {
    const made = I.remember({ client: 'Maya', note: 'Titles in Poppins', section: 'Titles', match: ['mayatalks'] });
    assert.deepEqual([made.created, made.added, made.client, made.id], [true, true, 'Maya', 'F1']);
    const r = I.remember({ client: 'maya', note: 'Titles in Helvetica Neue Bold', replaces: 'F1' });
    assert.deepEqual([r.created, r.replaced, r.id, path.basename(r.file)], [false, true, 'F1', 'Maya.md']);
    const doc = I.readInstructions('MAYA');
    assert.deepEqual(doc.match, ['mayatalks']);
    assert.equal(doc.level, 'client');
    assert.match(doc.text, /^# Maya\n\n> Legend: [^\n]+\n\n## Titles & text\n\n- F1\. Titles in Helvetica Neue Bold \(\d{4}-\d\d-\d\d\)$/);
    assert.match(fs.readFileSync(r.file, 'utf8'), /\n> Legend: /);
    const hist = fs.readdirSync(path.join(I.INSTRUCTIONS_DIR, '_history', 'Maya'));
    assert.equal(hist.length, 1);
    assert.match(fs.readFileSync(path.join(I.INSTRUCTIONS_DIR, '_history', 'Maya', hist[0]), 'utf8'), /Poppins/);
    assert.match(I.remember({ client: 'Maya', note: 'x', replaces: 'nothing like it' }).note, /No earlier rule/);

    I.setInstructions({ client: 'General', text: '# General\n\n- UK spelling on screen' });
    assert.match(I.readInstructions('General').text, /- X1\. UK spelling on screen$/);
    const rules = I.instructionsForRules('@mayatalks 120 Days r1');
    assert.deepEqual(rules.active.map(a => a.client), ['General', 'Maya']);
    assert.deepEqual(rules.clients.map(c => c.client), ['General', 'Maya']);
    assert.deepEqual(I.instructionsForRules('').active.map(a => a.client), ['General']);
    assert.equal(I.getInstructions({ client: 'Nobody' }).found, false);
    assert.deepEqual(I.getInstructions({ context: 'Maya batch 5' }, '').active.map(a => a.client), ['General', 'Maya']);
    assert.throws(() => I.setInstructions({ client: 'General', text: '  ' }), /empty/);
    assert.equal(I.remember({ client: 'Event highlight', level: 'type', section: 'music', note: 'Upbeat, drops on the first testimonial' }).level, 'type');
    assert.deepEqual(I.listInstructions().map(c => [c.client, c.level, c.rules]), [['General', 'general', 1], ['Event highlight', 'type', 1], ['Maya', 'client', 2]]);
    const panel = I.instructionsIpc(null, { op: 'list' }, 'Maya event highlight');
    assert.deepEqual(panel.active, ['General', 'Event highlight', 'Maya']);
    assert.equal(panel.categories.length, 14);
    assert.equal(I.instructionsIpc(null, { op: 'read', client: 'event highlight' }).outline.sections[0].section, 'Music vibe');
    I.remember({ client: 'Maya', summary: 'Financial planner at Acme.', keywords: ['finance', 'CPF'] });
    I.remember({ client: 'Maya', keywords: ['Finance', 'insurance'], variation: 'Events', when: 'huddles', section: 'music', note: 'Upbeat' });
    const active = I.instructionsForRules('Maya Events 2026').active.find(a => a.client === 'Maya');
    assert.deepEqual([active.summary, active.keywords, active.variations], ['Financial planner at Acme.', ['finance', 'CPF', 'insurance'], [{ name: 'Events', when: 'huddles', fits: true }]]);
    assert.match(active.text, /\n> Variations: /);
    assert.equal(I.instructionsForRules('Maya 27 rules').active.find(a => a.client === 'Maya').variations[0].fits, false);
    const renamed = I.instructionsIpc(null, { op: 'variation', client: 'Maya', variation: 'events', rename: 'Team events', when: 'huddles and dinners' });
    assert.deepEqual(renamed.doc.outline.variations.map(v => [v.name, v.when]), [['Team events', 'huddles and dinners']]);
    assert.equal(I.instructionsIpc(null, { op: 'variation', client: 'Maya', variation: 'Team events', remove: true }).doc.outline.variations.length, 0);
    assert.equal(I.listInstructions().find(c => c.client === 'Maya').rules, 2);
    assert.equal(I.instructionsIpc(null, { op: 'delete', client: 'Event highlight' }).deleted, true);
    assert.equal(I.readInstructions('Event highlight'), null);
});
