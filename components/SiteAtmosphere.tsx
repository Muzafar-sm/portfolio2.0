'use client';

import SilverParticles from '@/components/hero/SilverParticles';

/**
 * Subtle site-wide atmosphere that continues the hero language
 * without repeating the large metallic sculpture.
 */
const SiteAtmosphere = () => {
    return (
        <div
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
            aria-hidden
        >
            <div className="absolute inset-0 bg-[#090A0C]" />
            <div
                className="absolute inset-0 opacity-80"
                style={{
                    background:
                        'radial-gradient(ellipse 55% 40% at 90% 10%, rgba(180,190,205,0.05), transparent 50%), radial-gradient(ellipse 40% 35% at 0% 100%, rgba(110,120,140,0.04), transparent 55%)',
                }}
            />
            <SilverParticles
                className="absolute inset-0 opacity-40"
                interactive={false}
                density={0.35}
            />
            <div className="film-grain opacity-[0.035]" />
        </div>
    );
};

export default SiteAtmosphere;
