# Stability map: what to leave alone

Read this before editing code. Resolve froze or crashed on 11-25, 12-04, 12-06 and 12-07 (2026), and every time the
cause was in code that talks to Resolve or to the Fusion helper: blocking WorkflowIntegration calls, background
Fusion readers running through a quit or a project switch, and bursts of timeline edits. At the same time, agents
kept changing settled code as a side effect of other tasks. This file says which modules are settled, which ones can
freeze Resolve, and which ones are open for normal work.

Each STABLE and FRAGILE source file also carries a one-line `STABILITY:` header at the top. ACTIVE files have none.

## The rules

- **STABLE**: settled and tested. Don't edit unless the task is explicitly about that file **and** the owner OKs it.
  No drive-by cleanups, renames or reformatting.
- **FRAGILE**: Resolve-facing or freeze-relevant. One change at a time, never as a side effect of another task.
  Turn the perf log on (`<data>/_app/perf.json` `enabled: true`, or the MCP `perf` tool), sync to the installed copy, and test in Resolve before
  calling it done. Keep the freeze guards below in place.
- **ACTIVE**: normal work. Still follow AGENTS.md and CLAUDE.md (and change Resolve-facing parts with care).

## STABLE

| Module | Why |
| --- | --- |
| `src/main/stack.js` | Stacked captions; not implicated in the freezes. Carries the placement-gap freeze guard (below). |
| `src/main/ipc.js` | Pinned by `contract.test.js`. Only add channels; don't restructure. |
| `src/main/config.js`, `names.js`, `state.js` | Shared state is read as `state.x`; never cache the applying lock. `state.js` holds the freeze-guard flags. |
| `src/main/cache.js`, `perf.js`, `log.js` | Settled. Keep `promiseApi` 'off', `renderProcess` false and `apiTimeoutSec` 0 until benchmarked in Resolve. |
| `src/main/library.js`, `library-actions.js`, `library-overwrite.js`, `png-compress.js`, `fonts.js`, `boilerplates.js` | File-only preset library; not implicated in the freezes. |
| `src/main/fusion-setting.js`, `retime.js` | Read .setting files; tested. |
| `src/main/sfx.js`, `sfx-level.js` | Sound files and peak window; tested. |
| `src/main/auto-plan.js`, `regroup.js`, `line-break.js`, `layout.js` (+ `layouts/`) | Pure planning, not Resolve-facing; tested. |
| `src/main/playback.js`, `selection.js`, `clip-colors-db.js`, `addon-controls.js` | Small, untouched for weeks; not implicated in the freezes. |
| `src/main/index.js`, `window.js` | Start-up and window. Slow start-up on 12-07 came from the bridge, not from these. |
| `src/preload.js`, `main.js` | Pinned by `contract.test.js`. |
| `src/python/auto_cut.py`, `broll_cutout.py`, `news_match_cut.py`, `subject_matte.py`, `subject_tracker.py` | Audited 11-20; they don't talk to Resolve. |
| `mcp/framelly-mcp.js`, `mcp/el-sa-mcp.js` | Thin MCP proxy (schemas come from `tool-schemas.js`) and the old-name shim. |
| `installer/` (all .js) | Not in the runtime; tested (installer-items, self-update, names). |
| `src/renderer/js/stage/` | Preview stage; not implicated in the freezes. |
| `src/renderer/js/ui/` | Shared primitives (dom, status, tabs, popovers): the shared layer in AGENTS.md. |
| `src/renderer/js/workers/`, `src/renderer/js/dev/` | Untouched for weeks. |

## FRAGILE

