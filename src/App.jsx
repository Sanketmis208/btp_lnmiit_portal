// src/App.jsx
// ─────────────────────────────────────────────
// Root component. Owns all routing state.
// Navigation is handled via a simple `page` string
// (no React Router needed for this SPA).
// Hash-based URLs (#/cse, #/about, etc.) are kept
// in sync so back/forward browser buttons work.
// ─────────────────────────────────────────────

import { useState, useCallback, useEffect } from 'react';
import { DEPTS } from './data/departments';
import Navbar    from './components/Navbar';
import LoaderBar from './components/LoaderBar';
import HomePage  from './pages/HomePage';
import DeptPage  from './pages/DeptPage';
import AboutPage from './pages/AboutPage';

const VALID_PAGES = ['home', 'about', ...Object.keys(DEPTS)];

export default function App() {
  const [page, setPageRaw]  = useState('home');
  const [loading, setLoading] = useState(false);
  const [prevPage, setPrevPage] = useState(null);

  // Animated page transition: show loader for 350 ms, then swap
  const setPage = useCallback(
    (next) => {
      if (next === page) return;
      setLoading(true);
      setPrevPage(page);
      setTimeout(() => {
        setPageRaw(next);
        setLoading(false);
      }, 350);
    },
    [page]
  );

  // Sync page ↔ URL hash (enables browser back/forward)
  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '') || 'home';
      if (VALID_PAGES.includes(hash)) setPageRaw(hash);
    };
    window.addEventListener('hashchange', onHash);
    onHash(); // handle initial hash on load
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.location.hash = page === 'home' ? '' : `#/${page}`;
  }, [page]);

  const activeDept = Object.keys(DEPTS).includes(page) ? page : null;

  return (
    <>
      {loading && <LoaderBar key={prevPage + page} />}

      <Navbar page={page} setPage={setPage} activeDept={activeDept} />

      {!loading && (
        <>
          {page === 'home'  && <HomePage setPage={setPage} />}
          {page === 'about' && <AboutPage setPage={setPage} />}
          {activeDept       && <DeptPage key={page} deptKey={page} setPage={setPage} />}
        </>
      )}
    </>
  );
}
