// View 3: chrome bot + centred headline + endless magnetic text track (docs/ui-spec.md §7).
import gsap from 'gsap';
import * as THREE from 'three';
import { GENERAL_INFO, HERO } from '@/lib/data';
import { trackBlocks } from '@/lib/view-content';
import { buildBot, makeEnvironment, type BotUniforms } from './bot';
import { layout, type LaidBlock, type Line } from './track';
import { clamp, dpr, el, isTouch, loadImage, reducedMotion, sans, serif, textCanvas, type StageView, type ViewCtx } from './shared';

const DEG = Math.PI / 180;
const TEXT_Z = -8;
const BOT_Z = -1;
const CAM_Z = 13;
const ACCENT = { r: 0, g: 0.941, b: 0.314 }; // #00F050, multiplies the ink text
const WHITE = { r: 1, g: 1, b: 1 };
const ease = (f: number, dt: number) => 1 - Math.pow(1 - f, 60 * dt);

const discFrag = /* glsl */ `
uniform sampler2D tBg; uniform vec2 uRes; uniform vec2 uCenter; uniform float uRadius, uDis;
varying vec2 vUv;
vec3 g3(float x, vec3 mu, float s) { vec3 d = (vec3(x) - mu) / s; return exp(-d * d); }
float ring(float nd, float r, float w) { float d = (nd - r) / w; return exp(-d * d); }
void main() {
    float nd = length(vUv - 0.5) * 2.0;
    if (nd > 1.0) discard;
    vec2 frag = gl_FragCoord.xy;
    vec2 dir = frag - uCenter;
    vec2 dn = length(dir) > 0.0 ? normalize(dir) : vec2(0.0);
    float distort = 1.0 - 0.8 * uDis;
    float pull = (0.5 * 0.30 * nd * nd + smoothstep(0.85, 1.0, nd) * 0.2344) * distort;
    vec2 base = (frag + dn * pull * uRadius) / uRes;
    float disp = 1.64 * 0.004 * smoothstep(0.6, 1.0, nd) * distort;
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0);
    for (int i = 0; i < 8; i++) {
        float s = float(i) / 7.0 * 2.0 - 1.0;
        vec3 w = g3(s, vec3(-0.6, 0.0, 0.6), 0.5);
        vec3 c = texture2D(tBg, base + dn * s * disp).rgb;
        acc += c * w; ws += w;
    }
    vec3 col = acc / ws;
    vec3 ringCol = vec3(0.0, 0.351, 0.042); // deep accent #00A03A (linear)
    float k = 11.0 / 17.0;
    vec3 light = vec3(1.0) * exp(-nd * nd / (2.0 * pow(4.0 * 11.0 * 0.003, 2.0))) * 0.285 * k * 1.15;
    light += ringCol * (ring(nd, 0.49, 0.08) + 0.25 * ring(nd, 0.49, 0.3)) * 0.9 * k * 1.8;
    light += vec3(1.0) * ring(nd, 0.483, 0.006) * 0.5;
    light += ringCol * ring(nd, 0.478, 0.06) * 1.053;
    col += light * (1.0 - 0.6 * uDis);
    float a = (1.0 - smoothstep(0.8, 1.0, uDis)) * smoothstep(1.0, 0.97, nd);
    gl_FragColor = linearToOutputTexel(vec4(col, a));
}`;

interface LineObj {
    line: Line;
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    shift: number;
    hovered: boolean;
}
interface BlockObj {
    laid: LaidBlock;
    x: number; // base left edge, px from centre
    top: boolean;
    lines: LineObj[];
}

