'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import SilverParticles from '@/components/hero/SilverParticles';

const LiquidChrome = dynamic(() => import('@/components/hero/LiquidChrome'), {
    ssr: false,
    loading: () => <StaticChromeFallback />,
});

function StaticChromeFallback() {
    return (
        <div
            className="absolute inset-0"
            style={{
                background:
                    'radial-gradient(ellipse at 65% 45%, rgba(190,198,210,0.22) 0%, rgba(120,130,145,0.08) 28%, transparent 58%)',
            }}
            aria-hidden
        />
    );
}

const HeroVisual = () => {
    const [mode, setMode] = useState<'full' | 'lite' | 'static'>('static');

    useEffect(() => {
        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        const mobile = window.matchMedia('(max-width: 768px)').matches;

        if (reduceMotion) {
            setMode('static');
            return;
        }
        // Mobile: atmosphere + particles only (no WebGL sculpture)
        if (mobile) {
            setMode('lite');
            return;
        }
        setMode('full');
    }, []);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
            {/* Layer 1 — base studio light */}
            <div className="absolute inset-0 bg-[#090A0C]" />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 70% 55% at 78% 42%, rgba(170,180,195,0.10) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 18% 70%, rgba(100,110,130,0.05) 0%, transparent 60%)',
                }}
            />

            {/* Layer 2 — particles */}
            <SilverParticles
                className="absolute inset-0 z-[1]"
                interactive={mode === 'full'}
                density={mode === 'lite' ? 0.55 : 1}
            />

            {/* Layer 3 — metallic sculpture / fallback */}
            <div className="absolute inset-y-0 right-[-8%] z-[2] w-[68%] max-md:right-[-20%] max-md:w-[95%] max-md:opacity-45 md:w-[58%] lg:w-[55%]">
                {mode === 'full' ? (
                    <LiquidChrome className="h-full w-full" />
                ) : (
                    <StaticChromeFallback />
                )}
            </div>

            {/* Layer 4 — atmosphere */}
            <div className="film-grain z-[3]" />
            <div className="absolute inset-0 z-[4] bg-gradient-to-r from-[#090A0C] from-[8%] via-[#090A0C]/80 via-[38%] to-transparent to-[72%]" />
            <div className="absolute inset-0 z-[4] bg-gradient-to-t from-[#090A0C] via-transparent to-[#090A0C]/45" />
        </div>
    );
};

export default HeroVisual;
