import { useRef, useState } from 'react';
import { services } from '../../../shared/services.js';
import { useRoute } from '../router.jsx';
import { PageHero, Section, Todo, Social, CTA, useContent } from '../ui.jsx';

const fields = [['fullName','Full name','text',true,'name'],['email','Email address','email',true,'email'],['subject','Subject','text',true,'off'],['phone','Phone number','tel',false,'tel'],['organization','Organisation','text',false,'organization']];
function check(d) {
  const e = {};
  if ((d.fullName || '').trim().length < 2) e.fullName = 'Please enter your full name.';
  if ((d.fullName || '').trim().length > 100) e.fullName = 'Please keep this under 100 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email || '').trim())) e.email = 'Please enter a valid email address.';
  if ((d.email || '').trim().length > 160) e.email = 'Please keep this under 160 characters.';
  if ((d.subject || '').trim().length < 3) e.subject = 'Please enter a subject.';
  if ((d.subject || '').trim().length > 160) e.subject = 'Please keep this under 160 characters.';
  if (d.phone?.trim() && !/^\+?[\d\s()-]{7,30}$/.test(d.phone.trim())) e.phone = 'Please enter a valid phone number.';
  if (!d.service) e.service = 'Please choose a service.';
  if ((d.description || '').trim().length < 20) e.description = 'Please enter a message of at least 20 characters.';
  if ((d.description || '').trim().length > 4000) e.description = 'Please keep this under 4000 characters.';
  return e;
}

function Form() {
  const { query } = useRoute();
  const [errors, setErrors] = useState({}), [state, setState] = useState('idle'), [message, setMessage] = useState(''), [successMessage, setSuccessMessage] = useState('');
  const started = useRef(Date.now()), submitting = useRef(false);
  const wanted = services.find(s => s.slug === new URLSearchParams(query).get('service'))?.title || '';
  async function submit(ev) {
    ev.preventDefault();
    if (submitting.current) return;
    const form = ev.currentTarget, data = Object.fromEntries(new FormData(form));
    const e = check(data); setErrors(e); setMessage('');
    if (Object.keys(e).length) { setState('idle'); form.elements[Object.keys(e)[0]].focus(); return; }
    submitting.current = true;
    setState('sending');
    try {
      const res = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, elapsed: Date.now() - started.current }), signal: AbortSignal.timeout(15000) });
      const body = await res.json();
      if (!res.ok) { setErrors(body.errors || {}); throw new Error(body.message); }
      if (res.status !== 201) throw new Error();
      setSuccessMessage(body.message || 'Your enquiry was received and saved.');
      form.reset(); setState('done');
    } catch (err) {
      setState('error'); setMessage(err.name === 'Error' && err.message ? err.message : 'We could not reach the enquiry service. Your message was not sent.');
    } finally {
      submitting.current = false;
    }
  }
  if (state === 'done') return <div className="card success" role="status"><h3>{successMessage || 'Thank you. Your message has been received.'}</h3><button className="btn secondary" onClick={() => { started.current = Date.now(); setState('idle'); }}>Send another</button></div>;
  const props = n => ({ id: n, name: n, 'aria-invalid': !!errors[n], 'aria-describedby': errors[n] ? `${n}-e` : undefined });
  const err = n => errors[n] && <span className="error" id={`${n}-e`}>{errors[n]}</span>;
  return <form className="card form" onSubmit={submit} noValidate>
    {fields.map(([n, l, t, req, ac]) => <div key={n}><label htmlFor={n}>{l}{!req && <i> (optional)</i>}</label><input {...props(n)} type={t} required={req} autoComplete={ac} maxLength={{ fullName:100, email:160, subject:160, phone:30, organization:120 }[n]} />{err(n)}</div>)}
    <div><label htmlFor="service">Service required</label><select {...props('service')} required defaultValue={wanted}><option value="">Choose a service</option>{[...services.map(s => s.title), 'Not sure yet'].map(s => <option key={s}>{s}</option>)}</select>{err('service')}</div>
    <div><label htmlFor="budget">Project budget<i> (optional)</i></label><input {...props('budget')} maxLength="60" />{err('budget')}</div>
    <div className="full"><label htmlFor="description">Message</label><textarea {...props('description')} rows="6" maxLength="4000" required />{err('description')}</div>
    <div className="hp" aria-hidden="true"><label htmlFor="website">Leave this empty</label><input id="website" name="website" tabIndex="-1" autoComplete="off" /></div>
    <div className="full"><button className="btn primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
      <p className="note">We use these details to respond to your enquiry. See our Privacy Policy.</p>
      <p className="error" role="alert">{message}</p></div>
  </form>;
}

export default function Contact() {
  const { company } = useContent();
  return <>
    <PageHero label="Contact" title="Tell us what you want to build." intro="Share a few details about your project. A rough idea is a perfectly good start." />
    <Section><div className="contact">
      <aside><h2>Contact details</h2><dl>
        <div><dt>Email</dt><dd>{company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : <Todo>business email</Todo>}</dd></div>
        <div><dt>Phone</dt><dd>{company.phone ? <a href={`tel:${company.phone.replace(/[^\d+]/g, '')}`}>{company.phone}</a> : <Todo>business phone</Todo>}</dd></div>
        {company.location && <div><dt>Location</dt><dd>{company.location}</dd></div>}
        <div><dt>Social</dt><dd>{company.social?.length ? <Social list={company.social} /> : <Todo>social links</Todo>}</dd></div>
      </dl></aside>
      <Form />
    </div></Section>
    <CTA title="Still exploring?" text="Read the common questions, or send us a short note above." button="Contact us" />
  </>;
}
