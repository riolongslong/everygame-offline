"""Builds prospect/index.html from these sources. Run: python3 src/release.py prospect"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
files=['g0_util.js','r0_names.js','r1_engine.js','r2_awards.js','r3_years.js','g1_world.js','g2_career.js','g3_court.js','g3b_body.js','g3c_anim.js','g3d_view.js','g4a_core.js','g4b_brain.js','g4c_moves.js','g4d_flow.js','g4e_input.js','g5_game.js','r4_screens.js','r5_weekend.js','g5b_party.js','g6_title.js']
game='<script>\n/* ===== GAME ===== */\n(()=>{\n'+''.join(rd(J(HERE,f)) for f in files)+'})();\n</script>\n'
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script src="../shared/vendor/three.min.js"></script>\n<script src="body.js"></script>\n'+game+'<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'prospect'),exist_ok=True)
open(J(REPO,'prospect','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'prx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
