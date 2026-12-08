'use client';
import SectionTitle from '@/components/SectionTitle';
import { MY_STACK } from '@/lib/data';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import Image from 'next/image';
import React, { useRef } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Skills = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            const slideUpEl =
                containerRef.current?.querySelectorAll('.slide-up');

            if (!slideUpEl?.length) return;

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top 80%',
                    end: 'bottom 80%',
                    scrub: 0.5,
                },
            });

            tl.from('.slide-up', {
                opacity: 0,
                y: 40,
                ease: 'none',
                stagger: 0.4,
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
                    end: 'bottom 10%',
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
        <section id="my-stack" ref={containerRef} aria-labelledby="stack-heading">
            <div className="container">
                <SectionTitle title="Tech Stack" />
                <h2 id="stack-heading" className="sr-only">
                    Technology stack
                </h2>
                <p className="slide-up -mt-4 mb-16 max-w-[560px] text-muted-foreground">
                    Tools I use across product engineering. Familiarity varies
                    by project — this is a working toolkit, not a proficiency
                    scorecard.
                </p>

                <div className="space-y-16 md:space-y-20">
                    {Object.entries(MY_STACK).map(([key, value]) => (
                        <div className="grid sm:grid-cols-12" key={key}>
                            <div className="sm:col-span-4 mb-6 sm:mb-0">
                                <p className="slide-up text-3xl md:text-4xl font-anton leading-none text-muted-foreground uppercase">
                                    {key}
                                </p>
                            </div>

                            <div className="sm:col-span-8 flex gap-x-8 gap-y-7 flex-wrap">
                                {value.map((item) => (
                                    <div
                                        className="slide-up flex gap-3 items-center leading-none"
                                        key={item.name}
                                    >
                                        {item.icon ? (
                                            <Image
                                                src={item.icon}
                                                alt=""
                                                width={36}
                                                height={36}
                                                className="max-h-9 w-auto"
                                            />
                                        ) : (
                                            <span
                                                className="size-9 border border-border flex items-center justify-center text-[10px] uppercase tracking-wide text-muted-foreground"
                                                aria-hidden
                                            >
                                                {item.name.slice(0, 2)}
                                            </span>
                                        )}
                                        <span className="text-xl md:text-2xl">
                                            {item.name}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Skills;