export function create(wrapEl: HTMLElement, root: HTMLElement, ctx: ViewCtx): StageView {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(dpr());
    renderer.setClearColor(0x0c0c0d, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    wrapEl.append(renderer.domElement);
    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = 'none';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0c0d);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = CAM_Z;

    let vw = innerWidth;
    let vh = innerHeight;
    const visH = (z: number) => 2 * (CAM_Z - z) * Math.tan(22.5 * DEG);
    const wpp = (z: number) => visH(z) / vh; // world units per css px at depth z

    let bgRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });

    // ---------- Bot ----------
    const u: BotUniforms = {
        uReveal: { value: 0 },
        uTime: { value: 0 },
        uBand: { value: 0.97 },
        uMinY: { value: -1 },
        uMaxY: { value: 1 },
        uRootY: { value: 0 },
        uScale: { value: 1 },
        uHit: { value: new THREE.Vector3(999, 999, 999) },
        uHover: { value: 0 },
    };
    const envMap = makeEnvironment(renderer);
    const bot = buildBot(envMap, u);
    scene.add(bot.root);
    bot.root.position.z = BOT_Z;
    const botMeshes: THREE.Object3D[] = [];
    bot.root.traverse((o) => (o as THREE.Mesh).isMesh && botMeshes.push(o));

    // ---------- Lens disc ----------
    const discMat = new THREE.ShaderMaterial({
        uniforms: {
            tBg: { value: bgRT.texture },
            uRes: { value: new THREE.Vector2() },
            uCenter: { value: new THREE.Vector2() },
            uRadius: { value: 0 },
            uDis: { value: 0 },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: discFrag,
        transparent: true,
        depthWrite: false, // depth-tested: sits behind the bot, over the text
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 96), discMat);
    disc.position.z = TEXT_Z;
    disc.renderOrder = 10;
    disc.visible = false;
    scene.add(disc);

    // ---------- Text layer ----------
    const textGroup = new THREE.Group();
    textGroup.position.z = TEXT_Z;
    scene.add(textGroup);
    const quad = new THREE.PlaneGeometry(1, 1);
    let headline: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | null = null;
    let blocks: BlockObj[] = [];
    let L = 1;
    const icons = new Map<string, Promise<HTMLImageElement>>();

    const makeLineMesh = (line: Line) => {
        const tc = textCanvas(line.w, line.h);
        line.draw(tc.ctx);
        tc.tex.needsUpdate = true;
        if (line.icon) {
            if (!icons.has(line.icon)) icons.set(line.icon, loadImage(line.icon));
            icons.get(line.icon)!.then((img) => {
                const s = 18;
                const r = img.naturalWidth / img.naturalHeight || 1;
                const w = r >= 1 ? s : s * r;
                const h = r >= 1 ? s / r : s;
                tc.ctx.drawImage(img, (s - w) / 2, (line.h - h) / 2, w, h);
                tc.tex.needsUpdate = true;
            });
        }
        const mat = new THREE.MeshBasicMaterial({ map: tc.tex, transparent: true, depthWrite: false });
        const mesh = new THREE.Mesh(quad, mat);
        textGroup.add(mesh);
        return mesh;
    };

    const buildText = () => {
        textGroup.children.forEach((m) => {
            const mm = (m as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>).material;
            mm.map?.dispose();
            mm.dispose();
        });
        textGroup.clear();
        const phone = vw <= 640;

        // Headline (Banner's line break at the comma), then the title line 56px below.
        const parts = HERO.headline.split(/(?<=,)\s+/);
        let size = phone ? 62 : 75;
        const maxW = vw - 48;
        const fontFor = (s: number) => serif(300, s);
        const mctx = document.createElement('canvas').getContext('2d')!;
        let lines = parts;
        if (vw <= 1024) {
            mctx.font = fontFor(size);
            const widest = Math.max(...HERO.headline.split(/\s+/).map((w) => mctx.measureText(w).width));
            if (widest > maxW) size = Math.floor((size * maxW) / widest);
            mctx.font = fontFor(size);
            lines = parts.flatMap((p) => {
                const words = p.split(' ');
                const out: string[] = [];
                let cur = '';
                for (const w of words) {
                    const n = cur ? `${cur} ${w}` : w;
                    if (cur && mctx.measureText(n).width > maxW) {
                        out.push(cur);
                        cur = w;
                    } else cur = n;
                }
                return cur ? [...out, cur] : out;
            });
        }
        const lh = size * 1.18;
        const subSize = phone ? 12 : 14;
        const hH = Math.ceil(lines.length * lh + 56 + subSize + 8);
        const hW = Math.ceil(vw);
        const tc = textCanvas(hW, hH);
        const c = tc.ctx;
        c.textAlign = 'center';
        c.fillStyle = '#ededeb';
        c.font = fontFor(size);
        (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${-0.01 * size}px`;
        lines.forEach((l, i) => c.fillText(l, hW / 2, i * lh + size * 0.95));
        (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
        c.font = sans(500, subSize);
        c.fillText(GENERAL_INFO.title, hW / 2, (lines.length - 1) * lh + size * 0.95 + 56 + subSize * 0.2);
        tc.tex.needsUpdate = true;
        headline = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: tc.tex, transparent: true, depthWrite: false }));
        headline.scale.set(hW * wpp(TEXT_Z), hH * wpp(TEXT_Z), 1);
        textGroup.add(headline);

        // Track
        const laid = trackBlocks().map((b) => layout(b, vw, vh));
        let x = vw / 2 + (phone ? 70 : 200);
        blocks = laid.map((lb, i) => {
            const bo: BlockObj = {
                laid: lb,
                x,
                top: i % 2 === 0,
                lines: lb.lines.map((line) => ({ line, mesh: makeLineMesh(line), shift: 0, hovered: false })),
            };
            x += Math.max(0.62 * lb.w, phone ? 150 : 200) + (phone ? 60 : 90);
            return bo;
        });
        const last = blocks[blocks.length - 1];
        L = last.x + last.laid.w + (phone ? 140 : 260) + vw / 2;
    };

    // ---------- Track state ----------
    const track = { target: 0, x: 0, vel: 0, touching: false };
    const wrapX = (x: number) => ((((x + L / 2) % L) + L) % L) - L / 2;
    let scrolled = false;
    const onFirstScroll = () => {
        if (scrolled) return;
        scrolled = true;
        gsap.to(hint, { opacity: 0, duration: 0.4 });
    };

    const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        track.target += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        onFirstScroll();
        wake();
    };
    canvasEl.addEventListener('wheel', onWheel, { passive: false });

    // ---------- Pointer ----------
    const mouse = { x: vw / 2, y: vh / 2, moved: false, ndc: new THREE.Vector2(9, 9) };
    const ray = new THREE.Raycaster();
    let down: { x: number; y: number; lx: number; ly: number; t: number } | null = null;
    canvasEl.addEventListener('pointerdown', (e) => {
        down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now() };
        track.touching = true;
        track.vel = 0;
        canvasEl.setPointerCapture(e.pointerId);
        wake();
    });
    canvasEl.addEventListener('pointermove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
        if (e.pointerType !== 'touch') mouse.moved = true;
        if (down) {
            const dx = e.clientX - down.lx;
            const dy = e.clientY - down.ly;
            const d = Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
            track.target += d;
            track.vel = d;
            down.lx = e.clientX;
            down.ly = e.clientY;
            if (Math.abs(d) > 0) onFirstScroll();
        }
        wake();
    });
    canvasEl.addEventListener('pointerup', (e) => {
        track.touching = false;
        if (!down) return;
        const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
        down = null;
        if (moved > 6) return;
        mouse.ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
        if (hitBot()) return clickBot();
        const lo = lineAt(e.clientX, e.clientY);
        if (lo?.line.link) follow(lo.line.link.href, !!lo.line.link.external);
    });
    canvasEl.addEventListener('pointerleave', () => (mouse.ndc.set(9, 9)));

    const follow = (href: string, external: boolean) => {
        if (href.startsWith('/')) ctx.navigate(href);
        else if (external) window.open(href, '_blank', 'noopener,noreferrer');
        else location.href = href;
    };

    // Screen rect of a line (css px from top-left).
    const lineRect = (b: BlockObj, lo: LineObj, offset: number) => {
        const sx = wrapX(b.x - track.x) + vw / 2;
        let topUp: number;
        if (b.top) topUp = offset + b.laid.h - lo.line.y + lo.shift;
        else topUp = -offset - lo.line.y - lo.shift;
        return { x: sx, y: vh / 2 - topUp, w: lo.line.w, h: lo.line.h };
    };
    const lineAt = (x: number, y: number) => {
        const off = vw <= 640 ? 64 : 78;
        for (const b of blocks)
            for (const lo of b.lines) {
                if (!lo.line.link) continue;
                const r = lineRect(b, lo, off);
                if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return lo;
            }
        return null;
    };

    const hitBot = () => {
        ray.setFromCamera(mouse.ndc, camera);
        const h = ray.intersectObjects(botMeshes, false)[0];
        return h ?? null;
    };

    // ---------- Bot behaviour ----------
    const rot = new THREE.Vector3();
    const rotTarget = new THREE.Vector3();
    const off = { x: 0, y: 0, z: 0 }; // hit reactions
    const shake = { y: 0 };
    const flt = { phase: 0, y: 0, speed: 1, amp: 1 };
    let sleeping = false;
    let sleepTarget: { x: number; y: number; z: number } | null = null;
    let effect = false;
    let frozen = false;
    let reaction = 0;
    let lastInput = performance.now();

    const headShake = () =>
        gsap
            .timeline()
            .to(shake, { y: 0.22, duration: 0.09 })
            .to(shake, { y: -0.18, duration: 0.12 })
            .to(shake, { y: 0.1, duration: 0.11 })
            .to(shake, { y: 0, duration: 0.18 });

    const eyes = (sy: number, duration: number, e = 'power2.inOut') =>
        bot.eyes.forEach((m) => gsap.to(m.scale, { y: sy, duration, ease: e, overwrite: true }));

    function wake() {
        lastInput = performance.now();
        if (!sleeping) return;
        sleeping = false;
        sleepTarget = null;
        gsap.to(flt, { speed: 1, amp: 1, duration: 0.8 });
        bot.eyes.forEach((m) => {
            gsap.killTweensOf(m.scale);
            m.scale.y = 1;
        });
        headShake();
    }
    const sleep = () => {
        sleeping = true;
        eyes(0.2, 1.1);
        sleepTarget = { x: rot.x, y: rot.y, z: rot.z };
        gsap.to(sleepTarget, { x: 0.42, y: 0, z: 0.12, duration: 1.4 });
        gsap.to(flt, { speed: 0.35, amp: 1.6, duration: 1.6 });
    };
    const onInput = () => wake();
    let blinkTimer = 0;
    const blink = () => {
        blinkTimer = window.setTimeout(blink, 3000 + Math.random() * 2000);
        if (sleeping || effect) return;
        bot.eyes.forEach((m) => gsap.fromTo(m.scale, { y: 1 }, { y: 0.1, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.inOut' }));
    };

    const clickBot = () => {
        if (u.uReveal.value < 0.8 || effect) return;
        effect = true;
        frozen = true;
        // Lens burst
        disc.visible = true;
        disc.scale.setScalar(0.0001);
        discMat.uniforms.uDis.value = 0;
        const s = { v: 0 };
        let dissolving = false;
        gsap.to(s, {
            v: 10,
            duration: 4,
            ease: 'expo.out',
            onUpdate: () => {
                disc.scale.setScalar(Math.max(s.v, 0.0001));
                if (!dissolving && s.v > 6.14) {
                    dissolving = true;
                    gsap.to(discMat.uniforms.uDis, {
                        value: 1,
                        duration: 0.8975,
                        ease: 'sine.inOut',
                        onComplete: () => {
                            disc.visible = false;
                            effect = false;
                            frozen = false;
                        },
                    });
                }
            },
        });
        // Alternating hit reaction, then a head shake.
        const tl = gsap.timeline({ onComplete: () => void headShake() });
        if (reaction++ % 2 === 0) {
            eyes(0.3, 0.16, 'power3.out');
            tl.to(off, { x: -0.45, y: 0.18, duration: 0.16, ease: 'power3.out' }).to(off, {
                x: 0,
                y: 0,
                duration: 0.9,
                ease: 'elastic.out(1, .45)',
                onStart: () => eyes(1, 0.3),
            });
        } else {
            tl.to(off, { y: Math.PI * 2, duration: 1.1, ease: 'power3.inOut' }, 0)
                .to(off, { z: 0.25, duration: 0.3, ease: 'power2.out' }, 0)
                .to(off, { z: 0, duration: 0.8, ease: 'elastic.out(1, .5)' }, 0.3)
                .set(off, { y: 0 });
        }
    };

    // ---------- Hint ----------
    const hint = el('div', { className: 'hint', style: 'bottom:78px;font-size:11px;letter-spacing:.22em' }, ['SCROLL ']);
    const arrow = el('span', { textContent: '→', style: 'display:inline-block' });
    hint.append(arrow);
    hint.setAttribute('aria-hidden', 'true');
    root.append(hint);

    // ---------- Layout ----------
    let botPx = 200;
    const resize = () => {
        vw = innerWidth;
        vh = innerHeight;
        renderer.setSize(vw, vh);
        camera.aspect = vw / vh;
        camera.updateProjectionMatrix();
        const r = renderer.getPixelRatio();
        bgRT.dispose();
        bgRT = new THREE.WebGLRenderTarget(vw * r, vh * r, { type: THREE.HalfFloatType });
        discMat.uniforms.tBg.value = bgRT.texture;
        discMat.uniforms.uRes.value.set(vw * r, vh * r);
        discMat.uniforms.uCenter.value.set((vw * r) / 2, (vh * r) / 2);
        botPx = 200 * (vw <= 1024 ? 0.85 : vw <= 1440 ? 0.9 : 1);
        const s = (botPx * wpp(BOT_Z)) / bot.height;
        bot.root.scale.setScalar(s);
        u.uScale.value = s;
        buildText();
    };

    // ---------- Frame ----------
    let raf = 0;
    let last = performance.now();
    const clock = new THREE.Clock();
    const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        const t = clock.getElapsedTime();
        u.uTime.value = t;
        const phone = vw <= 640;
        const reduced = reducedMotion();

        // Track offset
        if (!track.touching && Math.abs(track.vel) > 0.05) {
            track.vel *= Math.pow(0.95, dt * 60);
            track.target += track.vel;
        }
        track.x += (track.target - track.x) * ease(0.12, dt);

        // Bot follow / float
        if (!phone && !mouse.moved) rotTarget.set(-0.62, 0.59, 0.2);
        else if (phone) rotTarget.set(0, 0, 0);
        else {
            const dx = (mouse.x - vw / 2) / (vw / 2);
            const dy = (mouse.y - vh / 2) / (vh / 2);
            rotTarget.set(clamp(dy, -0.62, 0.62), clamp(dx, -0.59, 0.59), 0.2 * dx);
        }
        if (sleepTarget) rotTarget.set(sleepTarget.x, sleepTarget.y, sleepTarget.z);
        if (!frozen) rot.lerp(rotTarget, ease(0.08, dt));
        bot.bot.rotation.set(rot.x + off.x, rot.y + off.y + shake.y, rot.z + off.z);
        bot.halo.rotation.z += 0.35 * dt;
        if (!reduced) {
            flt.phase += dt * 1.5 * flt.speed;
            const fy = Math.sin(flt.phase) * 0.2 * flt.amp * u.uReveal.value;
            flt.y += (fy - flt.y) * ease(0.08, dt);
        }
        bot.bot.position.y = flt.y;
        bot.root.updateMatrixWorld();
        u.uRootY.value = bot.root.position.y;

        // Sleep after 30s idle (desktop, fully revealed)
        if (!phone && !isTouch() && !sleeping && !effect && u.uReveal.value >= 1 && now - lastInput > 30000) sleep();

        // Hover glow
        const h = mouse.ndc.x < 2 && u.uReveal.value >= 0.8 ? hitBot() : null;
        if (h) u.uHit.value.copy(h.point);
        u.uHover.value += ((h ? 1 : 0) - u.uHover.value) * (h ? 0.1 : 0.05) * dt * 60;

        // Text layer
        const k = wpp(TEXT_Z);
        if (headline) headline.position.set(wrapX(-track.x) * k, 0, 0);
        const offset = phone ? 64 : 78;
        const sc = phone ? 0.7875 : 1;
        const Rx = (3.4 * sc) / k;
        const Ry = (4.0543 * sc) / k;
        const pad = 0.35 / k;
        let hoverLink: LineObj | null = null;
        for (const b of blocks) {
            const bx = wrapX(b.x - track.x);
            const visible = bx < vw / 2 + 40 && bx + b.laid.w > -vw / 2 - 40;
            const order = b.top ? [...b.lines].reverse() : b.lines;
            let inner = 0;
            order.forEach((lo, idx) => {
                const x0 = bx;
                const x1 = bx + lo.line.w;
                const d = x0 <= 0 && x1 >= 0 ? 0 : Math.min(Math.abs(x0), Math.abs(x1));
                let need = 0;
                if (d < Rx) {
                    const hh = Ry * Math.sqrt(1 - (d / Rx) ** 2) + pad;
                    const rest = b.top ? offset + (b.laid.h - lo.line.y - lo.line.h) : offset + lo.line.y;
                    need = Math.max(0, hh - rest);
                }
                need = Math.max(need, inner);
                lo.shift += (need - lo.shift) * ease(Math.max(0.1, 0.14 - 0.012 * idx), dt);
                lo.shift = Math.max(lo.shift, inner); // easing lag must never let lines overlap
                inner = lo.shift;
                lo.mesh.visible = visible;
                if (!visible) return;
                const topUp = b.top ? offset + b.laid.h - lo.line.y + lo.shift : -offset - lo.line.y - lo.shift;
                lo.mesh.position.set((x0 + lo.line.w / 2) * k, (topUp - lo.line.h / 2) * k, 0);
                lo.mesh.scale.set(lo.line.w * k, lo.line.h * k, 1);
            });
        }
        if (!isTouch()) {
            hoverLink = lineAt(mouse.x, mouse.y);
            for (const b of blocks)
                for (const lo of b.lines) {
                    const on = lo === hoverLink;
                    if (on !== lo.hovered && lo.line.link) {
                        lo.hovered = on;
                        gsap.to(lo.mesh.material.color, { ...(on ? ACCENT : WHITE), duration: 0.55, ease: 'expo.out' });
                    }
                }
            canvasEl.style.cursor = hoverLink || (h && u.uReveal.value >= 0.8) ? 'pointer' : 'default';
        }

        // Render (background pass only while the lens is active)
        if (disc.visible) {
            bot.root.visible = false;
            disc.visible = false;
            renderer.setRenderTarget(bgRT);
            renderer.render(scene, camera);
            renderer.setRenderTarget(null);
            bot.root.visible = true;
            disc.visible = true;
            discMat.uniforms.uRadius.value = (disc.scale.x / k) * renderer.getPixelRatio();
        }
        renderer.render(scene, camera);
    };

    // ---------- Section jumps ----------
    const jumpTo = (section?: string) => {
        if (!section) return;
        const b = blocks.find((x) => x.laid.anchor === section);
        if (!b) return;
        const want = b.x - (-vw / 2 + vw * 0.12);
        const delta = ((((want - track.target) % L) + L * 1.5) % L) - L / 2;
        track.target += delta;
        onFirstScroll();
    };

    let visited = false;
    let built = false;
    let pending = false;
    const onResize = () => resize();
    const onKey = (e: KeyboardEvent) => {
        wake();
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 160 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -160 : 0;
        if (step) {
            track.target += step;
            onFirstScroll();
        }
    };
    const inputs = ['mousemove', 'pointerdown', 'touchstart'] as const;

    return {
        show(opts) {
            window.addEventListener('resize', onResize);
            window.addEventListener('keydown', onKey);
            inputs.forEach((ev) => window.addEventListener(ev, onInput, { passive: true }));
            const start = () => {
                if (!built) {
                    built = true;
                    resize();
                }
                jumpTo(opts?.section);
                last = performance.now();
                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(frame);
                if (reducedMotion()) u.uReveal.value = 1;
                else {
                    u.uReveal.value = 0;
                    gsap.to(u.uReveal, { value: 1, duration: 3.85, ease: 'power2.out', delay: visited ? 0.45 : 1 });
                }
                if (!visited && !scrolled)
                    gsap.fromTo(hint, { x: -8, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out', delay: 1.6 });
                gsap.to(arrow, { x: 5, duration: 0.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
                visited = true;
                lastInput = performance.now();
                clearTimeout(blinkTimer);
                blinkTimer = window.setTimeout(blink, 3000 + Math.random() * 2000);
            };
            if (built) {
                // Same-view route (e.g. a section link): just jump.
                if (raf) {
                    jumpTo(opts?.section);
                    return;
                }
                start();
            } else if (!pending) {
                pending = true;
                document.fonts.ready.then(start);
            }
        },
        hide() {
            cancelAnimationFrame(raf);
            raf = 0;
            clearTimeout(blinkTimer);
            gsap.killTweensOf(arrow);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('keydown', onKey);
            inputs.forEach((ev) => window.removeEventListener(ev, onInput));
        },
    };
}
