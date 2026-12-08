'use client';
import { ABOUT } from '@/lib/data';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import React from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const AboutMe = () => {
    const container = React.useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            const tl = gsap.timeline({
                scrollTrigger: {
                    id: 'about-me-in',
                    trigger: container.current,
                    start: 'top 70%',
                    end: 'bottom bottom',
                    scrub: 0.5,
                },
            });

            tl.from('.slide-up-and-fade', {
                y: 150,
                opacity: 0,
                stagger: 0.05,
            });
        },
        { scope: container },
    );

    useGSAP(
        () => {
            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;
            if (prefersReducedMotion) return;

            const tl = gsap.timeline({
                scrollTrigger: {
                    id: 'about-me-out',
                    trigger: container.current,
                    start: 'bottom 50%',
                    end: 'bottom 10%',
                    scrub: 0.5,
                },
            });

            tl.to('.slide-up-and-fade', {
                y: -150,
                opacity: 0,
                stagger: 0.02,
            });
        },
        { scope: container },
    );

    return (
        <section className="pb-section" id="about-me" aria-labelledby="about-heading">
            <div className="container" ref={container}>
                <h2
                    id="about-heading"
                    className="text-4xl md:text-6xl font-thin mb-16 slide-up-and-fade max-w-[900px]"
                >
                    I understand problems, engineer solutions, integrate the
                    right technologies, and deliver working software.
                </h2>

                <p className="pb-3 border-b text-muted-foreground slide-up-and-fade">
                    About
                </p>

                <div className="grid md:grid-cols-12 mt-9 gap-10">
                    <div className="md:col-span-5">
                        <p className="text-5xl slide-up-and-fade font-anton leading-none">
                            Hi, I&apos;m Muzafar.
                        </p>
                        <p className="mt-6 text-lg text-muted-foreground slide-up-and-fade max-w-[420px]">
                            {ABOUT.intro}
                        </p>
                    </div>
                    <div className="md:col-span-7 space-y-8">
                        {ABOUT.areas.map((area) => (
                            <div key={area.title} className="slide-up-and-fade">
                                <h3 className="text-2xl font-anton mb-2">
                                    {area.title}
                                </h3>
                                <p className="text-lg text-muted-foreground max-w-[520px]">
                                    {area.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutMe;
