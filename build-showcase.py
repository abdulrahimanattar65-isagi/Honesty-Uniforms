from pathlib import Path
import re
s=Path('showcase.html').read_text(encoding='utf-8').replace('__SHOWCASE_FONT__',Path('runway-inter-base64.txt').read_text().strip())
Path('index.html').write_text(s,encoding='utf-8')
Path('showcase-script.js').write_text(re.search(r'<script>([\s\S]*?)</script>',s).group(1),encoding='utf-8')
print('Showcase homepage generated with original photos and embedded font.')
