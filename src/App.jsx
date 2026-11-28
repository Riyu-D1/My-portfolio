import { useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import Layout from './components/Layout';
import Header from './components/Header';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import WorkPage from './pages/WorkPage';
import ProjectPage from './pages/ProjectPage';
import NotFoundPage from './pages/NotFoundPage';

const year = new Date().getFullYear();

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer-inner">
      <span className="mono-label">© {year} RIYANSH DIWAN</span>
      <span className="mono-label mono-label--dim">UNIT_01 · SYSTEM NOMINAL</span>
      <nav className="site-footer-links" aria-label="External links">
        <a href="https://github.com/Riyu-D1" target="_blank" rel="noreferrer" className="mono-label pressable">GITHUB</a>
        <a href="https://www.linkedin.com/in/riyansh-diwan-33a492355/" target="_blank" rel="noreferrer" className="mono-label pressable">LINKEDIN</a>
        <Link to="/work" className="mono-label pressable">WORK</Link>
        <button type="button" onClick={() => window.__unit?.lenis?.scrollTo(0, { duration: 1.1 })} className="mono-label pressable footer-top">[ TOP ]</button>
      </nav>
    </div>
    <style>{`
      .site-footer { border-top: 1px solid var(--border); background: var(--black); padding: 2rem var(--pad); font-family: var(--font-mono); position: relative; z-index: 2; }
      .site-footer-inner { max-width: 1600px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
      .site-footer-links { display: flex; align-items: center; gap: 2rem; flex-wrap: wrap; }
      .footer-top { background: none; border: none; padding: 0; cursor: pointer; font-family: var(--font-mono); color: var(--text-secondary); }
    `}</style>
  </footer>
);

function Page({ children }) {
  return <div className="route-page">{children}</div>;
}

function App() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== '/') {
      window.__unit?.lenis?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  return (
    <Layout>
      <Header />
      <main id="main">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/about" element={<Page><AboutPage /></Page>} />
          <Route path="/work" element={<Page><WorkPage /></Page>} />
          <Route path="/work/:slug" element={<Page><ProjectPage /></Page>} />
          <Route path="*" element={<Page><NotFoundPage /></Page>} />
        </Routes>
      </main>
      <Footer />
    </Layout>
  );
}

export default App;
