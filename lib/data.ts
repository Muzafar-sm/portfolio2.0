import {
    IExperience,
    IOpenSourceContribution,
    IPhilosophyItem,
    IProject,
    IStackItem,
} from '@/types';

export const GENERAL_INFO = {
    name: 'Mohammad Muzafar',
    shortName: 'Muzafar',
    title: 'Full-Stack & AI Product Engineer | Tech Lead',
    email: 'mohammadmuzafar342@gmail.com',
    emailSubject: "Let's talk about a product or engineering challenge",
    emailBody: 'Hi Muzafar, I am reaching out because...',
    resumeUrl: 'https://drive.google.com/file/d/12cb0HhSn7VFTagsSZV7zQq3-gAlvG_gt/view?usp=sharing',
    github: 'https://github.com/Muzafar-sm',
    linkedin: 'https://www.linkedin.com/in/mohammad-muzafar-707a61205/',
    oldPortfolio: 'https://muzafar-portfolio-eight.vercel.app/',
    otherProfile: 'https://muzafarsm.netlify.app/',
};

export const SOCIAL_LINKS = [
    { name: 'GitHub', url: GENERAL_INFO.github },
    { name: 'LinkedIn', url: GENERAL_INFO.linkedin },
    { name: 'Instagram', url: 'https://www.instagram.com/yeah_its_muzu/' },
];

export const NAV_LINKS = [
    { name: 'Home', url: '/' },
    { name: 'About', url: '/#about-me' },
    { name: 'Experience', url: '/#my-experience' },
    { name: 'Projects', url: '/#selected-projects' },
    { name: 'Open Source', url: '/#open-source' },
    { name: 'Contact', url: '/#contact' },
];

export const HERO = {
    headline: 'I build products, not just interfaces.',
    description:
        "I'm a Full-Stack & AI Product Engineer working across frontend, backend, and AI integrations. I enjoy taking ideas from early concepts to working software, solving engineering challenges and building products that serve real users.",
    labels: [
        'Full-Stack Engineering',
        'AI Product Development',
        'Technical Leadership',
    ],
};

export const ABOUT = {
    intro:
        "I'm Muzafar — a Full-Stack & AI Product Engineer and Tech Lead. I work end-to-end: understanding the problem, designing the system, building the interface and APIs, integrating AI where it creates real value, and shipping software people can use.",
    areas: [
        {
            title: 'Product Engineering',
            description:
                'Building complete software applications across frontend experiences, backend APIs, databases, authentication, integrations, and product workflows — from requirements to working implementations.',
        },
        {
            title: 'AI Engineering',
            description:
                'Integrating AI models, LLMs, document processing, inference APIs, and intelligent workflows into real software products. Focused on practical application, not research theater.',
        },
        {
            title: 'Technical Leadership',
            description:
                'Leading frontend engineering, coordinating development work, making implementation decisions, reviewing code, and owning technical delivery with the team.',
        },
    ],
};

export const MY_STACK: Record<string, IStackItem[]> = {
    Frontend: [
        { name: 'React', icon: '/logo/react.png' },
        { name: 'Next.js', icon: '/logo/next.png' },
        { name: 'TypeScript', icon: '/logo/ts.png' },
        { name: 'JavaScript', icon: '/logo/js.png' },
        { name: 'Tailwind CSS', icon: '/logo/tailwind.png' },
        { name: 'Redux', icon: '/logo/redux.png' },
        { name: 'Framer Motion', icon: '/logo/framer-motion.png' },
    ],
    Backend: [
        { name: 'Python' },
        { name: 'FastAPI', icon: '/logo/FastAPI.png' },
        { name: 'Node.js', icon: '/logo/node.png' },
        { name: 'Express.js', icon: '/logo/express.png' },
    ],
    'AI / ML': [
        { name: 'Hugging Face', icon: '/logo/huggingface.png' },
        { name: 'LLM Integrations' },
        { name: 'LangChain' },
        { name: 'PyTorch', icon: '/logo/PyTorch.png' },
        { name: 'TensorFlow', icon: '/logo/tensor.png' },
    ],
    Databases: [
        { name: 'PostgreSQL', icon: '/logo/postgreSQL.png' },
        { name: 'MySQL', icon: '/logo/mysql.svg' },
        { name: 'MongoDB', icon: '/logo/mongodb.svg' },
    ],
    'Infrastructure & DevOps': [
        { name: 'Docker', icon: '/logo/docker.svg' },
        { name: 'AWS', icon: '/logo/aws.png' },
        { name: 'Vercel' },
    ],
    'Engineering Tools': [
        { name: 'Git', icon: '/logo/git.png' },
        { name: 'GitHub', icon: '/logo/github.png' },
        { name: 'Postman', icon: '/logo/Postman.png' },
        { name: 'SQLAlchemy' },
        { name: 'Alembic' },
        { name: 'MLflow' },
    ],
};

