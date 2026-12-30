"""Adds src/quiz/more.txt to quiz/questions.json: the first 395 stay as they are and in their places, the rest is written again each time."""
import json,os,re,sys,collections
H=os.path.dirname(os.path.abspath(__file__));F=os.path.join(H,'../../quiz/questions.json');D=json.load(open(F));Q=D['q'][:395]
n=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower());key=lambda s:frozenset(w for w in n(s).split() if w not in 'the a an of in is what which who was are do does did you how many to for on it with by and that this call called name has have first country'.split())
bad=0;c=None;seen=[(key(q[2]),n(str(q[3])),q[2]) for q in Q]
for i,l in enumerate(open(os.path.join(H,'more.txt'),encoding='utf8'),1):
    l=l.strip()
    if not l or l[0]==';':continue
    if l[0]=='#':c=int(l[1:]);continue
    p=l.split('|')
    if len(p)!=6 or len(set(map(n,p[2:])))<4 and len(set(p[2:]))<4:print('line',i,'is wrong:',l);bad=1;continue
    k,a=key(p[1]),n(p[2]);dup=[t for K,A,t in seen if K==k or A==a and len(K&k)>=max(1,.5*min(len(K),len(k)))]
    if dup:print('repeat, left out:',p[1],'=',dup[0]);continue
    seen.append((k,a,p[1]));Q.append([c,int(p[0])]+p[1:])
if bad:sys.exit(1)
D['q']=Q;json.dump(D,open(F,'w'),ensure_ascii=False,separators=(',',':'));print(len(Q),'questions',sorted(collections.Counter((q[0],q[1]) for q in Q).items()))
