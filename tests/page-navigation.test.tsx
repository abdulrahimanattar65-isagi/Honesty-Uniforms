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
dom.window.scrollTo = () => {};
dom.window.HTMLElement.prototype.scrollIntoView = () => {};
dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
  return { x: 0, y: 500, top: 500, bottom: 700, left: 0, right: 1200, width: 1200, height: 200, toJSON() {} };
};
for (const [key, value] of Object.entries({ clientWidth: 1200, offsetWidth: 1200, clientHeight: 200, offsetHeight: 200, scrollWidth: 3600, scrollHeight: 12000 })) {
  Object.defineProperty(dom.window.HTMLElement.prototype, key, { get: () => value, configurable: true });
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
const { categories } = await import('../src/data/content');
const routes = ['/products', '/gallery', ...categories.map(category => `/products/${category.slug}`), '/faqs', '/contact', '/', '/about'];
function Controls() {
  const navigate = useNavigate();
  return <div>{routes.map(path => <button key={path} onClick={() => navigate(path)}>{path}</button>)}</div>;
}
afterEach(cleanup);
after(() => { ScrollTrigger.disable(); gsap.ticker.sleep(); dom.window.close(); });
for (const width of [1280, 390]) test(`pages paint immediately during repeated navigation at ${width}px with motion and pins enabled`, async () => {
  viewportWidth = width;
  Object.defineProperty(dom.window, 'innerWidth', { value: width, configurable: true });
  const view = render(<React.StrictMode><MemoryRouter initialEntries={['/about']}><Controls /><App /></MemoryRouter></React.StrictMode>);
  for (let cycle = 0; cycle < 2; cycle++) {
    for (const path of routes) {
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
      for (const image of view.container.querySelectorAll('img, source[srcset]')) {
        const url = image.getAttribute('src') || image.getAttribute('srcset');
        if (url?.startsWith('/assets/images/')) {
          const file = decodeURIComponent(url.split('?')[0]);
          assert.ok(fs.existsSync('.' + file), `${path}: image exists: ${file}`);
          assert.equal(file.slice('/assets/images/'.length).includes('/'), false, 'image paths are flat');
        }
      }
      for (const trigger of ScrollTrigger.getAll()) assert.ok(trigger.trigger?.isConnected, 'no detached route triggers remain');
    }
  }
});
