'use client';
import ArrowAnimation from '@/components/ArrowAnimation';
import Button from '@/components/Button';
import { GENERAL_INFO, HERO } from '@/lib/data';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import React from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Banner = () => {
    const containerRef = React.useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'bottom 70%',
                    end: 'bottom 10%',
                    scrub: 1,
                },
            });

            tl.fromTo(
                '.slide-up-and-fade',
                { y: 0 },
                { y: -150, opacity: 0, stagger: 0.02 },
            );
        },
        { scope: containerRef },
    );

    return (
        <section className="relative overflow-hidden" id="banner" aria-label="Introduction">
            <ArrowAnimation />
            <div
                className="container h-[100svh] min-h-[560px] max-md:pb-10 flex justify-between items-center max-md:flex-col"
                ref={containerRef}
            >
                <div className="max-md:grow max-md:flex flex-col justify-center items-start max-w-[640px]">
                    <p className="slide-up-and-fade mb-4 text-sm uppercase tracking-[0.2em] text-muted-foreground">
                        {GENERAL_INFO.title}
                    </p>
                    <h1 className="banner-title slide-up-and-fade leading-[.95] text-5xl sm:text-6xl md:text-[72px] font-anton">
                        I build products,{' '}
                        <span className="text-primary">not just interfaces.</span>
                    </h1>
                    <p className="banner-description slide-up-and-fade mt-6 text-lg text-muted-foreground max-w-[540px]">
                        {HERO.description}
                    </p>

                    <ul className="slide-up-and-fade mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                        {HERO.labels.map((label) => (
                            <li
                                key={label}
                                className="border border-border px-3 py-1.5"
                            >
                                {label}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-9 flex flex-wrap gap-3">
                        <Button
                            as="link"
                            href="/#selected-projects"
                            variant="primary"
                            className="banner-button slide-up-and-fade"
                        >
                            View My Work
                        </Button>
                        <Button
                            as="link"
                            href="/#contact"
                            variant="secondary"
                            className="banner-button slide-up-and-fade"
                        >
                            Get In Touch
                        </Button>
                        <Button
                            as="link"
                            href={GENERAL_INFO.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="link"
                            className="banner-button slide-up-and-fade !px-4"
                        >
                            Download Resume
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Banner;
