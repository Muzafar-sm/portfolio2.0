'use client';
import SectionTitle from '@/components/SectionTitle';
import { MY_EXPERIENCE } from '@/lib/data';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import { useRef } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Experiences = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top 60%',
                    end: 'bottom 50%',
                    toggleActions: 'restart none none reverse',
                    scrub: 1,
                },
            });

            tl.from('.experience-item', {
                y: 50,
                opacity: 0,
                stagger: 0.3,
            });
        },
        { scope: containerRef },
    );

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'bottom 50%',
                    end: 'bottom 20%',
                    scrub: 1,
                },
            });

            tl.to(containerRef.current, {
                y: -150,
                opacity: 0,
            });
        },
        { scope: containerRef },
    );

    return (
        <section className="py-section" id="my-experience" aria-labelledby="experience-heading">
            <div className="container" ref={containerRef}>
                <SectionTitle title="Experience" />
                <h2 id="experience-heading" className="sr-only">
                    Professional experience
                </h2>

                <ol className="relative border-l border-border ml-3 md:ml-4 space-y-14">
                    {MY_EXPERIENCE.map((item) => (
                        <li
                            key={`${item.company}-${item.title}`}
                            className="experience-item relative pl-8 md:pl-12"
                        >
                            <span
                                className="absolute -left-[5px] top-2 size-2.5 rounded-full bg-primary"
                                aria-hidden
                            />
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                                <p className="text-sm uppercase tracking-[0.16em] text-muted-foreground">
                                    {item.company}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {item.duration}
                                </p>
                            </div>
                            <h3 className="text-3xl md:text-5xl font-anton leading-none mt-3.5 mb-4">
                                {item.title}
                            </h3>
                            <p className="text-base md:text-lg text-muted-foreground max-w-[720px]">
                                {item.description}
                            </p>
                            <ul className="mt-5 space-y-2 text-sm md:text-base text-muted-foreground max-w-[720px]">
                                {item.responsibilities.map((responsibility) => (
                                    <li
                                        key={responsibility}
                                        className="flex gap-3"
                                    >
                                        <span
                                            className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground/40"
                                            aria-hidden
                                        />
                                        <span>{responsibility}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {item.technologies.map((tech) => (
                                    <span
                                        key={tech}
                                        className="border border-border px-2.5 py-1 text-xs text-muted-foreground"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default Experiences;
