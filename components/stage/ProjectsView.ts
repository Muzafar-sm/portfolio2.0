// View 2: WebGL project grid with glass-lens bands (docs/ui-spec.md §6).
// All colours here are sRGB values end to end (textures are uploaded raw), so the spec's grey constants read as written.
import gsap from 'gsap';
import * as THREE from 'three';
import { GENERAL_INFO, PROJECTS } from '@/lib/data';
import { ARCHITECTURE_TITLE, PROJECTS_COPY, statusLabel } from '@/lib/site-copy';
import { animateArchitecture, buildArchitecture } from '@/components/architecture';
import { VIEW_HREF } from './routes';
import { caseStudyHref, categoryYear, optimised } from '@/lib/view-content';
import type { IProject } from '@/types';
import {
    dpr,
    el,
    isTouch,
    loadImage,
    makeVideo,
    overscroll,
    pauseVideo,
    playVideo,
    reducedMotion,
    sans,
    serif,
    textCanvas,
    wrap,
    type StageView,
    type ViewCtx,
} from './shared';

const DEG = Math.PI / 180;
const GLYPHS = '.:·,;_';

const tileVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// Contain-fit sample: media keeps its aspect inside the tile; outside it shows the skeleton grey.
const containFn = /* glsl */ `
vec4 containSample(sampler2D t, vec2 uv, float tileAspect, float texAspect) {
    vec2 s = vec2(1.0);
    if (texAspect > tileAspect) s.y = tileAspect / texAspect; else s.x = texAspect / tileAspect;
    vec2 m = (uv - 0.5) / s + 0.5;
    if (m.x < 0.0 || m.x > 1.0 || m.y < 0.0 || m.y > 1.0) return vec4(vec3(0.085), 0.0);
    return vec4(texture2D(t, m).rgb, 1.0);
}`;

const tileFrag = /* glsl */ `
uniform sampler2D uTex; uniform sampler2D uTex2;
uniform float uMix, uReveal, uTime, uTileAspect, uA1, uA2, uOpacity;
varying vec2 vUv;
${containFn}
void main() {
    float sweep = fract(uTime * 0.6);
    float band = smoothstep(0.18, 0.0, abs((vUv.x + vUv.y) / 2.0 - sweep)) * 0.035;
    vec3 skel = vec3(0.085 + band);
    vec4 a = containSample(uTex, vUv, uTileAspect, uA1);
    vec4 b = containSample(uTex2, vUv, uTileAspect, uA2);
    vec3 media = mix(a.rgb, b.rgb, uMix);
    gl_FragColor = vec4(mix(skel, media, uReveal), uOpacity);
}`;

// Frosted chip: 32-tap golden-angle spiral blur of the tile media under it, darkened, label on top.
const chipFrag = /* glsl */ `
uniform sampler2D uTex; uniform sampler2D uTex2; uniform sampler2D uLabel;
uniform float uMix, uReveal, uTileAspect, uA1, uA2, uOpacity;
uniform vec2 uChipPos; uniform vec2 uChipSize; uniform vec2 uTileSize;
varying vec2 vUv;
${containFn}
vec3 media(vec2 tuv) {
    vec4 a = containSample(uTex, tuv, uTileAspect, uA1);
    vec4 b = containSample(uTex2, tuv, uTileAspect, uA2);
    return mix(vec3(0.085), mix(a.rgb, b.rgb, uMix), uReveal);
}
float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
    vec2 tuv = uChipPos + vUv * uChipSize;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 32; i++) {
        float fi = float(i);
        float r = sqrt((fi + 0.5) / 32.0) * 40.0;
        float th = fi * 2.39996323;
        acc += media(tuv + vec2(cos(th), sin(th)) * r / uTileSize);
    }
    // Spec darkens by 45%; the project screenshots are mostly white, so 70% keeps the label readable.
    vec3 col = mix(acc / 32.0, vec3(0.05), 0.7);
    vec4 lab = texture2D(uLabel, vUv); // straight (non-premultiplied) alpha
    col = mix(col, lab.rgb, lab.a);
    vec2 px = (vUv - 0.5) * uChipSize * uTileSize;
    float d = rbox(px, uChipSize * uTileSize * 0.5, 4.0);
    gl_FragColor = vec4(col, uOpacity * clamp(0.5 - d, 0.0, 1.0));
}`;

