from pathlib import Path
p=Path('nowhere.html')
h=p.read_text(encoding='utf-8').replace('<div class="slip__logo">Nowhere<i>\u00ae</i></div>','<div class="slip__logo">Honesty Uniforms</div>').replace('Thanks for going nowhere.','Honesty Uniforms.').replace('Vol. 01 \u00b7 Till 0004 \u00b7 Lisbon','Our Collections')
h=h.replace('<nav class="drawer__nav" aria-label="Main"><a class="pill" href="#">Vol. 01</a><a class="pill" href="#">Places</a><a class="pill" href="#">Letters</a><a class="pill" href="#">Postcards</a></nav>','<nav class="drawer__nav" aria-label="Main"><a class="pill" href="https://www.honestyuniforms.com/about">About</a><a class="pill" href="https://www.honestyuniforms.com/gallery">Gallery</a><a class="pill" href="https://www.honestyuniforms.com/blog">Blogs</a><a class="pill" href="https://www.honestyuniforms.com/contact">Contact Us</a></nav>')
p.write_text(h,encoding='utf-8')
