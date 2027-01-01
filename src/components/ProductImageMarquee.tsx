import { useRef, useState, type CSSProperties } from 'react';
import { useAnimationVisibility } from '../hooks/useAnimationVisibility';
import { Pause, Play } from 'lucide-react';
import { FittedProductImage } from './FittedProductImage';
import './product-image-marquee.css';

type ProductImage = { src: string; alt: string };

export function ProductImageMarquee({ images, label }: { images: ProductImage[]; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const visible = useAnimationVisibility(root);
  const [paused, setPaused] = useState(false);
  if (!images.length) return null;
  const uniqueImages = images.filter((image, i) => images.findIndex(item => item.src === image.src) === i);
  const midpoint = Math.ceil(uniqueImages.length / 2);
  const rows = [uniqueImages.slice(0, midpoint), uniqueImages.slice(midpoint)].filter(row => row.length);
  return <div ref={root} className="product-image-marquee" data-running={visible && !paused} role="region" aria-label={label}>
    <div className="product-marquee-toolbar"><span>Explore the details</span><button type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play image animation' : 'Pause image animation'} aria-pressed={paused}>{paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}{paused ? 'Play' : 'Pause'}</button></div>
    {rows.map((row, rowIndex) => {
      const repeated = row;
      return <div className="product-marquee-lane" key={rowIndex} tabIndex={0} aria-label={`${label}, row ${rowIndex + 1}`}>
        <div className="product-marquee-track" style={{ '--marquee-duration': `${repeated.length * 6}s` } as CSSProperties}>
          {[0, 1].map(copy => <div className="product-marquee-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {repeated.map((image, i) => <figure className="product-marquee-image" key={`${image.src}-${i}`} aria-hidden={i >= row.length ? true : undefined}><FittedProductImage src={image.src} alt={image.alt} /></figure>)}
          </div>)}
        </div>
      </div>;
    })}
  </div>;
}
