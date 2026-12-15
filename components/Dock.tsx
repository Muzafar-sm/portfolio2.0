'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import AudioPlayer from '@/components/AudioPlayer';
import { GENERAL_INFO, NAV_LINKS, SOCIAL_LINKS } from '@/lib/data';
import {
    navigate,
    parseHash,
    VIEW_HREF,
    VIEW_NUM,
    viewForHref,
    type ViewId,
} from '@/components/stage/routes';

// Dock tab labels are the site's own NAV_LINKS names.
const TABS: { view: ViewId; label: string }[] = [
    { view: 'gallery', label: NAV_LINKS.find((l) => l.url === '/')!.name },
    { view: 'projects', label: NAV_LINKS.find((l) => l.url === '/#selected-projects')!.name },
    { view: 'about', label: NAV_LINKS.find((l) => l.url === '/#about-me')!.name },
];

declare global {
    interface Window {
        __dockShown?: boolean;
    }
}

export default function Dock() {
    const pathname = usePathname();
    const [active, setActive] = useState<ViewId | null>(null);
    const [open, setOpen] = useState(false);
    const dockRef = useRef<HTMLElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    // Active tab follows the route.
    useEffect(() => {
        const sync = () => {
            if (location.pathname === '/') setActive(parseHash(location.hash).view);
            else setActive(location.pathname.startsWith('/projects/') ? 'projects' : null);
        };
        sync();
        window.addEventListener('stage:route', sync);
        window.addEventListener('hashchange', sync);
        window.addEventListener('popstate', sync);
        return () => {
            window.removeEventListener('stage:route', sync);
            window.removeEventListener('hashchange', sync);
            window.removeEventListener('popstate', sync);
        };
    }, [pathname]);

    // Appears once: after the Gallery intro on the home page, immediately elsewhere.
    useEffect(() => {
        const el = dockRef.current!;
        const reveal = () => {
            window.__dockShown = true;
            gsap.fromTo(
                el,
                { y: 16, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', onStart: () => void (el.style.pointerEvents = 'auto') },
            );
        };
        if (window.__dockShown || pathname !== '/' || !document.documentElement.classList.contains('webgl')) {
            if (!window.__dockShown) reveal();
            else {
                el.style.opacity = '1';
                el.style.pointerEvents = 'auto';
            }
            return;
        }
        window.addEventListener('dock:show', reveal, { once: true });
        return () => window.removeEventListener('dock:show', reveal);
    }, [pathname]);

    // Menu: Esc and outside click close it.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        const onDown = (e: PointerEvent) => {
            const t = e.target as Node;
            if (!panelRef.current?.contains(t) && !dockRef.current?.contains(t)) setOpen(false);
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('pointerdown', onDown);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointerdown', onDown);
        };
    }, [open]);

    const go = (e: React.MouseEvent, href: string) => {
        if (pathname !== '/' || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        setOpen(false);
        navigate(href);
    };

    return (
        <>
            <nav className="dock" ref={dockRef} aria-label="Primary">
                <Link className="dock-mark" href="/" onClick={(e) => go(e, '/')}>
                    {GENERAL_INFO.shortName}
                </Link>
                <span className="dock-div" aria-hidden />
                {TABS.map((t) => (
                    <a
                        key={t.view}
                        className="dock-tab"
                        href={VIEW_HREF[t.view]}
                        aria-current={active === t.view ? 'page' : undefined}
                        aria-label={t.label}
                        onClick={(e) => go(e, VIEW_HREF[t.view])}
                    >
                        <span className="lbl" aria-hidden>
                            {t.label}
                        </span>
                        <span className="num" aria-hidden>
                            {VIEW_NUM[t.view]}
                        </span>
                    </a>
                ))}
                <span className="dock-div" aria-hidden />
                <button
                    className="dock-btn"
                    aria-expanded={open}
                    aria-controls="site-navigation"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    onClick={() => setOpen((o) => !o)}
                >
                    <span className="dock-dot" />
                </button>
                <AudioPlayer />
            </nav>

            <div
                id="site-navigation"
                ref={panelRef}
                className={`menu-panel${open ? ' open' : ''}`}
                aria-hidden={!open}
                {...({ inert: !open } as object)}
            >
                <p className="grp">MENU</p>
                {NAV_LINKS.map((link) => {
                    const v = viewForHref(link.url);
                    return (
                        <a key={link.name} className="row" href={link.url} onClick={(e) => go(e, link.url)}>
                            {link.name}
                            {v && <small>{String(VIEW_NUM[v]).padStart(2, '0')}</small>}
                        </a>
                    );
                })}
                <p className="grp">SOCIAL</p>
                {SOCIAL_LINKS.map((link) => (
                    <a key={link.name} className="row" href={link.url} target="_blank" rel="noreferrer">
                        {link.name}
                    </a>
                ))}
                <p className="grp">GET IN TOUCH</p>
                <a className="row mail" href={`mailto:${GENERAL_INFO.email}`}>
                    {GENERAL_INFO.email}
                </a>
            </div>
        </>
    );
}
