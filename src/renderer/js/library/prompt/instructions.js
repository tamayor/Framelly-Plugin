// Prompt tab: Instructions memory. The client instructions folder (src/main/instructions.js): one file per level
// (General > kind of video > client > series), each sorted into the same categories (cuts, sequence pattern, subtitles,
// effects, B-roll, overlays, SFX, music vibe, soundbites ...), with who it is about (summary, keywords) and its
// variations: the kinds of video one client makes, each with rules of its own on top of the file's. Claude adds rules through the MCP `remember` tool as the
// user corrects it; here the user reads them, adds, changes and removes rules, and sets which timelines a file is for.

const INSTR_LAST_KEY = 'sa.instructionsLast';
const INSTR_LEVEL_NAMES = { general: 'General (every video)', type: 'Type of video', client: 'Client', series: 'Series (one client\'s format)' };
const INSTR_ALL = '__all__';

const instr = {
    index: null,        // the last 'list' answer: { clients, active, categories, levels, timeline }
    doc: null,          // the open file: { client, level, match, text, outline }
    variation: '',      // the variation chip that is on ('' = the rules for all of the file's videos)
    cat: INSTR_ALL,     // the category chip that is on
    editing: null       // the rule being changed (its text as stored), or null when the input adds a new one
};

function instrStatus(msg, kind) { showStatus(msg, kind, { target: 'instrStatus', clearAfter: kind === 'bad' ? 6000 : 2500 }); }

// A stored rule "F2. text (2026-12-19)" as { id, text, date }: the id is the category's letter and the rule's number.
function instrSplitRule(rule) {
    const i = /^([A-Z]\d+)\.\s+(.*)$/.exec(String(rule || ''));
    const rest = i ? i[2] : String(rule || '');
    const m = /^(.*?)\s*\((\d{4}-\d{2}-\d{2})\)\s*$/.exec(rest);
    return { id: i ? i[1] : '', text: m ? m[1] : rest, date: m ? m[2] : '' };
}
// What points at a stored rule when it is changed or removed: its id, else its words.
function instrRuleRef(rule) { const r = instrSplitRule(rule); return r.id || r.text; }

// The open file's sections (or with `variation` that variation's) in the order the chips have them:
// [{ section, rules }] with the fixed categories first (also the empty ones), then the file's own sections.
function instrSections(doc, categories, variation) {
    const ol = (doc && doc.outline) || {};
    const v = variation ? (ol.variations || []).find(x => x.name === variation) : null;
    const have = (variation ? (v && v.sections) : ol.sections) || [];
    const out = (categories || []).map(c => ({ section: c.name, hint: c.hint, rules: (have.find(s => s.section === c.name) || { rules: [] }).rules }));
    for (const s of have) if (!out.some(o => o.section === s.section)) out.push({ section: s.section || 'Notes', hint: '', rules: s.rules });
    return out;
}

async function instrCall(o) {
    if (!window.sa || !window.sa.instructions) throw new Error('Update the plugin to use the instructions memory.');
    return window.sa.instructions(o);
}

function instrFillLevels(sel, levels, value) {
    sel.innerHTML = '';
    for (const l of levels) sel.appendChild(createEl('option', { value: l, text: INSTR_LEVEL_NAMES[l] || l }));
    sel.value = value;
}

// The file picker: one group per level, general first; a dot marks the files that fit the open timeline.
function instrRenderIndex(select) {
    const sel = $('instrSel'), ix = instr.index;
    sel.innerHTML = '';
    for (const level of ix.levels) {
        const files = ix.clients.filter(c => c.level === level);
        if (!files.length) continue;
        const group = createEl('optgroup', { label: INSTR_LEVEL_NAMES[level] || level });
        for (const c of files) group.appendChild(createEl('option', { value: c.client, text: (ix.active.includes(c.client) ? '● ' : '') + c.client + ' · ' + c.rules }));
        sel.appendChild(group);
    }
    if (!ix.clients.length) sel.appendChild(createEl('option', { value: '', text: 'No instructions yet' }));
    const names = ix.clients.map(c => c.client);
    sel.value = names.includes(select) ? select : (ix.active.slice(-1)[0] || names[0] || '');
    $('instrActive').textContent = ix.clients.length
        ? (ix.timeline ? 'For "' + ix.timeline + '" Claude reads: ' + (ix.active.join(' → ') || 'nothing yet') + '. The last one wins where they disagree.'
            : 'Open a timeline to see which files Claude reads for it.')
        : 'Nothing here yet. Claude starts a file the first time you correct it or say "remember this for …"; or start one with New.';
}

