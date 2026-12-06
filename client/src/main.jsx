import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import file from '../../shared/content.json';
import { services } from '../../shared/services.js';
import { meta } from '../../shared/seo.js';
import { Router, useRoute } from './router.jsx';
import { Content, useContent } from './ui.jsx';
import SmoothCursor from './SmoothCursor.jsx';
import MotionEffects from './MotionEffects.jsx';
import Nav from './Nav.jsx';
import Footer from './Footer.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import { Services, ServiceDetail } from './pages/Services.jsx';
import { Portfolio, ProjectDetail } from './pages/Work.jsx';
import { Team, Profile, Credits } from './pages/People.jsx';
import { Faqs, Legal, isLegal, NotFound } from './pages/Misc.jsx';

const fixed = { '/': Home, '/about': About, '/services': Services, '/portfolio': Portfolio, '/team': Team, '/credits': Credits, '/faqs': Faqs, '/contact': Contact };

function Page({ loading }) {
  const { path } = useRoute();
  const { members, projects } = useContent();
  const F = fixed[path];
  if (F) return <F />;
  if (isLegal(path)) return <Legal path={path} />;
  const [, area, slug, extra] = path.split('/');
  if (slug && !extra) {
    const s = area === 'services' && services.find(x => x.slug === slug);
    if (s) return <ServiceDetail s={s} />;
    const p = area === 'portfolio' && projects.find(x => x.slug === slug);
    if (p) return <ProjectDetail p={p} />;
    const m = area === 'team' && members.find(x => x.slug === slug);
    if (m) return <Profile m={m} />;
    if (loading && (area === 'team' || area === 'portfolio')) return <section className="notfound"><p role="status">Loading…</p></section>;
  }
  return <NotFound />;
}

function Shell({ loading, theme, onToggleTheme }) {
  const { path, anchor, n } = useRoute();
  const content = useContent();
  const main = useRef(null);
  useEffect(() => {
    const m = meta(content, path);
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', location.origin + path);
  }, [path, content]);
  useEffect(() => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView();
    else if (n) scrollTo({ top: 0, behavior: 'instant' });
    if (n) main.current.focus({ preventScroll: true });
  }, [n]);
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current.focus(); main.current.scrollIntoView(); }}>Skip to content</a>
    <Nav theme={theme} onToggleTheme={onToggleTheme} />
    <main id="main" ref={main} tabIndex="-1">
      <MotionEffects routeKey={`${path}:${n}`} />
      <div key={path}><Page loading={loading} /></div>
    </main>
    <Footer />
  </>;
}

function App() {
  const [content, setContent] = useState(file);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  useEffect(() => {
    if (SINGLE_FILE) return setLoading(false);
    fetch('/api/content').then(r => r.ok ? r.json() : Promise.reject()).then(d => setContent({ ...file, ...d })).catch(() => {}).finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('eridanus-theme', theme);
    } catch (error) {
      console.warn('Unable to save the selected theme.', error);
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111217' : '#050505');
  }, [theme]);
  const toggleTheme = event => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.max(
      Math.hypot(x, y),
      Math.hypot(innerWidth - x, y),
      Math.hypot(x, innerHeight - y),
      Math.hypot(innerWidth - x, innerHeight - y)
    );
    const duration = 400;
    const clearTransition = () => {
      delete root.dataset.magicuiThemeVt;
      root.style.removeProperty('--magicui-theme-toggle-vt-duration');
      root.style.removeProperty('--magicui-theme-toggle-x');
      root.style.removeProperty('--magicui-theme-toggle-y');
      root.style.removeProperty('--magicui-theme-toggle-radius');
    };
    const applyTheme = () => {
      root.dataset.theme = nextTheme;
      setTheme(nextTheme);
    };

    if (typeof document.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme();
      return;
    }

    root.style.setProperty('--magicui-theme-toggle-vt-duration', `${duration}ms`);
    root.style.setProperty('--magicui-theme-toggle-x', `${x}px`);
    root.style.setProperty('--magicui-theme-toggle-y', `${y}px`);
    root.style.setProperty('--magicui-theme-toggle-radius', `${radius}px`);
    root.dataset.magicuiThemeVt = 'active';

    try {
      const transition = document.startViewTransition(applyTheme);
      transition.ready.catch(error => {
        applyTheme();
        clearTransition();
        console.warn('The theme changed without a view transition because the browser could not prepare it.', error);
      });
      transition.finished.then(clearTransition, clearTransition);
    } catch (error) {
      clearTransition();
      console.warn('Unable to start the theme view transition; applying the theme without animation.', error);
      applyTheme();
    }
  };
  return <Content.Provider value={content}><SmoothCursor /><Router><Shell loading={loading} theme={theme} onToggleTheme={toggleTheme} /></Router></Content.Provider>;
}
createRoot(document.getElementById('root')).render(<App />);