const postFrag = /* glsl */ `
uniform sampler2D tScene; uniform float uBand;
varying vec2 vUv;
void main() {
    vec2 uv = vUv;
    float t = 0.0; float dir = 0.0;
    if (uv.y > 1.0 - uBand) { t = (uv.y - (1.0 - uBand)) / uBand; dir = -1.0; }
    else if (uv.y < uBand) { t = (uBand - uv.y) / uBand; dir = 1.0; }
    if (dir == 0.0) { gl_FragColor = texture2D(tScene, uv); return; }
    float sag = 1.0 - sqrt(1.0 - t * t);
    vec2 base = vec2(uv.x, uv.y + dir * sag * uBand * 1.0);
    vec3 acc = vec3(0.0); vec3 wsum = vec3(0.0);
    for (int i = 0; i < 16; i++) {
        float s = float(i) / 15.0;
        vec3 w = vec3(smoothstep(0.8, 0.2, s), smoothstep(0.0, 0.5, s) * smoothstep(1.0, 0.5, s), smoothstep(0.2, 0.8, s));
        vec2 o = vec2(0.0, (s - 0.5) * 0.01 * sag * 30.0 * uBand);
        acc += texture2D(tScene, clamp(base + o, 0.0, 1.0)).rgb * w;
        wsum += w;
    }
    gl_FragColor = vec4(acc / wsum, 1.0);
}`;

interface Tile {
    project: IProject;
    index: number;
    col: number;
    row: number;
    x: number; // px, left
    y: number; // px, top (page coords, downward)
    w: number;
    h: number;
    mat: THREE.ShaderMaterial;
    chipMat: THREE.ShaderMaterial;
    video?: HTMLVideoElement;
    videoReady?: boolean;
    loading: boolean;
    hovered: boolean;
}

const texCache = new Map<string, Promise<{ tex: THREE.Texture; aspect: number }>>();
function loadTex(src: string) {
    if (!texCache.has(src))
        texCache.set(
            src,
            loadImage(optimised(src)).then((img) => {
                const tex = new THREE.Texture(img);
                tex.minFilter = THREE.LinearFilter;
                tex.generateMipmaps = false;
                tex.needsUpdate = true;
                return { tex, aspect: img.naturalWidth / img.naturalHeight };
            }),
        );
    return texCache.get(src)!;
}

