import { galleryImages } from './data/galleryImages';
import { ProductsBanner } from './components/ProductsBanner';
import { ProductImageMarquee } from './components/ProductImageMarquee';
import { HomeSplash } from './components/HomeSplash';
import { NeedleCursor } from './components/NeedleCursor';
import { WhatsAppButton } from './components/WhatsAppButton';
import { NavigationScrollReset } from './components/NavigationScrollReset';
import { AboutUs } from './components/AboutUs';
import { SectionCTA } from './components/SectionCTA';
import { ProductPageActions } from './components/ProductPageActions';
import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Header } from './components/Header';
import { HeroShowcase } from './components/EditorialHero';
import { ContactEnquiry } from './components/ContactEnquiry';
import { CollectionsShowcase, FAQAccordion, Footer, LatestBlogs, ManufacturingJourney, MissionVisionSection, PromotionalSection, Testimonials, ValuesSection } from './components/Sections';
import { categories, content } from './data/content';
import { useScrollReveal } from './hooks/useScrollReveal';

const BlogArticle = lazy(() => import('./components/BlogArticle').then(module => ({ default: module.BlogArticle })));
const GalleryExperience = lazy(() => import('./components/GalleryExperience').then(module => ({ default: module.GalleryExperience })));
const HospitalUniforms = lazy(() => import('./components/HospitalUniforms').then(module => ({ default: module.HospitalUniforms })));
const SchoolUniforms = lazy(() => import('./components/SchoolUniforms').then(module => ({ default: module.SchoolUniforms })));
const CollegeUniforms = lazy(() => import('./components/CollegeUniforms').then(module => ({ default: module.CollegeUniforms })));

