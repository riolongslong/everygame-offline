"""Builds wonderkid/index.html from these sources. Run: python3 src/release.py wonderkid"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda p:open(p).read()
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
files=['g0_art.js','g0b_people.js','g0c_items.js','g0d_details.js','g1_world.js','g1b_football.js','g1c_records.js','g2_career.js','g2b_story.js','g3_casino.js','g3b_screens.js','g3c_records.js','g4_pitch.js','g4a_strike.js','g4b_figures.js','g5_match.js','g5b_feed.js','g6_train.js','g6b_party.js','g7_title.js']
game='<script>\n/* ===== GAME ===== */\n(()=>{\n'+''.join(rd(J(HERE,f)) for f in files)+'})();\n</script>\n'
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+'<script src="../shared/heads.js"></script>\n'+kit+game+'<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))[1:]
open(J(REPO,'wonderkid','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),'wkx.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
