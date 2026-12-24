import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { registerServiceWorker } from './pwa/registerServiceWorker';
import './index.css';
import './App.css';

registerServiceWorker();

// React 19 Helmet writes a second set of head tags and leaves the prerendered
// ones in place, which duplicates titles, canonicals, and robots after mount.
document.head
  .querySelectorAll("[data-seo-prerender]")
  .forEach((node) => node.remove());

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);