function RoutePage({ pathname, children }: { pathname: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  // Keep animation ownership with the keyed page. Its layout cleanup runs
  // before React detaches the DOM, so pin reversion cannot restore stale layout.
  useScrollReveal(root, pathname);
  return <main ref={root} className={pathname === '/' ? undefined : 'inner-page-main'} id="main-content">{children}</main>;
}

function HomePage() {
  return <><HeroShowcase /><AboutUs home /><CollectionsShowcase /><PromotionalSection /><ValuesSection /><LatestBlogs /><Testimonials /><ContactEnquiry /></>;
}
function CategoryPreview() {
  const { slug } = useParams();
  const cat = categories.find(item => item.slug === slug);
  if (!cat) return <CollectionsShowcase />;
  return <><ProductPageActions category={cat.name} /><CategoryContent /></>;
}
function CategoryContent() {
  const { slug } = useParams();
  const cat = categories.find(item => item.slug === slug);
  if (!cat) return <CollectionsShowcase />;
  if (cat.slug === 'college-uniforms') return <CollegeUniforms />;
  if (cat.slug === 'school-uniforms') return <SchoolUniforms />;
  if (cat.slug === 'hospital-uniforms') return <HospitalUniforms />;
  const images: { src: string; alt: string }[] = [{ src: encodeURI(cat.image), alt: cat.name }, { src: cat.hero, alt: cat.name + ' collection' }];
  if (cat.slug === 'industrial-uniforms') images.push(
    { src: '/assets/images/industrial-industrial-3.png', alt: 'Industrial team wearing blue and grey short-sleeved shirts with black trousers' },
    { src: '/assets/images/industrial-industrial-4.png', alt: 'Grey industrial shirt and trousers with orange shoulders, sleeves and pocket accents' },
    { src: '/assets/images/industrial-industrial-5.png', alt: 'Industrial team in navy shirts and trousers with orange collars and pocket trim' },
    { src: '/assets/images/industrial-industrial-2.png', alt: 'Orange industrial workwear with reflective bands on the shoulders, sleeves and legs' },
    { src: '/assets/images/industrial-industrial-6.png', alt: 'Orange industrial bib overalls worn over black shirts with matching caps' },
    { src: '/assets/images/industrial-industrial-1.png', alt: 'Industrial team wearing navy coveralls with chest and cargo pockets' },
    { src: '/assets/images/industrial-industrial-7.png', alt: 'Blue industrial workwear with reflective bands across the chest, sleeves and legs' },
    { src: '/assets/images/industrial-industrial-8.png', alt: 'Navy and grey TATA Steel industrial uniforms with reflective chest and leg bands and cargo trousers' },
    { src: '/assets/images/industrial-industrial-9.png', alt: 'Royal blue industrial bib overalls with reflective bands and orange pocket trim worn over black polo shirts' },
    { src: '/assets/images/industrial-industrial-10.png', alt: 'Grey industrial coveralls with light grey shoulder panels, reflective sleeve and leg bands and orange pocket trim' },
  );
  if (cat.slug === 'security-uniforms') images.push(
    { src: '/assets/images/security-security-1.png', alt: 'Front view of a light blue security shirt with navy tie and trousers' },
    { src: '/assets/images/security-security-2.png', alt: 'Side view of a light blue security uniform with shoulder epaulettes and sleeve badge' },
    { src: '/assets/images/security-security-3.png', alt: 'Two security team members wearing white long-sleeved shirts, black trousers and security caps' },
    { src: '/assets/images/security-security-5.png', alt: 'Back view of a light blue long-sleeved security shirt with navy trousers' },
    { src: '/assets/images/security-security-6.png', alt: 'Security team wearing grey shirts, navy trousers and peaked caps with checked bands' },
    { src: '/assets/images/security-security-7.png', alt: 'Security team wearing purple striped shirts, navy trousers and matching security caps' },
    { src: '/assets/images/security-security-8.png', alt: 'White long-sleeved security shirt with navy trousers and a peaked cap' },
    { src: '/assets/images/security-security-9.png', alt: 'Black security uniform with matching cap, shoulder badges and utility belt' },
    { src: '/assets/images/security-security-10.png', alt: 'Two security team members in navy uniforms with matching caps, badges and radios' },
    { src: '/assets/images/security-security-11.png', alt: 'Navy short-sleeved security uniform with a peaked cap, shoulder epaulettes and black trousers' },
    { src: '/assets/images/security-security-12.png', alt: 'Beige short-sleeved security shirt with black tie, security cap and black trousers' },
  );
  if (cat.slug === 'corporate-uniforms') images.push(
    { src: '/assets/images/corporate-corporate-2.png', alt: 'Corporate team wearing black suits with white shirts' },
    { src: '/assets/images/corporate-corporate-3.png', alt: 'Coordinated grey office shirts with black trousers and a striped tie' },
    { src: '/assets/images/corporate-corporate-4.png', alt: 'Corporate team in black trouser suits and a matching skirt suit' },
    { src: '/assets/images/corporate-corporate-5.png', alt: 'Blue corporate shirts with dark waistcoats and matching trousers' },
    { src: '/assets/images/corporate-corporate-6.png', alt: 'Navy corporate suits with gold trim, a tie and a matching scarf' },
    { src: '/assets/images/corporate-corporate-7.png', alt: 'Navy women’s trouser suit with a light blue blouse and scarf' },
    { src: '/assets/images/corporate-corporate-1.png', alt: 'Corporate team in navy office uniforms with a blazer and collared shirt' },
    { src: '/assets/images/corporate-corporate-9.png', alt: 'Light blue corporate shirts with grey trousers and a matching grey waistcoat and checked tie' },
    { src: '/assets/images/corporate-corporate-10.png', alt: 'Corporate team wearing white shirts with black waistcoats and matching black trousers' },
    { src: '/assets/images/corporate-corporate-8.png', alt: 'Striped corporate shirts with navy trousers, a matching navy skirt and a blue tie' },
    { src: '/assets/images/corporate-supplied-1.png', alt: 'Two models wearing navy corporate suits with striped shirts' },
    { src: '/assets/images/corporate-supplied-2.png', alt: 'Side view of a navy corporate suit with a light blue shirt' },
    { src: '/assets/images/corporate-supplied-3.png', alt: 'Light blue corporate shirt and navy trousers with a blazer over the shoulder' },
    { src: '/assets/images/corporate-supplied-4.png', alt: 'Back view of two models wearing light corporate shirts with navy trousers' },
    { src: '/assets/images/corporate-supplied-5.png', alt: 'Striped corporate shirt with tailored navy trousers' },
    { src: '/assets/images/corporate-supplied-6.png', alt: 'Two models wearing cream corporate shirts with navy trousers' },
    { src: '/assets/images/corporate-supplied-7.png', alt: 'Two models wearing light blue striped corporate shirts with grey trousers' },
    { src: '/assets/images/corporate-supplied-8.png', alt: 'Two models wearing matching striped corporate shirts with dark trousers' },
  );
  if (cat.slug === 'hotel-restaurant-uniforms') images.push(
    { src: '/assets/images/hotel-hotel-1.png', alt: 'Black and white chef uniforms with matching chef hats' },
    { src: '/assets/images/hotel-hotel-2.png', alt: 'White double-breasted chef jackets with checked collars, cuffs and hats' },
    { src: '/assets/images/hotel-hotel-3.png', alt: 'Purple restaurant apron with a front pocket over a white shirt' },
    { src: '/assets/images/hotel-hotel-4.png', alt: 'White chef jackets with patterned panels and cuffs' },
    { src: '/assets/images/hotel-hotel-5.png', alt: 'Red and beige restaurant chef uniforms with matching hats' },
    { src: '/assets/images/hotel-hotel-6.png', alt: 'Red restaurant apron with a front pocket over a white shirt' },
    { src: '/assets/images/hotel-chefs-checked-trim-duo.png', alt: 'Two chefs wearing white jackets with checked cuffs and matching chef hats' },
    { src: '/assets/images/hotel-chefs-purple-apron-duo.png', alt: 'Two chefs wearing white jackets, purple chef hats and a purple apron' },
    { src: '/assets/images/hotel-chefs-orange-duo.png', alt: 'Two chefs wearing orange short-sleeved double-breasted jackets' },
  );
  if (cat.slug === 'promotional-tshirts') images.push(
    { src: '/assets/images/promotional-promotional-4.png', alt: 'Matching green promotional polo shirts with white chest logos' },
    { src: '/assets/images/promotional-promotional-1.png', alt: 'Royal blue promotional polo shirts with orange sleeve and side branding' },
    { src: '/assets/images/promotional-promotional-2.png', alt: 'Light blue promotional polo shirts with white chest branding' },
    { src: '/assets/images/promotional-promotional-8.png', alt: 'Yellow promotional polo shirts showing front and back logo placement' },
    { src: '/assets/images/promotional-promotional-6.png', alt: 'Orange, white and black color-block promotional polo shirts' },
    { src: '/assets/images/promotional-promotional-7.png', alt: 'White promotional polo shirts with royal blue shoulders and collars' },
    { src: '/assets/images/promotional-promotional-3.png', alt: 'Lime green promotional polo shirts with custom chest logos' },
    { src: '/assets/images/promotional-promotional-9.png', alt: 'Royal blue customized polo T-shirts with TATA branding shown from the front and back' },
    { src: '/assets/images/promotional-promotional-10.png', alt: 'White customized polo T-shirts with SBI chest logos and blue collar and sleeve trim' },
    { src: '/assets/images/promotional-promotional-11.png', alt: 'Navy customized polo T-shirts with Flipkart branding and orange collar and sleeve trim shown from the front and back' },
    { src: '/assets/images/customised-light-blue-uniform-duo.png', alt: 'Two models wearing matching light blue short-sleeved uniforms' },
    { src: '/assets/images/customised-white-polo.png', alt: 'White customised polo T-shirt with Honesty branding and coloured side details' },
    { src: '/assets/images/customised-green-polo-duo.png', alt: 'Two models wearing green customised polo T-shirts with Jio bp chest logos' },
    { src: '/assets/images/customised-pink-polo-duo.png', alt: 'Two models wearing light pink customised polo T-shirts with Everyuth branding' },
  );
  return <><section className="category-preview page-width section-space"><p className="eyebrow">Products</p><h2>{cat.name}</h2><ProductImageMarquee label={cat.name + ' gallery'} images={images} /></section><SectionCTA heading={`Looking for ${cat.name.toLowerCase()}?`} description="Share your preferred designs, quantities and branding requirements with our team." label="Discuss your requirements" /></>;
}
function GalleryPreview() { return <GalleryExperience images={galleryImages} />; }

export default function App() {
  const location = useLocation();
  const welcomeOnInitialVisit = useRef(location.pathname === '/');
  useEffect(() => {
    const name = location.pathname === '/' ? content.hero.heading : categories.find(c => location.pathname.endsWith(c.slug))?.name || content.blogs.items.find(article => location.pathname === new URL(article.url).pathname)?.title || navName(location.pathname);
    document.title = `${name} | Honesty Uniforms`;
  }, [location.pathname]);
  return <><NavigationScrollReset />{welcomeOnInitialVisit.current && location.pathname === '/' && <HomeSplash />}<NeedleCursor /><div className="site-navigation"><Header editorial /></div><RoutePage key={location.pathname} pathname={location.pathname}>{location.pathname !== '/' && location.pathname !== '/about' && location.pathname !== '/products' && location.pathname !== '/faqs' && location.pathname !== '/contact' && location.pathname !== '/gallery' && !location.pathname.startsWith('/blog/') && location.pathname !== '/blogs' && <div className={`page-title-banner${location.pathname === '/about' ? ' about-page-banner' : ''}${location.pathname.startsWith('/products/') ? ' product-category-banner' : ''}`}><img src={location.pathname.startsWith('/products/') ? '/assets/images/products-diagonal-woven-fabric-layers.png' : location.pathname === '/about' ? '/assets/images/about-us-about-bg.jpg' : '/assets/images/values-factory-floor.png'} alt="" width="1280" height="853" /><h1>{location.pathname === '/contact' ? 'Get in touch' : location.pathname === '/about' ? 'About Us' : categories.find(category => location.pathname === `/products/${category.slug}`)?.name || navName(location.pathname)}</h1></div>}<Suspense fallback={<div className="page-width section-space" role="status">Loading page…</div>}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<><AboutUs /><MissionVisionSection /><ManufacturingJourney /><SectionCTA heading="Let’s create your team’s identity." description="Talk to our team about fabrics, fit and branding for your organization’s uniforms." label="Plan your uniforms" showProducts /></>} />
    <Route path="/products" element={<><ProductsBanner /><CollectionsShowcase /><SectionCTA heading="Need uniforms tailored to your team?" description="Share your preferred styles, quantities and branding requirements with us." label="Enquire about uniforms" /></>} />
    <Route path="/products/:slug" element={<CategoryPreview />} />
    <Route path="/faqs" element={<><ProductsBanner title="FAQs" illustration="/assets/images/faqs-faq-team-illustration.png" illustrationAlt="Team helping customers find answers to frequently asked questions" /><FAQAccordion /><SectionCTA heading="Still have a question?" description="Our team can help with fabric choices, customization and your order requirements." label="Talk to our team" /></>} />
    <Route path="/gallery" element={<GalleryPreview />} />
    <Route path="/blogs" element={<Navigate to="/" replace />} />
    <Route path="/blog/:slug" element={<BlogArticle />} />
    <Route path="/contact" element={<div className="contact-page"><ProductsBanner title="Contact Us" illustration="/assets/images/contact-support-illustration.png" illustrationAlt="Customer support illustration with an envelope, phone, headset and location pin" /><ContactEnquiry /></div>} />
    <Route path="*" element={<section className="route-preview section-space page-width"><h2>Home</h2><Link className="text-link" to="/">Home<ArrowUpRight size={18} /></Link></section>} />
  </Routes></Suspense></RoutePage><Footer /><WhatsAppButton /></>;
}
function navName(path: string) { return ({ '/about': 'About', '/products': 'Products', '/gallery': 'Gallery', '/blogs': 'Blogs', '/faqs': 'FAQs', '/contact': 'Contact Us' } as Record<string, string>)[path] || 'Honesty Uniforms'; }
