import { faqs } from '../../../shared/services.js';
import { PageHero, Section, CTA, Button, Todo, Arrow, useContent } from '../ui.jsx';
import { Faq } from '../cards.jsx';

export function Faqs() {
  const cats = [...new Set(faqs.map(f => f.category))];
  return <>
    <PageHero label="FAQs" title="Questions, answered plainly." />
    <Section>{cats.map(c => <div className="faqgroup" key={c}><h2>{c}</h2><Faq list={faqs.filter(f => f.category === c)} /></div>)}</Section>
    <CTA title="Didn’t find your answer?" text="Ask us directly." button="Contact us" />
  </>;
}

// [heading, draft text, what the owner must confirm]
const legal = {
  '/privacy-policy': ['Privacy Policy', [
    ['Introduction','This policy explains how Eridanus Technology handles personal information collected through this website.','legal business name and effective date'],
    ['Information collected','The enquiry form collects your name, email address, service required and project description, plus phone number, organisation and budget if you choose to give them.'],
    ['Purpose of collection','To read and respond to your enquiry and discuss a possible project.'],
    ['Data usage','Enquiry details are used for that purpose.','any other uses, such as marketing'],
    ['Cookies','The website code sets no cookies and includes no analytics.','whether your hosting provider or later additions set cookies'],
    ['Third-party services','Fonts are loaded from Fontshare and Google Fonts, which receive technical request data such as your IP address. Enquiry details are sent through Gmail for email delivery.','hosting and database providers'],
    ['Data security','The form is validated on the server and rate limited. No method of transmission or storage is completely secure.','HTTPS and database access controls in production'],
    ['Data retention','','how long enquiries are kept'],
    ['User rights','You may ask to access, correct or delete your information, subject to applicable law.','the laws that apply, for example India’s Digital Personal Data Protection Act, 2023'],
    ['Policy updates','Changes will be published on this page.']]],
  '/terms-and-conditions': ['Terms & Conditions', [
    ['Acceptance of terms','By using this website you agree to these terms.'],
    ['Website usage','Use the website lawfully and do not attempt to disrupt it or gain unauthorised access.'],
    ['Intellectual property','Website content belongs to Eridanus Technology or its respective owners.','ownership of client deliverables'],
    ['Service agreements','Each project is governed by the terms agreed for that project.','how agreements are formalised'],
    ['Client responsibilities','Clients should provide accurate information and the materials and feedback a project needs, and hold rights to materials they supply.'],
    ['Payment terms','','amounts, advances, schedule and methods'],
    ['Project delivery','','delivery and acceptance process'],
    ['Revisions','','included revisions and charges for more'],
    ['Liability limitations','','wording reviewed by a legal professional'],
    ['Termination','','when either side may end a project'],
    ['Governing law','','governing law and jurisdiction']]],
  '/refund-policy': ['Refund & Cancellation Policy', [
    ['Introduction','This page describes cancellations and refunds for Eridanus Technology services.'],
    ['Payment conditions','','payment conditions'], ['Advance payments','','whether advances are taken and how they are treated'],
    ['Cancellation procedure','','how and with what notice to cancel'], ['Refund eligibility','','when refunds apply'],
    ['Non-refundable charges','','any non-refundable costs'], ['Refund processing','','method and timeframe'],
    ['Project-specific exceptions','Terms agreed in writing for a specific project should be read with this policy.','precedence between the two. Statutory rights are unaffected'] ]]
};
export function Legal({ path }) {
  const [title, parts] = legal[path];
  const { company } = useContent();
  return <>
    <PageHero label="Legal" title={title}><p className="draft">Draft. Not yet in effect: highlighted items need confirmation and legal review before launch.</p></PageHero>
    <Section><article className="prose">{parts.map(([h, t, c]) => <section key={h}><h2>{h}</h2>{t && <p>{t}</p>}{c && <p><Todo>{c}</Todo></p>}</section>)}
      <section><h2>Contact details</h2><p>{company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : <Todo>business email</Todo>}</p><Arrow to="/contact">Contact page</Arrow></section></article></Section>
  </>;
}
export const isLegal = p => p in legal;

export const NotFound = () => <section className="notfound"><div className="wrap"><p className="code" aria-hidden="true">4<em>0</em>4</p><h1>This stream runs dry.</h1><p className="lead">The page you were looking for isn’t here.</p><div className="actions"><Button to="/">Back to Home</Button><Button to="/contact" kind="secondary">Contact Us</Button></div></div></section>;
