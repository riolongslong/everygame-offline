"""Builds bonkerskarts/index.html. Run: python3 src/release.py bonkerskarts"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p,encoding='utf8').read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'init.html'))
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script>\n/* ===== GAME ===== */\n'+''.join(rd(J(HERE,f)) for f in('k1_rules.js','k2_kit.js','k3_people.js','k4_land.js','k5_view.js','k6_ui.js','k7_party.js'))+'</script>\n<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'bonkerskarts'),exist_ok=True);open(J(REPO,'bonkerskarts','index.html'),'w',encoding='utf8').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'sbk.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
