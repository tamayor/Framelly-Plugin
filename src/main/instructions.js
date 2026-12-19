// STABILITY: ACTIVE. Client instructions: files only (no Resolve calls).
// Client instructions: a memory that grows with the work. One Markdown file per client or kind of video in
// <data>/instructions ("Maya.md", "Event highlights.md"; "General.md" holds what applies to every video). Claude
// reads the files that fit the timeline before editing (get_rules hands them over as `instructions`), and adds a short
// dated rule whenever the user corrects it or approves a look (MCP `remember`), replacing the rule it changes. The
// user can edit the files by hand too. Every change keeps the file's earlier version in instructions/_history.
//
// Two kinds of depth:
//   - level, from general to specific: general (every video) > type (a kind of video: "Talking head reel", "Event
//     highlight") > client ("Maya") > series (one client's format: "Maya 27 rules"). The files that fit a timeline
//     are read in that order, and the more specific one wins where two disagree.
//   - category: the "## " sections of a file, always in the order of CATEGORIES (type, sequence pattern, cuts, video,
//     subtitles, titles, effects, B-roll, video overlays, audio overlays, SFX, music vibe, soundbites, process).
//
//   - variation: one client (or type) makes several kinds of video ("Creative", "Simple", "Events"). The rules that hold
//     for all of them are the file's base; each "# Variation: <name>" block has its own "When:" line (what tells this
//     kind apart) and its own categories, and beats the base for that kind of video.
//   - id: every rule is numbered inside its category, with the category's letter: "F2" is the second Titles & text rule
//     (A Type & format ... N Process, X anything else). An id stays with its rule when the rule is reworded, and is how
//     a rule is pointed at ("drop F2", "E1 is now 2 words"). A variation numbers its own rules ("List reel F2"). The
//     legend under the title, written by this module on every save, lists the letters.
// The header also says who this is: summary (who the client is and what they talk about) and keywords (their topics:
// finance, insurance, CPF), so the words, B-roll and sounds picked fit the subject.
//
// A file:
//   ---
//   level: client
//   match: maya, mayatalks, acme        words in a timeline name that mean this file applies (its own name always does)
//   keywords: finance, investing, CPF
//   summary: Financial planner at Acme who talks to camera about money habits.
//   ---
//   # Maya
//
//   > Legend: ...
//
//   ## Titles & text
//   - F1. Helvetica Neue Bold, left aligned (2026-12-19)
//
//   # Variation: Events
//   When: team events and huddles, B-roll montage under testimonial voices
//
//   ## Music vibe
//   - L1. Upbeat, drops on the first testimonial (2026-12-19)

const path = require('path');

// Declared before module.exports: a const used in the export list must exist when it runs.
const INSTRUCTIONS_DIR = path.join(require('./config').DATA_DIR, 'instructions');
const GENERAL = 'General';
const MAX_CHARS = 20000;        // one file: get_rules carries the files that apply
const KEEP_HISTORY = 30;        // earlier versions kept per file
const LEVELS = ['general', 'type', 'client', 'series'];      // general to specific: later ones win
// The sections of a file, in file order. `also` = other words for it (remember { section: "sfx" } lands in "SFX").
const CATEGORIES = [
    { name: 'Type & format', hint: 'What kind of video this is: length, aspect, platform, tone, who it is for', also: ['type', 'types', 'format', 'kind'] },
    { name: 'Sequence pattern', hint: 'The order of beats: hook, credibility, points, recap, CTA; what opens and closes', also: ['sequence', 'structure', 'pattern', 'patterns', 'flow', 'hook', 'cta'] },
    { name: 'Cuts', hint: 'Pacing, pauses, takes to keep, jump cuts, cam switching, punch-ins', also: ['cut', 'cutting', 'pacing', 'base cut', 'edit'] },
    { name: 'Video', hint: 'Footage, framing, grade, speed, stabilising', also: ['footage', 'grade', 'colour', 'color', 'framing', 'picture'] },
    { name: 'Subtitles', hint: 'Words per block, lines, font, size, position, colour, spelling', also: ['subtitle', 'subs', 'captions', 'caption'] },
    { name: 'Titles & text', hint: 'Hooks, numbered titles, lower thirds, name tags, end cards: font, colour, size, place, timing', also: ['titles', 'title', 'text', 'fonts', 'lower thirds', 'graphics', 'palette', 'colours', 'colors'] },
    { name: 'Effects', hint: 'Framelly presets and effects to use or avoid, animation in and out, motion feel', also: ['effect', 'effectx', 'fx', 'presets', 'animation', 'motion'] },
    { name: 'B-roll', hint: 'What to show, where it comes from, how long, where it sits, what never to use', also: ['broll', 'brolls', 'b-rolls', 'b roll', 'cutaways'] },
    { name: 'Video overlays', hint: 'Pictures, logos, widgets, disclaimers and graphics over the footage: track, place, timing', also: ['video overlay', 'overlays', 'overlay', 'picture overlays', 'logos'] },
    { name: 'Audio overlays', hint: 'Voice-over, room tone, J and L cuts, ducking, levels', also: ['audio overlay', 'audio', 'voice over', 'vo', 'levels', 'mix'] },
    { name: 'SFX', hint: 'Which sounds on which moments, library, level, what to avoid', also: ['sfx', 'sound effects', 'sound effect', 'sounds', 'sound'] },
    { name: 'Music vibe', hint: 'Mood, genre, tempo, level, where it comes in and drops', also: ['music', 'vibe', 'song', 'track', 'soundtrack'] },
    { name: 'Soundbites', hint: 'Which lines to keep or lead with, quotes, ad-libs, what to cut', also: ['soundbite', 'sound bites', 'quotes', 'bites', 'lines'] },
    { name: 'Process', hint: 'How the work goes: what to send first, approvals, versions, file names, delivery', also: ['workflow', 'review', 'delivery', 'approval'] }
];
const NOTES = 'Notes';          // rules with no category given

