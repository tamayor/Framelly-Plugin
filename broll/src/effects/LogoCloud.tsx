// Logo cloud: real company and product marks in full colour (lib/logos.tsx) pop in one after another as app tiles,
// on a ring, a row, a grid or scattered around a centre line, then float. "It works with Gmail, Slack and Notion",
// "we tried every tool". Each tile lands on the measured hero curve (snapSettle, lib/measured.tsx) and a synced clip
// lands each logo on its spoken name. A name with no mark shows as a plain chip with the name, so nothing breaks.
// Move after cinetic's Brand / BrandTile (github.com/Leonxlnx/cinetic, MIT).
import React from 'react';
import { Img, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, rand, useInOut, useUnit, wordTimes } from '../lib/common';
import { face, plainClassic, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, stageInk, textWidth } from '../lib/glow';
import { logoFor } from '../lib/logos';
import { MEASURED } from '../lib/measured';

type P = Common & { logos: string[]; layout: string; title: string; stage: string; tile: number; tiles: boolean; driftAmt: number };

export const LogoCloud: React.FC<P> = (p) => {
    const names = (Array.isArray(p.logos) ? p.logos : []).map((s) => String(s).trim()).filter(Boolean).slice(0, 16);
    const n = Math.max(1, names.length);
    const { frame: f0, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(Math.min(D0 * 0.6, 6 + n * 5)));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const times = wordTimes(p, names.length);
    const frame = times ? real : f0;
    const build = Math.max(n, Math.round(Math.min(D * 0.6, 6 + n * 5)));
    const at = times || names.map((_, i) => Math.round((i * build) / n));
    const T = Math.max(40, Number(p.tile) || 120);
    const dark = p.stage === 'dark';
    const ink = stageInk(p.stage, L.bare.color);
    const title = String(p.title || '').trim();
    // the ring stays inside the frame (a tile's half width in from each side); the title shrinks to fit inside the ring
    const maxRx = Math.max(T, (Math.min(clamp(p.x ?? 0.5), 1 - clamp(p.x ?? 0.5)) * W) / u - T * 0.62);
    const ring0 = T * (1.15 + n * 0.16) * 1.25;
    const ringX = Math.min(maxRx, Math.max(ring0, title ? textWidth(title, T * 0.52) / 2 + T * 0.85 : 0));
    const titlePx = title ? Math.min(T * 0.52, (T * 0.52 * Math.max(T * 0.6, 2 * (ringX - T * 0.85))) / Math.max(1, textWidth(title, T * 0.52))) : 0;
    const font = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 600, letterSpacing: '-0.02em' }, C);

    // the place of each tile, in design px from the centre
    const layout = String(p.layout || 'ring');
    const pos = names.map((_, i) => {
        if (layout === 'row') {
            const per = Math.min(n, 6), row = Math.floor(i / per), col = i % per, inRow = Math.min(per, n - row * per);
            const rows = Math.ceil(n / per);
            return { x: (col - (inRow - 1) / 2) * T * 1.35, y: (row - (rows - 1) / 2) * T * 1.35 + (title ? T * 0.9 : 0) };
        }
        if (layout === 'grid') {
            const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), row = Math.floor(i / cols), col = i % cols;
            const inRow = Math.min(cols, n - row * cols);
            return { x: (col - (inRow - 1) / 2) * T * 1.4, y: (row - (rows - 1) / 2) * T * 1.4 };
        }
        if (layout === 'scatter') {
            // seeded spots in a wide band around the middle, kept apart by the golden angle
            const a = i * 2.39996 + rand(i + 3) * 0.5, r = (0.55 + rand(i + 11) * 0.45) * T * 3.1;
            return { x: Math.cos(a) * r * 1.35, y: Math.sin(a) * r * 0.8 };
        }
        // the ring clears the centre line: wide enough for the title plus a tile either side
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2, R = T * (1.15 + n * 0.16);
        return { x: Math.cos(a) * ringX, y: Math.sin(a) * Math.max(R, title ? T * 1.45 : 0) };
    });
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const tAt = title ? Math.max(0, at[0] - 2) : 0;
    const tk = MEASURED.softLand(clamp((frame - tAt) / 12));

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: driftCss(d) }}>
                {title && (layout === 'ring' || layout === 'scatter' || layout === 'row') && (
                    <div style={{ position: 'absolute', left: 0, top: layout === 'row' ? -T * 0.9 * u * Math.ceil(n / 6) * 0.5 - T * 0.2 * u : 0,
                        transform: `translate(-50%, -50%) translateY(${(1 - tk) * 24 * u}px)`, opacity: clamp(tk * 1.4),
                        ...font, fontSize: (layout === 'ring' ? titlePx : T * 0.52) * u, color: ink, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{title}</div>
                )}
                {names.map((nm, i) => {
                    if (frame < at[i]) return null;
                    const k = MEASURED.snapSettle(clamp((frame - at[i]) / 11));
                    const bob = Math.sin((real / fps) * 1.3 + i * 1.7) * 5 * clamp((frame - at[i] - 11) / 20);
                    const logo = logoFor(nm);
                    const size = T * u;
                    const box: React.CSSProperties = { position: 'absolute', left: pos[i].x * u, top: (pos[i].y + bob) * u, width: size, height: size,
                        transform: `translate(-50%, -50%) translateY(${(1 - k) * 40 * u}px) scale(${0.55 + 0.45 * k})`, opacity: clamp(k * 1.6) };
                    if (!logo) {
                        return (
                            <div key={i} style={{ ...box, width: 'auto', height: 'auto', padding: `${0.16 * size}px ${0.26 * size}px`, borderRadius: size * 0.22,
                                background: '#ffffff', boxShadow: '0 10px 30px rgba(0,0,0,.16)', ...font, fontSize: size * 0.26, color: '#121214', whiteSpace: 'nowrap' }}>{nm}</div>
                        );
                    }
                    if (p.tiles === false) {
                        return <Img key={i} src={dark && logo.dark ? logo.dark : logo.mark} style={{ ...box, objectFit: 'contain' }} />;
                    }
                    const own = logo.tile === 'own';
                    return (
                        <div key={i} style={{ ...box, borderRadius: size * 0.26, background: '#ffffff', overflow: 'hidden', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', boxShadow: `0 ${0.08 * size}px ${0.22 * size}px rgba(0,0,0,${dark ? 0.45 : 0.16})` }}>
                            <Img src={logo.mark} style={own ? { width: size, height: size, objectFit: 'cover' } : { width: size * 0.56, height: size * 0.56, objectFit: 'contain' }} />
                        </div>
                    );
                })}
            </div>
        </Full>
    );
};
