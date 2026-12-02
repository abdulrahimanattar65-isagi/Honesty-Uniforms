import { useMeasuredLayoutEffect } from '../hooks/useMeasuredLayoutEffect';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './collection-gallery.css';

// Replace these eight entries to reuse the carousel for another collection.
export const sampleCards = [
  { title: 'School Uniforms', slug: 'school-uniforms', image: 'school-uniforms.png', description: 'Comfortable uniforms for confident school days.', color: '#dce7f5' },
  { title: 'College Uniforms', slug: 'college-uniforms', image: 'professional-duo.png', description: 'Smart campus styles with a professional finish.', color: '#e2def0' },
  { title: 'Hospital Uniforms', slug: 'hospital-uniforms', image: 'hospital.png', description: 'Practical comfort for dedicated healthcare teams.', color: '#eddaeb' },
  { title: 'Corporate Uniforms', slug: 'corporate-uniforms', image: 'corporate.png', description: 'Polished everyday essentials for your workplace.', color: '#f4dfe2' },
  { title: 'Hotel & Restaurant Uniforms', slug: 'hotel-restaurant-uniforms', image: 'chef.png', description: 'Distinctive uniforms for exceptional hospitality.', color: '#f0dfbf' },
  { title: 'Industrial Uniforms', slug: 'industrial-uniforms', image: 'construction.png', description: 'Durable workwear for demanding environments.', color: '#d5e2dd' },
  { title: 'Customized Promotional T-shirts', slug: 'promotional-tshirts', image: 'sports-duo-2.png', description: 'Bring your brand together with custom teamwear.', color: '#f2d6c9' },
  { title: 'Security Uniforms', slug: 'security-uniforms', image: 'security-guard-duo.png', description: 'A dependable, professional look for security teams.', color: '#dbe0eb' },
].map(card => ({ ...card, image: `/assets/images/collection-supplied-${card.image}`, href: `/products/${card.slug}` }));

