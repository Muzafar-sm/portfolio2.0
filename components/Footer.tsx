'use client';

import { GENERAL_INFO, SOCIAL_LINKS } from '@/lib/data';
import Button from '@/components/Button';

const Footer = () => {
    return (
        <footer className="text-center pb-10 pt-8 border-t border-border/60" id="contact">
            <div className="container max-w-[720px]">
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-5">
                    Contact
                </p>
                <h2 className="text-3xl sm:text-5xl font-anton leading-tight">
                    Have a product or engineering challenge in mind? Let&apos;s
                    talk.
                </h2>
                <a
                    href={`mailto:${GENERAL_INFO.email}?subject=${encodeURIComponent(GENERAL_INFO.emailSubject)}&body=${encodeURIComponent(GENERAL_INFO.emailBody)}`}
                    className="text-xl sm:text-2xl font-anton inline-block mt-8 mb-8 hover:underline"
                >
                    {GENERAL_INFO.email}
                </a>

                <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
                    <Button
                        as="link"
                        href={`mailto:${GENERAL_INFO.email}`}
                        variant="primary"
                    >
                        Email Me
                    </Button>
                    <Button
                        as="link"
                        href={GENERAL_INFO.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                    >
                        Download Resume
                    </Button>
                </div>

                <ul className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
                    {SOCIAL_LINKS.map((link) => (
                        <li key={link.name}>
                            <a
                                href={link.url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="hover:text-foreground hover:underline transition-colors"
                            >
                                {link.name}
                            </a>
                        </li>
                    ))}
                    <li>
                        <a
                            href={GENERAL_INFO.resumeUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="hover:text-foreground hover:underline transition-colors"
                        >
                            Resume
                        </a>
                    </li>
                </ul>
            </div>
        </footer>
    );
};

export default Footer;
