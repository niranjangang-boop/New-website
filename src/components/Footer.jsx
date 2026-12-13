import { Link, useT } from '../lib/i18n.jsx';
import { SITE, CLINICS, SPECIALTIES, slugify } from '../data/site.js';
import { PROCEDURES } from '../data/procedures.js';
import { FOOTER_CREDENTIAL_LINE, ORCID_ID, ORCID_URL } from '../data/credentials.js';

// All procedures are listed so every procedure page gets a sitewide internal link.

export default function Footer() {
  const t = useT();
  return (
    <footer className="relative overflow-hidden bg-brand-dark text-slate-300">
      {/* Decorative gradient mesh */}
      <div className="blob -top-24 left-0 h-72 w-72 bg-brand-gold/20" aria-hidden="true" />
      <div className="blob -bottom-24 right-0 h-80 w-80 bg-brand-brown/30" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <p className="font-serif text-lg font-bold text-white">{SITE.name}</p>
          <p className="mt-2 text-sm leading-relaxed">
            {t('Orthopaedic surgeon in Thane West — knee, hip, sports injury, foot & ankle and fracture care.')}
          </p>
        </div>

        {/* Specialties */}
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">
            {t('Specialties')}
          </p>
          <ul className="space-y-2 text-sm">
            {SPECIALTIES.map((s) => (
              <li key={s.slug}>
                <Link to={`/specialties/${s.slug}`} className="transition-colors hover:text-white">
                  {t(s.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Procedures (all) */}
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">
            {t('Procedures')}
          </p>
          <ul className="space-y-2 text-sm">
            {PROCEDURES.map((p) => (
              <li key={p.slug}>
                <Link to={`/procedures/${p.slug}`} className="transition-colors hover:text-white">
                  {t(p.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Clinic Locations + Contact */}
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">
            {t(CLINICS.length > 1 ? 'Locations & Contact' : 'Clinic & Contact')}
          </p>

          {/* All clinic locations */}
          <div className="space-y-4">
            {CLINICS.map((clinic, i) => (
              <div key={i} className={i > 0 ? 'border-t border-white/10 pt-4' : ''}>
                <p className="text-sm font-medium text-white">
                  <Link to={`/locations/${slugify(clinic.name)}`} className="hover:underline">{clinic.name}</Link>
                </p>
                <p className="mt-1 text-sm leading-relaxed">{clinic.address}</p>
                {clinic.hours?.map((h) => (
                  <p key={`${h.days}-${h.time}`} className="mt-1 text-sm text-white/80">{t(h.days)}: {t(h.time)}</p>
                ))}
                <a
                  href={clinic.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-sm text-brand-gold transition-colors hover:text-white hover:underline"
                >
                  {t('Get Directions →')}
                </a>
              </div>
            ))}
          </div>

          {/* Contact details */}
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={`tel:+${SITE.phoneRaw}`} className="transition-colors hover:text-white">
                {SITE.phoneDisplay}
              </a>
            </li>
            {SITE.phoneSecondaryDisplay && (
              <li>
                <a href={`tel:+${SITE.phoneSecondaryRaw}`} className="transition-colors hover:text-white">
                  {SITE.phoneSecondaryDisplay} <span className="text-slate-400">{t('(alternate)')}</span>
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${SITE.email}`} className="transition-colors hover:text-white">
                {SITE.email}
              </a>
            </li>
            <li>
              <Link to="/contact" className="transition-colors hover:text-white">
                {t('Contact & Locations')}
              </Link>
            </li>
            <li>
              <Link to="/sitemap" className="transition-colors hover:text-white">
                {t('Sitemap')}
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="transition-colors hover:text-white">
                {t('Privacy Policy')}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10 px-4 py-4 text-center text-xs text-slate-400">
        <p>{t(FOOTER_CREDENTIAL_LINE)}</p>
        <p className="mt-1">
          ORCID:{' '}
          <a
            href={ORCID_URL}
            target="_blank"
            rel="noopener noreferrer me"
            className="transition-colors hover:text-white hover:underline"
          >
            {ORCID_ID}
          </a>
        </p>
        <p className="mt-1">© {new Date().getFullYear()} {SITE.name}. {t('All rights reserved.')}</p>
      </div>
    </footer>
  );
}
