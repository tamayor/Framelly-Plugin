// STABILITY: ACTIVE.
// Settings > Online sources: the free media sites Claude searches in Chrome when a video needs footage or pictures
// (src/main/media-sources.js keeps the list; get_rules hands it to Claude). The starter sites can be hidden and shown
// again; the user's own can be added and deleted.

const srcUI = { kind: null, busy: false };
const SRC_KINDS = { video: 'Video', photo: 'Photos', both: 'Video + photos', sfx: 'Sound effects' };

function srcSay(text, kind) { showStatus(text, kind, { target: 'srcStatus', clearAfter: kind === 'bad' ? 0 : 4000 }); }

async function srcCall(o) {
    if (srcUI.busy) return null;
    srcUI.busy = true;
    try {
        const r = await window.sa.mediaSources(o);
        if (!r || r.error) throw new Error((r && r.error) || 'No answer from the plugin');
        srcRender(r);
        return r;
    } catch (e) {
        srcSay(String(e && e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''), 'bad');
        return null;
    } finally { srcUI.busy = false; }
}

function srcRow(s) {
    const open = createEl('button', { type: 'button', class: 'ghost src-btn', text: 'Open', title: 'Open ' + s.url + ' in the browser',
        onclick: () => window.sa.openMediaSource({ id: s.id }).catch(e => srcSay(String(e.message || e), 'bad')) });
    const remove = createEl('button', { type: 'button', class: 'ghost src-btn src-remove', text: s.own ? 'Delete' : 'Hide',
        title: s.own ? 'Delete ' + s.name + ' from the list' : 'Hide ' + s.name + ' (Show hidden sites brings it back)',
        onclick: () => srcCall({ remove: s.id }).then(r => { if (r) srcSay(s.name + (s.own ? ' deleted.' : ' hidden.'), 'ok'); }) });
    return createEl('div', { class: 'inset-row src-row', dataset: { id: s.id } }, [
        createEl('span', { class: 'ir-text' }, [
            createEl('span', { class: 'src-name' }, [
                createEl('b', { text: s.name }),
                createEl('span', { class: 'src-kind-chip', text: SRC_KINDS[s.kind] || SRC_KINDS.both }),
                s.own ? createEl('span', { class: 'src-kind-chip src-own', text: 'Yours' }) : null
            ].filter(Boolean)),
            createEl('span', { class: 'ir-sub', text: s.note || s.url })
        ]),
        createEl('span', { class: 'src-act' }, [open, remove])
    ]);
}

function srcRender(r) {
    const box = $('srcList');
    if (!box) return;
    box.textContent = '';
    if (!r.sources.length) box.append(createEl('div', { class: 'inset-row src-empty', text: 'No sources: add one below, or show the hidden ones.' }));
    for (const s of r.sources) box.append(srcRow(s));
    const restore = $('srcRestore');
    restore.textContent = 'Show hidden sites (' + r.hiddenCount + ')';
    restore.classList.toggle('hidden', !r.hiddenCount);
}

async function srcAdd() {
    const name = $('srcName').value.trim(), url = $('srcUrl').value.trim(), note = $('srcNote').value.trim();
    if (!url) { srcSay('Paste the site\'s link first.', 'bad'); $('srcUrl').focus(); return; }
    const r = await srcCall({ add: { name, url, note, kind: srcUI.kind ? srcUI.kind.value : 'both' } });
    if (!r) return;
    for (const id of ['srcName', 'srcUrl', 'srcNote']) $(id).value = '';
    const added = r.sources[r.sources.length - 1];
    srcSay((added ? added.name : 'Source') + ' added: Claude searches it from the next video on.', 'ok');
}

function initOnlineSources() {
    if (!$('srcList') || !window.sa || !window.sa.mediaSources) return;
    srcUI.kind = bindTabGroup($('srcAdd').parentElement, { key: 'sk', values: ['both', 'video', 'photo', 'sfx'], buttons: '.src-kind [data-sk]' });
    $('srcAdd').addEventListener('click', srcAdd);
    for (const id of ['srcName', 'srcUrl', 'srcNote']) {
        $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); srcAdd(); } });
    }
    $('srcRestore').addEventListener('click', () => srcCall({ restore: true }).then(r => { if (r) srcSay('Hidden sites are back.', 'ok'); }));
    srcCall({});
}