| Module | Why |
| --- | --- |
| `src/main/resolve.js` | The connection and every Resolve call. The 12-04 hang was the main thread blocked in a WI call that never returned. |
| `src/main/workflow-integration.js` | Loader for the native addon named in the 12-04 hang stack. Leave it alone. |
| `src/main/resolve-load.js` | Busy back-off and `backgroundPaused()`: decides whether sweeps and polls fire while Resolve struggles. |
| `src/main/poll.js` | Playhead and subtitle polling; sets the project-switch settle window. |
| `src/main/seg-watch.js` | 1 s background sweep through the Fusion helper; sweeps took 12-40 s before the 12-07 crash. |
| `src/main/fusion-bridge.js` | Python helper process: lanes, retries, timeouts and the circuit breaker. |
| `src/python/fusion_bridge.py` | Most-churned file. Never GetInput a follower-driven Text+ (deadlock). Don't split it yet. |
| `src/main/apply.js` | Main placement action and the `state.applying` lock. |
| `src/main/placement.js` | Title insert, trim and AppendToTimeline. |
| `src/main/row-sfx.js` | The 11-25 Fairlight deadlock fix (moveRowCopies); delete + append of row sounds. |
| `src/main/anim-timing.js` | Timing bar and word-lane release: the trigger of the 11-25 deadlock. |
| `src/main/sfx-import.js` | Media Pool import of sounds that go on audio tracks (the Fairlight path). |
| `src/main/live-preview.js` | Preview in Resolve inserts and deletes clips repeatedly. |
| `src/main/timeline-sync.js` | Pushes panel edits to the latest clip while values change. |
| `src/main/automation.js` | MCP HTTP server and lock; refuses tools while Resolve is going. Still gaining tools: add, don't rework. |
| `src/main/auto-session.js` | MCP waits for a free panel (`otherHold`, the lock path). |
| `src/main/lifecycle.js` | Quits the panel with Resolve; sets `state.resolveGoing`. |
| `src/main/timeline-snapshot.js` | One timeline read per placement; on the hot path while Resolve is slow. |
| `src/main/settle.js` | Second wake of Fusion. |
| `src/main/fusion-fixes.js` | Wake settings (wakeLock, refreshIfRecentWake): the knob for freeze-related behaviour. |
| `src/main/repair.js` | Inserts a clip and removes the old one. |
| `src/main/previews.js` | Preset previews: inserts and deletes a temporary title, moves the playhead, captures through the Fusion helper, and sweeps orphaned preview clips (`sweepTempClips`). |
| `src/main/clip-controls.js` | Live writes to placed clips from sliders. |
| `src/main/effect-presets.js` | Adds Fusion and OFX effects; `fx_get` is polled and now gated by `backgroundPaused()`. |
| `src/main/title-templates.js` | installAllTemplates at start-up; Resolve 21.2 throws for a template not scanned yet. |
| `src/renderer/js/timeline/` (incl. `anim-timing/`, `clip-controls/`) | Word lane and timing bar sends (the 11-25 trigger); serialised commits. |
| `src/renderer/js/live/` | Preview in Resolve UI. |
| `src/renderer/js/core/` | Poll loop, idle handling and the throttled sender: how often the panel calls Resolve. |

## ACTIVE

| Module | Why |
| --- | --- |
| `src/main/auto-place.js` | MCP place service. Resolve-facing: change with care. |
| `src/main/word-fit.js`, `tool-schemas.js`, `edit-rules.js`, `glossary.js` | MCP / rules work in progress; tested. |
| `src/main/chat.js`, `chat-events.js`, `chat-history.js` | Chat tab: runs the Claude Code CLI per message (with the conversation's model) and reads its stream; keeps every conversation (`_app/chat/<id>.json` + `index.json`). One Resolve call of its own (the project's name, to pick the conversation); `chat-events.js` is pure and `chat-history.js` works on a folder it is given, both tested. |
| `src/main/instructions.js` | Instructions memory (`<data>/instructions`): files only, no Resolve calls; tested. |
| `src/main/broll.js`, `broll-footage.js`, `broll-suggest.js`, `broll-vibe.js`, `broll-words.js` | B-roll is still growing. |
| `src/main/collage.js`, `collage-plan.js` | Collage. |
| `src/main/auto-cut.js`, `cut-tools.js`, `match-cut.js`, `media-analysis.js` | Cut tab and measuring (auto-cut / match-cut call AppendToTimeline: care). |
| `src/main/spotlight.js`, `subject-track.js` | Spotlight (subject-track is close to STABLE). |
| `src/main/color-picker.js`, `self-update.js`, `app-version.js` | Recent additions. |
| `src/renderer/js/library/` | Presets, Effects, B-roll, Prompt, Collage tabs. |
| `src/renderer/js/components/` | `preset-preview.js` has a PROTECTED block: never without the owner's approval. |
| `src/renderer/js/app/` | Only `init*()` wiring. |
| `src/renderer/js/design/` | Not implicated in the freezes. |

## Freeze guards (added 2026-12-07)

Comments in the code start with `Freeze guard (...)`. Don't remove one without a Resolve test that shows it is not
needed.

- **`state.resolveGoing`** (`state.js`): set by `lifecycle.js` in the ResolveQuit callback and in `quitTrace`, before
  `quitPlugin()`. After it, the guarded paths make no more Resolve calls: `poll.js` (`poll` returns the last poll,
  `liveFrame` a busy answer), `automation.js` refuses new tool calls, a running `place_stack` stops at its next
  `placementGap`, `live-preview.js liveUpdate`, `anim-timing.js clipTiming` and the deferred row-sound refit,
  `clip-controls.js clipControls`, `fx_get` and the seg-watch readers return busy / skip, and `lifecycle.js cleanup()`
  skips the preview restore and loop restore (the preview's clips stay in the registry; the next preview / placement
  sweeps them). Other IPC handlers (user actions such as placing) are not guarded.