export default function MarqueeCards({ cards = sampleCards, showHeading = true }) {
  const root = useRef(null);
  const scrollSequence = useRef(null);

  useMeasuredLayoutEffect(root, () => {
    if (!root.current || !cards.length) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const section = root.current;
      const stage = section.querySelector('.collection-gallery-stage');
      const track = section.querySelector('.collection-gallery-track');
      const items = Array.from(section.querySelectorAll('.collection-gallery-card'));
      const counter = section.querySelector('[data-collection-current]');
      const progress = section.querySelector('.collection-gallery-progress-fill');
      const distance = () => Math.max(0, track.scrollWidth - stage.clientWidth);
      const rotations = [-6, 4, -3, 6, -5, 3, -4, 5];
      const tilt = items.map((item, index) => gsap.quickTo(item, 'rotation', { duration: .65, ease: 'power3.out' }));
      let centers = [];
      let travel = 0;
      let stageWidth = 0;
      const measure = () => {
        travel = distance();
        stageWidth = stage.clientWidth;
        centers = items.map(item => item.offsetLeft + item.offsetWidth / 2);
      };
      measure();
      const setProgress = gsap.quickSetter(progress, 'scaleX');
      gsap.set(items, { rotation: index => rotations[index % rotations.length], y: index => index % 2 ? 28 : -24 });
      gsap.set(progress, { scaleX: 0 });
      const tween = gsap.fromTo(track, { x: 0 }, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: stage, start: () => `top ${document.querySelector('.header')?.getBoundingClientRect().height || 0}px`, end: () => `+=${distance()}`,
          pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true,
          onRefreshInit: measure,
          onUpdate: self => {
            const center = self.progress * travel + stageWidth / 2;
            let nearest = 0;
            items.forEach((item, index) => {
              if (Math.abs(centers[index] - center) < Math.abs(centers[nearest] - center)) nearest = index;
              tilt[index](rotations[index % rotations.length] + gsap.utils.clamp(-7, 7, self.getVelocity() / 650));
            });
            const label = String(nearest + 1).padStart(2, '0');
            if (counter.textContent !== label) counter.textContent = label;
            setProgress(self.progress);
          },
          onScrubComplete: () => tilt.forEach((rotate, index) => rotate(rotations[index % rotations.length])),
        },
      });
      scrollSequence.current = tween.scrollTrigger;
      return () => {
        scrollSequence.current = null;
        counter.textContent = '01';
      };
    }, root);
    media.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = root.current.querySelector('.collection-gallery-stage');
      const viewport = root.current.querySelector('.collection-gallery-viewport');
      const distance = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      stage.classList.add('is-scroll-pinned');
      const tween = gsap.fromTo(viewport, { scrollLeft: 0 }, {
        scrollLeft: distance,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: () => `top ${(document.querySelector('.header')?.getBoundingClientRect().bottom || 72) + 12}px`,
          end: () => `+=${Math.max(1, distance())}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      const trigger = tween.scrollTrigger;
      scrollSequence.current = trigger;
      let frame = 0;
      let previousTime = 0;
      let direction = 1;
      let position = viewport.scrollLeft;
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
        viewport.classList.remove('is-auto-scrolling');
      };
      const tick = time => {
        const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
        previousTime = time;
        if (trigger.isActive) {
          const next = Math.min(trigger.end, window.scrollY + elapsed * .045);
          window.scrollTo({ top: next, behavior: 'instant' });
          if (next >= trigger.end) { stop(); return; }
          frame = requestAnimationFrame(tick);
          return;
        }
        const limit = viewport.scrollWidth - viewport.clientWidth;
        position = Math.max(0, Math.min(limit, position + direction * elapsed * .045));
        viewport.scrollLeft = position;
        if (position >= limit) direction = -1;
        else if (position <= 0) direction = 1;
        frame = requestAnimationFrame(tick);
      };
      const start = event => {
        if (event?.pointerType === 'touch') return;
        if (frame || document.hidden || viewport.scrollWidth <= viewport.clientWidth) return;
        position = viewport.scrollLeft;
        viewport.classList.add('is-auto-scrolling');
        frame = requestAnimationFrame(tick);
      };
      const leave = event => { if (event.pointerType !== 'touch') stop(); };
      const visibility = () => { if (document.hidden) stop(); };
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) stop();
      });
      observer.observe(viewport);
      viewport.addEventListener('pointerenter', start);
      viewport.addEventListener('pointerleave', leave);
      viewport.addEventListener('touchstart', stop, { passive: true });
      viewport.addEventListener('touchcancel', stop, { passive: true });
      viewport.addEventListener('focusin', stop);
      document.addEventListener('visibilitychange', visibility);
      return () => {
        stop();
        scrollSequence.current = null;
        stage.classList.remove('is-scroll-pinned');
        observer.disconnect();
        viewport.removeEventListener('pointerenter', start);
        viewport.removeEventListener('pointerleave', leave);
        viewport.removeEventListener('touchstart', stop);
        viewport.removeEventListener('touchcancel', stop);
        viewport.removeEventListener('focusin', stop);
        document.removeEventListener('visibilitychange', visibility);
      };
    }, root);
    return () => media.revert();
  }, [cards]);

  function revealFocusedCard(event) {
    const trigger = scrollSequence.current;
    if (!trigger) return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    if (bounds.left >= 24 && bounds.right <= window.innerWidth - 24) return;
    const track = card.parentElement;
    const distance = track.scrollWidth - window.innerWidth;
    const offset = card.offsetLeft + card.offsetWidth / 2 - window.innerWidth / 2;
    const progress = gsap.utils.clamp(0, 1, offset / distance);
    window.scrollTo({ top: trigger.start + progress * (trigger.end - trigger.start), behavior: 'instant' });
    ScrollTrigger.update();
    trigger.getTween()?.progress(1);
  }

  return (
    <section ref={root} id="collections" className="collection-gallery" aria-label="Our Collections">
      <div className="collection-gallery-stage">
        <div className="collection-gallery-topline"><span>MADE FOR EVERY TEAM</span><span>{String(cards.length).padStart(2, '0')} COLLECTIONS</span></div>
        {showHeading && <h2 className="collection-gallery-heading">Our <em>Collections</em></h2>}
        <div className="collection-gallery-viewport" role="region" aria-label="Explore uniform collections" tabIndex={0}>
          <div className="collection-gallery-track">
            {cards.map((card, index) => <Link key={card.slug} to={card.href} className="collection-gallery-card" style={{ backgroundColor: card.color }} onFocus={revealFocusedCard}>
              <div className="collection-gallery-card-top"><span>HONESTY UNIFORMS</span><span>{String(index + 1).padStart(2, '0')}</span></div>
              <div className="collection-gallery-photo"><img src={card.image} alt={card.title} width="1024" height="1536" loading="lazy" /></div>
              <div className="collection-gallery-caption"><div><h3>{card.title}</h3><p>{card.description}</p></div><span className="collection-gallery-arrow"><ArrowUpRight size={21} aria-hidden="true" /></span></div>
            </Link>)}
          </div>
        </div>
        <div className="collection-gallery-bottomline" aria-hidden="true"><span className="collection-gallery-hint">Scroll to explore <ArrowRight size={17} /><span className="collection-gallery-mobile-hint">Swipe to explore <ArrowRight size={17} /></span></span><div className="collection-gallery-progress"><span className="collection-gallery-progress-fill" /></div><span><span data-collection-current>01</span> / {String(cards.length).padStart(2, '0')}</span></div>
      </div>
    </section>
  );
}
