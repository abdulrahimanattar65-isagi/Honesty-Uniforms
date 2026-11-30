import fs from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
const html=fs.readFileSync('index.html','utf8');
assert.equal((html.match(/<script>/g)||[]).length,1);
assert.ok(!html.includes('optimized/'));
assert.equal(Buffer.from(html.match(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/)[1],'base64').subarray(0,4).toString(),'wOF2');
function page(width=1440,height=900,reduced=true){
 let tid=0;const timers=new Map(),errors=[];
 const dom=new JSDOM(html,{url:'http://localhost:5173',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  Object.defineProperty(w,'innerWidth',{value:width});Object.defineProperty(w,'innerHeight',{value:height});
  w.matchMedia=()=>({matches:reduced,addEventListener(){}});
  w.setTimeout=(cb,delay)=>{timers.set(++tid,{cb,delay});return tid};w.clearTimeout=i=>timers.delete(i);
  w.HTMLImageElement.prototype.decode=function(){return Promise.resolve()};
  w.HTMLElement.prototype.animate=function(frames,options){this.lastAnimation={frames,options};return {cancel(){}}};
  w.HTMLElement.prototype.setPointerCapture=function(){};w.HTMLElement.prototype.hasPointerCapture=()=>false;
  w.HTMLElement.prototype.getBoundingClientRect=()=>({left:100,right:500,top:100,bottom:600,width:400,height:500});
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
  w.addEventListener('error',e=>errors.push(e.error));
 }});
 const $=s=>dom.window.document.querySelector(s),$$=s=>Array.from(dom.window.document.querySelectorAll(s));
 async function flush(){for(let i=0;i<6;i++)await Promise.resolve();if(errors.length)throw errors[0]}
 const pointer=(type,x,y=300)=>{const e=new dom.window.Event(type,{bubbles:true});Object.defineProperties(e,{clientX:{value:x},clientY:{value:y},pointerId:{value:1},pointerType:{value:'touch'},button:{value:0},buttons:{value:type==='pointerup'?0:1}});$('#product-stage').dispatchEvent(e)};
 return {dom,$,$$,flush,timers,pointer};
}
const p=page(),{$,$$,flush}=p;
assert.equal($('#showcase').dataset.index,'0');assert.equal($('#main-photo').getAttribute('src'),'assets/images/hero/1.jpg');
assert.equal($('#preview-photo').getAttribute('src'),'assets/images/hero/2.jpg');
assert.equal($('#current-name').textContent,'Corporate Uniforms');
assert.equal($('#autoplay').getAttribute('aria-pressed'),'false');
assert.equal($('.call-us').getAttribute('href'),'tel:+910000000000');
assert.deepEqual($$('.main-nav a').map(a=>a.textContent),['About','Products','Gallery','Blogs','Contact Us']);
for(const img of $$('img'))assert.ok(fs.existsSync(decodeURI(img.getAttribute('src').split('?')[0])));
$('#next').click();await flush();
assert.equal($('#showcase').dataset.index,'1');assert.equal($('#main-photo').getAttribute('src'),'assets/images/hero/2.jpg');
assert.equal($('#showcase').style.getPropertyValue('--scene'),'#686b72');
assert.equal($('#current-name').textContent,'Security Uniforms');
assert.equal($('#current-count').textContent,'02');
$('#prev').click();await flush();$('#prev').click();await flush();
assert.equal($('#showcase').dataset.index,'6');
$('#next-preview').click();await flush();assert.equal($('#showcase').dataset.index,'0');
$('#sizes [data-size="XL"]').click();assert.equal($('#sizes [data-size="XL"]').getAttribute('aria-pressed'),'true');
$('#favorite').click();assert.equal($('#favorite').getAttribute('aria-pressed'),'true');
$('#next').click();await flush();assert.equal($('#sizes [data-size="M"]').getAttribute('aria-pressed'),'true');assert.equal($('#favorite').getAttribute('aria-pressed'),'false');
$('#prev').click();await flush();assert.equal($('#sizes [data-size="XL"]').getAttribute('aria-pressed'),'true');assert.equal($('#favorite').getAttribute('aria-pressed'),'true');
$('#view-look').click();assert.equal($('#detail-dialog').open,true);assert.equal($('#detail-photo').getAttribute('src'),'assets/images/hero/1.jpg');
assert.equal($('#detail-name').textContent,'Corporate Uniforms');assert.equal($('#detail-number').textContent,'Collection 01 / 07');
$('#detail-sizes [data-size="S"]').click();assert.equal($('#selected-size').textContent,'Selected size: S');assert.equal($('#sizes [data-size="S"]').getAttribute('aria-pressed'),'true');
$('#detail-dialog [data-close]').click();assert.equal($('#detail-dialog').open,false);
for(const [key,count]of [['about',3],['gallery',9],['blogs',4],['collections',8]]){
 $(`.main-nav [data-content="${key}"]`).click();assert.equal($('#content-dialog').open,true);assert.equal($('#content-body').querySelectorAll('img').length,count);
 for(const img of $('#content-body').querySelectorAll('img'))assert.ok(fs.existsSync(decodeURI(img.getAttribute('src'))));
 $('#content-dialog [data-close]').click();
}
$('.main-nav [data-content="collections"]').click();$('[data-collection="7"]').click();assert.equal($('#content-title').textContent,'Security Uniforms');$('#content-dialog [data-close]').click();
for(let i=0;i<7;i++){assert.equal($('#main-photo').getAttribute('src'),`assets/images/hero/${i+1}.jpg`);$('#next').click();await flush()}
$('#next').click();$('#next').click();await flush();assert.equal($('#showcase').dataset.index,'2','rapid navigation renders only latest request');
const before=$('#showcase').dataset.index;$('#next').click();$('#view-look').click();await flush();assert.equal($('#showcase').dataset.index,before,'opening detail cancels pending product transition');$('#detail-dialog [data-close]').click();
$('#product-stage').dispatchEvent(new p.dom.window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));await flush();assert.equal($('#showcase').dataset.index,'3');
const mobile=page(390,844);mobile.pointer('pointerdown',300);mobile.pointer('pointermove',120);mobile.pointer('pointerup',80);await mobile.flush();assert.equal(mobile.$('#showcase').dataset.index,'1');
const animated=page(1440,900,false);assert.equal(animated.$('#autoplay').getAttribute('aria-pressed'),'true');
const auto=[...animated.timers.values()].find(t=>t.delay===2800);auto.cb();await animated.flush();assert.equal(animated.$('#showcase').dataset.index,'1');
assert.equal(animated.$('#main-photo').lastAnimation.options.duration,760);
animated.$('#autoplay').click();assert.equal(animated.$('#autoplay').getAttribute('aria-pressed'),'false');
for(const item of [p,mobile,animated])item.dom.window.close();
console.log('Passed: 7 original photos, theme changes, wrapping/rapid navigation, synchronized sizes, saved looks, enlarged view, modal transition cancellation, autoplay, mobile swipe, keyboard, local content images, and Call Us link.');
