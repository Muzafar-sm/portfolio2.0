import Link from 'next/link';

export default function NotFound() {
    return (
        <section className="container min-h-[70svh] flex flex-col items-center justify-center text-center py-20">
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4">
                404
            </p>
            <h1 className="text-5xl md:text-7xl font-serif font-light mb-6">
                Page not found
            </h1>
            <p className="text-muted-foreground max-w-md mb-10">
                The page you&apos;re looking for doesn&apos;t exist or was moved.
            </p>
            <Link
                href="/"
                className="h-[26px] px-3 inline-flex items-center rounded bg-pill text-xs hover:bg-pill-h transition-colors"
            >
                Back home
            </Link>
        </section>
    );
}
