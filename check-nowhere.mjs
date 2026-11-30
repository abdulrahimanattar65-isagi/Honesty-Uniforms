import fs from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('index.html', 'utf8');
assert.equal((html.match(/<script>/g) || []).length, 1);
assert.equal((html.match(/data:font\/woff2;base64,/g) || []).length, 3);
for (const [, data] of html.matchAll(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/g)) {
  assert.equal(Buffer.from(data, 'base64').subarray(0, 4).toString(), 'wOF2');
}
assert.ok(!/<(?:link|script)[^>]+(?:src|href)=/i.test(html));

function createPage(width = 1440, height = 900, reduced = true) {
  let frameId = 0, timerId = 0;
  const frames = new Map(), timers = new Map();
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', url: 'http://localhost:5173', pretendToBeVisual: true,
    beforeParse(window) {
      Object.defineProperty(window, 'innerWidth', { value: width });
      window.matchMedia = query => ({ matches: query.includes('reduced-motion') ? reduced : true, addEventListener() {} });
      window.ResizeObserver = class { observe() {} };
      window.IntersectionObserver = class { observe() {} };
      window.requestAnimationFrame = cb => { frames.set(++frameId, cb); return frameId; };
      window.cancelAnimationFrame = id => frames.delete(id);
      window.setTimeout = (cb, delay) => { timers.set(++timerId, { cb, delay }); return timerId; };
      window.clearTimeout = id => timers.delete(id);
      Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { get: () => width });
      Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', { get: () => height });
      window.HTMLElement.prototype.scrollIntoView = function() {};
      window.HTMLElement.prototype.setPointerCapture = function() {};
      window.HTMLElement.prototype.hasPointerCapture = () => false;
      window.HTMLElement.prototype.getBoundingClientRect = function() {
        if (this.id === 'focusStage') return { left: 48, top: 64, bottom: height - 96, right: width - 408, width: width - 456, height: height - 160 };
        return { left: 100, top: 100, bottom: 600, right: 400, width: 300, height: 500 };
      };
    }
  });
  const document = dom.window.document, $ = selector => document.querySelector(selector);
  let time = 0;
  function flush() {
    let count = 0;
    while (frames.size && count++ < 1000) {
      const batch = [...frames.values()]; frames.clear(); time += 16.667;
      batch.forEach(cb => cb(time));
    }
    assert.ok(count < 1000, 'animation loop settles and sleeps');
  }
  const key = key => $('#stage').dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
  flush();
  return { dom, $, key, flush, frames, timers };
}

