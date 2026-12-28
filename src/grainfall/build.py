import re,subprocess,sys,os
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(J(SRC,'_shared','kit.html')).read()
kit=re.sub(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>","<script>RG.init({game:'grainfall',accent:'#ffb340',theme:{bpm:92,root:50,scale:'lydian',prog:[0,4,5,3],flavour:'drift'}});</script>",kit)
assert "game:'grainfall'" in kit
head='''<!doctype html><html lang="en-GB" data-game="grainfall"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#10121a"><meta name="color-scheme" content="dark"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}body{background:#10121a}</style>
<title>Grainfall</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'style.css').read()+'''
</style>
</head><body>
<div id="app"><header id="top"><span class="wm">Grain<i>fall</i></span><span class="grow"></span><span id="tsnd"></span></header><main id="view"></main></div>
<section id="game" hidden aria-label="Sandbox"><div id="bar"><div id="gt"><b id="gname"></b><small id="gsub"></small></div><div id="prog" hidden aria-label="Progress"><i></i><b>0%</b></div><span class="grow"></span><button class="hb" id="bHint">Hint</button><button class="hb" id="bMenu" aria-label="Menu">☰</button></div>
<div id="stage"><canvas id="cv" aria-label="The sandbox. Drag to draw."></canvas><canvas id="mm" hidden aria-label="Minimap"></canvas><div id="pad" hidden><div><button id="kL" aria-label="Walk left">◀</button><button id="kR" aria-label="Walk right">▶</button></div><div><button id="kA" aria-label="Throw">✦</button><button id="kU" aria-label="Jump">▲</button></div></div></div>
<div id="panel" role="toolbar" aria-label="Elements, tools and settings"></div><div id="stat"><span id="sFps"></span><span id="sXY"></span><span id="sDot"></span><span id="sTip"></span></div></section>
<div id="ov" hidden></div><div id="toast" role="status" aria-live="polite"></div>
'''
game=open(J(SRC,'_shared','brand_kit.js')).read()+'\n'+''.join(open(R+f).read()+'\n' for f in ['p1_sim.js','p2_data.js','p4_ent.js','p5_party.js','p3_ui.js','p9_brand.js'])
page=head+kit+"\n<script>\n/* ===== GRAINFALL ===== */\n"+game+"\ntry{document.getElementById('tsnd').appendChild(RG.button())}catch(e){}\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
os.makedirs(J(REPO,'grainfall'),exist_ok=True)
open(J(REPO,'grainfall','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'gfx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'gfx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
