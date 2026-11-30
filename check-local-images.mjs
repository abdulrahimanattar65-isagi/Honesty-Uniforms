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
      window.HTMLDialogElement.prototype.showModal = function(){this.open=true};
      window.HTMLDialogElement.prototype.close = function(){this.open=false};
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

const page=createPage(),{$,key,flush}=page;
const names=['Corporate Uniforms','Security Uniforms','School Uniforms','Promotional T-shirts','Hospital Uniforms','Polo Uniforms','Industrial Uniforms'];
assert.equal(page.dom.window.document.querySelectorAll('.model').length,7);
assert.equal($('#nowTotal').textContent,'07');
assert.equal($('#nowName').textContent,names[0]);
assert.equal($('#crowd').children[0].style.zIndex,'1010');
assert.ok(!html.includes('images.higgs.ai'),'all demonstration image proxies have been removed');
assert.equal($('.brand__image').getAttribute('src'),'assets/images/logo.png?v=9d48e314');
for(const img of page.dom.window.document.querySelectorAll('img')){
  assert.ok(fs.existsSync(decodeURI(img.getAttribute('src').split('?')[0])),'local image exists: '+img.getAttribute('src'));
}
assert.deepEqual([...page.dom.window.document.querySelectorAll('.drawer__name')].map(n=>n.textContent),names);
for(let i=1;i<=7;i++)assert.ok($(`#crowd .model:nth-child(${i}) img`).getAttribute('src').endsWith(`/hero/${i}.jpg`));
key('ArrowLeft');flush();assert.equal($('#nowName').textContent,names[6]);
key('ArrowRight');flush();assert.equal($('#nowName').textContent,names[0]);
$('[data-v="grid"]').click();
assert.equal($('#stage').getAttribute('aria-roledescription'),'grid of collections');
$('#crowd .model:nth-child(3) .model__hit').click();
assert.equal($('#focusName').textContent,'School Uniforms');
assert.ok($('.focus__model img').getAttribute('src').endsWith('/hero/3.jpg'));
assert.equal($('.line__price').textContent,'On request');
assert.equal($('.slip__enquire').getAttribute('href'),'https://www.honestyuniforms.com/contact');
$('#cta').click();
assert.equal(page.dom.window.document.querySelectorAll('.is-picking').length,3);
assert.equal(page.dom.window.document.querySelectorAll('.line.is-added').length,0,'size confirmation required before enquiry selection');
$('#lines .line:nth-child(1) [data-s="L"]').click();
$('#lines .line:nth-child(1) .pick__ok').click();
assert.equal(page.dom.window.document.querySelectorAll('.line.is-added').length,1);
$('#lines .line:nth-child(2) [data-s="M"]').click();
$('#lines .line:nth-child(3) [data-s="XL"]').click();
$('#cta').click();assert.equal(page.dom.window.document.querySelectorAll('.line.is-added').length,3);
assert.ok($('#slip').classList.contains('is-complete'));
$('#cta').click();assert.equal(page.dom.window.document.querySelectorAll('.line.is-added').length,3);
$('#focusClose').click();
for(const [section,count]of [['about',3],['gallery',9],['blogs',4]]){
  $(`.header-nav [data-content="${section}"]`).click();
  assert.equal($('#contentPanel').open,true);
  assert.equal($('#contentBody').querySelectorAll('img').length,count);
  for(const img of $('#contentBody').querySelectorAll('img'))assert.ok(fs.existsSync(decodeURI(img.getAttribute('src').split('?')[0])));
  $('#contentClose').click();assert.equal($('#contentPanel').open,false);
}
$('.loop__eyebrow').click();
assert.equal($('#contentBody').querySelectorAll('img').length,8,'eight original collection photos remain in Products');
$('#contentBody [data-collection="7"]').click();
assert.equal($('#contentPanel').open,true);
assert.equal($('#contentTitle').textContent,'Security Uniforms');
assert.ok($('.collection-detail').getAttribute('src').includes('security%20uniforms.webp'));
$('#contentClose').click();flush();
$('#navProducts').click();assert.equal($('#contentBody').querySelectorAll('img').length,8);$('#contentClose').click();
const mobile=createPage(390,844);
mobile.$('#shop').click();mobile.$('#cta').click();
assert.equal(mobile.dom.window.document.querySelectorAll('.is-picking').length,1);
const animated=createPage(1440,900,false);
const auto=[...animated.timers.values()].find(t=>t.delay===5000);auto.cb();animated.flush();
assert.equal(animated.$('#nowName').textContent,'Security Uniforms');
for(const p of [page,mobile,animated])p.dom.window.close();
console.log('Passed: all 7 new hero portraits, local logo, 8 original product collections, ring wrapping, grid, matching focus photos, enquiry sizes, mobile picker, About/Gallery/Blogs images, and autoplay.');

