from pathlib import Path
import json
fonts=json.loads(Path('embedded-fonts.json').read_text(encoding='utf-8'))
h=Path('nowhere.html').read_text(encoding='utf-8')
for key,value in fonts.items():
 h=h.replace('__FONT_'+key.upper()+'__',value)
assert '__FONT_' not in h
Path('index.html').write_text(h,encoding='utf-8')
print('index.html written:',len(h),'characters; three WOFF2 fonts embedded')
