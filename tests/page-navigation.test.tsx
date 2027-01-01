import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost:5173', pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'HTMLInputElement', 'HTMLTextAreaElement', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let viewportWidth = 1280;
dom.window.matchMedia = ((query: string) => {
  const min = query.match(/min-width:\s*(\d+)px/);
  const max = query.match(/max-width:\s*(\d+)px/);
  return { matches: !query.includes('reduced-motion: reduce') && (!min || viewportWidth >= Number(min[1])) && (!max || viewportWidth <= Number(max[1])), media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} };
}) as any;
let scrollPosition = 0;
dom.window.scrollTo = ((options: ScrollToOptions | number, y?: number) => {
  scrollPosition = typeof options === 'number' ? y ?? 0 : options.top ?? 0;
}) as any;
Object.defineProperty(dom.window, 'scrollY', { get: () => scrollPosition });
Object.defineProperty(dom.window, 'pageYOffset', { get: () => scrollPosition });
dom.window.HTMLElement.prototype.scrollIntoView = () => {};
let collapsedLayout = false;
dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
  if (collapsedLayout) return { x: 0, y: 0, top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, toJSON() {} };
  return { x: 0, y: 500, top: 500, bottom: 700, left: 0, right: 1200, width: 1200, height: 200, toJSON() {} };
};
for (const [key, value] of Object.entries({ clientWidth: 1200, offsetWidth: 1200, clientHeight: 200, offsetHeight: 200, scrollWidth: 3600, scrollHeight: 12000 })) {
  Object.defineProperty(dom.window.HTMLElement.prototype, key, { get: () => collapsedLayout ? 0 : value, configurable: true });
}
class Observer { observe() {} unobserve() {} disconnect() {} }
(globalThis as any).ResizeObserver = Observer;
(globalThis as any).IntersectionObserver = Observer;
(dom.window as any).ResizeObserver = Observer;
(dom.window as any).IntersectionObserver = Observer;
const { render, fireEvent, cleanup, act } = await import('@testing-library/react');
const { MemoryRouter, useNavigate } = await import('react-router-dom');
const { default: App } = await import('../src/App');
const { gsap } = await import('gsap');
const { ScrollTrigger } = await import('gsap/ScrollTrigger');
const { categories, content } = await import('../src/data/content');
const routes = ['/products', '/gallery', ...categories.map(category => `/products/${category.slug}`), ...content.blogs.items.map(article => new URL(article.url).pathname), '/faqs', '/contact', '/', '/about'];
const usedImagePaths = new Set<string>();
function Controls() {
  const navigate = useNavigate();
  return <div>{routes.map(path => <button key={path} onClick={() => navigate(path)}>{path}</button>)}</div>;
}
afterEach(cleanup);
after(() => {
  fs.mkdirSync('.tools', { recursive: true });
  fs.writeFileSync('.tools/navigation-image-usage.json', JSON.stringify([...usedImagePaths].sort(), null, 2));
  ScrollTrigger.disable(); gsap.ticker.sleep(); dom.window.close();
});

test('More about us opens the About page repeatedly from an animated, scrolled homepage', async () => {
  const view = render(<React.StrictMode><MemoryRouter initialEntries={['/contact']}><Controls /><App /></MemoryRouter></React.StrictMode>);
  for (const width of [1280, 390]) {
    viewportWidth = width;
    for (let attempt = 0; attempt < 3; attempt++) {
      fireEvent.click(view.getByRole('button', { name: '/', exact: true }));
      await act(() => new Promise(resolve => setTimeout(resolve, 40)));
      act(() => {
        scrollPosition = 1800;
        ScrollTrigger.update();
        // Exercise cleanup after homepage entrance animations have changed styles.
        ScrollTrigger.getAll().forEach(trigger => {
          if (trigger.trigger && view.container.querySelector('main')?.contains(trigger.trigger)) trigger.animation?.progress(.5);
        });
      });
      fireEvent.click(view.getByRole('link', { name: /more about us/i }));
      await act(() => new Promise(resolve => setTimeout(resolve, 80)));
      assert.equal(scrollPosition, 0, `attempt ${attempt + 1} at ${width}px starts at the top`);
      assert.ok(view.getByRole('heading', { name: 'About Us', level: 1 }));
      assert.ok(view.getByText(/Founded in 2016 by Mahaveer/));
      assert.equal(view.container.querySelectorAll('main').length, 1);
      assert.equal(view.container.querySelectorAll('main .pin-spacer').length, 0);
      assert.equal(view.container.querySelector('.about-story-home'), null);
      for (const element of view.container.querySelectorAll<HTMLElement>('.about-title-fill, .about-story-banner > img, .about-story-visual, .about-story-copy > *')) {
        assert.ok(!element.style.opacity || element.style.opacity === '1');
        assert.equal(element.style.transform, '');
        assert.equal(element.style.clipPath, '');
      }
    }
  }
});

