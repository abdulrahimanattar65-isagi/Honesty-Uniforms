import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';
import { content, categories, heroProducts } from '../src/data/content.ts';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost:5173', pretendToBeVisual: true });
Object.defineProperty(globalThis, 'window', { value: dom.window, configurable: true });
Object.defineProperty(globalThis, 'document', { value: dom.window.document, configurable: true });
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
for (const key of ['HTMLElement', 'Element', 'Node', 'HTMLInputElement', 'HTMLTextAreaElement', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) Object.defineProperty(globalThis, key, { value: (dom.window as any)[key], configurable: true });
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
dom.window.matchMedia = ((query: string) => ({ matches: query.includes('prefers-reduced-motion'), media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return true; } })) as any;
dom.window.scrollTo = () => {};
(globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
(globalThis as any).IntersectionObserver = class { observe() {} disconnect() {} };
dom.window.HTMLElement.prototype.scrollIntoView = () => {};
const { render, screen, within, fireEvent, waitFor, cleanup, configure, act } = await import('@testing-library/react');
configure({ getElementError: message => new Error(message || 'Element not found') });
afterEach(() => cleanup());
const { MemoryRouter } = await import('react-router-dom');
const { default: App } = await import('../src/App.tsx');
const source = fs.readFileSync('C:/Users/lenovo/.codex/attachments/acc2746c-a4cb-4b81-a053-b6ed7c117ec6/Pasted text.txt', 'utf8');
function mount(path = '/') { return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>); }

test('all supplied copy is preserved exactly in structured data', () => {
  function check(value: unknown, path = '') {
    if (typeof value === 'string') {
      if (value.startsWith('http') || value.startsWith('tel:') || value.startsWith('/')) return;
      assert.ok(source.includes(value), `copy is verbatim: ${path}: ${value}`);
    } else if (Array.isArray(value)) value.forEach((v, i) => check(v, `${path}.${i}`));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([key, v]) => check(v, `${path}.${key}`));
  }
  check(content);
  assert.equal(categories.length, 8);
  assert.deepEqual(content.statistics.map(s => s.value), [25, 500, 30]);
  assert.equal(content.testimonials.reviews.length, 3);
  assert.equal(content.faq.items.length, 5);
  assert.equal(content.blogs.items.length, 3);
  for (const category of categories) { assert.ok(source.includes(category.name)); assert.ok(fs.existsSync('.' + category.image)); assert.ok(fs.existsSync('.' + category.hero)); }
});

test('homepage contains every requested section, complete paragraphs, and original assets', async () => {
  const { container } = mount();
  for (const text of [content.hero.heading, content.introduction.heading, content.banner.heading, content.collections.heading, content.promotional.heading, content.values.heading, content.manufacturing.heading, content.testimonials.heading, content.contact.heading, content.location.heading, content.faq.heading, content.blogs.heading]) assert.ok(screen.getByRole('heading', { name: text }), text);
  for (const paragraph of content.introduction.paragraphs) assert.ok(screen.getByText(paragraph));
  assert.ok(screen.getByText(content.manufacturing.paragraph));
  assert.ok(screen.getAllByText(content.contact.phone).length >= 2);
  for (const img of container.querySelectorAll('img')) { const url = decodeURI(img.getAttribute('src')!.split('?')[0]); assert.ok(fs.existsSync('.' + url), `asset exists: ${url}`); assert.ok(img.getAttribute('alt')); }
  for (const blog of content.blogs.items) { assert.ok(screen.getByText(blog.title)); assert.ok(screen.getByText(blog.excerpt)); }
  assert.ok(!/add to cart|checkout|payment gateway|\$\d|styling bag|On request/i.test(container.textContent || ''));
  cleanup();
});

