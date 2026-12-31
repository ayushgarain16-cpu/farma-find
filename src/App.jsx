import { useEffect, useState } from 'react';
import HomeSearchPage from './pages/HomeSearchPage';
import PharmacyDashboard from './pages/pharmacyDashboard';

export default function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);

    const handleLinkClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/') || anchor.target === '_blank') {
        return;
      }

      event.preventDefault();
      if (href !== window.location.pathname) {
        window.history.pushState({}, '', href);
        setPath(href);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleLinkClick);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  if (path === '/pharmacy' || path === '/login') {
    return <PharmacyDashboard />;
  }

  return <HomeSearchPage />;
}
