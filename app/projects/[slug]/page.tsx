import { notFound } from 'next/navigation';
import ProjectDetails from './_components/ProjectDetails';
import { GENERAL_INFO, PROJECTS } from '@/lib/data';
import { Metadata } from 'next';

export const generateStaticParams = async () => {
    return PROJECTS.map((project) => ({ slug: project.slug }));
};

export const generateMetadata = async ({
    params,
}: {
    params: Promise<{ slug: string }>;
}) => {
    const { slug } = await params;
    const project = PROJECTS.find((project) => project.slug === slug);

    if (!project) {
        return {
            title: 'Project not found',
        } as Metadata;
    }

    const description =
        project.overview ||
        project.description.replace(/<[^>]+>/g, ' ').slice(0, 160);

    return {
        title: `${project.title} — Engineering Case Study`,
        description,
        openGraph: {
            title: `${project.title} | ${GENERAL_INFO.name}`,
            description,
            type: 'article',
        },
    } as Metadata;
};

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
    const { slug } = await params;

    const project = PROJECTS.find((project) => project.slug === slug);

    if (!project) {
        return notFound();
    }

    return <ProjectDetails project={project} />;
};

export default Page;
