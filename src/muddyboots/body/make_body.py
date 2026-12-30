"""Makes muddyboots/body.js: a footballer in full kit (and the same head for the portraits).
The shape starts from the MakeHuman base mesh and its shape targets, which are CC0 (public domain): src/prospect/body/README.md says where to get them.
The first half of src/egbasketball/body/make_body.py puts that mesh on our 17 bones; this cuts it up and dresses it: shirt, shorts, socks and boots are our own shapes.
  python3 src/muddyboots/body/make_body.py <mpfb2 folder>      needs numpy, pillow, scipy, fast-simplification; and egbasketball/body.js for the pictures of where lips, brows and hairline are"""
import sys,os,json,re
from scipy.spatial import ConvexHull
_h=os.path.dirname(os.path.abspath(__file__));_e=os.path.join(os.path.dirname(os.path.dirname(_h)),'egbasketball','body','make_body.py')
exec(compile(open(_e).read().split('# ---------- which faces to keep')[0],_e,'exec'))
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def fbody():
    return sum(k*T(f'macrodetails/{r}-female-young') for r,k in {'african':.3,'caucasian':.7}.items())+.6*T('macrodetails/universal-female-young-averagemuscle-averageweight')+.4*T('macrodetails/universal-female-young-averagemuscle-minweight')
FEM=V+fbody()-(V+sum(k*T(f'macrodetails/{r}-male-young') for r,k in {'african':.3,'caucasian':.7}.items())+T('macrodetails/universal-male-young-averagemuscle-averageweight'))
KEEP='lg eh bulk af fat long square jaw chin nw nl hump mw lip old es ea ba bf cb cv nn nu cw ch er ew'.split()
MO={k:MORPH[k] for k in KEEP};MO['mu']=X('mouth/mouth-angles-up')
# a footballer is leaner than a basketball player
B0=B0-MORPH['bulk']*.55;R0=skin(B0,Wt)
hmask=np.clip(Wt[:,4]+Wt[:,3]*.6,0,1)
# the woman's face is shrunk and moved a little by its targets: keep only what changes the shape, held at the eyes
eyV=sorted({v for s in'lr' for f in groups[f'helper-{s}-eye'] for v,_ in f});FEM=(FEM-FEM[eyV].mean(0))*hmask[:,None];MO['fem']=FEM
fc=[f for f in groups['body']]+[f for s in'lr' for f in groups[f'helper-{s}-eye']];nb=len(groups['body']);tri=[];tuv=[];eye=[]
for i,f in enumerate(fc):
    for k in range(1,len(f)-1):tri.append([f[0][0],f[k][0],f[k+1][0]]);tuv.append([f[0][1],f[k][1],f[k+1][1]]);eye.append(i>=nb)
tri=np.array(tri);tuv=np.array(tuv);eye=np.array(eye);dom=Wt.argmax(1);bt=tri[~eye];btuv=tuv[~eye]
def normals(P,F_):
    n=np.zeros_like(P);a=np.cross(P[F_[:,1]]-P[F_[:,0]],P[F_[:,2]]-P[F_[:,0]])
    for k in range(3):np.add.at(n,F_[:,k],a)
    return n/np.maximum(1e-12,np.linalg.norm(n,axis=1,keepdims=True))
nbr=[set() for _ in range(N)]
for a,b_,c_ in bt:nbr[a]|={b_,c_};nbr[b_]|={a,c_};nbr[c_]|={a,b_}
idx=np.concatenate([[i]*len(n) for i,n in enumerate(nbr)]).astype(int);nj=np.concatenate([list(n) for n in nbr if n]).astype(int);deg=np.maximum(1,np.bincount(idx,minlength=N))[:,None]
def lap(P,it,w=1):
    Q=P.copy()
    for _ in range(it):
        A=np.zeros_like(Q);np.add.at(A,idx,Q[nj]);A/=deg;A[deg[:,0]<=1]=Q[deg[:,0]<=1];Q=Q+(A-Q)*w
    return Q
def samp(im,uv):
    h,w=im.shape;return im[np.clip((1-uv[...,1]%1)*h,0,h-1).astype(int),np.clip((uv[...,0]%1)*w,0,w-1).astype(int)]
