"""Builds muddyboots/index.html from these sources. Run: python3 src/release.py muddyboots"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
files=['m1_data.js','m2_career.js','m3_draw.js','m3b_people.js','m3c_ground.js','m4_faces.js','m5_things.js','m6_play.js','m7_match.js','m8_screens.js','m9_start.js']
game='<script>\n/* ===== GAME ===== */\n(()=>{\n'+rd(J(SRC,'_shared','brand_kit.js'))+''.join(rd(J(HERE,f)) for f in files)+'})();\n</script>\n'
names=re.findall(r'^\s*(?:async )?function (\w+)\(',''.join(rd(J(HERE,f)) for f in files),re.M);twice=sorted({n for n in names if names.count(n)>1})
if twice:print('TWO FUNCTIONS CALLED',twice);sys.exit(1)
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+'<script src="../shared/vendor/three.min.js"></script><script src="body.js"></script><script src="moves.js"></script>\n'+kit+game+'<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'muddyboots'),exist_ok=True)
open(J(REPO,'muddyboots','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'mbx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
