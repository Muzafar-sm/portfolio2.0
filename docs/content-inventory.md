# Content inventory — source of truth

Every user-visible string, link and media file on the current site, copied verbatim. Line numbers are as of commit `44d536d`. Anything that is not listed here must not appear on the redesigned site. The only exceptions are the generic UI labels listed in `redesign-plan.md` §7, which need your approval.

Shorthand: `data` = `lib/data.ts`.

---

## 0. Site-wide (head, metadata, analytics). Keep these unchanged.

`app/layout.tsx`
| Item | Value | Line |
|---|---|---|
| Site URL | `https://portfolio2-0-two-psi.vercel.app` | 30 |
| Default title | `${GENERAL_INFO.name} — Full-Stack & AI Product Engineer` → "Mohammad Muzafar — Full-Stack & AI Product Engineer" | 35 |
| Title template | `%s \| Mohammad Muzafar` | 36 |
| Meta description | "Portfolio of Mohammad Muzafar — Full-Stack & AI Product Engineer and Tech Lead building products across frontend, backend, and AI integrations." | 38–39 |
| Keywords | 'Full-Stack Engineer', 'AI Product Engineer', 'Tech Lead', 'React', 'FastAPI', 'Next.js', 'Mohammad Muzafar' | 40–48 |
| authors / creator | Mohammad Muzafar | 49–50 |
| OG type / locale / url / siteName | website / en_US / siteUrl / "Mohammad Muzafar Portfolio" | 51–55 |
| OG + Twitter title | "Mohammad Muzafar — Full-Stack & AI Product Engineer" | 56, 62 |
| OG + Twitter description | "Full-Stack & AI Product Engineer and Tech Lead. Building products across frontend, backend, and AI integrations." | 57–58, 63–64 |
| Twitter card | summary_large_image | 61 |
| robots | index: true, follow: true | 66–69 |
| Google Analytics | `gaId="G-MHLY1LNGY5"` | 83 |
| Hotjar | hjid 6380611, hjsv 6 (inline script) | 84–93 |
| Favicon | `app/favicon.ico` | — |
| Google site verification | `public/googleb73ec97d9cf6ea95.html` | — |

`app/robots.ts` (allow `/`, sitemap at `/sitemap.xml`) and `app/sitemap.ts` (`/` plus `/projects/{slug}` for each project) stay as they are.

## 1. Routes and anchors that must keep working

| URL | Today | Source |
|---|---|---|
| `/` | Home: all sections stacked | `app/page.tsx` |
| `/#banner` | Hero | `Banner.tsx:41` |
| `/#about-me` | About | `AboutMe.tsx:66`, `data:31` |
| `/#my-experience` | Experience | `Experiences.tsx:65`, `data:32` |
| `/#my-stack` | Tech Stack | `Skills.tsx:71` |
| `/#selected-projects` | Selected Projects | `ProjectList.tsx:111`, `data:33`, `Banner.tsx:73` |
| `/#open-source` | Open Source | `OpenSource.tsx:46`, `data:34` |
| `/#engineering-philosophy` | Approach | `Philosophy.tsx:38` |
| `/#contact` | Contact footer | `Footer.tsx:8`, `data:35`, `Banner.tsx:81` |
| `/projects/[slug]` | Case-study page (5 slugs) | `app/projects/[slug]/page.tsx` |
| any other path | 404 page | `app/not-found.tsx` |
| `/robots.txt`, `/sitemap.xml` | generated | `app/robots.ts`, `app/sitemap.ts` |

## 2. Identity, contact and links (`data` 9–36)

| Key | Value | Line |
|---|---|---|
| name | Mohammad Muzafar | 10 |
| shortName | Muzafar | 11 |
| title | Full-Stack & AI Product Engineer \| Tech Lead | 12 |
| email | mohammadmuzafar342@gmail.com | 13 |
| emailSubject | Let's talk about a product or engineering challenge | 14 |
| emailBody | Hi Muzafar, I am reaching out because... | 15 |
| resumeUrl | https://drive.google.com/file/d/12cb0HhSn7VFTagsSZV7zQq3-gAlvG_gt/view?usp=sharing | 16 |
| github | https://github.com/Muzafar-sm | 17 |
| linkedin | https://www.linkedin.com/in/mohammad-muzafar-707a61205/ | 18 |
| oldPortfolio | https://muzafar-portfolio-eight.vercel.app/ (in data, **not rendered anywhere today**) | 19 |
| otherProfile | https://muzafarsm.netlify.app/ (in data, **not rendered anywhere today**) | 20 |

