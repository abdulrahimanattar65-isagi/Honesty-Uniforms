import { WhatsAppIcon } from './WhatsAppIcon';
import { Phone } from 'lucide-react';
import { content } from '../data/content';
import './whatsapp-button.css';

export function WhatsAppButton() {
  const phone = content.contact.phone.replace(/\D/g, '');
  return <><a className="call-float" href={content.contact.phoneHref} aria-label={`Call Honesty Uniforms at ${content.contact.phone}`} title={`Call ${content.contact.phone}`}><Phone size={27} aria-hidden="true" /></a><a className="whatsapp-float" href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" aria-label={`Chat on WhatsApp at ${content.contact.phone} (opens in a new tab)`} title="Chat with us on WhatsApp">
    <WhatsAppIcon size={30} />
  </a></>;
}
