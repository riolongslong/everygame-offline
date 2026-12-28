"""Turns the measurements of src/app/audit.js (audit-0..3.json) into the game-by-game checklist, src/app/GAMES.md.  python3 src/app/report.py"""
import glob,json,os,re,sys
A=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(A));sys.path.insert(0,A);import heads
G=heads.games();D={}
for f in glob.glob(A+'/audit-[0-3].json'):D.update(json.load(open(f)))
F=json.loads(open(R+'/shared/files.js').read().split('self.EGFILES=')[1].rstrip(';\n'));UP=set(re.search(r"UP=\{(.*?)\}",open(R+'/shared/leave.js').read())[1].replace("'",'').replace(':1','').split(','));UP=(UP-{'wordl'})|{'fiver'}
o=['# Every game on a phone','','Made by `python3 src/app/report.py` from `src/app/audit.js`, which opens each game on a pretend 360 by 640 touch phone. It is not a real phone.','','- **Fits**: nothing off the side of the screen, no script errors.','- **Text**: smallest writing on the opening screen, in pixels. Card corners and small labels in pictures count.','- **Small buttons**: how many are under about 38 by 34 for a finger. Board squares that must be small count.','- **Sideways**: "upright" means the game asks for the phone to be turned back (with a way to carry on); the rest play or scroll either way.','- **Offline**: what is saved on the phone the first time it is opened, on top of the app itself.','','| Game | Fits | Text | Small buttons | Sideways | Offline |','|---|---|---|---|---|---|']
for g in sorted(D,key=lambda x:G.get(x,['Shop'])[0].lower()):
    m=D[g]['small'];mb=sum(F['f'][i][2] for i in F['games'].get(g,[]))/1e6
    o.append(f"| {G.get(g,['Shop'])[0]} | {'yes' if not m['err'] and m['over']<=0 else 'NO: '+str(m['err'] or m['over'])} | {m['min']} | {m['nsmall'] or 'none'} | {'upright' if g in UP else 'yes'} | {mb:.1f} MB |")
open(A+'/GAMES.md','w').write('\n'.join(o)+'\n');print(len(D),'games')
