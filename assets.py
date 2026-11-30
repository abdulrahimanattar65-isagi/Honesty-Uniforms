import sys
sys.path.insert(0,'.tools')
import cv2,numpy as np
from pathlib import Path
Path('assets').mkdir(exist_ok=True)
f=cv2.imread('reference/frame-1.jpg')
for name,(x,y,w,h) in {'grey':(40,317,104,275),'black':(159,325,80,268),'green':(275,325,184,267),'cream':(486,326,79,270),'plum':(588,326,88,269)}.items():
 c=f[y:y+h,x:x+w]; mask=np.zeros((h,w),np.uint8)
 # light wall is removed, dark clothing and hanger are foreground
 gray=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
 mask[:]=cv2.GC_PR_BGD
 mask[gray<170]=cv2.GC_PR_FGD
 mask[gray<100]=cv2.GC_FGD
 mask[:2,:]=cv2.GC_BGD;mask[-2:,:]=cv2.GC_BGD;mask[:,:2]=cv2.GC_BGD;mask[:,-2:]=cv2.GC_BGD
 cv2.grabCut(c,mask,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),5,cv2.GC_INIT_WITH_MASK)
 alpha=np.where((mask==1)|(mask==3),255,0).astype('uint8')
 out=cv2.cvtColor(c,cv2.COLOR_BGR2BGRA);out[:,:,3]=alpha
 cv2.imwrite(f'assets/{name}.png',out)
cv2.imwrite('assets/editorial.jpg',f[787:987,:])
