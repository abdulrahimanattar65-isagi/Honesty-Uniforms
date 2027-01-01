import { WhatsAppIcon } from './WhatsAppIcon';
import { useState, type FormEvent, type InvalidEvent } from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { categories, content, mapLink } from '../data/content';
import './contact-enquiry.css';
const PHONE_PATTERN = String.raw`\+?[0-9][0-9\s\(\)\-]{6,18}[0-9]`;

export function ContactEnquiry() {
  const c = content.contact;
  const [errors, setErrors] = useState<Record<string, string>>({});
  function invalid(event: InvalidEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    setErrors(previous => ({ ...previous, [input.name]: input.validationMessage }));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const details = new FormData(event.currentTarget);
    const fields = [
      ['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'],
      ['company', 'Company / institution'], ['uniformType', 'Uniform type'],
      ['quantity', 'Order quantity'], ['query', 'Message'],
    ];
    const lines = fields.flatMap(([key, label]) => {
      const value = String(details.get(key) ?? '').trim();
      return value ? [`${label}: ${value}`] : [];
    });
    const message = ['Hello Honesty Uniforms, I would like to enquire about uniforms.', '', ...lines].join('\n');
    const phone = c.phone.replace(/\D/g, '');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }
  return <section className="contact-still-life" id="enquiry" aria-labelledby="contact-heading">
    <div className="contact-scene">
      <div className="contact-scene-inner"><div className="contact-scene-copy">
        <h2 id="contact-heading">{c.heading}</h2>
        <p className="contact-scene-intro">Let us create uniforms that reflect your identity.<br />Send an enquiry, write an email or give us a call.</p>
        <div className="contact-scene-details">
          <div className="contact-address"><h3><MapPin size={17} strokeWidth={1.7} aria-hidden="true" />Address</h3><a href={mapLink} target="_blank" rel="noopener noreferrer">{c.address}</a></div>
          <div><h3><Phone size={17} strokeWidth={1.7} aria-hidden="true" />Phone</h3><a href={c.phoneHref}>{c.phone}</a></div>
          <div className="contact-emails"><h3><Mail size={17} strokeWidth={1.7} aria-hidden="true" />Email</h3>{c.email.trim().split(/\s+/).map(email => <a key={email} className="contact-email" href={`mailto:${email}`}>{email}</a>)}</div>
        </div>
      </div></div>
      <img className="contact-corner-image" src="/assets/images/contact-folded-polo-shirts-sewing-accessories.png" alt="Folded polo shirts with thread spools, pins and measuring tape" width="1748" height="900" loading="lazy" />
    </div>
    <div className="contact-form-wrap">
      <div className="contact-form-title"><h2 id="enquiry-form-heading">Get In Touch</h2><span aria-hidden="true" /><p>Tell us a little about your uniform requirements.<br />We would love to help you find the perfect fit for your team.</p></div>
      <form className="enquiry-form" onSubmit={submit} aria-labelledby="enquiry-form-heading">
        {[{ name: 'name', label: c.fields[0], type: 'text', autocomplete: 'name', placeholder: 'Your name' }, { name: 'email', label: c.fields[1], type: 'email', autocomplete: 'email', placeholder: 'you@company.com' }, { name: 'phone', label: c.fields[2], type: 'tel', autocomplete: 'tel', placeholder: '+91 98765 43210' }, { name: 'company', label: 'Company / institution', type: 'text', autocomplete: 'organization', placeholder: 'Company or institution' }].map(field => <div className="form-field" key={field.name}>
          <label htmlFor={`enquiry-${field.name}`}>{field.label}</label>
          <input id={`enquiry-${field.name}`} name={field.name} type={field.type} autoComplete={field.autocomplete} placeholder={field.placeholder} required={field.name !== 'company'} minLength={field.name === 'name' ? 2 : undefined} pattern={field.name === 'phone' ? PHONE_PATTERN : undefined} aria-invalid={!!errors[field.name]} aria-describedby={errors[field.name] ? `error-${field.name}` : undefined} onInvalid={invalid} onChange={() => setErrors(previous => ({ ...previous, [field.name]: '' }))} />
          {errors[field.name] && <p className="field-error" id={`error-${field.name}`} role="alert">{errors[field.name]}</p>}
        </div>)}
        <div className="form-field"><label htmlFor="enquiry-uniform">Uniform type</label><select id="enquiry-uniform" name="uniformType" defaultValue=""><option value="" disabled>Select uniform type</option>{categories.map(category => <option key={category.slug} value={category.name}>{category.name}</option>)}<option value="Other">Other / help me choose</option></select></div>
        <div className="form-field"><label htmlFor="enquiry-quantity">Order quantity</label><select id="enquiry-quantity" name="quantity" defaultValue=""><option value="" disabled>Estimated quantity</option><option>Under 50</option><option>50–100</option><option>101–500</option><option>500+</option><option>Not sure yet</option></select></div>
        <div className="form-field form-field-message"><label htmlFor="enquiry-query">Message</label><textarea id="enquiry-query" name="query" placeholder="Tell us about your requirements, preferred styles and timeline…" rows={5} /></div>
        <button type="submit" className="button button-whatsapp"><WhatsAppIcon />{c.button}<ArrowRight size={18} aria-hidden="true" /></button>
      </form>
    </div>
  </section>;
}