export const MY_EXPERIENCE: IExperience[] = [
    {
        title: 'Tech Lead / Technical Team Lead',
        company: 'Stackly',
        duration: 'May 2026 – Present',
        type: 'full-time',
        description:
            'Currently working as a Technical Team Lead, leading frontend engineering while contributing to full-stack product development and technical implementation.',
        responsibilities: [
            'Leading frontend engineering and technical implementation',
            'Working with React and TypeScript on product features',
            'Contributing to backend services and API integrations',
            'Working with FastAPI and SQL-based systems',
            'Coordinating development and reviewing implementation decisions',
            'Contributing to authentication, role-based access, integrations, and application workflows',
            'Taking ownership of technical delivery',
        ],
        technologies: [
            'React',
            'TypeScript',
            'FastAPI',
            'SQL',
            'Authentication',
            'API Integrations',
        ],
    },
    {
        title: 'AI Associate',
        company: 'Spectrum Consultancy',
        duration: 'December 2025 – January 2026',
        type: 'contract',
        description:
            'Worked as an AI Associate on an NVIDIA-related engagement through Spectrum Consultancy, contributing to AI data operations.',
        responsibilities: [
            'Contributed to AI data operations for an NVIDIA-related project',
            'Supported data workflows and operational tasks around AI systems',
        ],
        technologies: ['AI Data Operations', 'Python'],
    },
    {
        title: 'Freelance AI / Full-Stack Engineer',
        company: 'Independent',
        duration: '2024 – 2025',
        type: 'freelance',
        description:
            'Worked independently with multiple AI startups on software development and AI integrations.',
        responsibilities: [
            'Built business websites and web applications',
            'Integrated AI models into existing software products',
            'Handled frontend and backend implementation',
            'Built product interfaces and software workflows',
        ],
        technologies: [
            'React',
            'Next.js',
            'Node.js',
            'Python',
            'FastAPI',
            'AI Integrations',
        ],
    },
    {
        title: 'Software Engineering Intern',
        company: 'Springworks',
        duration: 'July 2023 – April 2024',
        type: 'internship',
        description:
            'Worked with a blockchain and HR management platform and gained professional software development experience.',
        responsibilities: [
            'Contributed to software development on a blockchain and HR management platform',
            'Collaborated with the engineering team in a professional development environment',
        ],
        technologies: ['JavaScript', 'React', 'Web Development'],
    },
];