function instrRenderDoc() {
    const doc = instr.doc, ix = instr.index;
    const has = !!doc;
    for (const id of ['instrLevel', 'instrMatch', 'instrSummary', 'instrKeywords', 'instrAddCat', 'instrAddText', 'instrAdd', 'instrTextBtn', 'instrOpen', 'instrDelete']) $(id).disabled = !has;
    instrFillLevels($('instrLevel'), ix.levels, has ? doc.level : 'client');
    $('instrMatch').value = has ? doc.match.join(', ') : '';
    if (document.activeElement !== $('instrSummary')) $('instrSummary').value = has ? (doc.summary || '') : '';
    if (document.activeElement !== $('instrKeywords')) $('instrKeywords').value = has ? (doc.keywords || []).join(', ') : '';

    // variations: "All videos" (the base rules), one chip per variation, and + to start one
    const variations = (has && doc.outline.variations) || [];
    if (instr.variation && !variations.some(v => v.name === instr.variation)) instr.variation = '';
    const count = (secs) => secs.reduce((n, s) => n + s.rules.length, 0);
    const vars = $('instrVars');
    vars.innerHTML = '';
    const vchip = (value, label, n, hint) => createEl('button', {
        type: 'button', role: 'tab', title: hint || '', 'aria-selected': String(instr.variation === value),
        class: (instr.variation === value ? 'on ' : '') + (n ? 'has' : ''),
        onclick: () => { instr.variation = value; instr.cat = INSTR_ALL; instrSetEditing(null); instrRenderDoc(); }
    }, [label, n ? createEl('i', '', String(n)) : null]);
    vars.appendChild(vchip('', 'All videos', has ? count(doc.outline.sections) : 0, 'Rules for every video of this file'));
    for (const v of variations) vars.appendChild(vchip(v.name, v.name, count(v.sections), v.when || 'A kind of video with its own rules'));
    if (has) {
        vars.appendChild(createEl('button', {
            type: 'button', class: 'add', text: '+ Variation', title: 'A kind of video this client makes, with its own rules (Creative, Simple, Events ...)',
            onclick: () => { if ($('instrVarNewRow').classList.toggle('hidden') === false) $('instrVarNewName').focus(); }
        }));
    }
    const cur = variations.find(v => v.name === instr.variation);
    $('instrWhenRow').classList.toggle('hidden', !cur);
    $('instrVarRemove').classList.toggle('hidden', !cur);
    if (cur && document.activeElement !== $('instrWhen')) $('instrWhen').value = cur.when || '';

    const sections = instrSections(doc, ix.categories, instr.variation);
    if (instr.cat !== INSTR_ALL && !sections.some(s => s.section === instr.cat)) instr.cat = INSTR_ALL;

    const cats = $('instrCats');
    cats.innerHTML = '';
    const total = sections.reduce((n, s) => n + s.rules.length, 0);
    const chip = (value, label, count, hint) => createEl('button', {
        type: 'button', role: 'tab', title: hint || '', 'aria-selected': String(instr.cat === value),
        class: (instr.cat === value ? 'on ' : '') + (count ? 'has' : ''),
        onclick: () => { instr.cat = value; instrSetEditing(null); instrRenderDoc(); }
    }, [label, count ? createEl('i', '', String(count)) : null]);
    cats.appendChild(chip(INSTR_ALL, 'All', total, 'Every category'));
    for (const s of sections) cats.appendChild(chip(s.section, s.section, s.rules.length, s.hint));

    const addCat = $('instrAddCat');
    const keep = instr.cat !== INSTR_ALL ? instr.cat : addCat.value;
    addCat.innerHTML = '';
    for (const s of sections) addCat.appendChild(createEl('option', { value: s.section, text: s.section }));
    if (sections.some(s => s.section === keep)) addCat.value = keep;
    instrShowHint();

    const box = $('instrRules');
    box.innerHTML = '';
    const shown = sections.filter(s => s.rules.length && (instr.cat === INSTR_ALL || s.section === instr.cat));
    for (const s of shown) {
        if (instr.cat === INSTR_ALL) box.appendChild(createEl('div', 'in-head', s.section));
        for (const rule of s.rules) {
            const r = instrSplitRule(rule);
            box.appendChild(createEl('div', { class: 'in-rule' + (instr.editing === rule ? ' editing' : '') }, [
                r.id ? createEl('span', { class: 'in-id', text: r.id, title: 'The rule\'s id: say "change ' + r.id + '" or "drop ' + r.id + '" to Claude' }) : null,
                createEl('span', { class: 'in-text', text: r.text, title: 'Click to change this rule', onclick: () => { instrSetEditing(rule, s.section); instrRenderDoc(); } }),
                r.date ? createEl('span', 'in-date', r.date) : null,
                createEl('button', { type: 'button', text: '×', title: 'Remove this rule', 'aria-label': 'Remove this rule', onclick: () => instrRemoveRule(rule) })
            ]));
        }
    }
    if (!shown.length) {
        box.appendChild(createEl('div', 'in-empty', !has ? 'Pick or start a file.'
            : instr.cat === INSTR_ALL ? (instr.variation ? 'No rules for ' + instr.variation + ' videos yet. The rules under All videos still apply to them.' : 'No rules yet. Add one below, or let Claude add them as you work.')
                : 'No ' + instr.cat + ' rules for ' + doc.client + (instr.variation ? ' · ' + instr.variation : '') + ' yet.'));
    }
}