SOCIAL_LINKS (`data` 23–27): GitHub → github · LinkedIn → linkedin · Instagram → https://www.instagram.com/yeah_its_muzu/

NAV_LINKS (`data` 29–36): Home `/` · About `/#about-me` · Experience `/#my-experience` · Projects `/#selected-projects` · Open Source `/#open-source` · Contact `/#contact`

## 3. Preloader mark (`components/Preloader.tsx` 56–64)
Letters "M U Z A F A R" (renders as **MUZAFAR**). This is the only short mark on the site, so it is the wordmark source.

## 4. Navbar menu (`components/Navbar.tsx`)
| Item | Value | Line |
|---|---|---|
| Toggle aria-label | "Close menu" / "Open menu" | 31 |
| nav aria-label | "Primary" | 67 |
| Group label | SOCIAL | 87 |
| Social rows | SOCIAL_LINKS names (GitHub, LinkedIn, Instagram) | 90–99 |
| Group label | MENU | 106 |
| Menu rows | NAV_LINKS names (Home, About, Experience, Projects, Open Source, Contact) | 109–130 |
| Group label | GET IN TOUCH | 139 |
| Email link | mohammadmuzafar342@gmail.com → `mailto:` | 140–142 |

## 5. Sticky email (`app/_components/StickyEmail.tsx` 7–12)
Vertical link "mohammadmuzafar342@gmail.com" → `mailto:mohammadmuzafar342@gmail.com` (desktop ≥1280px only).

## 6. Hero / Banner (`app/_components/Banner.tsx`, `data` 38–47)
| Item | Value | Line |
|---|---|---|
| section aria-label | Introduction | Banner 41 |
| Eyebrow | GENERAL_INFO.title → "Full-Stack & AI Product Engineer \| Tech Lead" | Banner 49 |
| H1 | "I build products, not just interfaces." (rendered as "I build products," + accent span "not just interfaces.") | Banner 52–53; also `HERO.headline` data 39 |
| Description | "I'm a Full-Stack & AI Product Engineer working across frontend, backend, and AI integrations. I enjoy taking ideas from early concepts to working software, solving engineering challenges and building products that serve real users." | data 40–41 |
| Labels | "Full-Stack Engineering" · "AI Product Development" · "Technical Leadership" | data 42–46 |
| Button | "View My Work" → `/#selected-projects` | Banner 71–78 |
| Button | "Get In Touch" → `/#contact` | Banner 79–86 |
| Button | "Download Resume" → resumeUrl (new tab) | Banner 87–96 |

## 7. About (`app/_components/AboutMe.tsx`, `data` 49–69)
| Item | Value | Line |
|---|---|---|
| H2 | "I understand problems, engineer solutions, integrate the right technologies, and deliver working software." | AboutMe 72–73 |
| Label | About | AboutMe 77 |
| Greeting | "Hi, I'm Muzafar." | AboutMe 83 |
| Intro | "I'm Muzafar — a Full-Stack & AI Product Engineer and Tech Lead. I work end-to-end: understanding the problem, designing the system, building the interface and APIs, integrating AI where it creates real value, and shipping software people can use." | data 50–51 |
| Area 1 title / text | "Product Engineering" / "Building complete software applications across frontend experiences, backend APIs, databases, authentication, integrations, and product workflows — from requirements to working implementations." | data 54–56 |
| Area 2 title / text | "AI Engineering" / "Integrating AI models, LLMs, document processing, inference APIs, and intelligent workflows into real software products. Focused on practical application, not research theater." | data 59–61 |
| Area 3 title / text | "Technical Leadership" / "Leading frontend engineering, coordinating development work, making implementation decisions, reviewing code, and owning technical delivery with the team." | data 64–66 |

## 8. Experience (`app/_components/Experiences.tsx`, `data` 114–188)
Section title "Experience" (Experiences 67). Hidden h2 "Professional experience" (69).

