"""The ground under Contagion's borders: the app's own terrain picture (hotspot/flatmap.webp, Natural Earth, public domain), bent to the game's map and made dark.
Run: python3 src/contagion/make_terrain.py   writes contagion/art/terrain.webp"""
import numpy as np, math, os
from PIL import Image, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src=np.asarray(Image.open(R+'/hotspot/flatmap.webp').convert('RGB')).astype(float)/255;sh,sw,_=src.shape
import re
H=int(re.search(r'MAPH=(\d+)',open(R+'/src/contagion/a1_map.js').read()).group(1));W=2000;w=2400;h=round(w*H/W)
m=lambda f:1.25*math.log(math.tan(math.pi/4+.4*math.radians(f)));top=m(83.7)
y=(np.arange(h)+.5)/h*H;mv=top-y*2*math.pi/W;lat=np.degrees(2.5*(np.arctan(np.exp(.8*mv))-math.pi/4))
fy=(90-lat)/180*sh-.5;fx=(np.arange(w)+.5)/w*sw-.5
a=np.clip(np.floor(fy).astype(int),0,sh-2);t=(fy-a)[:,None,None];b=np.clip(np.floor(fx).astype(int),0,sw-2);u=(fx-b)[None,:,None]
q=lambda i,j:src[i][:,j];im=(q(a,b)*(1-u)+q(a,b+1)*u)*(1-t)+(q(a+1,b)*(1-u)+q(a+1,b+1)*u)*t
L=im.mean(2);blue=im[:,:,2]-im[:,:,0];sea=np.clip((blue-.055)/.05,0,1)
big=np.asarray(Image.fromarray((L*255).astype('uint8')).filter(ImageFilter.GaussianBlur(14))).astype(float)/255
det=np.clip((L-big)*3.4,-.3,.3)
# land: pull the wash out, keep the greens, sands and snows
v=np.clip((L-.55)/.42,0,1)[:,:,None];c=im-L[:,:,None];land=.13+.30*v+c*1.25+det[:,:,None]*.62;land=land*np.array([.92,.95,.88]);snow=np.clip((L-.86)/.1,0,1)[:,:,None];land=land*(1-snow)+(.50+det[:,:,None])*np.array([.86,.95,1.05])*snow
# sea: black and deep blue, brighter on the shelves
s=np.clip((L-.70)/.22,0,1)[:,:,None];ocean=np.array([.012,.03,.05])+s**1.5*np.array([.035,.12,.165])+det[:,:,None]*np.array([.03,.07,.1])
out=land*(1-sea[:,:,None])+ocean*sea[:,:,None]
rng=np.random.default_rng(4);out+=rng.normal(0,.008,(h,w,1))
Image.fromarray((np.clip(out,0,1)*255).astype('uint8')).save(R+'/contagion/art/terrain.webp',quality=74,method=6);print(w,h,os.path.getsize(R+'/contagion/art/terrain.webp')//1024,'KB')
