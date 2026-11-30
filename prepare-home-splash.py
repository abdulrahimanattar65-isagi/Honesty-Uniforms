import sys
import numpy as np
sys.path.insert(0, '.tools')
import cv2
import numpy as np
from pathlib import Path

source = r'C:\Users\Lenovo\Downloads\gemini_generated_video_96db0b3c_gwr_video_mvp (1).mp4'
cap = cv2.VideoCapture(source)
fps = cap.get(cv2.CAP_PROP_FPS)
w, h = int(cap.get(3)), int(cap.get(4))
# The scissors stage contains no logo; the website reveals it afterwards.
base = np.full((h,w,3),255,np.uint8)
out = cv2.VideoWriter('reference/splash-white-master.mp4',cv2.VideoWriter_fourcc(*'mp4v'),fps,(w,h))
i=0
while True:
    ok, frame=cap.read()
    if not ok or i/fps >= 7.75: break
    hsv=cv2.cvtColor(frame,cv2.COLOR_BGR2HSV)
    b,g,r=[frame[:,:,j].astype(np.float32) for j in range(3)]
    fabric=(hsv[:,:,1]<55)&(hsv[:,:,2]>40)
    scissors=(b>r*1.25)&(g>60)&(b>85)
    mask=((fabric|scissors)*255).astype(np.uint8)
    count,labels,stats,_=cv2.connectedComponentsWithStats(mask,8)
    keep=np.zeros(count,dtype=np.uint8)
    keep[1:]=(stats[1:,cv2.CC_STAT_AREA]>2500)*255
    mask=keep[labels]
    # Remove the old logo's metallic bevels from the newly white opening.
    region=mask[245:490,350:875]
    region[hsv[245:490,350:875,2]<155]=0
    # Restore a narrow edge around the blue handles for a clean silhouette.
    blueMask=(scissors*255).astype(np.uint8)
    blueCount,blueLabels,blueStats,_=cv2.connectedComponentsWithStats(blueMask,8)
    blueKeep=np.zeros(blueCount,dtype=np.uint8)
    blueKeep[1:]=(blueStats[1:,cv2.CC_STAT_AREA]>1000)*255
    blue=cv2.dilate(blueKeep[blueLabels],np.ones((3,3),np.uint8))
    mask=np.maximum(mask,blue)
    matte=cv2.GaussianBlur(mask,(3,3),.6).astype(np.float32)/255
    t=i/fps
    if t>6.8:
        matte[180:530,300:980]*=((hsv[180:530,300:980,1]<45)&(hsv[180:530,300:980,2]>160))
    matte*=max(0,min(1,(7.7-t)/.5))
    result=(frame*matte[:,:,None]+base*(1-matte[:,:,None])).astype(np.uint8)
    out.write(result)
    if i in [48,96,144,192,216]:cv2.imwrite(f'reference/splash-white-{i}.jpg',result)
    i+=1
cap.release();out.release()
print(f'Prepared {i} frames on white at {fps} fps')
