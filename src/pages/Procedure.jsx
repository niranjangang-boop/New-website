import { useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Link, useT, LANGS, lp, translate, localCrumbs } from '../lib/i18n.jsx';
import I18N_META from '../data/article-i18n-meta.json';
import { PROCEDURES } from '../data/procedures.js';
import { SITE, CLINICS, SPECIALTIES, slugify } from '../data/site.js';
import Reveal from '../components/Reveal.jsx';
import Breadcrumbs, { breadcrumbLd } from '../components/Breadcrumbs.jsx';
import { headState, withBrand } from '../components/Seo.jsx';

// Home › <specialty> › <this procedure>. There is no /procedures index route,
// so the middle crumb points at the specialty hub the procedure belongs to —
// which is also a useful internal link up to the broader topic page.
function crumbs(proc) {
  const spec = SPECIALTIES.find((s) => s.slug === proc.specialty);
  return [
    { name: 'Home', path: '/' },
    ...(spec
      ? [{ name: spec.name.split(' (')[0], path: `/specialties/${spec.slug}` }]
      : []),
    { name: proc.name, path: `/procedures/${proc.slug}` },
  ];
}

// Date these procedure pages were last reviewed for clinical accuracy.
// Override per procedure with a `reviewed` field in procedures.js when an
// individual page is revised on its own.
const CONTENT_REVIEWED = '2026-08-22';

function formatReviewed(iso, lang = 'en') {
  return new Date(iso).toLocaleDateString({ en: 'en-GB', mr: 'mr-IN', hi: 'hi-IN' }[lang] || 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// ── helpers ─────────────────────────────────────────────────────────────────

const BODY_LOCATION = {
  'knee-replacement': 'Knee',
  'robotic-vs-traditional-knee-replacement': 'Knee',
  'knee-pain': 'Knee',
  'acl-reconstruction': 'Knee',
  'hip-replacement': 'Hip',
  'foot-ankle-surgery': 'Foot and ankle',
  'heel-pain': 'Heel',
  'hand-wrist-surgery': 'Hand and wrist',
  'spine-surgery': 'Spine',
  'shoulder-elbow-surgery': 'Shoulder and elbow',
};

// Pure — builds the JSON-LD object with no DOM access, so it can run during
// SSR (`renderToString`) as well as on the client.
function buildSchema(proc, lang = 'en') {
  const url = `https://drniranjanghag.com${lp(`/procedures/${proc.slug}`, lang)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': `${url}#page`,
        url: `${url}/`,
        name: proc.keywordTitle,
        description: proc.metaDescription,
        inLanguage: lang,
        dateModified: proc.reviewed || CONTENT_REVIEWED,
        reviewedBy: {
          '@type': 'Physician',
          '@id': 'https://drniranjanghag.com/#physician',
          name: 'Dr. Niranjan Ghag',
        },
        about: {
          '@type': 'MedicalProcedure',
          name: proc.name,
          procedureType: 'https://health-lifesci.schema.org/SurgicalProcedure',
          bodyLocation: proc.bodyLocation || translate(BODY_LOCATION[proc.slug], lang) || undefined,
          followup: translate('Physiotherapy and structured rehabilitation', lang),
          preparation: translate('Pre-operative fitness assessment and imaging', lang),
          performer: {
            '@type': 'Physician',
            '@id': 'https://drniranjanghag.com/#physician',
            name: 'Dr. Niranjan Ghag',
          },
          location: CLINICS.map((c) => ({
            '@type': 'MedicalClinic',
            name: c.name,
            url: `https://drniranjanghag.com${lp(`/locations/${slugify(c.name)}`, lang)}/`,
          })),
        },
      },
      proc.faqs && proc.faqs.length
        ? {
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: proc.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }
        : null,
      breadcrumbLd(localCrumbs(crumbs(proc), lang)),
    ].filter(Boolean),
  };
}

