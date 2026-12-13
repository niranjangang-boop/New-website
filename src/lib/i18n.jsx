// Site-wide Marathi / Hindi support.
//
// Every English route also exists under /mr and /hi (e.g. /contact → /mr/contact).
// Text is translated through dictionaries keyed by the ENGLISH string
// (src/i18n/mr.json, src/i18n/hi.json): t('Book Appointment') returns the
// Marathi/Hindi string on a localized route and the English one otherwise.
// Anything missing from a dictionary falls back to English, so a page never breaks.
//
// The dictionaries are loaded only for /mr and /hi visitors (see main.jsx);
// the server/prerender build imports them directly (entry-server.jsx).
import { forwardRef } from 'react';
import { useLocation, Link as RLink, NavLink as RNavLink } from 'react-router-dom';
import TRANSLATION_INDEX from '../data/translation-index.json';

export const LANGS = ['en', 'mr', 'hi'];
export const LANG_LABEL = { en: 'English', mr: 'मराठी', hi: 'हिंदी' };
const DICTS = { en: {} };

export function setDict(lang, dict) {
  DICTS[lang] = dict || {};
}

export function hasDict(lang) {
  return lang === 'en' || !!DICTS[lang];
}

export function langFromPath(pathname = '/') {
  const m = /^\/(mr|hi)(\/|$)/.exec(pathname);
  return m ? m[1] : 'en';
}

// '/contact' → '/mr/contact'. External links, anchors, files and paths that are
// already prefixed are returned unchanged.
const NO_PREFIX = /^\/(mr|hi|images|admin|assets|icon|favicon|llms|sitemap\.xml|robots)/;
export function lp(path, lang) {
  if (!path || lang === 'en' || typeof path !== 'string') return path;
  if (!path.startsWith('/') || path.startsWith('//') || NO_PREFIX.test(path) || /\.[a-z0-9]{2,4}($|[?#])/i.test(path)) return path;
  // An article that has not been translated yet stays on its English page.
  const art = /^\/education\/([^/#?]+)/.exec(path);
  if (art && !TRANSLATION_INDEX[lang]?.includes(art[1])) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

// '/contact' → '/contact/'. Every page is served at its trailing-slash URL (the
// canonical), so internal links point there directly instead of through a
// redirect. Files ('/llms.txt'), external links and anchors are left alone.
export function slash(path) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
  const m = /^([^?#]*)(.*)$/.exec(path);
  const base = m[1];
  if (base.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(base)) return path;
  return `${base}/${m[2]}`;
}

// English path for a (possibly localized) path: '/mr/contact' → '/contact'
export function enPath(pathname) {
  return pathname.replace(/^\/(mr|hi)(?=\/|$)/, '') || '/';
}

export function useLang() {
  return langFromPath(useLocation().pathname);
}

function fill(s, vars) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}

export function translate(str, lang, vars) {
  if (typeof str !== 'string') return str;
  const out = lang === 'en' ? str : (DICTS[lang]?.[str] ?? str);
  return fill(lang === 'en' ? out : localizeHrefs(out, lang), vars);
}

// Rewrites internal href="/x/" inside translated HTML strings to the same language.
export function localizeHrefs(html, lang) {
  if (lang === 'en' || !html.includes('href="/')) return html;
  return html.replace(/href="(\/[^"]*)"/g, (m, p) => `href="${slash(lp(p, lang))}"`);
}

// Recursively translates every string in an object/array (data files such as
// procedures.js). Keys listed in SKIP are left alone (slugs, URLs, images...).
const SKIP = new Set(['slug', 'image', 'images', 'href', 'to', 'path', 'url', 'mapUrl', 'map_url', 'icon', 'webpSrc', 'src', 'id', '@id', '@type', '@context', 'date', 'dateModified', 'email', 'telephone']);
export function deepT(value, lang) {
  if (lang === 'en' || value == null) return value;
  if (typeof value === 'string') return translate(value, lang);
  if (Array.isArray(value)) return value.map((v) => deepT(v, lang));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = SKIP.has(k) ? v : deepT(v, lang);
    return out;
  }
  return value;
}

// Hook: returns t(str, vars) bound to the current route's language, plus helpers.
export function useT() {
  const lang = useLang();
  const t = (s, vars) => translate(s, lang, vars);
  t.lang = lang;
  t.lp = (p) => lp(p, lang);
  t.deep = (v) => deepT(v, lang);
  return t;
}

// Drop-in replacements for react-router's Link/NavLink that keep the visitor
// in their language.
export const Link = forwardRef(function Link({ to, ...rest }, ref) {
  const lang = useLang();
  return <RLink ref={ref} to={typeof to === 'string' ? slash(lp(to, lang)) : to} {...rest} />;
});
export const NavLink = forwardRef(function NavLink({ to, ...rest }, ref) {
  const lang = useLang();
  const target = typeof to === 'string' ? slash(lp(to, lang)) : to;
  return <RNavLink ref={ref} to={target} end={target === `/${lang}/` || to === '/'} {...rest} />;
});

// Breadcrumb items in the page's language (names translated, paths prefixed).
export function localCrumbs(items, lang) {
  return lang === 'en' ? items : items.map((i) => ({ ...i, name: translate(i.name, lang), path: lp(i.path, lang) }));
}
