import { useMeasuredLayoutEffect } from '../hooks/useMeasuredLayoutEffect';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation } from 'react-router-dom';
import { Scissors, Shirt, PackageCheck, Ruler, Sparkles } from 'lucide-react';
import { logo } from '../data/content';
import './delivery-truck.css';

export function DeliveryTruck() {
  const { key } = useLocation();
  return <DeliveryTruckScene key={key} />;
}

function DeliveryTruckScene() {
  const road = useRef<HTMLDivElement>(null);
  useMeasuredLayoutEffect(road, () => {
    // During route replacement the footer can briefly have no layout. Keep its
    // static illustration rather than registering a zero-length scroll trigger.
    if (!road.current || road.current.clientWidth === 0 || road.current.clientHeight === 0) return;
    gsap.registerPlugin(ScrollTrigger);
    const element = road.current;
    const truck = element.querySelector<HTMLElement>('.delivery-truck')!;
    const brand = element.querySelector<HTMLElement>('.delivery-center-logo img')!;
    const wheels = element.querySelectorAll('.delivery-wheel');
    let stopTimer: ReturnType<typeof setTimeout>;
    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', mobile: '(max-width: 599px)' }, context => {
      if (!context.conditions?.motion) return;
      const mobile = context.conditions.mobile;
      gsap.set(truck, { x: 0 });
      gsap.set(wheels, { rotation: 0 });
      gsap.set(brand, { clipPath: 'inset(0 100% 0 0)' });
      let previousX = 0;
      let roadWidth = 0;
      let truckWidth = 0;
      let truckLeft = 0;
      let brandWidth = 0;
      let scrollable = false;
      const measure = () => {
        roadWidth = element.clientWidth;
        truckWidth = truck.offsetWidth;
        truckLeft = truck.offsetLeft;
        brandWidth = brand.offsetWidth;
        scrollable = ScrollTrigger.maxScroll(window) > 0;
      };
      measure();
      const setLogoClip = gsap.quickSetter(brand, 'clipPath');
      const setWheelRotation = gsap.quickSetter(wheels, 'rotation', 'deg');
      const journey = gsap.fromTo(truck, { x: 0 }, {
        x: () => Math.max(0, mobile
          ? roadWidth + 24
          : roadWidth - truckWidth * .12),
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          // Wait until the entire truck is visible before starting the drive.
          start: 'clamp(bottom 88%)',
          end: self => Math.max(self.start + 1, ScrollTrigger.maxScroll(window)),
          scrub: mobile ? 1.2 : .85,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
          onRefresh: self => {
            // A page can grow after a lazy route or image loads. Discard the
            // old scrub position and render the current scroll position now.
            self.getTween()?.progress(1);
            self.animation?.progress(self.progress);
            if (!scrollable) setLogoClip('inset(0 0% 0 0)');
          },
        },
        onUpdate: () => {
          const x = Number(gsap.getProperty(truck, 'x'));
          const logoLeft = (roadWidth - brandWidth) / 2;
          const rearTireEdge = x + truckLeft + truckWidth * .151;
          const reveal = gsap.utils.clamp(0, 1, (rearTireEdge - logoLeft) / Math.max(1, brandWidth));
          // Uncover the logo immediately behind the rear tyre, at its trailing edge.
          setLogoClip(`inset(0 ${scrollable ? (1 - reveal) * 100 : 0}% 0 0)`);
          // Match the tyre circumference to the actual distance travelled.
          const radius = Math.max(1, truckWidth * .054);
          setWheelRotation(x / radius * 180 / Math.PI);
          if (Math.abs(x - previousX) > .03) {
            element.dataset.moving = 'true';
            clearTimeout(stopTimer);
            stopTimer = setTimeout(() => { delete element.dataset.moving; }, 140);
          }
          previousX = x;
        },
      });
      // The footer mounts alongside Suspense's short loading placeholder.
      // Recalculate when the actual page, footer or responsive road changes size.
      let refreshFrame = 0;
      let refreshTimer: ReturnType<typeof setTimeout> | undefined;
      const refresh = () => {
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => {
          journey.scrollTrigger?.refresh();
        });
      };
      const resize = () => {
        // Accordion/layout animations resize main on every frame. Refreshing a
        // scroll animation mid-transition repeatedly restores scroll positions.
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(refresh, 120);
      };
      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : undefined;
      [document.getElementById('main-content'), document.querySelector('.site-footer'), element].forEach(target => {
        if (target) observer?.observe(target);
      });
      refresh();
      return () => {
        observer?.disconnect();
        clearTimeout(refreshTimer);
        cancelAnimationFrame(refreshFrame);
        journey.scrollTrigger?.kill();
        journey.kill();
        clearTimeout(stopTimer);
        delete element.dataset.moving;
      };
    }, road);
    return () => { media.revert(); clearTimeout(stopTimer); };
  }, []);
  return <div className="delivery-scene" aria-hidden="true">
    <div className="delivery-illustrations">
      <svg className="delivery-stitch" viewBox="0 0 1000 60" fill="none" preserveAspectRatio="none"><path d="M0 32C90 8 150 56 250 30S410 8 500 30S650 54 750 30S910 8 1000 32" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 7" /></svg>
      <Scissors className="delivery-doodle delivery-doodle-scissors" strokeWidth={1.2} />
      <Ruler className="delivery-doodle delivery-doodle-ruler" strokeWidth={1.2} />
      <Shirt className="delivery-doodle delivery-doodle-shirt" strokeWidth={1.2} />
      <Sparkles className="delivery-doodle delivery-doodle-sparkles" strokeWidth={1.2} />
      <PackageCheck className="delivery-doodle delivery-doodle-package" strokeWidth={1.2} />
    </div>
    <div className="delivery-road" ref={road}>
    <div className="delivery-center-logo"><img src={logo} alt="" width="2045" height="769" /></div>
    <div className="delivery-truck">
      <div className="delivery-smoke">{Array.from({ length: 6 }, (_, i) => <span key={i} style={{ animationDelay: `${i * -.23}s` }} />)}</div>
      <div className="delivery-truck-body">
        <img className="delivery-truck-image" src="/assets/images/delivery-truck-unbranded.png" alt="" width="1774" height="887" />
        <img className="delivery-truck-logo" src={logo} alt="" width="2045" height="769" />
      </div>
      <div className="delivery-wheel delivery-wheel-front" />
      <div className="delivery-wheel delivery-wheel-middle" />
      <div className="delivery-wheel delivery-wheel-rear" />
    </div>
    </div>
  </div>;
}
