from pathlib import Path
s=Path('runway.html').read_text(encoding='utf-8');font=Path('runway-inter-base64.txt').read_text().strip();s=s.replace('__RUNWAY_FONT__',font)
Path('index.html').write_text(s,encoding='utf-8')
import re
Path('runway-script.js').write_text(re.search(r'<script>([\s\S]*?)</script>',s).group(1),encoding='utf-8')
print('Runway index generated with embedded Inter 600 and original local JPG paths.')
