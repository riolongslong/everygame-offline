"""Adds the hand-written prompts in src/rarebit/prompts/*.txt and the generated word prompts
to rarebit/bank (one q/<id>.json per prompt plus an entry in index.json).

Needs: pip install nltk wordfreq better_profanity, and the NLTK WordNet data
(NLTK_ALLOW_PROXIED_URLOPEN=1 python3 -c "import nltk;nltk.download('wordnet')").
Safe to re-run: prompts it added before are replaced, everything else is left alone.
Then run src/rarebit/schedule.py and src/release.py.
"""
import json,os,re,glob,unicodedata,datetime,collections
from nltk.corpus import wordnet as wn
from wordfreq import zipf_frequency as zf, iter_wordlist
import better_profanity
HERE=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(os.path.dirname(HERE))
BANK=os.path.join(REPO,'rarebit','bank');IDX=os.path.join(BANK,'index.json')
TODAY=datetime.date.today().isoformat()
BAD=set(w.strip().lower() for w in open(os.path.join(os.path.dirname(better_profanity.__file__),'profanity_wordlist.txt')) if w.strip())
BAD|={'nigger','nigga','faggot','fag','spastic','retard','tranny','gypsy','paki','chink','kike','spic','wop','dago','coon','darkie','gook','raghead','towelhead','wetback','honky','cracker','whore','slut','bitch','cunt','twat','wank','wanker','dick','cock','prick','pussy','tits','boob','arse','arsehole','asshole','shit','piss','fuck','bugger','bollocks','nazi','rape','rapist','incest','paedophile','pedophile','porn','pornography','masturbate','masturbation','orgasm','erection','penis','vagina','vulva','clitoris','scrotum','testicle','anus','rectum','semen','sperm'}
def norm(s):
  s=unicodedata.normalize('NFD',str(s).lower());s=''.join(c for c in s if unicodedata.category(c)!='Mn')
  s=s.replace('&',' and ');s=re.sub(r"['’`.]",'',s);s=re.sub(r'[^a-z0-9]+',' ',s).strip();return re.sub(r'^(the|a|an) ','',s)
def clean(word):return not any(p in BAD for p in norm(word).split()) and norm(word) not in BAD
def wnlist(roots,excl):
  ex={norm(e) for e in excl};seen=set();out=[]
  for r in roots:
    for s in wn.synset(r).closure(lambda s:s.hyponyms()+s.instance_hyponyms()):
      names=[l.replace('_',' ') for l in s.lemma_names()]
      if any(norm(n) in ex for n in names):continue
      if s in seen:continue
      seen.add(s);out.append((names,s.definition()))
  return out

def parse(path):
  out=[];cur=None
  for raw in open(path):
    line=raw.rstrip('\n')
    if not line.strip() or line.startswith('#'):continue
    if line.startswith('@'):
      f=[x.strip() for x in line[1:].split('|')]
      cur=dict(id=f[0],q=f[1],cat=f[2],family=f[3],diff=int(f[4]),packs=[p.strip() for p in f[5].split(',')],policy=f[6],tiers=collections.OrderedDict(),wn=[],excl=[],gem=None)
      out.append(cur);continue
    k,_,v=line.partition(':');k=k.strip();v=v.strip()
    if k=='wn':
      toks=[t.strip() for t in re.split(r';',v) if t.strip()]
      for t in toks:
        parts=re.split(r'\s+-',' '+t)
        if parts[0].strip():cur['wn'].append(parts[0].strip())
        cur['excl']+= [p.strip() for p in parts[1:] if p.strip()]
    elif k=='100':
      name,_,note=v.partition('~');cur['gem']=(name.strip(),note.strip())
    else:
      cur['tiers'][int(k)]=[x.strip() for x in v.split(';') if x.strip()]
  return out

def build_hand(p):
  ans=[];seen=set()
  def add(name,tier,extra):
    names=name.split('=');disp=names[0].strip();als=[]
    for a in names[1:]:als+= [x.strip() for x in a.split('/') if x.strip()]
    keys=[norm(disp)]+[norm(a) for a in als]
    if not keys[0] or any(k in seen for k in keys[:1]):return
    for k in keys:seen.add(k)
    ex=dict(extra)
    als=[a for a in als if norm(a)!=norm(disp)]
    if als:ex['a']=als
    ans.append([disp,tier,ex] if ex else [disp,tier])
  gem=p['gem']
  if gem:
    gn=gem[0].split('=')[0].strip()
    for t in list(p['tiers']):p['tiers'][t]=[x for x in p['tiers'][t] if norm(x.split('=')[0])!=norm(gn)]
  for t in (10,15,30,60,85):
    for name in p['tiers'].get(t,[]):add(name,t,{'s':'ed'})
  if gem:add(gem[0],100,{'w':gem[1],'s':'ed'})
  if p['wn']:
    for names,defn in wnlist(p['wn'],p['excl']):
      disp=names[0]
      if re.search(r'\d',disp) or not clean(disp):continue
      if any(norm(n) in seen for n in names):
        continue
      tidy=' '.join(w if w[:1].isupper() else w.capitalize() for w in disp.split(' '))
      ex={'e':1,'s':'wn','w':defn[0].upper()+defn[1:120]+('…' if len(defn)>120 else '')}
      al=[n for n in names[1:] if norm(n)!=norm(disp)]
      if al:ex['a']=al
      for n in names:seen.add(norm(n))
      ans.append([tidy,85,ex])
  return ans

