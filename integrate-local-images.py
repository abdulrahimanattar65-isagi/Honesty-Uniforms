from pathlib import Path
import re,json
p=Path('nowhere.html'); h=p.read_text(encoding='utf-8')
a=h.index("const CDN=");b=h.index("const money=",a)
collections=[
 ['School Uniforms','scl uniforms.webp'],
 ['College Uniforms','clg uniforms.webp'],
 ['Hospital Uniforms','hospital uniforms.webp'],
 ['Corporate Uniforms','corporate uniforms.webp'],
 ['Hotel & Restaurant Uniforms','hotel and restaurant uniforms.webp'],
 ['Industrial Uniforms','industrial uniforms.webp'],
 ['Promotional T-shirts','customized promotional t shirts.webp'],
 ['Security Uniforms','security uniforms.webp']
]
data='const COLLECTIONS='+json.dumps(collections)+';\n'
data+='''const CLOTH=['S','M','L','XL'];
const looks=COLLECTIONS.map(([name,file])=>({name,foot:0,tags:[[50,32],[50,68],[78,48]],img:encodeURI('assets/images/collection/'+file),small:encodeURI('assets/images/collection/'+file),items:[{name:'Uniform tops',kind:name,price:null,sizes:CLOTH},{name:'Uniform bottoms',kind:name,price:null,sizes:CLOTH},{name:'Complete uniform set',kind:name,price:null,sizes:CLOTH}]}));
const N=looks.length;
'''
h=h[:a]+data+h[b:]
h=h.replace("const money=v=>'$'", "const money=v=>v==null?'On request':'$'")
h=h.replace('mod=(n,d=9)', 'mod=(n,d=N)').replace('mod(target-from+4.5)-4.5','mod(target-from+N/2)-N/2').replace('Math.PI*2/9','Math.PI*2/N')
h=h.replace('srcset="${l.small} 571w, ${l.img} 914w" sizes="(max-width: 809px) 240px, 360px" ','')
h=h.replace('Look ${pad(i+1)}:', 'Collection ${pad(i+1)}:').replace('`Look ${i+1}:','`Collection ${i+1}:').replace('`Look ${pad(active+1)} —','`Collection ${pad(active+1)} —')
h=h.replace('3 pieces · ${money(l.items.reduce((a,t)=>a+t.price,0))}','View collection')
a=h.index('function renderPieces(');b=h.index('function setGrid(',a)
h=h[:a]+'''function renderPieces(animate){const l=looks[active];pieces.innerHTML=l.items.map((t,i)=>`<li style="--i:${i+1}"><button class="piece" data-p="${i+1}" aria-label="${t.name}, enquire for details"><span class="piece__img"><span style="background-image:url('${l.img}');background-size:cover;background-position:center ${i===1?'bottom':'top'}"></span></span><span class="piece__text"><span class="piece__name">${t.name}</span><i class="piece__price">On request</i></span></button></li>`).join('');pieces.classList.remove('is-in');if(animate&&!reduced)restart(pieces,'is-in')}
'''+h[b:]
h=h.replace('>Honesty Uniforms</a>','><img src="assets/images/logo.png" alt="Honesty Uniforms" class="brand__image"></a>',1)
h=h.replace('aria-label="Bag">Bag (','aria-label="Selected enquiry items">Selected (')
h=h.replace('>Looks</button>','>Collections</button>').replace('Looks · Vol. 01','Our Collections')
h=h.replace('aria-label="Shop this fit"','aria-label="View collection"').replace('<span class="cap">Shop this fit</span>','<span class="cap">View collection</span>')
h=h.replace('>Tap a dot to shop this item<','>Tap a dot to explore this collection<')
h=h.replace('Add whole fit to bag','Add collection to enquiry').replace('Whole fit in your bag','Added to your enquiry').replace('Add to bag','Add to enquiry').replace('In bag','Selected').replace('Item added to your bag.','Item added to your enquiry.').replace('Fit added to your bag.','Collection added to your enquiry.')
h=h.replace('<p class="loop__eyebrow">OUR COLLECTIONS</p>','<button class="loop__eyebrow" data-content="collections">OUR COLLECTIONS</button>')
h=h.replace('aria-label="Looks — arrow keys turn the ring, Enter opens the look"','aria-label="Uniform collections — arrow keys turn the ring, Enter opens a collection"')
h=h.replace('<span id="nowTotal">09</span>','<span id="nowTotal">08</span>').replace('>Somewhere Else<','>School Uniforms<').replace('Look 01 — Somewhere Else','Collection 01 — School Uniforms')
h=h.replace('role="grid of looks"','role="grid of collections"').replace("on?'grid of looks':'carousel'","on?'grid of collections':'carousel'")
for path,key in [('about','about'),('gallery','gallery'),('blog','blogs')]:
 h=h.replace('href="https://www.honestyuniforms.com/'+path+'"','href="https://www.honestyuniforms.com/'+path+'" data-content="'+key+'"')
