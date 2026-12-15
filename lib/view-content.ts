// Turns lib/data.ts into the slots the three WebGL views draw. No copy lives here.
import {
    ABOUT,
    GENERAL_INFO,
    HERO,
    MY_EXPERIENCE,
    MY_STACK,
    OPEN_SOURCE,
    PHILOSOPHY,
    PROJECTS,
    SOCIAL_LINKS,
} from '@/lib/data';
import {
    ABOUT_COPY,
    BANNER,
    CONTACT_COPY,
    EXPERIENCE_COPY,
    indexLabel,
    OPEN_SOURCE_COPY,
    PHILOSOPHY_COPY,
    STACK_COPY,
} from '@/lib/site-copy';
import type { IProject } from '@/types';

/** Same-origin optimised URL (WebP, resized) for an image in /public. */
export const optimised = (src: string, w = 1080) =>
    `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

export const caseStudyHref = (p: IProject) => `/projects/${p.slug}`;

export const categoryYear = (p: IProject) =>
    p.category ? `${p.category}, ${p.year}` : String(p.year);

/* ---------- Gallery: one plane per piece of real media, round-robin across projects ---------- */
export interface GalleryItem {
    kind: 'video' | 'image';
    src: string;
    project: IProject;
}

export function galleryItems(): GalleryItem[] {
    const queues = PROJECTS.map((p) => [
        ...(p.video ? [{ kind: 'video' as const, src: p.video, project: p }] : []),
        ...p.images.map((src) => ({ kind: 'image' as const, src, project: p })),
    ]);
    const out: GalleryItem[] = [];
    for (let i = 0; queues.some((q) => q.length > i); i++)
        for (const q of queues) if (q[i]) out.push(q[i]);
    return out;
}

/* ---------- About track blocks (docs/redesign-plan.md §6) ---------- */
export interface TrackLink {
    text: string;
    href: string;
    external?: boolean;
}
export type Block =
    | { kind: 'p'; heading?: string; title?: string; pill?: string; body?: string; anchor?: string }
    | { kind: 'list'; heading?: string; items: { text: string; icon?: string; abbr?: boolean }[] }
    | { kind: 'links'; heading?: string; tags?: string[]; links: TrackLink[] }
    | { kind: 'section'; title: string; body?: string; anchor: string }
    | { kind: 'statement'; text: string; body?: string }
    | { kind: 'role'; company: string; duration: string; title: string; body: string; tags: string[] };

const mailtoFull = `mailto:${GENERAL_INFO.email}?subject=${encodeURIComponent(GENERAL_INFO.emailSubject)}&body=${encodeURIComponent(GENERAL_INFO.emailBody)}`;

export function trackBlocks(): Block[] {
    const b: Block[] = [];

    // Hero
    b.push({ kind: 'p', heading: GENERAL_INFO.title, body: HERO.description });
    b.push({
        kind: 'links',
        tags: HERO.labels,
        links: [
            { text: `${BANNER.viewWork} →`, href: '/#selected-projects' },
            { text: `${BANNER.getInTouch} →`, href: '/#contact' },
            { text: `${BANNER.downloadResume} →`, href: GENERAL_INFO.resumeUrl, external: true },
        ],
    });

    // About
    b.push({ kind: 'section', title: ABOUT_COPY.label, anchor: 'about-me' });
    b.push({ kind: 'statement', text: ABOUT_COPY.heading });
    b.push({ kind: 'p', title: ABOUT_COPY.greeting, body: ABOUT.intro });
    for (const a of ABOUT.areas) b.push({ kind: 'p', heading: a.title, body: a.description });

    // Experience
    b.push({ kind: 'section', title: EXPERIENCE_COPY.title, anchor: 'my-experience' });
    for (const e of MY_EXPERIENCE) {
        b.push({
            kind: 'role',
            company: e.company,
            duration: e.duration,
            title: e.title,
            body: e.description,
            tags: e.technologies,
        });
        b.push({ kind: 'list', items: e.responsibilities.map((text) => ({ text })) });
    }

    // Tech stack
    b.push({ kind: 'section', title: STACK_COPY.title, body: STACK_COPY.intro, anchor: 'my-stack' });
    for (const [group, items] of Object.entries(MY_STACK))
        b.push({
            kind: 'list',
            heading: group,
            items: items.map((i) => ({ text: i.name, icon: i.icon, abbr: !i.icon })),
        });

    // Open source
    b.push({ kind: 'section', title: OPEN_SOURCE_COPY.title, anchor: 'open-source' });
    b.push({ kind: 'statement', text: OPEN_SOURCE_COPY.heading, body: OPEN_SOURCE_COPY.intro });
    for (const o of OPEN_SOURCE) {
        b.push({
            kind: 'p',
            heading: OPEN_SOURCE_COPY.repository,
            title: o.repository,
            pill: OPEN_SOURCE_COPY.statusLabel[o.status],
        });
        b.push({ kind: 'p', heading: OPEN_SOURCE_COPY.problem, body: o.problem });
        b.push({ kind: 'p', heading: OPEN_SOURCE_COPY.contribution, body: o.contribution });
        b.push({
            kind: 'links',
            tags: o.technologies,
            links: [
                { text: `${OPEN_SOURCE_COPY.viewRepository} →`, href: o.githubUrl, external: true },
                ...(o.pullRequestUrl
                    ? [{ text: `${OPEN_SOURCE_COPY.viewPullRequest} →`, href: o.pullRequestUrl, external: true }]
                    : []),
            ],
        });
    }

    // Approach
    b.push({ kind: 'section', title: PHILOSOPHY_COPY.title, anchor: 'engineering-philosophy' });
    b.push({ kind: 'statement', text: PHILOSOPHY_COPY.heading, body: PHILOSOPHY_COPY.intro });
    PHILOSOPHY.forEach((p, i) => b.push({ kind: 'p', heading: indexLabel(i), title: p.title, body: p.description }));

    // Contact
    b.push({ kind: 'section', title: CONTACT_COPY.label, anchor: 'contact' });
    b.push({ kind: 'statement', text: CONTACT_COPY.heading });
    b.push({
        kind: 'links',
        links: [
            { text: `${GENERAL_INFO.email} →`, href: mailtoFull },
            { text: `${CONTACT_COPY.emailMe} →`, href: `mailto:${GENERAL_INFO.email}` },
            { text: `${CONTACT_COPY.downloadResume} →`, href: GENERAL_INFO.resumeUrl, external: true },
        ],
    });
    b.push({
        kind: 'links',
        links: [
            ...SOCIAL_LINKS.map((s) => ({ text: `${s.name} →`, href: s.url, external: true })),
            { text: `${CONTACT_COPY.resume} →`, href: GENERAL_INFO.resumeUrl, external: true },
        ],
    });
    return b;
}

export { mailtoFull };
