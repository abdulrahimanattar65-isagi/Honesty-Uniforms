import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Ruler, Shirt, Sparkles } from 'lucide-react';
import { content } from '../data/content';
import './latest-news.css';

export function LatestNews() {
  const c = content.blogs;
  const [active, setActive] = useState<number | null>(null);
  const [visibleCard, setVisibleCard] = useState(Math.min(1, c.items.length - 1));
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  useLayoutEffect(() => {
    const slider = track.current;
    if (!slider) return;
    const media = window.matchMedia('(min-width: 700px)');
    const reserveExpandedHeight = () => {
      if (!media.matches) {
        slider.style.removeProperty('--news-expanded-height');
        return;
      }
      const fullHeight = Math.max(0, ...cards.current.map(card => {
        const expansion = card?.querySelector<HTMLElement>('.news-story-expansion');
        const copy = expansion?.firstElementChild;
        if (!card || !expansion || !copy) return 0;
        return card.getBoundingClientRect().height - expansion.getBoundingClientRect().height + copy.scrollHeight;
      }));
      const style = getComputedStyle(slider);
      slider.style.setProperty('--news-expanded-height', `${Math.ceil(fullHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)) + 1}px`);
    };
    // Watch content sizes, not the animated card height, to keep the truck's
    // scroll position stable throughout the drop-down transition.
    const observer = new ResizeObserver(reserveExpandedHeight);
    observer.observe(slider);
    cards.current.forEach(card => card?.querySelectorAll('.news-story-photo, .news-story-caption, .news-story-expansion p, .news-story-read').forEach(element => observer.observe(element)));
    reserveExpandedHeight();
    media.addEventListener('change', reserveExpandedHeight);
    return () => { observer.disconnect(); media.removeEventListener('change', reserveExpandedHeight); };
  }, [c.items.length]);
  useLayoutEffect(() => {
    const media = window.matchMedia('(max-width: 699px)');
    let frame = 0;
    const centerInitialCard = () => {
      cancelAnimationFrame(frame);
      if (!media.matches) return;
      frame = requestAnimationFrame(() => {
        const slider = track.current;
        const card = cards.current[Math.min(1, c.items.length - 1)];
        if (!slider || !card) return;
        slider.scrollLeft = card.offsetLeft - slider.offsetLeft - (slider.clientWidth - card.clientWidth) / 2;
        setVisibleCard(Math.min(1, c.items.length - 1));
      });
    };
    centerInitialCard();
    media.addEventListener('change', centerInitialCard);
    return () => { cancelAnimationFrame(frame); media.removeEventListener('change', centerInitialCard); };
  }, [c.items.length]);
  return <section className="news-showcase page-width" aria-labelledby="latest-news-title">
    <div className="news-stage">
      <div className="news-sewing-backdrop" aria-hidden="true">
        <Scissors className="news-doodle news-doodle-scissors" strokeWidth={1} />
        <Ruler className="news-doodle news-doodle-ruler" strokeWidth={1} />
        <Shirt className="news-doodle news-doodle-shirt" strokeWidth={1} />
        <Sparkles className="news-doodle news-doodle-sparkles" strokeWidth={1} />
        <svg className="news-thread-illustration" viewBox="0 0 1200 700" fill="none" preserveAspectRatio="none"><path d="M10 190C180 30 235 290 100 350S-20 590 170 640M1190 80C980 0 1060 300 1160 320S1220 600 1020 655" stroke="currentColor" strokeDasharray="5 8" /><path d="M485 65L600 20L715 65Q730 75 710 77H490Q470 75 485 65Z M600 20V12Q600 0 612 0" stroke="currentColor" /></svg>
      </div>
      <header className="news-heading" data-reveal><p>{c.label}</p><h2 id="latest-news-title">Latest <em>News.</em></h2><span>Stories, milestones and ideas from Honesty Uniforms.</span></header>
      <div className="news-track" ref={track} onMouseLeave={() => setActive(null)} onScroll={() => {
        const slider = track.current;
        if (!slider) return;
        const center = slider.getBoundingClientRect().left + slider.clientWidth / 2;
        let nearest = 0;
        let distance = Infinity;
        cards.current.forEach((card, index) => {
          if (!card) return;
          const bounds = card.getBoundingClientRect();
          const difference = Math.abs(bounds.left + bounds.width / 2 - center);
          if (difference < distance) { nearest = index; distance = difference; }
        });
        setVisibleCard(nearest);
      }}>
        {c.items.map((item, index) => <article className="news-story" data-active={active === index} key={item.url} ref={element => { cards.current[index] = element; }} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(null); }}>
          <Link to={new URL(item.url).pathname} className="news-story-link" aria-labelledby={`news-story-title-${index}`}>
            <figure className="news-story-photo"><img src={item.image} alt={item.title} width="800" height="600" loading="lazy" /></figure>
            <div className="news-story-caption"><span>{c.category}</span><h3 id={`news-story-title-${index}`}>{item.title}</h3></div>
            <div className="news-story-expansion"><div><p>{item.excerpt}</p><span className="news-story-read">Read the story</span></div></div>
          </Link>
        </article>)}
      </div>
      <nav className="news-pagination" aria-label="Choose a news story">
        {c.items.map((item, index) => <button type="button" key={item.url} aria-label={`Show news story ${index + 1}`} aria-current={visibleCard === index ? 'true' : undefined} onClick={() => {
          const slider = track.current;
          const card = cards.current[index];
          if (!slider || !card) return;
          slider.scrollTo({
            left: slider.scrollLeft + card.getBoundingClientRect().left - slider.getBoundingClientRect().left - (slider.clientWidth - card.clientWidth) / 2,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        }}><span aria-hidden="true" /></button>)}
      </nav>
    </div>
  </section>;
}