# ---------- generated word prompts ----------
LEX=None
def lexicon():
  global LEX
  if LEX is None:
    lem=set()
    for sy in wn.all_synsets():
      for l in sy.lemmas():
        n=l.name()
        if n.isalpha() and n.islower():lem.add(n)
    common=set()
    for i,w in enumerate(iter_wordlist('en','large')):
      if i>120000:break
      if w.isalpha() and zf(w,'en')>=2.6 and w not in lem:
        b=wn.morphy(w)
        if b and b in lem and b!=w:common.add(w)
    LEX={w for w in (lem|common) if len(w)>=3 and clean(w) and not re.fullmatch(r'[ivxlcdm]+',w) and w not in ('christ','jesus','god')}
  return LEX
WORDS=[
 ('word-ending-ness','Name a word ending in -ness',lambda w:w.endswith('ness') and len(w)>=7,2,'Real English words ending in -ness (happiness, wilderness).'),
 ('word-ending-ism','Name a word ending in -ism',lambda w:w.endswith('ism') and len(w)>=6,2,'Real English words ending in -ism.'),
 ('word-starting-kn','Name a word beginning with KN',lambda w:w.startswith('kn'),2,'Real English words that begin with the letters KN.'),
 ('word-containing-tch','Name a word containing TCH',lambda w:'tch' in w,1,'Real English words with the letters T, C, H together.'),
 ('word-ending-ful','Name a word ending in -ful',lambda w:w.endswith('ful') and len(w)>=6,1,'Real English words ending in -ful (cheerful, spoonful).'),
 ('word-starting-z','Name a word beginning with Z',lambda w:w.startswith('z'),2,'Real English words beginning with Z (not names).'),
 ('word-starting-ph','Name a word beginning with PH',lambda w:w.startswith('ph'),2,'Real English words beginning with PH.'),
 ('word-double-o','Name a word with a double O',lambda w:'oo' in w,1,'Real English words containing OO.'),
 ('word-one-vowel-long','Name a word of six or more letters with only one vowel',lambda w:len(w)>=6 and sum(c in 'aeiou' for c in w)==1 and 'y' not in w,3,'At least six letters, exactly one of A, E, I, O, U and no Y (e.g. strength).'),
 ('word-ending-ics','Name a word ending in -ics',lambda w:w.endswith('ics') and len(w)>=6,2,'Real English words ending in -ics (physics, athletics).'),
 ('word-same-first-last','Name a word of five or more letters that starts and ends with the same letter',lambda w:len(w)>=5 and w[0]==w[-1],2,'At least five letters, first letter the same as the last (e.g. stress, tablet).'),
 ('word-alphabetical-letters','Name a word whose letters are in alphabetical order',lambda w:len(w)>=4 and list(w)==sorted(w) and len(set(w))==len(w),3,'At least four letters, each later in the alphabet than the last (e.g. almost, chimp).'),
 ('word-ending-age','Name a word ending in -age',lambda w:w.endswith('age') and len(w)>=6,1,'Real English words ending in -age (village, luggage).'),
 ('word-containing-ant','Name a word with ANT hidden in it',lambda w:'ant' in w and w!='ant' and not w.startswith('ant') ,2,'Words containing the letters ANT, but not at the very start (giant, elephant).'),
 ('word-ending-ible','Name a word ending in -ible',lambda w:w.endswith('ible') and len(w)>=6,2,'Real English words ending in -ible.'),
 ('word-ending-ette','Name a word ending in -ette',lambda w:w.endswith('ette') and len(w)>=6,2,'Real English words ending in -ette (cigarette, baguette).'),
 ('word-starting-squ','Name a word beginning with SQU',lambda w:w.startswith('squ'),2,'Real English words beginning with SQU.'),
 ('word-ending-ward','Name a word ending in -ward or -wards',lambda w:(w.endswith('ward') or w.endswith('wards')) and len(w)>=6,2,'Words ending in -ward or -wards (backwards, steward).'),
]
GEMS={'word-ending-ness':('hirsuteness','Hairiness, in its Sunday best'),
 'word-ending-ism':('spoonerism','Named after Rev. William Spooner, who allegedly toasted "the queer old dean"'),
 'word-starting-z':('zeitgeist','German for "time spirit": the mood of an era'),
 'word-starting-ph':('phantasmagoria','From a Georgian London magic-lantern horror show'),
 'word-double-o':('gobbledygook','Coined by a US congressman in 1944, after the gobbling of turkeys'),
 'word-one-vowel-long':('schmaltz','Yiddish for chicken fat, later meaning gushing sentimentality'),
 'word-ending-ics':('pyrotechnics','The art of fireworks'),
 'word-same-first-last':('sassafras','A tree whose root once flavoured root beer'),
 'word-ending-age':('persiflage','Light, teasing banter'),
 'word-containing-ant':('sycophant','A crawler; from the Greek for "fig-shower"'),
 'word-ending-ette':('marionette','A puppet worked by strings, from the French for "little Mary"'),
 'word-starting-squ':('squeegee','A rubber-bladed window wiper, older than you might think'),
 'word-ending-ward':('leeward','The side sheltered from the wind, said "loo-ard" by sailors'),
 'word-ending-ful':('shovelful','As much as a shovel holds'),
 'word-starting-kn':('knickerbockers','Baggy breeches named after a fictional Dutch New Yorker, Diedrich Knickerbocker'),
 'word-ending-ible':('incorrigible','Beyond correction'),
 'word-containing-tch':('oystercatcher','A black-and-white wader that mostly eats mussels and cockles, not oysters'),
 'word-alphabetical-letters':('chintz','Glazed printed cotton; every letter in alphabetical order')}
