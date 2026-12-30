"""Makes egbasketball/body.js: the players' bodies, heads and hands. Grown from src/prospect/body/make_body.py: an athlete's build (broad shoulders, V back, flat stomach),
three times as many ways for faces to differ, and pictures of the skin at twice the size.
The shape starts from the MakeHuman base mesh and its shape targets, which are CC0 (public domain): see README.md here for where to get them.
Everything else (kit, shoes, hair, skin, faces' colours) is our own, drawn in c2_body.js.
  python3 src/egbasketball/body/make_body.py <folder holding mpfb2's 3dobjs, rigs, targets, textures> [triangles]
Needs numpy, pillow and fast-simplification. Keeps the arms-out pose the mesh came in; each bone gets a matrix that carries it to the game's own pose."""
import sys,os,gzip,json,base64,io
import numpy as np
from PIL import Image,ImageFilter
import fast_simplification as fsm
D=sys.argv[1];TRIS=int(sys.argv[2]) if len(sys.argv)>2 else 9400
HERE=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
J=os.path.join
def jl(p):
    b=open(p,'rb').read();return json.loads(gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b)
# ---------- the mesh
V=[];VT=[];groups={};g=None
for l in open(J(D,'3dobjs/base.obj')):
    a=l.split()
    if not a:continue
    if a[0]=='v':V.append([float(x) for x in a[1:4]])
    elif a[0]=='vt':VT.append([float(x) for x in a[1:3]])
    elif a[0]=='g':g=groups.setdefault(a[1],[])
    elif a[0]=='f':g.append([tuple(int(q or 0)-1 for q in x.split('/')[:2]) for x in a[1:]])
V=np.array(V);VT=np.array(VT);N=len(V)
def T(name):
    d=np.zeros((N,3))
    for l in gzip.open(J(D,'targets',name+'.target.gz'),'rt'):
        a=l.split()
        if len(a)==4 and a[0][0]!='#':d[int(a[0])]=[float(x) for x in a[1:]]
    return d
def body(race,mus,wt):
    """mus 0..1 between average and full muscle, wt -1..1 between light and heavy"""
    out=V+sum(k*T(f'macrodetails/{r}-male-young') for r,k in race.items())
    w='maxweight' if wt>0 else 'minweight';k=abs(wt)
    for m,a in(('averagemuscle',1-mus),('maxmuscle',mus)):
        out=out+a*((1-k)*T(f'macrodetails/universal-male-young-{m}-averageweight')+k*T(f'macrodetails/universal-male-young-{m}-{w}'))
    return out
def X(n,k=1):
    # a shape by name, both sides where there are two; a name the set doesn't have stops the script
    d,b=n.split('/');q=[T(n)] if os.path.exists(J(D,'targets',n+'.target.gz')) else [T(f'{d}/{s}-{b}') for s in'lr'];return k*sum(q)
base=body({'african':.6,'caucasian':.4},1.0,-.1)+X('mouth/mouth-angles-up',.45)+X('eyes/eye-height2-incr',.2)
base=base+X('torso/torso-vshape-incr',.55)+X('torso/torso-muscle-dorsi-incr',.45)+X('torso/torso-muscle-pectoral-incr',.4)+X('stomach/stomach-tone-incr',.9)+X('stomach/stomach-navel-in',.7)+X('torso/measure-waist-circ-decr',.45)+X('torso/measure-shoulder-dist-incr',.35)+X('pelvis/pelvis-tone-incr',.5)+X('arms/upperarm-shoulder-muscle-incr',.6)+X('arms/upperarm-muscle-incr',.3)+X('arms/lowerarm-muscle-incr',.3)+X('legs/lowerleg-muscle-incr',.35)+X('neck/neck-scale-horiz-decr',.25)
def both(n):
    return pair(n+'-incr',n+'-decr')
def pair(a,b):
    """one slider from two opposite shapes"""
    return (X(a)-X(b))/2