module.exports = {
    CATEGORIES, GENERAL, INSTRUCTIONS_DIR, LEVELS, addNote, canonSection, cleanLevel, cleanMatch, cleanName, getInstructions,
    instructionsForRules, instructionsIpc, listInstructions, matchClients, outline, parseDoc, readInstructions, remember,
    numberBody, ruleId, serializeDoc, setInstructions, setWhen, splitBlocks
};

const fs = require('fs');

const HISTORY_DIR = path.join(INSTRUCTIONS_DIR, '_history');
const HOW = 'Editing instructions kept as a memory that grows with the work, from general to specific: level general (every '
    + 'video) > type (a kind of video, e.g. "Talking head reel", "Event highlight") > client > series (one client\'s format). '
    + 'Before editing, follow `active` (the files that fit the timeline name, general first): a more specific file beats a '
    + 'more general one where they disagree. When the client or type is not there, call get_instructions { client } or '
    + '{ context: project / folder / client / kind of video }. What the user says now beats them; they beat the job prompt '
    + 'and the rules\' notes. Each file is sorted into `categories` (cuts, sequence pattern, subtitles, effects, B-roll, video '
    + 'and audio overlays, SFX, music vibe, soundbites ...): read the categories of the work you are doing. Keep the memory '
    + 'growing without being asked: when the user corrects your work, states a preference, passes on client feedback or '
    + 'approves a look or pattern that should carry over, call remember { client, section, note } at once: one short rule '
    + 'or pattern per call, in the user\'s terms, with the values (font, hex, size, frames, dB, track), section = one of '
    + '`categories`. Save it at the most general level it is true for: a habit of the user on every video goes to "General", '
    + 'one for a kind of video to that type\'s file (level: "type"), a client\'s taste to the client. A rule that changes an '
    + 'earlier one: pass `replaces` so the old rule goes. Not for facts about one video only (take maps, timeline lengths, '
    + 'what was built). Each file says who it is about: `summary` (who the client is, what they talk about) and `keywords` '
    + '(their topics): pick words to emphasise, B-roll, pictures and sounds that fit that subject, and keep both current '
    + 'with remember { client, summary, keywords } as you learn more from the transcripts. `variations` are the kinds of '
    + 'video one client makes (e.g. Creative, Simple, Events): the file\'s base rules hold for all of them, and the one '
    + 'variation this video is (`fits` = its name is in the timeline name; else judge by its `when` and the footage, or '
    + 'ask) adds its own rules and beats the base. Ignore the other variations. A rule that is true for one kind only: '
    + 'remember { client, variation, section, note }; a new kind of video for a client: name it with `variation` and say '
    + 'what tells it apart in `when`. Every rule has an id, its category letter + a number (F2; the legend under each '
    + 'file\'s title lists the letters; a variation numbers its own, so say "List reel F2"). Quote the ids when you tell '
    + 'the user which rules you followed or changed, and use them to point at a rule: `replaces: "F2"` rewords that rule '
    + '(it keeps its id), `replaces: "F2"` with an empty note removes it. When the user or the client takes something '
    + 'back ("drop F2", "he no longer wants the gold line"), remove or reword that rule at once: never leave a rule that '
    + 'no longer holds, and never add a second rule that contradicts one that is there. Every chat and every job for a '
    + 'client feeds this memory: before you finish, go over what was said and what you had to redo in this session, and '
    + 'save each lesson that will hold for the next video (and the summary / keywords when you learned more about the '
    + 'client), then tell the user in one line which ids you added, changed or removed.';

// ------------------------------------------------------------------ pure parts (test/main/instructions.test.js)

