import type { Metadata } from 'next';
import { Anton, Roboto_Flex } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Script from 'next/script';

import 'lenis/dist/lenis.css';
import './globals.css';
import ClientProviders from '@/components/ClientProviders';
import { GENERAL_INFO } from '@/lib/data';

const antonFont = Anton({
    weight: '400',
    style: 'normal',
    subsets: ['latin'],
    variable: '--font-anton',
    display: 'swap',
    fallback: ['Arial Black', 'Arial', 'sans-serif'],
});

const robotoFlex = Roboto_Flex({
    weight: ['100', '400', '500', '600', '700', '800'],
    style: 'normal',
    subsets: ['latin'],
    variable: '--font-roboto-flex',
    display: 'swap',
    fallback: ['Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
    adjustFontFallback: false,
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

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${antonFont.variable} ${robotoFlex.variable} antialiased`}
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
                <ClientProviders>{children}</ClientProviders>
            </body>
        </html>
    );
}