face=lambda *n:sum(T(x) for x in n)
MORPH={ # signed: how far to push is decided for each player
 'bulk':body({'african':.6,'caucasian':.4},1,.5)-body({'african':.6,'caucasian':.4},.3,-.55),
 'af':T('macrodetails/african-male-young')-T('macrodetails/caucasian-male-young'),
 'fat':both('head/head-fat'),'long':both('head/head-scale-vert'),'square':T('head/head-square')-T('head/head-oval'),
 'jaw':both('chin/chin-bones'),'chin':both('chin/chin-prominent'),'nw':both('nose/nose-scale-horiz'),'nl':both('nose/nose-scale-vert'),'hump':both('nose/nose-hump'),
 'mw':both('mouth/mouth-scale-horiz'),'lip':both('mouth/mouth-lowerlip-volume')+both('mouth/mouth-upperlip-volume'),'old':both('head/head-age'),
 # the rest of what makes one face not another
 'es':both('eyes/eye-scale'),'ex':pair('eyes/eye-trans-out','eyes/eye-trans-in'),'ea':pair('eyes/eye-corner2-up','eyes/eye-corner2-down'),'eh':both('eyes/eye-height2'),'ef':pair('eyes/eye-eyefold-down','eyes/eye-eyefold-up'),'eb':both('eyes/eye-bag'),'ep':pair('eyes/eye-epicanthus-in','eyes/eye-epicanthus-out'),
 'bf':pair('eyebrows/eyebrows-trans-forward','eyebrows/eyebrows-trans-backward'),'ba':pair('eyebrows/eyebrows-angle-up','eyebrows/eyebrows-angle-down'),'by':pair('eyebrows/eyebrows-trans-up','eyebrows/eyebrows-trans-down'),
 'cb':both('cheek/cheek-bones'),'cv':both('cheek/cheek-volume'),'ci':both('cheek/cheek-inner'),
 'nn':both('nose/nose-nostrils-width'),'np':both('nose/nose-point-width'),'nf':both('nose/nose-flaring'),'nc':pair('nose/nose-curve-convex','nose/nose-curve-concave'),'nd':both('nose/nose-scale-depth'),'nu':pair('nose/nose-point-up','nose/nose-point-down'),'nb':both('nose/nose-width1'),
 'lu':both('mouth/mouth-upperlip-height'),'ll':both('mouth/mouth-lowerlip-height'),'my':pair('mouth/mouth-trans-up','mouth/mouth-trans-down'),'cu':both('mouth/mouth-cupidsbow'),'md':both('mouth/mouth-scale-depth'),'lg':pair('mouth/mouth-laugh-lines-out','mouth/mouth-laugh-lines-in'),
 'cw':both('chin/chin-width'),'ch':both('chin/chin-height'),'jd':both('chin/chin-jaw-drop'),'cl':both('chin/chin-cleft'),
 'er':both('ears/ear-scale'),'ew':both('ears/ear-wing'),'fn':both('forehead/forehead-nubian'),'ft':both('forehead/forehead-temple'),'fh':both('forehead/forehead-scale-vert'),
 'hw':both('head/head-scale-horiz'),'hd':both('head/head-scale-depth'),'tri':pair('head/head-triangular','head/head-invertedtriangular'),'nk':both('neck/neck-scale-horiz')}
jc=lambda n:base[sorted({v for f in groups['joint-'+n] for v,_ in f})].mean(0)
# ---------- bones: 17, in the game's order
NM='pel spi che nec hea uaL faL haL uaR faR haR thL shL ftL thR shR ftR'.split();BI={n:i for i,n in enumerate(NM)}
def gb(b):
    s=b[-1] if b[-2:] in('.L','.R') else '';k=b[:-2] if s else b
    if k in('root','pelvis','spine05'):return 'pel'
    if k in('spine04',):return 'spi'
    if k.startswith(('spine','clavicle','shoulder','breast')):return 'che'
    if k.startswith('neck'):return 'nec'
    if k.startswith('upperarm'):return 'ua'+s
    if k.startswith('lowerarm'):return 'fa'+s
    if k.startswith(('wrist','finger','metacarpal')):return 'ha'+s
    if k.startswith('upperleg'):return 'th'+s
    if k.startswith('lowerleg'):return 'sh'+s
    if k.startswith(('foot','toe')):return 'ft'+s
    return 'hea'
Wt=np.zeros((N,17));FW={}
for b,l in jl(J(D,'rigs/standard/weights.default.json'))['weights'].items():
    for v,k in l:Wt[v,BI[gb(b)]]+=k
    if b.startswith('finger'):FW[b]=l
for s in'lr':
    for v in {v for f in groups[f'helper-{s}-eye'] for v,_ in f}:Wt[v]=0;Wt[v,BI['hea']]=1