- **`state.resolveSettleUntil`** (`state.js`, set in `poll.js noteProject`): a project change, or the project /
  timeline going away, keeps background Fusion readers off for 5 s (Resolve crashed tearing down the old project's
  comps on 12-07).
- **`state.bridgeDown` circuit breaker** (`fusion-bridge.js`): two helper timeouts in a row open it. Background reads
  (`seg_watch`, `seg_sweep`, `fx_get`, `glass_gc`, `timing_get`, `controls_get`) then fail at once, queued background
  reads are dropped (writes are never cancelled), a new helper starts at most once per 20 s, and a timer pings every
  20 s while it is open (the gated readers never reach the helper, so they cannot be what probes). Any answer closes
  it. A caller can override the op-name rule with `bridgeCall(..., { background })`: a forced `timing_get` (MCP
  `set_timing`, a click on the clip) and placement's `rowFramesFor` pass `background: false` and still ask the helper. Perf records: `bridge.breakerOpen`, `bridge.breakerClosed`, `bridge.timeout.<op>`,
  `bridge.respawn`, `bridge.drainKill`.
- **`backgroundPaused()`** (`resolve-load.js`): returns a reason (`quitting`, `resolve-going`, `project-settling`,
  `bridge-down`) or `''`. `auto-session.js backgroundHeld()` adds `otherHold()` (an MCP tool holds the lock);
  `seg-watch.js` (per tick, per batch and before `glass_gc`) and `effect-presets.js` (`fx_get`) check that one rule
  and return their usual busy / skip answer.
- **`apiTimeoutSec`** (`perf.json`, `perf.js`, used in `resolve.js`): seconds for `WorkflowIntegration.SetAPITimeout`.
  Default **0 = off**. Turn it on (try 60) only after benchmarking it in Resolve.
- **Project-switch cache drop** (`fusion_bridge.py`): the helper compares the project's unique id as well as the
  timeline id and clears its comp / tool handle caches (`_fx_nodes`, `_fx_reads`, `_fx_bakes`) on a switch.
- **Row sounds** (`row-sfx.js`, `anim-timing.js`): the `GetRightOffset().catch` TypeError with the sync API (which made
  every refit a delete + AppendToTimeline) is fixed; the refit after a timing commit is batched (1.2 s after the last
  commit) instead of awaited per key press; the heavy replace path is recorded as `rowSfx.refit.replace`.
- **Serialised timing commits** (`src/renderer/js/timeline/anim-timing.js`): one commit in flight, the latest pending
  per clip sent after it.
- **Effects poll only while the panel has focus** (`src/renderer/js/library/effects/list.js`): the 0.7 s `fx_get` poll
  stops when the panel loses focus and restarts on focus.
- **Placement gap** (`stack.js placementGap`): 200 ms between back-to-back title inserts, and up to 3 s more while
  `resolveBusy()`.
- Defaults that stay as they are: `promiseApi: 'off'`, `renderProcess: false`, `apiTimeoutSec: 0`.

## If it freezes again

1. **Before force-quitting**, capture stacks in Terminal: `sample Resolve 10 -file ~/Desktop/resolve-hang.txt` and
   `sample Electron 5` (or `sudo spindump`). Wait about 10 s before force-quitting a Resolve with the beachball.
2. **Copy the perf log right away**: `_debug/perf-log.jsonl*` in this folder. The 5 MB rotation only keeps about 30
   minutes.
3. **Before relaunching Resolve**, look in Activity Monitor for a leftover `fuscript` process from the old session.
   Quit it only while Resolve is closed. After relaunch, check the new `ResolveDebug.txt` has
   `Started script server: <pid>`.
4. **Check port 49152**: if Resolve is up but scripting is dead, `rapportd` may hold 49152. Free it and relaunch Resolve.
5. Check Framelly's debug log for `ResolveQuit callback registered true`, and the perf log for `quit.*`,
   `bridge.breakerOpen` and `rowSfx.refit.replace` records around the freeze.
6. Close the Framelly panel and idle agent sessions that script Resolve before quitting Resolve. Don't run several
   agent sessions scripting the same Resolve at once.
7. Fix project settings that point at missing drives (Working Folders, backup location): `davinci_resolve.log`
   `mkdir failed` lines.