**8.1** (data 115–139). Title: "Tech Lead / Technical Team Lead". Company: "Stackly". Duration: "May 2026 – Present". Type: full-time (not rendered).
Description: "Currently working as a Technical Team Lead, leading frontend engineering while contributing to full-stack product development and technical implementation."
Responsibilities:
- Leading frontend engineering and technical implementation
- Working with React and TypeScript on product features
- Contributing to backend services and API integrations
- Working with FastAPI and SQL-based systems
- Coordinating development and reviewing implementation decisions
- Contributing to authentication, role-based access, integrations, and application workflows
- Taking ownership of technical delivery

Technologies: React · TypeScript · FastAPI · SQL · Authentication · API Integrations

**8.2** (data 140–152). Title: "AI Associate". Company: "Spectrum Consultancy". Duration: "December 2025 – January 2026". Type: contract.
Description: "Worked as an AI Associate on an NVIDIA-related engagement through Spectrum Consultancy, contributing to AI data operations."
Responsibilities:
- Contributed to AI data operations for an NVIDIA-related project
- Supported data workflows and operational tasks around AI systems

Technologies: AI Data Operations · Python

**8.3** (data 153–174). Title: "Freelance AI / Full-Stack Engineer". Company: "Independent". Duration: "2024 – 2025". Type: freelance.
Description: "Worked independently with multiple AI startups on software development and AI integrations."
Responsibilities:
- Built business websites and web applications
- Integrated AI models into existing software products
- Handled frontend and backend implementation
- Built product interfaces and software workflows

Technologies: React · Next.js · Node.js · Python · FastAPI · AI Integrations

**8.4** (data 175–187). Title: "Software Engineering Intern". Company: "Springworks". Duration: "July 2023 – April 2024". Type: internship.
Description: "Worked with a blockchain and HR management platform and gained professional software development experience."
Responsibilities:
- Contributed to software development on a blockchain and HR management platform
- Collaborated with the engineering team in a professional development environment

Technologies: JavaScript · React · Web Development

## 9. Tech Stack (`app/_components/Skills.tsx`, `data` 71–112)
Section title "Tech Stack" (Skills 73). Hidden h2 "Technology stack" (75).
Intro: "Tools I use across product engineering. Familiarity varies by project — this is a working toolkit, not a proficiency scorecard." (Skills 78–80)
Items without an icon show a box with the first two letters of the name (Skills 107–112).

| Group (data line) | Items (icon file) |
|---|---|
| Frontend (72–80) | React (/logo/react.png) · Next.js (/logo/next.png) · TypeScript (/logo/ts.png) · JavaScript (/logo/js.png) · Tailwind CSS (/logo/tailwind.png) · Redux (/logo/redux.png) · Framer Motion (/logo/framer-motion.png) |
| Backend (81–86) | Python (no icon) · FastAPI (/logo/FastAPI.png) · Node.js (/logo/node.png) · Express.js (/logo/express.png) |
| AI / ML (87–93) | Hugging Face (/logo/huggingface.png) · LLM Integrations (no icon) · LangChain (no icon) · PyTorch (/logo/PyTorch.png) · TensorFlow (/logo/tensor.png) |
| Databases (94–98) | PostgreSQL (/logo/postgreSQL.png) · MySQL (/logo/mysql.svg) · MongoDB (/logo/mongodb.svg) |
| Infrastructure & DevOps (99–103) | Docker (/logo/docker.svg) · AWS (/logo/aws.png) · Vercel (no icon) |
| Engineering Tools (104–111) | Git (/logo/git.png) · GitHub (/logo/github.png) · Postman (/logo/Postman.png) · SQLAlchemy (no icon) · Alembic (no icon) · MLflow (no icon) |

## 10. Selected Projects, home list (`app/_components/ProjectList.tsx`, `Project.tsx`)
Section title "Selected Projects" (ProjectList 115). Hidden h2 "Selected projects" (117).
Intro: "Engineering case studies focused on architecture, implementation decisions, and product outcomes — not just screenshots." (ProjectList 120–122)
Each row (Project.tsx) shows: the video (if any) or the thumbnail with alt "{title} preview" (101–122), index "_01." (126), category (131), title (135), first 4 techStack items (160–172), and status "Ongoing" or the raw status (176–178). The row links to `/projects/{slug}` (95).

## 11. Projects (`data` 190–570)
Status label rule (ProjectDetails 127–132): 'ongoing' → "Ongoing", otherwise capitalised ("Completed"). Shown as "Status: {label}" (ProjectDetails 195).

