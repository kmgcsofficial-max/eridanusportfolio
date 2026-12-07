import { services, approach, faqs } from '../../shared/services.js';
import { Link } from './router.jsx';
import { Reveal, Icon, Avatar, Tags } from './ui.jsx';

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

const TeamCards = ({ list }) => <div className="grid team-members">{list.map((m, i) => (
  <TeamMemberCard key={m.slug} member={m} delay={(i % 4) * 70} />
))}</div>;

export const MemberGrid = TeamCards;
export const TeamMemberCards = TeamCards;

function TeamMemberCard({ member: m, delay }) {
  return <Reveal as="article" delay={delay} className="team-card">
    <div className="team-card-photo"><Avatar m={m} /></div>
    <div className="team-card-content">
      <div className="team-card-heading">
        <h3>{m.name}</h3>
        <span className="team-card-status" aria-label="Active team member" />
      </div>
      <p className="team-card-role">{m.designation}</p>
      <p className="team-card-bio">{m.bio}</p>
      <div className="team-card-footer">
        <span className="team-card-department">{m.department || 'Team'}</span>
        <Link className="team-card-link" to={`/team/${m.slug}`}>
          View profile <span aria-hidden="true">+</span>
        </Link>
      </div>
    </div>
  </Reveal>;
}

export const Faq = ({ list = faqs }) => <div className="faq">{list.map(f => (
  <details key={f.q}><summary>{f.q}<i aria-hidden="true" /></summary><div><p>{f.a}</p>{f.confirm && <p className="todo"><b>To be confirmed:</b> final business policy for this answer.</p>}</div></details>))}</div>;