def build_word(spec):
  wid,q,pred,diff,policy=spec
  ws=sorted((w for w in lexicon() if pred(w)),key=lambda w:-zf(w,'en'))
  # skip plurals / -s forms of a base also present, and obvious inflections
  base=set(ws);ws=[w for w in ws if not (w.endswith('s') and w[:-1] in base and not w.endswith('ss') and not wid.endswith('ics'))]
  n=len(ws);ans=[]
  # tiers by frequency rank
  t10=max(4,min(8,n//14));t30=max(8,int(n*.15));t60=max(16,int(n*.45))
  gem=None
  cands=[w for w in ws if 1.6<=zf(w,'en')<=2.6 and wn.synsets(w)]
  if cands:gem=max(cands,key=lambda w:(len(w),-zf(w,'en')))
  note=None
  if wid in GEMS and GEMS[wid][0] in ws:gem,note=GEMS[wid]
  for i,w in enumerate(ws):
    t=10 if i<t10 else 30 if i<t10+t30 else 60 if i<t10+t30+t60 else 85
    ss=wn.synsets(w);ex={'e':1,'s':'words'}
    if ss:d=ss[0].definition();ex['w']=d[0].upper()+d[1:120]
    if w==gem:
      t=100
      if note:ex['w']=note
    ans.append([w.capitalize(),t,ex])
  return dict(id=wid,q=q,cat='words',family=wid,diff=diff,packs=['words'],policy=policy),ans

def meta_for(p,ans):
  c=collections.Counter(str(a[1]) for a in ans)
  return {'id':p['id'],'q':p['q'],'cat':p['cat'],'family':p['family'],'diff':p['diff'],'policy':p['policy'],'packs':p['packs'],'n':len(ans),'tiers':{k:c.get(k,0) for k in ['10','15','30','60','85','100']},'verified':TODAY,'refresh':'static','added':'2026-12'}

if __name__=='__main__':
  ix=json.load(open(IDX))
  old={q['id'] for q in ix['questions'] if q.get('added')!='2026-12'}
  oldq={norm(q['q']) for q in ix['questions'] if q.get('added')!='2026-12'}
  ix['questions']=[q for q in ix['questions'] if q.get('added')!='2026-12']
  made=[]
  for path in sorted(glob.glob(os.path.join(HERE,'prompts','*.txt'))):
    for p in parse(path):
      assert p['id'] not in old,('id clash',p['id'])
      assert norm(p['q']) not in oldq,('prompt clash',p['q'])
      ans=build_hand(p);made.append((p,ans))
  for spec in WORDS:
    assert spec[0] not in old,('id clash',spec[0])
    p,ans=build_word(spec);made.append((p,ans))
  for p,ans in made:
    assert sum(1 for a in ans if a[1]==100)==1,('needs one rarebit',p['id'])
    json.dump({'id':p['id'],'q':p['q'],'a':ans},open(os.path.join(BANK,'q',p['id']+'.json'),'w'),ensure_ascii=False,separators=(',',':'))
    ix['questions'].append(meta_for(p,ans))
  ix['packs']=dict(collections.Counter(pk for q in ix['questions'] for pk in q.get('packs',[q['cat']])))
  json.dump(ix,open(IDX,'w'),ensure_ascii=False,separators=(',',':'))
  for p,ans in made:
    c=collections.Counter(a[1] for a in ans)
    print(f"{p['id']:34} {len(ans):5}  10:{c[10]:3} 30:{c[30]:3} 60:{c[60]:4} 85:{c[85]:5}  gem: {[a[0] for a in ans if a[1]==100][0]}")
  print(len(made),'prompts;',len(ix['questions']),'in bank')
