// STABILITY: ACTIVE. Settings > Online sources (no Resolve calls).
// Online sources: free / public-domain media sites (video, photos, sound effects) Claude searches in the browser (Claude in Chrome) when a video needs
// footage or pictures the project doesn't have. No API: the list is links plus a note. Framelly ships a starter list;
// the user adds their own and hides the ones they don't want. Saved to media-sources.json in the data folder
// ({ own: [...], hidden: [starter ids] }); get_rules hands the merged list to Claude as `mediaSources`.

const path = require('path');

// Declared before module.exports: a const used in the export list must exist when it runs.
const SOURCES_FILE = path.join(require('./config').DATA_DIR, 'media-sources.json');
const KINDS = ['video', 'photo', 'both', 'sfx'];
// {q} in a url = where the search words go.
const DEFAULT_SOURCES = [
    { id: 'destockd', name: 'Destockd', kind: 'video', url: 'https://www.destockd.com/',
        note: '41,000+ public domain shots from US government films (FedFlix). Type in the site\'s search box, describing what is on screen. No credit needed; for client work check the linked Archive.org / NARA record. Don\'t call its /api/.' },
    { id: 'commons', name: 'Wikimedia Commons', kind: 'both', url: 'https://commons.wikimedia.org/w/index.php?search={q}',
        note: 'Mixed licences: Public domain / CC0 only (CC BY needs a credit).' },
    { id: 'europeana', name: 'Europeana', kind: 'both', url: 'https://www.europeana.eu/en/search?query={q}',
        note: 'European art and history. Filter "Can I use this?" to free re-use.' },
    { id: 'archive', name: 'Internet Archive', kind: 'both', url: 'https://archive.org/search?query={q}',
        note: 'Old films, newsreels, scans. Mixed: read the item\'s licence.' },
    { id: 'loc', name: 'Library of Congress', kind: 'photo', url: 'https://www.loc.gov/photos/?q={q}',
        note: 'US history photos, maps, posters. "No known restrictions" only.' },
    { id: 'smithsonian', name: 'Smithsonian Open Access', kind: 'photo', url: 'https://www.si.edu/openaccess',
        note: 'Objects, science, natural history. CC0 (Open Access) items only.' },
    { id: 'rijksmuseum', name: 'Rijksmuseum', kind: 'photo', url: 'https://www.rijksmuseum.nl/en/search?q={q}',
        note: 'Dutch paintings and prints; public domain works are free to download.' },
    { id: 'met', name: 'The Met', kind: 'photo', url: 'https://www.metmuseum.org/art/collection/search?q={q}&showOnly=openAccess',
        note: 'Art from every era. Open Access (CC0) only.' },
    { id: 'nypl', name: 'New York Public Library', kind: 'photo', url: 'https://digitalcollections.nypl.org/',
        note: 'NYC, maps, prints, old photos. Turn on "Public domain only".' },
    { id: 'nasa', name: 'NASA Image Library', kind: 'both', url: 'https://images.nasa.gov/search?q={q}',
        note: 'Space and Earth. Free to use; no NASA logo or implied endorsement.' },
    { id: 'nga', name: 'National Gallery of Art', kind: 'photo', url: 'https://www.nga.gov/open-access-images.html',
        note: 'Western paintings and drawings. Open Access (CC0) only.' },
    { id: 'bfxr', name: 'Bfxr', kind: 'sfx', url: 'https://www.bfxr.net/',
        note: 'Sound effect maker in the browser (blips, whooshes, zaps, hits, jingles): pick a type, tweak, export WAV. The site states no licence for the sounds made: check before client use.' }
];

module.exports = { DEFAULT_SOURCES, SOURCES_FILE, cleanSource, linkOf, mediaSources, mergeSources, openMediaSource, sourcesForRules };

const fs = require('fs');

function readStore() {
    try {
        const v = JSON.parse(fs.readFileSync(SOURCES_FILE, 'utf8'));
        return { own: Array.isArray(v.own) ? v.own : [], hidden: Array.isArray(v.hidden) ? v.hidden.map(String) : [] };
    } catch (e) { return { own: [], hidden: [] }; }
}

function writeStore(s) {
    const tmp = SOURCES_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(s, null, 1));
    fs.renameSync(tmp, SOURCES_FILE);
}

// A user's entry made valid, or null: http(s) link only, name and note trimmed, kind one of KINDS.
function cleanSource(o) {
    if (!o || typeof o !== 'object') return null;
    let url = String(o.url || '').trim();
    if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
    let u;
    try { u = new URL(url.replace('{q}', 'q')); } catch (e) { return null; }
    if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.username || u.password || !u.hostname.includes('.')) return null;
    const name = String(o.name || '').trim().slice(0, 60) || u.hostname.replace(/^www\./, '');
    const kind = KINDS.includes(o.kind) ? o.kind : 'both';
    const id = String(o.id || '').trim() || 'own-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
    return { id, name, kind, url, note: String(o.note || '').trim().slice(0, 300) };
}

// The list the panel and Claude see: the starter sites not hidden, then the user's own.
function mergeSources(store) {
    const hidden = new Set((store && store.hidden) || []);
    const starters = DEFAULT_SOURCES.filter(s => !hidden.has(s.id)).map(s => ({ ...s, own: false }));
    const own = ((store && store.own) || []).map(cleanSource).filter(Boolean).map(s => ({ ...s, own: true }));
    return { sources: starters.concat(own), hiddenCount: DEFAULT_SOURCES.filter(s => hidden.has(s.id)).length };
}

// The page a link opens: a search template opens with the words, or empty.
function linkOf(s, words) {
    return String(s.url).replace('{q}', encodeURIComponent(String(words || '').trim()));
}

// IPC: o.add = { name, url, note, kind } adds one of the user's own; o.remove = id hides a starter or deletes an own
// one; o.restore = true shows the hidden starters again. Answers the merged list.
function mediaSources(event, o) {
    const store = readStore();
    let changed = false;
    if (o && o.add) {
        const s = cleanSource({ ...o.add, id: '' });
        if (!s) throw new Error('That link doesn\'t look right: paste the site\'s address, e.g. https://www.destockd.com');
        store.own.push(s);
        changed = true;
    }
    if (o && o.remove) {
        const id = String(o.remove);
        if (DEFAULT_SOURCES.some(s => s.id === id)) { if (!store.hidden.includes(id)) store.hidden.push(id); }
        else store.own = store.own.filter(s => s && s.id !== id);
        changed = true;
    }
    if (o && o.restore) { store.hidden = []; changed = true; }
    if (changed) writeStore(store);
    return mergeSources(store);
}

// IPC: open one listed site in the browser (only links on the list).
function openMediaSource(event, o) {
    const s = mergeSources(readStore()).sources.find(x => x.id === (o && o.id));
    if (!s) throw new Error('That source is not on the list any more.');
    return require('electron').shell.openExternal(linkOf(s, o && o.words));
}

// For get_rules: what Claude needs to use the list.
function sourcesForRules() {
    return {
        how: 'When the video needs footage or pictures the project lacks, search these sites in Claude in Chrome like a person (no APIs). Video: Destockd first. Sound effects: the sfx sites (made sounds exported as WAV into the project folder). Public domain / CC0 / no known restrictions only; download into the project\'s folder and log file, site, page URL and licence in its credits.csv. {q} in a url = the search words.',
        sites: mergeSources(readStore()).sources.map(({ name, kind, url, note }) => ({ name, kind, url, note }))
    };
}
