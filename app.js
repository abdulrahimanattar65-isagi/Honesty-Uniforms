const items=[
 {name:'Midnight Overshirt',image:'black',price:2490,type:'tee',note:'Relaxed fit · Midnight'},
 {name:'Everyday Grey Hoodie',image:'grey',price:2790,type:'hoodie',note:'Heavyweight cotton · Ash grey',tag:'−20%'},
 {name:'Classic Black Tee',image:'black',price:1490,type:'tee',note:'Boxy fit · Washed black'},
 {name:'Forest Green Hoodie',image:'green',price:3490,type:'hoodie',note:'Oversized fit · Bottle green',tag:'ONLY 3 LEFT'},
 {name:'Sunday Cream Hoodie',image:'cream',price:2990,type:'hoodie',note:'Relaxed fit · Oat milk'},
 {name:'Dusty Plum Sweatshirt',image:'plum',price:2690,type:'hoodie',note:'Everyday fit · Dusty plum',tag:'NEW'},
 {name:'Essential Ivory Tee',image:'cream',price:1490,type:'tee',note:'Boxy fit · Natural ivory'}
];
const money=n=>'₹'+n.toLocaleString('en-IN');
const rack=document.querySelector('#rack');
rack.innerHTML=items.map((p,i)=>`<button class="garment ${i===3?'featured':''}" style="--i:${i}" data-item="${i}" aria-label="View ${p.name}"><img src="assets/${p.image}.png" alt="${p.name}"></button>`).join('');
rack.querySelectorAll('.garment').forEach(b=>{b.addEventListener('mouseenter',()=>document.querySelector('#featured-name').textContent=items[b.dataset.item].name);b.addEventListener('focus',()=>document.querySelector('#featured-name').textContent=items[b.dataset.item].name)});
rack.addEventListener('mouseleave',()=>document.querySelector('#featured-name').textContent=items[3].name);
const products=document.querySelector('#products');
function renderProducts(filter='all'){products.innerHTML=items.filter((p,i)=>i>0&&i<6&&(filter==='all'||p.type===filter)).map(p=>`<button class="product-card" data-item="${items.indexOf(p)}"><div class="card-image"><img src="assets/${p.image}.png" alt="${p.name}" loading="lazy"></div><div class="card-label">${p.name}<span>${money(p.price)}</span></div><span class="card-note">${p.note}</span></button>`).join('')}
renderProducts();
let current=3,selectedSize='M',bag=[];
const productDialog=document.querySelector('#product-dialog');
function openProduct(i){current=Number(i);const p=items[current];document.querySelector('#detail-title').textContent=p.name;document.querySelector('#detail-image').src=`assets/${p.image}.png`;document.querySelector('#detail-image').alt=p.name;document.querySelector('#detail-image').classList.remove('back-view');document.querySelector('#detail-number').textContent=`0${current+1} / 07`;document.querySelector('#detail-note').textContent=p.note;document.querySelector('#detail-caption').textContent=p.name;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view==='front'));document.querySelectorAll('dialog[open]').forEach(d=>d.close());productDialog.showModal()}
document.addEventListener('click',e=>{const item=e.target.closest('[data-item]');if(item)openProduct(item.dataset.item);if(e.target.closest('.close'))e.target.closest('dialog').close()});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');renderProducts(b.dataset.filter)}));
document.querySelectorAll('.sizes button').forEach(b=>b.addEventListener('click',()=>{selectedSize=b.textContent;document.querySelectorAll('.sizes button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected')}));
function renderBag(){document.querySelector('#bag-items').innerHTML=bag.length?bag.map((b,i)=>`<div class="result"><img src="assets/${items[b.index].image}.png" alt=""><span>${items[b.index].name}<br><small>Size ${b.size} · ${money(items[b.index].price)}</small></span><button data-remove="${i}" aria-label="Remove ${items[b.index].name}">Remove</button></div>`).join(''):'<p>Your bag is waiting for an everyday original.</p>';document.querySelector('#bag-total').textContent=bag.length?'Subtotal: '+money(bag.reduce((n,b)=>n+items[b.index].price,0)):''}
document.querySelector('#bag-toggle').addEventListener('click',()=>{renderBag();document.querySelector('#bag-dialog').showModal()});
document.querySelector('#bag-items').addEventListener('click',e=>{if(e.target.dataset.remove!==undefined){bag.splice(Number(e.target.dataset.remove),1);document.querySelector('#bag-count').textContent=bag.length;renderBag()}});
const search=document.querySelector('#search-input');function searchProducts(){const found=items.filter(p=>p.name.toLowerCase().includes(search.value.toLowerCase()));document.querySelector('#search-results').innerHTML=found.length?found.map(p=>`<button class="result" data-item="${items.indexOf(p)}"><img src="assets/${p.image}.png" alt=""><span>${p.name}</span>${money(p.price)}</button>`).join(''):'<p>No pieces found. Try “hoodie” or “tee”.</p>'}search.addEventListener('input',searchProducts);document.querySelector('#search-toggle').addEventListener('click',()=>{searchProducts();document.querySelector('#search-dialog').showModal();search.focus()});

// Turn each garment around its hanger while keeping its place on the rail.
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
rack.querySelectorAll('.garment').forEach(button=>{
 const shirt=button.querySelector('img');
 let turn;
 function startTurn(){
  if(reducedMotion.matches)return;
  const from=getComputedStyle(shirt).transform;
  turn?.cancel();
  turn=shirt.animate([
   {transform:from==='none'?'rotateY(0deg)':from,offset:0},
   {transform:'rotateY(76deg)',offset:.42},
   {transform:'rotateY(-16deg)',offset:.8},
   {transform:'rotateY(0deg)',offset:1}
  ],{duration:1900,easing:'cubic-bezier(.4,0,.2,1)',iterations:Infinity});
 }
 function stopTurn(){
  if(!turn)return;
  const from=getComputedStyle(shirt).transform;
  turn.cancel();
  turn=shirt.animate([{transform:from},{transform:'rotateY(0deg)'}],
   {duration:500,easing:'cubic-bezier(.2,.7,.3,1)'});
 }
 button.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')startTurn()});
 button.addEventListener('pointerleave',stopTurn);
 button.addEventListener('focus',startTurn);
 button.addEventListener('blur',stopTurn);
 reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)turn?.cancel()});
});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('selected',x===b));document.querySelector('#detail-image').classList.toggle('back-view',b.dataset.view==='back')}));
document.querySelector('.hero-caption .pill').addEventListener('click',()=>{document.querySelector('#collection').classList.add('visible')});
document.querySelector('nav a[href="#collection"]').addEventListener('click',()=>document.querySelector('#collection').classList.add('visible'));
