import { activeTeam, buildCredits } from '../../../shared/credits.js';
import { PageHero, Section, Reveal, CTA, Empty, Todo, Avatar, Tags, Social, Arrow, SceneVisual, useContent } from '../ui.jsx';
import { TeamMemberCards, ProjectGrid } from '../cards.jsx';
import FounderFeature from './FounderFeature.jsx';

export function Team() {
  const { company, members, projects } = useContent();
  const team = activeTeam(members);
  const founder = team.find(m => m.slug === company.founderId);
  const rest = team.filter(m => m !== founder);
  const skills = [...new Set(team.flatMap(m => m.skills || []))];
  const credited = buildCredits(team, projects).filter(m => m.projects.length);
  return <>
    <PageHero label="Our team" title="The people behind the work." intro="Everyone listed here helps shape what Eridanus Technology builds." />
    <FounderFeature founder={founder} />
    <Section tone="soft" label="Members" title="The team">{rest.length ? <TeamMemberCards list={rest} /> : <Empty title="Team profiles are being prepared">Member profiles will appear here as they are added.</Empty>}</Section>
    {skills.length > 0 && <Section label="Expertise" title="What our members bring"><Tags list={skills} /></Section>}
    {credited.length > 0 && <Section label="Contributions" title="Highlights"><ul className="rows">{credited.map(m => <li key={m.slug}><Arrow to={`/team/${m.slug}`}>{m.name}</Arrow><span>{m.projects.map(p => p.name).join(', ')}</span></li>)}</ul></Section>}
    <CTA title="Want to collaborate?" text="Get in touch and tell us what you have in mind." />
  </>;
}

export function Profile({ m }) {
  const { projects } = useContent();
  const mine = projects.filter(p => p.contributors?.some(c => c.member === m.slug));
  return <>
    <header className="pagehero"><SceneVisual kind="network" /><div className="wrap profile"><Avatar m={m} large /><div>
      <p className="label">{m.department || 'Contributor'}</p><h1>{m.name}</h1><p className="role">{m.designation}</p><p className="lead">{m.bio}</p>
      {m.joined && <p>Joined {m.joined}</p>}<Tags list={m.skills} /><Social list={m.social} /></div></div></header>
    {m.contribution && <Section tone="soft" title="Contribution"><p className="big narrow">{m.contribution}</p></Section>}
    {mine.length > 0 && <Section title="Projects"><ProjectGrid list={mine} /></Section>}
    <CTA />
  </>;
}

export function Credits() {
  const { members, projects, specialThanks } = useContent();
  const people = buildCredits(members, projects);
  const credited = projects.filter(p => p.contributors?.length);
  const find = s => people.find(m => m.slug === s);
  return <>
    <PageHero label="Credits" title="Every Contribution Matters." intro="Good work is shared work. This page recognises the people who help build Eridanus Technology and its projects." />
    <Section id="contributors" label="Our people" title="Contributors">{people.length ? <div className="grid">{people.map(m => <Reveal key={m.slug} className="card member">
      <Avatar m={m} /><h3>{m.name}</h3><p className="role">{m.designation}</p><p>{m.contribution}</p><Tags list={m.skills} />
      {m.projects.length > 0 && <ul className="plain">{m.projects.map(p => <li key={p.slug}><Arrow to={`/portfolio/${p.slug}`}>{p.name}</Arrow></li>)}</ul>}
      <Arrow to={`/team/${m.slug}`}>View profile</Arrow></Reveal>)}</div> : <Empty title="Credits are being collected">Contributors will be recognised here.</Empty>}</Section>
    <Section id="projects" tone="soft" label="By project" title="Project credits">{credited.length ? <div className="grid two">{credited.map(p => <Reveal key={p.slug} className="card">
      {p.cover && <img className="banner" src={p.cover} alt={`Cover of ${p.name}`} loading="lazy" />}<h3>{p.name}</h3>
      <dl>{p.contributors.filter(c => find(c.member)).map(c => <div key={c.member}><dt>{find(c.member).name}</dt><dd>{c.responsibility}</dd></div>)}</dl>
      {p.acknowledgements && <p>{p.acknowledgements}</p>}<Arrow to={`/portfolio/${p.slug}`}>View project</Arrow></Reveal>)}</div> : <Empty title="No project credits yet">Credits appear alongside published projects.</Empty>}</Section>
    {specialThanks.length > 0 && <Section label="Special thanks" title="With gratitude"><ul className="rows">{specialThanks.map(t => <li key={t.name}><b>{t.name}</b><span>{t.note}</span></li>)}</ul></Section>}
    <Section tone="dark"><Reveal><p className="quote">To everyone who has contributed an idea, a line of code, a design, a review or a word of support: thank you.</p></Reveal></Section>
    <CTA />
  </>;
}
