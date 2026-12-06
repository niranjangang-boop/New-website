import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Book from './pages/Book.jsx';
import Contact from './pages/Contact.jsx';
import Events from './pages/Events.jsx';
import Sitemap from './pages/Sitemap.jsx';
import Education from './pages/Education.jsx';
import EducationArticle from './pages/EducationArticle.jsx';
import Specialty from './pages/Specialty.jsx';
import Procedure from './pages/Procedure.jsx';
import Location from './pages/Location.jsx';
import Privacy from './pages/Privacy.jsx';
import MarathiArticle from './pages/MarathiArticle.jsx';
import HindiArticle from './pages/HindiArticle.jsx';
import NotFound from './pages/NotFound.jsx';
import { headState } from './components/Seo.jsx';
import { setDict } from './lib/i18n.jsx';
import mrDict from './i18n/mr.json';
import hiDict from './i18n/hi.json';

setDict('mr', mrDict);
setDict('hi', hiDict);

// SSR/prerender entry point — used only by `vite build --ssr` + scripts/prerender.mjs,
// never shipped to the browser. Mirrors src/App.jsx's <Routes>, but every page is
// eagerly imported instead of lazy()'d: renderToString cannot wait on React.lazy's
// Suspense boundary, so the client's code-split route tree can't be reused here.
// Keep this route list in sync with App.jsx and src/data/routes.js.
function ServerApp() {
  return (
    <Layout>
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
    </Layout>
  );
}

// Renders one route to an HTML string plus its head metadata.
// Note: this does NOT hydrate — main.jsx keeps using createRoot (full client
// re-render after the JS bundle loads), so there's no hydration-mismatch risk
// here; the prerendered HTML only needs to be visually/semantically correct
// for crawlers, not React-hydration-identical.
export function render(url) {
  // Reset so a previous route's head data can never leak into this one.
  headState.title = '';
  headState.description = '';
  headState.path = url;
  headState.jsonLd = null;
  headState.lang = 'en';
  headState.alternates = [];

  const html = renderToString(
    <StaticRouter location={url}>
      <ServerApp />
    </StaticRouter>
  );

  return { html, head: { ...headState } };
}
