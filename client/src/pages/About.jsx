import { PageHero, Section, Reveal, CTA, Todo, useContent } from '../ui.jsx';
import { ServiceGrid, Steps } from '../cards.jsx';
import FounderFeature from './FounderFeature.jsx';

const values = [['Clarity','Plain language and no surprises.'],['Craft','Care in the details people notice and the ones they don’t.'],['Respect','For your time, your goals and everyone who contributes.'],['Honesty','We say what we can do, and what we can’t.']];
const audience = ['Small businesses','Startups and entrepreneurs','Students and college students','Educational institutions','Individuals and organisations'];

export default function About() {
  const { company, members } = useContent();
  const founder = members.find(m => m.slug === company.founderId);
  return <>
    <PageHero label="About us" title="Technology work, explained clearly and built with care." intro="Eridanus Technology is a freelancing and digital services agency." />
    <Section id="overview" label="Company overview" title="Who we are"><Reveal><p className="big narrow">We create digital experiences and provide technology solutions for businesses, startups, students and educational institutions.</p></Reveal></Section>
    <Section id="story" tone="soft" label="Our story" title="How we started"><p className="narrow">{company.story || <Todo>the company story (company.story)</Todo>}</p></Section>
    <Section id="mission" label="Direction" title="Mission & vision"><div className="grid two">
      <Reveal className="card"><h3>Our mission</h3><p>{company.mission || 'To transform ideas into impactful digital solutions through creativity, innovation and accessible technology.'}</p></Reveal>
      <Reveal className="card" delay={80}><h3>Our vision</h3><p>{company.vision || 'To become a trusted digital technology brand inspiring innovation and empowering the next generation of creators.'}</p></Reveal>
    </div></Section>
    <Section tone="soft" label="Values" title="What we hold to"><div className="grid four">{values.map(([t, d], i) => <Reveal key={t} delay={i * 60} className="card"><h3>{t}</h3><p>{d}</p></Reveal>)}</div></Section>
    <Section label="Services" title="What we do"><ServiceGrid /></Section>
    <Section tone="soft" label="Audience" title="Who we serve"><ul className="rows">{audience.map(a => <Reveal as="li" key={a}>{a}</Reveal>)}</ul></Section>
    <FounderFeature founder={founder} />
    <Section tone="soft" label="Approach" title="How we approach projects"><Steps /></Section>
    <CTA />
  </>;
}
