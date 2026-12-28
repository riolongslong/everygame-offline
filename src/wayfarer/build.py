import re,subprocess,sys,os
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(J(SRC,'_shared','kit.html')).read()
kit=re.sub(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>","<script>RG.init({game:'wayfarer',accent:'#e0b04a',theme:{bpm:84,root:50,scale:'dorian',prog:[0,3,4,0],flavour:'drift'}});</script>",kit)
assert "game:'wayfarer'" in kit
head='''<!doctype html><html lang="en-GB" data-game="wayfarer"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#2a1a0e"><meta name="color-scheme" content="light"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}input,textarea{-webkit-user-select:text;user-select:text}body{background:#1d140b}</style>
<title>Wayfarer</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'style.css').read()+'''
</style>
</head><body>
<section id="title" aria-label="Wayfarer"></section>
<div id="game" hidden>
 <header id="top"><span class="wm">Wayfarer</span><button id="menuB">Menu</button><div id="stats"></div><span id="snd"></span></header>
 <main id="main"><section id="mapPane"><div class="mapbox"><canvas id="map" aria-label="Map of the Amber Reach. Tap a town to travel."></canvas><button id="hurry" hidden>Hurry ⏩</button></div><div id="mapInfo"></div></section>
  <section id="panel"><nav id="ptabs"><button data-t="town"><i>🏘️</i>Town</button><button data-t="market"><i>⚖️</i>Market</button><button data-t="ledger"><i>📒</i>Ledger</button><button data-t="journal"><i>📜</i>Journal</button></nav><div id="pbody"></div></section></main>
 <nav id="mtabs"><button data-t="map"><i>🗺️</i>Map</button><button data-t="market"><i>⚖️</i>Market</button><button data-t="town"><i>🏘️</i>Town</button><button data-t="ledger"><i>📒</i>Ledger</button><button data-t="journal"><i>📜</i>Journal</button></nav>
</div>
<section id="road" hidden aria-label="On the road"><div class="rscene"><canvas id="rc" aria-label="Your caravan on the road"></canvas><canvas id="rmini" aria-label="Your position on the map"></canvas></div>
 <div class="rlow"><div class="rinfo"><div id="rhead"></div><div id="rstat"></div></div><div id="rlog" role="log" aria-live="polite"></div><div id="ract"></div></div></section>
<div id="ov" hidden></div><div id="toast" role="status" aria-live="polite"></div>
'''
lib=open(J(SRC,'sandsteel','g0_lib.js')).read().replace(',dist=(a,b,c,d)=>Math.hypot(c-a,d-b)','')+'\n'+open(J(SRC,'_shared','figure_kit.js')).read()+'\n'+open(J(SRC,'_shared','scene_kit.js')).read()
assert 'dist=' not in lib.split('\n')[2]
game=open(J(SRC,'_shared','brand_kit.js')).read()+'\n'+''.join(open(R+f).read()+'\n' for f in ['e1_world.js','e2_engine.js','e3_road.js'])+lib+'\n'+''.join(open(R+f).read()+'\n' for f in ['a0_land.js','a1_art.js','a2_road.js','u1_ui.js','u2_road.js','u3_party.js','u9_brand.js'])
page=head+kit+"\n<script>\n/* ===== WAYFARER ===== */\n"+game+"\ntry{document.getElementById('snd').appendChild(RG.button())}catch(e){}\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
os.makedirs(J(REPO,'wayfarer'),exist_ok=True)
open(J(REPO,'wayfarer','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'wfx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'wfx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
