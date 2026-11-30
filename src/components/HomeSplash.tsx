import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight } from 'lucide-react';
import './home-splash.css';

let played = false;

export function HomeSplash() {
  const [open, setOpen] = useState(() => !played && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [leaving, setLeaving] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function finish() {
    played = true;
    setLeaving(true);
    video.current?.pause();
    if (finishTimer.current === null) finishTimer.current = setTimeout(() => setOpen(false), 1000);
  }
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const background = Array.from(document.querySelectorAll<HTMLElement>('#main-content, .site-navigation, .site-footer'));
    const inertStates = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    document.body.style.overflow = 'hidden';
    skip.current?.focus({ preventScroll: true });
    const failSafe = setTimeout(finish, 15000);
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') finish(); }
    window.addEventListener('keydown', escape);
    return () => {
      clearTimeout(failSafe);
      document.body.style.overflow = previousOverflow;
      background.forEach((element, index) => { element.inert = inertStates[index]; });
      window.removeEventListener('keydown', escape);
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => () => {
    if (finishTimer.current !== null) clearTimeout(finishTimer.current);
  }, []);
  if (!open) return null;
  return createPortal(<div className={`home-splash${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Welcome to Honesty Uniforms" data-native-cursor>
    <video ref={video} className="home-splash-video" src="/assets/images/splash/homepage-intro-logo.mp4" poster="/assets/images/splash/poster.jpg?v=3" autoPlay muted playsInline preload="auto" aria-hidden="true" onEnded={finish} onError={finish} onCanPlay={() => { if (!leaving && !video.current?.ended) video.current?.play().catch(finish); }} />
    <button ref={skip} className="home-splash-skip" type="button" onClick={finish}>Skip intro<ArrowUpRight size={16} aria-hidden="true" /></button>
  </div>, document.body);
}
