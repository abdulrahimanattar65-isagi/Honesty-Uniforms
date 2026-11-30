import sys
sys.path.insert(0,'.tools')
import cv2,numpy as np
for n in ['green','grey','black','cream','plum']:
 a=cv2.imread('assets/'+n+'.png',-1)
 print(n,a.shape, np.mean(a[:,:,3]==0),a[20,3].tolist())
