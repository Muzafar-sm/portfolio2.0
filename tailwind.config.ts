import type { Config } from 'tailwindcss';
import tailwindAnimate from 'tailwindcss-animate';

export default {
    content: [
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                background: { DEFAULT: 'var(--bg)', light: 'var(--pill)' },
                foreground: 'var(--ink)',
                muted: { foreground: 'var(--mute)' },
                pill: { DEFAULT: 'var(--pill)', h: 'var(--pill-h)' },
                border: 'var(--line)',
                accent: 'var(--accent)',
            },
            fontFamily: {
                sans: ['var(--font-sans)'],
                serif: ['var(--font-serif)'],
            },
            transitionTimingFunction: {
                house: 'cubic-bezier(.16,1,.3,1)',
            },
            container: {
                center: true,
                padding: '1rem',
                screens: { xl: '1148px', '2xl': '1148px' },
            },
        },
    },
    plugins: [tailwindAnimate],
} satisfies Config;
