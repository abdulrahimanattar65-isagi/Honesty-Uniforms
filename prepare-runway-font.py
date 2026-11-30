from pathlib import Path
import urllib.request,base64
u='https://reel-ref-try-the-look.vercel.app/assets/inter-600.woff2'
d=urllib.request.urlopen(u).read()
assert d[:4]==b'wOF2'
Path('runway-inter-base64.txt').write_text(base64.b64encode(d).decode())
print('Inter 600 downloaded',len(d),'bytes')
