import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import './gallery-experience.css';

type GalleryImage = { src: string; alt: string };
const factoryImage: GalleryImage = { src: '/assets/images/gallery-factory-exterior.png', alt: 'Honesty Uniforms factory exterior in Hubballi' };
export function GalleryExperience({ images }: { images: GalleryImage[] }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const allImages = [factoryImage, ...images];
  const activeImage = selected === null ? null : allImages[selected];
  const isOpen = selected !== null;
  const navigate = (direction: number) => setSelected(index => index === null ? null : (index + direction + allImages.length) % allImages.length);

  useEffect(() => {
    if (!isOpen || !viewer.current) return;
    const dialog = viewer.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return <>
    <section className="factory-gallery" aria-labelledby="factory-gallery-title">
      <header className="factory-gallery-header page-width"><h1 id="factory-gallery-title">Gallery</h1></header>
      <div className="gallery-mosaic">
        {allImages.map((image, index) => {
          const group = Math.floor(index / 5);
          const position = index % 5;
          return <figure className={`gallery-mosaic-photo gallery-mosaic-photo-${index % 10}`} key={image.src} style={{
            '--desktop-row': group * 3 + (position < 3 ? 1 : 3),
            '--mobile-row': group * 5 + (position === 0 ? 1 : position < 3 ? 3 : 5),
          } as CSSProperties}>
            <button type="button" className="factory-photo-open" aria-label={`View image: ${image.alt}`} aria-haspopup="dialog" onClick={() => setSelected(index)}>
              <img src={image.src} alt={image.alt} width="1000" height="800" loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" />
              <span className="gallery-photo-expand" aria-hidden="true"><ArrowUpRight size={19} /></span>
            </button>
          </figure>;
        })}
      </div>
    </section>
    {createPortal(<dialog ref={viewer} className="gallery-viewer" aria-label="Gallery image viewer" aria-describedby={activeImage ? 'gallery-viewer-caption' : undefined} data-native-cursor onClose={() => setSelected(null)} onCancel={event => { event.preventDefault(); setSelected(null); }} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setSelected(null);
    }} onKeyDown={event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); navigate(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); navigate(1); }
    }}>
      {activeImage && <>
        <div className="gallery-viewer-toolbar"><span>Gallery <span aria-live="polite">{selected! + 1} / {allImages.length}</span></span><button type="button" autoFocus className="gallery-viewer-control" aria-label="Close image viewer" onClick={() => setSelected(null)}><X size={22} aria-hidden="true" /></button></div>
        <div className="gallery-viewer-image"><img src={activeImage.src} alt={activeImage.alt} /></div>
        <div className="gallery-viewer-footer"><p id="gallery-viewer-caption" aria-live="polite">{activeImage.alt}</p><div className="gallery-viewer-navigation"><button type="button" className="gallery-viewer-control" aria-label="Previous image" onClick={() => navigate(-1)}><ChevronLeft size={22} aria-hidden="true" /></button><button type="button" className="gallery-viewer-control" aria-label="Next image" onClick={() => navigate(1)}><ChevronRight size={22} aria-hidden="true" /></button></div></div>
      </>}
    </dialog>, document.body)}
  </>;
}
