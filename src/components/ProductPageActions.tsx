import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { content } from '../data/content';
import { Breadcrumbs } from './Breadcrumbs';
import './product-page-actions.css';

export function ProductPageActions({ category }: { category: string }) {
  const phone = content.contact.phone.replace(/\D/g, '');
  const whatsapp = `https://wa.me/${phone}?text=${encodeURIComponent(`Hello, I would like to enquire about ${category}.`)}`;

  return <div className="product-page-actions page-width">
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Products', to: '/products' }, { label: category }]} />
    <div className="product-page-cta-buttons">
      <Link className="button button-navy" to="/contact">Enquire now<ArrowUpRight size={18} aria-hidden="true" /></Link>
      <a className="button product-whatsapp-button" href={whatsapp} target="_blank" rel="noopener noreferrer">Connect on WhatsApp<MessageCircle size={18} aria-hidden="true" /></a>
    </div>
  </div>;
}
