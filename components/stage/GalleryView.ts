// View 1: sphere of project media (docs/ui-spec.md §5).
import gsap from 'gsap';
import * as THREE from 'three';
import { GENERAL_INFO } from '@/lib/data';
import { VIEW_HREF } from './routes';
import { caseStudyHref, categoryYear, galleryItems, optimised, type GalleryItem } from '@/lib/view-content';
import {
    dpr,
    el,
    isTouch,
    makeVideo,
    overscroll,
    pauseVideo,
    playVideo,
    reducedMotion,
    sans,
    type StageView,
    type ViewCtx,
} from './shared';

const WORDMARK = GENERAL_INFO.shortName.toUpperCase(); // the Preloader's "MUZAFAR"
const DEG = Math.PI / 180;
const AUTO_AXIS = new THREE.Vector3(Math.sin(23 * DEG), Math.cos(23 * DEG), 0).normalize();
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const X_AXIS = new THREE.Vector3(1, 0, 0);
const BAND = 290;

interface Plane {
    item: GalleryItem;
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    aspect: number; // w / h
    sphere: THREE.Vector3; // px, group-local
    pos: THREE.Vector3; // px, group-local, current
    size: number; // px, longer side
    opacity: number;
    video?: HTMLVideoElement;
    ready: boolean;
    paused: boolean;
}

