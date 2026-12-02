// Glossary sub-captions (src/main/glossary.js): which terms a caption has, the line's text and where it goes.
const test = require('node:test');
const assert = require('node:assert/strict');
const env = require('../helpers/env');

const G = env.main('glossary');

test('the default glossary explains FA and is on', () => {
    const g = G.cleanGlossary(null);
    assert.equal(g.enabled, true);
    assert.deepEqual(g.terms, [{ term: 'FA', meaning: 'Financial Adviser' }]);
    assert.deepEqual(G.cleanGlossary(g), g);
});

test('terms are cleaned from pairs, maps and "A = B" strings', () => {
    assert.deepEqual(G.cleanGlossary({ terms: { ETF: '(Exchange-Traded Fund)' } }).terms, [{ term: 'ETF', meaning: 'Exchange-Traded Fund' }]);
    assert.deepEqual(G.cleanGlossary({ terms: ['IRA = Individual Retirement Account', 'X', { term: 'IRA', meaning: 'dup' }] }).terms,
        [{ term: 'IRA', meaning: 'Individual Retirement Account' }]);
    assert.equal(G.cleanGlossary({ size: 9 }).size, 1);
});

test('findGlossTerms matches whole, case-sensitive words in order', () => {
    const g = { terms: [{ term: 'FA', meaning: 'Financial Adviser' }, { term: 'ETF', meaning: 'Exchange-Traded Fund' }] };
    assert.deepEqual(G.findGlossTerms('Ask your FA.', g).map(h => h.term), ['FA']);
    assert.deepEqual(G.findGlossTerms("Two FAs and the FA's ETF", g).map(h => h.term), ['FA', 'ETF']);
    assert.deepEqual(G.findGlossTerms('An ETF, then an FA', g).map(h => h.term), ['ETF', 'FA']);
    for (const t of ['fa la la', 'FAQ', 'SOFA', 'no terms']) assert.deepEqual(G.findGlossTerms(t, g), [], t);
    assert.deepEqual(G.findGlossTerms('my FA', Object.assign({}, g, { enabled: false })), []);
});

test('glossText brackets the meanings', () => {
    assert.equal(G.glossText([{ meaning: 'Financial Adviser' }]), '(Financial Adviser)');
    assert.equal(G.glossText([{ meaning: 'A' }, { meaning: 'B' }]), '(A, B)');
    assert.equal(G.glossText([]), '');
});

test('glossY puts the line below the caption, above it when there is no room', () => {
    const b = G.glossY(0.5, 0.1, 0.02, 0.01, 0.08, 0.92);
    assert.equal(b.where, 'below');
    assert.ok(Math.abs(b.y - 0.57) < 1e-9);
    const a = G.glossY(0.88, 0.1, 0.02, 0.01, 0.08, 0.92);
    assert.equal(a.where, 'above');
    assert.ok(Math.abs(a.y - 0.81) < 1e-9);
});
