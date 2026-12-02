import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost', pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let mobile = false;
dom.window.matchMedia = ((query: string) => ({ get matches() { return query === '(max-width: 699px)' && mobile; }, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as any;
const { render, cleanup, fireEvent, within, act } = await import('@testing-library/react');
const { MemoryRouter } = await import('react-router-dom');
const { ValuesSection } = await import('../src/components/Sections');
after(() => { cleanup(); dom.window.close(); });
afterEach(() => { cleanup(); mobile = false; });

test('mobile values show headings by default and reveal one description on card hover, tap or focus', () => {
  const view = render(<MemoryRouter><ValuesSection /></MemoryRouter>);
  const accordion = view.container.querySelector('.values-mobile-accordion')!;
  const buttons = within(accordion as HTMLElement).getAllByRole('button');
  assert.deepEqual(buttons.map(button => button.getAttribute('aria-label')), [
    'Premium Quality Uniforms', 'Customized Uniform Solutions', 'Reliable & Timely Delivery',
  ]);
  const verify = (active: number) => buttons.forEach((button, index) => {
    assert.equal(button.getAttribute('aria-expanded'), String(index === active));
    const card = button.closest('article')!;
    assert.ok(within(card).getByRole('heading', { name: button.getAttribute('aria-label')! }));
    assert.ok(card.querySelector('p')!.textContent!.length > 100);
    const description = document.getElementById(button.getAttribute('aria-controls')!)!;
    assert.equal(description.getAttribute('aria-hidden'), String(index !== active));
    assert.equal(description.hasAttribute('inert'), index !== active);
  });
  verify(-1);
  fireEvent.click(buttons[0]);
  verify(0);
  fireEvent.click(within(buttons[1].closest('article')!).getByRole('heading'));
  verify(1);
  fireEvent.focus(buttons[2]);
  verify(2);
  // JSDOM needs the mouse pointer type supplied explicitly.
  const hover = new dom.window.Event('pointerover', { bubbles: true });
  Object.defineProperty(hover, 'pointerType', { value: 'mouse' });
  fireEvent(buttons[0].closest('article')!, hover);
  verify(0);
  const leave = new dom.window.Event('pointerout', { bubbles: true });
  Object.defineProperty(leave, 'pointerType', { value: 'mouse' });
  fireEvent(buttons[0].closest('article')!, leave);
  verify(-1);
});

test('mobile scrolling opens cards in sequence and reverses without changing desktop behavior', async () => {
  mobile = true;
  const view = render(<MemoryRouter><ValuesSection /></MemoryRouter>);
  const accordion = view.container.querySelector<HTMLElement>('.values-mobile-accordion')!;
  let top = 1200;
  accordion.getBoundingClientRect = () => ({ top, bottom: top + 850, left: 0, right: 340, width: 340, height: 850, x: 0, y: top, toJSON() {} });
  const buttons = within(accordion).getAllByRole('button');
  const verify = (active: number) => buttons.forEach((button, index) => {
    assert.equal(button.getAttribute('aria-expanded'), String(index === active));
    assert.equal(document.getElementById(button.getAttribute('aria-controls')!)!.getAttribute('aria-hidden'), String(index !== active));
  });
  const scrollTo = async (position: number) => {
    top = position;
    fireEvent.scroll(window);
    await act(() => new Promise(resolve => requestAnimationFrame(resolve)));
  };
  await scrollTo(1200);
  verify(-1);
  await scrollTo(400);
  verify(0);
  // Small movements around a boundary must not repeatedly reverse a transition.
  await scrollTo(145);
  verify(0);
  await scrollTo(138);
  verify(0);
  const initialHeight = window.innerHeight;
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1000 });
  fireEvent.resize(window);
  await scrollTo(138);
  verify(0);
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: initialHeight });
  await scrollTo(120);
  verify(1);
  await scrollTo(162);
  verify(1);
  await scrollTo(185);
  verify(0);
  await scrollTo(0);
  verify(1);
  await scrollTo(-400);
  verify(2);
  await scrollTo(0);
  verify(1);
  await scrollTo(400);
  verify(0);
  const hover = new dom.window.Event('pointerover', { bubbles: true });
  Object.defineProperty(hover, 'pointerType', { value: 'mouse' });
  fireEvent(buttons[1].closest('article')!, hover);
  verify(1);
  await scrollTo(-400);
  verify(1);
  const leave = new dom.window.Event('pointerout', { bubbles: true });
  Object.defineProperty(leave, 'pointerType', { value: 'mouse' });
  fireEvent(buttons[1].closest('article')!, leave);
  await scrollTo(400);
  verify(0);
  mobile = false;
  await scrollTo(-400);
  verify(0);
  view.unmount();
  await scrollTo(400);
});
