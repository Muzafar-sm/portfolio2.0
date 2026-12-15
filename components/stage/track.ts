// About-track layout: blocks → individually movable lines (docs/ui-spec.md §7, redesign-plan §6).
import type { Block, TrackLink } from '@/lib/view-content';
import { measure, sans, serif } from './shared';

const INK = '#ededeb';
const MUTE = '#8a8a88';
const PILL = '#1c1c1e';

export interface Line {
    w: number;
    h: number;
    y: number; // top, relative to block top
    draw: (_ctx: CanvasRenderingContext2D) => void;
    link?: TrackLink;
    icon?: string; // image to draw at (0, centre)
}

export interface LaidBlock {
    block: Block;
    lines: Line[];
    w: number;
    h: number;
    anchor?: string;
}

function wrapText(font: string, text: string, max: number, spacing = 0) {
    const words = text.split(/\s+/).filter(Boolean);
    const out: string[] = [];
    let line = '';
    for (const w of words) {
        const next = line ? `${line} ${w}` : w;
        if (line && measure(font, next, spacing) > max) {
            out.push(line);
            line = w;
        } else line = next;
    }
    if (line) out.push(line);
    return out;
}

const setFont = (ctx: CanvasRenderingContext2D, font: string, spacing = 0) => {
    ctx.font = font;
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
};

/** Text line(s): font size s, line step `step`, baseline at ~0.8 of the step. */
function textLines(
    out: Line[],
    y: number,
    text: string,
    font: string,
    size: number,
    step: number,
    max: number,
    color = INK,
    link?: TrackLink,
    spacing = 0,
) {
    const lines = wrapText(font, text, max, spacing);
    const h = Math.ceil(Math.max(step, size * 1.32));
    for (const l of lines) {
        const w = Math.ceil(measure(font, l, spacing)) + 4;
        out.push({
            w,
            h,
            y,
            link,
            draw: (ctx) => {
                setFont(ctx, font, spacing);
                ctx.fillStyle = color;
                ctx.fillText(l, 0, size * 1.02);
            },
        });
        y += step;
    }
    return y - step + h;
}

/** A row-wrapped set of small pill tags. */
function tagRows(out: Line[], y: number, tags: string[], max: number) {
    const font = sans(500, 11);
    const padX = 7;
    const gap = 6;
    const rowH = 22;
    let row: { t: string; w: number }[] = [];
    let rowW = 0;
    const flush = () => {
        if (!row.length) return;
        const items = row;
        const w = Math.ceil(rowW);
        out.push({
            w,
            h: rowH,
            y,
            draw: (ctx) => {
                let x = 0;
                for (const it of items) {
                    ctx.fillStyle = PILL;
                    ctx.beginPath();
                    ctx.roundRect(x, 0, it.w, rowH, 4);
                    ctx.fill();
                    setFont(ctx, font);
                    ctx.fillStyle = INK;
                    ctx.fillText(it.t, x + padX, 15);
                    x += it.w + gap;
                }
            },
        });
        y += rowH + gap;
        row = [];
        rowW = 0;
    };
    for (const t of tags) {
        const w = measure(font, t) + padX * 2;
        if (row.length && rowW + gap + w > max) flush();
        rowW += (row.length ? gap : 0) + w;
        row.push({ t, w });
    }
    flush();
    return y - gap;
}

function headingLine(out: Line[], y: number, text: string, extra?: string) {
    const font = sans(500, 12);
    const w = Math.ceil(measure(font, extra ? `${text}  ${extra}` : text)) + 4;
    out.push({
        w,
        h: 16,
        y,
        draw: (ctx) => {
            setFont(ctx, font);
            ctx.fillStyle = MUTE;
            ctx.fillText(extra ? `${text}  ${extra}` : text, 0, 12);
        },
    });
    return y + 16;
}

