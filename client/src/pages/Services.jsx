import { services, faqs } from '../../../shared/services.js';
import { PageHero, Section, Reveal, CTA, Button, Todo, Tags, Arrow, useContent } from '../ui.jsx';
import { ServiceGrid, Steps, Faq } from '../cards.jsx';

export function Services() {
  const { expertise } = useContent();
  const groups = [['Web & Mobile',['web-development','mobile-app-development']],['Search Visibility',['seo']],['3D & Games',['3d-modelling','game-development']],['College Projects',['academic-project-development']]];
  return <>
    <PageHero label="Services" title="Focused services, built around your goal." intro="Pick one, or combine several. We scope each project around what you actually need." />
    <Section label="Categories" title="Where we help"><div className="grid">{groups.map(([g, slugs]) => <Reveal key={g} className="card"><h3>{g}</h3><ul className="plain">{slugs.map(s => <li key={s}><Arrow to={`/services/${s}`}>{services.find(x => x.slug === s).title}</Arrow></li>)}</ul></Reveal>)}</div></Section>
    <Section tone="soft" label="All services" title="Explore each service"><ServiceGrid /></Section>
    <Section label="Delivery" title="How we deliver"><Steps /></Section>
    <Section tone="soft" label="Technology" title="Technologies used">{expertise.length ? <div className="grid">{expertise.map(e => <div key={e.category} className="card"><h3>{e.category}</h3><Tags list={e.tools} /></div>)}</div> : <p><Todo>the confirmed technology list (expertise)</Todo></p>}</Section>
    <Section label="FAQs" title="Service questions"><Faq list={faqs.filter(f => ['Services','Project Development','Pricing and Payments','Delivery and Timelines'].includes(f.category))} /></Section>
    <CTA title="Ready to scope your project?" button="Request a Project" />
  </>;
}

export function ServiceDetail({ s }) {
  const { expertise } = useContent();
  const tech = expertise.filter(e => e.services?.includes(s.slug)).flatMap(e => e.tools);
  return <>
    <PageHero label="Service" title={s.title} intro={s.intro}><div className="actions"><Button to={`/contact?service=${s.slug}`}>Enquire about this</Button></div></PageHero>
    <Section tone="soft" label="Problems" title="What it solves"><ul className="rows">{s.problems.map(p => <Reveal as="li" key={p}>{p}</Reveal>)}</ul></Section>
    <Section label="Offer" title="What we offer"><div className="grid">{s.offer.map((o, i) => <Reveal key={o} delay={i * 70} className="card"><h3>{o}</h3></Reveal>)}</div></Section>
    <Section tone="dark" label="Features" title="Key features"><div className="reasons">{s.features.map(f => <Reveal key={f}><h3>{f}</h3></Reveal>)}</div></Section>
    <Section label="Approach" title="Our approach"><Steps /></Section>
    <Section tone="soft" label="Technology" title="Relevant technologies">{tech.length ? <Tags list={tech} /> : <p>Tools are agreed with you during scoping.</p>}</Section>
    <CTA title="Let’s discuss your project." button="Send an Enquiry" />
  </>;
}
