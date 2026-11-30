import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import './gallery-experience.css';

type GalleryImage = { src: string; alt: string };
const factoryImage: GalleryImage = { src: '/assets/images/gallery/factory-exterior.png', alt: 'Honesty Uniforms factory exterior in Hubballi' };

// Percentage coordinates keep the collage centred at every desktop size.
const positions = [
  [1, 5, 14, 20], [17, 1, 17, 22], [36, 4, 15, 19], [53, 1, 13, 22], [68, 4, 15, 19], [85, 2, 14, 22],
  [1, 28, 12, 24], [15, 26, 10, 18], [76, 26, 10, 18], [88, 27, 11, 24],
  [2, 55, 11, 19], [15, 47, 10, 23], [76, 47, 10, 23], [88, 54, 11, 21],
  [1, 77, 12, 20], [15, 73, 10, 24], [27, 70, 14, 25], [43, 73, 14, 23], [59, 70, 15, 26], [76, 73, 10, 24], [88, 78, 11, 20],
  [27, 25, 14, 7], [43, 25, 14, 7], [59, 25, 15, 7],
];

export function GalleryExperience({ images }: { images: GalleryImage[] }) {
  const root = useRef<HTMLElement>(null);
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

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const board = root.current!.querySelector('.factory-collage');
      const photos = root.current!.querySelectorAll('.factory-collage-photo');
      const hint = root.current!.querySelector('.factory-gallery-hint');
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 1.7}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(board, { scale: () => window.innerWidth < 700 ? 1.4 : 2.45 }, { scale: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .fromTo(photos, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, stagger: { amount: .35, from: 'center' }, duration: .9, ease: 'power2.out' }, .3)
        .to(hint, { opacity: 0, duration: .25 }, 0)
        .to({}, { duration: .25 });
    }, root);
    return () => media.revert();
  }, []);

  return <>
    <section className="factory-gallery" ref={root} aria-labelledby="factory-gallery-title">
      <header className="factory-gallery-header"><p>OUR PEOPLE. OUR PROCESS. OUR HOME.</p><h1 id="factory-gallery-title">Gallery</h1></header>
      <div className="factory-gallery-window">
        <div className="factory-collage">
          <figure className="factory-collage-centre">
            <button type="button" className="factory-photo-open" aria-label={`View image: ${factoryImage.alt}`} aria-haspopup="dialog" onClick={() => setSelected(0)}><img src={factoryImage.src} alt={factoryImage.alt} width="1672" height="941" fetchPriority="high" /></button>
            <figcaption><span>WHERE EVERY UNIFORM BEGINS</span><strong>Honesty Uniforms, Hubballi</strong></figcaption>
          </figure>
          {images.map((image, i) => {
            const [x, y, w, h] = positions[i % positions.length];
            const mobileRow = Math.floor(i / 4);
            return <figure className="factory-collage-photo" key={image.src} style={{
              '--photo-x': `${x}%`, '--photo-y': `${y}%`, '--photo-w': `${w}%`, '--photo-h': `${h}%`,
              '--mobile-x': `${2 + (i % 4) * 24.5}%`, '--mobile-y': `${mobileRow < 3 ? 2 + mobileRow * 10.5 : 68 + (mobileRow - 3) * 10.5}%`,
            } as CSSProperties}><button type="button" className="factory-photo-open" aria-label={`View image: ${image.alt}`} aria-haspopup="dialog" onClick={() => setSelected(i + 1)}><img src={image.src} alt={image.alt} width="800" height="800" decoding="async" loading={i < 6 ? 'eager' : 'lazy'} /></button></figure>;
          })}
        </div>
      </div>
      <p className="factory-gallery-hint">Scroll to explore our world <ArrowDown size={16} aria-hidden="true" /></p>
      <div className="factory-gallery-bottom"><span>CRAFTED TOGETHER, EVERY DAY.</span><span>01 FACTORY · {images.length} MOMENTS</span></div>
    </section>
    <section className="factory-gallery-outro page-width"><div><p className="eyebrow">Behind every stitch</p><h2>People. Precision. Pride.</h2><p>A closer look at the people and processes that bring your uniforms to life.</p></div><Link className="button button-navy" to="/contact">Create with us <ArrowUpRight size={18} /></Link></section>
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
