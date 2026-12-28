import re,subprocess,sys,os
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(J(SRC,'_shared','kit.html')).read()
kit=re.sub(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>","<script>RG.init({game:'inklegion',accent:'#c8322a',theme:{bpm:110,root:45,scale:'minor',prog:[0,3,4,0],flavour:'drive'}});</script>",kit)
assert "game:'inklegion'" in kit
head='''<!doctype html><html lang="en-GB" data-game="inklegion"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f3ead6"><meta name="color-scheme" content="light"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}body{background:#f3ead6}</style>
<title>Ink Legion</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'style.css').read()+'''
</style>
</head><body>
<div id="app"><header id="top"><span class="wm">Ink <i>Legion</i></span><span class="grow"></span><span id="tsnd"></span></header><main id="view"></main></div>
<section id="game" hidden aria-label="Battle"><div id="hud"></div><canvas id="mini" aria-label="Map of the battlefield"></canvas><div id="stage"><canvas id="cv" aria-label="The battlefield"></canvas><button class="pan l" id="pL" aria-label="Look left">◀</button><button class="pan r" id="pR" aria-label="Look right">▶</button>
<div id="lead" hidden aria-label="Lead your soldier"><button id="lL" aria-label="Move left">◀</button><button id="lA" aria-label="Strike">⚔</button><button id="lR" aria-label="Move right">▶</button><button id="lX" aria-label="Stop leading">✕</button></div></div>
<div id="dockw"><div id="cmds"></div><div id="units"></div></div></section>
<div id="ov" hidden></div><div id="toast" role="status" aria-live="polite"></div>
'''
game=open(J(SRC,'_shared','brand_kit.js')).read()+'\n'+''.join(open(R+f).read()+'\n' for f in ['i1_data.js','i2_sim.js','i3_art.js','i4_ui.js','i9_brand.js'])
page=head+kit+"\n<script>\n/* ===== INK LEGION ===== */\n"+game+"\ntry{document.getElementById('tsnd').appendChild(RG.button())}catch(e){}\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
os.makedirs(J(REPO,'inklegion'),exist_ok=True)
open(J(REPO,'inklegion','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'ilx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'ilx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
