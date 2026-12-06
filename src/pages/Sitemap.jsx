import { Link, useT } from '../lib/i18n.jsx';
import I18N_META from '../data/article-i18n-meta.json';
import Seo from '../components/Seo.jsx';
import Reveal from '../components/Reveal.jsx';
import { ARTICLES } from '../data/articles.js';
import { CLINICS, slugify } from '../data/site.js';

const groups = [
  {
    title: 'Core Pages',
    icon: 'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10',
    links: [
      { to: '/', label: 'Home', note: 'Practice overview & featured specialties' },
      { to: '/about', label: 'About — Credentials & Training', note: 'Qualifications, fellowships, memberships & research' },
      { to: '/book', label: 'Appointment Booking', note: 'WhatsApp-confirmed bookings' },
      { to: '/contact', label: 'Contact & Consulting Locations', note: 'Phone, WhatsApp, email, locations & OPD hours' },
      { to: '/events', label: 'Events & Camps', note: 'Past health camps and talks' },
      { to: '/privacy', label: 'Privacy Policy', note: 'How personal data is handled' },
    ],
  },
  {
    title: 'Clinical Specialties',
    icon: 'M12 3v18M3 12h18',
    links: [
      { to: '/specialties/joint-replacement', label: 'Joint Replacement (Hip & Knee)', note: 'Robotic-assisted joint restoration' },
      { to: '/specialties/foot-ankle', label: 'Foot & Ankle Surgery', note: 'Deformity, trauma & sports injuries of the foot' },
      { to: '/specialties/sports-arthroscopy', label: 'Sports Injuries & Arthroscopy', note: 'ACL reconstruction & keyhole surgery' },
      { to: '/specialties/trauma-fracture', label: 'Trauma & Fracture Management', note: 'Complex fracture & nonunion care' },
    ],
  },
  {
    title: 'Patient Education',
    icon: 'M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2zm0 0a2 2 0 0 1 2-2h13',
    links: [
      { to: '/education', label: 'Patient Education Hub', note: 'All articles & guides' },
      ...ARTICLES.map((a) => ({ to: `/education/${a.slug}`, label: a.title, note: a.category, article: a.slug })),
    ],
  },
  {
    title: 'Consulting Locations',
    icon: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z',
    links: [
      ...CLINICS.map((c) => ({ to: `/locations/${slugify(c.name)}`, label: c.name, place: c.shortLocation, note: 'OPD hours, map & booking' })),
    ],
  },
];

export default function Sitemap() {
  const t = useT();
  return (
    <>
      <Seo
        title="Sitemap"
        description="Complete page directory for drniranjanghag.com — core pages, clinical specialties, patient education articles and consulting location."
        path="/sitemap"
      />

      <section className="mx-auto max-w-5xl px-4 py-16">
        <h1 className="font-serif text-4xl font-bold text-slate-900">{t('Sitemap')}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          {t('Every page on this site, organized for quick scanning.')}
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {groups.map((g, i) => (
            <Reveal key={g.title} delay={i * 80}>
              <section
                aria-labelledby={`sm-${g.title}`}
                className="glass rounded-3xl p-7 transition-shadow duration-300 hover:shadow-glass-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-gold/30 to-brand-brown/20 text-brand-brown" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d={g.icon} />
                    </svg>
                  </span>
                  <h2 id={`sm-${g.title}`} className="font-serif text-xl font-bold text-slate-900">
                    {t(g.title)}
                  </h2>
                </div>

                <ul className="mt-5 divide-y divide-slate-100">
                  {g.links.map((l) => {
                    // Articles: translated title when available, otherwise the English page.
                    const tr = l.article && t.lang !== 'en' ? I18N_META[t.lang]?.[l.article] : null;
                    const english = l.article && t.lang !== 'en' && !tr;
                    const Tag = english ? 'a' : Link;
                    const target = english ? { href: `${l.to}/`, lang: 'en' } : { to: l.to };
                    const label = tr ? tr.title : l.article ? l.label : t(l.label);
                    const note = l.place ? `${t(l.place)} — ${t(l.note)}` : t(l.note);
                    return (
                      <li key={l.to + l.label}>
                        <Tag {...target} className="group block rounded-xl py-3 px-2 transition-colors hover:bg-white/60">
                          <span className="font-medium text-slate-800 group-hover:text-brand-brown">
                            {label}
                            {english && <span className="ml-1 text-xs font-normal text-slate-400">(English)</span>}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-500">{note}</span>
                        </Tag>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
