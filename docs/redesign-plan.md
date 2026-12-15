# Redesign plan

Visual source: `docs/ui-spec.md` (design system only). Content source: `docs/content-inventory.md` (section numbers below, such as "inv §8", point there). No code is written until you approve this.

---

## 1. Stack today

| | |
|---|---|
| Framework | Next.js 15.2.8, App Router, React 19 RC, TypeScript |
| Package manager | pnpm (`pnpm-lock.yaml`) |
| Styling | Tailwind 3 with CSS variables (`app/globals.css`, `tailwind.config.ts`), fonts Anton and Roboto Flex via `next/font/google` |
| Content | Hard-coded TypeScript objects in `lib/data.ts`, plus a few literal strings in the section components (all listed in the inventory) |
| Animation / 3D | GSAP + `@gsap/react`, Lenis, `three@0.176` used only through `@react-three/fiber` / drei for decorative particles |
| Routing | `/` (one long page with hash anchors) and `/projects/[slug]` (statically generated case studies), plus 404, robots and sitemap |
| Deploy | Vercel (`portfolio2-0-two-psi.vercel.app`) |

## 2. Adapting the spec to this stack

- The project stays a Next.js app. Nothing becomes a single HTML file.
- Install `three@0.160.0`, `@types/three@0.160.0` and `gsap@3.12.5` (exact). Today's `three@0.176` exists only for r3f/drei particles, which this redesign removes, so the downgrade breaks nothing. I'll remove `@react-three/fiber`, `@react-three/drei`, `maath` and `lenis` (the new pages are `overflow: hidden` with their own scroll models).
- Fonts: load Geist (100–900) and Newsreader (300–500, normal + italic) with `next/font/google`. That self-hosts the same Google files the spec names, so there are no CDN requests. Anton and Roboto Flex go away.
- The three WebGL views are plain imperative TypeScript classes (`mount / show / hide / dispose`). The spec is frame-loop code, and wrapping it in React state would only add re-renders. A thin client component mounts them. Each view is a dynamic `import()` loaded on first visit, which gives code-splitting for free and matches the spec's "built lazily on first visit".
- `lib/data.ts` stays the single content source. A small adapter (`lib/view-content.ts`) turns it into gallery items, grid tiles and track blocks. No content string is duplicated anywhere.

## 3. Routes: every existing URL keeps working

The site already has routing (hash anchors plus `/projects/[slug]`), so I won't add the spec's `#gallery/#projects/#about` hashes. The existing anchors become the view routes:

| URL | New behaviour |
|---|---|
| `/` (no hash), `/#banner` | **Gallery** (Home) |
| `/#selected-projects` | **Projects** |
| `/#about-me` | **About**, track at its start (the headline) |
| `/#my-experience`, `/#my-stack`, `/#open-source`, `/#engineering-philosophy`, `/#contact` | **About**, track jumps to that section's first block |
| `/projects/[slug]` | Stays a real page with the same content and metadata, restyled in the new tokens (DOM, no WebGL), with the dock. Gallery overview and Projects lightbox link here. |
| 404 | Same text, restyled |
| robots, sitemap, metadata, GA, Hotjar, favicon, Google verification file | Unchanged |

View switching uses the spec's fades (.35s power2.in out, .5s power2.out in). Back and forward work through `hashchange`.

## 4. View mapping

| Current section (inv §) | Goes to |
|---|---|
| Projects (§10, §11): the 5 projects | **Gallery** (sphere) and **Projects** (grid + lightbox) |
| Project case-study detail (§11 long fields, §12) | `/projects/[slug]` page (restyled) |
| Hero / Banner (§6) | Headline → About centred headline slot. Eyebrow / title → Gallery intro side label and the line under the About headline. Description, labels and buttons → About track |
| About (§7), Experience (§8), Tech Stack (§9), Open Source (§13), Approach (§14), Contact footer (§15) | **About** track blocks, in today's page order |
| Navbar (§4), Sticky email (§5) | Dock + menu panel |
| Preloader mark "MUZAFAR" (§3) | Gallery intro wordmark |

### Wordmark
- Dock: **"Muzafar"** (`GENERAL_INFO.shortName`, `data:11`). Links to Home (Gallery).
- Gallery intro centre: **"MUZAFAR"**, the mark your Preloader already shows.
- No initials needed.

