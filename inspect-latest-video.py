import sys
sys.path.insert(0,'.tools')
import cv2
from PIL import Image,ImageDraw
from pathlib import Path
v=cv2.VideoCapture(r'C:\Users\lenovo\Downloads\From Klickpin.com- Smart peaceful debate ideas made to spark ideas in seconds with easy charm for informed daily thinki-pin-id-1113092864155584521.mp4')
n=v.get(cv2.CAP_PROP_FRAME_COUNT);fps=v.get(cv2.CAP_PROP_FPS);duration=n/fps
print('Reference:',n,'frames',fps,'fps',duration,'seconds')
frames=[]
for i in range(9):
 t=duration*i/9;v.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,f=v.read()
 if ok:
  path=f'reference/latest-video-{i}.jpg';cv2.imwrite(path,f)
  im=Image.fromarray(cv2.cvtColor(f,cv2.COLOR_BGR2RGB));im.thumbnail((440,420));frames.append((im,t))
canvas=Image.new('RGB',(1320,3*450),'#ddd');draw=ImageDraw.Draw(canvas)
for i,(im,t) in enumerate(frames):
 x=(i%3)*440;y=(i//3)*450;canvas.paste(im,(x,y));draw.text((x+8,y+425),f'{t:.2f}s',fill='black')
canvas.save('reference/latest-video-sheet.jpg')
