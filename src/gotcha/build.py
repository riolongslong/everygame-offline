import re,subprocess,sys,os
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.dirname(HERE);REPO=os.path.dirname(SRC)
J=os.path.join
R=HERE+'/'
tail=open(J(SRC,'_shared','tail.html')).read()
kit=open(J(SRC,'_shared','kit.html')).read()
kit=re.sub(r"<script>RG\.init\(\{game:'bannerwar'[^<]*</script>","<script>RG.init({game:'gotcha',accent:'#ffd23f',theme:{bpm:132,root:52,scale:'major',prog:[0,4,5,3],flavour:'drive'}});</script>",kit)
assert "game:'gotcha'" in kit
head='''<!doctype html><html lang="en-GB" data-game="gotcha"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#8b4dff"><meta name="color-scheme" content="light"><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="EVERYGAME™"><style>img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior-y:none}body{background:#8b4dff}</style>
<title>Gotcha!</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../shared/eg.css">
<script src="../shared/store.js"></script>
<style>
'''+open(R+'style.css').read()+'''
</style>
</head><body>
<div id="app"><header id="top"><span class="wm">GOTCHA!</span><span class="grow"></span><span id="tsnd"></span></header><main id="view"></main></div>
<section id="game" hidden aria-label="The quiz"><div id="bar"><button id="qn" aria-label="Question number">Q1</button><div id="lives" aria-label="Lives"></div><span class="grow"></span><button class="hb" id="bHint">Hint</button><button class="hb" id="bSkip">Skip</button><button class="hb" id="bQuit" aria-label="Leave">✕</button></div>
<div id="prog"><i></i></div><div id="bomb" hidden><i></i><b></b></div><div id="stagew"><div id="card"><h2 id="qt" aria-live="polite"></h2></div><div id="ans" class="ans"></div></div></section>
<div id="splash" hidden aria-live="assertive"></div><div id="ov" hidden></div><div id="toast" role="status" aria-live="polite"></div>
'''
game=open(J(SRC,'_shared','brand_kit.js')).read()+'\n'+''.join(open(R+f).read()+'\n' for f in ['q1_data.js','q2_game.js'])
page=head+kit+"\n<script>\n/* ===== GOTCHA ===== */\n"+game+"\ntry{document.getElementById('tsnd').appendChild(RG.button())}catch(e){}\nboot();\n</script>\n<script src=\"../shared/eg.js\"></script>\n"+tail
os.makedirs(J(REPO,'gotcha'),exist_ok=True)
open(J(REPO,'gotcha','index.html'),'w').write(page)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',page,re.S)):
    open(J(tempfile.gettempdir(),'gqx.js'),'w').write(m);r=subprocess.run(['node','--check',J(tempfile.gettempdir(),'gqx.js')],capture_output=True,text=True)
    if r.returncode:print('SCRIPT',i,r.stderr[:800]);sys.exit(1)
print('built',len(page)//1024,'KB')
