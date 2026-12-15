// Content-freeze check (docs/redesign-plan.md §10). Run after `pnpm build`:
//   node scripts/check-content.mjs
// 1. Every string literal in lib/data.ts + lib/site-copy.ts must appear in the prerendered HTML
//    (visible text or attributes; <script> payloads don't count), unless listed in NOT_RENDERED.
// 2. None of the ui-spec placeholder strings may appear in the source tree or the build output.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (p) => readFileSync(join(root, p), 'utf8');

// Values that were already not rendered anywhere on the old site (see docs/content-inventory.md).
const NOT_RENDERED = [
    /^\s*CivicLens is an AI-powered/, // project.description: case study shows `overview` instead
    /^\s*Safeguard AI is a browser-based/,
    /^\s*AgentBus represents/,
    /^\s*LOOP is the public face/,
    /^\s*Legislate AI helps users/,
    /^\/projects\/images\/civic-thumbnail\.png$/, // longThumbnail (unused, file missing)
    /^\/projects\/long\/(more|legis-1)\.png$/, // longThumbnail (unused)
    /^\/projects\/images\/(drone-1|loop-1)\.png$/, // longThumbnail values; also checked via images[]
    /^https:\/\/muzafar-portfolio-eight\.vercel\.app\/$/, // GENERAL_INFO.oldPortfolio
    /^https:\/\/muzafarsm\.netlify\.app\/$/, // GENERAL_INFO.otherProfile
    /^(full-time|contract|freelance|internship|ongoing|completed|merged|under review|open|fork)$/, // enum values, rendered as labels
    /^(Merged|Open|Personal fork \/ contribution in progress)$/, // status labels for statuses no item has
    /^View pull request$/, // only shown when pullRequestUrl is set (it isn't)
    /^Let's talk about a product|^Hi Muzafar, I am reaching out/, // in the mailto href, URL-encoded (checked below)
];

const PLACEHOLDERS = ['Kai Renn', 'KR.ST', 'Northfold', 'krst.example', 'MotionSites'];

function literals(src) {
    const out = [];
    const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`([^`]*)`/g;
    for (const line of src.split('\n')) {
        if (/^\s*(import|\/\/|\*)/.test(line) || /from '/.test(line)) continue;
        let m;
        while ((m = re.exec(line))) out.push((m[1] ?? m[2] ?? m[3]).replace(/\\'/g, "'"));
    }
    // multi-line template literals
    for (const m of src.matchAll(/`([^`]*\n[^`]*)`/g)) out.push(m[1]);
    return out.filter((s) => s.length > 1 && !s.includes('${') && !/^[a-z-]+$/.test(s) && !/^\s*$/.test(s));
}

const decode = (s) =>
    s
        .replace(/&amp;/g, '&')
        .replace(/&#x27;|&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&nbsp;/g, ' ');
const norm = (s) => decode(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function htmlFiles(dir) {
    return readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
    });
}
const pages = htmlFiles(join(root, '.next/server/app'));
if (!pages.length) throw new Error('No prerendered HTML. Run `pnpm build` first.');
const html = pages.map((p) => readFileSync(p, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '')).join('\n');
const text = norm(html);
const attrs = decode(html);

let failures = 0;
const strings = [...new Set([...literals(read('lib/data.ts')), ...literals(read('lib/site-copy.ts'))])];
for (const s of strings) {
    if (NOT_RENDERED.some((r) => r.test(s))) continue;
    // HTML-bearing fields (project.role): every text fragment must be rendered.
    const parts = s.includes('<') ? s.split(/<[^>]+>/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean) : [norm(s)];
    for (const p of parts) {
        if (!text.includes(p) && !attrs.includes(p)) {
            failures++;
            console.log(`MISSING: ${JSON.stringify(p).slice(0, 120)}`);
        }
    }
}
const mailtoQuery = `subject=${encodeURIComponent("Let's talk about a product or engineering challenge")}&body=${encodeURIComponent('Hi Muzafar, I am reaching out because...')}`;
if (!attrs.includes(mailtoQuery)) {
    failures++;
    console.log('MISSING: mailto subject/body');
}

// Placeholder strings: source tree (excluding docs/, node_modules, .next, this script) and build output.
function srcFiles(dir) {
    return readdirSync(dir).flatMap((f) => {
        if (['node_modules', '.next', '.git', 'docs', 'public'].includes(f)) return [];
        const p = join(dir, f);
        return statSync(p).isDirectory() ? srcFiles(p) : /\.(tsx?|jsx?|mjs|css|json|md)$/.test(f) && !p.endsWith('check-content.mjs') ? [p] : [];
    });
}
const corpus = [...srcFiles(root).map((p) => [p, readFileSync(p, 'utf8')]), ...pages.map((p) => [p, readFileSync(p, 'utf8')])];
for (const ph of PLACEHOLDERS)
    for (const [p, c] of corpus)
        if (c.includes(ph)) {
            failures++;
            console.log(`PLACEHOLDER "${ph}" in ${p}`);
        }

console.log(`${strings.length} content strings checked across ${pages.length} pages; ${failures} problem(s).`);
process.exit(failures ? 1 : 0);
