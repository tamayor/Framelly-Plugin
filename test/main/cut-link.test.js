// The Cut tab's link pass (src/main/auto-cut.js linkPieces): after the pieces are appended, each piece's picture is
// linked to the sound clips under it, as when a clip is dragged in by hand. Already-linked pieces are left alone.
const test = require('node:test');
const assert = require('node:assert/strict');
const env = require('../helpers/env');

const { linkPieces } = env.main('auto-cut');

// A fake timeline: SetClipsLinked makes one new link group of the clips it is given, as Resolve 21.2 does.
function fakeTimeline(audioTracks, opts) {
    const groups = new Map();         // id -> Set of ids in its group
    const calls = [];
    const all = new Map();
    const item = (id, start, end) => {
        const it = {
            id, GetUniqueId: async () => id, GetStart: async () => start, GetEnd: async () => end,
            GetLinkedItems: async () => [...(groups.get(id) || [])].filter(x => x !== id).map(x => all.get(x))
        };
        all.set(id, it);
        return it;
    };
    const tl = {
        GetTrackCount: async (kind) => kind === 'audio' ? audioTracks.length : 0,
        GetItemListInTrack: async (kind, t) => kind === 'audio' ? audioTracks[t - 1] : [],
        SetClipsLinked: async (list, on) => {
            calls.push(list.map(x => x.id));
            if (opts && opts.refuse) return false;
            const g = new Set(list.map(x => x.id));
            for (const id of g) groups.set(id, on ? g : new Set([id]));
            return true;
        }
    };
    const link = (...its) => { const g = new Set(its.map(x => x.id)); for (const id of g) groups.set(id, g); };
    const linkedIds = (it) => [...(groups.get(it.id) || [])].filter(x => x !== it.id).sort();
    return { tl, item, link, linkedIds, calls };
}

test('unlinked pieces are linked to the sound under them; linked pieces are not touched', async () => {
    const audio = [[]];
    const f = fakeTimeline(audio);
    const v1 = f.item('v1', 0, 100), v2 = f.item('v2', 100, 180);
    const a1 = f.item('a1', 0, 100), a2 = f.item('a2', 100, 180);
    audio[0].push(a1, a2);
    f.link(v2, a2);
    const r = await linkPieces(f.tl, [v1, v2]);
    assert.deepEqual(r, { linked: 1, failed: 0 });
    assert.deepEqual(f.linkedIds(v1), ['a1']);
    assert.deepEqual(f.linkedIds(v2), ['a2']);
    assert.equal(f.calls.length, 1);
});

test('sound on several audio tracks is linked together; picture-only and mismatched pieces are skipped', async () => {
    const audio = [[], []];
    const f = fakeTimeline(audio);
    const v1 = f.item('v1', 0, 50), v2 = f.item('v2', 50, 90), v3 = f.item('v3', 90, 120);
    const a1 = f.item('a1', 0, 50), b1 = f.item('b1', 0, 51);            // A1 and A2 under v1 (A2 one frame long)
    const a3 = f.item('a3', 90, 160);                                      // starts with v3 but runs on: not v3's own
    audio[0].push(a1, a3);
    audio[1].push(b1);
    const r = await linkPieces(f.tl, [v1, v2, v3]);
    assert.deepEqual(r, { linked: 1, failed: 0 });
    assert.deepEqual(f.linkedIds(v1), ['a1', 'b1']);
    assert.deepEqual(f.linkedIds(v2), []);
    assert.deepEqual(f.linkedIds(v3), []);
});

test('a link Resolve refuses is counted, and nothing throws', async () => {
    const audio = [[]];
    const f = fakeTimeline(audio, { refuse: true });
    const v1 = f.item('v1', 0, 40);
    audio[0].push(f.item('a1', 0, 40));
    assert.deepEqual(await linkPieces(f.tl, [v1]), { linked: 0, failed: 1 });
});

test('a timeline without SetClipsLinked is left as it is', async () => {
    assert.deepEqual(await linkPieces({}, []), { linked: 0, failed: 0 });
});
