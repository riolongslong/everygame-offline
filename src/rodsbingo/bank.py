"""Makes rodsbingo/bank.js: every category's answers, from Rarebit's lists (rarebit/bank/q) and our own (lists.txt).   python3 src/rodsbingo/bank.py
Also our thought-up lists for categories no reference book covers (ideas.txt), more common answers (more.txt) and thousands that are accepted but never played (bulk.txt, see bulk.py).
Each category: [id, name, group, {letter: "common|answers|~less common|~~rare"}, {a: other categories that count too, k: 1 if the first word is enough, p: 1 for people, whose surname will do}]. "a;b" are two ways to say one answer. An answer is filed under the letter it starts with, leaving out The, A and An."""
import json,os,re,unicodedata,collections
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));Q=os.path.join(R,'rarebit/bank/q')
def read(f):
    o={};cur=None
    for l in open(os.path.join(H,f)):
        l=l.strip()
        if not l or l[0]=='#':continue
        if l[0]=='=':cur=l[1:].strip();o.setdefault(cur,[]);continue
        o[cur]+=[x.strip() for x in l.split(',') if x.strip()]
    return o
own=read('lists.txt');more=read('more.txt');bulk=read('bulk.txt');ideas=read('ideas.txt')
ids=[f[:-5] for f in os.listdir(Q)]
films=[i for i in ids if i.startswith('films-')];cities=[i for i in ids if i.startswith('city-')]
# id, name, group, Rarebit lists, own list, rarest tier taken (10 common ... 100 rare), keep other spellings
CATS=[
('boy',"Boy's name",'Classic',[],'boy',100,1),('girl',"Girl's name",'Classic',[],'girl',100,1),
('animal','Animal','Classic','mammal bird fish reptile-or-amphibian insect marsupial rodent shark monkey-ape australian-animal four-letter-animal deer-antelope wild-cat duck-goose-swan seabird snake shellfish garden-bird nocturnal-animal pet dinosaur whale-dolphin-porpoise bird-of-prey'.split(),None,85,1),
('food','Food','Classic','dish-from-anywhere dessert type-of-cake type-of-bread cheese type-of-pasta soup sandwich sauce-or-condiment herb-or-spice curry-or-indian-dish british-dish fruit vegetable sausage shellfish type-of-cereal type-of-pastry nut-or-seed fish-you-can-eat pizza-topping full-english british-biscuit cut-of-beef way-to-prepare-potatoes'.split(),'sweet',85,1),
('country','Country','Classic','country-in-africa country-in-asia country-in-europe country-south-america country-caribbean country-central-america four-letter-country'.split(),'country',100,1),
('city','City or town','Classic',cities+['us-city','uk-city','european-city','capital-city','seaside-town','olympic-host-city'],None,60,0),
('colour','Colour','Classic',['shade-of-blue'],'colour',85,1),('job','Job','Classic','job job-ending-er job-that-wears-a-uniform'.split(),None,85,1),
('sport','Sport','Classic','sport-played-with-a-ball olympic-sport sport-without-ball martial-art water-sport'.split(),'sport',100,1),
('celeb','Famous person','Classic','one-name-famous famous-scientist famous-painter classical-composer us-president uk-prime-minister explorer film-director computing-pioneer'.split(),'celeb',60,1),
('house','Something in the house','Home','piece-of-furniture household-appliance kitchen-utensil kitchen-thing found-in-a-bathroom room'.split(),'house',85,1),
('clothes','Something you wear','Home','item-of-clothing type-of-hat type-of-shoe coat-jacket jewellery sportswear-brand'.split()[:5],None,85,1),
('body','Part of the body','Classic','organ-or-body-part bone muscle part-of-the-eye'.split(),'body',85,1),
('drink','Drink','Food and drink','cocktail type-of-tea coffee-drink beer-style spirit-drink'.split(),'drink',85,1),
('fruitveg','Fruit or vegetable','Food and drink','fruit vegetable'.split(),None,100,1),('sweet','Sweet or chocolate','Food and drink','chocolate-bar type-of-sweet'.split(),'sweet',100,1),
('pud','Cake or pudding','Food and drink','type-of-cake dessert type-of-pastry british-biscuit'.split(),None,100,1),('herb','Herb, spice or sauce','Food and drink','herb-or-spice sauce-or-condiment'.split(),None,100,1),
('film','Film','Screen and stage',['one-word-film','disney-animated-film','pixar-film','james-bond-film','marvel-film','spielberg-film']+films,None,60,1),
('tv','TV programme','Screen and stage','british-sitcom children-s-tv-show tv-soap tv-quiz-or-game-show reality-show'.split(),'tv',100,1),
('character','Character from a story','Screen and stage','superhero disney-villain harry-potter-character simpsons-character video-game-character fictional-wizard-or-witch famous-detective shakespeare-character bond-villain doctor-who-foe pokemon'.split(),'character',60,1),
('book','Book','Screen and stage',['novel','shakespeare-play'],None,60,1),('band','Singer or band','Music',[],'band',100,1),
('instrument','Musical instrument','Music','musical-instrument percussion'.split(),None,100,1),('music','Kind of music or dance','Music','genre-of-music type-of-dance song-type'.split(),None,100,1),
('footballer','Footballer','Sport','premier-league-player ballon-dor-winner world-cup-winner'.split(),None,60,1),('club','Football club or ground','Sport','english-football-club premier-league-club football-ground'.split(),None,100,1),
('nba','NBA player or team','Sport','nba-player us-sports-team'.split(),None,60,1),
('capital','Capital city','Places',['capital-city'],None,100,1),('ukplace','Place in the UK','Places','uk-city english-county scottish-or-welsh-county seaside-town tube-station london-landmark uk-place-ford uk-place-ham uk-place-ton uk-place-bury uk-place-field uk-place-borough castle-uk famous-british-building'.split(),None,100,0),
('nature','River, lake, sea or mountain','Places','river lake mountain volcano desert mediterranean-country'.split()[:5],None,85,0),('island','Island','Places','island island-not-country'.split(),None,85,0),
('plant','Plant, flower or tree','Nature','flower tree shrub houseplant garden-weed tree-native-to-britain herb-or-spice'.split(),None,60,1),('dog','Breed of dog, cat or horse','Nature','breed-of-dog breed-of-cat breed-of-horse-or-pony'.split(),None,100,1),
('sea','Something in the sea','Nature','fish shark whale-dolphin-porpoise shellfish seaside-thing fish-you-can-eat'.split(),None,85,1),
('brand','Brand or shop','Everyday','car-manufacturer airline uk-shop supermarket sportswear-brand fast-food-chain social-media games-console high-street-bakery chocolate-bar'.split(),'brand',100,1),
('car','Car or way to travel','Everyday','car-manufacturer vehicle-not-car type-of-boat-or-ship something-with-wheels airline'.split(),None,100,1),
('school','School subject','Everyday',['branch-of-science'],'school',60,1),('class','Something at school','Everyday','thing-in-a-pencil-case found-in-a-classroom'.split(),'school_thing',100,1),
('shed','Something in a shed or toolbox','Everyday','toolbox-tool shed-thing'.split(),None,100,1),('toy','Toy or game','Everyday','toy board-or-card-game video-game'.split(),None,60,1),
('language','Language','Clever',['language'],None,60,0),('science','Element, rock or gem','Clever','chemical-element type-of-rock gemstone mineral metal-alloy gas'.split(),None,85,1),
('myth','God or mythical creature','Clever','greek-god-or-goddess roman-god norse-or-egyptian-god mythical-creature'.split(),None,100,1),('history','Something from history','Clever','ancient-civilisation famous-battle war explorer famous-ship medieval-weapon armour historical-title empire famous-queen british-monarch roman-emperor'.split(),None,100,1)]
CATS+=[('song','Song','Music',[],None,100,1),('musical','Musical or play','Screen and stage',['shakespeare-play'],None,100,1)]
EXTRA={'celeb':{'p':1,'a':['band','footballer']},'footballer':{'p':1},'nba':{'p':1},'band':{'p':1},'character':{'p':1},'job':{},'animal':{'a':['dog','sea']},'food':{'a':['fruitveg','pud','sweet']},'house':{'a':['class']}}
for k in ideas:
    i,n,g,a=[x.strip() for x in k.split('|')];CATS.append((i,n,g,[],None,100,1));EXTRA[i]={'k':1,'a':[] if a=='-' else a.split()};own['idea:'+i]=ideas[k]
