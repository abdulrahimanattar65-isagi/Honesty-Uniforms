import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './products-banner.css';

type ProductsBannerProps = {
  title?: string;
  illustration?: string;
  illustrationAlt?: string;
};

export function ProductsBanner({
  title = 'Products',
  illustration = '/assets/images/products-uniform-store-illustration.png',
  illustrationAlt = 'Uniform display featuring healthcare, hospitality, industrial and corporate workwear',
}: ProductsBannerProps) {
  return <header className="products-banner">
    <div className="products-banner-inner">
      <div className="products-banner-copy">
        <h1>{title}</h1>
        <nav aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{title}</span>
        </nav>
      </div>
      <div className={`products-banner-illustration${title === 'FAQs' ? ' faq-banner-illustration' : ''}${title === 'Contact Us' ? ' contact-banner-illustration' : ''}`}>
        <img src={illustration} alt={illustrationAlt} width="1672" height="941" />
      </div>
    </div>
  </header>;
}
