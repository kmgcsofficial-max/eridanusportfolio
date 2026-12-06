import { useState } from 'react';
import { services, approach, faqs } from '../../shared/services.js';
import { Link } from './router.jsx';
import { Reveal, Icon, Avatar, Tags, Arrow } from './ui.jsx';

export const ServiceGrid = () => <div className="grid">{services.map((s, i) => (
  <Reveal key={s.slug} delay={(i % 3) * 80}><Link className="card service" to={`/services/${s.slug}`}>
    <span className="icon"><Icon name={s.icon} /></span><h3>{s.title}</h3><p>{s.short}</p><span className="arrow"><span>Learn more</span><Icon name="arrow" size={16} /></span>
  </Link></Reveal>))}
  <Reveal><Link className="card ask" to="/contact"><h3>Not sure which you need?</h3><p>Describe the problem and we can talk it through.</p><span className="arrow"><span>Let’s talk</span><Icon name="arrow" size={16} /></span></Link></Reveal>
</div>;

export const Steps = ({ items = approach }) => <ol className="steps">{items.map(([t, d], i) => (
  <Reveal as="li" key={t} delay={i * 60}><span>{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></Reveal>))}</ol>;

export const ProjectGrid = ({ list }) => <div className="grid projects">{list.map((p, i) => (
  <Reveal key={p.slug} delay={(i % 3) * 80}><Link className="card project" to={`/portfolio/${p.slug}`}>
    <div className="cover">{p.cover ? <img src={p.cover} alt={`Cover of ${p.name}`} loading="lazy" width="800" height="560" /> : <span>{p.name}</span>}</div>
    <p className="label">{p.category}</p><h3>{p.name}</h3><p>{p.description}</p><Tags list={p.technologies} />
  </Link></Reveal>))}</div>;

export const MemberGrid = ({ list }) => <div className="grid members">{list.map((m, i) => (
  <Reveal key={m.slug} delay={(i % 4) * 70}><article className="card member">
    <Avatar m={m} /><h3>{m.name}</h3><p className="role">{[m.designation, m.department].filter(Boolean).join(' · ')}</p><p>{m.bio}</p><Tags list={m.skills} />
    <Arrow to={`/team/${m.slug}`}>View profile<span className="sr"> of {m.name}</span></Arrow>
  </article></Reveal>))}</div>;

export const TeamMemberCards = ({ list }) => <div className="grid team-members">{list.map((m, i) => (
  <TeamMemberCard key={m.slug} member={m} delay={(i % 4) * 70} />
))}</div>;

function TeamMemberCard({ member: m, delay }) {
  const [hovered, setHovered] = useState(false);
  const [toggleHovered, setToggleHovered] = useState(false);
  const [manualFlip, setManualFlip] = useState(null);
  const flipped = manualFlip === null ? hovered && !toggleHovered : manualFlip;
  return <Reveal
    delay={delay}
    className={`team-card${flipped ? ' is-flipped' : ''}`}
    onPointerEnter={event => { if (event.pointerType === 'mouse' && manualFlip === null) setHovered(true); }}
    onPointerLeave={event => {
      if (event.pointerType === 'mouse') {
        setHovered(false);
        setToggleHovered(false);
        setManualFlip(null);
      }
    }}
  >
    <div className="team-card-inner">
      <div className="team-card-face team-card-front">
        <Avatar m={m} />
        <h3>{m.name}</h3>
        <p>{m.bio}</p>
      </div>
      <div className="team-card-face team-card-back">
        <Avatar m={m} />
        <h3>{m.name}</h3>
        <p className="role">{m.designation}</p>
        <p className="team-card-caption">Tech stack &amp; tools</p>
        <Tags list={m.skills} />
      </div>
    </div>
    <button
      className="team-card-toggle"
      type="button"
      aria-pressed={flipped}
      aria-label={`${flipped ? 'Show introduction' : 'Show role and tech stack'} for ${m.name}`}
      onClick={() => setManualFlip(!flipped)}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setToggleHovered(true); }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') setToggleHovered(false); }}
    >{flipped ? 'Back to introduction' : 'Role & tech stack'}</button>
  </Reveal>;
}

export const Faq = ({ list = faqs }) => <div className="faq">{list.map(f => (
  <details key={f.q}><summary>{f.q}<i aria-hidden="true" /></summary><div><p>{f.a}</p>{f.confirm && <p className="todo"><b>To be confirmed:</b> final business policy for this answer.</p>}</div></details>))}</div>;