### 11.1 CivicLens 2.0 (data 191–282)
- slug `civiclens` · category "AI Document Intelligence Platform" · year 2025 · status ongoing
- statusNote: "Actively evolving. Some planned capabilities are still in progress."
- video: `/projects/civic-video.mp4` (1920×1080, 16:9, 22 MB)
- liveUrl: https://civiclens-kct2ujqhh-trons-projects-6218f3d8.vercel.app/
- thumbnail: `/projects/long/civic-thumbnail.png` (844×847)
- longThumbnail: `/projects/images/civic-thumbnail.png` (**file does not exist**; field is unused by any component)
- images: civic-1 … civic-6 `.png` in `/projects/images/` (~1890×960 each)
- techStack: React, Next.js, FastAPI, Python, Hugging Face, PostgreSQL, SQLAlchemy, Alembic, MLflow
- overview: "An AI-powered platform designed to process government documents and make complex information easier to understand through document ingestion, extraction, and intelligent analysis."
- description (HTML): "CivicLens is an AI-powered document intelligence platform focused on government PDFs. It combines document ingestion, backend API architecture, database persistence, and AI-assisted analysis so complex public documents become easier to navigate and understand.`<br/><br/>`This project is actively evolving. The architecture continues to mature around maintainable backend layers, document lifecycle management, and practical AI integration."
- problem: "Government and policy documents are dense, long, and difficult for non-specialists to parse quickly. Manual review does not scale when users need summaries, structured insights, and searchable document understanding."
- whyBuilt: "To build a practical product around document intelligence — not a demo notebook — with a real frontend, API layer, persistence model, and AI analysis workflow that can grow over time."
- role (HTML): "Full-Stack & AI Product Engineer`<br/>`Owning product direction and engineering implementation across the stack:" + list: Frontend application structure and document-facing UI / FastAPI backend architecture and API design / PostgreSQL modeling with SQLAlchemy and Alembic migrations / Document ingestion, insight management, and AI analysis flows / Separation of application layers for maintainability
- architecture: Frontend (React / Next.js) → FastAPI API Layer → Document Processing → AI Integration (Hugging Face) → PostgreSQL + SQLAlchemy
- highlights: PDF ingestion and processing / Backend API architecture / Database modeling and persistence / SQLAlchemy models and Alembic migrations / Document and insight management / AI-powered document analysis / Clear separation of application layers
- challenges: Designing a backend that can grow beyond a single inference endpoint / Modeling documents and insights so analysis results remain queryable / Keeping AI integration practical while the product is still evolving / Balancing hosted demos with local-first development when infrastructure is limited
- decisions: Chose FastAPI for a focused Python API layer around document and AI workflows / Introduced SQLAlchemy and Alembic early to keep schema changes intentional / Separated frontend, API, processing, and persistence concerns instead of collapsing everything into one script / Treated MLflow as supporting infrastructure for experiment tracking where useful, not as a product surface
- implementation: Built document-facing React/Next.js interfaces for upload and review flows / Implemented FastAPI endpoints for document and analysis workflows / Persisted documents and related insights in PostgreSQL / Wired AI analysis through Hugging Face integrations / Used migrations to evolve the data model as features matured

### 11.2 Safeguard AI (data 283–357)
- slug `safeguard-ai-drone-surveillance` · category "AI & Computer Vision" · year 2025 · status completed
- liveUrl: https://drone-surveillance.vercel.app/
- thumbnail: `/projects/long/drone.png` (766×862)
- images: drone-4, drone-2, drone-3, drone-1 `.png` (~1850×930)
- techStack: React, TypeScript, FastAPI, Python, Hugging Face, Computer Vision
- overview: "An AI-powered drone surveillance platform focused on visual analysis, object detection, monitoring, and interactive surveillance workflows."
- description: "Safeguard AI is a browser-based surveillance dashboard that connects visual analysis workflows with an interactive monitoring interface. It integrates Hugging Face computer vision capabilities through a FastAPI backend and presents results in a React dashboard."
- problem: "Surveillance review often requires switching between raw media, detection tooling, and reporting views. Teams need a single interface that connects visual analysis with monitoring workflows."
- whyBuilt: "To explore a full-stack AI product pattern: computer vision inference on the backend, clear API contracts, and a dashboard that turns model output into usable monitoring workflows."
- role (HTML): "Full-Stack Developer`<br/>`End-to-end implementation of the AI-enabled surveillance dashboard:" + list: Built FastAPI endpoints to interface with Hugging Face models / Developed the React/TypeScript monitoring UI / Connected frontend and backend for analysis workflows / Deployed the application for demonstration and review
- architecture: React Dashboard → FastAPI Backend → Hugging Face Inference → Monitoring UI / Visualization
- highlights: AI model integration for visual analysis / Video and image analysis workflows / Backend API development with FastAPI / Interactive monitoring dashboard / Data visualization for detection results / Frontend/backend communication over REST APIs
- challenges: Making inference results usable inside an interactive dashboard rather than as isolated API responses / Keeping frontend state and backend analysis flows synchronized / Balancing demo responsiveness with model latency
- decisions: Used Hugging Face inference APIs instead of self-hosting heavy vision models for the product surface / Kept FastAPI as a thin orchestration layer between the UI and model endpoints / Focused the UI on monitoring and review rather than trying to recreate a full GIS platform
- implementation: Implemented React dashboard views for monitoring and analysis / Created FastAPI services for model requests and response handling / Integrated object/event-oriented computer vision capabilities via Hugging Face / Deployed the frontend application on Vercel

