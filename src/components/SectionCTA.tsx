import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './section-cta.css';

type SectionCTAProps = {
  heading: string;
  description: string;
  label?: string;
  showProducts?: boolean;
};

export function SectionCTA({ heading, description, label = 'Discuss your requirements', showProducts = false }: SectionCTAProps) {
  return <section className="section-cta page-width">
    <div className="section-cta-copy"><p className="eyebrow">Made for your team</p><h2>{heading}</h2><p className="body-copy">{description}</p></div>
    <div className="section-cta-actions">
      <Link className="button button-navy" to="/contact">{label}<ArrowUpRight size={18} aria-hidden="true" /></Link>
      {showProducts && <Link className="text-link" to="/products">Explore our uniforms<ArrowUpRight size={18} aria-hidden="true" /></Link>}
    </div>
  </section>;
}
