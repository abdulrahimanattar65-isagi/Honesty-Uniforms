from pathlib import Path
p=Path('index.html')
s=p.read_text(encoding='utf-8')
s=s.replace('<div class="announcement">Made for your everyday. Worn your way. <a href="#collection">Discover the collection ?</a></div>','<div class="announcement"><a href="mailto:hello@honestyuniform.com">Find a Store</a></div>')
s=s.replace('<a class="brand" href="#" aria-label="Honesty Uniform home">HONESTY<span>UNIFORM</span></a>','<a class="brand" href="#" aria-label="Honesty Uniform home">HONESTY<span>UNIFORM</span></a>',1)
a=s.index('    <section class="editorial">');b=s.index('    <section id="collection"',a)
s=s[:a]+'    <section class="editorial"><video autoplay muted loop playsinline poster="assets/editorial.jpg" aria-label="Streetwear community film"><source src="assets/community.mp4" type="video/mp4"></video></section>\n'+s[b:]
a=s.index('    <section class="newsletter">');b=s.index('  <dialog id="product-dialog">',a)
s=s[:a]+'  </main>\n'+s[b:]
a=s.index('  <dialog id="product-dialog">');b=s.index('  <dialog id="search-dialog">',a)
s=s[:a]+'''  <dialog id="product-dialog" class="zoom-view"><button class="close" aria-label="Close product">×</button><div class="product-preview"><img id="detail-image" alt=""></div><div class="detail"><p class="eyebrow" id="detail-number"></p><h2 id="detail-title"></h2><p id="detail-note"></p><div class="view-tabs"><button class="selected" data-view="front">Front</button><button data-view="back">Back</button></div><p id="detail-caption"></p></div></dialog>
'''+s[b:]
p.write_text(s,encoding='utf-8')
p=Path('app.js');s=p.read_text(encoding='utf-8');a=s.index("function openProduct(");b=s.index("document.addEventListener('click'",a)
s=s[:a]+'''function openProduct(i){current=Number(i);const p=items[current];document.querySelector('#detail-title').textContent=p.name;document.querySelector('#detail-image').src=`assets/${p.image}.png`;document.querySelector('#detail-image').alt=p.name;document.querySelector('#detail-image').classList.remove('back-view');document.querySelector('#detail-number').textContent=`0${current+1} / 07`;document.querySelector('#detail-note').textContent=p.note;document.querySelector('#detail-caption').textContent=p.name;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view==='front'));document.querySelectorAll('dialog[open]').forEach(d=>d.close());productDialog.showModal()}
+'''.replace('\n+','\n')+s[b:]
a=s.index("document.querySelector('#add-bag')");b=s.index('function renderBag()',a);s=s[:a]+s[b:]
a=s.index("document.querySelector('#newsletter')");s=s[:a]+'''
let hoverTimer;
rack.querySelectorAll('.garment').forEach(b=>{b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hoverTimer=setTimeout(()=>openProduct(b.dataset.item),700)});b.addEventListener('pointerleave',()=>clearTimeout(hoverTimer))});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('selected',x===b));document.querySelector('#detail-image').classList.toggle('back-view',b.dataset.view==='back')}));
document.querySelector('.hero-caption .pill').addEventListener('click',()=>{document.querySelector('#collection').classList.add('visible')});
document.querySelector('nav a[href="#collection"]').addEventListener('click',()=>document.querySelector('#collection').classList.add('visible'));
'''
p.write_text(s,encoding='utf-8')