### 11.3 AgentBus (data 358–418)
- slug `agentbus` · category "Open Source Engineering" · year 2025 · status ongoing
- statusNote: "Open-source contribution. Confirm latest pull request status on GitHub before treating any item as merged."
- sourceCode: https://github.com/StaysUp/agentbus-cockpit
- thumbnail: `/projects/long/more.png` (1892×970)
- images: more-1, more-2 `.png` (~1890×968)
- techStack: TypeScript, React, Debugging, Open Source
- overview: "An open-source engineering contribution to AgentBus Cockpit — a reference cockpit for agent turns, model calls, costs, and conversation inspection."
- description: "AgentBus represents practical open-source engineering work: understanding an unfamiliar codebase, investigating implementation bugs, identifying edge cases, and collaborating through pull requests."
- problem: "Open-source tooling only improves when contributors can enter an unfamiliar codebase, reproduce issues carefully, and ship fixes that hold up under review."
- whyBuilt: "To contribute beyond personal projects — practicing debugging, investigation, testing, and collaboration inside a real shared codebase."
- role (HTML): "Open Source Contributor`<br/>`Focused on investigation and implementation quality:" + list: Understanding an unfamiliar codebase / Investigating implementation bugs / Identifying edge cases / Fixing issues with appropriate tests / Collaborating through pull request review
- architecture: AgentBus Cockpit UI → Public AgentBus API → Session / Turn Inspection
- highlights: Codebase investigation in an unfamiliar project / Bug isolation and edge-case analysis / Implementation fixes with tests where appropriate / Pull request collaboration
- challenges: Orienting quickly inside someone else’s architecture and conventions / Reproducing subtle bugs before changing behavior / Keeping changes scoped enough for clean review
- decisions: Prioritized understanding root cause before proposing a fix / Kept contribution scope tight around the investigated issue / Used the public repository and PR process as the collaboration surface
- implementation: Investigated cockpit behavior around sessions, turns, and model call inspection / Worked from a personal fork for contribution workflow / Prepared changes intended for review against the upstream repository

### 11.4 LOOP (data 419–492)
- slug `loop` · category "Independent Software & AI Agency" · year 2026 · status ongoing
- liveUrl: https://loop-kappa-puce.vercel.app/
- thumbnail: `/projects/thumbnail/loop.png` (900×1200)
- images: loop-1 … loop-5 `.png` (1440×900)
- techStack: Next.js, React, Cloudflare Workers, Resend, API Integration, Vercel
- overview: "LOOP is an independent digital product and software initiative focused on building websites, web applications, custom software, AI integrations, and automation solutions."
- description: "LOOP is the public face of an independent software and AI initiative. The work includes the agency website itself, frontend engineering, contact API implementation, Cloudflare Workers, Resend email delivery, and deployment."
- problem: "Independent product and engineering work needs a credible public surface — a site that explains services clearly and can actually receive and route inbound contact."
- whyBuilt: "To create a working agency presence with real frontend craft and a production contact path, not just a static brochure page."
- role (HTML): "Founder / Builder`<br/>`Built and shipped the public site and contact infrastructure:" + list: Designed and engineered the agency website / Implemented frontend experiences / Built the contact API path / Integrated Cloudflare Workers and Resend / Handled deployment and API wiring
- architecture: Next.js Frontend → Contact API → Cloudflare Workers → Resend Email Delivery
- highlights: Agency website frontend engineering / Contact API implementation / Cloudflare Workers integration / Resend email delivery / API integration and deployment
- challenges: Keeping the marketing site fast while supporting a reliable contact workflow / Wiring serverless email delivery without overcomplicating the stack
- decisions: Used Cloudflare Workers for a lightweight contact API edge / Chose Resend for transactional email delivery / Kept the public site focused on services and inbound conversation rather than a heavy CMS
- implementation: Shipped the LOOP website at loop-kappa-puce.vercel.app / Implemented contact submission handling through Workers + Resend / Deployed and validated the end-to-end contact path

