import type { Metadata, Viewport } from 'next';
import { Geist, Newsreader } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Script from 'next/script';

import './globals.css';
import Dock from '@/components/Dock';
import { GENERAL_INFO } from '@/lib/data';

const geist = Geist({
    weight: 'variable',
    subsets: ['latin'],
    variable: '--font-geist',
    display: 'swap',
});

const newsreader = Newsreader({
    weight: ['300', '400', '500'],
    style: ['normal', 'italic'],
    subsets: ['latin'],
    variable: '--font-newsreader',
    display: 'swap',
});

const siteUrl = 'https://portfolio2-0-two-psi.vercel.app';

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: `${GENERAL_INFO.name} — Full-Stack & AI Product Engineer`,
        template: `%s | ${GENERAL_INFO.name}`,
    },
    description:
        'Portfolio of Mohammad Muzafar — Full-Stack & AI Product Engineer and Tech Lead building products across frontend, backend, and AI integrations.',
    keywords: [
        'Full-Stack Engineer',
        'AI Product Engineer',
        'Tech Lead',
        'React',
        'FastAPI',
        'Next.js',
        'Mohammad Muzafar',
    ],
    authors: [{ name: GENERAL_INFO.name }],
    creator: GENERAL_INFO.name,
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: siteUrl,
        siteName: `${GENERAL_INFO.name} Portfolio`,
        title: `${GENERAL_INFO.name} — Full-Stack & AI Product Engineer`,
        description:
            'Full-Stack & AI Product Engineer and Tech Lead. Building products across frontend, backend, and AI integrations.',
    },
    twitter: {
        card: 'summary_large_image',
        title: `${GENERAL_INFO.name} — Full-Stack & AI Product Engineer`,
        description:
            'Full-Stack & AI Product Engineer and Tech Lead. Building products across frontend, backend, and AI integrations.',
    },
    robots: {
        index: true,
        follow: true,
    },
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
};

// Runs before paint: WebGL views only mount when a context can be created; otherwise the semantic HTML copy shows.
const webglProbe = `try{var c=document.createElement('canvas');if(c.getContext('webgl2')||c.getContext('webgl'))document.documentElement.classList.add('webgl')}catch(e){}`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geist.variable} ${newsreader.variable}`}
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: webglProbe }} />
            </head>
            <body
                className="antialiased"
                suppressHydrationWarning
            >
                <GoogleAnalytics gaId="G-MHLY1LNGY5" />
                <Script id="hotjar" strategy="afterInteractive">
                    {`(function(h,o,t,j,a,r){
                h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
                h._hjSettings={hjid:6380611,hjsv:6};
                a=o.getElementsByTagName('head')[0];
                r=o.createElement('script');r.async=1;
                r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
                a.appendChild(r);
            })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`}
                </Script>
                <main>{children}</main>
                <Dock />
            </body>
        </html>
    );
}
