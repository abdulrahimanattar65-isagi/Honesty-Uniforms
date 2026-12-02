import { useEffect, useRef, useState } from 'react';
import { useAnimationVisibility } from '../hooks/useAnimationVisibility';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown, Shirt } from 'lucide-react';
import { Link } from 'react-router-dom';
import { heroProducts, content } from '../data/content';
import './editorial-hero.css';

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
export function HeroShowcase() {
  const root = useRef<HTMLElement>(null);
  const visible = useAnimationVisibility(root);
  const [mobileLayout, setMobileLayout] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 959px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 959px)');
    const update = () => setMobileLayout(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [active, setActive] = useState(6);
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!visible) return;
    // Fetch only the next slide, at low priority, after the current page paints.
    const timer = window.setTimeout(() => {
      const image = new Image();
      image.fetchPriority = 'low';
      image.decoding = 'async';
      image.src = heroProducts[(active + 1) % heroProducts.length].hero;
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [active, visible]);
  useEffect(() => {
    if (paused || reducedMotion || !visible) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(previous => (previous + 1) % heroProducts.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, active, visible]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(heroProducts.map(() => 'M'));
  const product = heroProducts[active];
  const nextProduct = heroProducts[(active + 1) % heroProducts.length];
  const categoryWord = product.name.replace(/ Uniforms$/, '').toUpperCase();
  const uniqueCategories = heroProducts.filter((p, i, all) => all.findIndex(item => item.slug === p.slug) === i);
  function choose(index: number) { setActive((index + heroProducts.length) % heroProducts.length); }
  return <section ref={root} className="campaign-hero" aria-labelledby="hero-title" onFocusCapture={() => setPaused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}><div className="campaign-frame">
    <div className="campaign-watermark" aria-hidden="true">{categoryWord}</div>
    
    <div className="campaign-body">
      <div className="campaign-copy"><p className="campaign-eyebrow"><span aria-hidden="true" />{content.hero.label}</p><h1 id="hero-title" aria-label={content.hero.heading}><span className={categoryWord.length > 15 ? 'campaign-long-category' : ''}>{categoryWord}</span><span>UNIFORMS THAT</span><span className="campaign-heading-last">REFLECT YOUR IDENTITY</span></h1><p className="campaign-tagline">{content.hero.tagline}</p><Link className="campaign-explore" to="/products">Explore Collections<ArrowRight size={22} aria-hidden="true" /></Link></div>
      <div className="campaign-product" role="region" aria-roledescription="carousel" aria-label="Uniform collections" tabIndex={0} onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); choose(active + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); choose(active - 1); } }}>
        <span className="campaign-ground" aria-hidden="true" /><AnimatePresence initial={false}>
          <motion.img key={product.hero} className="campaign-product-image" src={product.hero} width="1024" height="1536" alt={product.name} fetchPriority="high" draggable={false}
            initial={reducedMotion ? false : { x: '28vw', y: '30vh', rotate: 10, scale: .18, opacity: 0 }}
            animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: '-12vw', y: '-65vh', rotate: -12, scale: .08, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 1.25, ease: [.22, 1, .36, 1] }} />
        </AnimatePresence>
      </div>
      <div className="campaign-options"><div className="campaign-category"><label htmlFor="campaign-category">SELECT CATEGORY</label><div className="campaign-select-wrap"><Shirt size={24} strokeWidth={1.4} aria-hidden="true" /><select id="campaign-category" value={product.slug} onChange={event => { let index = 0; heroProducts.forEach((p, i) => { if (p.slug === event.target.value) index = i; }); choose(index); }}>{uniqueCategories.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select><ChevronDown size={19} aria-hidden="true" /></div></div><div className="campaign-size"><p id="campaign-size-label">SELECT SIZE</p><div role="group" aria-labelledby="campaign-size-label">{sizes.map(size => <button key={size} aria-pressed={selectedSizes[active] === size} onClick={() => setSelectedSizes(previous => previous.map((value, i) => i === active ? size : value))}>{size}</button>)}</div></div></div>
      {!mobileLayout && <button className="campaign-next-preview" onClick={() => choose(active + 1)} aria-label={`Next collection: ${nextProduct.name}`}><img src={nextProduct.hero} alt="" width="100" height="120" /><span><small>UP NEXT</small>{nextProduct.name}</span><ArrowRight size={16} aria-hidden="true" /></button>}
    </div>

  </div></section>;
}