export function create(wrapEl: HTMLElement, root: HTMLElement, ctx: ViewCtx): StageView {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(dpr());
    renderer.setClearColor(0x0c0c0d, 1);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    wrapEl.append(renderer.domElement);
    const canvasEl = renderer.domElement;

    const blank = new THREE.DataTexture(new Uint8Array([22, 22, 22, 255]), 1, 1);
    blank.needsUpdate = true;

    const camera = new THREE.PerspectiveCamera(35, 1, 1, 10000);
    let scene = new THREE.Scene();
    let rt: THREE.WebGLRenderTarget | null = null;
    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const postMat = new THREE.ShaderMaterial({
        uniforms: { tScene: { value: null }, uBand: { value: 0.08 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: postFrag,
        depthTest: false,
        depthWrite: false,
    });
    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

    let vw = innerWidth;
    let vh = innerHeight;
    let tiles: Tile[] = [];
    let pageH = 0;
    let fades: { obj: THREE.Object3D; mat: { uniforms?: Record<string, THREE.IUniform>; opacity?: number }; baseY: number; delay: number }[] = [];
    let headline: { canvasTex: ReturnType<typeof textCanvas>; lines: { text: string; font: string; color: string; y: number }[]; mesh: THREE.Mesh } | null = null;

    // ---------- Text planes ----------
    const textPlane = (lines: { text: string; font: string; color: string; x?: number; y: number; align?: CanvasTextAlign; spacing?: number }[], w: number, h: number) => {
        const tc = textCanvas(w, h);
        drawLines(tc, lines, w, h);
        tc.tex.colorSpace = THREE.NoColorSpace;
        const mat = new THREE.MeshBasicMaterial({ map: tc.tex, transparent: true, depthWrite: false, opacity: 1 });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        mesh.scale.set(w, h, 1);
        return { mesh, tc, mat };
    };
    const drawLines = (
        tc: ReturnType<typeof textCanvas>,
        lines: { text: string; font: string; color: string; x?: number; y: number; align?: CanvasTextAlign; spacing?: number }[],
        w: number,
        h: number,
    ) => {
        tc.ctx.clearRect(0, 0, w, h);
        for (const l of lines) {
            tc.ctx.font = l.font;
            tc.ctx.fillStyle = l.color;
            tc.ctx.textAlign = l.align ?? 'left';
            (tc.ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${l.spacing ?? 0}px`;
            tc.ctx.fillText(l.text, l.x ?? 0, l.y);
        }
        tc.tex.needsUpdate = true;
    };

    // Place a plane whose top-left is (x, y) in page px.
    const place = (mesh: THREE.Object3D, x: number, y: number, w: number, h: number) => {
        mesh.position.set(x + w / 2, -(y + h / 2), 0);
    };

    // ---------- Build ----------
    const build = () => {
        // dispose previous
        scene.traverse((o) => {
            const m = o as THREE.Mesh;
            if (m.geometry) m.geometry.dispose();
            const mat = m.material as THREE.Material & { map?: THREE.Texture; uniforms?: Record<string, THREE.IUniform> };
            if (mat) {
                if (mat.map && !(mat.map as THREE.Texture & { keep?: boolean }).keep) mat.map.dispose();
                if (mat.uniforms?.uLabel) (mat.uniforms.uLabel.value as THREE.Texture).dispose();
                mat.dispose();
            }
        });
        for (const t of tiles) if (t.video) pauseVideo(t.video);
        scene = new THREE.Scene();
        fades = [];

        vw = innerWidth;
        vh = innerHeight;
        renderer.setSize(vw, vh);
        rt?.dispose();
        const r = renderer.getPixelRatio();
        rt = new THREE.WebGLRenderTarget(vw * r, vh * r, { samples: 4, type: THREE.HalfFloatType });
        postMat.uniforms.tScene.value = rt.texture;
        camera.aspect = vw / vh;
        camera.position.z = vh / 2 / Math.tan(17.5 * DEG);
        camera.updateProjectionMatrix();

        const phone = vw <= 640;
        const cols = vw > 1024 ? 3 : vw > 640 ? 2 : 1;
        const pad = 8;
        const gap = 8;
        const rowGap = 40;
        const tw = (vw - 16 - gap * (cols - 1)) / cols;
        const th = (tw * 9) / 16;

        // Headline: "Selected Projects" (sans) + intro (serif, mute) centred, 200px from top.
        const titleFont = sans(500, 16);
        const introFont = serif(400, 17);
        const mctx = document.createElement('canvas').getContext('2d')!;
        mctx.font = introFont;
        const introLines = wrap(mctx, PROJECTS_COPY.intro, Math.min(560, vw - 40));
        const hlLines = [
            { text: PROJECTS_COPY.title, font: titleFont, color: '#ededeb', y: 16, spacing: -0.16 },
            ...introLines.map((t, i) => ({ text: t, font: introFont, color: '#8a8a88', y: 16 + 28 + i * 22 })),
        ];
        const hlH = 16 + 28 + (introLines.length - 1) * 22 + 8;
        const hlW = vw;
        const hl = textPlane(
            hlLines.map((l) => ({ ...l, x: hlW / 2, align: 'center' as CanvasTextAlign })),
            hlW,
            hlH,
        );
        place(hl.mesh, 0, 200, hlW, hlH);
        scene.add(hl.mesh);
        headline = { canvasTex: hl.tc, lines: hlLines.map((l) => ({ ...l })), mesh: hl.mesh };
        fades.push({ obj: hl.mesh, mat: hl.mat, baseY: hl.mesh.position.y, delay: 0 });

        const gridTop = 200 + hlH + 80;
        const labelH = 12 + 14 + 6 + 15 + 6 + 13;
        tiles = PROJECTS.map((project, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = pad + col * (tw + gap);
            const y = gridTop + row * (th + labelH + rowGap);

            const uniforms = {
                uTex: { value: blank },
                uTex2: { value: blank },
                uMix: { value: 0 },
                uReveal: { value: 0 },
                uTime: { value: 0 },
                uTileAspect: { value: tw / th },
                uA1: { value: 1 },
                uA2: { value: 16 / 9 },
                uOpacity: { value: 1 },
            };
            const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: tileVert, fragmentShader: tileFrag, transparent: true });
            const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
            mesh.scale.set(tw, th, 1);
            place(mesh, x, y, tw, th);
            scene.add(mesh);

            // Chip: "01  Category"
            const chipText = `${String(i + 1).padStart(2, '0')}  ${project.category ?? ''}`;
            const chipFont = sans(500, 12);
            mctx.font = chipFont;
            const cw = Math.ceil(mctx.measureText(chipText).width) + 16;
            const ch = 12 + 10;
            const lab = textCanvas(cw, ch);
            drawLines(lab, [{ text: chipText, font: chipFont, color: '#ededeb', x: 8, y: 6 + 11 }], cw, ch);
            lab.tex.colorSpace = THREE.NoColorSpace;
            const chipMat = new THREE.ShaderMaterial({
                uniforms: {
                    ...uniforms,
                    uLabel: { value: lab.tex },
                    uChipPos: { value: new THREE.Vector2(8 / tw, 1 - (8 + ch) / th) },
                    uChipSize: { value: new THREE.Vector2(cw / tw, ch / th) },
                    uTileSize: { value: new THREE.Vector2(tw, th) },
                    uOpacity: { value: 1 },
                },
                vertexShader: tileVert,
                fragmentShader: chipFrag,
                transparent: true,
                depthWrite: false,
            });
            const chip = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), chipMat);
            chip.scale.set(cw, ch, 1);
            place(chip, x + 8, y + 8, cw, ch);
            chip.position.z = 0.5;
            scene.add(chip);

            // Labels under the tile: title, "Category, Year", status.
            const st = statusLabel(project.status);
            const lines = [
                { text: project.title, font: sans(500, 12), color: '#ededeb', y: 12 },
                { text: categoryYear(project), font: serif(400, 13), color: '#8a8a88', y: 12 + 6 + 15 },
                ...(st ? [{ text: st.toUpperCase(), font: sans(400, 11), color: '#00f050', y: 12 + 6 + 15 + 6 + 13, spacing: 11 * 0.14 }] : []),
            ];
            const lp = textPlane(lines, tw, labelH);
            place(lp.mesh, x, y + th + 12, tw, labelH);
            scene.add(lp.mesh);

            const delay = 0.35 + 0.08 * col + 0.06 * row;
            fades.push({ obj: mesh, mat, baseY: mesh.position.y, delay });
            fades.push({ obj: chip, mat: chipMat, baseY: chip.position.y, delay });
            fades.push({ obj: lp.mesh, mat: lp.mat, baseY: lp.mesh.position.y, delay });

            return { project, index: i, col, row, x, y, w: tw, h: th, mat, chipMat, loading: false, hovered: false };
        });

        const rows = Math.ceil(PROJECTS.length / cols);
        const lastBottom = gridTop + rows * (th + labelH + rowGap) - rowGap;
        const footY = lastBottom + 240;
        const footFont = serif(400, 13);
        const foot = textPlane(
            phone
                ? [{ text: GENERAL_INFO.name, font: footFont, color: '#8a8a88', x: 8, y: 14 }]
                : [{ text: GENERAL_INFO.name, font: footFont, color: '#8a8a88', x: vw / 2, y: 14, align: 'center' }],
            vw,
            22,
        );
        place(foot.mesh, 0, footY, vw, 22);
        scene.add(foot.mesh);
        pageH = footY + 22 + 80;
        scroll.target = Math.min(scroll.target, Math.max(0, pageH - vh));

        // Restore already-loaded media into the new materials.
        for (const t of tiles) maybeLoad(t, true);
    };

    // ---------- Media ----------
    const setUniform = (t: Tile, k: string, v: unknown) => {
        t.mat.uniforms[k].value = v;
        t.chipMat.uniforms[k].value = v;
    };
    const maybeLoad = (t: Tile, force = false) => {
        if (t.loading && !force) return;
        const top = t.y - scroll.y;
        if (!force && (top > vh * (1 + 1.6) || top + t.h < -vh * 0.6)) return;
        if (force && !texCache.has(t.project.images[0])) return;
        t.loading = true;
        const src = t.project.images[0];
        loadTex(src).then(({ tex, aspect }) => {
            setUniform(t, 'uTex', tex);
            setUniform(t, 'uA1', aspect);
            if (force || reducedMotion()) setUniform(t, 'uReveal', 1);
            else gsap.to(t.mat.uniforms.uReveal, { value: 1, duration: 0.8, ease: 'power2.out', onUpdate: () => (t.chipMat.uniforms.uReveal.value = t.mat.uniforms.uReveal.value) });
        });
    };
    const startVideo = (t: Tile) => {
        if (!t.project.video) return;
        if (!t.video) {
            const v = makeVideo(t.project.video, 'auto');
            t.video = v;
            v.addEventListener('loadeddata', () => {
                const tex = new THREE.VideoTexture(v);
                setUniform(t, 'uTex2', tex);
                setUniform(t, 'uA2', v.videoWidth / v.videoHeight || 16 / 9);
                t.videoReady = true;
                if (hoverTile === t) startVideo(t);
            }, { once: true });
        }
        playVideo(t.video);
        if (!t.videoReady) return; // crossfade once the first frame exists
        gsap.to(t.mat.uniforms.uMix, { value: 1, duration: 0.45, ease: 'power2.out', overwrite: true, onUpdate: () => (t.chipMat.uniforms.uMix.value = t.mat.uniforms.uMix.value) });
    };
    const stopVideo = (t: Tile) => {
        if (!t.video) return;
        gsap.to(t.mat.uniforms.uMix, {
            value: 0,
            duration: 0.45,
            ease: 'power2.out',
            overwrite: true,
            onUpdate: () => (t.chipMat.uniforms.uMix.value = t.mat.uniforms.uMix.value),
            onComplete: () => t.video && pauseVideo(t.video),
        });
    };

    // ---------- Scroll ----------
    const scroll = { target: 0, y: 0, vel: 0, touchY: null as number | null };
    const maxScroll = () => Math.max(0, pageH - vh);
    // Pushing on past the last row hands off to section 3.
    const next = overscroll(() => ctx.navigate(VIEW_HREF.about));
    const atEnd = () => scroll.target >= maxScroll() - 1;
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        if (atEnd()) next.push(e.deltaY);
        scroll.target = Math.min(maxScroll(), Math.max(0, scroll.target + e.deltaY));
    };
    const onTouchStart = (e: TouchEvent) => {
        scroll.touchY = e.touches[0].clientY;
        scroll.vel = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
        if (scroll.touchY === null) return;
        const y = e.touches[0].clientY;
        const d = scroll.touchY - y;
        scroll.touchY = y;
        if (atEnd()) next.push(d);
        scroll.vel = d;
        scroll.target = Math.min(maxScroll(), Math.max(0, scroll.target + d));
    };
    const onTouchEnd = () => (scroll.touchY = null);
    canvasEl.addEventListener('wheel', onWheel, { passive: false });
    canvasEl.addEventListener('touchstart', onTouchStart, { passive: true });
    canvasEl.addEventListener('touchmove', onTouchMove, { passive: true });
    canvasEl.addEventListener('touchend', onTouchEnd);
    const onKey = (e: KeyboardEvent) => {
        if (lightboxOpen) {
            if (e.key === 'Escape') closeLightbox();
            return;
        }
        const step = e.key === 'ArrowDown' ? 80 : e.key === 'ArrowUp' ? -80 : e.key === 'PageDown' || e.key === ' ' ? vh * 0.8 : e.key === 'PageUp' ? -vh * 0.8 : 0;
        if (step) scroll.target = Math.min(maxScroll(), Math.max(0, scroll.target + step));
    };

    // ---------- Hover + View bubble ----------
    const bubble = el('div', { className: 'view-bubble', textContent: 'View' });
    bubble.setAttribute('aria-hidden', 'true');
    root.append(bubble);
    const bx = gsap.quickTo(bubble, 'x', { duration: 0.5, ease: 'power3.out' });
    const by = gsap.quickTo(bubble, 'y', { duration: 0.5, ease: 'power3.out' });
    let mouse = { x: -1, y: -1 };
    let hoverTile: Tile | null = null;
    const desktopHover = () => vw > 1024 && !isTouch();
    const tileAt = (x: number, y: number) => {
        const py = y + scroll.y;
        return tiles.find((t) => x >= t.x && x <= t.x + t.w && py >= t.y && py <= t.y + t.h) ?? null;
    };
    const onMove = (e: PointerEvent) => {
        mouse = { x: e.clientX, y: e.clientY };
        bx(e.clientX);
        by(e.clientY);
    };
    canvasEl.addEventListener('pointermove', onMove);
    canvasEl.addEventListener('pointerleave', () => (mouse = { x: -1, y: -1 }));
    const setHover = (t: Tile | null) => {
        if (t === hoverTile) return;
        if (hoverTile) stopVideo(hoverTile);
        hoverTile = t;
        if (t) startVideo(t);
    };
    let bubbleOn = false;
    const showBubble = (on: boolean) => {
        if (on === bubbleOn) return;
        bubbleOn = on;
        gsap.to(bubble, { scale: on ? 1 : 0.6, opacity: on ? 1 : 0, duration: on ? 0.75 : 0.6, ease: 'power4.out' });
    };

    // ---------- Lightbox ----------
    let lightboxOpen = false;
    let stopArch = () => {};
    let lastFocus: HTMLElement | null = null;
    const backdrop = el('div', {
        style: 'position:fixed;inset:0;z-index:60;background:rgba(8,8,9,.86);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:flex;flex-direction:column;align-items:center;padding:24px 16px 90px;opacity:0;visibility:hidden;overflow:auto',
    });
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    root.append(backdrop);
    backdrop.addEventListener('click', (e) => e.target === backdrop && closeLightbox());

    const openLightbox = (t: Tile) => {
        const p = t.project;
        lastFocus = document.activeElement as HTMLElement;
        backdrop.setAttribute('aria-label', p.title);
        const mediaStyle = 'max-width:min(1100px,100%);max-height:min(70vh,calc(100vh - 460px));min-height:160px;width:auto;height:auto;object-fit:contain;border-radius:6px;display:block';
        const arch = p.architecture?.length ? buildArchitecture(p.architecture, ARCHITECTURE_TITLE) : null;
        const media: HTMLElement = p.video
            ? Object.assign(makeVideo(p.video, 'auto'), { style: mediaStyle, autoplay: true, poster: optimised(p.thumbnail, 1200) })
            : el('img', { src: optimised(p.thumbnail, 1200), alt: `${p.title} preview`, style: mediaStyle });
        const st = statusLabel(p.status);
        const links: HTMLElement[] = [];
        if (p.liveUrl) links.push(el('a', { className: 'text-link', href: p.liveUrl, target: '_blank', rel: 'noreferrer noopener', textContent: 'Live demo →' }));
        if (p.sourceCode) links.push(el('a', { className: 'text-link', href: p.sourceCode, target: '_blank', rel: 'noreferrer noopener', textContent: 'GitHub repository →' }));
        const close = el('button', { className: 'pill-btn', textContent: 'Close', onclick: () => closeLightbox() });
        const info = el('div', { style: 'width:min(1100px,100%);margin:18px 0 auto;display:grid;gap:10px' }, [
            el('div', { style: 'display:flex;align-items:baseline;gap:8px;flex-wrap:wrap' }, [
                el('a', { href: caseStudyHref(p), className: 'text-link', textContent: p.title, style: 'font-size:15px;font-weight:500' }),
                el('span', { textContent: categoryYear(p), style: 'font-family:var(--font-serif);font-size:15px;color:var(--mute);flex:1' }),
                close,
            ]),
            el('p', { textContent: p.overview ?? '', style: 'font-family:var(--font-serif);font-size:17px;line-height:1.35;color:#cfcfcc;max-width:62ch' }),
            ...(st || p.statusNote
                ? [
                      el('p', { style: 'font-size:12px;color:var(--mute)' }, [
                          ...(st ? [el('span', { className: 'tag', textContent: `Status: ${st}`, style: 'margin-right:8px;color:var(--accent)' })] : []),
                          ...(p.statusNote ? [p.statusNote] : []),
                      ]),
                  ]
                : []),
            el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }, p.techStack.map((s) => el('span', { className: 'tag', textContent: s }))),
            ...(arch ? [el('div', { style: 'margin-top:8px' }, [arch])] : []),
            ...(links.length ? [el('div', { style: 'display:flex;gap:16px;font-family:var(--font-serif);font-size:15px' }, links)] : []),
        ]);
        const fig = el('div', { style: 'display:flex;justify-content:center;width:100%;margin-top:auto' }, [media]);
        backdrop.replaceChildren(fig, info);
        stopArch = arch ? animateArchitecture(arch) : () => {};
        lightboxOpen = true;
        showBubble(false);
        gsap.to(backdrop, { autoAlpha: 1, duration: 0.45 });
        gsap.fromTo(fig, { scale: 0.94, y: 20 }, { scale: 1, y: 0, duration: 0.9, ease: 'expo.out' });
        close.focus();
    };
    const closeLightbox = () => {
        if (!lightboxOpen) return;
        lightboxOpen = false;
        stopArch();
        gsap.to(backdrop, {
            autoAlpha: 0,
            duration: 0.35,
            onComplete: () => {
                const v = backdrop.querySelector('video');
                if (v) {
                    v.pause();
                    v.removeAttribute('src');
                    v.load();
                }
                backdrop.replaceChildren();
            },
        });
        lastFocus?.focus();
    };

    let down: { x: number; y: number } | null = null;
    canvasEl.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
    canvasEl.addEventListener('pointerup', (e) => {
        if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
        const t = tileAt(e.clientX, e.clientY);
        if (t) openLightbox(t);
    });

    // ---------- Entrance ----------
    const scrambleHeadline = () => {
        if (!headline) return;
        const hl = headline;
        const rnd = hl.lines.map((l) => [...l.text].map(() => Math.random()));
        const state = { p: 0 };
        const render = () => {
            const lines = hl.lines.map((l, li) => ({
                ...l,
                x: vw / 2,
                align: 'center' as CanvasTextAlign,
                text: [...l.text]
                    .map((c, ci, arr) => {
                        if (c === ' ') return c;
                        const at = 0.7 * (ci / arr.length) + 0.3 * rnd[li][ci];
                        return state.p > at ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
                    })
                    .join(''),
            }));
            drawLines(hl.canvasTex, lines, vw, hl.canvasTex.canvas.height / hl.canvasTex.ratio);
        };
        gsap.to(state, { p: 1, duration: 1.1, ease: 'power2.out', onUpdate: render, onComplete: render });
    };
    const runEntrance = () => {
        if (reducedMotion()) return;
        for (const f of fades) {
            const isShader = !!f.mat.uniforms;
            const o = { v: 0 };
            const set = () => {
                if (isShader) f.mat.uniforms!.uOpacity.value = o.v;
                else f.mat.opacity = o.v;
            };
            set();
            f.obj.position.y = f.baseY - 60;
            if (f.delay === 0) {
                gsap.to(o, { v: 1, duration: 0.3, onUpdate: set });
                f.obj.position.y = f.baseY;
            } else {
                gsap.to(o, { v: 1, duration: 0.9, ease: 'power2.out', delay: f.delay, onUpdate: set });
                gsap.to(f.obj.position, { y: f.baseY, duration: 1.2, ease: 'expo.out', delay: f.delay });
            }
        }
        scrambleHeadline();
    };

    // ---------- Frame ----------
    let raf = 0;
    const clock = new THREE.Clock();
    let lastLoadCheck = 0;
    const frame = () => {
        raf = requestAnimationFrame(frame);
        const time = clock.getElapsedTime();
        if (scroll.touchY === null && Math.abs(scroll.vel) > 0.1) {
            scroll.vel *= 0.95;
            scroll.target = Math.min(maxScroll(), Math.max(0, scroll.target + scroll.vel));
        }
        scroll.y += (scroll.target - scroll.y) * 0.12;
        scroll.y = Math.min(maxScroll(), Math.max(0, scroll.y));
        camera.position.set(vw / 2, -vh / 2 - scroll.y, camera.position.z);
        camera.lookAt(vw / 2, -vh / 2 - scroll.y, 0);

        for (const t of tiles) t.mat.uniforms.uTime.value = time;
        if (time - lastLoadCheck > 0.15) {
            lastLoadCheck = time;
            for (const t of tiles) maybeLoad(t);
        }

        if (!lightboxOpen) {
            if (desktopHover()) {
                const t = mouse.x >= 0 ? tileAt(mouse.x, mouse.y) : null;
                setHover(t);
                showBubble(!!t);
                canvasEl.style.cursor = t ? 'pointer' : 'default';
            } else {
                const mid = scroll.y + vh / 2;
                let best: Tile | null = null;
                let bd = Infinity;
                for (const t of tiles) {
                    const d = Math.abs(t.y + t.h / 2 - mid);
                    if (d < bd) {
                        bd = d;
                        best = t;
                    }
                }
                setHover(best);
            }
        }

        if (!rt) return;
        renderer.setRenderTarget(rt);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCam);
    };

    let resizeTimer = 0;
    const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(build, 120);
    };

    let built = false;
    return {
        show() {
            next.arm();
            window.addEventListener('resize', onResize);
            window.addEventListener('keydown', onKey);
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
            if (!built) {
                built = true;
                document.fonts.ready.then(() => {
                    build();
                    runEntrance();
                });
            }
        },
        hide() {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('keydown', onKey);
            setHover(null);
            showBubble(false);
            closeLightbox();
            for (const t of tiles) if (t.video) pauseVideo(t.video);
        },
    };
}
