"""Builds boardhoops/index.html from these sources. Run: python3 src/release.py boardhoops"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
files=['e1_world.js','e2_game.js','e3_season.js','u1_shell.js','u2_club.js','u3_market.js','u4_league.js','u5_live.js','u7_party.js','u6_start.js']
game='<script>\n/* ===== GAME ===== */\n(()=>{\n'+''.join(rd(J(HERE,f)) for f in files)+'})();\n</script>\n'
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script src="../shared/heads.js"></script>\n<script src="../shared/clubduel.js"></script>\n'+game+'<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'boardhoops'),exist_ok=True)
open(J(REPO,'boardhoops','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'bhx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
