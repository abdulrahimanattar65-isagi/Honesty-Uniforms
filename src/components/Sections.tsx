import { LatestNews } from './LatestNews';
import { DeliveryTruck } from './DeliveryTruck';
import './location-visit.css';
import './attention-detail.css';
import './testimonial-collage.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, MapPin, Navigation, Phone, Scissors, Shirt, Ruler, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { categories, content, mapEmbed, mapLink, navLinks } from '../data/content';
import MarqueeCards from './MarqueeCards.jsx';
import { HomeAbout } from './HomeAbout';
import { AboutCopy } from './AboutCopy';
export { MissionVisionSection } from './MissionVision';

export function TextLink({ to, children, light = false }: { to: string; children: React.ReactNode; light?: boolean }) {
  return <Link className={`text-link ${light ? 'text-link-light' : ''}`} to={to}><span>{children}</span><ArrowUpRight size={19} aria-hidden="true" /></Link>;
}
export function SectionHeading({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return <div className="section-heading" data-reveal><div><p className="eyebrow">{label}</p><h2>{title}</h2></div>{children}</div>;
}
export function CompanyIntroduction({ showViewMore = true, homeLayout = false }: { showViewMore?: boolean; homeLayout?: boolean }) {
  const c = content.introduction;
  if (homeLayout) return <HomeAbout />;
  return <section className="company-section company-stacked section-space" aria-labelledby="about-us-heading"><div className="company-photo" data-mask="bottom"><img src="/assets/images/about-us-factory-exterior.png" alt="Honesty Uniforms manufacturing facility" width="941" height="1060" loading="lazy" /></div><div className="company-copy page-width"><h2 id="about-us-heading" className="about-us-heading" data-reveal>About us</h2><p className="eyebrow" data-reveal>{c.label}</p><h2 id="company-heading" data-reveal>{c.heading}</h2><div className="company-story"><AboutCopy /></div>{showViewMore && <div data-reveal><TextLink to="/about">{c.button}</TextLink></div>}</div></section>;
}
export function StatisticsSection() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (!root.current || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      root.current?.querySelectorAll<HTMLElement>('[data-stat]').forEach(el => {
        const target = Number(el.dataset.stat), value = { number: 0 };
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => { gsap.to(value, { number: target, duration: 1.5, ease: 'power2.out', onUpdate: () => { el.textContent = `${Math.round(value.number)}+`; } }); } });
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);
  return <div ref={root} className="statistics page-width">{content.statistics.map(stat => <div className="statistic" key={stat.label} data-reveal><span data-stat={stat.value}>{stat.value}+</span><p>{stat.label}</p></div>)}</div>;
}
export function CollectionBanner() {
  const c = content.banner;
  return <section className="collection-banner"><div className="banner-image"><img src="/assets/images/values-factory-floor.png" width="1600" height="923" loading="lazy" alt="Honesty Uniforms" data-parallax /></div><div className="banner-overlay" /><div className="banner-copy page-width"><h2 data-reveal>{c.heading}</h2><p data-reveal>{c.description}</p><div data-reveal><TextLink to="/gallery" light>{c.button}</TextLink></div></div></section>;
}
export function CollectionsShowcase({ showHeading = true }: { showHeading?: boolean }) {
  return <MarqueeCards showHeading={showHeading} />;
}
export function PromotionalSection() {
  const c = content.promotional;
  return <section className="attention-detail" aria-labelledby="attention-detail-heading">
    <div className="attention-detail-stage">
      <h2 id="attention-detail-heading" aria-label={c.heading}>Attention to detail</h2>
      <div className="attention-detail-caption" data-reveal>
        <p>In every <em>uniform</em> we create.</p>
        <Link className="button button-orange" to="/contact">{c.button}<ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
      <img src="/assets/images/many-professions-one-team.png" width="1909" height="824" alt="Students and professionals standing in a straight lineup in industrial, security, hospitality, school, healthcare and corporate uniforms" loading="lazy" />
    </div>
  </section>;
}
const valueDescriptions = ['Quality fabrics. Carefully crafted.', 'Your timelines, our commitment.', 'Made for your team and identity.'];
export function ValuesSection() {
  const root = useRef<HTMLElement>(null);
  const sequence = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    if (!root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ desktop: '(min-width: 700px)', reduced: '(prefers-reduced-motion: reduce)' }, context => {
      const ctx = gsap.context(() => {
        if (!context.conditions?.desktop || context.conditions?.reduced) return;
        const scene = root.current!.querySelector('.values-flip-scene');
        const panels = gsap.utils.toArray<HTMLElement>('.values-flip-panel');
        const revealPanel = (panel: HTMLElement) => {
          const front = panel.querySelector('.values-flip-front');
          const back = panel.querySelector('.values-flip-back');
          // Rotate each face independently so revealed content always ends at zero.
          return gsap.timeline()
            .fromTo(front, { rotationX: 0, rotationY: 0, rotation: 0 }, { rotationY: 90, duration: .5, ease: 'power2.in' })
            .fromTo(back, { rotationX: 0, rotationY: -90, rotation: 0, visibility: 'visible' }, { rotationY: 0, duration: .5, ease: 'power2.out' });
        };
        gsap.set('.values-flip-back', { rotationY: -90, visibility: 'hidden' });
        if (context.conditions?.desktop) {
          sequence.current = gsap.timeline({ scrollTrigger: { trigger: scene, start: 'top 105px', end: '+=1600', pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true } });
          sequence.current.to({}, { duration: .3 }).to('.values-flip-scene', { gap: 20, duration: .6, ease: 'power2.inOut' }).to('.values-flip-front', { borderRadius: 12, duration: .6, ease: 'power2.inOut' }, '<');
          panels.forEach((panel, i) => sequence.current!.add(revealPanel(panel), .9 + i * .65));
          sequence.current.to({}, { duration: .4 });
        }
      }, root);
      return () => { ctx.revert(); sequence.current = null; };
    });
    return () => media.revert();
  }, []);
  const photos = ['/assets/images/values-premium-quality.png', '/assets/images/values-on-time-delivery.png', '/assets/images/values-customized-solutions.png'];
  const mobilePhotos = ['/assets/images/values-premium-quality-badge-mobile.png', '/assets/images/values-on-time-delivery-mobile.png', '/assets/images/values-customized-solutions-mobile.png'];
  return <section ref={root} className="values-scroll-section section-space" aria-labelledby="values-scroll-heading"><div className="page-width"><div className="values-scroll-heading"><div><p className="eyebrow">{content.values.label}</p><h2 id="values-scroll-heading">{content.values.heading}</h2></div></div><div className="values-flip-scene" onFocusCapture={() => { sequence.current?.progress(1); if (root.current) { gsap.set(root.current.querySelectorAll('.values-flip-front'), { rotationY: 90 }); gsap.set(root.current.querySelectorAll('.values-flip-back'), { rotationX: 0, rotationY: 0, rotation: 0, visibility: 'visible' }); } }}>{content.values.titles.map((title, i) => <div className="values-flip-slot" key={title}><div className="values-flip-panel"><div className="values-flip-front" style={{ backgroundPosition: `${i * 50}% center` }} aria-hidden="true" /><article className="values-flip-back"><span className="values-row-index">( Value {String(i + 1).padStart(2, '0')} )</span><picture><source media="(max-width: 699px)" srcSet={mobilePhotos[i]} width="1254" height="1254" /><img src={photos[i]} alt={title} width="1774" height="887" loading="lazy" decoding="async" /></picture><h3>{title}</h3><div className="values-row-copy"><p>{valueDescriptions[i]}</p></div><Link className="values-row-plus" to="/contact" aria-label={`Enquire about ${title}`}><Plus size={20} strokeWidth={1.2} /></Link></article></div></div>)}</div></div></section>;
}
export function ManufacturingJourney() {
  const c = content.manufacturing;
  return <section className="manufacturing-section section-space"><div className="page-width manufacturing-grid"><div className="manufacturing-media image-reveal" data-mask><img src="/assets/images/values-factory-floor.png" width="1600" height="923" alt="Honesty Uniforms" loading="lazy" data-parallax /></div><div className="manufacturing-copy"><p className="eyebrow" data-reveal>{c.label}</p><h2 data-reveal>{c.heading}</h2><p className="body-copy" data-reveal>{c.paragraph}</p></div></div></section>;
}
export function Testimonials() {
  const c = content.testimonials;
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 599px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 599px)');
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const reviews = c.reviews.filter((review, index, all) => all.findIndex(item => item.name.trim().toLowerCase() === review.name.trim().toLowerCase()) === index);
  if (mobile) reviews.sort((a, b) => b.text.length - a.text.length);
  const slider = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = slider.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const notes = element.querySelectorAll<HTMLElement>('.testimonial-note');
    let observer: IntersectionObserver | undefined;
    const update = () => {
      observer?.disconnect();
      element.removeAttribute('data-pop-enabled');
      notes.forEach(note => note.classList.remove('is-in-view'));
      if (media.matches) return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.target.classList.toggle('is-in-view', entry.isIntersecting));
      }, { threshold: .12, rootMargin: '0px 0px -24px 0px' });
      element.setAttribute('data-pop-enabled', 'true');
      notes.forEach(note => observer!.observe(note));
    };
    update();
    media.addEventListener('change', update);
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', update);
      element.removeAttribute('data-pop-enabled');
      notes.forEach(note => note.classList.remove('is-in-view'));
    };
  }, [reviews.length, mobile]);
  useEffect(() => {
    const element = slider.current;
    if (!element) return;
    const media = window.matchMedia('(max-width: 599px) and (prefers-reduced-motion: no-preference)');
    let frame = 0, previous = 0, paused = false, resumeAt = 0;
    const distance = () => {
      const first = element.children[0] as HTMLElement | undefined;
      const duplicate = element.children[reviews.length] as HTMLElement | undefined;
      return first && duplicate ? duplicate.offsetLeft - first.offsetLeft : 0;
    };
    const tick = (time: number) => {
      const delta = previous ? Math.min(time - previous, 50) : 0;
      previous = time;
      const loop = distance();
      if (!paused && time > resumeAt && loop > 0) {
        element.scrollLeft += delta * .025;
        if (element.scrollLeft >= loop) element.scrollLeft -= loop;
      }
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame); previous = 0;
      if (media.matches) { element.scrollLeft = 0; frame = requestAnimationFrame(tick); }
      else element.scrollLeft = 0;
    };
    const pause = () => { paused = true; };
    const resume = () => { paused = false; resumeAt = performance.now() + 2000; };
    element.addEventListener('pointerenter', pause);
    element.addEventListener('pointerleave', resume);
    element.addEventListener('pointerdown', pause);
    element.addEventListener('focusin', pause);
    element.addEventListener('focusout', resume);
    window.addEventListener('pointerup', resume);
    window.addEventListener('pointercancel', resume);
    media.addEventListener('change', update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointerenter', pause);
      element.removeEventListener('pointerleave', resume);
      element.removeEventListener('pointerdown', pause);
      element.removeEventListener('focusin', pause);
      element.removeEventListener('focusout', resume);
      window.removeEventListener('pointerup', resume);
      window.removeEventListener('pointercancel', resume);
      media.removeEventListener('change', update);
    };
  }, [reviews.length, mobile]);
  return <section className="testimonials testimonial-collage section-space" aria-labelledby="testimonials-heading">
    <div className="testimonial-sewing-art" aria-hidden="true">
      <Scissors className="testimonial-art-scissors" strokeWidth={1} />
      <Shirt className="testimonial-art-shirt" strokeWidth={1} />
      <Ruler className="testimonial-art-ruler" strokeWidth={1} />
      <Sparkles className="testimonial-art-sparkles" strokeWidth={1} />
      <svg className="testimonial-art-thread" viewBox="0 0 400 700" fill="none" preserveAspectRatio="none"><path d="M-20 180C110 100 100 290 35 340S20 570 150 510S370 480 420 620M300 240C420 200 450 400 340 430S190 660 330 690" stroke="currentColor" strokeDasharray="4 7" /><g stroke="currentColor" strokeWidth="1.5"><path d="M90 590L175 550L260 590Q272 600 255 600H95Q78 600 90 590ZM175 550V540Q175 526 187 530Q200 535 187 543" /><path d="M40 440H80M40 470H80M45 440V470M75 440V470M45 446H75M45 452H75M45 458H75M45 464H75" /></g></svg>
    </div>
    <div className="page-width">
      <div className="testimonial-collage-heading" data-reveal>
        <div><p className="eyebrow">{c.label}</p><h2 id="testimonials-heading">{c.heading}</h2></div>
        <p>Uniforms made with care.<br />Relationships built on trust.</p>
      </div>
      <div className="testimonial-collage-grid" ref={slider} tabIndex={0} role="region" aria-label="Customer testimonials">
        {[...reviews, ...reviews].map((review, i) => <article className={`testimonial-note${i >= reviews.length ? ' testimonial-note-repeat' : ''} testimonial-note-${i % reviews.length % 6} testimonial-note-${review.text.length < 120 ? 'short' : review.text.length < 220 ? 'medium' : 'long'}`} key={`${review.name}-${i}`} aria-hidden={i >= reviews.length ? true : undefined} aria-label={`Testimonial from ${review.name}`}>
          <blockquote><p>{review.text}</p></blockquote>
          <footer>
            <span className="testimonial-note-avatar" aria-hidden="true">{review.name.split(' ').filter(Boolean).map(word => word[0]).slice(0, 2).join('').toUpperCase()}</span>
            <span className="testimonial-note-author"><strong>{review.name}</strong><span>Honesty Uniforms customer</span></span>
          </footer>
          <span className="testimonial-note-stars" aria-hidden="true">★★★★★</span>
        </article>)}
      </div>
      <p className="testimonial-collage-caption"><span aria-hidden="true">✦</span> A few kind words from the people we make uniforms for.</p>
    </div>
  </section>;
}
export function LocationMap() {
  const c = content.location;
  return <section className="location-visit page-width" aria-labelledby="location-visit-title">
    <div className="visit-heading" data-reveal><div><p className="eyebrow">COME SAY HELLO</p><h2 id="location-visit-title">A little closer to <em>your team.</em></h2></div><span className="visit-city"><span aria-hidden="true" />Hubballi, Karnataka</span></div>
    <div className="visit-layout">
      <div className="visit-card" data-reveal>
        <div className="visit-card-top"><span className="visit-pin"><MapPin size={22} strokeWidth={1.5} aria-hidden="true" /></span><span>YOUR UNIFORM DESTINATION</span></div>
        <h3>{c.name}</h3><address>{c.address}</address>
        <div className="visit-landmark"><Navigation size={17} aria-hidden="true" /><p><strong>Easy to find</strong>Opposite Shankar Math, near Kalamman Agasi Circle.</p></div>
        <div className="visit-actions"><a className="visit-directions" href={mapLink} target="_blank" rel="noopener noreferrer">Get directions<ArrowUpRight size={18} aria-hidden="true" /></a><a className="visit-call" href={content.contact.phoneHref}><Phone size={16} aria-hidden="true" />Call our team</a></div>
      </div>
      <div className="visit-map-panel"><div className="visit-map-toolbar"><span><span aria-hidden="true" />FIND US IN HUBBALLI</span><a href={mapLink} target="_blank" rel="noopener noreferrer">Open map<ArrowUpRight size={14} aria-hidden="true" /></a></div><iframe src={mapEmbed} title={c.name} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /><div className="visit-map-footer"><MapPin size={14} aria-hidden="true" /><span>Made in Hubballi. Worn with pride.</span></div></div>
    </div>
  </section>;
}
export function FAQAccordion() {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();
  return <section className="faq-section section-space"><div className="page-width faq-layout"><div data-reveal><p className="eyebrow">{content.faq.label}</p><h2 className="faq-page-heading">{content.faq.heading}</h2></div><div className="faq-list">{content.faq.items.map((item, i) => <div className={`faq-item ${open === i ? 'is-open' : ''}`} key={item.question} data-reveal><h3><button id={`faq-button-${i}`} aria-controls={`faq-answer-${i}`} aria-expanded={open === i} onClick={() => setOpen(v => v === i ? null : i)}><span>{item.question}</span><Plus className="faq-plus" size={20} strokeWidth={1.3} aria-hidden="true" /></button></h3><motion.div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-button-${i}`} aria-hidden={open !== i} initial={false} animate={{ height: open === i ? 'auto' : 0, opacity: open === i ? 1 : 0 }} transition={{ duration: reduced ? 0 : .35, ease: [.16, 1, .3, 1] }} className="faq-answer"><p>{item.answer}</p></motion.div></div>)}</div></div></section>;
}
export function LatestBlogs() {
  return <LatestNews />;
}
export function Footer() {
  const c = content.footer;
  const productOrder = [1, 6, 0, 2, 3, 4, 5, 7];
  return <><DeliveryTruck /><footer className="site-footer"><div className="page-width footer-main"><div><h2>{c.quick}</h2><nav aria-label="Footer navigation">{navLinks.map(link => <Link key={link.to} to={link.to}>{link.label}</Link>)}</nav></div><div className={'footer-products'}><h2>{c.products}</h2><nav aria-label="Product categories">{productOrder.map(i => <Link key={categories[i].slug} to={`/products/${categories[i].slug}`}>{categories[i].name}</Link>)}</nav></div><div className="footer-contact"><div className="footer-location"><div className="footer-contact-details"><h2>{c.contact}</h2><a href={content.contact.phoneHref}>{content.contact.phone}</a><a href={`mailto:${content.contact.email}`}>{content.contact.email}</a><address><a href={mapLink} target="_blank" rel="noopener noreferrer">{content.contact.address}</a></address></div><div className="footer-map"><div className="footer-map-viewport"><iframe src={mapEmbed} title="Honesty Uniforms location in Hubballi" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /></div><a href={mapLink} target="_blank" rel="noopener noreferrer">Get directions<ArrowUpRight size={12} aria-hidden="true" /></a></div></div></div></div><div className="page-width footer-bottom"><span><strong>{c.copyright}</strong></span><span><strong>{c.credit}</strong> <a href={c.designerUrl} target="_blank" rel="noopener noreferrer"><strong>{c.designer}</strong></a></span></div></footer></>;
}
