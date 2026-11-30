const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element {
  constructor(width = 0, height = 0) {
    this.offsetWidth = width; this.offsetHeight = height;
    this.style = {}; this.children = []; this.events = {}; this.animations = [];
    this.classes = new Set(); this.parts = {};
    this.classList = {
      add: name => this.classes.add(name),
      remove: name => this.classes.delete(name),
      toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name)
    };
  }
  append(child) { this.children.push(child); }
  querySelector(selector) { return this.parts[selector] ||= new Element(); }
  addEventListener(name, action) { this.events[name] = action; }
  animate(frames, options) {
    const animation = { frames, options, cancel() { this.cancelled = true; } };
    this.animations.push(animation); return animation;
  }
  getAnimations() { return this.animations.filter(a => !a.cancelled); }
}
const elements = {};
for (const id of ['art','rack','cap','big','big2','num','name','price','prev','next','close']) {
  elements['#'+id] = new Element(id.startsWith('big') ? 473 : 0, id.startsWith('big') ? 492 : 0);
}
elements['#band>div'] = new Element(); elements['.hit'] = new Element();
const body = new Element(), timers = [], events = {};
const document = { body, querySelector: s => elements[s], createElement: tag => new Element(tag === 'i' ? 289 : 0, tag === 'i' ? 300 : 0) };
const context = { document, innerWidth: 1500, innerHeight: 1000, setTimeout: (f, ms) => timers.push({f, ms}) };
context.window = context; context.addEventListener = (name, action) => { events[name] = action; };
vm.runInNewContext(code, context);
const garments = elements['#rack'].children, api = context.__closet;
const centres = () => garments.map(g => Number.parseFloat(g.style.left));
assert.equal(garments.length, 10);
assert.deepEqual(centres(), [264,372,480,588,696,804,912,1020,1128,1236]);
assert.ok(garments.every(g => !g.classes.has('face')));
assert.equal(elements['#cap'].classes.has('on'), false);
assert.equal(elements['#band>div'].children.length, 96);
assert.equal(elements['#art'].style.transform, 'scale(1)');
context.innerWidth = 900; context.innerHeight = 800; events.resize();
assert.equal(elements['#art'].style.transform, 'scale(0.6)');
assert.equal(elements['#art'].style.top, '100px');
garments[4].events.pointerenter();
assert.deepEqual(centres(), [178,286,394,502,696,890,998,1106,1214,1322]);
assert.equal(elements['#cap'].parts.b.textContent, 'Rose & Chain Tee');
assert.equal(garments.filter(g => g.classes.has('face')).length, 1);
elements['#rack'].events.pointerleave();
events.keydown({key:'ArrowLeft'});
assert.equal(elements['#cap'].parts.b.textContent, 'Black Zip Hoodie');
events.keydown({key:'Enter'});
assert.equal(elements['#num'].textContent, '10 / 10');
assert.ok(body.classes.has('open'));
assert.equal(garments[9].style.visibility, 'hidden');
assert.equal(elements['#big'].getAnimations().at(-1).options.duration, 750);
events.keydown({key:'ArrowRight'});
assert.equal(elements['#num'].textContent, '01 / 10');
assert.equal(garments[9].style.visibility, '');
assert.equal(garments[0].style.visibility, 'hidden');
events.keydown({key:'ArrowLeft'});
assert.equal(elements['#num'].textContent, '10 / 10');
events.keydown({key:'Escape'});
assert.equal(body.classes.has('open'), false);
assert.equal(timers.at(-1).ms, 650);
timers.at(-1).f();
assert.ok(garments.every(g => g.style.visibility !== 'hidden' && !g.classes.has('face')));
assert.deepEqual(centres(), [264,372,480,588,696,804,912,1020,1128,1236]);
assert.ok(garments.every(g => g.children[0].style.clipPath.startsWith('polygon(')));
assert.ok(!html.includes('z-index'));
console.log('Passed: initial rail, artboard fit, hover spacing, captions, keyboard, sprite clipping, wrapped navigation, lift and close restoration.');
