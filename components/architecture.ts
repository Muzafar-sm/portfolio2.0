// Animated architecture flow: a light pulse travels step to step and each box glows as it arrives.
// Shared by the case-study page (React markup) and the Projects lightbox (DOM built below).

const SLOT = 700; // ms per connector
const PAUSE = 900; // ms rest before the loop restarts (must exceed the 800ms box fade)
const LINE = '#232325';
const ACCENT = '#00f050';
const GLOW = '0 0 18px rgba(0, 240, 80, 0.35)';
const NO_GLOW = '0 0 0 rgba(0, 240, 80, 0)';

/** Starts the looping flow inside `root` (expects .arch-box / .arch-dot children). Returns a stop function. */
export function animateArchitecture(root: HTMLElement): () => void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    const boxes = Array.from(root.querySelectorAll<HTMLElement>('.arch-box'));
    const dots = Array.from(root.querySelectorAll<HTMLElement>('.arch-dot'));
    const D = dots.length * SLOT + PAUSE;
    const at = (ms: number) => Math.min(1, ms / D);
    const opts: KeyframeAnimationOptions = { duration: D, iterations: Infinity, easing: 'linear' };

    const anims = [
        ...dots.map((dot, i) =>
            dot.animate(
                [
                    { offset: 0, opacity: 0, transform: 'translateX(0px)' },
                    { offset: at(i * SLOT), opacity: 0, transform: 'translateX(0px)' },
                    { offset: at(i * SLOT + 80), opacity: 1, transform: 'translateX(3px)' },
                    { offset: at((i + 1) * SLOT), opacity: 1, transform: 'translateX(28px)' },
                    { offset: at((i + 1) * SLOT + 80), opacity: 0, transform: 'translateX(28px)' },
                    { offset: 1, opacity: 0, transform: 'translateX(28px)' },
                ],
                opts,
            ),
        ),
        ...boxes.map((box, j) =>
            box.animate(
                [
                    { offset: 0, borderColor: LINE, boxShadow: NO_GLOW },
                    { offset: at(j * SLOT), borderColor: LINE, boxShadow: NO_GLOW },
                    { offset: at(j * SLOT + 120), borderColor: ACCENT, boxShadow: GLOW },
                    { offset: at(j * SLOT + 800), borderColor: LINE, boxShadow: NO_GLOW },
                    { offset: 1, borderColor: LINE, boxShadow: NO_GLOW },
                ],
                opts,
            ),
        ),
    ];
    return () => anims.forEach((a) => a.cancel());
}

/** DOM version of the diagram for the WebGL views' overlays (same classes as the React component). */
export function buildArchitecture(steps: string[], title: string): HTMLElement {
    const wrap = document.createElement('div');
    const label = document.createElement('p');
    label.className = 'arch-title';
    label.textContent = title;
    const flow = document.createElement('div');
    flow.className = 'arch';
    flow.setAttribute('role', 'img');
    flow.setAttribute('aria-label', steps.join(' to '));
    steps.forEach((step, i) => {
        const box = document.createElement('div');
        box.className = 'arch-box';
        box.textContent = step;
        flow.append(box);
        if (i < steps.length - 1) {
            const link = document.createElement('div');
            link.className = 'arch-link';
            link.setAttribute('aria-hidden', 'true');
            link.append(Object.assign(document.createElement('span'), { className: 'arch-dot' }));
            flow.append(link);
        }
    });
    wrap.append(label, flow);
    return wrap;
}