im=np.asarray(Image.open(J(D,'textures/mpfb_inside-mouth.jpg')).convert('L')).astype(float)/255;mo=samp(im,VT[btuv].mean(1));mouth=(mo>.5) if im.mean()<.5 else (mo<.5)
x_,y_,z_=R0.T;c=R0[bt];cy=c[:,:,1].mean(1);dm=np.array([np.bincount(t,minlength=17).argmax() for t in dom[bt]])
arm=np.isin(dm,[5,6,7,8,9,10]);ua=np.isin(dm,[5,8]);head=np.isin(dm,[3,4]);leg=np.isin(dm,[11,12,14,15]);foot=np.isin(dm,[13,16]);trunk=np.isin(dm,[0,1,2])
nB=normals(B0,bt)
SL=4.34 # where the sleeve ends
OUT=[] # (part, positions in the mesh's own pose, normals, old index, triangles)
def piece(part,ok,P,target,agg=3,blow=None):
    t=bt[ok];u=np.unique(t);mm=-np.ones(N,int);mm[u]=np.arange(len(u));f=mm[t].astype(np.int32);n=normals(P,t);q=P[u].astype(np.float32);qw=q if blow is None else (q+(q-blow[0])*blow[1][u][:,None]).astype(np.float32)
    if target and len(t)>target:
        _,_,cl=fsm.simplify(qw,f,target_count=target,return_collapses=True,agg=agg);pp,ff,im2=fsm.replay_simplification(qw,f,cl)
        o=np.zeros(len(pp),int);bs=np.full(len(pp),1e9);d=((qw-pp[np.clip(im2,0,len(pp)-1)])**2).sum(1)
        for i,(k,e) in enumerate(zip(im2,d)):
            if 0<=k<len(pp) and e<bs[k]:bs[k]=e;o[k]=u[i]
        ff=np.array([a for a in ff if len({*o[a]})==3])
    else:o=u;ff=f
    OUT.append((part,P[o],n[o],o,ff));print(part,len(o),len(ff))
hd0=B0[[v for v in range(N) if Wt[v,4]>.9 and v<13380]].mean(0)
face=np.where(z_>.1,1.0,.35)*(Wt[:,4]>.5)
sh=dict(ear=0)
piece('head',head&~mouth&(cy>5.02)|(trunk&(cy>5.18)&(np.abs(c[:,:,0].mean(1))<.42)),B0,3000,6,(hd0,face))
piece('arm',arm&(cy<SL+.16)&~np.isin(dm,[7,10]),lap(B0,2),260,6)
piece('hand',np.isin(dm,[7,10]),B0,700,7)
piece('knee',leg&(cy<2.72)&(cy>1.28),lap(B0,3),240,6)
# the shirt: trunk and upper arms, smoothed, let out, hanging straight from the chest
k=np.interp(y_,[4.2,4.7,5.3],[14,10,4]);P=lap(B0,4);Pm=lap(B0,16);w=np.clip(np.where(np.isin(dom,[5,6,8,9]),.35,np.interp(y_,[4.7,5.35],[1,.25])),0,1)[:,None];P=P*(1-w)+Pm*w;n=normals(P,bt)
isarm=(Wt[:,[5,6,8,9]].sum(1));ease=np.interp(y_,[3.3,3.7,4.2,4.7,5.2,5.5],[.15,.13,.10,.075,.05,.03])*(1-isarm)+isarm*np.interp(y_,[4.2,4.5,5.0,5.3],[.15,.125,.07,.045]);P=P+n*(ease/S)[:,None]
for sgn in(1,-1): # the cloth falls from the chest and the shoulder blades, it does not follow the waist in
    pass
SHIRT=P
rn=np.hypot(x_,(z_+.03)/.95);okv=((rn>np.interp(np.cos(np.arctan2(x_,z_+.03)),[-1,-.3,.3,1],[.19,.225,.25,.29]))|((y_<np.interp(z_,[-.1,.1],[5.3,4.8]))))&(y_<5.62)
ok=((trunk&(cy>3.36))|(ua&(cy>SL))|(head&(cy>4.9)))&okv[bt].all(1)
# only the one big piece: not the odd bit left at the throat
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
t=bt[ok];g_=coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(N,N));_,lb=connected_components(g_,False);big=np.bincount(lb[t[:,0]]).argmax();ok&=lb[bt[:,0]]==big
piece('shirt',ok,P,1100)
# a band round the neck, which also hides the cut
ns=26;cp=[];cf=[];PR=skin(P,Wt);sv=np.unique(bt[ok]);sa=np.arctan2(PR[sv,0],PR[sv,2]+.03);srr=np.hypot(PR[sv,0],PR[sv,2]+.03);sy=PR[sv,1]
for i in range(ns):
    a=i/ns*2*np.pi;fr=np.cos(a);near=np.abs(np.arctan2(np.sin(sa-a),np.cos(sa-a)))<.22;o_=np.argsort(srr[near])[:4];rr=srr[near][o_].mean();y0=sy[near][o_].mean()+.012
    for b in range(6):
        q=b/6*2*np.pi;cp.append([rr,y0,a,q])
