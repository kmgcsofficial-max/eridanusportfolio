import { createContext, useContext, useEffect, useRef } from 'react';
import { Link } from './router.jsx';

export const Content = createContext(null);
export const useContent = () => useContext(Content);

const paths = {
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16', pen: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  window: 'M3 5h18v14H3zM3 9h18M6 7h.01', server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
  link: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  mobile: 'M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2',
  search: 'M11 19a8 8 0 110-16 8 8 0 010 16zM17 17l4 4',
  game: 'M6 9h12a4 4 0 013.8 5.2l-1 3a2 2 0 01-3.3.8L15 15H9l-2.5 3a2 2 0 01-3.3-.8l-1-3A4 4 0 016 9zM7 11v4M5 13h4M16 12h.01M18 14h.01',
  arrow: 'M5 12h14M13 6l6 6-6 6', down: 'M6 9l6 6 6-6'
};
export const Icon = ({ name, size = 22 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;

export const Mark = () => <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><path d="M23 7C9 6 8 15 16 16s7 10-7 9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><circle cx="24" cy="23" r="3" fill="#8B5CF6" /></svg>;

export const Button = ({ to, kind = 'primary', children }) => <Link to={to} className={`btn ${kind}`}>{children}<Icon name="arrow" size={18} /></Link>;
export const Arrow = ({ to, children }) => <Link to={to} className="arrow"><span>{children}</span><Icon name="arrow" size={16} /></Link>;
export const Todo = ({ children }) => <span className="todo"><b>To be supplied:</b> {children}</span>;

const scenes = {
  'about us': 'grid', 'who we are': 'river', 'company overview': 'network', 'our story': 'river',
  direction: 'prism', values: 'cube', audience: 'orbit',
  services: 'cube', categories: 'grid', 'all services': 'orbit', offer: 'browser',
  problems: 'signal', features: 'pulse', 'why eridanus': 'prism',
  expertise: 'orbit', technology: 'orbit', 'technologies used': 'network',
  'relevant technologies': 'network', process: 'flow', delivery: 'flow', approach: 'flow',
  'our work': 'browser', portfolio: 'browser', projects: 'browser', 'case studies': 'river',
  people: 'network', 'our team': 'network', members: 'network', founder: 'orbit',
  'founder & leadership': 'orbit', contributors: 'network', 'our people': 'network',
  contributions: 'flow', 'project credits': 'browser', 'by project': 'browser',
  milestones: 'signal', achievements: 'signal', highlights: 'signal',
  feedback: 'quote', 'what clients say': 'quote', faqs: 'pulse',
  'common questions': 'pulse', 'service questions': 'pulse', 'contact details': 'phone',
  contact: 'phone', 'special thanks': 'quote', 'with gratitude': 'quote'
};

const sceneFor = (label, title) => {
  const key = (label || title || '').trim().toLowerCase();
  if (scenes[key]) return scenes[key];
  if (key.includes('technology') || key.includes('tool')) return 'orbit';
  if (key.includes('project') || key.includes('gallery')) return 'browser';
  if (key.includes('people') || key.includes('team') || key.includes('contributor')) return 'network';
  if (key.includes('question') || key.includes('faq')) return 'pulse';
  return 'prism';
};

export function SceneVisual({ kind }) {
  return <div className={`section-scene scene-${kind}`} aria-hidden="true">
    <i className="scene-ring scene-ring-one" /><i className="scene-ring scene-ring-two" />
    <i className="scene-core" /><i className="scene-node scene-node-one" />
    <i className="scene-node scene-node-two" /><i className="scene-trail" />
  </div>;
}

// Content is visible by default; it is only hidden once JS knows it can reveal it.
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div', onPointerEnter, onPointerLeave }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('enter'); return; }
    el.classList.add('wait');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('enter'); el.classList.remove('wait'); io.disconnect(); } }, { rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={className} style={{ '--d': `${delay}ms` }} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>{children}</Tag>;
}

export const Section = ({ id, label, title, intro, tone = '', children }) => (
  <section id={id} className={`section ${tone}`}>
    <SceneVisual kind={sceneFor(label, title)} />
    <div className="wrap">
      {title && <Reveal className="head">{label && <p className="label">{label}</p>}<h2>{title}</h2>{intro && <p className="lead">{intro}</p>}</Reveal>}
      {children}
    </div>
  </section>
);
export const PageHero = ({ label, title, intro, children }) => (
  <header className="pagehero">
    <SceneVisual kind={sceneFor(label, title)} />
    <div className="wrap"><Reveal><p className="label">{label}</p><h1>{title}</h1>{intro && <p className="lead">{intro}</p>}{children}</Reveal></div>
  </header>
);
export const CTA = ({ title = 'Have an idea? Let’s make it real.', text = 'Tell us what you want to build and we will talk it through.', button = 'Let’s Talk' }) => (
  <section className="section cta-section">
    <SceneVisual kind="launch" />
    <div className="wrap"><Reveal className="cta"><h2>{title}</h2><p>{text}</p><Button to="/contact">{button}</Button></Reveal></div>
  </section>
);
export const Empty = ({ title, children, action }) => <Reveal className="empty"><Mark /><h3>{title}</h3><p>{children}</p>{action}</Reveal>;

export const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
export const Avatar = ({ m, large }) => m.photo
  ? <img className={`avatar ${large ? 'large' : ''}`} src={m.photo} alt={`Portrait of ${m.name}`} loading="lazy" width="400" height="400" />
  : <div className={`avatar initials ${large ? 'large' : ''}`} aria-hidden="true">{initials(m.name)}</div>;
export const Tags = ({ list }) => list?.length ? <ul className="tags">{list.map(t => <li key={t}>{t}</li>)}</ul> : null;
export const safeUrl = u => /^(https?:|mailto:|tel:)/i.test(u || '') ? u : undefined;
const socialIcons = {
  instagram: <svg className="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" /></svg>,
  youtube: <svg className="social-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" /></svg>,
  linkedin: <svg className="social-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM8 19H5V9h3v10ZM6.5 7.7a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58V19h-3V9h2.88v1.37h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6V19Z" /></svg>
};
const SocialIcon = ({ label }) => socialIcons[label.toLowerCase()];
export const Social = ({ list }) => list?.length ? <ul className="social-links">{list.filter(s => safeUrl(s.url)).map(s => <li key={s.url}><a className="social-link" href={s.url} target="_blank" rel="noopener noreferrer"><SocialIcon label={s.label} /><span>{s.label}</span></a></li>)}</ul> : null;
