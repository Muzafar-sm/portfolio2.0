// Semantic copy of every view's content. Visually hidden while WebGL runs (screen readers + SEO);
// shown as a plain dark page when WebGL or JS is unavailable. Content comes only from lib/data + lib/site-copy.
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
    PROJECTS_COPY,
    STACK_COPY,
    statusLabel,
} from '@/lib/site-copy';
import { mailtoFull } from '@/lib/view-content';
import Link from 'next/link';

const ext = { target: '_blank', rel: 'noreferrer noopener' } as const;
const label = 'text-xs uppercase tracking-[0.16em] text-muted-foreground';
const h2 = 'font-serif font-light text-4xl md:text-6xl leading-none mb-6';
const tag = 'inline-block bg-pill px-2 py-1 text-[11px] rounded';
const section = 'py-24 border-t border-border';

export default function SiteContent() {
    return (
        <div className="site-content container max-w-[960px] pb-32 font-sans">
            <section id="banner" aria-label={BANNER.ariaLabel} className="min-h-[80svh] flex flex-col justify-center py-24">
                <p className={`${label} mb-4`}>{GENERAL_INFO.title}</p>
                <h1 className="font-serif font-light text-5xl md:text-[75px] leading-[1.18]">{HERO.headline}</h1>
                <p className="mt-6 font-serif text-xl text-muted-foreground max-w-[560px]">{HERO.description}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                    {HERO.labels.map((l) => (
                        <li key={l} className={tag}>
                            {l}
                        </li>
                    ))}
                </ul>
                <p className="mt-8 flex flex-wrap gap-6 font-serif text-xl">
                    <Link className="text-link" href="/#selected-projects">{BANNER.viewWork}</Link>
                    <Link className="text-link" href="/#contact">{BANNER.getInTouch}</Link>
                    <a className="text-link" href={GENERAL_INFO.resumeUrl} {...ext}>{BANNER.downloadResume}</a>
                </p>
            </section>

            <section id="about-me" aria-labelledby="about-heading" className={section}>
                <h2 id="about-heading" className={h2}>{ABOUT_COPY.heading}</h2>
                <p className={label}>{ABOUT_COPY.label}</p>
                <div className="grid md:grid-cols-2 gap-10 mt-8">
                    <div>
                        <p className="font-serif text-4xl font-light">{ABOUT_COPY.greeting}</p>
                        <p className="mt-6 font-serif text-lg text-muted-foreground">{ABOUT.intro}</p>
                    </div>
                    <div className="space-y-8">
                        {ABOUT.areas.map((a) => (
                            <div key={a.title}>
                                <h3 className="text-sm font-medium mb-2">{a.title}</h3>
                                <p className="font-serif text-lg text-muted-foreground">{a.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="my-experience" aria-labelledby="experience-heading" className={section}>
                <p className={h2} aria-hidden>{EXPERIENCE_COPY.title}</p>
                <h2 id="experience-heading" className="sr-only">{EXPERIENCE_COPY.hiddenHeading}</h2>
                <ol className="space-y-14">
                    {MY_EXPERIENCE.map((e) => (
                        <li key={`${e.company}-${e.title}`}>
                            <p className={label}>
                                {e.company} <span className="ml-3 normal-case tracking-normal">{e.duration}</span>
                            </p>
                            <h3 className="font-serif font-light text-3xl mt-3 mb-3">{e.title}</h3>
                            <p className="font-serif text-lg text-muted-foreground">{e.description}</p>
                            <ul className="mt-4 space-y-1 font-serif text-muted-foreground list-disc pl-5">
                                {e.responsibilities.map((r) => (
                                    <li key={r}>{r}</li>
                                ))}
                            </ul>
                            <ul className="mt-4 flex flex-wrap gap-2">
                                {e.technologies.map((t) => (
                                    <li key={t} className={tag}>{t}</li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>
            </section>

            <section id="my-stack" aria-labelledby="stack-heading" className={section}>
                <p className={h2} aria-hidden>{STACK_COPY.title}</p>
                <h2 id="stack-heading" className="sr-only">{STACK_COPY.hiddenHeading}</h2>
                <p className="mb-12 font-serif text-lg text-muted-foreground max-w-[560px]">{STACK_COPY.intro}</p>
                <div className="space-y-10">
                    {Object.entries(MY_STACK).map(([group, items]) => (
                        <div key={group} className="grid sm:grid-cols-[220px_1fr] gap-4">
                            <h3 className="text-sm font-medium text-muted-foreground">{group}</h3>
                            <ul className="flex flex-wrap gap-x-6 gap-y-3">
                                {items.map((i) => (
                                    <li key={i.name} className="flex items-center gap-2 text-lg">
                                        {i.icon ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={i.icon} alt="" width={18} height={18} className="h-[18px] w-auto" loading="lazy" />
                                        ) : (
                                            <span aria-hidden className="size-[18px] border border-border text-[7px] grid place-items-center text-muted-foreground">
                                                {i.name.slice(0, 2)}
                                            </span>
                                        )}
                                        {i.name}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            <section id="selected-projects" aria-labelledby="projects-heading" className={section}>
                <p className={h2} aria-hidden>{PROJECTS_COPY.title}</p>
                <h2 id="projects-heading" className="sr-only">{PROJECTS_COPY.hiddenHeading}</h2>
                <p className="mb-12 font-serif text-lg text-muted-foreground max-w-[560px]">{PROJECTS_COPY.intro}</p>
                <ul className="grid sm:grid-cols-2 gap-x-2 gap-y-10">
                    {PROJECTS.map((p, i) => (
                        <li key={p.slug}>
                            <a href={`/projects/${p.slug}`} className="block group">
                                {p.video ? (
                                    <video src={p.video} poster={p.thumbnail} controls preload="none" muted loop playsInline className="w-full aspect-video object-contain bg-pill rounded" />
                                ) : (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={p.thumbnail} alt={`${p.title} preview`} className="w-full aspect-video object-contain bg-pill rounded" loading="lazy" />
                                )}
                                <p className="mt-3 text-xs text-muted-foreground">
                                    {indexLabel(i)}. {p.category}
                                </p>
                                <h3 className="text-sm font-medium mt-1 group-hover:opacity-60 transition-opacity">{p.title}</h3>
                                <p className="mt-1 text-xs text-muted-foreground">{p.techStack.slice(0, 4).join(' · ')}</p>
                                {p.status && <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{statusLabel(p.status)}</p>}
                            </a>
                        </li>
                    ))}
                </ul>
            </section>

            <section id="open-source" aria-labelledby="open-source-heading" className={section}>
                <p className={label}>{OPEN_SOURCE_COPY.title}</p>
                <h2 id="open-source-heading" className={`${h2} mt-4`}>{OPEN_SOURCE_COPY.heading}</h2>
                <p className="mb-12 font-serif text-lg text-muted-foreground max-w-[560px]">{OPEN_SOURCE_COPY.intro}</p>
                {OPEN_SOURCE.map((o) => (
                    <article key={o.repository} className="border border-border rounded-lg p-6 md:p-8">
                        <p className={label}>{OPEN_SOURCE_COPY.repository}</p>
                        <h3 className="font-serif text-3xl font-light mt-2">
                            {o.repository} <span className={`${tag} align-middle ml-2`}>{OPEN_SOURCE_COPY.statusLabel[o.status]}</span>
                        </h3>
                        <div className="mt-8 grid gap-8 md:grid-cols-2">
                            <div>
                                <p className={`${label} mb-2`}>{OPEN_SOURCE_COPY.problem}</p>
                                <p className="font-serif text-muted-foreground">{o.problem}</p>
                            </div>
                            <div>
                                <p className={`${label} mb-2`}>{OPEN_SOURCE_COPY.contribution}</p>
                                <p className="font-serif text-muted-foreground">{o.contribution}</p>
                            </div>
                        </div>
                        <ul className="mt-8 flex flex-wrap gap-2">
                            {o.technologies.map((t) => (
                                <li key={t} className={tag}>{t}</li>
                            ))}
                        </ul>
                        <p className="mt-6 flex gap-6 font-serif text-lg">
                            <a className="text-link" href={o.githubUrl} {...ext}>{OPEN_SOURCE_COPY.viewRepository}</a>
                            {o.pullRequestUrl && (
                                <a className="text-link" href={o.pullRequestUrl} {...ext}>{OPEN_SOURCE_COPY.viewPullRequest}</a>
                            )}
                        </p>
                    </article>
                ))}
            </section>

            <section id="engineering-philosophy" aria-labelledby="philosophy-heading" className={section}>
                <p className={label}>{PHILOSOPHY_COPY.title}</p>
                <h2 id="philosophy-heading" className={`${h2} mt-4`}>{PHILOSOPHY_COPY.heading}</h2>
                <p className="mb-12 font-serif text-lg text-muted-foreground">{PHILOSOPHY_COPY.intro}</p>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {PHILOSOPHY.map((p, i) => (
                        <article key={p.title} className="border-t border-border pt-5">
                            <p className="text-xs text-muted-foreground mb-3">{indexLabel(i)}</p>
                            <h3 className="font-serif text-2xl font-light mb-2">{p.title}</h3>
                            <p className="font-serif text-muted-foreground">{p.description}</p>
                        </article>
                    ))}
                </div>
            </section>

            <footer id="contact" className={`${section} text-center`}>
                <p className={`${label} mb-5`}>{CONTACT_COPY.label}</p>
                <h2 className="font-serif font-light text-3xl sm:text-5xl leading-tight">{CONTACT_COPY.heading}</h2>
                <a href={mailtoFull} className="text-link font-serif text-2xl inline-block mt-8 mb-8">
                    {GENERAL_INFO.email}
                </a>
                <p className="flex flex-wrap justify-center gap-6 font-serif text-lg mb-8">
                    <a className="text-link" href={`mailto:${GENERAL_INFO.email}`}>{CONTACT_COPY.emailMe}</a>
                    <a className="text-link" href={GENERAL_INFO.resumeUrl} {...ext}>{CONTACT_COPY.downloadResume}</a>
                </p>
                <ul className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
                    {SOCIAL_LINKS.map((l) => (
                        <li key={l.name}>
                            <a className="text-link" href={l.url} {...ext}>{l.name}</a>
                        </li>
                    ))}
                    <li>
                        <a className="text-link" href={GENERAL_INFO.resumeUrl} {...ext}>{CONTACT_COPY.resume}</a>
                    </li>
                </ul>
            </footer>
        </div>
    );
}
