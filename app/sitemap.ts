import type { MetadataRoute } from 'next';
import { PROJECTS } from '@/lib/data';

const siteUrl = 'https://portfolio2-0-two-psi.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
    const projectEntries = PROJECTS.map((project) => ({
        url: `${siteUrl}/projects/${project.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.8,
    }));

    return [
        {
            url: siteUrl,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 1,
        },
        ...projectEntries,
    ];
}
