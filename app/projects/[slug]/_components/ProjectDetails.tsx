'use client';
import parse from 'html-react-parser';
import Link from 'next/link';
import { IProject } from '@/types';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { useRef } from 'react';
import ArchitectureDiagram from './ArchitectureDiagram';

interface Props {
    project: IProject;
}

gsap.registerPlugin(useGSAP);

const CaseSection = ({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) => (
    <div className="fade-in-later">
        <p className="text-xs font-medium text-muted-foreground mb-3">{title}</p>
        <div className="font-serif text-lg text-muted-foreground">{children}</div>
    </div>
);

const BulletList = ({ items }: { items: string[] }) => (
    <ul className="space-y-2">
        {items.map((item) => (
            <li key={item} className="flex gap-3">
                <span
                    className="mt-2.5 size-1 shrink-0 rounded-full bg-accent"
                    aria-hidden
                />
                <span>{item}</span>
            </li>
        ))}
    </ul>
);

const ProjectDetails = ({ project }: Props) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            if (!containerRef.current) return;

            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;

            gsap.set('.fade-in-later', {
                autoAlpha: prefersReducedMotion ? 1 : 0,
                y: prefersReducedMotion ? 0 : 30,
            });

            if (prefersReducedMotion) return;

            const tl = gsap.timeline({
                delay: 0.5,
            });

            tl.to('.fade-in-later', {
                autoAlpha: 1,
                y: 0,
                stagger: 0.1,
            });
        },
        { scope: containerRef },
    );

    const statusLabel =
        project.status === 'ongoing'
            ? 'Ongoing'
            : project.status
              ? project.status.charAt(0).toUpperCase() + project.status.slice(1)
              : null;

    return (
        <section className="pt-5 pb-32">
            <div className="container" ref={containerRef}>
                <Link
                    href="/"
                    className="mb-16 inline-flex gap-2 items-center group h-12"
                >
                    <ArrowLeft className="group-hover:-translate-x-1 transition-transform duration-300 ease-house" />
                    Back
                </Link>

                <div
                    className="top-0 min-h-[calc(100svh-100px)] flex"
                    id="info"
                >
                    <div className="relative w-full">
                        <div className="flex items-start gap-6 mx-auto mb-6 max-w-[720px]">
                            <div>
                                {project.category && (
                                    <p className="fade-in-later mb-3 text-sm uppercase tracking-[0.16em] text-muted-foreground">
                                        {project.category}
                                    </p>
                                )}
                                <h1 className="fade-in-later opacity-0 text-4xl md:text-[60px] leading-none font-serif font-light overflow-hidden">
                                    <span className="inline-block">
                                        {project.title}
                                    </span>
                                </h1>
                            </div>

                            <div className="fade-in-later opacity-0 flex gap-2 pt-2">
                                {project.sourceCode && (
                                    <a
                                        href={project.sourceCode}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="hover:text-accent transition-colors"
                                        aria-label="GitHub repository"
                                    >
                                        <Github size={30} />
                                    </a>
                                )}
                                {project.liveUrl && (
                                    <a
                                        href={project.liveUrl}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="hover:text-accent transition-colors"
                                        aria-label="Live demo"
                                    >
                                        <ExternalLink size={30} />
                                    </a>
                                )}
                            </div>
                        </div>

                        {(statusLabel || project.statusNote) && (
                            <div className="fade-in-later max-w-[720px] mx-auto mb-10">
                                {statusLabel && (
                                    <span className="tag uppercase tracking-wide text-accent">
                                        Status: {statusLabel}
                                    </span>
                                )}
                                {project.statusNote && (
                                    <p className="mt-3 text-sm text-muted-foreground">
                                        {project.statusNote}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="max-w-[720px] space-y-10 pb-20 mx-auto">
                            <CaseSection title="Year">
                                <div className="text-foreground">
                                    {project.year}
                                </div>
                            </CaseSection>

                            {(project.overview || project.description) && (
                                <CaseSection title="Overview">
                                    <div className="prose-xl markdown-text text-foreground">
                                        {parse(
                                            project.overview ||
                                                project.description,
                                        )}
                                    </div>
                                </CaseSection>
                            )}

                            {project.problem && (
                                <CaseSection title="Problem">
                                    <p className="text-foreground">
                                        {project.problem}
                                    </p>
                                </CaseSection>
                            )}

                            {project.whyBuilt && (
                                <CaseSection title="Why it was built">
                                    <p className="text-foreground">
                                        {project.whyBuilt}
                                    </p>
                                </CaseSection>
                            )}

                            {project.role && (
                                <CaseSection title="My role">
                                    <div className="prose-xl markdown-text text-foreground">
                                        {parse(project.role)}
                                    </div>
                                </CaseSection>
                            )}

                            <CaseSection title="Technology stack">
                                <div className="flex flex-wrap gap-2">
                                    {project.techStack.map((tech) => (
                                        <span
                                            key={tech}
                                            className="tag"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </CaseSection>

                            {project.architecture &&
                                project.architecture.length > 0 && (
                                    <div className="fade-in-later">
                                        <ArchitectureDiagram
                                            steps={project.architecture}
                                        />
                                    </div>
                                )}

                            {project.highlights &&
                                project.highlights.length > 0 && (
                                    <CaseSection title="Engineering highlights">
                                        <BulletList items={project.highlights} />
                                    </CaseSection>
                                )}

                            {project.challenges &&
                                project.challenges.length > 0 && (
                                    <CaseSection title="Engineering challenges">
                                        <BulletList items={project.challenges} />
                                    </CaseSection>
                                )}

                            {project.decisions &&
                                project.decisions.length > 0 && (
                                    <CaseSection title="Technical decisions & trade-offs">
                                        <BulletList items={project.decisions} />
                                    </CaseSection>
                                )}

                            {project.implementation &&
                                project.implementation.length > 0 && (
                                    <CaseSection title="Implementation details">
                                        <BulletList
                                            items={project.implementation}
                                        />
                                    </CaseSection>
                                )}

                            {(project.liveUrl || project.sourceCode) && (
                                <CaseSection title="Links">
                                    <div className="flex flex-wrap gap-4 text-foreground">
                                        {project.liveUrl && (
                                            <a
                                                href={project.liveUrl}
                                                target="_blank"
                                                rel="noreferrer noopener"
                                                className="inline-flex items-center gap-2 hover:text-accent transition-colors"
                                            >
                                                Live demo
                                                <ExternalLink size={16} />
                                            </a>
                                        )}
                                        {project.sourceCode && (
                                            <a
                                                href={project.sourceCode}
                                                target="_blank"
                                                rel="noreferrer noopener"
                                                className="inline-flex items-center gap-2 hover:text-accent transition-colors"
                                            >
                                                GitHub repository
                                                <Github size={16} />
                                            </a>
                                        )}
                                    </div>
                                </CaseSection>
                            )}
                        </div>

                    </div>
                </div>

                <div
                    className="fade-in-later relative flex flex-col gap-2 max-w-[800px] mx-auto"
                    id="images"
                >
                    {project.video && (
                        <div className="fade-in-later mb-12 max-w-[800px] mx-auto rounded-xl overflow-hidden w-full">
                            <video
                                controls
                                preload="metadata"
                                className="w-full aspect-video object-contain rounded-md bg-pill"
                            >
                                <source src={project.video} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    )}

                    {project.images.map((image) => (
                        <a
                            key={image}
                            href={image}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="block rounded-md overflow-hidden bg-pill hover:opacity-80 transition-opacity"
                            aria-label={`Open ${project.title} screenshot`}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element -- native aspect, never cropped */}
                            <img
                                src={image}
                                alt={`${project.title} screenshot`}
                                className="w-full h-auto block"
                                loading="lazy"
                            />
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProjectDetails;
