import sys
sys.path.insert(0,'.tools')
import cv2
from pathlib import Path
v=cv2.VideoCapture(r'C:\Users\lenovo\Downloads\From Klickpin.com- Smart road trip essentials that are perfect for beginners who still want an impressive result for ideas worth saving right now-.mp4')
n=v.get(cv2.CAP_PROP_FRAME_COUNT); fps=v.get(cv2.CAP_PROP_FPS)
print(n,fps,n/fps)
Path('reference').mkdir(exist_ok=True)
for i,t in enumerate([0,2,4,6,8,10,12,15,20]):
 v.set(cv2.CAP_PROP_POS_MSEC,t*1000); ok,f=v.read()
 if ok: cv2.imwrite(f'reference/frame-{i}.jpg',f)
