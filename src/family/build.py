"""Builds the family board games: one shared table (table.js, table.css, kit3.js) and each game's own files. Run: python3 src/release.py family"""
import os,re,subprocess,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(H);REPO=os.path.dirname(SRC);J=os.path.join
rd=lambda *p:open(J(*p)).read()
GAMES={ # id: title, theme colour, music (bpm, root, scale, flavour), files
 'homing':('Homing Pigeons','#e8a13c',98,60,'major','pulse',['homing_rules.js','homing.js']),
 'pier':('Pier Pressure','#d8413c',108,62,'major','pulse',['pier_data.js','pier_rules.js','pier.js']),
 'branch':('Branch Lines','#2f7a56',92,57,'dorian','drift',['branch_data.js','branch_rules.js','branch.js'])}
kit0=rd(SRC,'_shared','kit.html');kit0=kit0[:kit0.rindex('<script>RG.init(')];head=rd(SRC,'lasttoast','head.html');tail=rd(SRC,'_shared','tail.html')[1:]
for g,(t,col,bpm,root,sc,fl,files) in GAMES.items():
    if not all(os.path.exists(J(H,f)) for f in files):continue
    js=rd(H,'kit3.js')+rd(H,'table.js')+''.join(rd(H,f) for f in files);names=re.findall(r'^\s*(?:async )?function (\w+)\(',js,re.M);twice=sorted({n for n in names if names.count(n)>1})
    if twice:print(g,'TWO FUNCTIONS CALLED',twice);sys.exit(1)
    init=f"<script>RG.init({{game:'{g}',accent:'{col}',theme:{{bpm:{bpm},root:{root},scale:'{sc}',prog:[0,4,5,3],flavour:'{fl}'}}}});document.getElementById('snd').appendChild(RG.button());</script>\n"
    page=head.replace('data-game="lasttoast"',f'data-game="{g}"').replace('<title>The Last Toast</title>',f'<title>{t}</title>')+'<style>\n'+rd(H,'table.css')+rd(H,g+'.css')+'</style>\n'+rd(H,'body.html').replace('@T@',t)+kit0+init+'<script src="../shared/store.js"></script><script src="../shared/heads.js"></script><script src="../shared/people.js"></script>\n<script src="../shared/vendor/three.min.js"></script>\n<script>\n/* ===== GAME ===== */\n(()=>{\n'+js+'\nboot()})();\n</script>\n<script src="../shared/eg.js"></script>\n'+tail
    os.makedirs(J(REPO,g),exist_ok=True);open(J(REPO,g,'index.html'),'w').write(page)
    for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
        f=J(tempfile.gettempdir(),'famx.js');open(f,'w').write(m);r=subprocess.run(['node','--check',f],capture_output=True,text=True)
        if r.returncode:print(g,'SCRIPT',i,r.stderr[:800]);sys.exit(1)
    print('built',g,len(page)//1024,'KB')
