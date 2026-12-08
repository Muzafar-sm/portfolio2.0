'use client';
import SectionTitle from '@/components/SectionTitle';
import { PHILOSOPHY } from '@/lib/data';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import { useRef } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Philosophy = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            gsap.from('.philosophy-item', {
                y: 30,
                opacity: 0,
                stagger: 0.08,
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
            className="pb-section"
            id="engineering-philosophy"
            aria-labelledby="philosophy-heading"
        >
            <div className="container" ref={containerRef}>
                <SectionTitle title="Approach" />
                <h2
                    id="philosophy-heading"
                    className="text-4xl md:text-5xl font-anton leading-none mb-4 max-w-[640px]"
                >
                    Engineering Philosophy
                </h2>
                <p className="mb-14 max-w-[520px] text-muted-foreground">
                    A short view of how I approach building software.
                </p>

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {PHILOSOPHY.map((item, index) => (
                        <article
                            key={item.title}
                            className="philosophy-item border-t border-border pt-5"
                        >
                            <p className="text-xs text-muted-foreground mb-3">
                                _{String(index + 1).padStart(2, '0')}
                            </p>
                            <h3 className="text-2xl font-anton mb-3">
                                {item.title}
                            </h3>
                            <p className="text-muted-foreground">
                                {item.description}
                            </p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Philosophy;
