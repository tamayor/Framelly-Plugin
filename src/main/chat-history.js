// Chat tab history: every conversation is one file, <data folder>/_app/chat/<id>.json, and index.json lists them
// (id, title, project, model, updated) so the sidebar never reads the messages. The index is only a cache: a file it
// does not know about (a crash between the two writes, the first start after an update) makes it rebuild from the files.
//
// Files of the earlier versions are taken over by that rebuild: `<project>.json` (one conversation per project, no id)
// and `_app/chat.json` (adopt(), the single conversation of the first version).
//
//   { id, title, renamed, project, model, lastModel, created, updated, sessionId, always: [tool], messages: [...] }

module.exports = { chatTitle, createChatStore, newChatId };

const fs = require('fs');
const path = require('path');

const ID_RE = /^c[a-z0-9]{4,24}$/;
const INDEX = 'index.json';
const TITLE_MAX = 60;

function newChatId(now, rnd) {
    const t = Number.isFinite(now) ? now : Date.now();
    const r = (typeof rnd === 'function' ? rnd : Math.random)();
    return 'c' + t.toString(36) + Math.floor(r * 36 ** 4).toString(36).padStart(4, '0');
}

// The first line of the first message, on one line and at most TITLE_MAX characters.
function chatTitle(text) {
    const line = String(text || '').split('\n').map(s => s.trim()).find(Boolean) || '';
    const one = line.replace(/\s+/g, ' ');
    if (!one) return 'New chat';
    return one.length > TITLE_MAX ? one.slice(0, TITLE_MAX - 1).trimEnd() + '…' : one;
}

function summary(c) {
    return { id: c.id, title: c.title || 'New chat', project: c.project || '', model: c.model || '', updated: c.updated || 0, count: (c.messages || []).length };
}

function writeAtomic(file, data) {
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, file);
}

function readJson(file) {
    try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; }
}

// A conversation file of an earlier version (no id) as a conversation of this one.
function fromOld(d, project, mtime) {
    const firstUser = (d.messages || []).find(m => m && m.role === 'user');
    return {
        id: newChatId(mtime), title: chatTitle(firstUser && firstUser.text), renamed: false, project: String(project || ''),
        model: '', lastModel: '', created: mtime, updated: mtime, sessionId: String(d.sessionId || ''),
        always: Array.isArray(d.always) ? d.always : [], messages: d.messages
    };
}

function createChatStore(dir, opts) {
    const maxKept = (opts && opts.maxKept) || 200;
    let index = null;           // Map id -> summary
    let resolved = {};          // model alias ('' = the user's default) -> the model the CLI last reported for it
    const fileOf = (id) => path.join(dir, id + '.json');

    function writeIndex() {
        try {
            fs.mkdirSync(dir, { recursive: true });
            writeAtomic(path.join(dir, INDEX), { version: 1, resolved, chats: [...index.values()] });
        } catch (e) { /* the index is rebuilt from the files next time */ }
    }

    function files() {
        try { return fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== INDEX); } catch (e) { return []; }
    }

    function rebuild() {
        index = new Map();
        for (const f of files()) {
            const file = path.join(dir, f);
            const d = readJson(file);
            if (!d || !Array.isArray(d.messages)) continue;
            if (d.id && ID_RE.test(d.id) && f === d.id + '.json') { index.set(d.id, summary(d)); continue; }
            if (d.id) continue;                                     // not one of ours
            if (!d.messages.length) { try { fs.unlinkSync(file); } catch (e) { /* left */ } continue; }
            let mtime = Date.now();
            try { mtime = fs.statSync(file).mtimeMs; } catch (e) { /* now */ }
            const c = fromOld(d, d.project !== undefined ? d.project : f.replace(/\.json$/, '').replace(/^No project$/, ''), Math.round(mtime));
            try { writeAtomic(fileOf(c.id), c); fs.unlinkSync(file); index.set(c.id, summary(c)); } catch (e) { /* tried again next start */ }
        }
        writeIndex();
    }

    function readIndex() {
        if (index) return index;
        const d = readJson(path.join(dir, INDEX));
        if (d && Array.isArray(d.chats)) {
            index = new Map(d.chats.filter(s => s && ID_RE.test(s.id)).map(s => [s.id, s]));
            resolved = (d.resolved && typeof d.resolved === 'object') ? d.resolved : {};
            if (files().some(f => !index.has(f.replace(/\.json$/, '')))) rebuild();
        } else {
            rebuild();
        }
        return index;
    }

    return {
        // newest first
        list() { return [...readIndex().values()].sort((a, b) => (b.updated || 0) - (a.updated || 0)); },
        load(id) {
            if (!ID_RE.test(String(id || ''))) return null;
            const d = readJson(fileOf(id));
            return d && d.id === id && Array.isArray(d.messages) ? d : null;
        },
        save(c) {
            readIndex();
            if (!c || !ID_RE.test(String(c.id || ''))) return false;
            if (c.messages.length > maxKept) c.messages = c.messages.slice(-maxKept);
            try {
                fs.mkdirSync(dir, { recursive: true });
                writeAtomic(fileOf(c.id), c);
            } catch (e) { return false; }
            index.set(c.id, summary(c));
            writeIndex();
            return true;
        },
        remove(id) {
            readIndex();
            if (!ID_RE.test(String(id || ''))) return false;
            try { fs.unlinkSync(fileOf(id)); } catch (e) { /* already gone */ }
            const had = index.delete(id);
            writeIndex();
            return had;
        },
        // the newest conversation of `project` ('' = no project open), or null
        latestFor(project) { return this.list().find(s => s.project === String(project || '')) || null; },
        // the single conversation file of the first version becomes a conversation of `project`
        adopt(file, project) {
            const d = readJson(file);
            if (!d || !Array.isArray(d.messages)) return null;
            let mtime = Date.now();
            try { mtime = Math.round(fs.statSync(file).mtimeMs); } catch (e) { /* now */ }
            if (!d.messages.length) { try { fs.unlinkSync(file); } catch (e) { /* left */ } return null; }
            const c = fromOld(d, project, mtime);
            if (!this.save(c)) return null;
            try { fs.unlinkSync(file); } catch (e) { /* adopted once; a copy stays */ }
            return c;
        },
        resolvedModels() { readIndex(); return { ...resolved }; },
        setResolved(alias, model) {
            readIndex();
            const k = String(alias || ''), v = String(model || '');
            if (!v || resolved[k] === v) return;
            resolved[k] = v;
            writeIndex();
        }
    };
}
