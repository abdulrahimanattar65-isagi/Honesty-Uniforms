import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost:5173/contact' });
for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'FormData']) {
  Object.defineProperty(globalThis, key, { value: key === 'window' ? dom.window : (dom.window as any)[key], configurable: true });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let mobile = false;
dom.window.matchMedia = ((query: string) => ({ matches: mobile, media: query, addEventListener() {}, removeEventListener() {} })) as any;
const opened: { url: string; target?: string; features?: string }[] = [];
dom.window.open = ((url: string, target?: string, features?: string) => {
  opened.push({ url, target, features });
  return null;
}) as any;
const { render, screen, fireEvent, cleanup } = await import('@testing-library/react');
const { ContactEnquiry } = await import('../src/components/ContactEnquiry');
afterEach(() => { cleanup(); opened.length = 0; mobile = false; });
after(() => dom.window.close());

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

test('desktop enquiry opens WhatsApp with every filled field intact and keeps the form values', () => {
  render(<ContactEnquiry />);
  fill('Name *', 'Asha & Team');
  fill('Email *', 'asha+orders@example.com');
  fill('Phone *', '+91 98765 43210');
  fill('Company / institution', 'School #1 & College');
  fill('Uniform type', 'School Uniforms');
  fill('Order quantity', '500+');
  fill('Message', 'Blue & white uniforms\nSizes: S / M / L — 50% each?');
  fireEvent.click(screen.getByRole('button', { name: 'Continue on WhatsApp' }));
  assert.equal(opened.length, 1);
  const url = new URL(opened[0].url);
  assert.equal(url.origin + url.pathname, 'https://wa.me/919535457071');
  assert.equal(url.searchParams.get('text'), [
    'Hello Honesty Uniforms, I would like to enquire about uniforms.', '',
    'Name: Asha & Team', 'Email: asha+orders@example.com', 'Phone: +91 98765 43210',
    'Company / institution: School #1 & College', 'Uniform type: School Uniforms',
    'Order quantity: 500+', 'Message: Blue & white uniforms\nSizes: S / M / L — 50% each?',
  ].join('\n'));
  assert.equal(opened[0].target, '_blank');
  assert.equal(opened[0].features, 'noopener,noreferrer');
  assert.equal((screen.getByLabelText('Name *') as HTMLInputElement).value, 'Asha & Team');
});

test('missing required fields and invalid email or phone do not open WhatsApp', () => {
  const { container } = render(<ContactEnquiry />);
  const form = container.querySelector('form')!;
  fireEvent.submit(form);
  assert.equal(opened.length, 0);
  fill('Name *', 'Asha');
  fill('Email *', 'invalid-email');
  fill('Phone *', '123');
  fireEvent.submit(form);
  assert.equal(opened.length, 0);
  fill('Email *', 'asha@example.com');
  fireEvent.submit(form);
  assert.equal(opened.length, 0);
});

test('mobile displays the full form and includes every completed field in WhatsApp', () => {
  mobile = true;
  render(<ContactEnquiry />);
  fill('Name *', 'Ravi');
  fill('Email *', 'ravi@example.com');
  fill('Phone *', '9876543210');
  fill('Company / institution', 'Ravi Industries');
  fill('Uniform type', 'Industrial Uniforms');
  fill('Order quantity', '500+');
  fill('Message', 'Please share your catalogue.');
  fireEvent.click(screen.getByRole('button', { name: 'Continue on WhatsApp' }));
  assert.equal(opened.length, 1);
  const message = new URL(opened[0].url).searchParams.get('text')!;
  assert.equal(message, [
    'Hello Honesty Uniforms, I would like to enquire about uniforms.', '',
    'Name: Ravi', 'Email: ravi@example.com', 'Phone: 9876543210',
    'Company / institution: Ravi Industries', 'Uniform type: Industrial Uniforms',
    'Order quantity: 500+', 'Message: Please share your catalogue.',
  ].join('\n'));
});
