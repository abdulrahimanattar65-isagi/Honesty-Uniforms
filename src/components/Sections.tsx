import { useMeasuredLayoutEffect } from '../hooks/useMeasuredLayoutEffect';
import { LatestNews } from './LatestNews';
import { DeliveryTruck } from './DeliveryTruck';
import './attention-detail.css';
import './testimonial-collage.css';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Plus, Scissors, Shirt, Ruler, Sparkles, Phone, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { categories, content, mapLink, navLinks } from '../data/content';
import MarqueeCards from './MarqueeCards.jsx';
export { MissionVisionSection } from './MissionVision';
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
      <img src="/assets/images/professional-uniforms-lineup.png" width="1774" height="887" alt="Students and professionals standing in a straight lineup in industrial, security, hospitality, school, healthcare and corporate uniforms" loading="lazy" />
    </div>
  </section>;
}
const mobileValues = [
  {
    title: 'Premium Quality Uniforms',
    image: '/assets/images/values-quality-badge-mobile.png',
    description: 'Crafted with high-quality fabrics and precision stitching, our uniforms offer superior comfort, durability and a professional appearance for everyday wear.',
  },
  {
    title: 'Customized Uniform Solutions',
    image: '/assets/images/values-customization-studio-mobile.png',
    description: "From fabric selection and colours to personalized designs and branding, we create uniforms tailored to your organization's unique identity and requirements.",
  },
  {
    title: 'Reliable & Timely Delivery',
    image: '/assets/images/values-delivery-tracking-mobile.png',
    description: 'We understand the importance of deadlines. Our streamlined production and delivery process ensures your uniforms reach you on time, without compromising on quality.',
  },
];

// Desktop cards show delivery before customization.
const valueDescriptions = [mobileValues[0].description, mobileValues[2].description, mobileValues[1].description];

function MobileValues() {
  const root = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(max-width: 699px)');
    let frame = 0;
    let viewportHeight = window.innerHeight;
    let viewportWidth = window.innerWidth;
    const update = () => {
      frame = 0;
      if (!media.matches || hovering.current) return;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width) return;
      // Use the section's stable top rather than expanding card positions so
      // opening one card cannot accidentally skip ahead to the next card.
      const entry = viewportHeight * .7;
      const step = Math.max(240, viewportHeight * .5);
      const distance = entry - bounds.top;
      if (distance < -24) {
        setActive(null);
        return;
      }
      const index = Math.max(0, Math.min(mobileValues.length - 1, Math.floor(distance / step)));
      setActive(current => {
        if (current !== null) {
          if (index > current && distance < (current + 1) * step + 24) return current;
          if (index < current && distance > current * step - 24) return current;
        }
        return index;
      });
    };
    const schedule = () => {
      if (!frame && media.matches) frame = requestAnimationFrame(update);
    };
    const change = () => {
      if (media.matches) schedule();
      else { cancelAnimationFrame(frame); frame = 0; setActive(null); }
    };
    const resize = () => {
      // Browser address-bar expansion changes height while scrolling. Only a
      // real width/orientation change should move the card activation points.
      if (window.innerWidth === viewportWidth) return;
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      schedule();
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize);
    media.addEventListener('change', change);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      media.removeEventListener('change', change);
    };
  }, []);
  return <div ref={root} className="values-mobile-accordion">
    {mobileValues.map((value, index) => <article
      className={`values-mobile-item${active === index ? ' is-active' : ''}`}
      key={value.title}
      onClick={() => setActive(index)}
      onPointerEnter={event => { if (event.pointerType === 'mouse') { hovering.current = true; setActive(index); } }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') { hovering.current = false; setActive(current => current === index ? null : current); } }}
      onFocusCapture={() => setActive(index)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(current => current === index ? null : current); }}
    >
      <div className="values-mobile-head">
      <button
        type="button"
        className="values-mobile-image"
        aria-label={value.title}
        aria-expanded={active === index}
        aria-controls={`mobile-value-description-${index}`}
      >
        <img src={value.image} alt={value.title} width="1254" height="1254" loading="lazy" decoding="async" />
      </button>
        <h3>{value.title}</h3>
      </div>
        <div className="values-mobile-details" id={`mobile-value-description-${index}`} aria-hidden={active !== index} inert={active !== index}>
          <div><p>{value.description}</p></div>
        </div>
    </article>)}
  </div>;
}

