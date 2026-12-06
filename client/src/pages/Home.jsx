import { reasons, faqs } from '../../../shared/services.js';
import { activeTeam } from '../../../shared/credits.js';
import { Button, Section, Reveal, CTA, Empty, Arrow, Tags, useContent } from '../ui.jsx';
import { ServiceGrid, Steps, ProjectGrid, MemberGrid, Faq } from '../cards.jsx';
import HeroVisual from '../HeroVisual.jsx';

export default function Home() {
  const { members, projects, expertise, achievements, testimonials } = useContent();
  const pick = list => { const f = list.filter(x => x.featured); return (f.length ? f : list).slice(0, 4); };
  const team = activeTeam(members)
    .filter(member => member.featured || ['rajavarman', 'balamurali'].includes(member.slug))
    .slice(0, 4);
  return <>
    <header className="hero"><div className="wrap hero-grid">
      <div className="hero-copy">
        <p className="label rise">Freelancing &amp; digital services agency</p>
        <h1 className="rise"><span>Turning ideas</span><strong>into digital<br /><em>reality.</em></strong></h1>
        <p className="lead rise">Eridanus Technology creates digital experiences and technology solutions for businesses, startups, students and educational institutions.</p>
        <div className="actions rise"><Button to="/contact">Let’s Talk</Button><Button to="/portfolio" kind="secondary">Explore Our Work</Button></div>
      </div>
      <HeroVisual />
    </div></header>

    <Section tone="soft"><div className="split">
      <Reveal><p className="label">Who we are</p><h2>A digital partner for ideas of every size.</h2></Reveal>
      <Reveal delay={100}><p className="big">We design and build websites, web applications, backends, APIs and 3D visuals, and support academic projects.</p><p>We work with small businesses, entrepreneurs, students, institutions, and anyone with a digital problem to solve.</p><Arrow to="/about">More about us</Arrow></Reveal>
    </div></Section>

    <Section label="Services" title="What we can do for you"><ServiceGrid /></Section>

    <Section tone="dark" label="Why Eridanus" title="Why choose us"><div className="reasons">{reasons.map(([t, d], i) => <Reveal key={t} delay={(i % 3) * 70}><h3>{t}</h3><p>{d}</p></Reveal>)}</div></Section>

    {expertise.length > 0 && <Section label="Expertise" title="Tools we work with"><div className="grid">{expertise.map(e => <Reveal key={e.category} className="card"><h3>{e.category}</h3><Tags list={e.tools} /></Reveal>)}</div></Section>}

    <Section label="Process" title="How we work"><Steps /></Section>

    <Section tone="soft" label="Our work" title="Featured projects">{projects.length
      ? <><ProjectGrid list={pick(projects)} /><Arrow to="/portfolio">All projects</Arrow></>
      : <Empty title="Projects are on the way" action={<Button to="/contact" kind="dark">Start a project with us</Button>}>We only show genuine work. Published projects will appear here.</Empty>}</Section>

    {team.length > 0 && <Section label="People" title="Meet our team"><MemberGrid list={team} /><Arrow to="/team">The full team</Arrow></Section>}
    {achievements.length > 0 && <Section label="Milestones" title="Achievements"><div className="grid">{achievements.map(a => <Reveal key={a.title} className="card"><h3>{a.title}</h3><p>{a.text}</p></Reveal>)}</div></Section>}
    {testimonials.length > 0 && <Section label="Feedback" title="What clients say"><div className="grid">{testimonials.map(t => <Reveal key={t.quote} className="card"><blockquote>{t.quote}</blockquote><p className="role">{t.name}</p></Reveal>)}</div></Section>}

    <Section label="FAQs" title="Common questions"><Faq list={faqs.slice(0, 4)} /><Arrow to="/faqs">All FAQs</Arrow></Section>
    <CTA title="Let’s talk about your idea." />
  </>;
}
