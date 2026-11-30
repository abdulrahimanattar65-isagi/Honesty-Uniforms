import sys
sys.path.insert(0,'.tools')
import cv2,numpy as np
v=cv2.VideoCapture(r'C:\Users\lenovo\Downloads\From Klickpin.com- Smart road trip essentials that are perfect for beginners who still want an impressive result for ideas worth saving right now-.mp4')
frames=[]
for t in [8.5,9,9.5,10,10.5,11]:
 v.set(0,0) if False else None
 v.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,f=v.read()
 if ok:
  cv2.imwrite(f'reference/time-{t}.jpg',f)
  f=cv2.resize(f,(360,640)); cv2.putText(f,str(t),(10,620),cv2.FONT_HERSHEY_SIMPLEX,1,(0,0,255),2);frames.append(f)
cv2.imwrite('reference/end-sheet.jpg',np.hstack(frames))
