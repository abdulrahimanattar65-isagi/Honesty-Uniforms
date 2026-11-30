from pathlib import Path
p=Path('nowhere.html');s=p.read_text(encoding='utf-8').replace('assets/images/hero/optimized/${file}.webp','assets/images/hero/${file}.jpg');p.write_text(s,encoding='utf-8')
p=Path('check-local-images.mjs');s=p.read_text(encoding='utf-8').replace('/optimized/${i}.webp','/hero/${i}.jpg').replace('/optimized/3.webp','/hero/3.jpg');p.write_text(s,encoding='utf-8')
p=Path('README.md');s=p.read_text(encoding='utf-8').replace('Optimized WebP copies live in `assets/images/hero/optimized`; original JPG files remain unchanged.','The hero and enlarged views load the original JPG files directly, without resizing or compression.');p.write_text(s,encoding='utf-8')
