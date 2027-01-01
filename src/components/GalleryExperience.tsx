import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMeasuredLayoutEffect } from '../hooks/useMeasuredLayoutEffect';
import { Breadcrumbs } from './Breadcrumbs';
import './gallery-experience.css';
import './desktop-gallery.css';
import './product-page-actions.css';

type GalleryImage = { src: string; alt: string };
const factoryImage: GalleryImage = { src: '/assets/images/gallery-centre-honesty-factory.png', alt: 'Honesty Uniforms factory exterior in Hubballi' };

function DesktopGallery({ images, onSelect }: { images: GalleryImage[]; onSelect: (index: number) => void }) {
  const surroundingImages = images;
  const root = useRef<HTMLElement>(null);
  useMeasuredLayoutEffect(root, () => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(min-width: 700px) and (prefers-reduced-motion: no-preference)', () => {
      const board = root.current!.querySelector('.factory-collage');
      const photos = root.current!.querySelectorAll('.factory-collage-photo');
      const hint = root.current!.querySelector('.desktop-gallery-hint');
      gsap.timeline({ scrollTrigger: {
        trigger: root.current, start: 'top top', end: () => `+=${window.innerHeight * 1.7}`,
        pin: true, scrub: 1, invalidateOnRefresh: true,
      } })
        .fromTo(board, { scale: 2.45 }, { scale: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .fromTo(photos, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, stagger: { amount: .35, from: 'center' }, duration: .9, ease: 'power2.out' }, .3)
        .to(hint, { opacity: 0, duration: .25 }, 0)
        .to({}, { duration: .25 });
    }, root);
    return () => media.revert();
  }, []);

  return <>
    <section ref={root} className="desktop-gallery" aria-labelledby="factory-gallery-title">
      <header className="desktop-gallery-header"><p>OUR PEOPLE. OUR PROCESS. OUR HOME.</p><h1 id="factory-gallery-title">Gallery</h1></header>
      <div className="desktop-gallery-window"><div className="factory-collage">
        <figure className="factory-collage-centre"><button type="button" className="factory-photo-open" aria-label={`View image: ${factoryImage.alt}`} aria-haspopup="dialog" onClick={() => onSelect(0)}><img src={factoryImage.src} alt={factoryImage.alt} width="1672" height="941" fetchPriority="high" /></button></figure>
        {surroundingImages.map((image, index) => <figure className="factory-collage-photo" key={image.src}><button type="button" className="factory-photo-open" aria-label={`View image: ${image.alt}`} aria-haspopup="dialog" onClick={() => onSelect(index + 1)}><img src={image.src} alt={image.alt} width="800" height="800" decoding="async" loading={index < 6 ? 'eager' : 'lazy'} /></button></figure>)}
      </div></div>
      <p className="desktop-gallery-hint">Scroll to explore our world <ArrowDown size={16} aria-hidden="true" /></p>
      <div className="desktop-gallery-bottom"><span>CRAFTED TOGETHER, EVERY DAY.</span><span>01 FACTORY · {images.length} MOMENTS</span></div>
    </section>
  </>;
}

export function GalleryExperience({ images }: { images: GalleryImage[] }) {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 699px)').matches);
  const viewer = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const allImages = [factoryImage, ...images];
  const activeImage = selected === null ? null : allImages[selected];
  const isOpen = selected !== null;
  const navigate = (direction: number) => setSelected(index => index === null ? null : (index + direction + allImages.length) % allImages.length);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 699px)');
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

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
    <div className="product-page-actions page-width"><Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]} /></div>
    {mobile ? <section className="factory-gallery" aria-labelledby="factory-gallery-title">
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
    </section> : <DesktopGallery images={images} onSelect={setSelected} />}
    <section className="desktop-gallery-outro page-width"><div><p className="eyebrow">Behind every stitch</p><h2>People. Precision. Pride.</h2><p>A closer look at the people and processes that bring your uniforms to life.</p></div><Link className="button button-navy" to="/contact">Create with us <ArrowUpRight size={18} aria-hidden="true" /></Link></section>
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
        <div className="gallery-viewer-stage">
          <div className="gallery-viewer-image">
          <button type="button" className="gallery-viewer-control gallery-viewer-previous" aria-label="Previous image" onClick={() => navigate(-1)}><ChevronLeft size={22} aria-hidden="true" /></button>
          <img src={activeImage.src} alt={activeImage.alt} />
          <button type="button" className="gallery-viewer-control gallery-viewer-next" aria-label="Next image" onClick={() => navigate(1)}><ChevronRight size={22} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="gallery-viewer-footer"><p id="gallery-viewer-caption" aria-live="polite">{activeImage.alt}</p></div>
      </>}
    </dialog>, document.body)}
  </>;
}