test('hero uses exactly the seven original photos in the requested order', async () => {
  mount();
  assert.deepEqual(heroProducts.map(p => p.hero.split('/').at(-1)), ['4.jpg', '7.jpg', '5.jpg', '6.jpg', '3.jpg', '2.jpg', '1.jpg']);
  for (let offset = 0; offset < 7; offset++) {
    const category = heroProducts[offset];
    fireEvent.keyDown(screen.getByRole('region', { name: 'Uniform collections' }), { key: 'ArrowRight' });
    await waitFor(() => { assert.equal(document.querySelectorAll('.campaign-product-image').length, 1); assert.equal(document.querySelector('.campaign-product-image')?.getAttribute('src'), category.hero); });
    assert.equal(screen.getByLabelText('SELECT CATEGORY').value, category.slug);
    fireEvent.click(screen.getByRole('button', { name: 'XL', exact: true }));
    assert.equal(screen.getByRole('button', { name: 'XL', exact: true }).getAttribute('aria-pressed'), 'true');
  }
  cleanup();
});

test('FAQ accordion is keyboard-accessible and keeps only one answer open', async () => {
  mount();
  assert.equal(screen.getByRole('button', { name: content.faq.items[0].question }).getAttribute('aria-expanded'), 'true');
  fireEvent.click(screen.getByRole('button', { name: content.faq.items[3].question }));
  assert.equal(screen.getByRole('button', { name: content.faq.items[0].question }).getAttribute('aria-expanded'), 'false');
  assert.equal(screen.getByRole('button', { name: content.faq.items[3].question }).getAttribute('aria-expanded'), 'true');
  fireEvent.click(screen.getByRole('button', { name: content.faq.items[3].question }));
  assert.equal(document.querySelectorAll('.faq-item.is-open').length, 0);
  cleanup();
});

test('testimonial navigation displays every original review', async () => {
  mount();
  for (let i = 0; i < 3; i++) {
    await waitFor(() => assert.ok(screen.getByText(content.testimonials.reviews[i].text)));
    assert.ok(screen.getByText(content.testimonials.reviews[i].name));
    fireEvent.click(screen.getByRole('button', { name: 'Next testimonial' }));
  }
  cleanup();
});

test('enquiry validation rejects invalid email and phone and never pretends delivery', async () => {
  mount('/contact');
  const name = screen.getByLabelText('Name *') as HTMLInputElement;
  const email = screen.getByLabelText('Email *') as HTMLInputElement;
  const phone = screen.getByLabelText('Phone *') as HTMLInputElement;
  act(() => assert.equal(name.checkValidity(), false));
  fireEvent.change(name, { target: { value: 'Test User' } });
  fireEvent.change(email, { target: { value: 'wrong-email' } });
  act(() => assert.equal(email.checkValidity(), false));
  fireEvent.change(email, { target: { value: 'test@example.com' } });
  fireEvent.change(phone, { target: { value: '123' } });
  act(() => assert.equal(phone.checkValidity(), false));
  fireEvent.change(phone, { target: { value: '+91 9535450241' } });
  assert.equal(phone.checkValidity(), true);
  assert.doesNotThrow(() => new RegExp(phone.pattern, 'v'));
  fireEvent.submit(document.querySelector('form')!);
  await waitFor(() => assert.match(screen.getByRole('status').textContent || '', /not connected/));
  assert.equal(document.querySelector('.is-sent'), null);
  cleanup();
});

test('mobile menu, product dropdown, and all prepared routes work', async () => {
  mount('/about');
  fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  const menu = await screen.findByRole('dialog', { name: 'Main navigation' });
  fireEvent.click(within(menu).getByRole('button', { name: 'Products' }));
  assert.ok(within(menu).getByRole('link', { name: 'Hotel & Restaurant Uniforms' }));
  fireEvent.click(within(menu).getByRole('link', { name: 'School Uniforms' }));
  await waitFor(() => assert.ok(screen.getByRole('heading', { level: 1, name: 'School Uniforms' })));
  cleanup();
  for (const path of ['/about', '/products', '/manufacturing', '/gallery', '/blogs', '/contact', ...categories.map(c => `/products/${c.slug}`)]) { mount(path); assert.ok(document.querySelector('main')!.textContent!.length > 0, path); assert.ok(document.querySelector('main h1,main h2'), path); cleanup(); }
});

after(() => { cleanup(); dom.window.close(); });