export function ValuesSection() {
  const root = useRef<HTMLElement>(null);
  const sequence = useRef<gsap.core.Timeline | null>(null);
  useMeasuredLayoutEffect(root, () => {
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

  return <section ref={root} className="values-scroll-section section-space" aria-labelledby="values-scroll-heading"><div className="page-width"><div className="values-scroll-heading"><div><p className="eyebrow">{content.values.label}</p><h2 id="values-scroll-heading">{content.values.heading}</h2></div></div><MobileValues /><div className="values-flip-scene" onFocusCapture={() => { sequence.current?.progress(1); if (root.current) { gsap.set(root.current.querySelectorAll('.values-flip-front'), { rotationY: 90 }); gsap.set(root.current.querySelectorAll('.values-flip-back'), { rotationX: 0, rotationY: 0, rotation: 0, visibility: 'visible' }); } }}>{content.values.titles.map((title, i) => <div className="values-flip-slot" key={title}><div className="values-flip-panel"><div className="values-flip-front" style={{ backgroundPosition: `${i * 50}% center` }} aria-hidden="true" /><article className="values-flip-back"><span className="values-row-index">( Value {String(i + 1).padStart(2, '0')} )</span><picture><img src={photos[i]} alt={title} width="1774" height="887" loading="lazy" decoding="async" /></picture><h3>{title}</h3><div className="values-row-copy"><p>{valueDescriptions[i]}</p></div><Link className="values-row-plus" to="/contact" aria-label={`Enquire about ${title}`}><Plus size={20} strokeWidth={1.2} /></Link></article></div></div>)}</div></div></section>;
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
  const [activeReview, setActiveReview] = useState(0);
  const resumeAutoplayAt = useRef(0);
  const reviewPosition = (index: number) => {
    const element = slider.current;
    if (!element) return 0;
    return (element.children[index] as HTMLElement).offsetLeft - (element.children[0] as HTMLElement).offsetLeft;
  };
  const currentReview = () => {
    const element = slider.current;
    if (!element) return 0;
    return reviews.reduce((nearest, _, index) => Math.abs(reviewPosition(index) - element.scrollLeft) < Math.abs(reviewPosition(nearest) - element.scrollLeft) ? index : nearest, 0);
  };
  const showReview = (index: number) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    slider.current?.scrollTo({ left: reviewPosition(index), behavior: reduced ? 'instant' : 'smooth' });
  };
  useEffect(() => {
    const element = slider.current;
    if (!element || mobile || !('IntersectionObserver' in window)) return;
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
    if (!element || !mobile) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = false;
    let visible = false;
    element.scrollLeft = 0;
    setActiveReview(0);
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) resumeAutoplayAt.current = performance.now() + 6000;
    }, { threshold: .5 }) : undefined;
    observer?.observe(element);
    const timer = window.setInterval(() => {
      if (!visible || paused || document.hidden || media.matches || performance.now() < resumeAutoplayAt.current) return;
      showReview((currentReview() + 1) % reviews.length);
    }, 6000);
    const pause = () => { paused = true; };
    const resume = () => { paused = false; resumeAutoplayAt.current = performance.now() + 6000; };
    const enter = (event: PointerEvent) => { if (event.pointerType === 'mouse') pause(); };
    const leave = (event: PointerEvent) => { if (event.pointerType === 'mouse') resume(); };
    element.addEventListener('pointerenter', enter);
    element.addEventListener('pointerleave', leave);
    element.addEventListener('pointerdown', pause);
    element.addEventListener('focusin', pause);
    element.addEventListener('focusout', resume);
    window.addEventListener('pointerup', resume);
    window.addEventListener('pointercancel', resume);
    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
      element.removeEventListener('pointerenter', enter);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('pointerdown', pause);
      element.removeEventListener('focusin', pause);
      element.removeEventListener('focusout', resume);
      window.removeEventListener('pointerup', resume);
      window.removeEventListener('pointercancel', resume);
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
      <div className="testimonial-collage-grid" ref={slider} tabIndex={0} role="region" aria-label="Customer testimonials" onScroll={() => { if (mobile) setActiveReview(currentReview()); }}>
        {reviews.map((review, i) => <article className={`testimonial-note testimonial-note-${i % 6} testimonial-note-${review.text.length < 120 ? 'short' : review.text.length < 220 ? 'medium' : 'long'}`} key={review.name} aria-label={`Testimonial from ${review.name}`}>
          <blockquote><p>{review.text}</p></blockquote>
          <footer>
            <span className="testimonial-note-avatar" aria-hidden="true">{review.name.split(' ').filter(Boolean).map(word => word[0]).slice(0, 2).join('').toUpperCase()}</span>
            <span className="testimonial-note-author"><strong>{review.name}</strong><span>Honesty Uniforms customer</span></span>
          </footer>
          <span className="testimonial-note-stars" aria-hidden="true">★★★★★</span>
        </article>)}
      </div>
      {mobile && <nav className="testimonial-dots" aria-label="Choose a testimonial">{reviews.map((review, index) => <button type="button" key={review.name} aria-label={`Show testimonial ${index + 1} from ${review.name}`} aria-current={activeReview === index ? 'true' : undefined} onClick={() => {
        resumeAutoplayAt.current = performance.now() + 8000;
        showReview(index);
      }}><span aria-hidden="true" /></button>)}</nav>}
      <p className="testimonial-collage-caption"><span aria-hidden="true">✦</span> A few kind words from the people we make uniforms for.</p>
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
  return <><DeliveryTruck /><footer className="site-footer"><div className="page-width footer-main"><div><h2>{c.quick}</h2><nav aria-label="Footer navigation">{navLinks.map(link => <Link key={link.to} to={link.to}>{link.label}</Link>)}</nav></div><div className={'footer-products'}><h2>{c.products}</h2><nav aria-label="Product categories">{productOrder.map(i => <Link key={categories[i].slug} to={`/products/${categories[i].slug}`}>{categories[i].name}</Link>)}</nav></div><div className="footer-contact"><div className="footer-location"><div className="footer-contact-details"><h2>{c.contact}</h2><a href={content.contact.phoneHref}><Phone size={16} strokeWidth={1.7} aria-hidden="true" /><span>{content.contact.phone}</span></a>{content.contact.email.trim().split(/\s+/).map(email => <a key={email} href={`mailto:${email}`}><Mail size={16} strokeWidth={1.7} aria-hidden="true" /><span>{email}</span></a>)}<address><a href={mapLink} target="_blank" rel="noopener noreferrer"><MapPin size={16} strokeWidth={1.7} aria-hidden="true" /><span>{content.contact.address}</span></a></address></div><div className="footer-map"><div className="footer-map-viewport"><a className="footer-map-cover" href={mapLink} target="_blank" rel="noopener noreferrer" aria-label="Open Honesty Uniforms location in Google Maps"><img src="/assets/images/global-pin-network-map.png" alt="World map with connected orange and navy location pins" width="1774" height="887" loading="lazy" decoding="async" /></a></div><a href={mapLink} target="_blank" rel="noopener noreferrer">Get directions<ArrowUpRight size={12} aria-hidden="true" /></a></div></div></div></div><div className="page-width footer-bottom"><span><strong>{c.copyright}</strong></span><span><strong>{c.credit}</strong>{' '}<a href={c.designerUrl} target="_blank" rel="noopener noreferrer"><strong>{c.designer}</strong></a></span></div></footer></>;
}
