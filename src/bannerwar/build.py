import re,subprocess,sys
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(R+'k0_kit.html').read().replace("document.getElementById('snd').appendChild(RG.button());","")
head='''<!doctype html><html lang="en-GB" data-game="bannerwar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#17110b"><meta name="color-scheme" content="dark"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}input,textarea{-webkit-user-select:text;user-select:text}body{background:#17110b}</style>
<title>Banner War</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'base.css').read()+open(R+'style.css').read()+'''
</style>
</head><body>
<div id="app">
 <div id="home"><header id="top"></header><main id="view"></main><nav id="tabs" aria-label="Campaign" hidden></nav></div>
 <div id="battle" hidden>
  <header class="bh"><button class="pb" id="pauseB" aria-label="Pause">❚❚</button>
   <div class="wb"><span class="nm" id="bnm0"></span><div class="wsegs" id="w0"></div></div>
   <div class="bt" id="bobj"></div>
   <div class="wb foe"><span class="nm" id="bnm1"></span><div class="wsegs" id="w1"></div></div></header>
  <div class="bf"><canvas id="bcv" aria-label="The battlefield: six lanes. Your stronghold is on the left."></canvas><div class="coach" id="coach" hidden></div><button id="hintB" aria-label="Hints" aria-pressed="false">💡</button><div class="hintx" id="hintx" role="status" aria-live="polite" hidden></div></div>
  <div class="dock"><div class="sup"><span>🪙</span><b id="gold">0</b><div class="bar"><i id="goldbar"></i></div><em id="inc"></em></div>
   <div class="abil" id="abil"></div><div class="cards" id="cards"></div></div>
 </div>
</div>
<div class="banner" id="banner"></div><div class="toast" id="toast"></div>
<div class="ov" id="ov" hidden><div class="sh"></div></div>
'''
shell=open(R+'k1_shell.js').read().replace('function seg(','function segUI(')
files=['../_shared/brand_kit.js','d1_data.js','d2_engine.js','d3_ai.js','a0_paint.js','a1_bg.js','a2_castle.js','a3_parts.js','../_shared/figure_kit.js','../_shared/scene_kit.js','r1_art.js','r2_roster.js','u0_camp.js','u1_core.js','u2_battle.js','u3_screens.js','u9_brand.js']
game="const GAME='bannerwar';\n"+shell+'\n'+'\n'.join(open(R+f).read() for f in files)
page=head+kit+"\n<script>\n/* ===== BANNER WAR ===== */\n"+game+"\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
open(J(REPO,'bannerwar','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'bwx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'bwx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
