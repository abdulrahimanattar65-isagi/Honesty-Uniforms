import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { heroProducts as categories, content } from '../data/content';

export function HeroShowcase() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const dragEnd = useRef(-Infinity);
  const category = categories[active], nextIndex = (active + 1) % categories.length, prevIndex = (active + categories.length - 1) % categories.length;
  const scene = { '--scene': category.scene, '--glow': category.glow } as CSSProperties;
  useEffect(() => { setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  useEffect(() => {
    if (!playing || reduced) return;
    const timer = window.setInterval(() => { if (!document.hidden) setActive(v => (v + 1) % categories.length); }, 2800);
    return () => clearInterval(timer);
  }, [active, playing, reduced]);
  function choose(i: number) { setActive((i + categories.length) % categories.length); }
  return <section className="video-hero" aria-labelledby="hero-title">
    <div className="showcase" style={scene}>
      <div className="copy"><p className="eyebrow">{content.hero.label}</p><h1 className="hero-title" id="hero-title">{content.hero.heading}</h1><h2 className="quote" aria-live="polite">{category.name}</h2><p className="description">{content.hero.tagline}</p><Link className="primary-button" to={`/products/${category.slug}`}>{content.introduction.button}<ChevronRight size={12} /></Link><div className="product-variants" role="group" aria-label="Uniform collections">{categories.map((item, i) => <button key={item.hero} className="product-variant" aria-label={`${item.name} ${i + 1}`} aria-pressed={active === i} title={item.name} onClick={() => { setPlaying(false); choose(i); }}><span style={{ backgroundColor: ['#f1d04a', '#35414f', '#833c80', '#efb3ca', '#26376a', '#777b83', '#9dd8d8'][i] }} /></button>)}</div></div>
      <div className="product-stage" ref={stage} role="region" aria-roledescription="carousel" aria-label="Uniform collections" tabIndex={0} onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); setPlaying(false); choose(active + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); setPlaying(false); choose(active - 1); } }} onPointerDown={event => { if (event.pointerType === 'mouse' && event.button !== 0) return; drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId }; }} onPointerUp={event => { const start = drag.current; drag.current = null; if (!start || event.pointerId !== start.id) return; const dx = event.clientX - start.x, dy = event.clientY - start.y; if (Math.abs(dx) > 30 && Math.abs(dx) > 1.2 * Math.abs(dy)) { dragEnd.current = performance.now(); setPlaying(false); choose(active + (dx < 0 ? 1 : -1)); } }} onPointerCancel={() => { drag.current = null; }}>
        <div className="product-shadow" /><div className="product-tilt"><AnimatePresence mode="wait" initial={false}><motion.img key={category.hero} className="product-image" src={encodeURI(category.hero)} width="1024" height="1536" alt={category.name} draggable={false} fetchPriority="high" initial={reduced ? false : { opacity: 0, y: 24, scale: .9, rotateY: -14 }} animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -18, scale: reduced ? 1 : 1.04 }} style={{ x: '-50%' }} transition={{ duration: reduced ? 0 : .45, ease: [.2, .8, .2, 1] }} /></AnimatePresence></div>
      </div>
      <button className="floating-preview floating-preview-top" aria-label={`Previous collection: ${categories[prevIndex].name}`} onClick={() => choose(prevIndex)}><img src={encodeURI(categories[prevIndex].hero)} width="1024" height="1536" alt={categories[prevIndex].name} loading="lazy" /></button>
      <button className="floating-preview floating-preview-bottom" aria-label={`Next collection: ${categories[nextIndex].name}`} onClick={() => choose(nextIndex)}><img src={encodeURI(categories[nextIndex].hero)} width="1024" height="1536" alt={categories[nextIndex].name} loading="lazy" /></button>
      <footer className="showcase-footer"><div className="playback"><div className="arrows"><button className="arrow" aria-label="Previous collection" onClick={() => choose(active - 1)}><ArrowLeft /></button><button className="arrow" aria-label="Next collection" onClick={() => choose(active + 1)}><ArrowRight /></button></div><span>{String(active + 1).padStart(2, '0')} / {String(categories.length).padStart(2, '0')}</span></div><p className="tagline"><a href="https://www.honestyuniforms.com/">{content.hero.website}</a></p></footer>
    </div>
  </section>;
}