function instrShowHint() {
    const c = (instr.index.categories || []).find(x => x.name === $('instrAddCat').value);
    $('instrCatHint').textContent = c ? c.name + ': ' + c.hint + '.' : '';
}

// The input row changes a rule (rule = its stored text) or, with null, adds a new one.
function instrSetEditing(rule, section) {
    instr.editing = rule || null;
    const input = $('instrAddText');
    $('instrAdd').textContent = rule ? 'Update' : 'Add';
    if (rule) {
        input.value = instrSplitRule(rule).text;
        if (section && [...$('instrAddCat').options].some(o => o.value === section)) $('instrAddCat').value = section;
        instrShowHint();
        input.focus();
    }
    document.querySelectorAll('#instrRules .in-rule').forEach(el => el.classList.remove('editing'));
}

async function instrLoadIndex(select) {
    try {
        instr.index = await instrCall({ op: 'list' });
        instrRenderIndex(select !== undefined ? select : (instr.doc ? instr.doc.client : store.get(INSTR_LAST_KEY)));
        await instrOpen($('instrSel').value);
    } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
}

async function instrOpen(client) {
    instr.doc = client ? await instrCall({ op: 'read', client }) : null;
    instr.variation = '';
    if (client) store.set(INSTR_LAST_KEY, client);
    instrSetEditing(null);
    $('instrTextWrap').classList.add('hidden');
    instrRenderDoc();
}

// After a change: the file as it is now, and the picker's counts.
async function instrAfter(r, msg) {
    instr.doc = r.doc || instr.doc;
    instr.index = await instrCall({ op: 'list' });
    instrRenderIndex(instr.doc ? instr.doc.client : undefined);
    instrSetEditing(null);
    instrRenderDoc();
    if (msg) instrStatus(msg, 'ok');
}

async function instrSaveRule() {
    const note = $('instrAddText').value.trim();
    if (!instr.doc || !note) { $('instrAddText').focus(); return; }
    try {
        const was = instr.editing;
        const r = await instrCall({ op: 'remember', client: instr.doc.client, note, section: $('instrAddCat').value, variation: instr.variation || undefined, replaces: was ? instrRuleRef(was) : undefined });
        $('instrAddText').value = '';
        await instrAfter(r, r.added ? ((was ? 'Updated ' : 'Added ') + (r.id || 'the rule') + '.') : (r.note || 'Nothing changed.'));
    } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
}

async function instrRemoveRule(rule) {
    if (!instr.doc) return;
    try {
        const r = await instrCall({ op: 'remember', client: instr.doc.client, note: '', variation: instr.variation || undefined, replaces: instrRuleRef(rule) });
        await instrAfter(r, r.replaced ? 'Rule removed. The earlier version is in instructions/_history.' : 'That rule is no longer there.');
    } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
}

async function instrSaveMeta() {
    if (!instr.doc) return;
    try {
        const r = await instrCall({ op: 'set', client: instr.doc.client, level: $('instrLevel').value, match: $('instrMatch').value.split(','), keywords: $('instrKeywords').value.split(','), summary: $('instrSummary').value });
        await instrAfter(r, 'Saved.');
    } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
}

