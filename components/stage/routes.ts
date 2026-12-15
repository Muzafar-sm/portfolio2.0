// The site's existing hash anchors double as view routes (docs/redesign-plan.md §3).
export type ViewId = 'gallery' | 'projects' | 'about';

export const VIEW_HREF: Record<ViewId, string> = {
    gallery: '/',
    projects: '/#selected-projects',
    about: '/#about-me',
};

export const VIEW_NUM: Record<ViewId, number> = { gallery: 1, projects: 2, about: 3 };

// About-track sections a hash can jump to.
export const ABOUT_SECTIONS = [
    'about-me',
    'my-experience',
    'my-stack',
    'open-source',
    'engineering-philosophy',
    'contact',
] as const;

export interface Route {
    view: ViewId;
    section?: string;
}

export function parseHash(hash: string): Route {
    const h = hash.replace(/^#/, '');
    if (h === 'selected-projects') return { view: 'projects' };
    if ((ABOUT_SECTIONS as readonly string[]).includes(h))
        return { view: 'about', section: h === 'about-me' ? undefined : h };
    return { view: 'gallery' };
}

export function viewForHref(href: string): ViewId | null {
    const u = new URL(href, 'http://x');
    if (u.pathname !== '/') return null;
    return parseHash(u.hash).view;
}

/** Navigate within the stage (pushState + event), or fall back to a full navigation off the home page. */
export function navigate(href: string) {
    if (location.pathname !== '/') {
        location.href = href;
        return;
    }
    if (location.pathname + location.hash === href || (href === '/' && !location.hash)) {
        window.dispatchEvent(new Event('stage:route'));
        return;
    }
    history.pushState(null, '', href);
    window.dispatchEvent(new Event('stage:route'));
}
