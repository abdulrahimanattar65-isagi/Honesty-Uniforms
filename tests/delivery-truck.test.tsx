import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost', pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let pageHeight = 100;
let scroll = 0;
let mobile = false;
let reduced = false;
dom.window.matchMedia = ((query: string) => ({ matches: query.includes('no-preference') ? !reduced : query.includes('max-width') ? mobile : false, media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })) as any;
Object.defineProperty(dom.window, 'innerHeight', { value: 800 });
Object.defineProperty(dom.window, 'scrollY', { get: () => scroll });
Object.defineProperty(dom.window, 'pageYOffset', { get: () => scroll });
dom.window.scrollTo = ((options: ScrollToOptions | number, y?: number) => { scroll = typeof options === 'number' ? y ?? 0 : options.top ?? 0; }) as any;
const width = () => mobile ? 390 : 1200;
for (const name of ['clientWidth', 'offsetWidth']) Object.defineProperty(dom.window.HTMLElement.prototype, name, { configurable: true, get() {
  return this.classList.contains('delivery-truck') ? mobile ? 225 : 360 : this.matches('.delivery-center-logo img') ? 180 : width();
} });
for (const name of ['clientHeight', 'offsetHeight']) Object.defineProperty(dom.window.HTMLElement.prototype, name, { configurable: true, get() {
  return this === document.documentElement || this === document.body || this.style.height === '100vh' ? 800 : this.id === 'main-content' ? pageHeight : 190;
} });
Object.defineProperty(dom.window.HTMLElement.prototype, 'scrollHeight', { configurable: true, get: () => pageHeight + 700 });
Object.defineProperty(dom.window.HTMLElement.prototype, 'offsetLeft', { configurable: true, get: () => 0 });
dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
  const top = this.classList.contains('delivery-road') ? pageHeight + 80 - scroll : -scroll;
  return { top, bottom: top + this.clientHeight, left: 0, right: this.clientWidth, width: this.clientWidth, height: this.clientHeight, x: 0, y: top, toJSON() {} };
};
const observers = new Set<Observer>();
class Observer {
  elements = new Set<Element>();
  constructor(public callback: () => void) { observers.add(this); }
  observe(element: Element) { this.elements.add(element); }
  disconnect() { observers.delete(this); }
}
(globalThis as any).ResizeObserver = Observer;
(dom.window as any).ResizeObserver = Observer;
const { render, cleanup, act, fireEvent } = await import('@testing-library/react');
const { MemoryRouter, useNavigate } = await import('react-router-dom');
const { DeliveryTruck } = await import('../src/components/DeliveryTruck');
const { gsap } = await import('gsap');
const { ScrollTrigger } = await import('gsap/ScrollTrigger');
function Page() {
  const navigate = useNavigate();
  return <><main id="main-content"><button onClick={() => { scroll = 0; navigate('/next'); }}>Next page</button></main><DeliveryTruck /><footer className="site-footer" /></>;
}
const journey = () => ScrollTrigger.getAll().find(trigger => (trigger.trigger as HTMLElement)?.classList.contains('delivery-road'))!;
afterEach(() => { cleanup(); pageHeight = 100; scroll = 0; mobile = false; reduced = false; });
after(() => { ScrollTrigger.disable(); gsap.ticker.sleep(); dom.window.close(); });

test('truck positions refresh when a lazy page grows after the footer has mounted', async () => {
  for (const phone of [false, true]) {
    mobile = phone;
    pageHeight = 100;
    const view = render(<MemoryRouter><Page /></MemoryRouter>);
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    pageHeight = 3000;
    act(() => {
      observers.forEach(observer => {
        if (observer.elements.has(view.container.querySelector('main')!)) observer.callback();
      });
    });
    await act(() => new Promise(resolve => setTimeout(resolve, 180)));
    assert.ok(journey().start > 2000, `truck must wait for the real page footer, got start ${journey().start}`);
    assert.equal(Number(gsap.getProperty(view.container.querySelector('.delivery-truck')!, 'x')), 0, 'layout changes do not drive the truck before scrolling');
    act(() => {
      scroll = ScrollTrigger.maxScroll(window);
      ScrollTrigger.update();
      journey().getTween()?.progress(1);
    });
    assert.match(view.container.querySelector<HTMLElement>('.delivery-center-logo img')!.style.clipPath, /^inset\(0(?:px)? 0% /, 'scrolling to the bottom reveals the logo');
    view.unmount();
    scroll = 0;
  }
});

test('animated page resizing refreshes the footer only after layout settles', async () => {
  pageHeight = 3000;
  const view = render(<MemoryRouter><Page /></MemoryRouter>);
  await act(() => new Promise(resolve => setTimeout(resolve, 300)));
  const trigger = journey();
  const originalRefresh = trigger.refresh;
  let refreshes = 0;
  trigger.refresh = (() => { refreshes++; }) as typeof trigger.refresh;
  try {
    for (let frame = 0; frame < 3; frame++) {
      act(() => observers.forEach(observer => observer.callback()));
      await act(() => new Promise(resolve => setTimeout(resolve, 40)));
      assert.equal(refreshes, 0, 'scroll layout must not refresh during card expansion');
    }
    await act(() => new Promise(resolve => setTimeout(resolve, 180)));
    assert.equal(refreshes, 1, 'all size changes are coalesced into one refresh');
  } finally { trigger.refresh = originalRefresh; }
  act(() => observers.forEach(observer => observer.callback()));
  view.unmount();
  await act(() => new Promise(resolve => setTimeout(resolve, 180)));
  assert.equal(refreshes, 1, 'pending refresh is cancelled on navigation');
});

test('the logo stays visible when there is no scroll room or reduced motion is requested', async () => {
  for (const preferReduced of [false, true]) {
    reduced = preferReduced;
    pageHeight = 0;
    const view = render(<MemoryRouter><Page /></MemoryRouter>);
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    const clip = view.container.querySelector<HTMLElement>('.delivery-center-logo img')!.style.clipPath;
    assert.ok(clip === '' || /^inset\(0(?:px)? 0% /.test(clip), `logo cannot remain clipped without an animation: ${clip}, reduced=${preferReduced}, maxScroll=${ScrollTrigger.maxScroll(window)}`);
    view.unmount();
  }
});

test('switching pages resets the truck and wheels after a completed journey on desktop and mobile', async () => {
  for (const phone of [false, true]) {
    mobile = phone;
    pageHeight = 3000;
    const view = render(<MemoryRouter><Page /></MemoryRouter>);
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    act(() => { journey().animation!.progress(1); });
    const brand = () => view.container.querySelector<HTMLElement>('.delivery-center-logo img')!;
    assert.match(brand().style.clipPath, /^inset\(0(?:px)? 0% /, 'completed journey reveals the whole logo');
    fireEvent.click(view.getByRole('button', { name: 'Next page' }));
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    assert.equal(Number(gsap.getProperty(view.container.querySelector('.delivery-truck')!, 'x')), 0);
    for (const wheel of view.container.querySelectorAll('.delivery-wheel')) assert.equal(Number(gsap.getProperty(wheel, 'rotation')), 0);
    assert.match(brand().style.clipPath, /^inset\(0(?:px)? 100% /);
    assert.equal(ScrollTrigger.getAll().length, 1, 'only the current journey survives navigation');
    view.unmount();
  }
});
