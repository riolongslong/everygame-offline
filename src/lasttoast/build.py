"""Builds lasttoast/index.html. Run: python3 src/release.py lasttoast"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
files=['t1_rules.js','t2_house.js','t4_ui.js'];js=''.join(rd(J(HERE,f)) for f in files)
names=re.findall(r'^\s*(?:async )?function (\w+)\(',js,re.M);twice=sorted({n for n in names if names.count(n)>1})
if twice:print('TWO FUNCTIONS CALLED',twice);sys.exit(1)
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script src="../shared/vendor/three.min.js"></script>\n<script>\n/* ===== GAME ===== */\n(()=>{\n'+js+'})();\n</script>\n<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'lasttoast'),exist_ok=True);open(J(REPO,'lasttoast','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'ltx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
