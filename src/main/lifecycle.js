// STABILITY: FRAGILE. Talks to Resolve; a mistake here can freeze Resolve. One change at a time, tested in Resolve. Read STABILITY.md first.
// Cleanup on exit and auto-quitting when DaVinci Resolve closes.

module.exports = {
    checkResolveAlive, cleanup, quitPlugin, watchResolve
};

const { execFile } = require('child_process');
const { app } = require('electron');
const WorkflowIntegration = require('./workflow-integration');

const state = require('./state');
const { INITIAL_PPID } = require('./config');
const { liveRemove, loopRestore, waitIdle } = require('./live-preview');
const { stopAutomation } = require('./automation');
const { dlog } = require('./log');


// On quit an un-applied Resolve preview (its Text+ / MultiText and sounds) is taken off the timeline and the user's
// own In/Out are put back. That has to finish BEFORE the Resolve connection is torn down, so it is awaited (capped,
// in case Resolve itself is gone). Concurrent calls (window close, beforeunload, before-quit) share one run.
let cleanupRun = null;
// state.resolveGoing is set when the quit is because Resolve itself is going (quitTrace, ResolveQuit): then Resolve's
// menus are not clicked, and the polls, background readers, MCP tools and preview updates stop calling Resolve
// (the guarded paths are listed in STABILITY.md).
function cleanup() {
    if (cleanupRun) return cleanupRun;
    cleanupRun = (async () => {
        // A preview move / placement still running (state.applying) is waited for first: it may be about to put the
        // preview's sound on the timeline, and removing the preview before that would leave the sound behind.
        // Freeze guard (2026-12-04 hang): not when Resolve itself is going. It has already unlocked the project, so the
        // restore cannot land, and a WI call into a quitting Resolve blocked the main thread for good (the 10 s race
        // below cannot fire then). The preview's clips stay in the on-disk registry (live-preview.js regAdd) and the
        // registry sweep (sweepTempClips, run at the start of the next preview, previews.js, and placement, apply.js)
        // removes them next time.
        if (!state.resolveGoing && (state.liveSession || state.applying)) {
            const run = (async () => { await waitIdle(6000); await liveRemove('restore'); })();
            try { await Promise.race([run, new Promise(r => setTimeout(r, 10000))]); } catch (e) { /* the sweep removes it next time */ }
        }
        // The preview's Playback > Loop is turned back off (only when the plugin turned it on: otherwise no-op), capped.
        if (!state.resolveGoing) {
            try { await Promise.race([loopRestore(), new Promise(r => setTimeout(r, 3000))]); } catch (e) { /* ignore */ }
        }
        if (state.resolveWatchTimer) { clearInterval(state.resolveWatchTimer); state.resolveWatchTimer = null; }
        if (state.segWatchTimer) { clearInterval(state.segWatchTimer); state.segWatchTimer = null; }
        if (state.segSweepTimer) { clearInterval(state.segSweepTimer); state.segSweepTimer = null; }
        try { stopAutomation(); } catch (e) { /* ignore */ }
        try { require('./media-analysis').stopAsr(); } catch (e) { /* ignore */ }
        try { require('./broll').brollCancel(); } catch (e) { /* ignore */ }
        // an open Colors panel / 'choose color' dialog (its osascript would outlive the app) and the warm helper
        try { const cp = require('./color-picker'); cp.cancelNativeColor(); cp.stopJxaHelper(); } catch (e) { /* ignore */ }
        try { if (state.bridge) state.bridge.kill(); } catch (e) { /* ignore */ }
        try { if (state.bridgeRender) state.bridgeRender.kill(); } catch (e) { /* ignore */ }
        try { require('./perf').perfFlush(); } catch (e) { /* ignore */ }
        if (!state.resolveGoing) stopQuitWatchdog();      // Resolve going: it stays as the safety net for the steps below
        try { WorkflowIntegration.CleanUp(); } catch (e) { /* ignore */ }
        state.resolveObj = null;
        return true;
    })().finally(() => { cleanupRun = null; });
    return cleanupRun;
}

async function quitPlugin() {
    if (state.isQuitting) return;
    state.isQuitting = true;
    try { if (state.mainWindow && !state.mainWindow.isDestroyed()) state.mainWindow.hide(); } catch (e) { /* ignore */ }
    try { await cleanup(); } catch (e) { /* ignore */ }
    try {
        if (state.mainWindow && !state.mainWindow.isDestroyed()) state.mainWindow.destroy();
    } catch (e) { /* ignore */ }
    try { app.quit(); } catch (e) { /* ignore */ }
    setTimeout(() => process.exit(0), 150).unref();
}

function isPidAlive(pid) {
    if (!pid || pid <= 1) return false;
    try {
        process.kill(pid, 0);
        return true;
    } catch (e) {
        return e && e.code === 'EPERM';
    }
}

// Three ways to notice Resolve going away, cheapest first: Blackmagic's 'ResolveQuit' callback (when the module has
// it), the parent process (Resolve starts this plugin) checked every 1.5 s with a signal 0, and a `pgrep` for the
// Resolve process every PGREP_MS as the fallback (it used to run every 1.5 s: 40 processes a minute for nothing).
const PGREP_MS = 15000;
let lastPgrep = 0;
function watchResolve() {
    try {
        if (typeof WorkflowIntegration.RegisterCallback === 'function') {
            const ok = WorkflowIntegration.RegisterCallback('ResolveQuit', () => {
                // Freeze guard (2026-12-04 hang): first thing, so no poll / reader starts another Resolve call
                state.resolveGoing = true;
                quitTrace('resolve-quit-callback');
            });
            dlog('ResolveQuit callback registered', ok);
        }
    } catch (e) { /* the polls below still catch it */ }
    checkResolveAlive(true);
    state.resolveWatchTimer = setInterval(checkResolveAlive, 1500);
}

