import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost:5173/gallery', pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
dom.window.matchMedia = ((query: string) => ({ matches: query.includes('reduced-motion: reduce'), media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })) as any;
// jsdom has no native modal implementation; exercise React's state and event handling.
dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; };
const { render, screen, fireEvent, cleanup, within, act } = await import('@testing-library/react');
const { MemoryRouter } = await import('react-router-dom');
const { GalleryExperience } = await import('../src/components/GalleryExperience');
const images = [
  { src: '/assets/images/gallery-factory-1.webp', alt: 'Uniform fabric being stitched' },
  { src: '/assets/images/gallery-factory-2.webp', alt: 'Team member sewing red uniforms' },
];
function mount() { render(<MemoryRouter><GalleryExperience images={images} /></MemoryRouter>); }
afterEach(() => cleanup());
after(() => dom.window.close());

test('every photo opens the selected full image, including the central factory', () => {
  mount();
  const buttons = screen.getAllByRole('button', { name: /^View image:/ });
  assert.equal(buttons.length, 3);
  for (let index = 0; index < buttons.length; index++) {
    fireEvent.click(buttons[index]);
    const dialog = screen.getByRole('dialog', { name: 'Gallery image viewer' });
    const image = within(dialog).getByRole('img');
    assert.equal(image.getAttribute('src'), index === 0 ? '/assets/images/gallery-centre-honesty-factory.png' : images[index - 1].src);
    assert.equal(document.body.style.overflow, 'hidden');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close image viewer' }));
    assert.equal(screen.queryByRole('dialog'), null);
    assert.equal(document.body.style.overflow, '');
  }
});

test('navigation wraps in both directions and supports arrow keys and Escape cancellation', () => {
  mount();
  fireEvent.click(screen.getAllByRole('button', { name: /^View image:/ })[0]);
  const dialog = screen.getByRole('dialog');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Previous image' }));
  assert.equal(within(dialog).getByRole('img').getAttribute('alt'), images[1].alt);
  fireEvent.keyDown(dialog, { key: 'ArrowRight' });
  assert.match(within(dialog).getByRole('img').getAttribute('alt')!, /factory exterior/);
  fireEvent.click(within(dialog).getByRole('button', { name: 'Next image' }));
  assert.equal(within(dialog).getByRole('img').getAttribute('alt'), images[0].alt);
  fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
  assert.match(within(dialog).getByRole('img').getAttribute('alt')!, /factory exterior/);
  fireEvent(dialog, new dom.window.Event('cancel', { cancelable: true }));
  assert.equal(screen.queryByRole('dialog'), null);
  assert.equal(document.body.style.overflow, '');
});

test('outside click closes the viewer and unmount restores the existing scroll style', () => {
  document.body.style.overflow = 'auto';
  mount();
  fireEvent.click(screen.getAllByRole('button', { name: /^View image:/ })[1]);
  fireEvent.click(screen.getByRole('dialog'), { clientX: -1, clientY: -1 });
  assert.equal(screen.queryByRole('dialog'), null);
  assert.equal(document.body.style.overflow, 'auto');
  fireEvent.click(screen.getAllByRole('button', { name: /^View image:/ })[2]);
  cleanup();
  assert.equal(document.body.style.overflow, 'auto');
  document.body.style.overflow = '';
});

test('mobile keeps the mosaic and switching to desktop restores the collage with the viewer still working', () => {
  const originalMatchMedia = dom.window.matchMedia;
  const listeners = new Set<() => void>();
  const mobileMedia = {
    matches: true, media: '(max-width: 699px)',
    addEventListener: (_event: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_event: string, listener: () => void) => listeners.delete(listener),
  };
  dom.window.matchMedia = ((query: string) => query === mobileMedia.media ? mobileMedia : originalMatchMedia(query)) as any;
  try {
    mount();
    assert.ok(document.querySelector('.gallery-mosaic'));
    assert.equal(document.querySelector('.factory-collage'), null);
    fireEvent.click(screen.getAllByRole('button', { name: /^View image:/ })[1]);
    act(() => {
      mobileMedia.matches = false;
      listeners.forEach(listener => listener());
    });
    assert.equal(document.querySelector('.gallery-mosaic'), null);
    assert.ok(document.querySelector('.factory-collage'));
    assert.equal(screen.getAllByRole('button', { name: /^View image:/ }).length, 3);
    const dialog = screen.getByRole('dialog');
    assert.equal(within(dialog).getByRole('img').getAttribute('alt'), images[0].alt);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next image' }));
    assert.equal(within(dialog).getByRole('img').getAttribute('alt'), images[1].alt);
    cleanup();
    assert.equal(listeners.size, 0);
  } finally {
    dom.window.matchMedia = originalMatchMedia;
  }
});