test('outgoing homepage pins are removed before its main element is detached', async () => {
  viewportWidth = 1280;
  const view = render(<MemoryRouter initialEntries={['/contact']}><Controls /><App /></MemoryRouter>);
  fireEvent.click(view.getByRole('button', { name: '/', exact: true }));
  await act(() => new Promise(resolve => setTimeout(resolve, 40)));
  const main = view.container.querySelector('main')!;
  const pinned = document.createElement('section');
  main.appendChild(pinned);
  const trigger = ScrollTrigger.create({ trigger: pinned, pin: true, start: 100, end: 1000 });
  const originalKill = trigger.kill;
  let connectedAtCleanup: boolean | undefined;
  trigger.kill = function (...args) {
    connectedAtCleanup = main.isConnected;
    return originalKill.apply(this, args);
  };
  fireEvent.click(view.getByRole('link', { name: /more about us/i }));
  assert.equal(connectedAtCleanup, true, 'pin reversion must finish before React removes the outgoing page');
});

test('Contact to Home resets scroll before incoming animations initialise, for logo and Home links', async () => {
  const view = render(<MemoryRouter initialEntries={['/contact']}><Controls /><App /></MemoryRouter>);
  const create = ScrollTrigger.create;
  let checking = false;
  const initialScrolls: number[] = [];
  ScrollTrigger.create = ((...args: Parameters<typeof create>) => {
    if (checking) initialScrolls.push(scrollPosition);
    return create(...args);
  }) as typeof create;
  try {
    for (const width of [1280, 390]) {
      viewportWidth = width;
      for (const viaLogo of [true, false]) {
        fireEvent.click(view.getByRole('button', { name: '/contact', exact: true }));
        await act(() => new Promise(resolve => setTimeout(resolve, 40)));
        scrollPosition = 2400;
        checking = true;
        const header = view.container.querySelector('.site-navigation')!;
        const target = viaLogo ? header.querySelector('.brand')! : header.querySelector('.desktop-nav a[href="/"]')!;
        fireEvent.click(target);
        checking = false;
        assert.ok(initialScrolls.length > 0, 'homepage animations were initialised');
        assert.ok(initialScrolls.every(position => position === 0), `incoming animations at ${width}px must measure from the top, got ${initialScrolls}`);
        initialScrolls.length = 0;
        await act(() => new Promise(resolve => setTimeout(resolve, 40)));
        assert.equal(scrollPosition, 0);
        assert.ok(view.getByRole('heading', { name: 'UNIFORMS THAT REFLECT YOUR IDENTITY', level: 1 }));
      }
    }
  } finally { ScrollTrigger.create = create; }
});

test('all pages return Home through the header logo or navigation at desktop and mobile widths', async () => {
  const view = render(<React.StrictMode><MemoryRouter initialEntries={['/contact']}><Controls /><App /></MemoryRouter></React.StrictMode>);
  const create = ScrollTrigger.create;
  const badMeasurements: number[] = [];
  ScrollTrigger.create = ((...args: Parameters<typeof create>) => {
    if (scrollPosition !== 0) badMeasurements.push(scrollPosition);
    return create(...args);
  }) as typeof create;
  try {
    for (const width of [1280, 390]) {
      viewportWidth = width;
      for (const path of routes.filter(path => path !== '/')) {
        for (const viaLogo of [true, false]) {
          scrollPosition = 2300;
          fireEvent.click(view.getByRole('button', { name: path, exact: true }));
          await act(() => new Promise(resolve => setTimeout(resolve, 40)));
          assert.equal(scrollPosition, 0, `${path} opens at the top at ${width}px`);
          scrollPosition = 3100;
          if (viaLogo) {
            fireEvent.click(view.container.querySelector('.site-navigation .brand')!);
          } else if (width < 700) {
            fireEvent.click(view.getByRole('button', { name: 'Open menu' }));
            fireEvent.click(document.querySelector('.mobile-navigation nav a[href="/"]')!);
          } else {
            fireEvent.click(view.container.querySelector('.desktop-nav a[href="/"]')!);
          }
          await act(() => new Promise(resolve => setTimeout(resolve, 40)));
          assert.ok(view.getByRole('heading', { name: content.hero.heading, level: 1 }));
          assert.equal(scrollPosition, 0, `${path} returns Home at the top at ${width}px`);
          assert.notEqual(document.body.style.overflow, 'hidden', 'mobile navigation releases its scroll lock');
          assert.equal(document.querySelector('.home-splash'), null);
          assert.ok(ScrollTrigger.getAll().every(trigger => trigger.trigger?.isConnected), 'no old page triggers survive');
        }
      }
    }
    assert.deepEqual(badMeasurements, [], 'every route initialises animation measurements after resetting scroll');
  } finally { ScrollTrigger.create = create; }
});

