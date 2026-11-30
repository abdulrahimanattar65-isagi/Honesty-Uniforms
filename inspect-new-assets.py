from PIL import Image,ImageOps,ImageDraw
from pathlib import Path
import hashlib
files=list(Path('assets/images').rglob('*'))
files=[p for p in files if p.is_file()]
canvas=Image.new('RGB',(1000,((len(files)+4)//5)*190),'#ddd')
d=ImageDraw.Draw(canvas)
for i,p in enumerate(files):
 im=Image.open(p);im.thumbnail((190,150));x=(i%5)*200;y=(i//5)*190
 if im.mode=='RGBA': canvas.paste(im,(x+(190-im.width)//2,y),im)
 else:canvas.paste(im.convert('RGB'),(x+(190-im.width)//2,y))
 d.text((x+3,y+151),str(p.relative_to('assets/images'))[:30],fill='black')
 print(str(p),Image.open(p).size,hashlib.sha256(p.read_bytes()).hexdigest()[:12])
canvas.save('reference/new-assets.jpg')
