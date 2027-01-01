import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function useScrollReveal(root: RefObject<HTMLElement | null>, dependency?: string) {
  useLayoutEffect(() => {
    const page = root.current;
    if (!page) return;
    gsap.registerPlugin(ScrollTrigger);
    const resetScroll = () => {
      ScrollTrigger.clearScrollMemory();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };
    resetScroll();
    let disposed = false;
    let initialRefresh = true;
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (disposed) return;
        // Pin setup and reversion can restore the outgoing page's scroll.
        // Finish the route reset after the first complete layout refresh.
        const resetAfterRefresh = initialRefresh;
        initialRefresh = false;
        if (resetAfterRefresh) resetScroll();
        ScrollTrigger.refresh();
        if (resetAfterRefresh) resetScroll();
        ScrollTrigger.update();
      });
    };
    // Child components create pinned scenes in their own layout effects. Refresh
    // after all route effects finish, and again when image/font sizes settle.
    refresh();
    page.addEventListener('load', refresh, true);
    document.fonts?.ready.then(() => { if (!disposed) refresh(); });
    const ctx = gsap.context(() => {
      if (dependency === '/about' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Never hide page content while waiting for ScrollTrigger to initialise.
      // First-screen content paints immediately; below-fold entrances are only
      // created when visible, and remain readable if observation never fires.
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting || disposed) return;
            observer!.unobserve(entry.target);
            ctx.add(() => {
              const el = entry.target as HTMLElement;
              const direction = el.dataset.reveal;
              const horizontal = direction === 'left' || direction === 'right';
              gsap.fromTo(el, {
                x: horizontal ? (direction === 'left' ? -32 : 32) : 0,
                y: horizontal ? 0 : 20,
              }, { x: 0, y: 0, duration: .65, ease: 'power3.out', clearProps: 'transform' });
            });
          });
        }, { rootMargin: '0px 0px -8% 0px' });
        page.querySelectorAll<HTMLElement>('[data-reveal], [data-mask]').forEach(el => {
          if (el.getBoundingClientRect().top >= window.innerHeight) observer!.observe(el);
        });
      }
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach(el => {
        gsap.fromTo(el, { yPercent: -4, scale: 1.08 }, { yPercent: 4, scale: 1.08, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      });
    }, root);
    return () => {
      disposed = true;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      page.removeEventListener('load', refresh, true);
      ctx.revert();
      // Remove pins while their route still owns the DOM. Other components'
      // later context cleanup is safe after these triggers have been killed.
      ScrollTrigger.getAll().forEach(trigger => {
        if ((trigger.trigger && page.contains(trigger.trigger)) || (trigger.pin && page.contains(trigger.pin))) {
          trigger.kill(true);
        }
      });
      ScrollTrigger.clearScrollMemory();
    };
  }, [root, dependency]);
}
