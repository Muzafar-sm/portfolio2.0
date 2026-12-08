export type Next_Page_Url = string;

export type Variant =
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'light'
    | 'dark'
    | 'link'
    | 'no-color';

export type ProjectStatus = 'ongoing' | 'completed' | 'archived' | 'maintenance';

export interface IProject {
    title: string;
    year: number;
    description: string;
    video?: string;
    role: string;
    techStack: string[];
    thumbnail: string;
    longThumbnail: string;
    images: string[];
    slug: string;
    liveUrl?: string;
    sourceCode?: string;
    category?: string;
    overview?: string;
    problem?: string;
    whyBuilt?: string;
    architecture?: string[];
    challenges?: string[];
    decisions?: string[];
    implementation?: string[];
    highlights?: string[];
    status?: ProjectStatus;
    statusNote?: string;
}

export interface IExperience {
    title: string;
    company: string;
    duration: string;
    description: string;
    responsibilities: string[];
    technologies: string[];
    type?: 'full-time' | 'contract' | 'freelance' | 'internship';
}

export interface IOpenSourceContribution {
    repository: string;
    problem: string;
    contribution: string;
    technologies: string[];
    status: 'merged' | 'under review' | 'open' | 'fork';
    githubUrl: string;
    pullRequestUrl?: string;
}

export interface IStackItem {
    name: string;
    icon?: string;
}

export interface IPhilosophyItem {
    title: string;
    description: string;
}
