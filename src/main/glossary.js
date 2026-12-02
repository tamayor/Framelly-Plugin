// Glossary sub-captions: an acronym in a placed subtitle (FA) gets a small line under the caption with what it stands for
// ("(Financial Adviser)"). The terms live in the editing rules (rules.glossary); auto-place.js places the line as its own
// small clip with the caption's timing. Pure: tested in test/main/glossary.test.js.

// Declared before module.exports: a const in the export list must exist when it runs.
const DEFAULT_GLOSSARY = {
    enabled: true,              // mandatory: every placed caption with a term gets its line
    terms: [{ term: 'FA', meaning: 'Financial Adviser' }],
    presetId: null,             // the small line's preset (id or name); null = "Blur In Fade", else the first Text+ preset
    size: 0.45,                 // the line's text size as a share of the caption's
    gap: 0.008                  // space between the caption and the line, share of the frame height
};

module.exports = { DEFAULT_GLOSSARY, cleanGlossary, findGlossTerms, glossText, glossY };

// { term, meaning } list from an array of pairs, a { FA: 'Financial Adviser' } map or "FA = Financial Adviser" strings.
function cleanTerms(t) {
    let list = [];
    if (Array.isArray(t)) {
        list = t.map(x => {
            if (typeof x === 'string') { const m = x.split(/\s*[=:]\s*/); return { term: m[0], meaning: m.slice(1).join(' ') }; }
            return (x && typeof x === 'object') ? { term: x.term, meaning: x.meaning } : null;
        });
    } else if (t && typeof t === 'object') list = Object.keys(t).map(k => ({ term: k, meaning: t[k] }));
    const seen = new Set();
    return list
        .map(x => x && { term: String(x.term || '').trim(), meaning: String(x.meaning || '').trim().replace(/^\((.*)\)$/, '$1') })
        .filter(x => x && x.term && x.meaning && !seen.has(x.term) && seen.add(x.term))
        .slice(0, 200);
}

function cleanGlossary(g) {
    const d = DEFAULT_GLOSSARY;
    g = (g && typeof g === 'object') ? g : {};
    const num = (v, lo, hi, def) => { const n = Number(v); return (v !== null && v !== undefined && v !== '' && Number.isFinite(n)) ? Math.max(lo, Math.min(hi, n)) : def; };
    return {
        enabled: g.enabled !== false,
        terms: g.terms === undefined ? d.terms.map(x => Object.assign({}, x)) : cleanTerms(g.terms),
        presetId: String(g.presetId || '').trim() || null,
        size: num(g.size, 0.2, 1, d.size),
        gap: num(g.gap, 0, 0.1, d.gap)
    };
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The glossary terms in `text`, in the order they first appear. Whole words only and case-sensitive ("FA", "FAs" and
// "FA's" match; "fa", "FAQ" and "SOFA" do not).
function findGlossTerms(text, glossary) {
    const g = cleanGlossary(glossary);
    if (!g.enabled) return [];
    const s = String(text || '');
    const hits = [];
    for (const t of g.terms) {
        const re = new RegExp('(^|[^\\p{L}\\p{N}])' + esc(t.term) + "(?:'?s)?(?![\\p{L}\\p{N}])", 'u');
        const m = re.exec(s);
        if (m) hits.push({ term: t.term, meaning: t.meaning, at: m.index + m[1].length });
    }
    return hits.sort((a, b) => a.at - b.at).map(({ term, meaning }) => ({ term, meaning }));
}

// "(Financial Adviser)", or "(Financial Adviser, Exchange-Traded Fund)" for several terms.
function glossText(hits) {
    return hits.length ? '(' + hits.map(h => h.meaning).join(', ') + ')' : '';
}

// Centre y (0..1, top-left origin) of the line under a caption centred on `cy` with height `h`; above it when the line
// would leave the safe area [top, bottom].
function glossY(cy, h, lineH, gap, top, bottom) {
    const below = cy + h / 2 + gap + lineH / 2;
    if (below + lineH / 2 <= bottom) return { y: below, where: 'below' };
    const above = cy - h / 2 - gap - lineH / 2;
    if (above - lineH / 2 >= top) return { y: above, where: 'above' };
    return { y: Math.min(bottom - lineH / 2, below), where: 'below' };
}