export const PROJECTS: IProject[] = [
    {
        title: 'CivicLens 2.0',
        slug: 'civiclens',
        category: 'AI Document Intelligence Platform',
        year: 2025,
        status: 'ongoing',
        statusNote:
            'Actively evolving. Some planned capabilities are still in progress.',
        video: '/projects/civic-video.mp4',
        liveUrl:
            'https://civiclens-kct2ujqhh-trons-projects-6218f3d8.vercel.app/',
        thumbnail: '/projects/long/civic-thumbnail.png',
        longThumbnail: '/projects/images/civic-thumbnail.png',
        images: [
            '/projects/images/civic-1.png',
            '/projects/images/civic-2.png',
            '/projects/images/civic-3.png',
            '/projects/images/civic-4.png',
            '/projects/images/civic-5.png',
            '/projects/images/civic-6.png',
        ],
        techStack: [
            'React',
            'Next.js',
            'FastAPI',
            'Python',
            'Hugging Face',
            'PostgreSQL',
            'SQLAlchemy',
            'Alembic',
            'MLflow',
        ],
        overview:
            'An AI-powered platform designed to process government documents and make complex information easier to understand through document ingestion, extraction, and intelligent analysis.',
        description: `
            CivicLens is an AI-powered document intelligence platform focused on government PDFs.
            It combines document ingestion, backend API architecture, database persistence, and AI-assisted analysis
            so complex public documents become easier to navigate and understand.<br/><br/>
            This project is actively evolving. The architecture continues to mature around maintainable backend layers,
            document lifecycle management, and practical AI integration.
        `,
        problem:
            'Government and policy documents are dense, long, and difficult for non-specialists to parse quickly. Manual review does not scale when users need summaries, structured insights, and searchable document understanding.',
        whyBuilt:
            'To build a practical product around document intelligence — not a demo notebook — with a real frontend, API layer, persistence model, and AI analysis workflow that can grow over time.',
        role: `
            Full-Stack & AI Product Engineer<br/>
            Owning product direction and engineering implementation across the stack:
            <ul>
              <li>Frontend application structure and document-facing UI</li>
              <li>FastAPI backend architecture and API design</li>
              <li>PostgreSQL modeling with SQLAlchemy and Alembic migrations</li>
              <li>Document ingestion, insight management, and AI analysis flows</li>
              <li>Separation of application layers for maintainability</li>
            </ul>
        `,
        architecture: [
            'Frontend (React / Next.js)',
            'FastAPI API Layer',
            'Document Processing',
            'AI Integration (Hugging Face)',
            'PostgreSQL + SQLAlchemy',
        ],
        highlights: [
            'PDF ingestion and processing',
            'Backend API architecture',
            'Database modeling and persistence',
            'SQLAlchemy models and Alembic migrations',
            'Document and insight management',
            'AI-powered document analysis',
            'Clear separation of application layers',
        ],
        challenges: [
            'Designing a backend that can grow beyond a single inference endpoint',
            'Modeling documents and insights so analysis results remain queryable',
            'Keeping AI integration practical while the product is still evolving',
            'Balancing hosted demos with local-first development when infrastructure is limited',
        ],
        decisions: [
            'Chose FastAPI for a focused Python API layer around document and AI workflows',
            'Introduced SQLAlchemy and Alembic early to keep schema changes intentional',
            'Separated frontend, API, processing, and persistence concerns instead of collapsing everything into one script',
            'Treated MLflow as supporting infrastructure for experiment tracking where useful, not as a product surface',
        ],
        implementation: [
            'Built document-facing React/Next.js interfaces for upload and review flows',
            'Implemented FastAPI endpoints for document and analysis workflows',
            'Persisted documents and related insights in PostgreSQL',
            'Wired AI analysis through Hugging Face integrations',
            'Used migrations to evolve the data model as features matured',
        ],
    },
    {
        title: 'Safeguard AI',
        slug: 'safeguard-ai-drone-surveillance',
        category: 'AI & Computer Vision',
        year: 2025,
        status: 'completed',
        liveUrl: 'https://drone-surveillance.vercel.app/',
        thumbnail: '/projects/long/drone.png',
        longThumbnail: '/projects/images/drone-1.png',
        images: [
            '/projects/images/drone-4.png',
            '/projects/images/drone-2.png',
            '/projects/images/drone-3.png',
            '/projects/images/drone-1.png',
        ],
        techStack: [
            'React',
            'TypeScript',
            'FastAPI',
            'Python',
            'Hugging Face',
            'Computer Vision',
        ],
        overview:
            'An AI-powered drone surveillance platform focused on visual analysis, object detection, monitoring, and interactive surveillance workflows.',
        description: `
            Safeguard AI is a browser-based surveillance dashboard that connects visual analysis workflows
            with an interactive monitoring interface. It integrates Hugging Face computer vision capabilities
            through a FastAPI backend and presents results in a React dashboard.
        `,
        problem:
            'Surveillance review often requires switching between raw media, detection tooling, and reporting views. Teams need a single interface that connects visual analysis with monitoring workflows.',
        whyBuilt:
            'To explore a full-stack AI product pattern: computer vision inference on the backend, clear API contracts, and a dashboard that turns model output into usable monitoring workflows.',
        role: `
            Full-Stack Developer<br/>
            End-to-end implementation of the AI-enabled surveillance dashboard:
            <ul>
              <li>Built FastAPI endpoints to interface with Hugging Face models</li>
              <li>Developed the React/TypeScript monitoring UI</li>
              <li>Connected frontend and backend for analysis workflows</li>
              <li>Deployed the application for demonstration and review</li>
            </ul>
        `,
        architecture: [
            'React Dashboard',
            'FastAPI Backend',
            'Hugging Face Inference',
            'Monitoring UI / Visualization',
        ],
        highlights: [
            'AI model integration for visual analysis',
            'Video and image analysis workflows',
            'Backend API development with FastAPI',
            'Interactive monitoring dashboard',
            'Data visualization for detection results',
            'Frontend/backend communication over REST APIs',
        ],
        challenges: [
            'Making inference results usable inside an interactive dashboard rather than as isolated API responses',
            'Keeping frontend state and backend analysis flows synchronized',
            'Balancing demo responsiveness with model latency',
        ],
        decisions: [
            'Used Hugging Face inference APIs instead of self-hosting heavy vision models for the product surface',
            'Kept FastAPI as a thin orchestration layer between the UI and model endpoints',
            'Focused the UI on monitoring and review rather than trying to recreate a full GIS platform',
        ],
        implementation: [
            'Implemented React dashboard views for monitoring and analysis',
            'Created FastAPI services for model requests and response handling',
            'Integrated object/event-oriented computer vision capabilities via Hugging Face',
            'Deployed the frontend application on Vercel',
        ],
    },
    {
        title: 'AgentBus',
        slug: 'agentbus',
        category: 'Open Source Engineering',
        year: 2025,
        status: 'ongoing',
        statusNote:
            'Open-source contribution. Confirm latest pull request status on GitHub before treating any item as merged.',
        sourceCode: 'https://github.com/StaysUp/agentbus-cockpit',
        thumbnail: '/projects/long/more.png',
        longThumbnail: '/projects/long/more.png',
        images: ['/projects/images/more-1.png', '/projects/images/more-2.png'],
        techStack: ['TypeScript', 'React', 'Debugging', 'Open Source'],
        overview:
            'An open-source engineering contribution to AgentBus Cockpit — a reference cockpit for agent turns, model calls, costs, and conversation inspection.',
        description: `
            AgentBus represents practical open-source engineering work: understanding an unfamiliar codebase,
            investigating implementation bugs, identifying edge cases, and collaborating through pull requests.
        `,
        problem:
            'Open-source tooling only improves when contributors can enter an unfamiliar codebase, reproduce issues carefully, and ship fixes that hold up under review.',
        whyBuilt:
            'To contribute beyond personal projects — practicing debugging, investigation, testing, and collaboration inside a real shared codebase.',
        role: `
            Open Source Contributor<br/>
            Focused on investigation and implementation quality:
            <ul>
              <li>Understanding an unfamiliar codebase</li>
              <li>Investigating implementation bugs</li>
              <li>Identifying edge cases</li>
              <li>Fixing issues with appropriate tests</li>
              <li>Collaborating through pull request review</li>
            </ul>
        `,
        architecture: [
            'AgentBus Cockpit UI',
            'Public AgentBus API',
            'Session / Turn Inspection',
        ],
        highlights: [
            'Codebase investigation in an unfamiliar project',
            'Bug isolation and edge-case analysis',
            'Implementation fixes with tests where appropriate',
            'Pull request collaboration',
        ],
        challenges: [
            'Orienting quickly inside someone else’s architecture and conventions',
            'Reproducing subtle bugs before changing behavior',
            'Keeping changes scoped enough for clean review',
        ],
        decisions: [
            'Prioritized understanding root cause before proposing a fix',
            'Kept contribution scope tight around the investigated issue',
            'Used the public repository and PR process as the collaboration surface',
        ],
        implementation: [
            'Investigated cockpit behavior around sessions, turns, and model call inspection',
            'Worked from a personal fork for contribution workflow',
            'Prepared changes intended for review against the upstream repository',
        ],
    },
    {
        title: 'LOOP',
        slug: 'loop',
        category: 'Independent Software & AI Agency',
        year: 2026,
        status: 'Ongoing',
        liveUrl: 'https://loop-kappa-puce.vercel.app/',
        thumbnail: '/projects/thumbnail/loop.png',
        longThumbnail: '/projects/images/loop-1.png',
        images: [
            '/projects/images/loop-1.png',
            '/projects/images/loop-2.png',
            '/projects/images/loop-3.png',
            '/projects/images/loop-4.png',
            '/projects/images/loop-5.png',
        ],
        techStack: [
            'Next.js',
            'React',
            'Cloudflare Workers',
            'Resend',
            'API Integration',
            'Vercel',
        ],
        overview:
            'LOOP is an independent digital product and software initiative focused on building websites, web applications, custom software, AI integrations, and automation solutions.',
        description: `
            LOOP is the public face of an independent software and AI initiative.
            The work includes the agency website itself, frontend engineering, contact API implementation,
            Cloudflare Workers, Resend email delivery, and deployment.
        `,
        problem:
            'Independent product and engineering work needs a credible public surface — a site that explains services clearly and can actually receive and route inbound contact.',
        whyBuilt:
            'To create a working agency presence with real frontend craft and a production contact path, not just a static brochure page.',
        role: `
            Founder / Builder<br/>
            Built and shipped the public site and contact infrastructure:
            <ul>
              <li>Designed and engineered the agency website</li>
              <li>Implemented frontend experiences</li>
              <li>Built the contact API path</li>
              <li>Integrated Cloudflare Workers and Resend</li>
              <li>Handled deployment and API wiring</li>
            </ul>
        `,
        architecture: [
            'Next.js Frontend',
            'Contact API',
            'Cloudflare Workers',
            'Resend Email Delivery',
        ],
        highlights: [
            'Agency website frontend engineering',
            'Contact API implementation',
            'Cloudflare Workers integration',
            'Resend email delivery',
            'API integration and deployment',
        ],
        challenges: [
            'Keeping the marketing site fast while supporting a reliable contact workflow',
            'Wiring serverless email delivery without overcomplicating the stack',
        ],
        decisions: [
            'Used Cloudflare Workers for a lightweight contact API edge',
            'Chose Resend for transactional email delivery',
            'Kept the public site focused on services and inbound conversation rather than a heavy CMS',
        ],
        implementation: [
            'Shipped the LOOP website at loop-kappa-puce.vercel.app',
            'Implemented contact submission handling through Workers + Resend',
            'Deployed and validated the end-to-end contact path',
        ],
    },
    {
        title: 'Legislate AI',
        slug: 'legislate-ai',
        category: 'AI Legal Technology',
        year: 2025,
        status: 'ongoing',
        statusNote:
            'Product and research surface continue to evolve. Only implemented capabilities are listed.',
        thumbnail: '/projects/thumbnail/legis.png',
        longThumbnail: '/projects/long/legis-1.png',
        images: [
            '/projects/images/legis-1.png',
            '/projects/images/legis-2.png',
            '/projects/images/legis-3.png',
            '/projects/images/legis-4.png',
            '/projects/images/legis-5.png',
        ],
        techStack: [
            'React',
            'FastAPI',
            'Python',
            'LangChain',
            'Hugging Face',
            'PostgreSQL',
        ],
        overview:
            'An AI-powered legal document platform designed to help users interact with complex legal and policy documents.',
        description: `
            Legislate AI helps users work with dense legal and policy material through document processing,
            contextual search, and AI-assisted question answering backed by a Python API and PostgreSQL persistence.
        `,
        problem:
            'Legal and policy documents are difficult to query conversationally. Users need more than keyword search — they need contextual retrieval and answers grounded in the source material.',
        whyBuilt:
            'To explore AI-assisted legal document interaction as a product surface: upload, process, search, and ask questions against complex source documents.',
        role: `
            Product Engineer<br/>
            Built the application across frontend, backend, and AI workflow integration:
            <ul>
              <li>React interfaces for document interaction</li>
              <li>FastAPI backend services</li>
              <li>Document processing and contextual search flows</li>
              <li>AI-powered question answering with LangChain / Hugging Face integrations</li>
              <li>PostgreSQL-backed persistence</li>
            </ul>
        `,
        architecture: [
            'React Frontend',
            'FastAPI Backend',
            'Document Processing',
            'LangChain / Hugging Face',
            'PostgreSQL',
        ],
        highlights: [
            'Document processing workflows',
            'OCR integration where implemented',
            'Contextual document search',
            'AI-powered question answering',
            'Backend integration with FastAPI and PostgreSQL',
        ],
        challenges: [
            'Keeping answers grounded in source documents instead of generic model output',
            'Handling long legal text within practical retrieval and response workflows',
            'Avoiding over-claiming experimental capabilities as production features',
        ],
        decisions: [
            'Used LangChain for chainable QA workflows rather than one-off prompt scripts',
            'Kept PostgreSQL as the system of record for documents and related application data',
            'Only surfaced OCR and retrieval features that were actually wired into the product path',
        ],
        implementation: [
            'Built React UI for document interaction and Q&A',
            'Implemented FastAPI endpoints for processing and retrieval workflows',
            'Integrated Hugging Face / LangChain pieces for contextual answering',
            'Persisted application data in PostgreSQL',
        ],
    },
];

