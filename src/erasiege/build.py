import re,subprocess,sys,os
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(J(SRC,'_shared','kit.html')).read()
kit=re.sub(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>","<script>RG.init({game:'erasiege',accent:'#ffd977',theme:{bpm:104,root:48,scale:'dorian',prog:[0,5,3,4],flavour:'drive'}});</script>",kit)
assert "game:'erasiege'" in kit
head='''<!doctype html><html lang="en-GB" data-game="erasiege"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#171009"><meta name="color-scheme" content="dark"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}body{background:#171009}</style>
<title>Era Siege</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'style.css').read()+'''
</style>
</head><body>
<div id="app"><header id="top"><span class="wm">Era Siege</span><span class="grow"></span><span id="tsnd"></span></header><main id="view"></main></div>
<section id="game" hidden aria-label="Battle"><div id="hud"></div><canvas id="mini" aria-label="Map of the battlefield"></canvas><div id="stage"><canvas id="cv" aria-label="The battlefield"></canvas><button class="pan l" id="pL" aria-label="Look left">◀</button><button class="pan r" id="pR" aria-label="Look right">▶</button></div><div id="dock"></div></section>
<div id="ov" hidden></div><div id="toast" role="status" aria-live="polite"></div>
'''
lib=open(J(SRC,'sandsteel','g0_lib.js')).read()+'\n'+open(J(SRC,'_shared','figure_kit.js')).read()+'\n'+open(J(SRC,'_shared','scene_kit.js')).read()
game=lib+'\n'+open(J(SRC,'_shared','brand_kit.js')).read()+'\n'+''.join(open(R+f).read()+'\n' for f in ['d1_data.js','d2_sim.js','d3_art.js','d3b_units.js','d4_ui.js','d9_brand.js'])
page=head+kit+"\n<script>\n/* ===== ERA SIEGE ===== */\n"+game+"\ntry{document.getElementById('tsnd').appendChild(RG.button())}catch(e){}\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
os.makedirs(J(REPO,'erasiege'),exist_ok=True)
open(J(REPO,'erasiege','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'awx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'awx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