h=h.replace('</section></main>','''</section></main>
<dialog class="content-panel" id="contentPanel" aria-labelledby="contentTitle"><div class="content-panel__top"><h2 id="contentTitle"></h2><button class="pill" id="contentClose" aria-label="Close content">Close</button></div><div id="contentBody"></div></dialog>''')
extra='''
const contentPanel=$('#contentPanel'),contentBody=$('#contentBody');
const contentImages={
 about:['assets/images/about us/1.webp','assets/images/about us/2.png','assets/images/about us/3.jpg'],
 gallery:Array.from({length:9},(_,i)=>`assets/images/gallery/${i+1}.webp`),
 blogs:Array.from({length:4},(_,i)=>`assets/images/blogs/${i+1}.webp`)
};
const imageDescriptions={about:['Fabric selection','Honesty Uniforms premises','Uniform manufacturing floor'],gallery:['Manufacturing premises','Uniform stitching detail','Manufacturing floor','Production team','Sewing workstation','Uniform stitching team','Manufacturing workstations','Factory floor','Production facility'],blogs:['Honesty Uniforms award event','Uniform Manufacturers in Hubli','Uniform Suppliers in Hubli','Uniform collections']};
function openContent(key){stopAuto();if(focusOpen)closeFocus();if(drawerOpen)setDrawer(false);$('#contentTitle').textContent={about:'About Honesty Uniforms',gallery:'Gallery',blogs:'Blogs',collections:'Our Collections'}[key];if(key==='collections'){contentBody.innerHTML=`<img class="collection-banner" src="assets/images/hero/1.jpg" alt="Our Collections — Uniforms that reflect your identity"><div class="content-images">${looks.map((l,i)=>`<button class="collection-link" data-collection="${i}"><img src="${l.img}" alt="${l.name}" loading="lazy"><span class="cap">${l.name}</span></button>`).join('')}</div>`}else{contentBody.innerHTML=`<div class="content-images content-images--${key}">${contentImages[key].map((file,i)=>`<figure><img src="${encodeURI(file)}" alt="${imageDescriptions[key][i]}" loading="lazy"><figcaption class="cap">${imageDescriptions[key][i]}</figcaption></figure>`).join('')}</div>${key==='blogs'?'<a class="pill content-more" href="https://www.honestyuniforms.com/blog">Read our blogs ↗</a>':''}`}contentPanel.showModal()}
document.addEventListener('click',event=>{const link=event.target.closest('[data-content]');if(link){event.preventDefault();openContent(link.dataset.content)}});
$('#contentClose').addEventListener('click',()=>contentPanel.close());
contentPanel.addEventListener('click',event=>{if(event.target===contentPanel){const r=contentPanel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)contentPanel.close()}const collection=event.target.closest('[data-collection]');if(collection){contentPanel.close();jumpTo(Number(collection.dataset.collection));openFocus()}});
'''
h=h.replace("$('#navProducts').addEventListener",extra+"\n$('#navProducts').addEventListener")
h=h.replace("if(e.key==='Escape'){if(focusOpen)","if(e.key==='Escape'){if($('#contentPanel').open)return;if(focusOpen)")
h=h.replace('box-shadow:inset 0 0 0 2px #000','box-shadow:inset 0 0 0 2px #000')
p.write_text(h,encoding='utf-8')
print('Integrated local logo, 8 collections, about, gallery, blogs, and unique hero banner.')