// Client-only DOM injection — sets <title>/<meta description> and injects
// the JSON-LD <script> tag. Called only from the useEffect below, so it
// never executes during SSR.
function applyHead(proc, schema, lang) {
  document.title = withBrand(proc.keywordTitle);
  document.documentElement.lang = lang;
  const el = document.querySelector('meta[name="description"]');
  if (el) el.setAttribute('content', proc.metaDescription);

  const id = 'procedure-jsonld';
  const existing = document.getElementById(id);
  if (existing) existing.remove();

  // Also drop the block scripts/prerender.mjs baked into the static HTML
  // (marked data-route-schema). This page doesn't use <Seo>, which already
  // does this — without it the prerendered and client-injected blocks both
  // survive and every procedure page ships two identical @graph blocks.
  document.head
    .querySelectorAll('script[data-route-schema]')
    .forEach((node) => node.remove());

  const s = document.createElement('script');
  s.id = id;
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(schema);
  document.head.appendChild(s);
}

// ── FAQ accordion ────────────────────────────────────────────────────────────

function Accordion({ faqs }) {
  return (
    <div className="space-y-3">
      {faqs.map((faq) => (
        <details
          key={faq.q}
          className="glass group rounded-2xl p-5 transition-shadow duration-300 open:shadow-glass-lg"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-800">
            <span>{faq.q}</span>
            <svg
              className="h-5 w-5 flex-shrink-0 text-brand-gold transition-transform duration-200 group-open:rotate-45"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}

// ── main page ────────────────────────────────────────────────────────────────

export default function Procedure() {
  const { slug } = useParams();
  const t = useT();
  const en = PROCEDURES.find((p) => p.slug === slug);
  const proc = en && t.deep(en);

  // Synchronous — runs during SSR render (unlike useEffect), so the
  // prerender script can read headState right after renderToString.
  if (proc) {
    headState.title = withBrand(proc.keywordTitle);
    headState.description = proc.metaDescription;
    headState.path = t.lp(`/procedures/${proc.slug}`);
    headState.jsonLd = buildSchema(proc, t.lang);
    headState.lang = t.lang;
    headState.alternates = [
      ...LANGS.map((l) => ({ hreflang: l, path: lp(`/procedures/${proc.slug}`, l) })),
      { hreflang: 'x-default', path: `/procedures/${proc.slug}` },
    ];
  }

  useEffect(() => {
    if (!proc) return;
    applyHead(proc, buildSchema(proc, t.lang), t.lang);

    return () => {
      const s = document.getElementById('procedure-jsonld');
      if (s) s.remove();
    };
  }, [slug, t.lang]);

  if (!proc) return <Navigate to="/404" replace />;

  const waMsg = encodeURIComponent(
    `Hello Dr. Ghag, I would like to enquire about ${en.name}. Please advise.`
  );
  const waUrl = `https://wa.me/${SITE.phoneRaw}?text=${waMsg}`;

  return (
    <main>
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-dark via-brand-dark to-brand-brown text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${proc.image})` }}
          aria-hidden="true"
        />
        <div className="blob -left-16 top-0 h-72 w-72 bg-brand-gold/15 animate-float-slow" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center">
          <Breadcrumbs
            items={crumbs(proc)}
            className="mb-6 flex justify-center [&_a]:text-slate-300 [&_a:hover]:text-brand-gold [&_ol]:text-slate-400 [&_span[aria-current]]:text-white"
          />
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-gold">
            {t('Procedure')}
          </p>
          <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
            {proc.name}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            {proc.hero}
          </p>
          <p className="mt-4 text-sm text-slate-400">
            {t('By')}{' '}
            <Link to="/about" className="underline hover:text-brand-gold">{SITE.name}</Link> ·{' '}
            <time dateTime={proc.reviewed || CONTENT_REVIEWED}>
              {t('Last updated')} {formatReviewed(proc.reviewed || CONTENT_REVIEWED, t.lang)}
            </time>
          </p>
        </div>
      </section>

      {/* ── Content sections ───────────────────────────────────────────── */}
      <article className="mx-auto max-w-3xl px-4 py-14">
        {/* Direct answer first: what it is, who it is for, who does it. */}
        {proc.summary && (
          <p className="mb-10 text-lg leading-relaxed text-slate-700">{proc.summary}</p>
        )}
        {proc.sections.map((sec, i) => (
          <Reveal key={i} delay={(i % 3) * 80}>
            <section className="mb-10">
              <h2 className="font-serif text-2xl font-bold text-brand-brown mb-3">
                {sec.heading}
              </h2>
              {sec.bodyHtml
                ? <p className="text-slate-600 leading-relaxed mb-3 [&_a]:text-brand-gold [&_a]:underline [&_a]:hover:text-brand-brown" dangerouslySetInnerHTML={{ __html: sec.bodyHtml }} />
                : sec.body && <p className="text-slate-600 leading-relaxed mb-3">{sec.body}</p>
              }
              {sec.bullets && (
                <ul className="space-y-2 text-slate-600">
                  {sec.bullets.map((b, j) => (
                    <li key={j} className="flex gap-3">
                      <svg
                        className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-gold"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </Reveal>
        ))}
      </article>

      {/* ── Footer note with internal links ──────────────────────────── */}
      {proc.footerNote && (
        <div className="mx-auto max-w-3xl px-4 pb-2 pt-6">
          <p className="text-slate-600 leading-relaxed [&_a]:text-brand-gold [&_a]:underline [&_a]:hover:text-brand-brown"
            dangerouslySetInnerHTML={{ __html: proc.footerNote }} />
        </div>
      )}

      {/* ── Sources ──────────────────────────────────────────────────── */}
      {proc.sources && proc.sources.length > 0 && (
        <div className="mx-auto max-w-3xl px-4 pt-6">
          <h2 className="font-serif text-lg font-bold text-slate-900">{t('Sources')}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {proc.sources.map((c) => (
              <li key={c.url}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-brand-gold underline hover:text-brand-brown">{c.label}</a>
                {c.publisher && <span className="text-slate-500"> — {c.publisher}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── FAQ ────────────────────────────────────────────────────────── */}
      {proc.faqs && proc.faqs.length > 0 && (
        <section className="bg-gradient-to-b from-slate-50 to-white py-14">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="font-serif text-2xl font-bold text-brand-brown mb-6">
              {t('Frequently Asked Questions')}
            </h2>
            <div className="glass rounded-3xl px-2">
              <Accordion faqs={proc.faqs} />
            </div>
          </div>
        </section>
      )}

      {/* ── Clinic + CTA ───────────────────────────────────────────────── */}
      <section className="py-14">
        <div className="mx-auto max-w-3xl px-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark to-slate-900 p-8 text-white shadow-glass-lg md:flex md:items-center md:justify-between md:gap-8">
            <div className="blob -right-10 -top-10 h-44 w-44 bg-brand-gold/15" aria-hidden="true" />
            <div className="relative">
              <p className="font-serif text-xl font-bold mb-1">{t('Locations & OPD hours')}</p>
              <ul className="text-slate-300 text-sm leading-relaxed">
                {CLINICS.map((c) => (
                  <li key={c.name}>
                    <Link to={`/locations/${slugify(c.name)}`} className="underline hover:text-brand-gold">{c.name}</Link>
                    <span className="text-slate-400"> · {t(c.shortLocation)}</span>
                  </li>
                ))}
              </ul>
              <p className="text-slate-400 text-xs mt-2">
                {t('Phone / WhatsApp {phone}. Hours differ by location.', { phone: SITE.phoneDisplay })}
              </p>
            </div>
            <div className="relative mt-6 flex flex-col gap-3 sm:flex-row md:mt-0 md:flex-col lg:flex-row">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-gradient-to-r from-brand-brown to-brand-gold px-6 py-2.5 text-center text-sm font-semibold text-white shadow-md shadow-brand-brown/20 transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
              >
                {t('WhatsApp Us')}
              </a>
              <Link
                to="/contact"
                className="rounded-full border border-white/30 bg-white/5 px-6 py-2.5 text-center text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15 whitespace-nowrap"
              >
                {t('All hours & directions')}
              </Link>
            </div>
          </div>

          {/* Internal links */}
          <div className="mt-10 border-t border-slate-200 pt-8">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
              {t('Related reading')}
            </p>
            <div className="flex flex-wrap gap-3">
              {proc.relatedArticles && proc.relatedArticles.map((a) => (
                <Link
                  key={a.slug}
                  to={`/education/${a.slug}`}
                  className="rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-700 transition-colors hover:border-brand-gold hover:text-brand-gold"
                >
                  {(t.lang !== 'en' && I18N_META[t.lang]?.[a.slug]?.title) || a.title}
                </Link>
              ))}
              <Link
                to={`/specialties/${proc.specialty}`}
                className="rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-700 transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                {t('View specialty page →')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