### 11.5 Legislate AI (data 493–569)
- slug `legislate-ai` · category "AI Legal Technology" · year 2025 · status ongoing
- statusNote: "Product and research surface continue to evolve. Only implemented capabilities are listed."
- no liveUrl, no sourceCode
- thumbnail: `/projects/thumbnail/legis.png` (638×851)
- images: legis-1 … legis-5 `.png` (~1900×955)
- techStack: React, FastAPI, Python, LangChain, Hugging Face, PostgreSQL
- overview: "An AI-powered legal document platform designed to help users interact with complex legal and policy documents."
- description: "Legislate AI helps users work with dense legal and policy material through document processing, contextual search, and AI-assisted question answering backed by a Python API and PostgreSQL persistence."
- problem: "Legal and policy documents are difficult to query conversationally. Users need more than keyword search — they need contextual retrieval and answers grounded in the source material."
- whyBuilt: "To explore AI-assisted legal document interaction as a product surface: upload, process, search, and ask questions against complex source documents."
- role (HTML): "Product Engineer`<br/>`Built the application across frontend, backend, and AI workflow integration:" + list: React interfaces for document interaction / FastAPI backend services / Document processing and contextual search flows / AI-powered question answering with LangChain / Hugging Face integrations / PostgreSQL-backed persistence
- architecture: React Frontend → FastAPI Backend → Document Processing → LangChain / Hugging Face → PostgreSQL
- highlights: Document processing workflows / OCR integration where implemented / Contextual document search / AI-powered question answering / Backend integration with FastAPI and PostgreSQL
- challenges: Keeping answers grounded in source documents instead of generic model output / Handling long legal text within practical retrieval and response workflows / Avoiding over-claiming experimental capabilities as production features
- decisions: Used LangChain for chainable QA workflows rather than one-off prompt scripts / Kept PostgreSQL as the system of record for documents and related application data / Only surfaced OCR and retrieval features that were actually wired into the product path
- implementation: Built React UI for document interaction and Q&A / Implemented FastAPI endpoints for processing and retrieval workflows / Integrated Hugging Face / LangChain pieces for contextual answering / Persisted application data in PostgreSQL

## 12. Case-study page chrome (`app/projects/[slug]/_components/ProjectDetails.tsx`, `ArchitectureDiagram.tsx`, `page.tsx`)
| Item | Value | Line |
|---|---|---|
| Back link | "Back" → `/` | PD 137–144 |
| Icon link aria-labels | "GitHub repository", "Live demo" | PD 172, 183 |
| Status chip | "Status: {label}" + statusNote | PD 195–201 |
| Section headings | "Year", "Overview" (overview, or description if there is none), "Problem", "Why it was built", "My role", "Technology stack", "Engineering highlights", "Engineering challenges", "Technical decisions & trade-offs", "Implementation details", "Links" | PD 207–301 |
| Diagram heading | "Technical architecture" | AD 8 |
| Text links | "Live demo", "GitHub repository" | PD 310, 321 |
| Video fallback | "Your browser does not support the video tag." | PD 346 |
| Screenshot aria-labels | "{title} screenshot", "Open {title} screenshot" | PD 362, 369 |
| Page metadata | title "{title} — Engineering Case Study"; description = overview (or the description stripped to 160 chars); OG title "{title} \| Mohammad Muzafar"; type article; not-found title "Project not found" | page.tsx 18–36 |

