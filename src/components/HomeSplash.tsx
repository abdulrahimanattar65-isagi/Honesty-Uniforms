import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { logo } from '../data/content';
import './home-splash.css';

let played = false;

export function HomeSplash() {
  const [open, setOpen] = useState(() => !played && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [leaving, setLeaving] = useState(false);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function finish() {
    played = true;
    setLeaving(true);
    if (finishTimer.current === null) finishTimer.current = setTimeout(() => setOpen(false), 1800);
  }
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const previousFocus = document.activeElement;
    const background = Array.from(document.querySelectorAll<HTMLElement>('#main-content, .site-navigation, .site-footer'));
    const inertStates = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight) + scrollbarWidth}px`;
    document.body.style.overflow = 'hidden';
    const logoTimer = setTimeout(finish, 2000);
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') finish(); }
    window.addEventListener('keydown', escape);
    return () => {
      clearTimeout(logoTimer);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      background.forEach((element, index) => { element.inert = inertStates[index]; });
      window.removeEventListener('keydown', escape);
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => () => {
    if (finishTimer.current !== null) clearTimeout(finishTimer.current);
  }, []);
  if (!open) return null;
  return createPortal(<div className={`home-splash${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Welcome to Honesty Uniforms" data-native-cursor onTransitionEnd={event => { if (leaving && event.target === event.currentTarget && event.propertyName === 'opacity') setOpen(false); }}>
    <img className="home-splash-logo" src={logo} width="2045" height="769" alt="Honesty Uniforms" fetchPriority="high" />
  </div>, document.body);
}
