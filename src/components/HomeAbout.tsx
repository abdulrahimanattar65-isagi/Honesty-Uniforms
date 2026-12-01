import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './home-about.css';

const milestones = [
  { value: '25', suffix: '+', label: 'Years of experience' },
  { value: '500', suffix: '+', label: 'Team members' },
  { value: '2016', suffix: '', label: 'Year established' },
  { value: '30', suffix: '+', label: 'Awards & recognition' },
];

export function HomeAbout({ page = false }: { page?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const numbers = root.current?.querySelectorAll<HTMLElement>('[data-purpose-count]');
      numbers?.forEach(element => {
        const counter = { value: 0 };
        element.textContent = '0';
        gsap.to(counter, {
          value: Number(element.dataset.purposeCount),
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 90%', once: true },
          onUpdate: () => { element.textContent = String(Math.round(counter.value)); },
        });
      });
      return () => numbers?.forEach(element => {
        element.textContent = element.dataset.purposeCount || '0';
      });
    }, root);
    return () => media.revert();
  }, []);
  const Heading = page ? 'h1' : 'h2';
  return <section ref={root} className="purpose-about" aria-labelledby="purpose-heading">
    <div className="purpose-inner">
      <div className="purpose-intro">
        <Heading id="purpose-heading" className="purpose-heading" aria-label="About us"><svg viewBox="0 0 500 440" aria-hidden="true"><text x="0" y="211" textLength="495" lengthAdjust="spacingAndGlyphs">ABOUT</text><text className="purpose-heading-us" x="301" y="430" textLength="192" lengthAdjust="spacingAndGlyphs">US</text></svg></Heading>
        <div className="purpose-copy">
          <p>Based in Hubballi, Karnataka, Honesty Uniforms Pvt. Ltd. brings quality craftsmanship to the uniforms people wear every day. Founded in 2016 by Mahaveer S. Gugaliya and Dipali Mahaveer Gugaliya, we create uniforms that give institutions and businesses a shared identity.</p>
          <p>From schools and colleges to hospitals, hotels and corporate teams, we bring together considered design, durable fabrics and careful tailoring. Every detail is made for comfort, confidence and the demands of a working day.</p>
          <p>Rooted in North Karnataka, we serve customers across India and international markets with customized uniforms and reliable bulk manufacturing.</p>
          <Link className="purpose-read-more" to="/about">Read more <span className="sr-only">about Honesty Uniforms</span><span aria-hidden="true">?</span></Link>
        </div>
        <div className="purpose-photos" aria-label="Our manufacturing facility">
          <figure><img src="/assets/images/values-factory-floor.png" alt="Inside the Honesty Uniforms manufacturing facility" width="1600" height="923" loading="lazy" /></figure>
          <figure><img src="/assets/images/about-us-factory-exterior.png" alt="Honesty Uniforms factory in Hubballi" width="941" height="1060" loading="lazy" /></figure>
          <span>HUBBALLI, INDIA / EST. 2016</span>
        </div>
      </div>
      <div className="purpose-milestones" role="group" aria-label="Honesty Uniforms in numbers">
        <svg className="purpose-contours" viewBox="0 0 1200 1000" fill="none" aria-hidden="true" preserveAspectRatio="none">{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M -100 ${410 + i * 12} C 170 ${1100 + i * 9}, 470 ${1050 - i * 14}, 650 ${540 - i * 8} S 1050 ${45 + i * 9}, 1310 ${300 + i * 12}`} />)}</svg>
        <p className="purpose-statement">We bring together the perfect blend of <em>quality craftsmanship,</em> thoughtful <em>design</em> and everyday <em>comfort.</em></p>
        {milestones.map((stat, index) => <div className={`purpose-stat purpose-stat-${index + 1}`} key={stat.label}>
          <span className="purpose-stat-index" aria-hidden="true">0{index + 1}</span>
          <h3>{stat.label}</h3><p className="purpose-stat-number" aria-label={`${stat.value}${stat.suffix}`}><b style={{ fontWeight: 'inherit' }} data-purpose-count={stat.value} aria-hidden="true">{stat.value}</b><span aria-hidden="true">{stat.suffix}</span></p>
        </div>)}
      </div>
    </div>
  </section>;
}
