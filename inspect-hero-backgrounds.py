from PIL import Image
for i in range(1,8):
 im=Image.open(f'assets/images/hero/{i}.jpg').convert('RGB');w,h=im.size
 print(i,[im.getpixel((int(w*x),int(h*y))) for x,y in [(0.01,.01),(.99,.01),(.01,.5),(.99,.5),(.01,.99),(.99,.99)]])