### Dock
- Tabs: **"Home" 1 · "Projects" 2 · "About" 3**. These are your NAV_LINKS names. The spec's "Gallery" label is replaced by your "Home".
- Menu panel (opens upward, spec styling): the spec's availability line is **dropped** (you have no equivalent). Then, in your Navbar's order and labels:
  - mute label "MENU", then six serif rows: Home, About, Experience, Projects, Open Source, Contact. Each has the target view's number right-aligned (01 / 02 / 03), as in the spec.
  - mute label "SOCIAL", then GitHub, LinkedIn, Instagram (external).
  - mute label "GET IN TOUCH", then the email (`mailto:`).
- The panel grows taller than the spec's (about 420px). Width and every other value follow the spec.

## 5. Media plan

| Project | Video? | Media used |
|---|---|---|
| CivicLens 2.0 | **Yes**: `/projects/civic-video.mp4`, 1920×1080, 16:9, **22 MB** | Video texture. Gallery: plays while facing the camera (spec rule). Projects: still frame, hover-to-play crossfade, lightbox plays it. |
| Safeguard AI | No | Static images only, no hover-to-play |
| AgentBus | No | Static images only |
| LOOP | No | Static images only |
| Legislate AI | No | Static images only |

- **Never cropped.** Every plane and tile uses the media's native aspect: the longer side fits the slot and the other follows. Gallery planes already work this way in the spec. In the 16:9 Projects tiles, non-16:9 images are *contained* (letterboxed on the skeleton grey #0c0c0d), not covered. The case-study page also switches its screenshots from `background-size: cover` (which crops today) to contained images.
- Image textures load through Next's built-in optimiser (`/_next/image?url=…&w=1080`). That gives WebP at a sensible size without adding files or a build step. The 1.9k-wide PNGs would otherwise be about 1 MB each.
- Video budget: a shared counter caps decoding videos at 10. With one video this never binds, but it stays correct if you add more.
- **Gallery planes (decision Q1):** 5 projects is a thin sphere (the spec uses 20). I recommend one plane per piece of real media: the CivicLens video + all 22 screenshots in your `images` arrays = **23 planes**, ordered round-robin across projects so the 10-plane intro circle shows every project. Each plane's caption and overview is its project. Nothing invented.

## 6. Per-view content slots

### Gallery
- Intro side labels: left "Mohammad Muzafar" (`name`), right "Full-Stack & AI Product Engineer | Tech Lead" (`title`).
- Hover caption: project title (Geist) + category (Newsreader).
- Overview panel: title, "Category, Year" (for example "AI Document Intelligence Platform, 2025"), the text (Q3), and **tags = the full techStack** in place of the spec's three tags.
  - New slot, same styling: the title links to `/projects/{slug}`.
  - New slot, same styling: "Live demo" / "GitHub repository" links where those URLs exist (your existing labels).

### Projects
- Headline: **"Selected Projects"** in the Geist slot. Your intro "Engineering case studies focused on architecture, implementation decisions, and product outcomes — not just screenshots." goes in a new second centred line in Newsreader 17px mute (max 560px, wraps). The serif half of the spec headline has no 1:1 match, so this is the slot made for it. The scramble entrance applies to both.
- 5 tiles in 3 columns (3 + 2).
- Chip: "01  AI Document Intelligence Platform" (index + category).
- Under each tile: title, then "Category, Year".
  - New third line (Geist 11px mute, .14em tracking): status "Ongoing" / "Completed" (shown on the home list today).
  - The home list also shows the first 4 techStack items. The full stack appears in the lightbox.
- Tile still (decision Q2).
- Lightbox:
  - media: video for CivicLens, otherwise the project image, contained
  - title + "Category, Year"
  - text (Q3)
  - new slots: "Status: Ongoing" + statusNote; techStack tags; links (title → case study, "Live demo", "GitHub repository")
  - Close button
- Footer (decision Q4).

### About: centred headline
- Headline (Newsreader 300 75px, centred): **"I build products, not just interfaces."**, word for word, wrapping onto two lines at the comma as the Banner does today.
- The spec's "™" glyph is dropped.
- Line under it (Geist 500 14px), where "Currently at Northfold® Studio" sits in the spec: "Full-Stack & AI Product Engineer | Tech Lead". The hover-dim effect is dropped because there's no linked substring.

### About: horizontal track
Blocks alternate top/bottom per the spec, starting top. Block types:
- **P** Paragraph (spec: grey heading + Newsreader 300 22px). Optionally a serif title line at 30px between the heading and the body (new, same language).
- **L** List (spec).
- **K** Links (spec). Optionally a pill-tag row (overview-tag styling) above the links (new).
- **S** Section: your section name in the spec's chapter-numeral type (Newsreader 300 72px), optionally followed by a 19px paragraph. This reuses the chapter look with no "Part One" or numeral.
- **Q** Statement: spec quote typography (italic 300 40px), **without quotation marks or attribution**, optionally followed by a 19px paragraph.
- **R** Role (new): grey heading "Company  Duration", serif title 30px, 19px description, tag row.

