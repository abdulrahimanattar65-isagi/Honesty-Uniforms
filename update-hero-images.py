from pathlib import Path
from PIL import Image
import json,re
root=Path('assets/images/hero');out=root/'optimized';out.mkdir(exist_ok=True)
for i in range(1,8):
 im=Image.open(root/f'{i}.jpg').convert('RGB');im.thumbnail((900,1350));im.save(out/f'{i}.webp','WEBP',quality=88,method=6)
 print(i,(out/f'{i}.webp').stat().st_size)
p=Path('nowhere.html');h=p.read_text(encoding='utf-8')
a=h.index('const looks=');b=h.index('const N=looks.length;',a)
h=h[:a]+'''const HERO=[['Corporate Uniforms',1],['Security Uniforms',2],['School Uniforms',3],['Promotional T-shirts',4],['Hospital Uniforms',5],['Polo Uniforms',6],['Industrial Uniforms',7]];
const looks=HERO.map(([name,file])=>({name,foot:0,tags:[[50,32],[50,68],[78,48]],img:`assets/images/hero/optimized/${file}.webp`,small:`assets/images/hero/optimized/${file}.webp`,items:[{name:'Uniform tops',kind:name,price:null,sizes:CLOTH},{name:'Uniform bottoms',kind:name,price:null,sizes:CLOTH},{name:'Complete uniform set',kind:name,price:null,sizes:CLOTH}]}));
'''+h[b:]
h=h.replace('<span id="nowTotal">08</span>','<span id="nowTotal">07</span>').replace('>School Uniforms<','>Corporate Uniforms<').replace('Collection 01 — School Uniforms','Collection 01 — Corporate Uniforms')
h=h.replace('w=modelH;','w=modelH*2/3;').replace('colW*.92','colW*1.5*.92').replace('Math.min(rect.height,rect.width)','Math.min(rect.height,rect.width*1.5)')
a=h.index('function openContent(');b=h.index("document.addEventListener('click',event=>",a)
h=h[:a]+'''function openContent(key){stopAuto();if(focusOpen)closeFocus();if(drawerOpen)setDrawer(false);$('#contentTitle').textContent={about:'About Honesty Uniforms',gallery:'Gallery',blogs:'Blogs',collections:'Our Collections'}[key];if(key==='collections'){contentBody.innerHTML=`<div class="content-images">${COLLECTIONS.map(([name,file],i)=>`<button class="collection-link" data-collection="${i}"><img src="${encodeURI('assets/images/collection/'+file)}" alt="${name}" loading="lazy"><span class="cap">${name}</span></button>`).join('')}</div>`}else{contentBody.innerHTML=`<div class="content-images content-images--${key}">${contentImages[key].map((file,i)=>`<figure><img src="${encodeURI(file)}" alt="${imageDescriptions[key][i]}" loading="lazy"><figcaption class="cap">${imageDescriptions[key][i]}</figcaption></figure>`).join('')}</div>${key==='blogs'?'<a class="pill content-more" href="https://www.honestyuniforms.com/blog">Read our blogs ↗</a>':''}`}contentPanel.showModal()}
'''+h[b:]
a=h.index("contentPanel.addEventListener('click'");b=h.index("$('#navProducts').addEventListener",a)
h=h[:a]+'''contentPanel.addEventListener('click',event=>{if(event.target===contentPanel){const r=contentPanel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)contentPanel.close()}const collection=event.target.closest('[data-collection]');if(collection){const [name,file]=COLLECTIONS[Number(collection.dataset.collection)];$('#contentTitle').textContent=name;contentBody.innerHTML=`<img class="collection-detail" src="${encodeURI('assets/images/collection/'+file)}" alt="${name}"><a class="pill content-more" href="https://www.honestyuniforms.com/contact">Enquire about ${name} ↗</a>`}});
'''+h[b:]
a=h.index("$('#navProducts').addEventListener");b=h.index('build();',a)
h=h[:a]+'''$('#navProducts').addEventListener('click',event=>{event.preventDefault();openContent('collections')});
'''+h[b:]
p.write_text(h,encoding='utf-8')
