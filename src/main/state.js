// STABILITY: STABLE. Settled and tested. Don't edit unless the task is about this file and the owner OKs it (see STABILITY.md).
// Mutable runtime state shared between main-process modules.
// Anything that more than one module reads or writes lives here (always access it as `state.x`, never copy it).

module.exports = {
    hasSeenResolve: false,
    isQuitting: false,
    // Freeze guard (2026-12-04 hang): Resolve is quitting or has crashed (lifecycle.js quitTrace / ResolveQuit). The polls,
    // background readers, MCP tools and preview updates make no more Resolve calls after this (list: STABILITY.md):
    // a WorkflowIntegration call into a Resolve that is shutting down can block for good.
    resolveGoing: false,
    // Freeze guard (2026-12-07 crash): epoch ms until which background Fusion readers stay off. poll.js sets it when the
    // project changes or the project / timeline goes away (Resolve is closing the old project's comps then).
    resolveSettleUntil: 0,
    // Freeze guard: epoch ms when the Fusion helper's circuit breaker opened (0 = healthy). Background readers stay off.
    bridgeDown: 0,
    resolveObj: null,
    subCache: { key: '', at: 0, list: [] },
    applying: false,
    lastPoll: null,
    lastPlacedItemId: null,
    lastPlacedAudioId: null,
    appIdle: false,
    parkArmed: false,
    ofxLeft: new Map(),
    tplState: { text: { auto: null, broken: false, good: 0 }, multitext: { auto: null, broken: false, good: 0 } },
    presetTpl: new Map(),      // preset title template name -> { auto, broken, good } (see presetTplState)
    titleMpiTries: 0,          // how often GetMediaPoolItem was asked of an inserted title (apply.js; never answers)
    liveSession: null,
    placePrefs: null,          // the panel's Placement settings (locked / disabled / first-empty / track range), for MCP placements
    bridge: null,
    bridgeRender: null,        // optional second Fusion helper for renders (perf.json renderProcess, fusion-bridge.js)
    lastSelection: null,       // { at, items, types } the clips selected in Resolve, read by poll() and reused by seg-watch.js / anim-timing.js
    playhead: null,            // { tlName, frame, at, prevFrame, prevAt } the poll's last two playhead readings (playback.js isPlaying)
    segSweepHot: 0,            // Date.now() of the last change that seg-watch's sweep should look at soon
    mainWindow: null,
    resolveWatchTimer: null,
    segWatchTimer: null,
    segSweepTimer: null
};
