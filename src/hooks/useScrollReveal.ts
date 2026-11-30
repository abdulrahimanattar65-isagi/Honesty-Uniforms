import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function useScrollReveal(root: RefObject<HTMLElement | null>, dependency?: string) {
  useLayoutEffect(() => {
    if (!root.current || dependency === '/about' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => {
        const direction = el.dataset.reveal;
        const horizontal = direction === 'left' || direction === 'right';
        gsap.fromTo(el, { opacity: 0, x: horizontal ? (direction === 'left' ? -80 : 80) : 0, y: horizontal ? 0 : 32 }, { opacity: 1, x: 0, y: 0, duration: horizontal ? 1.2 : .95, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('[data-mask]').forEach(el => {
        const bottom = el.dataset.mask === 'bottom';
        gsap.fromTo(el, { clipPath: bottom ? 'inset(100% 0 0 0)' : 'inset(14% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach(el => {
        gsap.fromTo(el, { yPercent: -4, scale: 1.08 }, { yPercent: 4, scale: 1.08, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      });
    }, root);
    return () => ctx.revert();
  }, [root, dependency]);
}
