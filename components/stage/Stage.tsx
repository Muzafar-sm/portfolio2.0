'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { navigate, parseHash, type ViewId } from './routes';
import type { StageView, ViewCtx } from './shared';

// Each view is code-split and built on first visit (spec §4).
const loaders: Record<ViewId, () => Promise<{ create: (_wrap: HTMLElement, _root: HTMLElement, _ctx: ViewCtx) => StageView }>> = {
    gallery: () => import('./GalleryView'),
    projects: () => import('./ProjectsView'),
    about: () => import('./AboutView'),
};
const IDS: ViewId[] = ['gallery', 'projects', 'about'];

export default function Stage() {
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const html = document.documentElement;
        if (!html.classList.contains('webgl')) return;
        const sections = Object.fromEntries(
            IDS.map((id) => [id, rootRef.current!.querySelector<HTMLElement>(`[data-view="${id}"]`)!]),
        ) as Record<ViewId, HTMLElement>;
        const views: Partial<Record<ViewId, StageView>> = {};
        const ctx: ViewCtx = {
            navigate,
            showDock: () => window.dispatchEvent(new Event('dock:show')),
        };
        let current: ViewId | null = null;
        let token = 0;
        let alive = true;

        const go = async () => {
            const { view, section } = parseHash(location.hash);
            // hashchange and popstate both fire for one hash change; a same-view call must not cancel a pending switch.
            if (current === view) {
                views[view]?.show({ section });
                return;
            }
            const my = ++token;
            const prev = current;
            current = view;
            if (prev) {
                const pe = sections[prev];
                await gsap.to(pe, { opacity: 0, duration: 0.35, ease: 'power2.in', overwrite: true });
                views[prev]?.hide();
                pe.style.visibility = 'hidden';
            }
            if (my !== token || !alive) return;
            if (!views[view]) {
                const mod = await loaders[view]();
                if (!alive) return;
                const sec = sections[view];
                views[view] = mod.create(sec.querySelector('.canvas-wrap')!, sec, ctx);
            }
            if (my !== token || !alive) return;
            const ne = sections[view];
            ne.style.visibility = 'visible';
            views[view]!.show({ section });
            gsap.to(ne, { opacity: 1, duration: 0.5, ease: 'power2.out', overwrite: true });
            if (view !== 'gallery') ctx.showDock();
        };

        go();
        window.addEventListener('stage:route', go);
        window.addEventListener('hashchange', go);
        window.addEventListener('popstate', go);
        return () => {
            alive = false;
            window.removeEventListener('stage:route', go);
            window.removeEventListener('hashchange', go);
            window.removeEventListener('popstate', go);
            Object.values(views).forEach((v) => v?.hide());
        };
    }, []);

    return (
        <div className="stage-root" ref={rootRef}>
            {IDS.map((id) => (
                <section key={id} className="stage-view" data-view={id}>
                    <div className="canvas-wrap" />
                </section>
            ))}
        </div>
    );
}
