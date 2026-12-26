import subprocess,time,urllib.parse,os,sys
T="""Premier League Golden Boot|Capocannoniere|Pichichi Trophy|List of Bundesliga top scorers by season|List of Bundesliga top scorers|List of Ligue 1 top scorers|List of French football champions top scorers|2025–26 Ligue 1|List of men's footballers with 100 or more international caps|List of men's footballers with 50 or more international goals|Premier League Golden Glove""".split('|')
for t in T:
    o='wiki/'+t.replace(' ','_')+'.txt'
    if os.path.exists(o) and os.path.getsize(o)>5000:continue
    for k in range(4):
        subprocess.run(['curl','-sL','-m','20','-A','offline-game-builder/1.0','https://en.wikipedia.org/w/index.php?title='+urllib.parse.quote(t.replace(' ','_'))+'&action=raw','-o',o]);s=open(o).read()
        if '<!DOCTYPE' not in s[:40]:break
        time.sleep(4)
    print(len(s),t,s[:60].replace('\n',' '),flush=True);time.sleep(1.2)
