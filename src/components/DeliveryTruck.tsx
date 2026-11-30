import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation } from 'react-router-dom';
import { logo } from '../data/content';
import './delivery-truck.css';

export function DeliveryTruck() {
  const road = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (!road.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const element = road.current;
    const truck = element.querySelector<HTMLElement>('.delivery-truck')!;
    const brand = element.querySelector<HTMLElement>('.delivery-center-logo img')!;
    let stopTimer: ReturnType<typeof setTimeout>;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(brand, { clipPath: 'inset(0 100% 0 0)' });
      let previousX = 0;
      const journey = gsap.fromTo(truck, { x: 0 }, {
        x: () => Math.max(0, window.matchMedia('(max-width: 599px)').matches
          ? element.clientWidth + 24
          : element.clientWidth - truck.offsetWidth * .12),
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          // Wait until the entire truck is visible before starting the drive.
          start: 'clamp(bottom 88%)',
          end: self => {
            if (window.matchMedia('(max-width: 599px)').matches) {
              // Spread the mobile drive over the full remaining footer scroll.
              return Math.max(self.start + 1, ScrollTrigger.maxScroll(window));
            }
            return Math.max(self.start + 1, Math.min(self.start + Math.min(420, window.innerHeight * .5), ScrollTrigger.maxScroll(window)));
          },
          scrub: window.matchMedia('(max-width: 599px)').matches ? 1.2 : .85,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const x = Number(gsap.getProperty(truck, 'x'));
          const logoLeft = (element.clientWidth - brand.offsetWidth) / 2;
          const rearTireEdge = x + truck.offsetLeft + truck.offsetWidth * .151;
          const reveal = gsap.utils.clamp(0, 1, (rearTireEdge - logoLeft) / Math.max(1, brand.offsetWidth));
          // Uncover the logo immediately behind the rear tyre, at its trailing edge.
          gsap.set(brand, { clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)` });
          // Match the tyre circumference to the actual distance travelled.
          const radius = truck.offsetWidth * .054;
          gsap.set(element.querySelectorAll('.delivery-wheel'), { rotation: x / radius * 180 / Math.PI });
          if (Math.abs(x - previousX) > .03) {
            element.dataset.moving = 'true';
            clearTimeout(stopTimer);
            stopTimer = setTimeout(() => { delete element.dataset.moving; }, 140);
          }
          previousX = x;
        },
      });
      return () => { journey.scrollTrigger?.kill(); journey.kill(); clearTimeout(stopTimer); delete element.dataset.moving; };
    });
    return () => { media.revert(); clearTimeout(stopTimer); };
  }, [pathname]);
  return <div className="delivery-road" ref={road} aria-hidden="true">
    <div className="delivery-center-logo"><img src={logo} alt="" width="2045" height="769" /></div>
    <div className="delivery-truck">
      <div className="delivery-smoke">{Array.from({ length: 6 }, (_, i) => <span key={i} style={{ animationDelay: `${i * -.23}s` }} />)}</div>
      <div className="delivery-truck-body">
        <img className="delivery-truck-image" src="/assets/images/delivery-truck-unbranded.png" alt="" width="1774" height="887" />
      </div>
      <div className="delivery-wheel delivery-wheel-front" />
      <div className="delivery-wheel delivery-wheel-middle" />
      <div className="delivery-wheel delivery-wheel-rear" />
    </div>
  </div>;
}