test('navigation remains mounted while the incoming page has not been measured yet', async () => {
  const view = render(<MemoryRouter initialEntries={['/contact']}><Controls /><App /></MemoryRouter>);
  for (const path of routes) {
    try {
      collapsedLayout = true;
      fireEvent.click(view.getByRole('button', { name: path, exact: true }));
      assert.ok(view.container.querySelector('.site-navigation'), `${path} keeps the header`);
      assert.ok(view.container.querySelector('main'), `${path} keeps the page`);
    } finally {
      collapsedLayout = false;
    }
    await act(() => new Promise(resolve => setTimeout(resolve, 40)));
    if (path === '/products' || path === '/' || path === '/about') {
      assert.ok(ScrollTrigger.getAll().length > 0, `${path} initialises animations after layout becomes available`);
    }
    for (const trigger of ScrollTrigger.getAll()) assert.ok(trigger.trigger?.isConnected, 'deferred initialisation never targets the old route');
  }
});
for (const width of [1280, 390]) test(`pages paint immediately during repeated navigation at ${width}px with motion and pins enabled`, async () => {
  viewportWidth = width;
  Object.defineProperty(dom.window, 'innerWidth', { value: width, configurable: true });
  const view = render(<React.StrictMode><MemoryRouter initialEntries={['/about']}><Controls /><App /></MemoryRouter></React.StrictMode>);
  for (let cycle = 0; cycle < 2; cycle++) {
    for (const path of routes) {
      scrollPosition = 3500;
      ScrollTrigger.update();
      fireEvent.click(view.getByRole('button', { name: path, exact: true }));
      // Before any animation tick or asset load, route content is readable.
      for (const content of view.container.querySelectorAll<HTMLElement>('main [data-reveal]')) {
        assert.ok(content.style.opacity === '' || content.style.opacity === '1', `${path} content must not wait for a reveal`);
      }
      for (const photo of view.container.querySelectorAll<HTMLElement>('main [data-mask]')) {
        assert.equal(photo.style.clipPath, '', `${path} photos must not be fully clipped`);
      }
      assert.equal(document.querySelector('.home-splash'), null, 'internal navigation never opens the welcome overlay');
      await act(() => new Promise(resolve => setTimeout(resolve, 40)));
      const main = view.container.querySelector('main');
      assert.ok(main?.textContent?.length, `${path} has page content`);
      assert.equal(view.container.querySelectorAll('main').length, 1);
      assert.equal(scrollPosition, 0, `${path} remains at the top after animation refresh`);
      if (path === '/about') {
        assert.equal(main!.querySelectorAll('.pin-spacer').length, 0, 'About has no leftover homepage pin spacing');
        const about = main!.querySelector('.about-story')!;
        assert.ok(!about.classList.contains('about-story-home'));
        for (const selector of ['.about-title-fill', '.about-story-banner > img', '.about-story-visual', '.about-story-copy > *']) {
          for (const element of about.querySelectorAll<HTMLElement>(selector)) {
            assert.ok(!element.style.opacity || element.style.opacity === '1', 'About content is visible');
            assert.equal(element.style.clipPath, '', 'About title is not clipped by the homepage animation');
            assert.equal(element.style.transform, '', 'About content is not moved off screen');
          }
        }
      }
      for (const image of view.container.querySelectorAll('img, source[srcset]')) {
        const url = image.getAttribute('src') || image.getAttribute('srcset');
        if (url?.startsWith('/assets/images/')) {
          const file = decodeURIComponent(url.split('?')[0]);
          usedImagePaths.add(file);
          assert.ok(fs.existsSync('.' + file), `${path}: image exists: ${file}`);
          assert.equal(file.slice('/assets/images/'.length).includes('/'), false, 'image paths are flat');
        }
      }
      for (const trigger of ScrollTrigger.getAll()) assert.ok(trigger.trigger?.isConnected, 'no detached route triggers remain');
    }
  }
});
