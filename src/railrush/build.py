"""Builds railrush/index.html. Run: python3 src/release.py railrush"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script>\n/* ===== GAME ===== */\n'+''.join(rd(J(HERE,f)) for f in('r1_rules.js','w1_build.js','w2_world.js','w3_people.js','w4_view.js','u1_ui.js'))+'</script>\n<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'railrush'),exist_ok=True);open(J(REPO,'railrush','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'srr.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