for i in range(ns):
    for b in range(6):
        A=i*6+b;B=i*6+(b+1)%6;C_=((i+1)%ns)*6+b;D_=((i+1)%ns)*6+(b+1)%6;cf+=[[A,C_,B],[B,C_,D_]]
cp=np.array(cp);rr=cp[::6,0];y0=cp[::6,1]
for _ in range(3):rr=(np.roll(rr,1)+rr*2+np.roll(rr,-1))/4;y0=(np.roll(y0,1)+y0*2+np.roll(y0,-1))/4
rr=np.repeat(rr,6);y0=np.repeat(y0,6);a,q=cp[:,2],cp[:,3];cp=np.stack([np.sin(a)*(rr+.024*np.cos(q)),y0+.045*np.sin(q),np.cos(a)*(rr+.024*np.cos(q))-.03],1);cf=np.array(cf);n=normals(cp,cf)
if (n*(cp-np.repeat(cp.reshape(ns,6,3).mean(1),6,0))).sum()<0:cf=cf[:,::-1];n=-n
Mc=np.linalg.inv(M['che']);nm=n@Mc[:3,:3]*S;OUT.append(('collar',(np.c_[cp,np.ones(len(cp))]@Mc.T)[:,:3],nm/np.linalg.norm(nm,axis=1,keepdims=True),np.full(len(cp),-2),cf))
# shorts: loose, longer than they were
P=lap(B0,16)*.7+lap(B0,4)*.3;n=normals(P,bt);ease=np.interp(y_,[2.2,2.6,3.0,3.4,3.8],[.2,.17,.12,.08,.06]);P=P+n*(ease/S)[:,None]
piece('shorts',(trunk|leg)&(cy<3.72)&(cy>2.42),P,620)
P=lap(B0,4);n=normals(P,bt);P=P+n*(np.interp(y_,[.3,1.4,1.55],[.035,.045,.06])/S)[:,None];piece('sock',(np.isin(dm,[12,15])&(cy<1.5))|(foot&(cy>.42)),P,320)
# boots: a clean shape wrapped round each foot
Mi={s:np.linalg.inv(M['ft'+s]) for s in'LR'}
for s,b in(('L',13),('R',16)):
    v=[i for i in range(13380) if dom[i]==b and y_[i]<.5];q=R0[v].copy();sg=1 if s=='L' else -1;cx=.36*sg;q[:,0]=cx+(q[:,0]-cx);cen=q.mean(0);q=q+(q-cen)*.06
    # rings from heel to toe, taking the foot's own width and height
    z0,z1=q[:,2].min()-.02,q[:,2].max()+.03;R_=[];nn=12
    for t in np.linspace(0,1,9):
        z=z0+(z1-z0)*(.5-.5*np.cos(np.pi*t));m=q[np.abs(q[:,2]-z)<.09+.05*(t in(0,1))];xc=(m[:,0].max()+m[:,0].min())/2;hw=(m[:,0].max()-m[:,0].min())/2+.02;top=min(m[:,1].max()+.03,np.interp(t,[0,.3,.5,.75,1],[.56,.58,.45,.31,.2]));e=np.interp(t,[0,.06,.2,.85,.95,1],[.35,.8,1,1,.75,.35])
        for i in range(nn):
            a=i/nn*2*np.pi;sx_=np.sign(np.cos(a))*abs(np.cos(a))**.75;sy_=np.sin(a);yy=(top*.45+top*.55*sy_ if sy_>0 else top*.45*(1-min(1,-sy_*1.35)))+.02;R_.append([xc+hw*e*sx_*(1-.25*max(0,sy_)),yy if e>.5 else top*.4+(yy-top*.4)*.7,z])
    R_=np.array(R_);f=[]
    for r in range(8):
        for i in range(nn):a=r*nn+i;b2=r*nn+(i+1)%nn;f+=[[a,a+nn,b2],[b2,a+nn,b2+nn]]
    for i in range(1,nn-1):f+=[[0,i,i+1],[8*nn,8*nn+i+1,8*nn+i]]
    f=np.array(f)
    n=normals(R_,f)
    if (n*(R_-R_.mean(0))).sum()<0:f=f[:,::-1];n=-n
    Pm_=(np.c_[R_,np.ones(len(R_))]@Mi[s].T)[:,:3];nm=n@Mi[s][:3,:3]*S;OUT.append(('boot',Pm_,nm/np.linalg.norm(nm,axis=1,keepdims=True),-np.full(len(R_),b),f))
