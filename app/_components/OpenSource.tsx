'use client';
import SectionTitle from '@/components/SectionTitle';
import { OPEN_SOURCE } from '@/lib/data';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import { ExternalLink } from 'lucide-react';
import { useRef } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statusLabel: Record<(typeof OPEN_SOURCE)[number]['status'], string> = {
    merged: 'Merged',
    'under review': 'Under review',
    open: 'Open',
    fork: 'Personal fork / contribution in progress',
};

const OpenSource = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            gsap.from('.oss-card', {
                y: 40,
                opacity: 0,
                stagger: 0.15,
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top 75%',
                    toggleActions: 'play none none reverse',
                },
            });
        },
        { scope: containerRef },
    );

    return (
        <section
            className="py-section"
            id="open-source"
            aria-labelledby="open-source-heading"
        >
            <div className="container" ref={containerRef}>
                <SectionTitle title="Open Source" />
                <h2
                    id="open-source-heading"
                    className="text-4xl md:text-5xl font-anton leading-none mb-4 max-w-[720px]"
                >
                    Building Beyond My Own Projects
                </h2>
                <p className="mb-14 max-w-[560px] text-muted-foreground">
                    Contributions outside personal products — the kind of work
                    engineering managers can inspect directly on GitHub.
                </p>

                <div className="space-y-6">
                    {OPEN_SOURCE.map((item) => (
                        <article
                            key={item.repository}
                            className="oss-card border border-border p-6 md:p-8"
                        >
                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.16em] text-muted-foreground mb-2">
                                        Repository
                                    </p>
                                    <h3 className="text-3xl font-anton">
                                        {item.repository}
                                    </h3>
                                </div>
                                <span className="inline-flex w-fit border border-border px-3 py-1 text-xs uppercase tracking-wide text-muted-foreground">
                                    {statusLabel[item.status]}
                                </span>
                            </div>

                            <div className="mt-8 grid gap-8 md:grid-cols-2">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.16em] text-muted-foreground mb-2">
                                        Problem investigated
                                    </p>
                                    <p className="text-muted-foreground">
                                        {item.problem}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm uppercase tracking-[0.16em] text-muted-foreground mb-2">
                                        What I contributed
                                    </p>
                                    <p className="text-muted-foreground">
                                        {item.contribution}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-3 justify-between">
                                <div className="flex flex-wrap gap-2">
                                    {item.technologies.map((tech) => (
                                        <span
                                            key={tech}
                                            className="border border-border px-2.5 py-1 text-xs text-muted-foreground"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-4 text-sm">
                                    <a
                                        href={item.githubUrl}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="inline-flex items-center gap-2 hover:text-primary transition-colors"
                                    >
                                        View repository
                                        <ExternalLink size={14} />
                                    </a>
                                    {item.pullRequestUrl && (
                                        <a
                                            href={item.pullRequestUrl}
                                            target="_blank"
                                            rel="noreferrer noopener"
                                            className="inline-flex items-center gap-2 hover:text-primary transition-colors"
                                        >
                                            View pull request
                                            <ExternalLink size={14} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default OpenSource;
