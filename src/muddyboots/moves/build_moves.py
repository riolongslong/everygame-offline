"""Makes muddyboots/moves.js: recorded football, packed small. From the CMU motion capture database (free to use; see src/egbasketball/moment/README.md for where to get the clips).
Run from a folder with rt.py and bvh.py (src/egbasketball/moment) and the clips in bvh/:  python3 <repo>/src/muddyboots/moves/build_moves.py <repo>/muddyboots/moves.js
Each clip: frames 30 a second, 17 rotations and where the hips are (feet). A 'hit' clip is turned so the ball leaves along +z and placed so the ball is at the origin when it is struck."""
import sys,os,json,struct,base64;sys.path.insert(0,os.getcwd());from rt import *
FPS=30;C={};D=bytearray();NF=0
def q3(m):
    b=bytearray()
    for v in R.from_matrix(m).as_quat():
        i=int(np.argmax(np.abs(v)));v=v*np.sign(v[i] or 1);o=[int(round((v[j]/.70711*.5+.5)*1023)) for j in range(4) if j!=i];b+=struct.pack('<I',i<<30|o[0]<<20|o[1]<<10|o[2])
    return b
def sm(q,s):
    x=R.from_matrix(q.reshape(-1,3,3)).as_quat().reshape(len(q),17,4)
    for i in range(1,len(x)):f=np.sign((x[i]*x[i-1]).sum(-1,keepdims=True));f[f==0]=1;x[i]*=f
    return R.from_quat(gf(x,s,axis=0).reshape(-1,4)).as_matrix().reshape(q.shape)
def put(name,p,q,**k):
    global NF
    for i in range(len(p)):D.extend(q3(q[i])+struct.pack('<hhh',*[int(np.clip(round(v*500),-32767,32767)) for v in p[i]]))
    C[name]=dict(s=NF,n=len(p),**k);NF+=len(p)
def sub(c,t0,t1,mir=False):
    a=max(0,int(t0*60));b=min(c['n']-1,int(t1*60));return a,range(a,b,60//FPS)
def hit(name,clip_,foot,t,before,after,s=.8):
    """a kick: t is roughly when the foot is fastest"""
    c=clip(clip_);q=sm(c['q'],s);p=c['p'];J=fk(p,q,c['sh']);f=13 if foot=='L' else 16;toe=J[:,f]+np.einsum('fab,b->fa',q[:,f],[0,-.12,.45]);v=np.gradient(gf(toe,1,axis=0),axis=0)*60;i0=int((t-.12)*60);i=i0+int(np.linalg.norm(v[i0:i0+15],axis=1).argmax());d=v[i];yaw=np.arctan2(d[0],d[2]);r=Ry(np.array([-yaw]))[0]
    o=toe[i]*[1,0,1];P=(p-o)@r.T;Q=r@q;a=max(0,i-int(before*60));b=min(c['n']-1,i+int(after*60));a+=(i-a)%2;I=range(a,b,2);put(name,P[I],Q[I],hit=(i-a)//2,foot=foot,z=round(float(toe[i,1]),2));print(name,'frames',len(I),'hit',(i-a)//2,'ball height',toe[i,1].round(2),'start',P[a].round(1),'speed',np.linalg.norm(d).round(1))
def loop(name,clip_,t0,t1,s=1.):
    """one whole stride, joined up"""
    c=clip(clip_);q=sm(c['q'],s);p=gf(c['p'],1,axis=0);h=heading(q);hm=np.arctan2(np.sin(h[int(t0*60):int(t1*60)]).mean(),np.cos(h[int(t0*60):int(t1*60)]).mean());v=(p[int(t1*60)]-p[int(t0*60)]);yaw=np.arctan2(v[0],v[2]) if name!='side' else hm;r=Ry(np.array([-yaw]))[0];P=p@r.T;Q=r@q;A,B_=int(t0*60),int(t1*60);best_=(1e9,0,0)
    for a in range(A,A+14):
        for b in range(a+24,min(B_,c['n']-3)):
            e=((Q[a]-Q[b])**2).sum()+((Q[a+2]-Q[a])-(Q[b+2]-Q[b])).__pow__(2).sum()*4+(P[a,1]-P[b,1])**2*4
            if e<best_[0]:best_=(e,a,b)
    e,a,b=best_;n=b-a;sp=(P[b]-P[a])/(n/60);u=np.arange(n)/n;Pl=P[a:b]-P[a]*[1,0,1]-np.outer(np.arange(n)/60,sp*[1,0,1]);Pl[:,1]+=(P[a,1]-P[b,1])*u;Pl-=Pl.mean(0)*[1,0,1]
    # melt the join over the last fifth
    m=max(4,n//4);Ql=Q[a:b].copy();w=np.linspace(0,1,m)
    if a-m>=0:Ql[-m:]=slerp(Q[b-m:b],Q[a-m:a],w*w*(3-2*w))
    I=range(0,n,2);put(name,Pl[I],Ql[I],loop=1,v=[round(float(sp[0]),2),round(float(sp[2]),2)]);print(name,'frames',len(I),'err',round(e,2),'speed',sp.round(1))
def one(name,clip_,t0,t1,yaw=None,s=1.,**k):
    c=clip(clip_);q=sm(c['q'],s);a,I=sub(c,t0,t1);h=heading(q)[a] if yaw is None else yaw;r=Ry(np.array([-h]))[0];o=c['p'][a]*[1,0,1];put(name,((c['p']-o)@r.T)[I],(r@q)[I],**k);print(name,'frames',len(I))
hit('kickA','10_03','R',1.12,1.05,1.3);hit('kickB','10_06','R',3.4,1.5,1.2);hit('kickC','11_01','R',3.37,1.5,1.3);hit('kickD','10_05','R',2.48,1.3,1.1);hit('push','10_04','R',2.93,1.2,1.2)
for n,c in(('jkA','90_05'),('jkB','90_06'),('jkC','90_07')):
    try:
        x=clip(c);J=fk(x['p'],x['q'],x['sh']);b=max(('L','R'),key=lambda s:J[:,13 if s=='L' else 16,1].max());f=13 if b=='L' else 16;v=np.linalg.norm(np.gradient(gf(J[:,f],1.5,axis=0),axis=0),axis=1);k=int((v*(J[:,f,1]>1.6)).argmax());hit(n,c,b,k/60,1.0,1.0)
    except Exception as e:print(n,e)
loop('run','09_01',.1,1.1);loop('jog','16_35',.1,1.25);loop('walk','16_21',.4,2.2)
loop('side','102_28',4.1,5.6);one('idle','10_01',.1,2.4,loop=2)
one('jump','13_39',.6,2.7);one('jumpB','16_01',.4,2.4);one('hop','118_10',.7,3.2);one('slip','90_17',.0,9);one('fall','90_16',0,9);one('flip','88_01',0,9);one('ready','102_28',0,1.2)
json.dump(C,open('soc.json','w'));open(sys.argv[1],'w').write('/* Recorded movement, packed by src/muddyboots/moves/build_moves.py. From the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, created with funding from NSF EIA-0196217), free to use. */\nwindow.MBMOVE='+json.dumps({'fps':FPS,'c':C,'d':base64.b64encode(bytes(D)).decode()},separators=(',',':'))+';\n');print('KB',len(D)*4//3//1024)