A block can omit its grey heading when your content has none. That way no headings are invented.

| # | Type | Content (inv §) |
|---|---|---|
| 1 | P | heading `title` / HERO description (§6) |
| 2 | K | tags: Full-Stack Engineering · AI Product Development · Technical Leadership; links: "View My Work →" (→ Projects), "Get In Touch →" (→ Contact block), "Download Resume →" (resume, new tab) |
| 3 | S | "About" ← `/#about-me` |
| 4 | Q | "I understand problems, engineer solutions, integrate the right technologies, and deliver working software." |
| 5 | P | title "Hi, I'm Muzafar." / ABOUT intro |
| 6–8 | P ×3 | Product Engineering · AI Engineering · Technical Leadership, each with its description |
| 9 | S | "Experience" ← `/#my-experience` |
| 10–17 | R + L ×4 | per role: R (company, duration, title, description, technologies), then L with no heading (responsibilities) |
| 18 | S | "Tech Stack" + "Tools I use across product engineering. …" ← `/#my-stack` |
| 19–24 | L ×6 | heading = group (Frontend, Backend, AI / ML, Databases, Infrastructure & DevOps, Engineering Tools). Items in Geist 400 18px (the spec's stats-row style), each with its logo drawn 18px to the left, or the two-letter box when it has no logo, as today |
| 25 | S | "Open Source" ← `/#open-source` |
| 26 | Q | "Building Beyond My Own Projects" + "Contributions outside personal products — …" |
| 27 | P | heading "Repository" / title "AgentBus Cockpit" + pill "Under review" |
| 28 | P | "Problem investigated" / text |
| 29 | P | "What I contributed" / text |
| 30 | K | tags TypeScript · React · Open Source · Debugging; "View repository →" |
| 31 | S | "Approach" ← `/#engineering-philosophy` |
| 32 | Q | "Engineering Philosophy" + "A short view of how I approach building software." |
| 33–38 | P ×6 | heading "_01"…"_06" / title / description |
| 39 | S | "Contact" ← `/#contact` |
| 40 | Q | "Have a product or engineering challenge in mind? Let's talk." |
| 41 | K | the email (mailto with your subject and body), "Email Me →", "Download Resume →" |
| 42 | K | GitHub →, LinkedIn →, Instagram →, Resume → |

Then the track loops back to the headline, as in the spec.

- All layout values (78px offsets, advance = max(.62w, 200)+90, wrap 320px, phones min(vw−56, 300), and so on) follow the spec.
- One added rule, because your text is longer than the spec's: if a block would extend past the viewport edge on its side of the centre line, its wrap width grows in 40px steps up to 480px.
- The magnetic keep-out runs per line over every block, exactly as specced.
- Left and right arrow keys also move the track. This is a small addition for keyboard users.

## 7. Generic UI labels kept from the spec (Q5: please approve)
These are interface affordances, not portfolio copy: **"Close"**, **"View"** (grid hover bubble), **"Overview"** (zoom cursor label), **"DRAG TO EXPLORE"**, **"SCROLL →"**, the 001–100 loading counter, and the "→" arrow after link text (in place of today's external-link icon). If you'd rather have none of them, the hints become icon-only and the buttons use `aria-label`.

## 8. Spec block types dropped (no matching content)
- Chapter "Part One · Craft" with roman numeral (its 72px type is reused for section names, with no numerals)
- Quote with "— Studio note" attribution (the typography is reused for your section statements, without quote marks)
- Stats / "Recognition" numbered rows
- Client list
- "Booking from January" non-link line
- Menu availability line
- "™" superscript
- Studio-name hover-dim
- Overview tags "Preview video / MotionSites / Live WebGL" (replaced by techStack)
- The spec's head title and description (yours are kept)

## 9. Accessibility, SEO, fallback, motion
- **One semantic DOM copy** (`components/site/SiteContent.tsx`, a server component) renders every inventory item with proper headings (h1 = the hero headline), real `<a>` links and the existing section ids. When WebGL is running it is visually hidden (`sr-only`) and the canvases are `aria-hidden`.
- **Fallback:** a tiny inline head script adds `html.webgl` only if a WebGL context can be created. Without it (no WebGL or no JS), the same DOM copy shows as a plain styled page in the dark tokens (Geist / Newsreader, --bg/--ink/--mute) and the canvases never mount. One DOM tree serves SEO, screen readers and the fallback.
- The dock, menu, overview and lightbox are real buttons and links, with focus rings, Esc to close, and focus returned on close.
- `prefers-reduced-motion`: exactly as in spec §8 (no intro, no auto-spin, no scramble, instant reveal, no float, CSS transitions off).

## 10. Files

**Add**
- `components/stage/Stage.tsx`: client mount, hash router, view switching
- `components/stage/Dock.tsx` + `components/stage/MenuPanel.tsx`
- `components/stage/gallery/GalleryView.ts` (+ shaders inline)
- `components/stage/projects/ProjectsView.ts`, `components/stage/projects/Lightbox.tsx`
- `components/stage/about/AboutView.ts`, `components/stage/about/bot.ts`, `components/stage/about/track.ts`
- `components/stage/shared/textCanvas.ts`, `components/stage/shared/videoBudget.ts`, `components/stage/shared/env.ts` (px conversions, breakpoints, reduced-motion)
- `components/site/SiteContent.tsx`: semantic copy / fallback
- `lib/view-content.ts`: data → slots adapter
- `scripts/check-content.mjs`: Step 3 check. It builds the site, reads the rendered HTML of `/` and every `/projects/*`, asserts every string in `lib/data.ts` is present, and asserts zero matches for the spec placeholder strings.

**Change**
- `app/layout.tsx`: fonts only (metadata, GA and Hotjar untouched); swap ClientProviders for the dock shell
- `app/page.tsx`: renders `SiteContent` + `Stage`
- `app/globals.css`, `tailwind.config.ts`: spec tokens and easing
- `app/projects/[slug]/_components/ProjectDetails.tsx`, `ArchitectureDiagram.tsx`: restyle only, same strings; contained screenshots
- `app/not-found.tsx`: restyle only
- `package.json` / `pnpm-lock.yaml`: deps as in §2

**Delete** (replaced or decorative only)
- `app/_components/{Banner,AboutMe,Experiences,Skills,ProjectList,Project,OpenSource,Philosophy,StickyEmail,ClickSpark}.tsx`: content moves to SiteContent and the views
- `components/{Navbar,Footer,Preloader,CustomCursor,ScrollProgressIndicator,ThreeParticles,ParticleBackground,SiteAtmosphere,ArrowAnimation,SectionTitle,Button,TransitionLink,ClientProviders}.tsx`
- `components/hero/*`, `components/icons/*`
- `app/template.tsx` (page-wipe transition; the spec's view fades replace it)
- `components/AudioPlayer.tsx`: depends on Q6

**Untouched:** `lib/data.ts`, `types/index.ts`, `public/**`, `app/robots.ts`, `app/sitemap.ts`, `app/projects/[slug]/page.tsx`, `app/favicon.ico`.

## 11. Decisions (answered 2026-12-15: all six as recommended)

| # | Question | My recommendation |
|---|---|---|
| Q1 | Gallery planes: 23 (video + every project screenshot), or just 5 (one per project)? | **23**. A 5-plane sphere looks empty, and the intro needs 10. |
| Q2 | Projects tile still: `thumbnail` (portrait, ~3:4, what your home list shows today; letterboxed in the 16:9 tile) or `images[0]` (landscape ~2:1, nearly fills 16:9)? | **`images[0]` for tiles, `thumbnail` in the lightbox**, so both still appear. |
| Q3 | Overview and lightbox text: `overview` (what the case-study page shows today) or `description` (longer, currently **never rendered**; the case-study page shows `overview` instead)? | **`overview`**, so the site shows only what it shows today. |
| Q4 | Projects footer: spec is "Name — Index 2019–2026". Your site has no date range. Use just "Mohammad Muzafar", or "Mohammad Muzafar — 2025–2026" (the span of your project years)? | **Name only**, so no derived copy. |
| Q5 | Approve the generic UI labels in §7? | Yes |
| Q6 | Background music (`AudioPlayer`, ▶/⏸): the spec says "No sound". Remove it, or keep it as a small pill button next to the dock in the same styling? | **Keep, restyled**. It's a feature of your site, and removing it isn't a visual change. |

**Answers:** Q1 23 planes · Q2 `images[0]` in tiles, `thumbnail` in lightbox · Q3 `overview` · Q4 name only · Q5 keep labels · Q6 keep music, restyled as a pill beside the dock.
