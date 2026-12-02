import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import React, { useRef } from 'react';
import { JSDOM } from 'jsdom';
import { useAnimationVisibility } from '../src/hooks/useAnimationVisibility';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let notify: (entries: { isIntersecting: boolean }[]) => void;
let disconnected = false;
class Observer {
  constructor(callback: typeof notify) { notify = callback; }
  observe() {}
  disconnect() { disconnected = true; }
}
(globalThis as any).IntersectionObserver = Observer;
(dom.window as any).IntersectionObserver = Observer;
let hidden = false;
Object.defineProperty(dom.window.document, 'hidden', { get: () => hidden });
const { render, act, cleanup } = await import('@testing-library/react');

function Animation() {
  const root = useRef<HTMLDivElement>(null);
  const visible = useAnimationVisibility(root);
  return <div ref={root} data-running={visible} />;
}
after(() => { cleanup(); dom.window.close(); });

test('animations run only in the viewport and visible tab, and disconnect on unmount', () => {
  const view = render(<Animation />);
  const running = () => view.container.firstElementChild?.getAttribute('data-running');
  assert.equal(running(), 'false');
  act(() => notify([{ isIntersecting: true }]));
  assert.equal(running(), 'true');
  act(() => { hidden = true; document.dispatchEvent(new dom.window.Event('visibilitychange')); });
  assert.equal(running(), 'false');
  act(() => { hidden = false; document.dispatchEvent(new dom.window.Event('visibilitychange')); });
  assert.equal(running(), 'true');
  act(() => notify([{ isIntersecting: false }]));
  assert.equal(running(), 'false');
  view.unmount();
  assert.equal(disconnected, true);
});