function checkResolveAlive(force) {
    if (state.isQuitting) return;
    // 1. If launched as a child of Resolve, auto-close immediately if the parent process exited.
    // Note (2026-12-04 hang investigation): in this install the panel's ppid is 1 (launchd) even while Resolve runs, so
    // INITIAL_PPID is 1 and this check never fires; the ResolveQuit callback and the pgrep below are what notice a quit.
    // Left as is (it still works where Resolve is the real parent).
    if (INITIAL_PPID > 1 && (process.ppid !== INITIAL_PPID || !isPidAlive(INITIAL_PPID))) {
        if (state.hasSeenResolve) {
            quitTrace('parent-gone', { ppid: process.ppid, initial: INITIAL_PPID });
            return;
        }
    }
    // 2. Check if the DaVinci Resolve process is running on macOS (every PGREP_MS, or when asked)
    const now = Date.now();
    if (!force && now - lastPgrep < PGREP_MS) return;
    lastPgrep = now;
    // Once Resolve's PID is known, a signal 0 to it is the answer (no process spawned, no race).
    if (resolvePid) {
        if (isPidAlive(resolvePid)) { pgrepMisses = 0; return; }
        resolvePid = 0;                                 // gone (or restarted): confirm with pgrep below
    }
    // pgrep is a macOS / Linux tool: on Windows the parent-process check above and Resolve's quit callback close the panel.
    if (process.platform === 'win32') return;
    execFile('pgrep', ['-x', 'Resolve'], (err, stdout) => {
        if (state.isQuitting) return;
        const pid = parseInt(String(stdout || '').trim().split(/\s+/)[0], 10);
        if (!err && pid > 1) {
            resolvePid = pid; pgrepMisses = 0;
            state.hasSeenResolve = true;
            startQuitWatchdog(pid);
            return;
        }
        // macOS pgrep fails now and then (exit 3 "Cannot get process list" while processes start / end, e.g. the
        // ffmpeg and Python helpers a timeline preview spawns): only "no match" (exit 1), twice in a row, means gone.
        // A failed check used to quit the panel right after Start.
        const noMatch = err && err.code === 1;
        // pgrep missing (ENOENT) cannot be retried into working: wait for the normal interval, not the next tick
        if (!noMatch) { quitTrace('pgrep-error', { code: err && err.code }, false); if (!(err && err.code === 'ENOENT')) lastPgrep = 0; return; }
        if (!state.hasSeenResolve) return;
        if (++pgrepMisses < 2) { lastPgrep = 0; return; }   // re-checked on the next 1.5 s tick
        quitTrace('resolve-gone', { via: 'pgrep' });
    });
}
let resolvePid = 0, pgrepMisses = 0;

// Last resort when Resolve quits: a small shell outside this process that waits for Resolve's PID to end, then gives
// the panel WATCHDOG_GRACE_S to close by itself and kills it if it is still there. Needed because a WorkflowIntegration
// call that was running when Resolve quit never returns: the main thread stays blocked ("not responding"), so no timer,
// callback or quitPlugin() in here can run any more (seen 2026-12-15: the log stopped mid-call, no quit trace).
// The shell also ends when the panel goes first (closed by hand), and cleanup() kills it.
// Grace was 8 s until 2026-12-16: the quit at 20:42 that day showed the panel frozen in a call from 56.5 s, Resolve gone
// at 57.5 s and the kill at 06.3 s, so the user watched a dead window for 9 s. With Resolve gone, cleanup() makes no
// Resolve calls and finishes well inside 2 s; the Python helper exits on its own when its stdin closes.
const WATCHDOG_GRACE_S = 2;
let watchdog = null, watchdogFor = 0;
function startQuitWatchdog(pid) {
    if (process.platform === 'win32' || !(pid > 1) || watchdogFor === pid) return;
    stopQuitWatchdog();
    try {
        const me = process.pid;
        const sh = 'while kill -0 ' + pid + ' 2>/dev/null && kill -0 ' + me + ' 2>/dev/null; do sleep 1; done; ' +
            'kill -0 ' + me + ' 2>/dev/null || exit 0; sleep ' + WATCHDOG_GRACE_S + '; ' +
            'kill -0 ' + me + ' 2>/dev/null && kill -9 ' + me;
        watchdog = require('child_process').spawn('/bin/sh', ['-c', sh], { detached: true, stdio: 'ignore' });
        watchdog.on('error', () => { watchdog = null; watchdogFor = 0; });
        watchdog.unref();
        watchdogFor = pid;
        dlog('quit watchdog on Resolve pid', pid);
    } catch (e) { watchdog = null; watchdogFor = 0; }
}
function stopQuitWatchdog() {
    try { if (watchdog) watchdog.kill('SIGKILL'); } catch (e) { /* ignore */ }
    watchdog = null; watchdogFor = 0;
}

// Every auto-quit says why in the perf log (perf-log.jsonl, flushed on quit), so a panel that "just closes" can be traced.
function quitTrace(reason, meta, quit = true) {
    try { require('./perf').record('quit.' + reason, 0, meta); } catch (e) { /* ignore */ }
    dlog('[quit]', reason, meta || '');
    // Freeze guard (2026-12-04 hang): mark Resolve as going BEFORE quitPlugin, so poll() and the background readers
    // (resolve-load.js backgroundPaused) stop calling into it while cleanup runs.
    if (quit) { state.resolveGoing = true; quitPlugin(); }
}
