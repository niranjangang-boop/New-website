import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import { trackPageView } from './lib/analytics.js';
import { langFromPath, hasDict, setDict } from './lib/i18n.jsx';

// If a visitor moves into Marathi/Hindi by an in-app link, fetch that
// dictionary and re-render once it arrives.
function useDictionary() {
  const lang = langFromPath(useLocation().pathname);
  const [, bump] = useState(0);
  useEffect(() => {
    if (hasDict(lang)) return;
    const load = lang === 'mr' ? import('./i18n/mr.json') : import('./i18n/hi.json');
    load.then((m) => { setDict(lang, m.default); bump((n) => n + 1); }).catch(() => {});
  }, [lang]);
}

// Home is imported eagerly: it renders in the very first paint with no
// fallback-to-content swap, eliminating the homepage CLS. All other
// routes stay code-split and load on demand.
const About = lazy(() => import('./pages/About.jsx'));
const Book = lazy(() => import('./pages/Book.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Events = lazy(() => import('./pages/Events.jsx'));
const Sitemap = lazy(() => import('./pages/Sitemap.jsx'));
const Education = lazy(() => import('./pages/Education.jsx'));
const EducationArticle = lazy(() => import('./pages/EducationArticle.jsx'));
const Specialty = lazy(() => import('./pages/Specialty.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const MarathiArticle = lazy(() => import('./pages/MarathiArticle.jsx'));
const HindiArticle = lazy(() => import('./pages/HindiArticle.jsx'));
const Location = lazy(() => import('./pages/Location.jsx'));
const Procedure = lazy(() => import('./pages/Procedure.jsx'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    trackPageView(pathname);
  }, [pathname]);
  return null;
}

// Layout-stable fallback: full-viewport height so the footer never sits
// in view during chunk load and then jumps (the classic CLS source).
function PageFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center" aria-busy="true">
      <div className="h-10 w-10 rounded-full border-4 border-brand-gold border-t-transparent animate-spin" />
    </div>
  );
}

export default function App() {
  useDictionary();
  return (
    <>
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/book" element={<Book />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/events" element={<Events />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/sitemap" element={<Sitemap />} />
            <Route path="/education" element={<Education />} />
            <Route path="/education/:slug" element={<EducationArticle />} />
            <Route path="/mr/education/:slug" element={<MarathiArticle />} />
            <Route path="/hi/education/:slug" element={<HindiArticle />} />
            <Route path="/specialties/:slug" element={<Specialty />} />
            <Route path="/procedures/:slug" element={<Procedure />} />
            <Route path="/locations/:slug" element={<Location />} />
            <Route path="/mr" element={<Home />} />
            <Route path="/hi" element={<Home />} />
            <Route path="/mr/about" element={<About />} />
            <Route path="/hi/about" element={<About />} />
            <Route path="/mr/book" element={<Book />} />
            <Route path="/hi/book" element={<Book />} />
            <Route path="/mr/contact" element={<Contact />} />
            <Route path="/hi/contact" element={<Contact />} />
            <Route path="/mr/events" element={<Events />} />
            <Route path="/hi/events" element={<Events />} />
            <Route path="/mr/privacy" element={<Privacy />} />
            <Route path="/hi/privacy" element={<Privacy />} />
            <Route path="/mr/sitemap" element={<Sitemap />} />
            <Route path="/hi/sitemap" element={<Sitemap />} />
            <Route path="/mr/education" element={<Education />} />
            <Route path="/hi/education" element={<Education />} />
            <Route path="/mr/specialties/:slug" element={<Specialty />} />
            <Route path="/hi/specialties/:slug" element={<Specialty />} />
            <Route path="/mr/procedures/:slug" element={<Procedure />} />
            <Route path="/hi/procedures/:slug" element={<Procedure />} />
            <Route path="/mr/locations/:slug" element={<Location />} />
            <Route path="/hi/locations/:slug" element={<Location />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </>
  );
}