# the scalp, for hair that stands off the head
HAIRV=None
# ---------- pictures: where lips, lids, brows, hairline and beard are, from the basketball build of the same head
E=json.loads(re.search(r'window\.PBODY=(\{.*\});',open(J(REPO,'egbasketball','body.js')).read(),re.S).group(1));pic={}
for k in'ABC':a=Image.open(io.BytesIO(base64.b64decode(E[k]))).convert('RGB');pic[k]=a.crop((0,0,1024,512)).resize((512,512),Image.LANCZOS)
HY=(5.36,6.56);FR=.62
eyec={s:R0[sorted({v for f in groups[f'helper-{s}-eye'] for v,_ in f})].mean(0) for s in'lr'};eyeset=set(np.unique(tri[eye]));eyer=np.abs(R0[sorted(eyeset),1]-R0[sorted(eyeset),1].mean()).max()
hairpic=np.asarray(pic['A'])[:,:,2].astype(float)
def headuv(v,a):
    y=R0[v,1];p=np.sign(a)*abs(a)**FR if abs(a)<=1 else np.sign(a)*(1+(abs(a)-1)*FR);return .5+p*.47,np.clip((HY[1]-y)/(HY[1]-HY[0]),0,1)
hang=lambda v:np.arctan2(R0[v,0],R0[v,2]-.02)/np.pi
# the scalp gets its own mesh, finer than the face's
hf_=np.full(N,-1.)
for v in range(N):
    if dom[v]==4 and v not in eyeset:u,t=headuv(v,hang(v));hf_[v]=(hairpic[int(min(511,t*512)),int(min(511,max(0,u*512)))]-128)/300
sc_=(hf_[bt]>-.03).all(1)&(dm==4)&~mouth&(cy>5.5)
piece('scalp',sc_,lap(B0,2),950,5)
piece2=tri[eye];u=np.unique(piece2);mm=-np.ones(N,int);mm[u]=np.arange(len(u));n=normals(B0,piece2);OUT.append(('eye',B0[u],n[u],u,mm[piece2]))
# ---------- one list of points, split where the picture has a seam. Picture: head top left; shirt front, back on the right; shorts, limbs, socks, boots bottom left
PID=dict(head=0,arm=9,hand=1,knee=8,shirt=2,shorts=3,sock=4,boot=5,eye=6,scalp=7,collar=2)
xw=lambda P:P[:,0]
P_,N_,O_,U_,F_,I_=[],[],[],[],[],[];base_i=0
sP=[o for o in OUT if o[0]=='shirt'][0][1];sx0,sx1,sy0,sy1=sP[:,0].min(),sP[:,0].max(),sP[:,1].min(),sP[:,1].max();hP=[o for o in OUT if o[0]=='shorts'][0][1];hx,hy0,hy1=np.abs(hP[:,0]).max(),hP[:,1].min(),hP[:,1].max()
for part,p,n,o,f in OUT:
    key={};pl=[];ff=[]
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for t,tn in zip(f,fn):
        q=[]
        if part in('head','scalp'):
            a=[hang(o[v]) for v in t]
            if max(a)-min(a)>1:m=np.sign(sum(a)) or 1;a=[x+2*m if x*m<0 else x for x in a]
            uvs=[headuv(o[v],b) for v,b in zip(t,a)];uvs=[(u*.5,v*.5) for u,v in uvs]
        elif part in('shirt','shorts'):
            fr=tn[2]>=0
            if part=='shirt':uvs=[(.5+.5*(.02+.96*((p[v,0]-sx0)/(sx1-sx0) if fr else 1-(p[v,0]-sx0)/(sx1-sx0))),(0 if fr else .5)+.5*(.02+.96*(sy1-p[v,1])/(sy1-sy0))) for v in t]
            else:uvs=[((0 if fr else .25)+.25*(.03+.94*(.5+(.5 if fr else -.5)*p[v,0]/hx)),.5+.25*(.03+.94*(hy1-p[v,1])/(hy1-hy0))) for v in t]
        elif part=='sock':uvs=[(.25+.06,.75+.25*np.clip((1.62-R0[o[v],1])/1.5,.01,.99)) for v in t]
        elif part=='boot':uvs=[(.375+.06,.75+.25*np.clip(.02+.96*(1-(p[v]@M['ftL' if o[v]==-13 else 'ftR'][:3,:3].T+M['ftL' if o[v]==-13 else 'ftR'][:3,3])[1]/.62),.01,.99)) for v in t]
        elif part=='collar':uvs=[(.19,.94) for v in t]
        elif part=='eye':
            uvs=[]
            for v in t:e=eyec['l' if R0[o[v],0]>0 else 'r'];uvs.append((.0625+.055*(R0[o[v],0]-e[0])/eyer,.9375-.055*(R0[o[v],1]-e[1])/eyer))
        else:uvs=[(.17,.82) for v in t]
        for v,w in zip(t,uvs):
            k=(int(v),round(w[0],4),round(w[1],4))
            if k not in key:key[k]=len(pl);pl.append(k)
            q.append(key[k])
        ff.append(q)
    pi=np.array([k[0] for k in pl]);P_.append(p[pi]);N_.append(n[pi]);O_.append(o[pi]);U_.append(np.array([k[1:] for k in pl]));F_.append(np.array(ff)+base_i);I_.append(np.full(len(pl),PID[part]));base_i+=len(pl)
