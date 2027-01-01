import { ProductImageMarquee } from './ProductImageMarquee';
import { FittedProductImage } from './FittedProductImage';
import { SectionCTA } from './SectionCTA';
import { ArrowUpRight } from 'lucide-react';
import { content } from '../data/content';

const paragraphs = [
  'Honesty Uniforms Pvt. Ltd. is a reliable college uniform manufacturer in Hubli, North Karnataka, India, supplying high-quality uniforms for colleges, universities, training institutes, and professional institutions. We manufacture a wide range of college uniforms including shirts, trousers, blazers, lab coats, workshop uniforms, and sports uniforms designed for comfort, durability, and a professional campus appearance. Our uniforms are worn by college students, lecturers, professors, administrative staff, lab technicians, security guards, and other campus personnel, helping institutions maintain discipline and a strong institutional identity.',
  'Since every role in a college requires a different look and functionality, we manufacture customized college uniforms with different designs, fabrics, and colors for students, faculty members, staff teams, and security personnel while maintaining a consistent institutional identity. Based in Hubli, Honesty Uniforms serves major customers across North Karnataka, Goa, Maharashtra, Andhra Pradesh, and Tamil Nadu, while also supplying college uniforms across Pan India and to international clients, with sizes available for teenagers, young adults, and staff members.',
];
const collegeImages = [
  { src: '/assets/images/college-grey-yellow-uniforms.png', alt: 'Yellow and grey college uniform sets with matching waistcoats' },
  { src: '/assets/images/college-grey-red-sports-uniforms.png', alt: 'Grey and red college sports shirts with navy track pants' },
  { src: '/assets/images/college-striped-maroon-uniforms.png', alt: 'Maroon striped college shirt and kurta with coordinating trousers and waistcoat' },
  { src: '/assets/images/college-navy-maroon-uniforms.png', alt: 'Maroon and navy college uniforms with matching waistcoats' },
];
const additionalCollegeImages = [
  { src: '/assets/images/college-supplied-1.png', alt: 'Students wearing cream shirts and kurtas with grey checked waistcoats and trousers' },
  { src: '/assets/images/college-supplied-2.png', alt: 'Students wearing maroon shirts and kurtas with navy patterned waistcoats and trousers' },
  { src: '/assets/images/college-supplied-3.png', alt: 'Students wearing striped shirts and a kurta with maroon trousers and waistcoat, carrying blue backpacks' },
  { src: '/assets/images/college-supplied-4.png', alt: 'Students wearing pink and white college sports polo shirts with navy track pants' },
  { src: '/assets/images/college-supplied-5.png', alt: 'Students wearing grey and red college sports polo shirts with navy track pants' },
  { src: '/assets/images/college-supplied-6.png', alt: 'Student wearing a yellow striped shirt with a navy waistcoat and trousers' },
  { src: '/assets/images/college-supplied-7.png', alt: 'Students wearing checked shirts and a kurta with dark waistcoats and trousers' },
];
const mixedCollegeImages = additionalCollegeImages.flatMap((image, index) => collegeImages[index] ? [collegeImages[index], image] : [image]);
const collegeTopImage = additionalCollegeImages[2];
const blazerImages = [
  { src: '/assets/images/college-blazers-1.png', alt: 'Students in matching navy college blazers and light blue shirts' },
  { src: '/assets/images/college-blazers-2.png', alt: 'Beige college blazers with white shirts, dark ties and black trousers' },
  { src: '/assets/images/college-blazers-3.png', alt: 'Navy college waistcoats with mint green shirts and matching trousers' },
  { src: '/assets/images/college-blazers-4.png', alt: 'Side view of an olive college blazer with black trousers' },
  { src: '/assets/images/college-blazers-5.png', alt: 'Back view of a tailored navy college blazer and trousers' },
  { src: '/assets/images/college-blazers-6.png', alt: 'Purple college blazer with matching tie and embroidered crest' },
  { src: '/assets/images/college-blazers-7.png', alt: 'Burgundy college blazer with matching tie and white embroidered crest' },
  { src: '/assets/images/college-blazers-8.png', alt: 'Matching navy college blazers with yellow piping and embroidered crests' },
  { src: '/assets/images/college-blazers-9.png', alt: 'Side view of a navy college blazer with an embroidered crest' },
  { src: '/assets/images/college-blazers-10.png', alt: 'Navy and burgundy striped college blazers with yellow piping' },
];
const collection = [
  { title: 'Blazers', text: 'Formal blazers that add a polished and professional look to the college uniform.', image: blazerImages[0].src },
  { title: 'Sports Uniforms', text: 'Lightweight and breathable uniforms designed for sports and physical activities. They allow flexibility and comfort for active performance.', image: collegeImages[1].src },
  { title: 'Ethnic Uniform Set', text: 'Traditional uniform sets designed to give students an elegant and professional look.', image: collegeImages[0].src },
  { title: 'Striped College Uniforms', text: 'Coordinated striped shirts and kurtas with maroon accents for a smart campus identity.', image: collegeImages[2].src },
  { title: 'Waistcoat Uniform Sets', text: 'Matching navy waistcoats and maroon shirts or kurtas for a polished college appearance.', image: collegeImages[3].src },
];

export function CollegeUniforms() {
  const phone = content.contact.phone.replace(/\D/g, '');
  const whatsapp = `https://wa.me/${phone}?text=${encodeURIComponent('Hello, I would like to enquire about college uniforms.')}`;
  return <div className="college-detail">
    <section className="college-introduction page-width section-space"><div className="college-intro-photo" data-mask="bottom"><img src={collegeTopImage.src} alt={collegeTopImage.alt} width="1600" height="2400" /></div><div><p className="eyebrow" data-reveal>College Uniforms</p><h2 data-reveal>College Uniforms: Crafted for Confidence and Identity</h2>{paragraphs.map(text => <p className="body-copy" data-reveal key={text.slice(0, 30)}>{text}</p>)}</div></section>
    <section className="college-promotion"><div className="page-width"><h2 data-reveal>ENHANCING CAMPUS PRESENCE THROUGH PROFESSIONAL APPAREL</h2><p data-reveal>Designed with quality fabrics to inspire confidence and promote a strong student identity.</p><a className="button button-orange" href={whatsapp} target="_blank" rel="noopener noreferrer">Connect on WhatsApp<ArrowUpRight size={18} aria-hidden="true" /></a></div></section>
    <section className="college-collection page-width"><p className="eyebrow" data-reveal>OUR UNIFORM COLLECTION</p><div className="college-collection-grid">{collection.map(item => <article key={item.title} data-reveal><div className="product-card-image"><FittedProductImage src={item.image} alt={item.title} /></div><h2>{item.title}</h2><p className="body-copy">{item.text}</p></article>)}</div></section>
    {['blazers', 'college-uniforms'].map(group => <section className="college-gallery page-width section-space" key={group} aria-labelledby={`${group}-gallery-heading`}><div className="college-gallery-heading" data-reveal><h2 id={`${group}-gallery-heading`}>{group === 'blazers' ? 'BLAZERS' : 'COLLEGE UNIFORMS'}</h2><span>{group === 'blazers' ? blazerImages.length : mixedCollegeImages.length} PHOTOS</span></div><ProductImageMarquee label={`${group} gallery`} images={group === 'college-uniforms' ? mixedCollegeImages : blazerImages} /></section>)}
    <SectionCTA heading="Build a distinctive campus identity." description="Share your college’s uniform, blazer and branding requirements with our team." label="Enquire about college uniforms" />
  </div>;
}
