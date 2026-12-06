// Collects every English string that the Marathi/Hindi pages translate through
// src/lib/i18n.jsx, and writes src/i18n/strings-en.json (sorted list).
// Run after editing page text or data files; then translate the strings that
// are missing from src/i18n/mr.json and hi.json (scripts print how many).
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = new Set();
const keep = (s) =>
  typeof s === 'string' &&
  /[A-Za-z]{2}/.test(s) &&
  !/^[a-z0-9-]+$/.test(s) &&
  !/^(\/|https?:|mailto:|tel:|#)/.test(s) &&
  !/^[\w.+-]+@[\w.-]+$/.test(s) &&
  !/^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !/^[a-z0-9 :/[\]&_.#>%()=-]+$/.test(s); // Tailwind class lists and selectors
const add = (s) => { if (keep(s)) out.add(s); };

// 1. Data modules (walked at runtime)
const SKIP = new Set(['slug', 'image', 'images', 'url', 'href', 'to', 'path', 'mapUrl', 'map_url', 'address', 'sources', 'citations', 'relatedArticles', 'institution', 'university', 'body_', 'id', 'year', 'degree', 'specialty', 'group_', 'updated', 'reviewed', 'icon', 'email', 'phone_display', 'phone_raw', 'phone_secondary_display', 'phone_secondary_raw', 'camp_form_endpoint', 'name_']);
function walk(v, skipKeys = SKIP) {
  if (typeof v === 'string') return add(v);
  if (Array.isArray(v)) return v.forEach((x) => walk(x, skipKeys));
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!skipKeys.has(k)) walk(x, skipKeys);
}
const imp = (p) => import(resolve(root, p));
const proc = await imp('src/data/procedures.js');
walk(proc.PROCEDURES);
const spec = await imp('src/data/specialty-content.js');
walk(spec.SPECIALTY_CONTENT);
const cred = await imp('src/data/credentials.js');
walk({ CURRENT_ROLES: { title: cred.CURRENT_ROLES.title }, FELLOWSHIPS: cred.FELLOWSHIPS.map((f) => ({ name: f.name, focus: f.focus })), TRAINING: cred.TRAINING.map((t) => ({ role: t.role, period: t.period })), RESEARCH_HIGHLIGHTS: cred.RESEARCH_HIGHLIGHTS, Q: cred.QUALIFICATIONS.map((q) => ({})) });
add(cred.FOOTER_CREDENTIAL_LINE); add(cred.MEDICAL_COUNCIL_REG);
// site.js imports settings.json, so read its SPECIALTIES block without importing it
const siteSrc = readFileSync(resolve(root, 'src/data/site.js'), 'utf-8');
const specBlock = siteSrc.slice(siteSrc.indexOf('export const SPECIALTIES'));
for (const m of specBlock.matchAll(/(?:name|short):\s*'((?:[^'\\]|\\.)*)'|^\s*'((?:[^'\\]|\\.)*)',?$/gm)) add((m[1] ?? m[2]).replace(/\\'/g, "'"));
const settings = JSON.parse(readFileSync(resolve(root, 'src/content/settings.json'), 'utf-8'));
for (const c of settings.clinics) { add(c.short_location); add(c.short_location.replace(', Thane West', '')); add(c.landmark); c.hours.forEach((h) => { add(h.days); add(h.time); }); }
for (const f of readdirSync(resolve(root, 'src/content/articles')).filter((f) => f.endsWith('.json'))) add(JSON.parse(readFileSync(resolve(root, 'src/content/articles', f), 'utf-8')).category);
['and', '14 November 2026', 'Morning', 'Afternoon', 'Evening', 'zero', 'one', 'two', 'three', 'four', 'five', 'six'].forEach(add);

// 2. Component and page sources
const files = ['src/components', 'src/pages'].flatMap((d) => readdirSync(resolve(root, d)).filter((f) => f.endsWith('.jsx')).map((f) => `${d}/${f}`));
const lit = String.raw`'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"`;
for (const f of files) {
  const src = readFileSync(resolve(root, f), 'utf-8');
  const un = (m) => (m[1] ?? m[2] ?? '').replace(/\\'/g, "'").replace(/\\"/g, '"');
  // t('...') / tr('...') / t(cond ? 'a' : 'b')
  for (const m of src.matchAll(new RegExp(String.raw`\b(?:t|tr|translate)\(\s*(?:${lit})`, 'g'))) add(un(m));
  for (const m of src.matchAll(new RegExp(String.raw`\b(?:t|tr)\([^'"()]*\?\s*(?:${lit})\s*:\s*(?:${lit})`, 'g'))) { add(m[1] ?? m[2]); add(m[3] ?? m[4]); }
  // <Seo title="..." description="..."> and object properties used as UI text
  for (const m of src.matchAll(new RegExp(String.raw`\b(?:title|description|label|note|name|intro|q|a|text|days|time)\s*[:=]\s*(?:\{\s*)?(?:${lit})`, 'g'))) add(un({ 1: m[1], 2: m[2] }));
  // Stand-alone sentences in arrays (e.g. the "what to bring" list)
  for (const m of src.matchAll(new RegExp(String.raw`^\s*(?:${lit}),?\s*$`, 'gm'))) { const s = un(m); if (/\s/.test(s) && /[.!?)]$/.test(s)) add(s); }
}
// Translation labels the components look up from constants
for (const f of files) {
  const src = readFileSync(resolve(root, f), 'utf-8');
  for (const m of src.matchAll(/const (?:GROUPS|topLinks|BODY_LOCATION|groups|PAST_EVENTS|CLINIC_FAQS|HOME_FAQ|CRUMBS)\b[\s\S]*?\n\];?\n|const (?:BODY_LOCATION|HOME_FAQ)\b[\s\S]*?\n\};?\n/g))
    for (const s of m[0].matchAll(new RegExp(lit, 'g'))) { const v = (s[1] ?? s[2]).replace(/\\'/g, "'"); if (/[A-Z]/.test(v[0] || '') && /[a-z]/.test(v)) add(v); }
}

const list = [...out].sort();
writeFileSync(resolve(root, 'src/i18n/strings-en.json'), JSON.stringify(list, null, 1) + '\n');
for (const lang of ['mr', 'hi']) {
  const d = JSON.parse(readFileSync(resolve(root, `src/i18n/${lang}.json`), 'utf-8'));
  console.log(`${lang}: ${list.filter((s) => d[s] === undefined).length} of ${list.length} strings untranslated`);
}
