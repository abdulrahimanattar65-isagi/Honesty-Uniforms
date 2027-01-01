import { ProductImageMarquee } from './ProductImageMarquee';
import { FittedProductImage } from './FittedProductImage';
import { SectionCTA } from './SectionCTA';
import { ArrowUpRight, Check } from 'lucide-react';
import { content } from '../data/content';
const paragraphs = ["Honesty Uniforms Pvt. Ltd. is a trusted hospital uniform manufacturer in Hubli, North Karnataka, India, supplying professional and hygienic uniforms for hospitals, clinics, and healthcare institutions. We manufacture various hospital uniforms including doctor coats, medical scrubs, nurse uniforms, lab technician uniforms, patient care uniforms, and housekeeping uniforms designed for comfort, hygiene, and durability in medical environments. These uniforms are worn by doctors, nurses, lab technicians, medical staff, hospital administrators, housekeeping staff, and security guards.", "Each role within a hospital requires different uniform styles and functional designs, so we manufacture customized hospital uniforms with role-specific fabrics, colors, and designs to meet the needs of healthcare professionals. From our manufacturing facility in Hubli, we serve major healthcare clients across North Karnataka, Goa, Maharashtra, Andhra Pradesh, and Tamil Nadu, while supplying hospital uniforms across Pan India and international markets, with sizes available for medical professionals, healthcare staff, and support teams."];
const advantages = ["Hygienic fabrics suitable for healthcare", "Comfortable uniforms for long shifts", "Easy wash and quick drying materials", "Professional look for medical staff", "Durable stitching for daily hospital use", "Suitable for doctors, nurses, technicians"];
const collection = [{"title": "Doctor Coats", "text": "Professional and hygienic coats designed for doctors, providing a clean and authoritative appearance.", "image": "/assets/images/hospital-doctor-coats.png"}, {"title": "Nurse Uniforms", "text": "Comfortable and functional uniforms designed for nurses to support long working hours and active patient care.", "image": "/assets/images/hospital-nurse-uniforms.png"}, {"title": "Lab Technician Uniforms", "text": "Protective and practical uniforms designed for laboratory professionals working in medical labs.", "image": "/assets/images/hospital-lab-technician-uniforms.png"}, {"title": "Surgical Uniforms", "text": "Sterile and comfortable uniforms designed for surgeons and operation theatre staff.", "image": "/assets/images/hospital-surgical-uniforms.png"}, {"title": "Scrub Cap", "text": "Comfortable and hygienic scrub caps designed for healthcare professionals, helping keep hair neatly covered during duty.", "image": "/assets/images/hospital-scrub-cap.png"}];
const hospitalPhotoDescriptions = ['Mauve nurse dress with white trim', 'Purple nurse dress with white collar and cuffs', 'Green wrap gown with side ties', 'Blue scrub top and matching trousers', 'White doctor coat, rear view', 'Coordinated pink hospital staff uniforms', 'Light blue patient gown, rear view', 'Blue protective apron', 'Green surgical drape with opening', 'Navy healthcare tunic with white piping', 'Mint nursing uniform with white trim', 'Healthcare professionals in blue scrubs, front view', 'Lavender medical scrub top', 'Light blue wrap scrub uniform', 'Green hospital uniform with stand collar', 'Blue scrub cap with ties', 'Green medical scrubs, side view', 'Pink medical scrub uniform', 'Blue scrubs with Honesty Uniforms branding, rear view', 'Green medical scrub uniform, side view', 'Green medical scrub uniform, front view'];
const galleries = [{"slug": "hospital-uniforms", "title": "HOSPITAL UNIFORMS", "count": 21}];
const additionalHospitalImages = [
  { src: '/assets/images/hospital-supplied-1.png', alt: 'White doctor coat over a blue uniform with yellow trim' },
  { src: '/assets/images/hospital-supplied-2.png', alt: 'Short-sleeved white medical coat over mauve scrubs' },
  { src: '/assets/images/hospital-supplied-3.png', alt: 'Models wearing a white doctor coat and a blue nurse uniform' },
  { src: '/assets/images/hospital-supplied-4.png', alt: 'White doctor coat and blue nurse dress with white collar and pockets' },
  { src: '/assets/images/hospital-supplied-5.png', alt: 'Two models wearing teal surgical gowns and matching caps' },
  { src: '/assets/images/hospital-supplied-6.png', alt: 'Two models wearing matching light pink medical scrubs' },
  { src: '/assets/images/hospital-supplied-7.png', alt: 'Two models wearing blue hospital gowns over pink scrubs' },
  { src: '/assets/images/hospital-supplied-8.png', alt: 'Purple medical scrubs and a coordinated nurse dress with white trim' },
  { src: '/assets/images/hospital-supplied-9.png', alt: 'Blue medical scrubs and a coordinated nurse dress with white pocket trim' },
  { src: '/assets/images/hospital-supplied-10.png', alt: 'Group modelling hospital scrubs, nurse uniforms and surgical gowns in multiple colours' },
  { src: '/assets/images/hospital-doctor-coats.png', alt: 'White long-sleeved doctor coat, front view' },
  { src: '/assets/images/hospital-lab-technician-uniforms.png', alt: 'White medical tunic with navy collar, sleeve trim and pockets' },
  { src: '/assets/images/hospital-nurse-uniforms.png', alt: 'Pink nurse uniform with white neckline, cuffs and pocket trim' },
];
const hospitalGalleryImages = [
  ...hospitalPhotoDescriptions.map((alt, i) => ({ src: `/assets/images/hospital-hospital-uniforms-${i + 1}.png`, alt })),
  ...additionalHospitalImages,
];

