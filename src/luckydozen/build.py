"""Builds luckydozen/index.html. Run: python3 src/release.py luckydozen"""
import os,re,subprocess,sys,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC);J=os.path.join;rd=lambda p:open(p).read();ID=os.path.basename(HERE)
kit=rd(J(SRC,'_shared','kit.html'));kit=kit[:kit.rindex('<script>RG.init(')]+rd(J(HERE,'k0_init.html'))
page=rd(J(HERE,'head.html'))+'<style>\n'+rd(J(HERE,'style.css'))+'</style>\n'+rd(J(HERE,'body.html'))+'<script src="../shared/hints.js"></script>'*('hints.js' not in kit)+kit+'<script>\n'+rd(J(SRC,'_shared','brand_kit.js'))+'\n'+''.join(rd(J(HERE,f)) for f in sorted(os.listdir(HERE)) if re.match(r'^[a-z]\d.*\.js$',f))+'</script>\n<script src="../shared/eg.js"></script>\n'+rd(J(SRC,'_shared','tail.html'))
os.makedirs(J(REPO,ID),exist_ok=True);open(J(REPO,ID,'index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    t=J(tempfile.gettempdir(),ID+'x.js');open(t,'w').write(m);r=subprocess.run(['node','--check',t],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