function initInstructions() {
    if (!$('instrSection')) return;
    bindProxyMenu($('instrMore'), $('instrMoreItems'));
    $('instrSel').addEventListener('change', () => instrOpen($('instrSel').value).catch(e => instrStatus(String(e.message || e), 'bad')));
    $('instrLevel').addEventListener('change', instrSaveMeta);
    $('instrMatch').addEventListener('change', instrSaveMeta);
    $('instrSummary').addEventListener('change', instrSaveMeta);
    $('instrKeywords').addEventListener('change', instrSaveMeta);

    const addVariation = async () => {
        const name = $('instrVarNewName').value.trim();
        if (!instr.doc || !name) { $('instrVarNewName').focus(); return; }
        try {
            const r = await instrCall({ op: 'remember', client: instr.doc.client, variation: name });
            $('instrVarNewName').value = '';
            $('instrVarNewRow').classList.add('hidden');
            instr.variation = r.variation || name;
            instr.cat = INSTR_ALL;
            await instrAfter(r, 'Variation "' + instr.variation + '" added. Say what tells it apart, then add its rules.');
            $('instrWhen').focus();
        } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
    };
    $('instrVarNewSave').addEventListener('click', addVariation);
    $('instrVarNewName').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addVariation(); } });
    $('instrWhen').addEventListener('change', async () => {
        if (!instr.doc || !instr.variation) return;
        try { await instrAfter(await instrCall({ op: 'variation', client: instr.doc.client, variation: instr.variation, when: $('instrWhen').value }), 'Saved.'); }
        catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
    });
    $('instrVarRemove').addEventListener('click', () => {
        if (!instr.doc || !instr.variation) return;
        const name = instr.variation, client = instr.doc.client;
        openConfirmPop($('instrMore'), {
            title: 'Remove "' + name + '"?', message: 'The variation and its rules go. The rules for all videos stay. A copy stays in instructions/_history.', confirmText: 'Remove',
            onConfirm: async () => {
                try {
                    const r = await instrCall({ op: 'variation', client, variation: name, remove: true });
                    instr.variation = '';
                    await instrAfter(r, 'Removed "' + name + '".');
                } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
            }
        });
    });
    $('instrAddCat').addEventListener('change', instrShowHint);
    $('instrAdd').addEventListener('click', instrSaveRule);
    $('instrAddText').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); instrSaveRule(); }
        if (e.key === 'Escape' && instr.editing) { $('instrAddText').value = ''; instrSetEditing(null); }
    });

    const newRow = $('instrNewRow');
    $('instrNew').addEventListener('click', () => {
        const open = newRow.classList.toggle('hidden') === false;
        $('instrNew').setAttribute('aria-expanded', String(open));
        if (open) { instrFillLevels($('instrNewLevel'), (instr.index && instr.index.levels) || ['client'], 'client'); $('instrNewName').focus(); }
    });
    const create = async () => {
        const name = $('instrNewName').value.trim();
        if (!name) { $('instrNewName').focus(); return; }
        try {
            const r = await instrCall({ op: 'set', client: name, level: $('instrNewLevel').value, text: '# ' + name });
            $('instrNewName').value = '';
            newRow.classList.add('hidden');
            $('instrNew').setAttribute('aria-expanded', 'false');
            instr.cat = INSTR_ALL;
            await instrAfter(r, r.created ? 'Started "' + r.client + '".' : '"' + r.client + '" was already there.');
        } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
    };
    $('instrNewSave').addEventListener('click', create);
    $('instrNewName').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } });

    $('instrTextBtn').addEventListener('click', () => {
        if (!instr.doc) return;
        $('instrTextArea').value = instr.doc.text;
        $('instrTextWrap').classList.remove('hidden');
        $('instrTextArea').focus();
    });
    $('instrTextCancel').addEventListener('click', () => $('instrTextWrap').classList.add('hidden'));
    $('instrTextSave').addEventListener('click', async () => {
        if (!instr.doc) return;
        try {
            const r = await instrCall({ op: 'set', client: instr.doc.client, text: $('instrTextArea').value });
            $('instrTextWrap').classList.add('hidden');
            await instrAfter(r, 'Saved. The earlier version is in instructions/_history.');
        } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
    });
    $('instrOpen').addEventListener('click', () => instrCall({ op: 'open', client: instr.doc && instr.doc.client }).catch(e => instrStatus(String(e.message || e), 'bad')));
    $('instrDelete').addEventListener('click', () => {
        if (!instr.doc) return;
        const name = instr.doc.client;
        openConfirmPop($('instrMore'), {
            title: 'Delete "' + name + '"?', message: 'Claude stops following these rules. A copy stays in instructions/_history.', confirmText: 'Delete',
            onConfirm: async () => {
                try {
                    await instrCall({ op: 'delete', client: name });
                    instr.doc = null;
                    await instrLoadIndex(null);
                    instrStatus('Deleted "' + name + '".', 'ok');
                } catch (e) { instrStatus(String((e && e.message) || e), 'bad'); }
            }
        });
    });

    instrLoadIndex();
    // Claude writes to the folder while the panel is in the background: read it again when the panel is looked at.
    window.addEventListener('focus', () => {
        if (instr.editing || !$('instrTextWrap').classList.contains('hidden') || !$('instrVarNewRow').classList.contains('hidden')
            || ['instrAddText', 'instrSummary', 'instrKeywords', 'instrWhen', 'instrMatch'].includes(document.activeElement && document.activeElement.id)) return;
        instrLoadIndex();
    });
}
