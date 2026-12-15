// Small helpers shared by the three WebGL views.
import * as THREE from 'three';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches;
export const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

let fontCache: { sans: string; serif: string } | null = null;
/** Resolved font-family stacks (next/font hashes the family names). */
export function fonts() {
    if (!fontCache) {
        const cs = getComputedStyle(document.documentElement);
        fontCache = {
            sans: cs.getPropertyValue('--font-sans').trim() || 'ui-sans-serif, system-ui, sans-serif',
            serif: cs.getPropertyValue('--font-serif').trim() || 'ui-serif, Georgia, serif',
        };
    }
    return fontCache;
}

export const sans = (weight: number, size: number) => `${weight} ${size}px ${fonts().sans}`;
export const serif = (weight: number, size: number, italic = false) =>
    `${italic ? 'italic ' : ''}${weight} ${size}px ${fonts().serif}`;

/** Greedy word wrap for a canvas 2D context. */
export function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
        const next = line ? `${line} ${w}` : w;
        if (line && ctx.measureText(next).width > maxWidth) {
            lines.push(line);
            line = w;
        } else line = next;
    }
    if (line) lines.push(line);
    return lines;
}

let measureCtx: CanvasRenderingContext2D | null = null;
export function measure(font: string, text: string, letterSpacing = 0) {
    measureCtx ??= document.createElement('canvas').getContext('2d')!;
    measureCtx.font = font;
    return measureCtx.measureText(text).width + letterSpacing * Math.max(0, text.length - 1);
}

/** A 2D canvas drawn at the renderer's pixel ratio, wrapped in a linear, mip-less texture. */
export function textCanvas(wCss: number, hCss: number) {
    const ratio = dpr();
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(wCss * ratio));
    canvas.height = Math.max(1, Math.ceil(hCss * ratio));
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.scale(ratio, ratio);
    ctx.textBaseline = 'alphabetic';
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas, ctx, tex, ratio };
}

/** Video element with the spec's attributes (§1). */
export function makeVideo(src: string, preload: 'metadata' | 'auto' = 'metadata') {
    const v = document.createElement('video');
    v.crossOrigin = 'anonymous';
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.preload = preload;
    v.src = src;
    return v;
}

// Global cap on simultaneously decoding videos (~10).
const playing = new Set<HTMLVideoElement>();
const MAX_VIDEOS = 10;
export function playVideo(v: HTMLVideoElement) {
    if (!playing.has(v) && playing.size >= MAX_VIDEOS) return false;
    playing.add(v);
    v.play().catch(() => playing.delete(v));
    return true;
}
export function pauseVideo(v: HTMLVideoElement) {
    playing.delete(v);
    v.pause();
}

export function loadImage(src: string) {
    return new Promise<HTMLImageElement>((res, rej) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = src;
    });
}

export interface ViewCtx {
    navigate: (_href: string) => void;
    showDock: () => void;
}

export interface StageView {
    show(_opts?: { section?: string }): void;
    hide(): void;
}

/**
 * Section hand-off: fires `go` once a continued push past the end adds up to `threshold` px.
 * Wheel momentum carried over from the previous view is ignored for `cooldown` ms after `arm()`.
 */
export function overscroll(go: () => void, threshold = 220, cooldown = 900) {
    let sum = 0;
    let timer = 0;
    let armedAt = 0;
    return {
        arm() {
            armedAt = performance.now();
            sum = 0;
        },
        push(d: number) {
            if (d <= 0 || performance.now() - armedAt < cooldown) {
                sum = 0;
                return;
            }
            sum += d;
            clearTimeout(timer);
            timer = window.setTimeout(() => (sum = 0), 250);
            if (sum >= threshold) {
                sum = 0;
                armedAt = performance.now();
                go();
            }
        },
    };
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function el<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    props: Partial<Omit<HTMLElementTagNameMap[K], 'style'>> & { style?: string } = {},
    children: (Node | string)[] = [],
) {
    const e = document.createElement(tag);
    const { style, ...rest } = props;
    Object.assign(e, rest);
    if (style) e.setAttribute('style', style);
    for (const c of children) e.append(c);
    return e;
}
