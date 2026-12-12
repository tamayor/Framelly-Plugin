// Measured eases: 12 curves fitted frame by frame to 53 professional motion-design films.
// From motionmaxxing (github.com/Tejashmakwana/motionmaxxing, runtime/motion.js), Apache License 2.0,
// Copyright Tejas Makwana. The math is copied unchanged; only the TypeScript wrapper is ours.
// Every curve runs f(0) = 0 to f(1) = 1. Some overshoot on the way (crashIn, popOver, bounceHard): never use those on
// numbers or charts, where an overshoot reads as a wrong value.

type Curve = (t: number) => number;

const powerOut = (p: number): Curve => (t) => 1 - Math.pow(1 - t, p);
const powerIn = (p: number): Curve => (t) => Math.pow(t, p);
const expoOut = (k: number): Curve => { const d = 1 - Math.exp(-k); return (t) => (1 - Math.exp(-k * t)) / d; };
const snapRamp = (w: number, tau: number): Curve => {
    const n = w * (1 - Math.exp(-1 / tau)) + (1 - w);
    return (t) => (w * (1 - Math.exp(-t / tau)) + (1 - w) * t) / n;
};
const snapOver = (A: number, ta: number, td: number): Curve => {
    const f = (t: number) => (1 + A * Math.exp(-t / td)) * (1 - Math.exp(-t / ta));
    const n = f(1);
    return (t) => f(t) / n;
};
const springC = (c: number, om: number): Curve => {
    const f = (t: number) => 1 - Math.exp(-c * t) * (Math.cos(om * t) + (c / om) * Math.sin(om * t));
    const n = f(1);
    return (t) => f(t) / n;
};
const smoothP = (p: number): Curve => (t) => { const a = Math.pow(t, p), b = Math.pow(1 - t, p); return a / (a + b); };
const guard = (f: Curve): Curve => (t) => (t <= 0 ? 0 : t >= 1 ? 1 : f(t));

export const MEASURED = {
    crashIn: guard(snapOver(2.0, 0.19, 0.218)),   // hits and slightly passes its mark at once (peak 1.18 at t ~ .27)
    popOver: guard(springC(2.67, 4.36)),          // slow late overshoot, 1.08 at t ~ .72
    bounceHard: guard(springC(1.34, 5.07)),       // big overshoot 1.48: use sparingly
    snapSettle: guard(snapRamp(0.942, 0.118)),    // default hero entry: 54 % of the travel in the first 10 % of the time
    softLand: guard(expoOut(3.41)),               // firm decelerate: the workhorse for text and panels
    whip: guard(powerOut(2.52)),                  // hard decelerating big move
    glide: guard(powerOut(1.7)),                  // gentle ease-out for medium moves
    cruise: guard((t) => t),                      // linear: fades, drifts, counters
    softInOut: guard(smoothP(1.42)),              // symmetric S for opacity / blur
    gentleIn: guard(powerIn(2.07)),               // mild acceleration
    accelExit: guard(powerIn(2.6)),               // the leaving curve
    crashOut: guard(powerIn(3.97))                // hard acceleration into a cut
} as const;

export type MeasuredName = keyof typeof MEASURED;

// The length (frames at 30 fps) each curve was measured at in the films: a good In for it.
export const MEASURED_FRAMES: Record<MeasuredName, number> = {
    crashIn: 10, popOver: 15, bounceHard: 22, snapSettle: 11, softLand: 12, whip: 7, glide: 10, cruise: 9,
    softInOut: 9, gentleIn: 9, accelExit: 13, crashOut: 17
};

// By name, ignoring case, dashes and spaces ('snap-settle', 'snapSettle' and 'snapsettle' are one curve): the panel's
// select fields store lowercase values.
const BY_KEY: Record<string, Curve> = {};
for (const k of Object.keys(MEASURED)) BY_KEY[k.toLowerCase()] = MEASURED[k as MeasuredName];

export function measured(name?: string): Curve | null {
    return name ? BY_KEY[String(name).toLowerCase().replace(/[^a-z]/g, '')] || null : null;
}

// frame -> 0..1 along a measured curve that runs over `frames` frames starting at `from`.
export function measuredAt(name: MeasuredName, frame: number, frames: number, from = 0) {
    return MEASURED[name]((frame - from) / Math.max(1, frames));
}