const page = createPage(), { $, key, flush } = page;
assert.equal(page.dom.window.document.title, 'Honesty Uniforms — Uniforms That Reflect Your Identity');
assert.deepEqual([...page.dom.window.document.querySelectorAll('.header-nav a')].map(a=>a.textContent), ['About','Products','Gallery','Blogs','Contact Us']);
assert.equal($('.loop__eyebrow').textContent, 'OUR COLLECTIONS');
assert.equal($('.loop__t').textContent, 'UNIFORMS THATREFLECT YOUR IDENTITY');
assert.equal($('.loop__url').getAttribute('href'), 'https://www.honestyuniforms.com/');
assert.equal(page.dom.window.document.querySelectorAll('.model').length, 9);
assert.equal(page.dom.window.document.querySelectorAll('.deck__label').length, 9);
assert.equal(page.dom.window.document.querySelectorAll('.drawer__item').length, 9);
assert.equal($('#stage').style.getPropertyValue('--model-h'), '559px');
assert.equal($('#crowd').children[0].style.zIndex, '1010');
assert.match($('#crowd').children[0].style.transform, /translate3d\(720(?:\.0)?px/, $('#crowd').children[0].style.transform);
assert.equal($('#auto').getAttribute('aria-pressed'), 'false');
assert.equal($('#sumSub').textContent, '$142');
assert.equal($('#sumOff').textContent, '−$14.20');
assert.equal($('#sumTotal').textContent, '$127.80');
assert.equal($('#qr path').getAttribute('d').match(/M/g).length, 318);

$('#shop').click();
assert.ok($('#deck').classList.contains('is-focus'));
assert.equal($('#slip').getAttribute('aria-hidden'), 'false');
assert.equal(page.dom.window.document.querySelectorAll('.tag').length, 3);
assert.equal($('#focusNum').textContent, '01.');
$('.tag[data-p="2"]').click();
assert.ok($('#lines .line[data-p="2"]').classList.contains('is-hot'));
assert.ok($('.tag[data-p="2"]').classList.contains('is-hot'));
$('#cta').click();
assert.equal($('[data-tally]').textContent, '1');
assert.equal($('#msg').textContent, 'Choose size for: Ribbed Tank Top, Striped Open Shirt');
assert.equal(page.dom.window.document.querySelectorAll('.is-picking').length, 2);
$('#lines .line:nth-child(1) [data-s="L"]').click();
$('#lines .line:nth-child(1) .pick__ok').click();
assert.equal($('[data-tally]').textContent, '2');
$('#lines .line:nth-child(2) [data-s="M"]').click();
$('#cta').click();
assert.equal($('[data-tally]').textContent, '3');
assert.ok($('#slip').classList.contains('is-complete'));
$('#cta').click();
assert.equal($('[data-tally]').textContent, '3', 'added items cannot be counted twice');
$('#focusClose').click();
assert.equal($('#deck').classList.contains('is-focus'), false);
assert.equal($('.focus__model'), null, 'reduced-motion focus model removed immediately');

$('#drawerBtn').click();
assert.equal($('#drawer').getAttribute('aria-hidden'), 'false');
$('#drawerList [data-i="8"]').click(); flush();
assert.equal($('#nowName').textContent, 'Paper Maps');
assert.equal($('#sumTotal').textContent, '$264.60');
assert.equal($('#drawer').getAttribute('aria-hidden'), 'true');
key('ArrowRight'); flush();
assert.equal($('#nowName').textContent, 'Somewhere Else');
$('#shop').click();
assert.ok($('#slip').classList.contains('is-complete'), 'cart state survives browsing');
$('#focusClose').click();

$('[data-v="grid"]').click();
assert.equal($('#stage').getAttribute('aria-roledescription'), 'grid of looks');
assert.ok($('#deck').classList.contains('is-grid'));
key('ArrowDown'); flush();
assert.equal($('#nowName').textContent, 'Low Battery');
$('#crowd .model:nth-child(4) .model__hit').click();
assert.equal($('#focusNum').textContent, '04.');
assert.equal($('#sumSub').textContent, '$284');
assert.equal($('#sumOff').textContent, '−$28.40');
assert.equal($('#sumTotal').textContent, '$255.60');
$('#focusClose').click();
$('[data-v="ring"]').click(); flush();
assert.equal($('#stage').getAttribute('aria-roledescription'), 'carousel');
$('#navProducts').click();
assert.ok($('#deck').classList.contains('is-grid'), 'Products navigation opens the collection grid');
const expectedTotals = ['$127.80','$291.60','$246.60','$255.60','$322.20','$360','$266.40','$185.40','$264.60'];
for (let i=0; i<9; i++) {
  $('#drawerBtn').click();
  $(`#drawerList [data-i="${i}"]`).click(); flush();
  assert.equal($('#sumTotal').textContent, expectedTotals[i], `receipt total for look ${i+1}`);
}

const mobile = createPage(390, 844);
mobile.$('#shop').click(); mobile.$('#cta').click();
assert.equal(mobile.dom.window.document.querySelectorAll('.is-picking').length, 1, 'mobile opens only first missing size picker');
assert.equal(mobile.$('[data-tally]').textContent, '1');

const animated = createPage(1440, 900, false);
assert.equal(animated.$('#crowd').children[0].style.zIndex, '1010', 'intro spring settles on first look');
assert.equal(animated.$('#auto').getAttribute('aria-pressed'), 'true');
const autoTimer = [...animated.timers.values()].find(t => t.delay === 5000);
autoTimer.cb(); animated.flush();
assert.equal(animated.$('#nowName').textContent, 'Dial-Up');
animated.key('ArrowRight'); animated.flush();
assert.equal(animated.$('#auto').getAttribute('aria-pressed'), 'false', 'manual navigation stops autoplay');
assert.equal(animated.$('#nowName').textContent, 'Long Walks');

function pointer(page, type, x, t) {
  const event = new page.dom.window.Event(type, {bubbles:true});
  Object.defineProperties(event, {
    clientX:{value:x},clientY:{value:300},pointerId:{value:1},
    pointerType:{value:'touch'},button:{value:0},buttons:{value:type==='pointerup'?0:1},timeStamp:{value:t}
  });
  page.$('#stage').dispatchEvent(event);
}
const swipe = createPage(390,844);
pointer(swipe,'pointerdown',300,0);pointer(swipe,'pointermove',160,30);pointer(swipe,'pointermove',40,60);pointer(swipe,'pointerup',40,80);swipe.flush();
assert.equal(swipe.$('#nowName').textContent,'Dial-Up','mobile long swipe advances exactly one look');
const fling = createPage();
pointer(fling,'pointerdown',900,0);pointer(fling,'pointermove',500,30);pointer(fling,'pointermove',100,60);pointer(fling,'pointerup',100,80);fling.flush();
assert.equal(fling.$('#nowName').textContent,'Long Walks','desktop fling clamps to two looks');

for (const p of [page, mobile, animated, swipe, fling]) p.dom.window.close();
console.log('Passed: embedded WOFF2 fonts, 9-look ring geometry, settling spring, autoplay, keyboard, grid, focus, receipt totals, size confirmation, duplicate protection, persistent bag, mobile picker, and deterministic QR.');