Pp=np.concatenate(P_);Nn=np.concatenate(N_);Oo=np.concatenate(O_);Uu=np.concatenate(U_);Ii=np.concatenate(I_);scalpF=[i for i,o in enumerate(OUT) if o[0]=='scalp'][0];Tb=np.concatenate([f for i,f in enumerate(F_) if i!=scalpF]);Th=F_[scalpF]
WW=np.zeros((len(Pp),17));m=Oo>=0;WW[m]=Wt[Oo[m]]
for b in(13,16,2):WW[Oo==-b,b]=1
# the shirt must not be pulled about by the legs, nor the shorts by the spine
i=(Ii==2)&(Oo>=0);WW[i]*=np.array([1,1,1,.4,0,1,.6,0,1,.6,0,0,0,0,0,0,0]);i=Ii==0;WW[i,4]+=1e-9
WW/=np.maximum(1e-9,WW.sum(1,keepdims=True));a=np.argsort(-WW,1)[:,:4];b=np.take_along_axis(WW,a,1);b/=b.sum(1,keepdims=True);w8=np.round(b*255);w8[:,0]+=255-w8.sum(1)
C0,C1=Pp.min(0),Pp.max(0);sc=(C1-C0).max()/65000;mor={}
for k,d in MO.items():
    e=np.zeros_like(Pp);e[m]=d[Oo[m]]
    if k not in('bulk','fem'):e*=np.where(m,hmask[np.maximum(Oo,0)],0)[:,None]
    q=np.abs(e).max(1)>2e-4;i=np.nonzero(q)[0];s=np.abs(e).max()/127;mor[k]=[round(float(s),7),b64(i.astype('<u2')),b64(np.round(e[i]/s).astype(np.int8))]
hf=np.zeros(len(Pp));hf[m]=np.clip(hf_[Oo[m]],-.5,.5)
inv=[np.round((np.array(mat(np.eye(3),-REST[n]))@M[n]).T.flatten(),6).tolist() for n in NM]
def webp(im):
    b=io.BytesIO();im.save(b,'WEBP',quality=84,method=6);return base64.b64encode(b.getvalue()).decode()
ey=eyec['l'];out=dict(n=len(Pp),c0=[round(float(x),5) for x in C0],s=float(sc),p=b64(np.round((Pp-C0)/sc).astype('<u2')),nr=b64(np.round(Nn*127).astype(np.int8)),uv=b64(np.round(np.clip(Uu,0,1)*65535).astype('<u2')),pt=b64(Ii.astype(np.uint8)),si=b64(a.astype(np.uint8)),sw=b64(w8.astype(np.uint8)),ix=b64(Tb.astype('<u2')),hx=b64(Th.astype('<u2')),m=mor,inv=inv,hf=b64(np.round(hf*250).astype(np.int8)),S=round(float(S),5),A=webp(pic['A']),B=webp(pic['B']),C=webp(pic['C']))
s='/* a footballer: made by src/muddyboots/body/make_body.py. Shape from the CC0 (public domain) MakeHuman mesh; the kit is our own. */\nwindow.MBBODY='+json.dumps(out,separators=(',',':'))+';\n';open(J(REPO,'muddyboots','body.js'),'w').write(s);print('body.js',len(s)//1024,'KB points',len(Pp),'triangles',len(Tb),'+',len(Th))
