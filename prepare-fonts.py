from pathlib import Path
import urllib.request,re,json,base64
url='https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,300..400;1,300&family=Instrument+Serif&display=swap'
req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'})
css=urllib.request.urlopen(req).read().decode()
Path('font-source.css').write_text(css,encoding='utf-8')
fonts={}
for block in re.findall(r'@font-face\s*\{[^}]+\}',css):
 if 'U+0000-00FF' not in block: continue
 name=re.search(r"font-family:\s*'([^']+)'",block).group(1)
 style=re.search(r'font-style:\s*([^;]+)',block).group(1)
 key='serif' if name=='Instrument Serif' else ('italic' if style=='italic' else 'roman')
 source=re.search(r'url\(([^)]+)\)',block).group(1)
 data=urllib.request.urlopen(source).read()
 fonts[key]=base64.b64encode(data).decode()
assert set(fonts)=={'roman','italic','serif'},fonts.keys()
Path('embedded-fonts.json').write_text(json.dumps(fonts),encoding='utf-8')
print('Downloaded and encoded three real WOFF2 fonts:',{k:len(v) for k,v in fonts.items()})

