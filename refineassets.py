import sys
sys.path.insert(0,'.tools')
import cv2,numpy as np
from PIL import Image
v=cv2.VideoCapture(r'C:\Users\lenovo\Downloads\From Klickpin.com- Smart road trip essentials that are perfect for beginners who still want an impressive result for ideas worth saving right now-.mp4')
frames=[]
for n in range(0,270,3):
 v.set(cv2.CAP_PROP_POS_FRAMES,n);ok,f=v.read()
 if ok:
  c=f[805:986,:];frames.append(Image.fromarray(cv2.cvtColor(c,cv2.COLOR_BGR2RGB)))
frames[0].save('assets/community.webp',save_all=True,append_images=frames[1:],duration=100,loop=0,quality=80)
a=cv2.imread('assets/green.png',-1)
a[-6:,:,3]=0
cv2.imwrite('assets/green.png',a)
