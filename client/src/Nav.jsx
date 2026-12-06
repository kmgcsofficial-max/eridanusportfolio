import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Link, useRoute } from './router.jsx';
import { Icon } from './ui.jsx';

export const menu = [
  { label: 'About Us', to: '/about', match: ['/about', '/team'], items: [['Company Overview','/about#overview'],['Our Story','/about#story'],['Our Team','/team'],['Mission & Vision','/about#mission']] },
  { label: 'Services', to: '/services', match: ['/services'], items: [['Web Development','/services/web-development'],['Mobile App Development','/services/mobile-app-development'],['SEO','/services/seo'],['3D Modeling','/services/3d-modelling'],['College Projects','/services/academic-project-development'],['Game Development','/services/game-development']] },
  { label: 'Our Work', to: '/portfolio', match: ['/portfolio'], items: [['Portfolio','/portfolio'],['Case Studies','/portfolio#case-studies']] },
  { label: 'Credits', to: '/credits', match: ['/credits'], items: [['Our Contributors','/credits#contributors'],['Project Credits','/credits#projects']] }
];

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';

  return (
    <motion.button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      onClick={onToggle}
      whileTap={{ scale: 0.9 }}
    >
      <svg className={`theme-icon theme-sun${isDark ? ' inactive' : ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
      <svg className={`theme-icon theme-moon${isDark ? '' : ' inactive'}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
      </svg>
    </motion.button>
  );
}

export default function Nav({ theme, onToggleTheme }) {
  const { path, anchor, n } = useRoute();
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [group, setGroup] = useState(null);
  const route = useRef({ anchor, n });
  route.current = { anchor, n };
  const bar = useRef(null), burger = useRef(null), timer = useRef(), scrollPosition = useRef(0);
  useEffect(() => { setOpen(null); setMobile(false); setGroup(null); }, [n]);
  useEffect(() => {
    const key = e => { if (e.key !== 'Escape') return; if (open !== null) bar.current.querySelector(`[data-t="${open}"]`)?.focus(); if (mobile) burger.current.focus(); setOpen(null); setMobile(false); };
    const out = e => { if (!bar.current.contains(e.target)) setOpen(null); };
    addEventListener('keydown', key); addEventListener('pointerdown', out);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); };
  }, [open, mobile]);
  useEffect(() => {
    const scrollY = scrollPosition.current;
    const body = document.body;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width
    };
    document.documentElement.classList.toggle('locked', mobile);
    if (mobile) {
      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.width = '100%';
    }
    const rest = document.querySelectorAll('main, footer');
    rest.forEach(e => { e.inert = mobile; });
    const mq = matchMedia('(min-width: 1041px)'), close = () => mq.matches && setMobile(false);
    mq.addEventListener('change', close);
    return () => {
      mq.removeEventListener('change', close);
      if (mobile) {
        document.documentElement.classList.remove('locked');
        body.style.position = previousBodyStyles.position;
        body.style.top = previousBodyStyles.top;
        body.style.width = previousBodyStyles.width;
        if (route.current.n !== n) {
          const target = route.current.anchor && document.getElementById(route.current.anchor);
          if (target) target.scrollIntoView();
          else window.scrollTo({ top: 0, behavior: 'instant' });
        } else {
          window.scrollTo({ top: scrollY, behavior: 'instant' });
        }
      }
    };
  }, [mobile]);
  const hover = (i, e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer.current); if (i !== null) setOpen(i); else timer.current = setTimeout(() => setOpen(null), 160); };
  const active = m => m.match.some(p => path === p || path.startsWith(p + '/'));
  const toggleMobile = () => {
    if (!mobile) scrollPosition.current = window.scrollY;
    setMobile(!mobile);
  };

  return (
    <div className={`navshell${mobile ? ' menu-open' : ''}`} ref={bar}>
      <nav className="nav" aria-label="Main">
        <Link to="/" className="brand" aria-label="Eridanus Technology, home"><img className="brand-logo" src="/eridanus-logo.png" alt="Eridanus Technologies" /></Link>
        <ul className="links">{menu.map((m, i) => (
          <li key={m.label} onPointerEnter={e => hover(i, e)} onPointerLeave={e => hover(null, e)}
              onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(o => o === i ? null : o); }}>
            <div className={`navitem ${active(m) ? 'active' : ''}`}>
              <Link to={m.to} aria-current={path === m.to ? 'page' : undefined}>{m.label}</Link>
              <button data-t={i} aria-expanded={open === i} aria-controls={`dd${i}`} aria-label={`${m.label} menu`} onClick={() => setOpen(open === i ? null : i)}><Icon name="down" size={15} /></button>
            </div>
            <ul id={`dd${i}`} className={`drop ${open === i ? 'open' : ''}`}>{m.items.map(([t, to]) => <li key={to}><Link to={to}>{t}</Link></li>)}</ul>
          </li>))}</ul>
        <div className="nav-actions">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <Link to="/contact" className="talk">Let’s Talk</Link>
          <button ref={burger} className={`burger ${mobile ? 'x' : ''}`} aria-expanded={mobile} aria-controls="mobile" aria-label={mobile ? 'Close menu' : 'Open menu'} onClick={toggleMobile}><i /><i /></button>
        </div>
      </nav>
      <div id="mobile" className={`drawer ${mobile ? 'open' : ''}`}>
        {menu.map((m, i) => (
          <div key={m.label} className="group">
            <button aria-expanded={group === i} onClick={() => setGroup(group === i ? null : i)}>{m.label}<Icon name="down" size={18} /></button>
            {group === i && <ul>{[[`All: ${m.label}`, m.to], ...m.items].map(([t, to]) => <li key={t}><Link to={to}>{t}</Link></li>)}</ul>}
          </div>))}
        <div className="quick"><Link to="/team">Team</Link><Link to="/credits">Credits</Link><Link to="/faqs">FAQs</Link></div>
        <Link to="/contact" className="btn primary">Let’s Talk</Link>
      </div>
    </div>
  );
}
