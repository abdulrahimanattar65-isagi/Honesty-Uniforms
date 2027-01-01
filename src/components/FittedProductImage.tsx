import type { CSSProperties } from 'react';
import productImageBounds from '../data/productImageBounds.json';
import './fitted-product-image.css';

const boundsBySource: Record<string, number[]> = productImageBounds;

export function FittedProductImage({ src, alt }: { src: string; alt: string }) {
  const bounds = boundsBySource[src];
  if (!bounds) return <img src={src} alt={alt} width="800" height="1000" loading="lazy" decoding="async" draggable={false} />;
  const [width, height, left, top, right, bottom] = bounds;
  const modelWidth = right - left;
  const modelHeight = bottom - top;
  // Fit the visible subject, rather than its transparent canvas, inside the card.
  // The original image stays lazy-loaded and keeps its natural proportions.
  return <div className="product-model-frame">
    <div className="product-model-crop" style={{ '--model-ratio': modelWidth / modelHeight } as CSSProperties}>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" draggable={false} style={{
        width: `${width / modelWidth * 100}%`,
        height: `${height / modelHeight * 100}%`,
        left: `${-left / modelWidth * 100}%`,
        top: `${-top / modelHeight * 100}%`,
      }} />
    </div>
  </div>;
}
