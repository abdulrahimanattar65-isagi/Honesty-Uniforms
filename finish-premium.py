from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8-sig').replace('<link rel="preload" as="image" href="/assets/images/hero/3.jpg">','').replace('<meta name="theme-color" content="#211A65">','<meta name="theme-color" content="#211A65"><link rel="icon" href="data:,">');p.write_text(s,encoding='utf-8')
p=Path('src/App.tsx');s=p.read_text(encoding='utf-8').replace('className="gallery-grid"','className="gallery-grid grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6"');p.write_text(s,encoding='utf-8')
p=Path('src/styles.css');s=p.read_text(encoding='utf-8').replace('.gallery-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}','').replace('.gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}','');p.write_text(s,encoding='utf-8')