Wt/=np.maximum(1e-9,Wt.sum(1,keepdims=True))
# ---------- fingers relaxed: each joint bends a little towards the palm
def rotm(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
CUR=[]
for s in'LR':
    l=s.lower();k2,k5=jc(f'{l}-finger-2-1'),jc(f'{l}-finger-5-1');wr=jc(f'{l}-hand');fd=(k2+k5)/2-wr
    for f in range(2,6):
        jt=[jc(f'{l}-finger-{f}-{i}') for i in(1,2,3,4)];ax=k5-k2;ax=ax if s=='L' else -ax
        R=np.eye(3);prev=None;acc=[]
        for i in range(3):
            Ri=rotm(ax,[.2,.34,.26][i]*(1+.12*(f-2)));acc.append((jt[i],Ri))
        CUR.append((s,f,acc))
def curl(P,D0=None):
    Q=P.copy()
    for s,f,acc in CUR:
        # child first, so parents carry them along
        for i in(2,1,0):
            c,R=acc[i];w=np.zeros(N)
            for k in range(i,3):
                for v,a in FW[f'finger{f}-{k+1}.{s}']:w[v]+=a
            w=np.clip(w,0,1)[:,None];Q=Q*(1-w)+((Q-c)@R.T+c)*w
    return Q
# ---------- each bone's matrix: from the mesh as it came to the game's standing pose (feet, arms straight down)
REST=dict(pel=(0,3.5,0),spi=(0,3.9,0),che=(0,4.45,0),nec=(0,5.45,0),hea=(0,5.72,.02))
for s,x in(('L',1),('R',-1)):REST.update({'ua'+s:(.74*x,5.2,0),'fa'+s:(.74*x,4.08,0),'ha'+s:(.74*x,3.1,0),'th'+s:(.36*x,3.45,0),'sh'+s:(.36*x,1.95,0),'ft'+s:(.36*x,.34,0)})
REST={k:np.array(v,float) for k,v in REST.items()}
unit=lambda v:v/np.linalg.norm(v)
def orth(z,y):return unit(z-y*(z@y))
Y0,Y1=jc('pelvis'),jc('neck');NK=5.565;sy=(NK-3.5)/(Y1[1]-Y0[1]);sh=jc('l-shoulder');S=sy*.985
M={}
def mat(R,t):m=np.eye(4);m[:3,:3]=R;m[:3,3]=t;return m
sx=.74/sh[0]
for b in('pel','spi','che'):R=np.diag([min(sx,S*1.2),sy,S*1.0]);M[b]=mat(R,np.array([0,3.5,0])-R@Y0+np.array([0,0,0]))
hv=[v for v in range(N) if Wt[v,BI['hea']]>.9 and v<13380];top=base[hv,1].max()
hj=jc('head');kh=(6.47-NK)/(top-Y1[1]);R=np.diag([kh*1.0]*3);M['hea']=mat(R,np.array([0,NK,-.03])-R@np.array([0,Y1[1],Y1[2]]));M['nec']=mat(R,np.array([0,NK,-.03])-R@np.array([0,Y1[1],Y1[2]]))
print('scales',round(sx,4),round(sy,4),round(kh,4),'shoulder',sh)
def limb(b,a0,a1,r0,r1,hint,girth):
    d=unit(a1-a0);y=-d;z=orth(hint,y);x=np.cross(y,z);B0=np.stack([x,y,z],0) # rows: world to local
    ax=np.linalg.norm(r1-r0)/np.linalg.norm(a1-a0);R=np.diag([girth,ax,girth])@B0;M[b]=mat(R,r0-R@a0)
F=np.array([0,0,1.])
for s in'LR':
    l=s.lower();a,b,c=jc(f'{l}-shoulder'),jc(f'{l}-elbow'),jc(f'{l}-hand');k,m,n=jc(f'{l}-upper-leg'),jc(f'{l}-knee'),jc(f'{l}-ankle')
    limb('ua'+s,a,b,REST['ua'+s],REST['fa'+s],F,S*1.04);limb('fa'+s,b,c,REST['fa'+s],REST['ha'+s],F,S*1.04)
    kn=(jc(f'{l}-finger-3-1')+jc(f'{l}-finger-4-1'))/2;th=jc(f'{l}-finger-2-1')-jc(f'{l}-finger-5-1');e=REST['ha'+s]+np.array([0,-1,0])*np.linalg.norm(kn-c)*S*1.12
    limb('ha'+s,c,kn,REST['ha'+s],e,th,S*1.12)
    limb('th'+s,k,m,REST['th'+s],REST['sh'+s],F,S*1.0);limb('sh'+s,m,n,REST['sh'+s],REST['ft'+s],F,S*1.0);M['ft'+s]=mat(np.eye(3)*S,REST['ft'+s]-S*n)
B0=curl(base)
# skin under the vest is drawn in a little, so it never shows through the cloth
def cover(R_):
    x_,y_,z_=np.abs(R_[:,0]),R_[:,1],R_[:,2];arm=np.interp(y_,[4.3,4.7,4.82,4.95,5.1,5.42],[1.2,.84,.62,.55,.525,.57]);nk=np.where(z_>0,np.interp(x_,[0,.12,.22,.3],[5.06,5.1,5.2,5.5]),np.interp(x_,[0,.15,.25,.3],[5.33,5.36,5.42,5.5]))
    c=np.minimum(arm-x_,np.where(x_<.3,nk-y_,np.maximum(nk-y_,(x_-.3)*1.0)));return np.clip((c-.03)/.1,0,1)*(Wt[:,[3,4,6,9,7,10]].sum(1)<.6)*(y_>3.3)
def normals0(P):
    F_=np.array([[f[0][0],f[k][0],f[k+1][0]] for f in groups['body'] for k in range(1,len(f)-1)]);n=np.zeros_like(P);a=np.cross(P[F_[:,1]]-P[F_[:,0]],P[F_[:,2]]-P[F_[:,0]])
    for k in range(3):np.add.at(n,F_[:,k],a)
    return n/np.maximum(1e-12,np.linalg.norm(n,axis=1,keepdims=True))
def pose(P):
    h=np.c_[P,np.ones(len(P))];return h
def skin(P,W):
    h=np.c_[P,np.ones(len(P))];q=np.einsum('bij,vj->vbi',MB,h)[:,:,:3];return (q*W[:,:,None]).sum(1)
MB=np.stack([M[n] for n in NM]);R0=skin(B0,Wt);_n=normals0(R0);cv=cover(R0)*(Wt[:,[11,14]].sum(1)<.5);RV=R0.copy();B0=B0-(_n@np.eye(3))*0;R0=skin(B0,Wt) # everything in the game's standing pose
# the push is worked out in the pose the mesh came in
_nb=normals0(B0);B1_=B0-_nb*(cv*.055/S)[:,None]
# ---------- which faces to keep: not what the shirt, shorts and shoes hide
fc=[f for f in groups['body']]+[f for s in'lr' for f in groups[f'helper-{s}-eye']]
nb=len(groups['body'])
tri=[];tuv=[];iseye=[]
for i,f in enumerate(fc):
    v=[x[0] for x in f];t=[x[1] for x in f]
    for k in range(1,len(f)-1):tri.append([v[0],v[k],v[k+1]]);tuv.append([t[0],t[k],t[k+1]]);iseye.append(i>=nb)
tri=np.array(tri);tuv=np.array(tuv);iseye=np.array(iseye)
dom=Wt.argmax(1);c=R0[tri].mean(1);dm=dom[tri[:,0]]
tors=np.isin(dm,[0,1,2]);leg=np.isin(dm,[11,14]);foot=np.isin(dm,[13,16]);sh_=np.isin(dm,[12,15])
keep=~((tors&(c[:,1]<4.62))|(leg&(c[:,1]>2.72))|(foot&(c[:,1]<.36))|(sh_&(c[:,1]<.3)))
# the inside of the mouth is never seen
im=np.asarray(Image.open(J(D,'textures/mpfb_inside-mouth.jpg')).convert('L')).astype(float)/255
def samp(im,uv):
    h,w=im.shape;x=np.clip((uv[...,0]%1)*w,0,w-1).astype(int);y=np.clip((1-uv[...,1]%1)*h,0,h-1).astype(int);return im[y,x]
print('inside mouth',im.min(),im.max());mo=samp(im,VT[tuv].mean(1));keep&=~((mo>.5)&(dm==4)&~iseye) if im.mean()<.5 else ~((mo<.5)&(dm==4)&~iseye)
# only what joins on to the outside of the head: teeth, tongue and so on are separate pieces and not in 'body'
print('triangles kept',keep.sum(),'of',len(tri))
# ---------- smooth normals and a shading map from the full mesh, before it is thinned
def normals(P,F_):
    n=np.zeros_like(P);a=np.cross(P[F_[:,1]]-P[F_[:,0]],P[F_[:,2]]-P[F_[:,0]])
    for k in range(3):np.add.at(n,F_[:,k],a)
    return n/np.maximum(1e-12,np.linalg.norm(n,axis=1,keepdims=True))
bt=tri[~iseye];nR=normals(R0,bt);nB=normals(B0,tri)
# how hollow each spot is, at two sizes: gives the lines between muscles and the folds of the face
nbr=[set() for _ in range(N)]
for a,b_,c_ in bt:nbr[a]|={b_,c_};nbr[b_]|={a,c_};nbr[c_]|={a,b_}
idx=np.concatenate([[i]*len(n) for i,n in enumerate(nbr)]).astype(int);nj=np.concatenate([list(n) for n in nbr if n]).astype(int);deg=np.maximum(1,np.bincount(idx,minlength=N))[:,None]
def lap(P,it):
    Q=P.copy()
    for _ in range(it):
        A=np.zeros_like(Q);np.add.at(A,idx,Q[nj]);A/=deg;A[deg[:,0]<=1]=Q[deg[:,0]<=1];Q=A
    return Q
hol=lambda it:((lap(R0,it)-R0)*nR).sum(1)
c1,c2,c3=hol(3),hol(26),hol(70)
limbs=(Wt[:,4]<.5)[:,None][:,0];sh1=np.clip(1-np.clip(c1,-.006,.02)*np.where(limbs,30,24)-np.clip(c2,-.03,.05)*np.where(Wt[:,3]>.4,2.5,np.where(limbs,10,5))-np.clip(c3,-.05,.05)*np.where(limbs&(Wt[:,3]<.4),6,0),np.where(Wt[:,3]>.4,.62,.4),1.22)
# ---------- thin it out, keeping track of where every point went
used=np.unique(tri[keep]);mp=-np.ones(N,int);mp[used]=np.arange(len(used));t0=mp[tri[keep]];eyeT=iseye[keep]
P0=R0[used].astype(np.float32)
# detail matters most in the face and hands: blow those up a little while choosing what to drop
hd=Wt[used][:,4];hn=Wt[used][:,[7,10]].sum(1);Pw=P0.copy();cen=np.array([0,6.1,0]);Pw=Pw+(Pw-cen)*(hd[:,None]*.9)
nE=eyeT.sum();bodyT=t0[~eyeT]
_,_,col=fsm.simplify(Pw,bodyT.astype(np.int32),target_count=TRIS,return_collapses=True,agg=3)
pts,tr2,im_=fsm.replay_simplification(Pw,bodyT.astype(np.int32),col)
# each new point takes over from the old point nearest to it
order=np.argsort(im_);old=np.zeros(len(pts),int);best=np.full(len(pts),1e9);dd=((Pw-pts[np.clip(im_,0,len(pts)-1)])**2).sum(1)
for i,(k,d_) in enumerate(zip(im_,dd)):
    if 0<=k<len(pts) and d_<best[k]:best[k]=d_;old[k]=i
F2=[used[old[t]] for t in tr2];F2=[t for t in F2 if len({*t})==3]
allF=np.array(list(F2)+[used[t] for t in t0[eyeT]]);
# ---------- places on the skin picture: head, upper chest, arms, legs. (x0,y0,w,h), y down
RG=dict(head=(0,0,1,.5),tors=(0,.5,.36,.25),eye=(.0,.76,.12,.12),armL=(.37,.5,.155,.5),armR=(.53,.5,.155,.5),legL=(.69,.5,.15,.5),legR=(.845,.5,.15,.5))
eyeset=set(np.unique(tri[iseye]));HY=(5.36,6.56);HC=np.array([0,6.1,.02])
reg=np.array(['head']*N,dtype=object);reg[np.isin(dom,[0,1,2])]='tors'
for s,a in(('L',(5,6,7,11,12,13)),('R',(8,9,10,14,15,16))):reg[np.isin(dom,a[:3])]='arm'+s;reg[np.isin(dom,a[3:])]='leg'+s
for v in eyeset:reg[v]='eye'
eyec={s:R0[sorted({v for f in groups[f'helper-{s}-eye'] for v,_ in f})].mean(0) for s in'lr'};eyer=np.abs(R0[sorted(eyeset),1]-R0[sorted(eyeset),1].mean()).max()
FR=.62 # the front of the head gets more of the picture
def ang(v,r):
    x,y,z=R0[v]
    if r in('head',):a=np.arctan2(x-HC[0],z-HC[2])
    elif r=='tors':a=np.arctan2(x,z)
    else:
        s=1 if r[-1]=='L' else -1;cx=(.74 if r[:3]=='arm' else .36)*s;a=np.arctan2((x-cx)*s,z)
    return a/np.pi # -1..1, seam at the back
def uvof(v,r,a):
    x,y,z=R0[v];X,Y_,W_,H_=RG[r]
    if r=='eye':
        e=eyec['l' if x>0 else 'r'];return X+W_*(.5+(x-e[0])/eyer*.48),Y_+H_*(.5-(y-e[1])/eyer*.48)
    if r=='head':t=(HY[1]-y)/(HY[1]-HY[0]);p=np.sign(a)*abs(a)**FR if abs(a)<=1 else np.sign(a)*(1+(abs(a)-1)*FR);return X+W_*(.5+p*.47),Y_+H_*np.clip(t,0,1)
    if r=='tors':t=(5.75-y)/1.3
    elif r[:3]=='arm':t=(5.5-y)/3.1
    else:t=(3.0-y)/2.8
    return X+W_*(.5+a*.46),Y_+H_*np.clip(t,.005,.995)
def build(F_):
    """split points along the seams and between parts, returns point list (old index, region, angle shift) and triangles"""
    key={};pl=[];out=[]
    for t in F_:
        rs=[reg[v] for v in t];r=max(set(rs),key=rs.count);a=[ang(v,r) if r!='eye' else 0 for v in t]
        if r!='eye' and max(a)-min(a)>1:
            m=np.sign(sum(a)) or 1;a=[q+2*m if q*m<0 else q for q in a]
        o=[]
        for v,q in zip(t,a):
            k=(int(v),r,round(float(q),4));
            if k not in key:key[k]=len(pl);pl.append(k)
            o.append(key[k])
        out.append(o)
    return pl,np.array(out)
pl,tris=build(allF);ov=np.array([k[0] for k in pl]);uv=np.array([uvof(*k) for k in pl])
print('points',len(pl),'triangles',len(tris))
# ---------- the skin pictures, painted from the full mesh. A: shade, lips, hairline. B: beard, brows, eyelids
SZ=1024;H2=SZ//2;tk=tri[keep]
pl2,tr3=build(tk);uvF=np.array([uvof(*k) for k in pl2])*SZ;ovF=np.array([k[0] for k in pl2]);mt=tuv[keep]
earM0=np.asarray(Image.open(J(D,'textures/mpfb_ears.jpg')).convert('L')).astype(float)/255;earM0=earM0 if earM0.mean()<.5 else 1-earM0
fine=np.clip(hol(2)*np.where(Wt[:,4]>.5,26,9),-.45,.45)
lipM=np.asarray(Image.open(J(D,'textures/mpfb_lips.jpg')).convert('L')).astype(float)/255;lidM=np.asarray(Image.open(J(D,'textures/mpfb_eyelids.jpg')).convert('L')).astype(float)/255
print('lips',lipM.mean(),'lids',lidM.mean());lipM=lipM if lipM.mean()<.5 else 1-lipM;lidM=lidM if lidM.mean()<.5 else 1-lidM
buf={k:np.full((SZ,SZ),d,float) for k,d in dict(sh=1,fine=0,ear=0,lip=0,lid=0,x=0,y=0,z=0,hit=0).items()}
for (a,b_,c_),mu,e in zip(tr3,mt,iseye[keep]):
    P=uvF[[a,b_,c_]];x0,y0=np.floor(P.min(0)).astype(int)-1;x1,y1=np.ceil(P.max(0)).astype(int)+1
    x0,y0=max(0,x0),max(0,y0);x1,y1=min(SZ-1,x1),min(SZ-1,y1)
    if x1<x0 or y1<y0:continue
    X,Y_=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(P[1,1]-P[2,1])*(P[0,0]-P[2,0])+(P[2,0]-P[1,0])*(P[0,1]-P[2,1])
    if abs(d)<1e-9:continue
    u=((P[1,1]-P[2,1])*(X-P[2,0])+(P[2,0]-P[1,0])*(Y_-P[2,1]))/d;v=((P[2,1]-P[0,1])*(X-P[2,0])+(P[0,0]-P[2,0])*(Y_-P[2,1]))/d;w=1-u-v
    m=(u>-.08)&(v>-.08)&(w>-.08)
    if not m.any():continue
    o=ovF[[a,b_,c_]];q=np.stack([u,v,w],-1)[m];yy,xx=Y_[m].astype(int),X[m].astype(int);p3=q@R0[o];M2=q@VT[mu]
    old_=buf['hit'][yy,xx]>0
    # where the head folds over itself (ears, inside of the lips) the outermost wins
    rad=np.hypot(p3[:,0],p3[:,2]-.02);ok=~old_|(rad>=np.hypot(buf['x'][yy,xx],buf['z'][yy,xx]-.02));yy,xx,p3,M2,q=yy[ok],xx[ok],p3[ok],M2[ok],q[ok]
    buf['hit'][yy,xx]=1;buf['sh'][yy,xx]=1 if e else q@sh1[o];buf['x'][yy,xx],buf['y'][yy,xx],buf['z'][yy,xx]=p3.T
    buf['lip'][yy,xx]=0 if e else samp(lipM,M2);buf['lid'][yy,xx]=0 if e else samp(lidM,M2);buf['fine'][yy,xx]=0 if e else q@fine[o];buf['ear'][yy,xx]=0 if e else samp(earM0,M2)
# landmarks of the head in the standing pose
eL=eyec['l'];ey=eL[1];mth=skin(jc('mouth')[None],np.eye(17)[[4]])[0];lipv=buf['lip'][:H2]>.5;ly=buf['y'][:H2][lipv];lyT,lyB=np.percentile(ly,96),np.percentile(ly,4);lx=np.abs(buf['x'][:H2][lipv]).max()
hv=np.array(hv);chin=R0[hv][(np.abs(R0[hv,0])<.05)&(R0[hv,2]>.15),1].min();print('eye',eL,'lips',lyB,lyT,lx,'chin',chin,'top',R0[hv,1].max(),'back',R0[hv,2].min(),'front',R0[hv,2].max(),'wide',R0[hv,0].max())
x,y,z=np.abs(buf['x']),buf['y'],buf['z'];ss=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
# hairline: 0 on it, positive inside the hair (in feet). Front line, temples, in front of the ear, nape
az=np.arctan2(x,z-.02);top_=6.5
front=ey+.235+.0*x # the height it starts at over the brow
line=np.interp(az,[0,.35,.62,.82,1.0,1.25,1.42,1.62,1.75,2.0,2.4,3.14],[front.mean(),front.mean()+.0,front.mean()-.005,front.mean()-.03,front.mean()-.1,front.mean()-.14,ey-.05,ey-.09,ey+.08,ey-.08,ey-.2,ey-.24])
hair=y-line
# beard: under the cheekbones, round the jaw, over the lip; none on the lips or the neck
chk=np.interp(az,[0,.3,.6,.9,1.15,1.35],[lyB-.005,lyB+.0,lyT+.03,lyT+.1,ey-.13,ey-.06]);neck=np.interp(az,[0,.5,1.0,1.4],[chin-.05,chin-.035,chin+.03,chin+.12])
bd=np.minimum(np.minimum(chk-y,(y-neck)),(1.44-az)*.3);mo_=np.minimum(np.minimum(y-(lyT-.004),(lyT+.056-.2*x)-y),lx*1.12-x);sideb=np.minimum(np.minimum((lx*1.3-x),(lyT+.03)-y),np.minimum(y-lyB+.03,x-lx*1.06))
fz=np.where(z>.12,0,-9);mo_=mo_+fz;sideb=sideb+fz;beard=np.maximum(bd,np.maximum(mo_,sideb));gz=np.minimum(np.minimum(lx*.86-x*(1+np.clip((lyB-.03-y)*4,-.2,.5)),(lyB-.026)-y),y-neck-.012)+fz;goat=np.maximum(np.maximum(mo_,sideb),gz)
# brows: a bar over each eye, thicker towards the nose
ex=(x-eL[0])/.095;by=ey+.083+.017*np.clip(ex+.9,0,1.25)-.03*np.maximum(0,ex-.35);brow=np.where((z>.1)&(np.abs(ex)<1.3),np.minimum(1-np.abs(y-by)/(.0225-.0095*np.clip(ex+.2,0,1.3)),(1.0-np.abs(ex+.02))*4),-1.2)
hm=np.zeros((SZ,SZ),bool);hm[:H2]=True;enc=lambda f,k:np.where(hm,np.clip(128+f*k,0,255),0)
def grow(im_,hit):
    # paint a few dots past the edges so nothing shows at the joins
    a=im_.copy();h=hit.copy()
    for _ in range(12):
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            s_=np.roll(np.roll(h,dx,1),dy,0);m=(h==0)&(s_>0);a[m]=np.roll(np.roll(a,dx,1),dy,0)[m];h=np.where(m,1,h)
    return a
hit=buf['hit'];sm=lambda a,r:np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)
A=np.stack([sm(grow(np.clip(buf['sh']*200,0,255),hit),1.3),grow(sm(np.clip(buf['lip'],0,1)*255,1.1),hit),grow(enc(hair,300),hit)],-1)
Bm=np.stack([grow(enc(beard,900),hit),grow(np.where(hm,np.clip(128+brow*100,0,255),0),hit),grow(enc(goat,900),hit)],-1)
# C: eyelids, the finest folds, ears
Cm=np.stack([grow(sm(np.clip(buf['lid'],0,1)*255,1.2),hit),sm(grow(np.clip(128-buf['fine']*255,0,255),hit),1.0),grow(sm(np.clip(buf['ear'],0,1)*255,1.5),hit)],-1)
def png(a):
    b=io.BytesIO();Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(b,'WEBP',quality=88,method=6);return base64.b64encode(b.getvalue()).decode()
Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save('/tmp/skinA.png');Image.fromarray(np.clip(Bm,0,255).astype(np.uint8)).save('/tmp/skinB.png')
# ---------- the vest: the trunk itself, smoothed, let out and cut at the arms and neck
def vest():
    ck=np.isin(dm,[0,1,2,3,5,8])&~iseye;t=tri[ck];x_,y_,z_=R0[:,0],R0[:,1],R0[:,2]
    P=lap(R0,2);sk_=np.interp(y_,[4.4,4.85],[.75,.12])[:,None];P=lap(P,9)*sk_+P*(1-sk_);P=np.where(y_[:,None]>4.6,P*(1-sk_*0)+0,P);P[:,0]=np.where(y_>4.75,R0[:,0]*.99,P[:,0]);n=normals(P,bt)
    ease=np.interp(y_,[3.3,3.6,3.95,4.4,4.8,5.2,5.6],[.07,.07,.08,.07,.06,.055,.052]);Q=P+n*ease[:,None]
    # cloth hangs: under the chest it never goes in as far as the waist does
    for sgn,ax in((1,2),(-1,2)):
        m=(sgn*Q[:,2]>0)&(y_<4.75);Q[m,2]=np.where(sgn*Q[m,2]<sgn*0,Q[m,2],Q[m,2]*np.interp(y_[m],[3.5,4.1,4.75],[1.0,1.0,1.0]))
    f=(Q[:,2]>0)&(y_<4.7)&(y_>3.2);Q[f,2]*=np.interp(y_[f],[3.3,3.7,4.1,4.45,4.7],[.93,.86,.86,.94,1.0])
    # the hole for the arm and the neck, drawn exactly on the cloth itself: here only what is well outside goes
    ax_=np.interp(y_,[4.6,4.72,4.9,5.1,5.3,5.6],[1.05,1.0,.86,.76,.74,.76]);w=Wt[:,5]+Wt[:,8]+Wt[:,6]+Wt[:,9]
    ok=(np.abs(x_)<ax_)&(y_>3.38)&(w<np.where(y_<4.78,.3,1.01))&(Wt[:,3]+Wt[:,4]<.75);t=t[ok[t].all(1)]
    u=np.unique(t);mm=-np.ones(N,int);mm[u]=np.arange(len(u));q=Q[u].astype(np.float32);f=mm[t].astype(np.int32)
    _,_,cl=fsm.simplify(q,f,target_count=1500,return_collapses=True,agg=2);pp,ff,im2=fsm.replay_simplification(q,f,cl)
    o=np.zeros(len(pp),int);bs=np.full(len(pp),1e9);d=((q-pp[np.clip(im2,0,len(pp)-1)])**2).sum(1)
    for i,(k,e) in enumerate(zip(im2,d)):
        if 0<=k<len(pp) and e<bs[k]:bs[k]=e;o[k]=u[i]
    ff=np.array([a for a in ff if len({*o[a]})==3]);nn=normals(Q,t);return Q,nn,o,ff
