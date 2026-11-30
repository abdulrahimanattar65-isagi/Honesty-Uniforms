from pathlib import Path
p=Path('src/components/VideoHero.tsx');s=p.read_text(encoding='utf-8').replace('key={category.slug} className="product-image"','key={category.hero} className="product-image"').replace(" / 08</span>"," / {String(categories.length).padStart(2, '0')}</span>");p.write_text(s,encoding='utf-8')
