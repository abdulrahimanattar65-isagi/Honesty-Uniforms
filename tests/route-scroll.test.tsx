import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React, { useRef } from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost', pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
dom.window.matchMedia = ((query: string) => ({ matches: query.includes('reduced-motion: reduce'), media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })) as any;
let scrollPosition = 0;
dom.window.scrollTo = ((options: ScrollToOptions) => { scrollPosition = options.top ?? 0; }) as any;
Object.defineProperty(dom.window, 'scrollY', { get: () => scrollPosition });
Object.defineProperty(dom.window, 'pageYOffset', { get: () => scrollPosition });
const { render, cleanup, act } = await import('@testing-library/react');
const { useScrollReveal } = await import('../src/hooks/useScrollReveal');
const { gsap } = await import('gsap');
const { ScrollTrigger } = await import('gsap/ScrollTrigger');

function Page({ path }: { path: string }) {
  const root = useRef<HTMLElement>(null);
  useScrollReveal(root, path);
  return <main ref={root}><h1 data-reveal>{path}</h1><div data-mask="bottom">Photo</div></main>;
}
afterEach(cleanup);
after(() => { ScrollTrigger.disable(); gsap.ticker.sleep(); dom.window.close(); });

test('each route resets deep scroll, including About and reduced-motion pages', () => {
  const view = render(<Page path="/products/school-uniforms" />);
  for (const path of ['/about', '/products', '/products/college-uniforms', '/contact', '/']) {
    scrollPosition = 2800;
    view.rerender(<Page path={path} />);
    assert.equal(scrollPosition, 0, `${path} starts at the top`);
    assert.equal(view.container.querySelector('h1')?.style.opacity, '');
    assert.equal(view.container.querySelector('[data-mask]')?.getAttribute('style'), null);
  }
});

test('route layouts refresh after navigation and late image loads, then stop on unmount', async () => {
  const originalRefresh = ScrollTrigger.refresh;
  let refreshes = 0;
  ScrollTrigger.refresh = (() => { refreshes++; }) as typeof ScrollTrigger.refresh;
  try {
    const view = render(<Page path="/products" />);
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    assert.ok(refreshes > 0);
    const beforeLoad = refreshes;
    view.container.querySelector('[data-mask]')!.dispatchEvent(new dom.window.Event('load'));
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    assert.ok(refreshes > beforeLoad, 'late assets recalculate animation positions');
    view.rerender(<Page path="/about" />);
    view.unmount();
    const afterUnmount = refreshes;
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    assert.equal(refreshes, afterUnmount, 'old route refresh is cancelled');
  } finally { ScrollTrigger.refresh = originalRefresh; }
});

test('the first route refresh cannot restore the previous page scroll, while late loads preserve user scroll', async () => {
  const originalRefresh = ScrollTrigger.refresh;
  let restoreOldPosition = true;
  ScrollTrigger.refresh = (() => {
    if (restoreOldPosition) scrollPosition = 3500;
  }) as typeof ScrollTrigger.refresh;
  try {
    const view = render(<Page path="/about" />);
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    assert.equal(scrollPosition, 0, 'About stays at the top after pin layout refresh');
    restoreOldPosition = false;
    scrollPosition = 600;
    view.container.querySelector('[data-mask]')!.dispatchEvent(new dom.window.Event('load'));
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    assert.equal(scrollPosition, 600, 'loading another image does not jump back to the top');
  } finally {
    ScrollTrigger.refresh = originalRefresh;
  }
});