## 13. Open Source (`app/_components/OpenSource.tsx`, `data` 572–585)
| Item | Value | Line |
|---|---|---|
| Section title | Open Source | OS 50 |
| H2 | Building Beyond My Own Projects | OS 55 |
| Intro | "Contributions outside personal products — the kind of work engineering managers can inspect directly on GitHub." | OS 58–59 |
| Card label | Repository | OS 71 |
| Repository | AgentBus Cockpit | data 574 |
| Status chip | "Under review" (label map: merged→Merged, under review→Under review, open→Open, fork→Personal fork / contribution in progress) | OS 12–17, data 580 |
| Label + text | "Problem investigated" / "Needed careful investigation inside an unfamiliar open-source cockpit codebase — sessions, turns, model calls, and edge-case behavior around inspection workflows." | OS 85, data 575–576 |
| Label + text | "What I contributed" / "Contributed through practical debugging, code investigation, edge-case identification, implementation fixes, and pull request collaboration from a personal fork." | OS 93, data 577–578 |
| Tags | TypeScript · React · Open Source · Debugging | data 579 |
| Link | "View repository" → https://github.com/StaysUp/agentbus-cockpit | OS 113–121 |
| Link (only if pullRequestUrl is set; currently commented out) | "View pull request" | OS 122–131 |

## 14. Approach / Engineering Philosophy (`app/_components/Philosophy.tsx`, `data` 587–618)
Section title "Approach" (Ph 42). H2 "Engineering Philosophy" (47). Intro "A short view of how I approach building software." (50). Items are numbered "_01" … "_06" (60).
| # | Title | Description | data |
|---|---|---|---|
| 01 | Understand first | Understand the problem before writing code. Clear requirements beat clever guesses. | 589–591 |
| 02 | Prefer maintainability | Prefer maintainable solutions over unnecessary complexity. Simple systems age better. | 594–596 |
| 03 | Think in products | Think about the complete product, not only the assigned component. | 599–601 |
| 04 | Debug systematically | Debug systematically and understand the underlying cause before patching symptoms. | 604–606 |
| 05 | Build for real use | Build with real users and business requirements in mind, not just technical novelty. | 609–611 |
| 06 | Own delivery | Take ownership from implementation to delivery — including the details that make software actually ship. | 614–616 |

## 15. Contact footer (`components/Footer.tsx`)
| Item | Value | Line |
|---|---|---|
| Label | Contact | 11 |
| H2 | "Have a product or engineering challenge in mind? Let's talk." | 14–15 |
| Email link | "mohammadmuzafar342@gmail.com" → `mailto:` with subject = emailSubject and body = emailBody | 17–22 |
| Button | "Email Me" → `mailto:mohammadmuzafar342@gmail.com` | 25–31 |
| Button | "Download Resume" → resumeUrl | 32–40 |
| Links | GitHub · LinkedIn · Instagram (SOCIAL_LINKS) · "Resume" → resumeUrl | 44–65 |

## 16. 404 (`app/not-found.tsx`)
"404" (7) · "Page not found" (10) · "The page you're looking for doesn't exist or was moved." (13) · "Back home" → `/` (15–20)

## 17. Other media and non-text features
- Background music: `public/music/background.mp3`, played by `components/AudioPlayer.tsx` (▶ / ⏸ button at the bottom right; starts on first click). `public/music/background-music-1.mp3` is unused.
- `public/projects/video/civiclens-demo.mp4`: same size and dimensions as `civic-video.mp4`, **unused**.
- `public/backgrounds/cyber-sphere.mp4`: **unused**.
- Unused project images in `public/projects/` (condo, consulting-finance, epikcart, expense, job, mti-electronics, nomad, property-pro, resume-roaster, devLinks, mock-*, demo): leftovers from older projects and not referenced by `data`. They are not content on the live site.
- Decorative-only: SectionFlower spinning icon, ArrowAnimation, ClickSpark, CustomCursor, ThreeParticles, ScrollProgressIndicator, Preloader bars, page-transition wipe (`app/template.tsx`).

## 18. Possible typos or oddities (left untouched)
- No spelling typos found.
- `data:203` CivicLens `longThumbnail` points to `/projects/images/civic-thumbnail.png`, which does not exist. Harmless today because the field is never rendered.
- `data:365` the AgentBus statusNote reads like an internal reminder to yourself ("Confirm latest pull request status on GitHub before treating any item as merged."). It is rendered on the case-study page today, so it stays.
- `data:582–583`: an `OPEN_SOURCE` code comment says the PR URL is still to be filled in. It is not rendered.