VQ,Vn,Vo,Vf=vest();print('vest',len(Vo),len(Vf),'half width',np.abs(VQ[Vo,0]).max())
vb=np.einsum('bij,vj->vbi',MB[:,:3,:3],MORPH['bulk'][Vo]);vb=(vb*Wt[Vo][:,:,None]).sum(1)
def w4f(o):
    a=np.argsort(-Wt[o],1)[:,:4];b=np.take_along_axis(Wt[o],a,1);b/=b.sum(1,keepdims=True);c=np.round(b*255);c[:,0]+=255-c.sum(1);return a.astype(np.uint8),c.astype(np.uint8)
va,vc=w4f(Vo);f4=lambda a:b64(np.round(a*5000).astype('<i2'))
b64=lambda a:base64.b64encode(a.tobytes()).decode()
VEST=dict(n=len(Vo),p=f4(VQ[Vo]),nr=b64(np.round(Vn[Vo]*127).astype(np.int8)),b=f4(vb),si=b64(va),sw=b64(vc),ix=b64(Vf.astype('<u2')))
# how far inside the hairline each point of the head is, for hair that stands up off it
px=np.clip(uv*SZ,0,SZ-1).astype(int);hfv=np.where(reg[ov]=='head',grow(hair,hit)[px[:,1],px[:,0]],-1);hfv[[v in eyeset for v in ov]]=-1
# ---------- pack: 16-bit points, 8-bit normals and shape changes
B0=B1_;C0,C1=B0[ov].min(0),B0[ov].max(0);sc=(C1-C0).max()/65000;q16=np.round((B0[ov]-C0)/sc).astype('<u2');nn=nB[ov]
b64=lambda a:base64.b64encode(a.tobytes()).decode()
W4=np.argsort(-Wt[ov],1)[:,:4];w4=np.take_along_axis(Wt[ov],W4,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255);w8[:,0]+=255-w8.sum(1)
mor={}
for k,d in MORPH.items():
    d=d[ov];m=np.abs(d).max(1)>1e-4
    if k not in('bulk',):m&=(Wt[ov][:,[3,4]].sum(1)>.02);d=d*np.clip(Wt[ov][:,[4]].sum(1,keepdims=True)*1.0+Wt[ov][:,[3]]*.6,0,1)
    i=np.nonzero(m)[0];s=np.abs(d).max()/127;mor[k]=[round(float(s),7),b64(i.astype('<u2')),b64(np.round(d[i]/s).astype(np.int8))]
