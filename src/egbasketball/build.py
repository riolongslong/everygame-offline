"""Builds egbasketball/index.html from these sources. Run: python3 src/release.py egbasketball"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
files=['c0_util.js','d1_league.js','c1_court.js','c2_body.js','c2b_hair.js','c3_anim.js','c3b_moves.js','c4_view.js','c5_core.js','c6_brain.js','c7_moves.js','c8_flow.js','c10_events.js','c9_input.js']+[f for f in ['d2_art.js','d3_market.js','d4_events.js','e1_account.js','e2_season.js','m1_shell.js','m2_cards.js','m3_modes.js','m4_party.js'] if os.path.exists(J(HERE,f))]+['z_boot.js']
names={}
for f in files:
    for n in __import__('re').findall(r'^(?:async )?function (\w+)',rd(J(HERE,f)),__import__('re').M):
        if n in names:sys.exit('two functions called '+n+': '+names[n]+' and '+f)
        names[n]=f
game='<script>\n/* ===== GAME ===== */\n(()=>{\n'+''.join(rd(J(HERE,f)) for f in files)+'})();\n</script>\n'
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+rd(J(HERE,'court.css'))+'</style>\n'+rd(J(HERE,'body.html'))+kit+'<script src="../shared/store.js"></script><script src="../shared/vendor/three.min.js"></script>\n<script src="body.js"></script>\n<script src="moves.js"></script>\n'+game+'<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
os.makedirs(J(REPO,'egbasketball'),exist_ok=True)
open(J(REPO,'egbasketball','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'ebx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
