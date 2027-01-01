import { useMeasuredLayoutEffect } from '../hooks/useMeasuredLayoutEffect';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './about-us.css';

const facts = [
  { value: '25+', label: 'Years of experience' },
  { value: '600+', label: 'Team members' },
  { value: '2016', label: 'Established in Hubballi' },
  { value: '30+', label: 'Awards & recognition' },
];

export function AboutUs({ home = false }: { home?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useMeasuredLayoutEffect(root, () => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scope = root.current!;
      if (home) {
      const stitches = scope.querySelector('.about-title-stitches');
      const lettering = scope.querySelector('.about-title-fill');
      const needle = scope.querySelector('.about-title-needle');
      const visual = scope.querySelector('.about-story-visual');
      const illustration = scope.querySelector('.about-story-banner > img');
      const copy = scope.querySelectorAll('.about-story-copy > *');
      gsap.set(stitches, { clipPath: 'inset(0 100% 0 0)', opacity: 1 });
      gsap.set(lettering, { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(needle, { opacity: 0 });
      gsap.set(visual, { x: () => -window.innerWidth, opacity: 0 });
      gsap.set(illustration, { x: () => window.innerWidth, opacity: 0 });
      gsap.set(copy, { y: 65, opacity: 0 });
      const title = gsap.timeline({ scrollTrigger: { trigger: scope.querySelector('.about-story-banner'), start: 'top 55%', once: true } });
      title.to(needle, { opacity: 1, duration: .1 })
        .to(stitches, { clipPath: 'inset(0 0% 0 0)', duration: .8, ease: 'none' }, 0)
        .fromTo(needle, { x: 0 }, { x: 610, duration: .8, ease: 'none' }, 0)
        .to(needle, { y: -12, duration: .04, repeat: 19, yoyo: true, ease: 'sine.inOut' }, 0)
        .to(lettering, { clipPath: 'inset(0 0% 0 0)', duration: .75, ease: 'none' }, .1)
        .to(needle, { opacity: 0, duration: .075 }, .8)
        .to(stitches, { opacity: 0, duration: .125 }, .85)
        .to(illustration, { x: 0, opacity: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(visual, { x: 0, opacity: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(copy, { y: 0, opacity: 1, duration: 1.1, stagger: .1, ease: 'power3.out' }, 0);
      title.timeScale(.55);
      }

      const numbers = scope.querySelectorAll<HTMLElement>('[data-about-count]');
      numbers.forEach(element => {
        const counter = { value: 0 };
        element.textContent = '0';
        const card = element.closest('.about-story-facts > div');
        const animation = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 90%', once: true } });
        if (home) animation.from(card, { y: 24, opacity: 0, duration: .8, ease: 'power2.out' }, 0);
        animation.to(counter, {
            value: Number(element.dataset.aboutCount), duration: 2.6, ease: 'power2.out',
            onUpdate: () => { element.textContent = String(Math.round(counter.value)); },
          }, 0);
      });
      return () => numbers.forEach(element => {
        element.textContent = element.dataset.aboutCount || '0';
      });
    }, root);
    return () => media.revert();
  }, [home]);
  const Title = home ? 'h2' : 'h1';
  return <div ref={root} className={`about-story${home ? ' about-story-home' : ''}`}>
    <header className="about-story-banner">
      <img src="/assets/images/about-us-manufacturing-illustration.png" alt="Illustration of the uniform manufacturing team at their sewing machines" />
      <div className="about-story-width about-story-title">
        <Title aria-label="About Us"><svg className="about-title-sewing" viewBox="0 0 650 185" aria-hidden="true">
          <text className="about-title-stitches" x="4" y="145">About Us</text>
          <text className="about-title-fill" x="4" y="145">About Us</text>
          <g className="about-title-needle"><path d="M 3 155 L 24 107 Q 29 98 32 102 Q 35 106 28 115 Z" /><path className="about-title-thread" d="M 30 105 Q 51 76 68 102 T 102 96" /></g>
        </svg></Title>
        {home ? <p className="about-story-banner-caption">Honesty in every stitch. Since 2016.</p> : <nav aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">About Us</span></nav>}
      </div>
    </header>

    <section className="about-story-width about-story-content" aria-labelledby="about-story-heading">
      <div className="about-story-grid">
        <div className="about-story-visual">
          <figure className="about-story-photo">
            <img src="/assets/images/about-us-export-award.jpeg" alt="Honesty Uniforms representatives holding an award at the Export Excellence Awards ceremony" width="1200" height="1600" loading="lazy" />
          </figure>
          <figure className="about-story-quote">
            <blockquote>&ldquo;A shared identity. A thoughtful design. Honesty in every stitch.&rdquo;</blockquote>
            <figcaption>Honesty Uniforms</figcaption>
          </figure>
        </div>

        <div className="about-story-copy">
          <p className="about-story-eyebrow">Who we are</p>
          <h2 id="about-story-heading">Uniforms made with purpose,<br />and a passion for quality.</h2>
          <p className="about-story-lead">Founded in 2016 by Mahaveer S. Gugaliya and Dipali Mahaveer Gugaliya, Honesty Uniforms Pvt. Ltd. brings thoughtful design and careful craftsmanship to everyday uniforms. From our home in Hubballi, Karnataka, we help institutions and businesses wear their identity with confidence.</p>
          <div className="about-story-feature">
            <h3>Designed around your identity</h3>
            <p>From fabrics and colours to fit and logo detailing, we create customized uniforms for schools, colleges, hospitals, hotels and professional teams.</p>
          </div>
          <div className="about-story-feature">
            <h3>Crafted for the everyday</h3>
            <p>Durable fabrics, comfortable fits and careful finishing come together in every order, supported by our in-house manufacturing team and reliable delivery.</p>
          </div>
          <Link className="about-story-button" to={home ? '/about' : '/products'}>{home ? 'More about us' : 'Discover our uniforms'} <ChevronRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>

      <dl className="about-story-facts" aria-label="Honesty Uniforms in numbers">
        {facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd aria-label={fact.value}><span data-about-count={parseInt(fact.value, 10)} aria-hidden="true">{parseInt(fact.value, 10)}</span>{fact.value.endsWith('+') && <span aria-hidden="true">+</span>}</dd></div>)}
      </dl>
    </section>
  </div>;
}
