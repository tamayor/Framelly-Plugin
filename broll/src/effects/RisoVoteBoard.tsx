// Before 2028 special "Tanggal na si VP Sara Duterte" (2026-12-18): the hook, "15 guilty, 4 not guilty, 1 abstention".
// The 20 senator-judges' headshots and names, cut from Philstar's verdict graphic (user: "animate this for the hook fast
// paced", "images and name only"). Fast: one face lands every 2 frames, grouped by vote; the ring says the vote
// (strawberry = guilty, matcha = not guilty, purple = the one abstention, emphasis on the one person the line names).
// No text but the names and the source credit.
// Item: { kind: 'voteboard', x: board centre, y: first row centre, s: scale,
//   img: the face sprite (5 columns of square cells, faces in board order; ReasonScene resolves 'cutImage1' to its data URL),
//   text: 'First/LAST/v;...' in board order (v = g | n | a), steps: the frame each face lands, color: the credit (blank = none) }
// Board order: the guilty first (rows 1-3), then the not guilty (row 4), the abstention last, set a little apart.
import React from 'react';
import { INK, MATCHA, STRAW, WHITE, ARIAL, two, ez } from './RisoKit';

const PURPLE = '#6b3fa0';
const R = 72, PITCH_X = 200, PITCH_Y = 232;

type Face = { first: string; last: string; v: string };
type Board = { kind: string; x: number; y: number; s?: number; img?: string; text?: string; steps?: number[]; color?: string };

const ring = (v: string) => (v === 'n' ? MATCHA : v === 'a' ? PURPLE : STRAW);
// out-of-register plate (BRAND): black behind strawberry / purple shapes, strawberry behind matcha
const plate = (v: string) => (v === 'n' ? STRAW : INK);

const VoteBoard: React.FC<{ it: Board; f: number }> = ({ it, f }) => {
    const faces: Face[] = String(it.text || '').split(';').filter(Boolean).map((t) => { const [first, last, v] = t.split('/'); return { first, last, v: v || 'g' }; });
    const steps = it.steps || [];
    const s = it.s || 1, img = String(it.img || '');
    const cols = 5, rows = Math.ceil(faces.length / cols);
    // a small punch of the whole board when each vote group starts landing (the rhythm of the line)
    const starts = faces.map((fc, k) => (k === 0 || fc.v !== faces[k - 1].v ? steps[k] ?? 0 : null)).filter((a): a is number => a !== null);
    const last = starts.filter((a) => f >= a).pop();
    const punch = last === undefined || last === 0 ? 1 : 1.035 - 0.035 * ez(Math.min(1, two(f - last) / 6));
    const cy = it.y + ((rows - 1) * PITCH_Y) / 2;
    return (
        <g transform={`translate(${it.x} ${cy}) scale(${s * punch}) translate(${-it.x} ${-cy})`}>
            {faces.map((fc, k) => {
                const a = steps[k] ?? 0;
                if (f < a) return null;
                const col = k % cols, row = Math.floor(k / cols);
                // the last row splits the not-guilty four from the abstention by a small gap
                const gap = row === rows - 1 && faces.some((x) => x.v === 'a') ? (fc.v === 'a' ? 16 : -16) : 0;
                const x = it.x + (col - (cols - 1) / 2) * PITCH_X + gap, y = it.y + row * PITCH_Y;
                const sc = 1.16 - 0.16 * ez(Math.min(1, two(f - a) / 6));   // hard cut in, settles on twos (no overshoot)
                const cw = 2 * R;   // one sprite cell drawn at the face's diameter
                return (
                    <g key={k} transform={`translate(${x} ${y}) scale(${sc})`}>
                        <defs><clipPath id={`vbface${k}`}><circle r={R} /></clipPath></defs>
                        <circle cx={9} cy={8} r={R + 7} fill={plate(fc.v)} />
                        <circle r={R + 7} fill={WHITE} />
                        {img && <image href={img} x={-R - col * cw} y={-R - row * cw} width={cols * cw} height={Math.ceil(faces.length / cols) * cw}
                            preserveAspectRatio="none" clipPath={`url(#vbface${k})`} />}
                        <circle r={R + 3} fill="none" stroke={ring(fc.v)} strokeWidth={9} />
                        <circle r={R + 8} fill="none" stroke={INK} strokeWidth={3} />
                        <text x={0} y={R + 40} textAnchor="middle" fontFamily={ARIAL} fontSize={24} fill={INK}>{fc.first}</text>
                        <text x={0} y={R + 70} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={26} letterSpacing={0.5} fill={INK}>{fc.last}</text>
                    </g>
                );
            })}
            {/* PHOTO CREDITS (Ep. 17): the source's name, small, at the lower left, ink on a cream strip */}
            {it.color && (() => {
                const yb = it.y + (rows - 1) * PITCH_Y + R + 118, w = it.color.length * 17 + 24;
                return (
                    <g transform={`translate(${it.x - ((cols - 1) / 2) * PITCH_X - R} ${yb})`}>
                        <rect x={0} y={-26} width={w} height={34} fill="rgba(239,228,204,.85)" />
                        <text x={12} y={0} fontFamily={ARIAL} fontWeight={700} fontSize={24} letterSpacing={1} fill={INK}>{it.color}</text>
                    </g>
                );
            })()}
        </g>
    );
};

export const voteBoardScene = (it: Board, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'voteboard' ? <VoteBoard key={key} it={it} f={f} /> : undefined;