EXTRA['surname'].update({'p':1,'k':0})
def plain(s):return re.sub(r'^(the|a|an) ','',re.sub(r'[^a-z0-9 ]+',' ',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower().replace("'",'').replace('.','').replace('&',' and ')).strip().replace('  ',' '))
RUDE={'cunt','fuck','shit','twat','wanker','rape','paedophile','hitler','adolf hitler','jimmy savile','rolf harris','harold shipman','fred west','rose west','ian huntley','gary glitter','myra hindley','peter sutcliffe','osama bin laden','homo','negro','nigger','coon','whore','queer','fag','tart','bitch','bastard'}
out=[];tot=0
for cid,name,grp,src,mine,top,al in CATS:
    best={}
    def put(names,t):
        ks=[]
        for n in names:
            n=n.replace('|',' ').replace(';',' ').replace('~',' ').strip();k=plain(n)
            if k and k[0].isalpha() and len(n)<=30 and k not in RUDE and k not in [x[0] for x in ks]:ks.append((k,n))
        if not ks:return
        k0=ks[0][0]
        if k0 in best:
            b=best[k0];b[0]=min(b[0],t)
            for k,n in ks[1:]:
                if k not in [plain(x) for x in b[1]]:b[1].append(n)
        else:best[k0]=[t,[n for _,n in ks]]
    if mine:
        seen=collections.Counter()
        for x in own[mine]:
            p=x.split(';');L=plain(p[0])[:1];seen[L]+=1;put(p,10 if seen[L]<=9 else 30)
    if 'idea:'+cid in own:
        seen=collections.Counter()
        for x in own['idea:'+cid]:
            p=x.split(';');L=plain(p[0])[:1];seen[L]+=1;put(p,10 if seen[L]<=8 else 25)
    m=more.get(cid) or (more.get(mine) if mine else None) or []
    seen=collections.Counter()
    for x in m:
        p=x.split(';');L=plain(p[0])[:1];seen[L]+=1;put(p,10 if seen[L]<=10 else 25)
    for i in src:
        f=os.path.join(Q,i+'.json')
        if not os.path.exists(f):print('no list',i);continue
        for e in json.load(open(f))['a']:
            if e[1]>top:continue
            ex=e[2] if len(e)>2 else {};put([e[0]]+([a for a in ex.get('a',[]) if len(a)<=26][:4] if al else []),e[1])
    for x in bulk.get(cid,[]):put([x],22 if cid in('song','musical') else 90)
    # an answer known by another name is also filed under that name's letter
    by=collections.defaultdict(dict)
    for k,(t,ns) in best.items():
        g=collections.defaultdict(list)
        for n in ns:g[plain(n)[0].upper()].append(n)
        for L,v in g.items():
            key=plain(v[0]);T=t if L==k[0].upper() else max(t,30)
            if key not in by[L] or by[L][key][0]>T:by[L][key]=(T,v)
    D={}
    for L in sorted(by):
        r=sorted(by[L].values(),key=lambda x:x[0]);D[L]='|'.join(('' if t<=15 else '~' if t<=30 else '~~')+';'.join(v) for t,v in r)
    n=sum(len(v) for v in by.values());tot+=n;size=len(json.dumps(D));out.append([cid,name,grp,D]+([EXTRA[cid]] if EXTRA.get(cid) else []));miss=[L for L in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' if len(by.get(L,{}))<3];print(f'{name:32}{n:6} {size//1000:4}k  thin: {"".join(miss)}')
os.makedirs(os.path.join(R,'rodsbingo'),exist_ok=True)
s="/* Rod's Bingo's answers: made by src/rodsbingo/bank.py from Rarebit's lists and our own. Sources and licences are in rarebit/bank/index.json. */\nwindow.RBBANK="+json.dumps(out,ensure_ascii=False,separators=(',',':'))+";\n"
open(os.path.join(R,'rodsbingo/bank.js'),'w').write(s)
import gzip;print(tot,'answers,',len(s.encode())//1000,'KB,',len(gzip.compress(s.encode()))//1000,'KB zipped')