// A file name made from what the caller typed: no path parts, no leading dot or underscore (those are the folder's own).
function cleanName(client) {
    const name = String(client || '').trim().replace(/\.md$/i, '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ')
        .trim().replace(/^[._\s]+/, '').slice(0, 60).trim();
    if (!name) throw new Error('Name the client or kind of video these instructions are for (e.g. "Maya")');
    return name;
}

// Match words from a list or a "a, b, c" line: lower case, no doubles, at most 20.
function cleanMatch(m) {
    const list = Array.isArray(m) ? m : String(m || '').split(',');
    const seen = new Set();
    return list.map(x => String(x || '').trim().toLowerCase().slice(0, 40)).filter(x => x && !seen.has(x) && seen.add(x)).slice(0, 20);
}

// One of LEVELS, or null when the word is none of them.
function cleanLevel(v) {
    const l = String(v || '').trim().toLowerCase();
    return LEVELS.includes(l) ? l : null;
}

// { level, match, body } of a file's text. The header block is optional (a file the user wrote by hand has none):
// level is then null, and the file counts as general when it is General.md, else as a client's.
function parseDoc(text) {
    const s = String(text || '').replace(/\r\n?/g, '\n');
    const m = /^---\n([\s\S]*?)\n---\n?/.exec(s);
    if (!m) return { level: null, match: [], keywords: [], summary: '', body: s.trim() };
    const field = (k) => { const x = new RegExp('^' + k + ':[ \\t]*(.*)$', 'mi').exec(m[1]); return x ? x[1] : ''; };
    return {
        level: cleanLevel(field('level')), match: cleanMatch(field('match')), keywords: cleanKeywords(field('keywords')),
        summary: cleanSummary(field('summary')), body: s.slice(m[0].length).trim()
    };
}

// Topic words as typed (their letter case is kept: CPF), no doubles, at most 30.
function cleanKeywords(k) {
    const list = Array.isArray(k) ? k : String(k || '').split(',');
    const seen = new Set();
    return list.map(x => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 40)).filter(x => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())).slice(0, 30);
}
// One line of text (the header is a line per field).
const cleanSummary = (v) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 600);

function serializeDoc(doc) {
    const match = cleanMatch(doc && doc.match);
    const level = cleanLevel(doc && doc.level);
    const keywords = cleanKeywords(doc && doc.keywords);
    const summary = cleanSummary(doc && doc.summary);
    const body = String((doc && doc.body) || '').trim();
    const head = (level ? 'level: ' + level + '\n' : '') + (match.length ? 'match: ' + match.join(', ') + '\n' : '')
        + (keywords.length ? 'keywords: ' + keywords.join(', ') + '\n' : '') + (summary ? 'summary: ' + summary + '\n' : '');
    return (head ? '---\n' + head + '---\n' : '') + body + '\n';
}

