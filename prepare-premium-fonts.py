from pathlib import Path
import urllib.request,re
out=Path('assets/fonts');out.mkdir(exist_ok=True)
u='https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Manrope:wght@400..800&display=swap'
req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'})
css=urllib.request.urlopen(req).read().decode()
for block in re.findall(r'@font-face\s*\{[^}]+\}',css):
 if 'U+0000-00FF' not in block:continue
 name=re.search(r"font-family:\s*'([^']+)'",block).group(1)
 url=re.search(r'url\(([^)]+)\)',block).group(1)
 d=urllib.request.urlopen(url).read();assert d[:4]==b'wOF2'
 (out/(name.lower()+'.woff2')).write_bytes(d);print(name,len(d))
