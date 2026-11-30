from pathlib import Path
p=Path('src/components/VideoHero.tsx')
s=p.read_text(encoding='utf-8')
s=s.replace('window.setTimeout(() => { if (!document.hidden)', 'window.setInterval(() => { if (!document.hidden)').replace('clearTimeout(timer)', 'clearInterval(timer)')
s=s.replace('alt="" loading="lazy"', 'alt={categories[nextIndex].name} loading="lazy"')
p.write_text(s,encoding='utf-8')
