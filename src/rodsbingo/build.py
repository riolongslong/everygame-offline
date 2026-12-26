"""Builds rodsbingo/index.html (and its answers, bank.js, with bank.py). Run: python3 src/release.py rodsbingo"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
subprocess.run([sys.executable,J(HERE,'bank.py')],check=True,stdout=subprocess.DEVNULL)
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script src="../shared/store.js"></script><script src="../shared/heads.js"></script><script src="../shared/people.js"></script>\n<script src="bank.js"></script>\n<script>\n/* ===== GAME ===== */\n(()=>{\n'+rd(J(HERE,'game.js')).replace('/*LOOKS*/',rd(J(HERE,'looks.js')))+'})();\n</script>\n<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
open(J(REPO,'rodsbingo','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'rbx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
