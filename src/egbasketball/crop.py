"""Cuts the photographs taken by faces.js to size and saves them small: python3 src/egbasketball/crop.py <folder of PNGs>"""
import os,sys
from PIL import Image
D=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../egbasketball/players');os.makedirs(OUT,exist_ok=True);tot=0
for f in sorted(os.listdir(D)):
    if not f.endswith('.png'):continue
    m=Image.open(os.path.join(D,f)).convert('RGBA');bb=m.getbbox()
    if not bb:print('empty',f);continue
    m=m.crop((0,bb[1],m.width,m.height));w=360;h=round(m.height*w/m.width);m=m.resize((w,h),Image.LANCZOS);o=os.path.join(OUT,f[:-4]+'.webp');m.save(o,'WEBP',quality=74,method=6,alpha_quality=80);tot+=os.path.getsize(o)
print('saved',len(os.listdir(OUT)),tot//1024,'KB')
