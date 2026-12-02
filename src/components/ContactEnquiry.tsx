import { useEffect, useRef, useState, type FormEvent, type InvalidEvent } from 'react';
import { ArrowUpRight, Check, LoaderCircle, Mail, MapPin, Phone } from 'lucide-react';
import { categories, content, mapLink } from '../data/content';
import './contact-enquiry.css';
const PHONE_PATTERN = String.raw`\+?[0-9][0-9\s\(\)\-]{6,18}[0-9]`;

export function ContactEnquiry() {
  const c = content.contact;
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 599px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 599px)');
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const endpoint = import.meta.env?.VITE_ENQUIRY_ENDPOINT?.trim() || '';
  const unavailable = 'Enquiry submission is not connected. Please call or email us.';
  function invalid(event: InvalidEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    setErrors(previous => ({ ...previous, [input.name]: input.validationMessage }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSent(false); setStatus('');
    if (!form.current?.reportValidity()) return;
    if (!endpoint) { setStatus(unavailable); return; }
    setSubmitting(true);
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error('delivery');
      setSent(true); setStatus('Enquiry sent.'); form.current.reset(); setErrors({});
    } catch { setStatus('Enquiry was not sent. Please call or email us.'); }
    finally { setSubmitting(false); }
  }
  return <section className="contact-still-life" id="enquiry" aria-labelledby="contact-heading">
    <div className="contact-scene">
      <div className="contact-scene-inner"><div className="contact-scene-copy">
        <h2 id="contact-heading">{c.heading}</h2>
        <p className="contact-scene-intro">Let us create uniforms that reflect your identity.<br />Send an enquiry, write an email or give us a call.</p>
        <div className="contact-scene-details">
          <div className="contact-address"><h3><MapPin size={17} strokeWidth={1.7} aria-hidden="true" />Address</h3><a href={mapLink} target="_blank" rel="noopener noreferrer">{c.address}</a></div>
          <div><h3><Phone size={17} strokeWidth={1.7} aria-hidden="true" />Phone</h3><a href={c.phoneHref}>{c.phone}</a></div>
          <div><h3><Mail size={17} strokeWidth={1.7} aria-hidden="true" />Email</h3><a className="contact-email" href={`mailto:${c.email}`} aria-label={c.email}><span className="contact-email-local">{c.email.split('@')[0]}@</span><span className="contact-email-domain">{c.email.split('@')[1]}</span></a></div>
        </div>
      </div></div>
      <img className="contact-corner-image" src="/assets/images/contact-folded-polo-shirts-sewing-accessories.png" alt="Folded polo shirts with thread spools, pins and measuring tape" width="1748" height="900" loading="lazy" />
    </div>
    <div className="contact-form-wrap">
      <div className="contact-form-title"><h2 id="enquiry-form-heading">Get In Touch</h2><span aria-hidden="true" /><p>Tell us a little about your uniform requirements.<br />We would love to help you find the perfect fit for your team.</p></div>
      <form ref={form} className="enquiry-form" onSubmit={submit} aria-labelledby="enquiry-form-heading" aria-busy={submitting}>
        {[{ name: 'name', label: c.fields[0], type: 'text', autocomplete: 'name', placeholder: 'Your name' }, { name: 'email', label: c.fields[1], type: 'email', autocomplete: 'email', placeholder: 'you@company.com' }, { name: 'phone', label: c.fields[2], type: 'tel', autocomplete: 'tel', placeholder: '+91 98765 43210' }, { name: 'company', label: 'Company / institution', type: 'text', autocomplete: 'organization', placeholder: 'Company or institution' }].filter(field => !compact || field.name === 'name' || field.name === 'phone').map(field => <div className="form-field" key={field.name}>
          <label htmlFor={`enquiry-${field.name}`}>{field.label}</label>
          <input id={`enquiry-${field.name}`} name={field.name} type={field.type} autoComplete={field.autocomplete} placeholder={field.placeholder} required={field.name !== 'company'} minLength={field.name === 'name' ? 2 : undefined} pattern={field.name === 'phone' ? PHONE_PATTERN : undefined} aria-invalid={!!errors[field.name]} aria-describedby={errors[field.name] ? `error-${field.name}` : undefined} onInvalid={invalid} onChange={() => setErrors(previous => ({ ...previous, [field.name]: '' }))} />
          {errors[field.name] && <p className="field-error" id={`error-${field.name}`} role="alert">{errors[field.name]}</p>}
        </div>)}
        {!compact && <><div className="form-field"><label htmlFor="enquiry-uniform">Uniform type</label><select id="enquiry-uniform" name="uniformType" defaultValue=""><option value="" disabled>Select uniform type</option>{categories.map(category => <option key={category.slug} value={category.name}>{category.name}</option>)}<option value="Other">Other / help me choose</option></select></div>
        <div className="form-field"><label htmlFor="enquiry-quantity">Order quantity</label><select id="enquiry-quantity" name="quantity" defaultValue=""><option value="" disabled>Estimated quantity</option><option>Under 50</option><option>50–100</option><option>101–500</option><option>500+</option><option>Not sure yet</option></select></div></>}
        <div className="form-field form-field-message"><label htmlFor="enquiry-query">Message</label><textarea id="enquiry-query" name="query" placeholder="Tell us about your requirements, preferred styles and timeline…" rows={5} /></div>
        {!endpoint && <p className="form-integration-note" id="enquiry-backend">{unavailable}</p>}
        <button type="submit" disabled={submitting} className="button button-navy" aria-describedby={!endpoint ? 'enquiry-backend' : undefined}>{submitting ? 'Sending…' : 'Send enquiry'}{submitting ? <LoaderCircle className="spinner" size={16} aria-hidden="true" /> : sent ? <Check size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}</button>
        {status && <p className={`form-status ${sent ? 'is-sent' : ''}`} role="status" aria-live="polite">{status}</p>}
      </form>
    </div>
  </section>;
}