function layoutBlock(b: Block, max: number, phone: boolean): Line[] {
    const L: Line[] = [];
    let y = 0;
    const after = (gap: number) => (L.length ? gap : 0);
    switch (b.kind) {
        case 'p': {
            if (b.heading) y = headingLine(L, y, b.heading);
            if (b.title) y = textLines(L, y + after(16), b.title, serif(300, 30), 30, 36, max);
            if (b.pill) y = tagRows(L, y + after(12), [b.pill], max);
            if (b.body) y = textLines(L, y + after(16), b.body, serif(300, 22), 22, 29, max);
            break;
        }
        case 'list': {
            if (b.heading) y = headingLine(L, y, b.heading);
            const stack = b.items.some((i) => i.icon || i.abbr);
            b.items.forEach((it, i) => {
                const gap = i === 0 ? after(16) : stack ? 9 : 7;
                if (stack) {
                    const font = sans(400, 18);
                    const w = Math.ceil(measure(font, it.text)) + 26 + 4;
                    const abbr = it.abbr ? it.text.slice(0, 2).toUpperCase() : '';
                    L.push({
                        w,
                        h: 24,
                        y: y + gap,
                        icon: it.icon,
                        draw: (ctx) => {
                            if (abbr) {
                                ctx.strokeStyle = '#3a3a3c';
                                ctx.strokeRect(0.5, 3.5, 17, 17);
                                setFont(ctx, sans(500, 7));
                                ctx.fillStyle = MUTE;
                                ctx.textAlign = 'center';
                                ctx.fillText(abbr, 9, 15);
                                ctx.textAlign = 'left';
                            }
                            setFont(ctx, font);
                            ctx.fillStyle = INK;
                            ctx.fillText(it.text, 26, 18);
                        },
                    });
                    y += gap + 24;
                } else y = textLines(L, y + gap, it.text, serif(400, 18), 18, 23, max);
            });
            break;
        }
        case 'links': {
            if (b.heading) y = headingLine(L, y, b.heading);
            if (b.tags?.length) y = tagRows(L, y + after(16), b.tags, max) + 6;
            b.links.forEach((l, i) => {
                y = textLines(L, y + (i === 0 ? after(16) : 6), l.text, serif(300, 22), 22, 29, phone ? max : Math.max(max, 440), INK, l);
            });
            break;
        }
        case 'section': {
            const size = phone ? 56 : 72;
            y = textLines(L, y, b.title, serif(300, size), size, size * 1.02, Math.max(max, 520));
            if (b.body) y = textLines(L, y + 14, b.body, serif(300, 19), 19, 26, Math.min(max, 300));
            break;
        }
        case 'statement': {
            const size = phone ? 30 : 40;
            y = textLines(L, y, b.text, serif(300, size, true), size, size * 1.12, phone ? max : 440);
            if (b.body) y = textLines(L, y + 16, b.body, serif(300, 19), 19, 26, Math.min(max, 300));
            break;
        }
        case 'role': {
            y = headingLine(L, y, b.company, b.duration);
            y = textLines(L, y + 16, b.title, serif(300, 30), 30, 36, max);
            y = textLines(L, y + 12, b.body, serif(300, 19), 19, 26, max);
            y = tagRows(L, y + 14, b.tags, max);
            break;
        }
    }
    return L;
}

/**
 * Lay out one block. Spec wrap width is 320px (phones: min(vw − 56, 300));
 * long blocks that would overflow their half of the viewport widen in 40px steps up to 480px.
 */
export function layout(b: Block, vw: number, vh: number): LaidBlock {
    const phone = vw <= 640;
    const offset = phone ? 64 : 78;
    const room = vh / 2 - offset - 70; // keep clear of the dock (18px + ~42px)
    let max = phone ? Math.min(vw - 56, 300) : 320;
    let lines = layoutBlock(b, max, phone);
    const height = (ls: Line[]) => Math.max(0, ...ls.map((l) => l.y + l.h));
    while (!phone && height(lines) > room && max < 480) {
        max += 40;
        lines = layoutBlock(b, max, phone);
    }
    return {
        block: b,
        lines,
        w: Math.max(0, ...lines.map((l) => l.w)),
        h: height(lines),
        anchor: b.kind === 'section' ? b.anchor : undefined,
    };
}