# where the skin of the skull is, for hair that stands up off it: points on the scalp in the game's pose with the way out
sv=[i for i,v in enumerate(ov) if reg[v]=='head' and v not in eyeset]
inv=[np.round((np.array(mat(np.eye(3),-REST[n]))@M[n]).T.flatten(),6).tolist() for n in NM] # column order, for three.js
out=dict(n=len(ov),c0=[round(float(x),5) for x in C0],s=float(sc),p=b64(q16),nr=b64(np.round(nn*127).astype(np.int8)),uv=b64(np.round(np.clip(uv,0,1)*65535).astype('<u2')),si=b64(W4.astype(np.uint8)),sw=b64(w8.astype(np.uint8)),ix=b64(tris.astype('<u2')),m=mor,inv=inv,vest=VEST,hf=b64(np.round(np.clip(hfv,-.5,.5)*250).astype(np.int8)),
 head=[round(float(v),4) for v in(ey,eL[0],eL[2],lyB,lyT,chin,R0[hv,1].max())],A=png(A),B=png(Bm),C=png(Cm))
s='/* the players\' bodies: made by src/egbasketball/body/make_body.py. Shape from the CC0 (public domain) MakeHuman mesh. */\nwindow.PBODY='+json.dumps(out,separators=(',',':'))+';\n'
os.makedirs(J(REPO,'egbasketball'),exist_ok=True);open(J(REPO,'egbasketball','body.js'),'w').write(s);print('body.js',len(s)//1024,'KB')