// A body as its base text and its "# Variation: <name>" blocks ({ name, text } = what is under the heading).
const VARIATION = /^#\s+Variation:\s*(.+?)\s*$/i;
function splitBlocks(body) {
    const out = { base: [], variations: [] };
    let cur = out.base;
    for (const l of String(body || '').split('\n')) {
        const v = VARIATION.exec(l);
        if (v) { const b = { name: v[1].slice(0, 60), lines: [] }; out.variations.push(b); cur = b.lines; } else cur.push(l);
    }
    return { base: out.base.join('\n').trim(), variations: out.variations.map(b => ({ name: b.name, text: b.lines.join('\n').trim() })) };
}
function joinBlocks(blocks) {
    return [blocks.base].concat(blocks.variations.map(v => '# Variation: ' + v.name + (v.text ? '\n' + v.text : ''))).filter(Boolean).join('\n\n').trim();
}
// A variation's "When:" line (what tells this kind of video apart), read from or put at the top of its text.
const WHEN = /^When:[ \t]*(.*)$/mi;
const whenOf = (text) => { const m = WHEN.exec(String(text || '').split(/^##\s/m)[0]); return m ? m[1].trim() : ''; };
function setWhen(text, when) {
    const w = cleanSummary(when).slice(0, 300);
    const rest = String(text || '').replace(/^When:.*\n?/mi, '').trim();
    return ((w ? 'When: ' + w + '\n\n' : '') + rest).trim();
}
const cleanVariation = (v) => String(v || '').replace(/^#+\s*/, '').replace(/^variation:\s*/i, '').replace(/\s+/g, ' ').trim().slice(0, 60);

const levelOf = (name, level) => cleanLevel(level) || (norm(name) === norm(GENERAL) ? 'general' : 'client');

// The category a section name means ("sfx", "Sound effects" -> "SFX"), or the name as typed when it is none of them.
function canonSection(name) {
    const raw = String(name || '').replace(/^#+\s*/, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const n = norm(raw);
    if (!n) return '';
    const c = CATEGORIES.find(x => norm(x.name) === n || x.also.some(a => norm(a) === n));
    return c ? c.name : (n === norm(NOTES) ? NOTES : raw);
}
// Where a section sits in a file: the categories in their order, then the user's own sections, then Notes.
function sectionRank(name) {
    const i = CATEGORIES.findIndex(c => c.name === canonSection(name));
    return i >= 0 ? i : (canonSection(name) === NOTES ? CATEGORIES.length + 1 : CATEGORIES.length);
}

// A file's body as { title, sections: [{ section, rules }], variations: [{ name, when, sections }] } (the Prompt tab's
// list): each rule is a "- " line with the indented lines under it. Rules before the first "## " are under ''.
function outline(body) {
    const blocks = splitBlocks(body);
    const base = outlineBlock(blocks.base);
    return { title: base.title, sections: base.sections, variations: blocks.variations.map(v => ({ name: v.name, when: whenOf(v.text), sections: outlineBlock(v.text).sections })) };
}
function outlineBlock(text) {
    const out = { title: '', sections: [] };
    let cur = null;
    for (const l of String(text || '').split('\n')) {
        const h1 = /^#\s+(.*)$/.exec(l), h2 = /^##\s+(.*)$/.exec(l), b = /^[-*]\s+(.*)$/.exec(l);
        if (h1) { if (!out.title) out.title = h1[1].trim(); cur = null; continue; }
        if (h2) { cur = { section: h2[1].trim(), rules: [] }; out.sections.push(cur); continue; }
        if (b) {
            if (!cur) { cur = { section: '', rules: [] }; out.sections.push(cur); }
            cur.rules.push(b[1].trim());
        } else if (/^\s+\S/.test(l) && cur && cur.rules.length) cur.rules[cur.rules.length - 1] += ' ' + l.trim();
    }
    return out;
}

const norm = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// A rule without its id, date and list mark, for telling the same rule twice.
const bare = (s) => norm(String(s || '').replace(RULE_ID, '').replace(/\(\d{4}-\d{2}-\d{2}\)\s*$/, ''));

// Rule ids. A rule's line is "- F2. text (date)": the letter is its category's place in CATEGORIES (A..N), X for the
// user's own sections and Notes; the number counts up inside one part of the file (the base, or one variation).
const RULE_ID = /^([A-Z])(\d+)\.\s+/;
const OTHER = 'X';
function letterOf(section) {
    const i = CATEGORIES.findIndex(c => c.name === canonSection(section));
    return i >= 0 ? String.fromCharCode(65 + i) : OTHER;
}
// { id, letter, n } of a rule's text ("F2. Bold" or a whole "- F2. Bold" line), or null when it has none.
function ruleId(text) {
    const m = RULE_ID.exec(String(text || '').replace(/^[-*]\s+/, ''));
    return m ? { id: m[1] + m[2], letter: m[1], n: Number(m[2]) } : null;
}
// An id as someone points at it ("f2", "F2.", " F 2 "), or '' when the words are not an id.
function askedId(v) {
    const m = /^\s*([A-Za-z])\s*(\d{1,4})\.?\s*$/.exec(String(v || ''));
    return m ? m[1].toUpperCase() + Number(m[2]) : '';
}
// The next free number for a letter among these lines (never one that is in use; `floor` = a number just freed).
function nextNumber(lines, letter, floor) {
    let max = floor || 0;
    for (const l of lines) { const r = /^[-*]\s+/.test(l) ? ruleId(l) : null; if (r && r.letter === letter) max = Math.max(max, r.n); }
    return max + 1;
}

const LEGEND = /^> (Legend|Variations):.*\n?/gm;
function legendText(hasVariations) {
    const letters = CATEGORIES.map((c, i) => String.fromCharCode(65 + i) + ' ' + c.name).join(' · ');
    return '> Legend: every rule has an id, its category letter + a number (F2 = Titles & text, rule 2). ' + letters + ' · ' + OTHER + ' other notes.'
        + (hasVariations ? '\n> Variations: the rules above the first variation hold for all videos; each variation numbers its own rules, so name it with the id (e.g. "Events F2").' : '');
}

// One part's text with an id given to every rule that has none (rules written by hand, or before ids existed).
function numberBlock(text) {
    const lines = String(text || '').split('\n');
    let letter = OTHER;
    for (let i = 0; i < lines.length; i++) {
        const h = /^##\s+(.*)$/.exec(lines[i]);
        if (h) { letter = letterOf(h[1]); continue; }
        const b = /^([-*])\s+(.*)$/.exec(lines[i]);
        if (b && !ruleId(b[2])) lines[i] = '- ' + letter + nextNumber(lines, letter) + '. ' + b[2];
    }
    return lines.join('\n');
}

// A body as it is saved and handed out: every rule numbered, and the legend under the title (written again each time).
function numberBody(body) {
    const blocks = splitBlocks(String(body || '').replace(LEGEND, ''));
    blocks.variations.forEach(v => { v.text = numberBlock(v.text); });
    const base = numberBlock(blocks.base).split('\n');
    const at = /^#\s+/.test(base[0] || '') ? 1 : 0;
    while (base[at] !== undefined && !base[at].trim()) base.splice(at, 1);
    base.splice(at, 0, ...(at ? [''] : []), ...legendText(blocks.variations.length > 0).split('\n'), ...(base[at] !== undefined ? [''] : []));
    blocks.base = base.join('\n').trim();
    return joinBlocks(blocks);
}

// The files that apply to `context` (a timeline, project or folder name), general first and the most specific last:
// every general file, then each file whose name or one of its match words is in it as whole words ("maya" fits
// "Maya-261204-5", not "mayan").
function matchClients(context, list) {
    const ctx = ' ' + norm(context) + ' ';
    const lv = (c) => LEVELS.indexOf(levelOf(c.client, c.level));
    return (list || []).filter(c => {
        if (levelOf(c.client, c.level) === 'general') return true;
        return [c.client].concat(c.match || []).some(w => { const n = norm(w); return n && ctx.includes(' ' + n + ' '); });
    }).sort((a, b) => lv(a) - lv(b) || String(a.client).localeCompare(String(b.client)));
}

// The body with one rule added (or changed, or removed), in the base or with o.variation in that variation's block
// (made when missing; o.when sets its "When:" line). A rule to replace that is not in that part is looked for in the
// other parts too.
function addNote(body, o) {
    o = o || {};
    const blocks = splitBlocks(body);
    const name = cleanVariation(o.variation);
    let target = null;
    if (name) {
        target = blocks.variations.find(v => norm(v.name) === norm(name));
        if (!target) { target = { name, text: '' }; blocks.variations.push(target); }
        if (o.when !== undefined) target.text = setWhen(target.text, o.when);
    }
    const get = () => (target ? target.text : blocks.base);
    const put = (t) => { if (target) target.text = t; else blocks.base = t; };
    let r = { added: false, replaced: false, id: null };
    if (String(o.note || '').trim() || norm(o.replaces)) {
        r = addNoteIn(get(), o);
        put(r.body);
        if (norm(o.replaces) && !r.replaced) {
            const others = [{ get: () => blocks.base, put: (t) => { blocks.base = t; }, skip: !target }]
                .concat(blocks.variations.map(v => ({ get: () => v.text, put: (t) => { v.text = t; }, skip: v === target })));
            for (const x of others) {
                if (x.skip) continue;
                const gone = addNoteIn(x.get(), { note: '', replaces: o.replaces });
                if (gone.replaced) { x.put(gone.body); r.replaced = true; break; }
            }
        }
    } else if (!name) throw new Error('remember: give the rule to keep in `note`');
    return { body: joinBlocks(blocks), added: r.added, replaced: r.replaced, id: r.id || null, variation: target ? target.name : null };
}

// One part's text with one rule added under "## <section>" (a category by any of its names; made when missing, at its
// place in the order of CATEGORIES), dated. `replaces` = words of an earlier rule:
// that rule (a "- " line and the indented lines under it) is taken out, and the new one takes its place unless a
// section was named. An empty note with `replaces` only removes. The same rule twice is not added again.
// `replaces` may be the earlier rule's id ("F2"). The new rule gets an id (the answer's `id`): the next number of its
// category, or the id of the rule it replaces while it stays in that category.
function addNoteIn(body, o) {
    o = o || {};
    const note = String(o.note || '').replace(/\s*\n\s*/g, ' ').trim().replace(/^[-*]\s+/, '').replace(RULE_ID, '');
    const section = canonSection(o.section);
    const want = norm(o.replaces), wantId = askedId(o.replaces);
    if (!note && !want) throw new Error('remember: give the rule to keep in `note`');
    let lines = String(body || '').split('\n');
    let replaced = false, at = -1, old = null;
    const isBullet = (l) => /^[-*]\s+/.test(l);
    const sectionAt = (i) => { for (let k = i - 1; k >= 0; k--) { const h = /^##\s+(.*)$/.exec(lines[k]); if (h) return h[1]; } return ''; };
    if (want) {
        for (let i = 0; i < lines.length; i++) {
            if (!isBullet(lines[i])) continue;
            let end = i + 1;
            while (end < lines.length && /^\s+\S/.test(lines[end])) end++;
            const rid = ruleId(lines[i]);
            if (wantId ? !(rid && rid.id === wantId) : !norm(lines.slice(i, end).join(' ')).includes(want)) continue;
            old = rid;
            lines.splice(i, end - i);
            replaced = true; at = i;
            break;
        }
    }
    let id = null;
    const result = (added) => ({ body: lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(), added, replaced, id: added ? id : (old && !note ? old.id : null) });
    if (!note) return result(false);
    const same = lines.find(l => isBullet(l) && bare(l.replace(/^[-*]\s+/, '')) === bare(note));
    if (same) { id = (ruleId(same) || {}).id || null; return { body: result(false).body, added: false, replaced, id }; }
    // the id: the replaced rule's while the rule stays in its category, else the category's next number
    const idFor = (sec) => { const L = letterOf(sec); return (old && old.letter === L) ? old.id : L + nextNumber(lines, L, old && old.letter === L ? old.n : 0); };
    const make = (sec) => { id = idFor(sec); return '- ' + id + '. ' + note + (o.date ? ' (' + o.date + ')' : ''); };
    if (replaced && !section) { lines.splice(at, 0, make(sectionAt(at))); return result(true); }
    const title = section || NOTES;
    const bullet = make(title);
    let head = lines.findIndex(l => /^##\s+/.test(l) && canonSection(l) === title);
    if (head < 0) {
        // before the first section that comes later in the order, else at the end
        const next = lines.findIndex(l => /^##\s+/.test(l) && sectionRank(l) > sectionRank(title));
        if (next >= 0) { lines.splice(next, 0, '## ' + title, ''); head = next; }
        else {
            while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
            if (lines.length) lines.push('');
            lines.push('## ' + title, '');
            head = lines.length - 2;
        }
    }
    // after the section's last line that has text (before the next heading)
    let end = head + 1;
    while (end < lines.length && !/^#{1,2}\s+/.test(lines[end])) end++;
    let ins = end;
    while (ins > head + 1 && !lines[ins - 1].trim()) ins--;
    lines.splice(ins, 0, ...(ins === head + 1 ? ['', bullet] : [bullet]));
    // a blank line before every heading (the next section may have followed directly)
    lines = lines.flatMap((l, i) => (i > 0 && /^#{1,2}\s+/.test(l) && lines[i - 1].trim()) ? ['', l] : [l]);
    return result(true);
}

// ------------------------------------------------------------------ files

// A file as it is used: parsed, with every rule numbered and the legend in place (also when the file was written by
// hand; the ids are saved with the next change).
function loadDoc(file) {
    const doc = parseDoc(fs.readFileSync(file, 'utf8'));
    doc.body = numberBody(doc.body);
    return doc;
}

function today() {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

// The file of a client: the one already there under that name (any letter case), else a new one.
function fileOf(client) {
    const name = cleanName(client);
    let found = null;
    try { found = fs.readdirSync(INSTRUCTIONS_DIR).find(f => /\.md$/i.test(f) && f.slice(0, -3).toLowerCase() === name.toLowerCase()); } catch (e) { /* no folder yet */ }
    return { name: found ? found.slice(0, -3) : name, file: path.join(INSTRUCTIONS_DIR, found || name + '.md'), exists: !!found };
}

function listInstructions() {
    let files = [];
    try { files = fs.readdirSync(INSTRUCTIONS_DIR).filter(f => /\.md$/i.test(f) && !/^[._]/.test(f)); } catch (e) { return []; }
    return files.map(f => {
        const file = path.join(INSTRUCTIONS_DIR, f);
        try {
            const doc = loadDoc(file);
            const updated = fs.statSync(file).mtime.toISOString().slice(0, 10);
            const client = f.slice(0, -3);
            const ol = outline(doc.body);
            const count = (secs) => secs.reduce((n, x) => n + x.rules.length, 0);
            const rules = count(ol.sections) + ol.variations.reduce((n, v) => n + count(v.sections), 0);
            return {
                client, level: levelOf(client, doc.level), file, match: doc.match, keywords: doc.keywords, summary: doc.summary,
                variations: ol.variations.map(v => ({ name: v.name, when: v.when })), updated, rules, chars: doc.body.length
            };
        } catch (e) { return null; }
    }).filter(Boolean).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.client.localeCompare(b.client));
}

function readInstructions(client) {
    const f = fileOf(client);
    if (!f.exists) return null;
    const doc = loadDoc(f.file);
    return { client: f.name, level: levelOf(f.name, doc.level), file: f.file, match: doc.match, keywords: doc.keywords, summary: doc.summary, text: doc.body };
}

// The file as it was goes to _history/<client>/<date time>.md before it changes; the oldest beyond KEEP_HISTORY go.
function keepHistory(f) {
    if (!f.exists) return;
    try {
        const dir = path.join(HISTORY_DIR, f.name);
        fs.mkdirSync(dir, { recursive: true });
        const stamp = new Date().toISOString().replace('T', ' ').replace(/:/g, '').slice(0, 17);
        let dst = path.join(dir, stamp + '.md');
        for (let n = 2; fs.existsSync(dst); n++) dst = path.join(dir, stamp + ' ' + n + '.md');
        fs.copyFileSync(f.file, dst);
        const old = fs.readdirSync(dir).filter(x => /\.md$/.test(x)).sort();
        for (const x of old.slice(0, Math.max(0, old.length - KEEP_HISTORY))) fs.unlinkSync(path.join(dir, x));
    } catch (e) { /* history is a convenience: the write still happens */ }
}

function writeDoc(f, doc) {
    const text = serializeDoc(Object.assign({}, doc, { body: numberBody(doc.body) }));
    if (text.length > MAX_CHARS) throw new Error('The ' + f.name + ' instructions would be over ' + MAX_CHARS + ' characters. Tidy them first with set_instructions (merge rules that say the same, drop what no longer holds).');
    fs.mkdirSync(INSTRUCTIONS_DIR, { recursive: true });
    keepHistory(f);
    const tmp = f.file + '.tmp';
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, f.file);
}

// ------------------------------------------------------------------ MCP tools (automation.js)

// remember { client, note, section, replaces, match, level }: one rule added to (or changed in, or with an empty note
// taken out of) a file, which is made when it is the first rule. match adds words to the file's match line; level
// sets the file's level (a new file is a client's unless it says otherwise).
function remember(o) {
    o = o || {};
    const f = fileOf(o.client);
    const doc = f.exists ? loadDoc(f.file) : { level: null, match: [], keywords: [], summary: '', body: '# ' + f.name };
    const meta = o.summary !== undefined || o.keywords !== undefined || o.match !== undefined || cleanLevel(o.level) || (o.variation && o.when !== undefined);
    const hasRule = String(o.note || '').trim() || String(o.replaces || '').trim() || cleanVariation(o.variation);
    if (!hasRule && !meta) throw new Error('remember: give the rule to keep in `note` (or a summary, keywords or a variation)');
    const r = hasRule ? addNote(doc.body, { note: o.note, section: o.section, replaces: o.replaces, variation: o.variation, when: o.when, date: today() })
        : { body: doc.body, added: false, replaced: false, variation: null };
    const match = cleanMatch(doc.match.concat(cleanMatch(o.match)));
    const keywords = cleanKeywords(doc.keywords.concat(cleanKeywords(o.keywords)));       // added to, like match
    const summary = o.summary !== undefined ? cleanSummary(o.summary) : doc.summary;       // replaced: it is one description
    const level = cleanLevel(o.level) || levelOf(f.name, doc.level);
    const changed = r.added || r.replaced || r.body !== doc.body || match.length !== doc.match.length || keywords.length !== doc.keywords.length
        || summary !== doc.summary || level !== levelOf(f.name, doc.level);
    if (changed) writeDoc(f, { level, match, keywords, summary, body: r.body });
    const out = { client: f.name, level, variation: r.variation || undefined, id: r.id || undefined, file: f.file, saved: changed, added: r.added, replaced: r.replaced, created: !f.exists && changed };
    if (o.replaces && !r.replaced) out.note = 'No earlier rule has "' + o.replaces + '"' + (r.added ? ': the new rule was added, the old one (if any) is still there. Read get_instructions { client } and try again with its words.' : '.');
    else if (!r.added && o.note) out.note = 'That rule is already there.';
    return out;
}

// set_instructions { client, text, match }: the whole file rewritten (tidying, merging, a first write-up). The earlier
// version stays in _history.
function setInstructions(o) {
    o = o || {};
    const f = fileOf(o.client);
    if (typeof o.text !== 'string' && o.match === undefined && o.keywords === undefined && o.summary === undefined && !cleanLevel(o.level)) throw new Error('set_instructions: give the new text (Markdown), a summary, keywords, match words or a level');
    const cur = f.exists ? loadDoc(f.file) : { level: null, match: [], keywords: [], summary: '', body: '# ' + f.name };
    const given = typeof o.text === 'string' ? parseDoc(o.text) : null;      // a text with its own header block keeps it
    const body = given ? given.body : cur.body;
    if (!body.trim()) throw new Error('set_instructions: the text is empty. To drop one rule use remember { replaces, note: "" }');
    const match = o.match !== undefined ? cleanMatch(o.match) : (given && given.match.length ? given.match : cur.match);
    const level = cleanLevel(o.level) || (given && given.level) || levelOf(f.name, cur.level);
    const keywords = o.keywords !== undefined ? cleanKeywords(o.keywords) : (given && given.keywords.length ? given.keywords : cur.keywords);
    const summary = o.summary !== undefined ? cleanSummary(o.summary) : ((given && given.summary) || cur.summary);
    writeDoc(f, { level, match, keywords, summary, body });
    return { client: f.name, level, file: f.file, saved: true, created: !f.exists, match, keywords, summary, chars: body.length };
}

// get_instructions { client } = that file's text; { context } (or the timeline the panel sees) = the files that fit.
function getInstructions(o, timeline) {
    o = o || {};
    const list = listInstructions();
    const index = list.map(brief);
    if (o.client) {
        const doc = readInstructions(o.client);
        if (!doc) return { dir: INSTRUCTIONS_DIR, found: false, clients: index, note: 'No instructions for "' + cleanName(o.client) + '" yet. remember { client, note } starts the file.' };
        return Object.assign({ dir: INSTRUCTIONS_DIR, found: true }, doc, { categories: CATEGORIES.map(c => c.name) });
    }
    const context = [o.context, timeline].filter(Boolean).join(' ');
    return { dir: INSTRUCTIONS_DIR, context: context || null, levels: LEVELS, categories: CATEGORIES.map(c => c.name), clients: index, active: activeFor(context, list) };
}

const brief = ({ client, level, match, keywords, summary, variations, updated, rules }) => ({ client, level, match, keywords, summary, variations, updated, rules });

// The files that fit, each with who it is about, its text, and its variations marked `fits` when the variation's name
// is in the context as whole words (the others are for Claude to judge by their `when`).
function activeFor(context, list) {
    const ctx = ' ' + norm(context) + ' ';
    return matchClients(context, list).map(c => {
        try {
            const out = { client: c.client, level: c.level };
            if (c.summary) out.summary = c.summary;
            if (c.keywords.length) out.keywords = c.keywords;
            if (c.variations.length) out.variations = c.variations.map(v => ({ name: v.name, when: v.when, fits: ctx.includes(' ' + norm(v.name) + ' ') }));
            out.text = loadDoc(c.file).body;
            return out;
        } catch (e) { return null; }
    }).filter(Boolean);
}

// For get_rules: how to use the memory, the files there are, and the text of the ones that fit the timeline.
function instructionsForRules(timeline) {
    const list = listInstructions();
    return {
        how: HOW,
        dir: INSTRUCTIONS_DIR,
        timeline: timeline || null,
        levels: LEVELS,
        categories: CATEGORIES.map(c => c.name),
        clients: list.map(brief),
        active: activeFor(timeline, list)
    };
}

// ------------------------------------------------------------------ the panel (Prompt tab > Instructions; ipc 'instructions:call')

// o.op: 'list' (the files, the ones that fit the timeline, the categories) · 'read' { client } (text + outline) ·
// 'remember' / 'set' (as the MCP tools) · 'delete' { client } (the file goes to _history) · 'open' (the folder, or
// { client }'s file, in the file manager). `timeline` = the name the panel's last poll saw.
function instructionsIpc(event, o, timeline) {
    o = o || {};
    const read = (client) => {
        const doc = readInstructions(client);
        return doc ? Object.assign(doc, { outline: outline(doc.text) }) : null;
    };
    if (o.op === 'read') return read(o.client);
    if (o.op === 'remember') { const r = remember(o); return Object.assign(r, { doc: read(r.client) }); }
    if (o.op === 'set') { const r = setInstructions(o); return Object.assign(r, { doc: read(r.client) }); }
    // a variation renamed, described (when) or taken out with its rules
    if (o.op === 'variation') {
        const f = fileOf(o.client);
        if (!f.exists) throw new Error('No instructions for "' + f.name + '"');
        const doc = loadDoc(f.file);
        const blocks = splitBlocks(doc.body);
        const i = blocks.variations.findIndex(v => norm(v.name) === norm(cleanVariation(o.variation)));
        if (i < 0) throw new Error('No variation "' + o.variation + '" in ' + f.name);
        if (o.remove) blocks.variations.splice(i, 1);
        else {
            if (o.when !== undefined) blocks.variations[i].text = setWhen(blocks.variations[i].text, o.when);
            const to = cleanVariation(o.rename);
            if (to && !blocks.variations.some((v, k) => k !== i && norm(v.name) === norm(to))) blocks.variations[i].name = to;
        }
        writeDoc(f, Object.assign({}, doc, { level: levelOf(f.name, doc.level), body: joinBlocks(blocks) }));
        return { client: f.name, saved: true, variation: o.remove ? null : blocks.variations[i].name, doc: read(f.name) };
    }
    if (o.op === 'delete') {
        const f = fileOf(o.client);
        if (f.exists) { keepHistory(f); fs.unlinkSync(f.file); }
        return { deleted: f.exists, client: f.name };
    }
    if (o.op === 'open') {
        fs.mkdirSync(INSTRUCTIONS_DIR, { recursive: true });
        const { shell } = require('electron');
        const f = o.client ? fileOf(o.client) : null;
        if (f && f.exists) shell.showItemInFolder(f.file); else shell.openPath(INSTRUCTIONS_DIR);
        return { dir: INSTRUCTIONS_DIR };
    }
    const list = listInstructions();
    return {
        dir: INSTRUCTIONS_DIR, timeline: timeline || '', levels: LEVELS,
        categories: CATEGORIES.map(({ name, hint }) => ({ name, hint })),
        clients: list.map(brief),
        active: matchClients(timeline, list).map(c => c.client)
    };
}