export const OPEN_SOURCE: IOpenSourceContribution[] = [
    {
        repository: 'AgentBus Cockpit',
        problem:
            'Needed careful investigation inside an unfamiliar open-source cockpit codebase — sessions, turns, model calls, and edge-case behavior around inspection workflows.',
        contribution:
            'Contributed through practical debugging, code investigation, edge-case identification, implementation fixes, and pull request collaboration from a personal fork.',
        technologies: ['TypeScript', 'React', 'Open Source', 'Debugging'],
        status: 'under review',
        githubUrl: 'https://github.com/StaysUp/agentbus-cockpit',
        // Confirm and replace with the exact PR URL when available
        // pullRequestUrl: 'https://github.com/StaysUp/agentbus-cockpit/pull/XX',
    },
];

export const PHILOSOPHY: IPhilosophyItem[] = [
    {
        title: 'Understand first',
        description:
            'Understand the problem before writing code. Clear requirements beat clever guesses.',
    },
    {
        title: 'Prefer maintainability',
        description:
            'Prefer maintainable solutions over unnecessary complexity. Simple systems age better.',
    },
    {
        title: 'Think in products',
        description:
            'Think about the complete product, not only the assigned component.',
    },
    {
        title: 'Debug systematically',
        description:
            'Debug systematically and understand the underlying cause before patching symptoms.',
    },
    {
        title: 'Build for real use',
        description:
            'Build with real users and business requirements in mind, not just technical novelty.',
    },
    {
        title: 'Own delivery',
        description:
            'Take ownership from implementation to delivery — including the details that make software actually ship.',
    },
];
