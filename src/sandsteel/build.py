import re,subprocess,sys,os
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(J(SRC,'_shared','kit.html')).read()
kit=re.sub(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>","<script>RG.init({game:'sandsteel',accent:'#e8b84a',theme:{bpm:112,root:45,scale:'hijaz',prog:[0,1,0,4],flavour:'pulse'}});</script>",kit)
assert "game:'sandsteel'" in kit
head='''<!doctype html><html lang="en-GB" data-game="sandsteel"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#1e120a"><meta name="color-scheme" content="dark"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}input,textarea{-webkit-user-select:text;user-select:text}body{background:#1e120a}</style>
<title>Sand &amp; Steel</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'style.css').read()+'''
</style>
</head><body>
<div id="app"><header id="top"></header><main id="view"></main></div>
<section id="fight" hidden><div class="arena"><canvas id="acv" aria-label="The arena"></canvas></div><button id="fquit" aria-label="Yield">✕</button><button id="fhb" aria-label="Hints" aria-pressed="false">💡</button><div id="fhint" role="status" aria-live="polite"></div><div id="fhud" class="sr"></div><div id="flog" role="status" aria-live="polite"></div><div id="acts"></div></section>
<section id="world" hidden aria-label="The town of Valtrea"><div id="wscroll"><div id="wwide"><canvas id="wc" aria-hidden="true"></canvas><div id="whot"></div></div></div><div id="wbar"></div></section>
<section id="place" hidden><canvas id="pc" aria-hidden="true"></canvas><header class="phead"><button id="pback">◀ Town</button><div id="pname"></div><div id="pgold"></div></header><div id="pbub" class="bub" role="status" aria-live="polite"></div><div id="ppan" class="parch"></div></section>
<div id="ov" hidden></div><div id="toast" role="status" aria-live="polite"></div>
'''
game=open(R+'g0_lib.js').read()+'\n'+open(J(SRC,'_shared','figure_kit.js')).read()+'\n'+''.join(open(R+f).read()+'\n' for f in ['g1_data.js','g2_engine.js','g3_art.js','g4_ui.js','g5_world.js','g6_town.js','g7_fight.js','g8_brand.js'])
page=head+kit+"\n<script>\n/* ===== SAND & STEEL ===== */\n"+game+"\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
os.makedirs(J(REPO,'sandsteel'),exist_ok=True)
open(J(REPO,'sandsteel','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'ssx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'ssx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