export function create(wrap: HTMLElement, root: HTMLElement, ctx: ViewCtx): StageView {
    const touch = isTouch();
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !touch });
    renderer.setPixelRatio(dpr());
    renderer.setClearColor(0x0c0c0d, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    wrap.append(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.z = 12;
    const group = new THREE.Group();
    scene.add(group);

    let vw = innerWidth;
    let vh = innerHeight;
    const px = (v: number) => (v * (2 * 12 * Math.tan(30 * DEG))) / vh;

    // Layout constants (spec §5)
    let radius = 250;
    let planeSize = 104;
    let centerScale = (planeSize * 120) / 82;
    const layout = () => {
        vw = innerWidth;
        vh = innerHeight;
        const k = vw >= 1025 && vw <= 1440 ? 0.8 : 1;
        planeSize = vw <= 640 ? 72 : 104 * k;
        radius = vw <= 640 ? vw / 2 - 24 - planeSize / 2 : 250 * k;
        centerScale = (planeSize * 120) / 82;
        renderer.setSize(vw, vh);
        camera.aspect = vw / vh;
        camera.updateProjectionMatrix();
    };
    layout();

    // ---------- Planes ----------
    const items = galleryItems();
    const N = items.length;
    const geo = new THREE.PlaneGeometry(1, 1);
    const planes: Plane[] = items.map((item, i) => {
        const y = i * (2 / N) - 1 + 1 / N;
        const r = Math.sqrt(1 - y * y);
        const a = Math.PI * (3 - Math.sqrt(5)) * i;
        const mat = new THREE.MeshBasicMaterial({
            color: 0x1b1b1d,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            opacity: 0,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.i = i;
        group.add(mesh);
        return {
            item,
            mesh,
            aspect: 16 / 9,
            sphere: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
            pos: new THREE.Vector3(),
            size: 0.01,
            opacity: 0,
            ready: false,
            paused: true,
        };
    });
    const spherePos = (p: Plane) => p.sphere.clone().multiplyScalar(radius);

    let loadedCircle = 0;
    const circleCount = Math.min(10, N);
    const onReady = (p: Plane) => {
        p.ready = true;
        p.mesh.material.color.set(0xffffff);
        p.mesh.material.needsUpdate = true;
        if (planes.indexOf(p) < circleCount) loadedCircle++;
    };
    let mediaStarted = false;
    const loadMedia = () => {
        if (mediaStarted) return;
        mediaStarted = true;
        const loader = new THREE.TextureLoader();
        for (const p of planes) {
            if (p.item.kind === 'image') {
                loader.load(optimised(p.item.src), (tex) => {
                    tex.colorSpace = THREE.SRGBColorSpace;
                    tex.minFilter = THREE.LinearFilter;
                    tex.generateMipmaps = false;
                    const img = tex.image as HTMLImageElement;
                    p.aspect = img.naturalWidth / img.naturalHeight;
                    p.mesh.material.map = tex;
                    onReady(p);
                });
            } else {
                const v = makeVideo(p.item.src);
                p.video = v;
                v.addEventListener(
                    'loadeddata',
                    () => {
                        p.aspect = v.videoWidth / v.videoHeight || 16 / 9;
                        const tex = new THREE.VideoTexture(v);
                        tex.colorSpace = THREE.SRGBColorSpace;
                        p.mesh.material.map = tex;
                        onReady(p);
                    },
                    { once: true },
                );
                p.paused = !playVideo(v);
            }
        }
    };

    // ---------- DOM overlay ----------
    const overlay = el('div', { style: 'position:absolute;inset:0;pointer-events:none' });
    root.append(overlay);

    const markCanvas = el('canvas', {
        style: 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);opacity:0',
    });
    markCanvas.setAttribute('aria-hidden', 'true');
    overlay.append(markCanvas);
    const drawMark = () => {
        const r = dpr();
        const c2 = markCanvas.getContext('2d')!;
        c2.font = sans(600, 64);
        const w = Math.ceil(c2.measureText(WORDMARK).width) + 4;
        markCanvas.width = w * r;
        markCanvas.height = 80 * r;
        const c = markCanvas.getContext('2d')!;
        c.scale(r, r);
        c.font = sans(600, 64);
        c.fillStyle = '#ededeb';
        c.textBaseline = 'middle';
        c.fillText(WORDMARK, 2, 40);
        // Spec displays the 64px mark at 90px wide for a 5-glyph mark; keep the same scale (~0.53).
        const scale = 90 / 170;
        markCanvas.style.width = `${w * scale}px`;
        markCanvas.style.height = `${80 * scale}px`;
    };

    const sideStyle = 'position:absolute;top:50%;transform:translateY(-50%);font-size:13px;color:var(--ink);white-space:nowrap';
    const sideL = el('div', { className: 'mask gallery-side', style: `${sideStyle};left:9%` }, [
        el('span', { textContent: GENERAL_INFO.name }),
    ]);
    const sideR = el('div', { className: 'mask gallery-side', style: `${sideStyle};right:9%` }, [
        el('span', { textContent: GENERAL_INFO.title }),
    ]);
    overlay.append(sideL, sideR);
    const sideSpans = [sideL.firstChild, sideR.firstChild] as HTMLElement[];
    gsap.set(sideSpans, { yPercent: 100 });
    const sideMq = matchMedia('(max-width: 1024px)');
    const applySideMq = () => [sideL, sideR].forEach((s) => (s.style.display = sideMq.matches ? 'none' : ''));
    applySideMq();
    sideMq.addEventListener('change', applySideMq);

    const counterWrap = el('div', {
        className: 'mask',
        style: 'position:absolute;left:0;right:0;bottom:78px;margin:auto;width:max-content;font-family:var(--font-serif);font-size:14px',
    });
    const counter = el('span', { textContent: '001' });
    counterWrap.append(counter);
    counterWrap.setAttribute('aria-hidden', 'true');
    overlay.append(counterWrap);
    gsap.set(counter, { yPercent: 110 });

    const hint = el('div', { className: 'hint', textContent: 'DRAG TO EXPLORE', style: 'bottom:72px' });
    overlay.append(hint);

    const caption = el('div', {
        style: 'position:absolute;left:0;right:0;bottom:100px;height:20px;overflow:hidden;text-align:center',
    });
    overlay.append(caption);
    let captionFor: Plane | null = null;
    const setCaption = (p: Plane | null) => {
        if (p?.item.project === captionFor?.item.project) return;
        captionFor = p;
        // Send every current line out (not just the first), so fast hovers never stack titles.
        for (const old of Array.from(caption.children) as HTMLElement[])
            gsap.to(old, { yPercent: -110, duration: 0.25, ease: 'power2.in', overwrite: true, onComplete: () => old.remove() });
        if (!p) return;
        const line = el('div', { style: 'position:absolute;left:0;right:0;display:flex;justify-content:center;gap:6px;align-items:baseline;white-space:nowrap' }, [
            el('span', { textContent: p.item.project.title, style: 'font-size:13px;font-weight:500' }),
            el('span', {
                textContent: p.item.project.category ?? '',
                style: 'font-family:var(--font-serif);font-size:14px;color:var(--mute)',
            }),
        ]);
        caption.append(line);
        gsap.fromTo(line, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' });
    };

    const cursorLabel = el('div', { className: 'cursor-label' });
    cursorLabel.setAttribute('aria-hidden', 'true');
    root.append(cursorLabel);
    const qx = gsap.quickTo(cursorLabel, 'x', { duration: 0.5, ease: 'power3.out' });
    const qy = gsap.quickTo(cursorLabel, 'y', { duration: 0.5, ease: 'power3.out' });
    let labelShown = false;
    const showLabel = (on: boolean, text?: string) => {
        if (text) cursorLabel.textContent = text;
        if (on === labelShown) return;
        labelShown = on;
        gsap.to(cursorLabel, { scale: on ? 1 : 0.6, opacity: on ? 1 : 0, duration: 0.6, ease: 'power4.out' });
    };

    // Overview panel
    const panel = el('div', {
        style: 'position:absolute;left:0;right:0;bottom:78px;margin:auto;width:min(600px,calc(100vw - 32px));opacity:0;visibility:hidden;pointer-events:auto',
    });
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    overlay.append(panel);
    const fillPanel = (p: Plane) => {
        const pr = p.item.project;
        panel.setAttribute('aria-label', pr.title);
        const close = el('button', { className: 'pill-btn', textContent: 'Close', onclick: () => collapse() });
        const links: HTMLElement[] = [];
        if (pr.liveUrl) links.push(el('a', { className: 'text-link', href: pr.liveUrl, target: '_blank', rel: 'noreferrer noopener', textContent: 'Live demo →' }));
        if (pr.sourceCode) links.push(el('a', { className: 'text-link', href: pr.sourceCode, target: '_blank', rel: 'noreferrer noopener', textContent: 'GitHub repository →' }));
        panel.replaceChildren(
            el('div', { style: 'display:flex;align-items:baseline;gap:8px' }, [
                el('a', { href: caseStudyHref(pr), className: 'text-link', textContent: pr.title, style: 'font-size:15px;font-weight:500' }),
                el('span', { textContent: categoryYear(pr), style: 'font-family:var(--font-serif);font-size:15px;color:var(--mute);flex:1' }),
                close,
            ]),
            el('p', {
                textContent: pr.overview ?? '',
                style: 'margin-top:10px;font-family:var(--font-serif);font-size:17px;line-height:1.35;color:#cfcfcc;max-width:54ch',
            }),
            el(
                'div',
                { style: 'margin-top:12px;display:flex;flex-wrap:wrap;gap:6px' },
                pr.techStack.map((t) => el('span', { className: 'tag', textContent: t })),
            ),
            ...(links.length ? [el('div', { style: 'margin-top:10px;display:flex;gap:16px;font-family:var(--font-serif);font-size:15px' }, links)] : []),
        );
    };

    // ---------- Interaction state ----------
    const quat = group.quaternion;
    const vel = new THREE.Vector2();
    const target = new THREE.Vector2();
    const smooth = new THREE.Vector2();
    let autoSpin = !reducedMotion();
    let interactive = false;
    let dragging = false;
    const pointer = { x: 0, y: 0, ndc: new THREE.Vector2(9, 9), moved: 0, path: 0, down: false };
    let zoomed: Plane | null = null;
    const zoom = { e: 0, band: 0 };
    let overviewOpen = false;
    const raycaster = new THREE.Raycaster();

    const stopAuto = () => (autoSpin = false);
    const el2 = renderer.domElement;
    el2.style.touchAction = 'none';

    const onDown = (e: PointerEvent) => {
        if (!interactive) return;
        pointer.down = true;
        pointer.moved = 0;
        pointer.path = 0;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
        (pointer as { sx?: number }).sx = e.clientX;
        (pointer as { sy?: number }).sy = e.clientY;
        el2.setPointerCapture(e.pointerId);
    };
    const touches = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') {
            touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (touches.size === 2) {
                const [a, b] = [...touches.values()];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (pinch) {
                    vel.x += (pinch - d) * 0.0002;
                    stopAuto();
                }
                pinch = d;
                return;
            }
        }
        const dx = e.clientX - pointer.x;
        const dy = e.clientY - pointer.y;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
        qx(e.clientX + 14);
        qy(e.clientY + 14);
        if (pointer.down) {
            pointer.path += Math.hypot(dx, dy);
            const sx = (pointer as { sx?: number }).sx ?? 0;
            const sy = (pointer as { sy?: number }).sy ?? 0;
            pointer.moved = Math.hypot(e.clientX - sx, e.clientY - sy);
            if (!zoomed && pointer.moved >= 6) {
                dragging = true;
                vel.x += dx * 0.001;
                vel.y += dy * 0.001;
                stopAuto();
            }
        }
    };
    const onUp = (e: PointerEvent) => {
        touches.delete(e.pointerId);
        if (touches.size < 2) pinch = 0;
        if (!pointer.down) return;
        pointer.down = false;
        const wasDrag = dragging;
        dragging = false;
        if (wasDrag || pointer.moved >= 6 || pointer.path >= 10) return;
        click();
    };
    const onWheel = (e: WheelEvent) => {
        if (!interactive || zoomed) return;
        e.preventDefault();
        // Scrolling down hands off to section 2; scrolling up still spins the sphere.
        if (e.deltaY > 0) return next.push(e.deltaY);
        vel.x += e.deltaY * 0.0002;
        stopAuto();
    };
    const next = overscroll(() => ctx.navigate(VIEW_HREF.projects));
    const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && zoomed) collapse();
    };
    el2.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    el2.addEventListener('wheel', onWheel, { passive: false });

    const hitTest = (): Plane | null => {
        raycaster.setFromCamera(pointer.ndc, camera);
        const hits = raycaster.intersectObjects(
            planes.filter((p) => p.opacity > 0.05).map((p) => p.mesh),
            false,
        );
        if (zoomed) return hits.some((h) => h.object === zoomed!.mesh) ? zoomed : null;
        return hits.length ? planes[hits[0].object.userData.i as number] : null;
    };

    const click = () => {
        const hit = hitTest();
        if (!zoomed) {
            if (hit) expand(hit);
            return;
        }
        if (hit === zoomed) {
            if (overviewOpen) closeOverview();
            else openOverview();
        } else collapse();
    };

    const expand = (p: Plane) => {
        stopAuto();
        zoomed = p;
        p.mesh.renderOrder = 999;
        p.mesh.material.depthTest = false;
        vel.set(0, 0);
        for (const o of planes) if (o !== p && o.video) pauseVideo(o.video);
        if (p.video) p.paused = !playVideo(p.video);
        gsap.to(zoom, { e: 1, duration: 0.8, ease: 'power4.out', overwrite: true });
        gsap.to(hint, { opacity: 0, duration: 0.3 });
        setCaption(null);
    };
    const openOverview = () => {
        if (!zoomed) return;
        overviewOpen = true;
        fillPanel(zoomed);
        gsap.to(zoom, { band: 1, duration: 0.8, ease: 'power4.out' });
        gsap.fromTo(panel, { y: 16, opacity: 0, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', delay: 0.12 });
        cursorLabel.textContent = 'Close';
    };
    const closeOverview = () => {
        overviewOpen = false;
        gsap.to(zoom, { band: 0, duration: 0.8, ease: 'power4.out' });
        gsap.to(panel, { autoAlpha: 0, y: 16, duration: 0.3, ease: 'power2.in' });
        cursorLabel.textContent = 'Overview';
    };
    const collapse = () => {
        if (!zoomed) return;
        if (overviewOpen) closeOverview();
        const p = zoomed;
        gsap.to(zoom, {
            e: 0,
            band: 0,
            duration: 0.8,
            ease: 'power4.out',
            overwrite: true,
            onComplete: () => {
                p.mesh.renderOrder = 0;
                p.mesh.material.depthTest = true;
            },
        });
        zoomed = null;
        gsap.to(hint, { opacity: 1, duration: 0.6, delay: 0.3 });
        showLabel(false);
    };

    // ---------- Intro (spec §5) ----------
    const circle = { angle: 0, spin: 1, R: 240 };
    const collapseT = new Array(N).fill(0);
    const explodeT = { t: 0 };
    let phase: 'idle' | 'circle' | 'explode' | 'sphere' = 'idle';

    const circlePos = (i: number) => {
        const a = (-90 + 36 * i) * DEG + circle.angle;
        return new THREE.Vector3(Math.cos(a) * circle.R, Math.sin(a) * circle.R, 0);
    };
    const stackPos = (i: number) => new THREE.Vector3(0, 0, i * 1.5);

    const finishSphere = () => {
        phase = 'sphere';
        interactive = true;
        next.arm();
        for (const p of planes) {
            p.pos.copy(spherePos(p));
            p.size = planeSize;
            p.opacity = 1;
        }
        gsap.to(sideSpans, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 });
        gsap.to(hint, { opacity: 1, duration: 0.9, ease: 'expo.out' });
        ctx.showDock();
    };

    let introStarted = false;
    const runIntro = () => {
        drawMark();
        if (reducedMotion()) {
            loadMedia();
            finishSphere();
            return;
        }
        circle.R = 240 * (vw <= 640 ? 0.75 : 1);
        setTimeout(loadMedia, 200);
        gsap.to(markCanvas, { opacity: 1, duration: 0.6, delay: 0.2 });
        gsap.to(sideSpans, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.5 });
        gsap.to(counter, { yPercent: 0, duration: 0.75, ease: 'power4.out', delay: 0.5 });

        const shown = { v: 1 };
        let lastTarget = 1;
        const t0 = performance.now();
        const tick = () => {
            const share = Math.min(99, Math.max(1, Math.round((loadedCircle / circleCount) * 100)));
            if (share !== lastTarget) {
                lastTarget = share;
                gsap.to(shown, {
                    v: share,
                    duration: 0.5,
                    ease: 'power1.out',
                    overwrite: true,
                    onUpdate: () => void (counter.textContent = String(Math.round(shown.v)).padStart(3, '0')),
                });
            }
            const elapsed = performance.now() - t0;
            if ((elapsed >= 2000 && loadedCircle >= circleCount) || elapsed >= 30000) {
                gsap.to(shown, {
                    v: 100,
                    duration: 0.5,
                    ease: 'power1.out',
                    overwrite: true,
                    onUpdate: () => void (counter.textContent = String(Math.round(shown.v)).padStart(3, '0')),
                    onComplete: () => {
                        gsap.to(counter, { yPercent: -110, duration: 0.6, ease: 'power4.in' });
                        startCircle();
                    },
                });
                return;
            }
            setTimeout(tick, 100);
        };
        tick();
    };

    const startCircle = () => {
        phase = 'circle';
        const tl = gsap.timeline();
        for (let i = 0; i < circleCount; i++) {
            const p = planes[i];
            tl.to(p, { opacity: 1, duration: 1, ease: 'power3.out' }, i * 0.1);
            tl.fromTo(p, { size: 0.01 }, { size: 70, duration: 1, ease: 'back.out(1.7)' }, i * 0.1);
        }
        const spinAt = 1.3;
        tl.to(circle, { spin: 7.3, duration: 1, ease: 'power2.in' }, spinAt);
        const collapseAt = spinAt + 1 + 0.8;
        tl.to(markCanvas, { opacity: 0, duration: 0.75, ease: 'power2.inOut' }, collapseAt);
        tl.to(sideSpans, { yPercent: -110, duration: 0.6, ease: 'power2.in', stagger: 0.07 }, collapseAt);
        for (let i = 0; i < circleCount; i++) {
            const o = { t: 0 };
            tl.to(
                o,
                {
                    t: 1,
                    duration: 1.25,
                    ease: 'power2.inOut',
                    onUpdate: () => void (collapseT[i] = o.t),
                },
                collapseAt + i * 0.05,
            );
        }
        const explodeAt = collapseAt + 1.25 + (circleCount - 1) * 0.05 + 0.2;
        tl.call(
            () => {
                phase = 'explode';
                startPos = planes.map((p, i) => (i < circleCount ? p.pos.clone() : new THREE.Vector3()));
                startSize = planes.map((p, i) => (i < circleCount ? p.size : 0.01));
                gsap.set(sideSpans, { yPercent: 100 });
            },
            undefined,
            explodeAt,
        );
        tl.to(
            explodeT,
            {
                t: 1,
                duration: 1,
                ease: 'none',
                onComplete: finishSphere,
            },
            explodeAt,
        );
    };
    let startPos: THREE.Vector3[] = [];
    let startSize: number[] = [];

    // ---------- Frame loop ----------
    const invQ = new THREE.Quaternion();
    const tmpQ = new THREE.Quaternion();
    const v3 = new THREE.Vector3();
    let raf = 0;
    let last = performance.now();
    let lastVis = 0;
    let wantHover = false;
    window.addEventListener('pointermove', () => (wantHover = true));

    const updateVisibility = (now: number) => {
        if (now - lastVis < 300) return;
        lastVis = now;
        for (const p of planes) {
            if (!p.video) continue;
            if (zoomed && zoomed !== p) {
                if (!p.paused) {
                    pauseVideo(p.video);
                    p.paused = true;
                }
                continue;
            }
            v3.copy(p.pos).applyQuaternion(quat);
            const dir = v3.length() ? v3.z / v3.length() : 1;
            if (!p.paused && dir < -0.25 && zoomed !== p) {
                pauseVideo(p.video);
                p.paused = true;
            } else if (p.paused && (dir > -0.1 || zoomed === p)) p.paused = !playVideo(p.video);
        }
    };

    const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const f = Math.min(4, (now - last) / (1000 / 60));
        last = now;

        // Spin
        if (phase === 'circle') circle.angle += 0.5 * DEG * circle.spin * f;
        if (phase === 'sphere' && !zoomed) {
            vel.multiplyScalar(Math.pow(0.94, f));
            target.add(vel.clone().multiplyScalar(f));
            const prev = smooth.clone();
            smooth.lerp(target, 1 - Math.pow(1 - 0.11, f));
            const d = smooth.clone().sub(prev);
            if (d.x) quat.premultiply(tmpQ.setFromAxisAngle(Y_AXIS, d.x));
            if (d.y) quat.premultiply(tmpQ.setFromAxisAngle(X_AXIS, d.y));
            if (autoSpin) quat.premultiply(tmpQ.setFromAxisAngle(AUTO_AXIS, 0.001 * f));
            quat.normalize();
        }
        invQ.copy(quat).invert();

        // Positions per phase
        const zoomH = () => 0.7 * (vh - BAND * zoom.band);
        for (let i = 0; i < N; i++) {
            const p = planes[i];
            if (phase === 'circle' && i < circleCount) {
                p.pos.copy(circlePos(i)).lerp(stackPos(i), collapseT[i]);
                if (collapseT[i] > 0) p.size = 70 + (centerScale - 70) * collapseT[i];
            } else if (phase === 'explode') {
                const t = explodeT.t;
                const e = 1 - Math.pow(1 - t, 3); // power3.out
                const over = 1 + 0.1 * Math.sin(Math.PI * t);
                p.pos.copy(startPos[i]).lerp(spherePos(p), e).multiplyScalar(over);
                p.size = startSize[i] + (planeSize - startSize[i]) * e;
                if (i >= circleCount) p.opacity = Math.min(1, t * 2);
            } else if (phase === 'sphere') {
                p.pos.copy(spherePos(p));
                p.size = planeSize;
            }

            let pos = p.pos;
            let w: number, h: number;
            if (p.aspect >= 1) {
                w = p.size;
                h = p.size / p.aspect;
            } else {
                h = p.size;
                w = p.size * p.aspect;
            }
            let opacity = p.opacity;
            if (phase === 'sphere' && zoom.e > 0) {
                const zp = zoomed ?? planes.find((q) => q.mesh.renderOrder === 999);
                if (p === zp) {
                    let th = zoomH();
                    let tw = th * p.aspect;
                    const maxW = vw - 16;
                    if (tw > maxW) {
                        tw = maxW;
                        th = tw / p.aspect;
                    }
                    const centre = new THREE.Vector3(0, (BAND * zoom.band) / 2, 0).applyQuaternion(invQ);
                    pos = p.pos.clone().lerp(centre, zoom.e);
                    w = w + (tw - w) * zoom.e;
                    h = h + (th - h) * zoom.e;
                } else {
                    pos = p.pos.clone().multiplyScalar(1 + 0.8 * zoom.e);
                    opacity = opacity * (1 - 0.9 * zoom.e);
                }
            }
            p.mesh.position.set(px(pos.x), px(pos.y), px(pos.z));
            p.mesh.scale.set(Math.max(px(w), 1e-4), Math.max(px(h), 1e-4), 1);
            p.mesh.quaternion.copy(invQ);
            p.mesh.material.opacity = opacity;
            p.mesh.visible = opacity > 0.001;
        }

        // Hover (once per frame)
        if (interactive && wantHover) {
            wantHover = false;
            const hit = hitTest();
            if (!zoomed) setCaption(hit);
            showLabel(!!(zoomed && hit === zoomed), overviewOpen ? 'Close' : 'Overview');
            const distC = Math.hypot(pointer.x - vw / 2, pointer.y - vh / 2);
            el2.style.cursor = dragging ? 'grabbing' : hit ? 'pointer' : !zoomed && distC < 250 ? 'grab' : 'default';
        }

        updateVisibility(now);
        renderer.render(scene, camera);
    };

    const onResize = () => layout();

    return {
        show() {
            window.addEventListener('resize', onResize);
            window.addEventListener('keydown', onKey);
            layout();
            next.arm();
            last = performance.now();
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
            if (!introStarted) {
                introStarted = true;
                document.fonts.ready.then(runIntro);
            }
            for (const p of planes) if (p.video && !p.paused) playVideo(p.video);
        },
        hide() {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('keydown', onKey);
            for (const p of planes) if (p.video) pauseVideo(p.video);
            showLabel(false);
        },
    };
}

