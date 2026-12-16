// Strings that used to be hard-coded in the old section components, kept verbatim
// (docs/content-inventory.md cites the original file and line for each).

export const BANNER = {
    ariaLabel: 'Introduction',
    viewWork: 'View My Work',
    getInTouch: 'Get In Touch',
    downloadResume: 'Download Resume',
};

export const ABOUT_COPY = {
    heading:
        'I understand problems, engineer solutions, integrate the right technologies, and deliver working software.',
    label: 'About',
    greeting: "Hi, I'm Muzafar.",
};

export const EXPERIENCE_COPY = {
    title: 'Experience',
    hiddenHeading: 'Professional experience',
};

export const STACK_COPY = {
    title: 'Tech Stack',
    hiddenHeading: 'Technology stack',
    intro: 'Tools I use across product engineering. Familiarity varies by project — this is a working toolkit, not a proficiency scorecard.',
};

export const PROJECTS_COPY = {
    title: 'Selected Projects',
    hiddenHeading: 'Selected projects',
    intro: 'Engineering case studies focused on architecture, implementation decisions, and product outcomes — not just screenshots.',
};

export const OPEN_SOURCE_COPY = {
    title: 'Open Source',
    heading: 'Building Beyond My Own Projects',
    intro: 'Contributions outside personal products — the kind of work engineering managers can inspect directly on GitHub.',
    repository: 'Repository',
    problem: 'Problem investigated',
    contribution: 'What I contributed',
    viewRepository: 'View repository',
    viewPullRequest: 'View pull request',
    statusLabel: {
        merged: 'Merged',
        'under review': 'Under review',
        open: 'Open',
        fork: 'Personal fork / contribution in progress',
    } as Record<string, string>,
};

export const PHILOSOPHY_COPY = {
    title: 'Approach',
    heading: 'Engineering Philosophy',
    intro: 'A short view of how I approach building software.',
};

export const CONTACT_COPY = {
    label: 'Contact',
    heading: "Have a product or engineering challenge in mind? Let's talk.",
    emailMe: 'Email Me',
    downloadResume: 'Download Resume',
    resume: 'Resume',
};

// Project status label rule from ProjectDetails.tsx / Project.tsx.
export const statusLabel = (status?: string) =>
    status === 'ongoing'
        ? 'Ongoing'
        : status
          ? status.charAt(0).toUpperCase() + status.slice(1)
          : null;

export const indexLabel = (i: number) => `_${String(i + 1).padStart(2, '0')}`;

// Default heading from the old ArchitectureDiagram.tsx.
export const ARCHITECTURE_TITLE = 'Technical architecture';
