"""Builds starsigns/index.html. Run: python3 src/release.py starsigns"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
pix=J(tempfile.gettempdir(),'elira_pix.js');subprocess.run(['node',J(SRC,'elira','bake.js'),pix],check=True,stdout=subprocess.DEVNULL)
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script src="../shared/store.js"></script><script src="../shared/heads.js"></script><script src="../shared/people.js"></script>\n<script>\n/* ===== GAME ===== */\n(()=>{\n'+rd(pix)+rd(J(HERE,'signs.js'))+rd(J(HERE,'game.js'))+'})();\n</script>\n<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'starsigns'),exist_ok=True);open(J(REPO,'starsigns','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'ssx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