export function HospitalUniforms() {
  const phone = content.contact.phone.replace(/\D/g, '');
  const whatsapp = `https://wa.me/${phone}?text=${encodeURIComponent('Hello, I would like to enquire about hospital uniforms.')}`;
  return <div className="school-detail">
    <section className="school-introduction page-width section-space"><div className="school-intro-photo" data-mask="bottom"><img src="/assets/images/hospital-hospital-uniforms-12.png" alt="Healthcare professionals wearing coordinated blue medical scrubs" width="1024" height="1536" /></div><div><p className="eyebrow" data-reveal>Hospital Uniforms</p><h2 data-reveal>Hospital Uniforms: Quality Apparel for Healthcare Professionals</h2>{paragraphs.map(text => <p className="body-copy" data-reveal key={text.slice(0, 30)}>{text}</p>)}</div></section>
    <section className="school-promotion"><div className="page-width"><h2 data-reveal>PROFESSIONAL WEAR FOR EVERY CAREGIVER</h2><p data-reveal>Reliable uniforms that combine hygiene, comfort, and performance.</p><a className="button button-orange" href={whatsapp} target="_blank" rel="noopener noreferrer">Connect on WhatsApp<ArrowUpRight size={18} aria-hidden="true" /></a></div></section>
    <section className="page-width section-space school-advantages"><h2 data-reveal>Advantages of Hospital Uniforms</h2><ul>{advantages.map(text => <li key={text} data-reveal><Check size={19} aria-hidden="true" /><span>{text}</span></li>)}</ul></section>
    <section className="school-collection page-width"><p className="eyebrow" data-reveal>OUR UNIFORM COLLECTION</p><div className="school-collection-grid">{collection.map(item => <article key={item.title} data-reveal><div className="product-card-image"><FittedProductImage src={item.image} alt={item.title} /></div><h2>{item.title}</h2><p className="body-copy">{item.text}</p></article>)}</div></section>
    {galleries.map(group => <section className="school-gallery page-width section-space" key={group.slug} aria-labelledby={`${group.slug}-gallery-heading`}><div className="school-gallery-heading" data-reveal><h2 id={`${group.slug}-gallery-heading`}>{group.title}</h2><span>{hospitalGalleryImages.length} PHOTOS</span></div><ProductImageMarquee label="Hospital uniforms gallery" images={hospitalGalleryImages} /></section>)}
    <SectionCTA heading="Outfit your healthcare team with confidence." description="Discuss uniforms for your departments, from medical staff to support teams." label="Enquire about hospital uniforms" />
  </div>;
}

