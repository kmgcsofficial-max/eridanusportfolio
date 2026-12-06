import { useState } from 'react';
import { PageHero, Section, Reveal, CTA, Empty, Button, Tags, Avatar, Arrow, safeUrl, useContent } from '../ui.jsx';
import { ProjectGrid } from '../cards.jsx';

export function Portfolio() {
  const { projects } = useContent();
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(projects.map(p => p.category).filter(Boolean))];
  const shown = projects.filter(p => cat === 'All' || p.category === cat);
  const studies = projects.filter(p => p.caseStudy);
  return <>
    <PageHero label="Our work" title="Real projects, honestly presented." intro="A look at what we have built and who contributed to it." />
    <Section label="Portfolio" title="Projects">{projects.length ? <>
      <div className="filters" role="group" aria-label="Filter by category">{cats.map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>
      <ProjectGrid key={cat} list={shown} /></>
      : <Empty title="No published projects yet" action={<Button to="/contact" kind="dark">Be one of the first</Button>}>Projects will appear here once they are ready to share.</Empty>}</Section>
    <Section id="case-studies" tone="soft" label="Case studies" title="Deeper looks">{studies.length ? <ProjectGrid list={studies} /> : <Empty title="Case studies coming soon">Detailed write-ups will be published here.</Empty>}</Section>
    <CTA />
  </>;
}

export function ProjectDetail({ p }) {
  const { members } = useContent();
  const people = (p.contributors || []).map(c => ({ ...c, m: members.find(m => m.slug === c.member) })).filter(c => c.m);
  return <>
    <PageHero label={p.category || 'Project'} title={p.name} intro={p.description}>{safeUrl(p.url) && <div className="actions"><a className="btn dark" href={p.url} target="_blank" rel="noopener noreferrer">Visit project</a></div>}</PageHero>
    {p.cover && <div className="wrap"><Reveal><img className="banner" src={p.cover} alt={`Cover of ${p.name}`} /></Reveal></div>}
    {[['Objective', p.objective], ['Challenges', p.challenges], ['Solution', p.solution]].filter(x => x[1]).map(([t, v]) => <Section key={t} title={t}><p className="big narrow">{v}</p></Section>)}
    {p.gallery?.length > 0 && <Section title="Gallery"><div className="grid two">{p.gallery.map((g, i) => <Reveal key={g}><img className="banner" src={g} alt={`${p.name}, image ${i + 1}`} loading="lazy" /></Reveal>)}</div></Section>}
    {p.technologies?.length > 0 && <Section tone="soft" title="Technologies used"><Tags list={p.technologies} /></Section>}
    {people.length > 0 && <Section title="Contributors"><div className="grid">{people.map(c => <div className="card member" key={c.member}><Avatar m={c.m} /><h3>{c.m.name}</h3><p>{c.responsibility}</p><Arrow to={`/team/${c.m.slug}`}>View profile</Arrow></div>)}</div></Section>}
    <CTA />
  </>;
}
