import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Pause, Play } from 'lucide-react';
import './product-image-marquee.css';

type ProductImage = { src: string; alt: string };

export function ProductImageMarquee({ images, label }: { images: ProductImage[]; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  if (!images.length) return null;
  const rows = [images.filter((_, i) => i % 2 === 0), images.filter((_, i) => i % 2 === 1)];
  if (!rows[1].length) rows[1] = rows[0];
  return <div ref={root} className="product-image-marquee" data-running={visible && !paused} role="region" aria-label={label}>
    <div className="product-marquee-toolbar"><span>Explore the details</span><button type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play image animation' : 'Pause image animation'} aria-pressed={paused}>{paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}{paused ? 'Play' : 'Pause'}</button></div>
    {rows.map((row, rowIndex) => {
      const repeated = Array.from({ length: Math.max(6, row.length) }, (_, i) => row[i % row.length]);
      return <div className="product-marquee-lane" key={rowIndex} tabIndex={0} aria-label={`${label}, row ${rowIndex + 1}`}>
        <div className="product-marquee-track" style={{ '--marquee-duration': `${repeated.length * 6}s` } as CSSProperties}>
          {[0, 1].map(copy => <div className="product-marquee-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {repeated.map((image, i) => <figure className="product-marquee-image" key={`${image.src}-${i}`} aria-hidden={i >= row.length ? true : undefined}><img src={image.src} alt={image.alt} width="800" height="1000" loading="lazy" decoding="async" draggable={false} /></figure>)}
          </div>)}
        </div>
      </div>;
    })}
  </div>;
}
