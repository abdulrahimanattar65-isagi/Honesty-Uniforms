import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost', pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let mobile = true;
let reduced = false;
dom.window.matchMedia = ((query: string) => ({
  get matches() { return query.includes('reduced-motion: reduce') ? reduced : query.includes('max-width: 599px') ? mobile : false; },
  media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
})) as any;
let visibility: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
class Observer {
  constructor(callback: typeof visibility) { visibility = callback; }
  observe() {}
  disconnect() {}
}
(globalThis as any).IntersectionObserver = Observer;
(dom.window as any).IntersectionObserver = Observer;
let tick: (() => void) | undefined;
let cleared = false;
dom.window.setInterval = ((callback: () => void) => { tick = callback; return 1; }) as any;
dom.window.clearInterval = (() => { cleared = true; }) as any;
Object.defineProperty(dom.window.HTMLElement.prototype, 'offsetLeft', { get() {
  return this.classList.contains('testimonial-note') ? Array.from(this.parentElement!.children).indexOf(this) * 316 : 0;
} });
dom.window.HTMLElement.prototype.scrollTo = function (options: any) {
  this.scrollLeft = options.left;
  this.dispatchEvent(new dom.window.Event('scroll'));
};
const { render, cleanup, screen, fireEvent, act } = await import('@testing-library/react');
const { Testimonials } = await import('../src/components/Sections');
afterEach(() => { cleanup(); mobile = true; reduced = false; });
after(() => dom.window.close());

test('mobile starts at the first review and dots follow swipes and navigate to each review', () => {
  render(<Testimonials />);
  const slider = screen.getByRole('region', { name: 'Customer testimonials' });
  const dots = screen.getAllByRole('button', { name: /^Show testimonial/ });
  assert.equal(slider.scrollLeft, 0);
  assert.equal(dots.length, screen.getAllByRole('article').length);
  assert.equal(dots[0].getAttribute('aria-current'), 'true');
  slider.scrollLeft = 316;
  fireEvent.scroll(slider);
  assert.equal(dots[1].getAttribute('aria-current'), 'true');
  assert.equal(dots[0].getAttribute('aria-current'), null);
  fireEvent.click(dots[3]);
  assert.equal(slider.scrollLeft, 948);
  assert.equal(dots[3].getAttribute('aria-current'), 'true');
});

test('autoplay waits until visible, advances whole cards, respects reduced motion and cleans up', () => {
  const originalNow = Object.getOwnPropertyDescriptor(performance, 'now');
  let now = 10000;
  Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
  try {
    const view = render(<Testimonials />);
    const slider = screen.getByRole('region', { name: 'Customer testimonials' });
    act(() => tick!());
    assert.equal(slider.scrollLeft, 0, 'offscreen cards stay at the beginning');
    visibility!([{ isIntersecting: true }]);
    act(() => tick!());
    assert.equal(slider.scrollLeft, 0, 'first review stays readable before advancing');
    now += 6001;
    act(() => tick!());
    assert.equal(slider.scrollLeft, 316);
    assert.equal(screen.getAllByRole('button', { name: /^Show testimonial/ })[1].getAttribute('aria-current'), 'true');
    reduced = true;
    now += 6001;
    act(() => tick!());
    assert.equal(slider.scrollLeft, 316, 'reduced motion disables autoplay');
    view.unmount();
    assert.equal(cleared, true);
  } finally {
    if (originalNow) Object.defineProperty(performance, 'now', originalNow);
    else delete (performance as any).now;
  }
});

test('desktop keeps the review collage without mobile controls', () => {
  mobile = false;
  reduced = true;
  render(<Testimonials />);
  assert.ok(screen.getAllByRole('article').length > 0);
  assert.equal(screen.queryByRole('navigation', { name: 'Choose a testimonial' }), null);
});
