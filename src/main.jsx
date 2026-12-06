import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { initAnalytics } from './lib/analytics.js';
import { langFromPath, setDict } from './lib/i18n.jsx';

// Kick off GA4 as early as possible (no-op until a real Measurement ID is set)
initAnalytics();

function mount() {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
}

// Marathi/Hindi pages: load that language's dictionary before the first client
// render (the prerendered HTML stays on screen meanwhile, so nothing flashes).
// English visitors never download the dictionaries.
const lang = langFromPath(window.location.pathname);
const loaders = { mr: () => import('./i18n/mr.json'), hi: () => import('./i18n/hi.json') };
if (loaders[lang]) {
  loaders[lang]()
    .then((m) => setDict(lang, m.default))
    .catch(() => {})
    .finally(mount);
} else {
  mount();
}
