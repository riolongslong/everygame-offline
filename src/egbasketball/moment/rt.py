"""recordings -> our 17 bones. clip(): per frame (60 a second) hip position, 17 global rotations, foot contacts. fk(): positions."""
import numpy as np
from scipy.spatial.transform import Rotation as R, Slerp
from scipy.ndimage import gaussian_filter1d as gf
from bvh import load
B=dict(pel=0,spi=1,che=2,nec=3,hea=4,uaL=5,faL=6,haL=7,uaR=8,faR=9,haR=10,thL=11,shL=12,ftL=13,thR=14,shR=15,ftR=16)
UA,FA,TH,SH,ANK=1.12,.98,1.5,1.61,.34;LEG=TH+SH
nz=lambda v:v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def frame(Y,Zh):
    Y=nz(Y);Z=nz(Zh-Y*(Zh*Y).sum(-1,keepdims=True));X=np.cross(Y,Z);return np.stack([X,Y,Z],-1)
MIR=np.diag([-1.,1,1]);SW=[0,1,2,3,4,8,9,10,5,6,7,14,15,16,11,12,13]
CACHE={}
def clip(name,mirror=False):
    key=(name,mirror)
    if key in CACHE:return CACHE[key]
    if mirror:
        c=clip(name);p=c['p']*[-1,1,1];q=MIR@c['q'][:,SW]@MIR;r={'p':p,'q':q,'con':c['con'][:,::-1].copy(),'sh':c['sh'][:,::-1]*[-1,1,1],'n':len(p)};CACHE[key]=r;return r
    n,par,P,G=load(f'bvh/{name}.bvh');P=P[1:];G=G[1:];P=gf(P,1.6,axis=0);ix={a:i for i,a in enumerate(n)};F=len(P);g=lambda a:G[:,ix[a]];pt=lambda a:P[:,ix[a]]
    leg=np.linalg.norm(P[5,ix['LeftLeg']]-P[5,ix['LeftUpLeg']])+np.linalg.norm(P[5,ix['LeftFoot']]-P[5,ix['LeftLeg']]);k=LEG/leg
    q=np.zeros((F,17,3,3));q[:,0]=g('Hips');q[:,1]=g('Spine');q[:,2]=g('Spine1');q[:,3]=g('Neck1');q[:,4]=g('Head')
    con=np.zeros((F,2));sh=np.zeros((F,2,3))
    for s,(L,sg) in enumerate([('Left',1),('Right',-1)]):
        a=5+s*3;l=11+s*3
        ax=np.einsum('fab,b->fa',g(L+'Arm'),np.array([0,-.87,.5])*sg);d1=pt(L+'ForeArm')-pt(L+'Arm');d2=pt(L+'Hand')-pt(L+'ForeArm')
        q[:,a]=frame(-d1,np.cross(ax,nz(d1)));q[:,a+1]=frame(-d2,np.cross(ax,nz(d2)))
        fd=np.einsum('fab,b->fa',g(L+'Hand'),[sg,0,0.]);pn=np.einsum('fab,b->fa',g(L+'Hand'),[0,-1.,0]);Y=-nz(fd);X=nz(-sg*pn-Y*((-sg*pn)*Y).sum(-1,keepdims=True));q[:,a+2]=np.stack([X,Y,np.cross(X,Y)],-1)
        kx=np.einsum('fab,b->fa',g(L+'UpLeg'),[.94,.34*sg,0]);d1=pt(L+'Leg')-pt(L+'UpLeg');d2=pt(L+'Foot')-pt(L+'Leg');q[:,l]=frame(-d1,np.cross(nz(d1),kx));q[:,l+1]=frame(-d2,np.cross(nz(d2),kx))
        # the foot: sole direction from ankle to toe, lifted by its resting slope
        t=pt(L+'ToeBase')-pt(L+'Foot');up=np.einsum('fab,b->fa',g(L+'Foot'),[0,1.,0]);X=nz(np.cross(up,t));Z=nz(t);Y=np.cross(Z,X);a0=np.arcsin(.235);Z2=Z*np.cos(a0)+Y*np.sin(a0);q[:,l+2]=np.stack([X,np.cross(Z2,X),Z2],-1)
        rel=np.einsum('fba,fbc->fac',g('Spine1'),g(L+'Shoulder'));sh[:,s]=np.array([sg*.1,.72,0])+np.einsum('fab,b->fa',rel,[sg*.64,.03,0])
        toe=pt(L+'ToeBase')*k;v=np.linalg.norm(np.gradient(toe,axis=0),axis=1)*120;h=toe[:,1]-np.percentile(toe[:,1],4);con[:,s]=((v<2.6)&(h<.22)).astype(float)
    p=pt('Hips')*k;hipoff=np.einsum('fab,b->fa',q[:,0],[0,-.05,0])
    # our hips sit a touch above the leg joints; theirs 1.9 units
    p=p-np.array([0,1.9*k-.05,0]);e=slice(0,F,2);r={'p':p[e],'q':q[e],'con':con[e],'sh':sh[e],'n':len(p[e])};
    # stand it on the floor
    J=fk(r['p'],r['q'],r['sh']);low=np.minimum(J[:,13,1],J[:,16,1]);r['p'][:,1]-=np.percentile(low,12)-ANK
    CACHE[key]=r;return r
def fk(p,q,sh):
    F=len(p);J=np.zeros((F,17,3));at=lambda b,v:J[:,b]+np.einsum('fab,b->fa',q[:,b],np.array(v,float))
    J[:,0]=p;J[:,1]=at(0,[0,.4,0]);J[:,2]=at(1,[0,.55,0]);J[:,3]=at(2,[0,1,0]);J[:,4]=at(3,[0,.27,.02])
    for s,sg in enumerate([1,-1]):
        a=5+s*3;l=11+s*3;J[:,a]=J[:,2]+np.einsum('fab,fb->fa',q[:,2],sh[:,s]);J[:,a+1]=at(a,[0,-UA,0]);J[:,a+2]=at(a+1,[0,-FA,0])
        J[:,l]=at(0,[sg*.36,-.05,0]);J[:,l+1]=at(l,[0,-TH,0]);J[:,l+2]=at(l+1,[0,-SH,0])
    return J
def heading(q):
    z=q[:,0,:,2]+q[:,2,:,2];return np.arctan2(z[:,0],z[:,2])
def Ry(a):
    c,s=np.cos(a),np.sin(a);z=np.zeros_like(c);o=np.ones_like(c);return np.moveaxis(np.array([[c,z,s],[z,o,z],[-s,z,c]]),(0,1),(-2,-1))
def feat(c):
    J=fk(c['p'],c['q'],c['sh']);h=heading(c['q']);r=Ry(-h);o=c['p']*[1,0,1];L=np.einsum('fab,fjb->fja',r,J-o[:,None]);v=np.gradient(L,axis=0)*60;root=np.einsum('fab,fb->fa',r,np.gradient(o,axis=0)*60)
    ids=[0,4,7,10,12,13,15,16];return np.concatenate([L[:,ids].reshape(len(L),-1),v[:,[13,16]].reshape(len(L),-1)*.12,root*.22],1)
def best(ca,ra,cb,rb):
    A=feat(ca)[ra[0]:ra[1]];Bf=feat(cb)[rb[0]:rb[1]];D=((A[:,None]-Bf[None])**2).sum(-1);i,j=np.unravel_index(D.argmin(),D.shape);return ra[0]+i,rb[0]+j,float(D.min())
def slerp(a,b,w):
    ra=R.from_matrix(a.reshape(-1,3,3));rb=R.from_matrix(b.reshape(-1,3,3));w=np.repeat(w,a.shape[1]);return (ra*R.from_rotvec((ra.inv()*rb).as_rotvec()*w[:,None])).as_matrix().reshape(a.shape)
def cut(c,a,b,speed=1.):
    t=np.arange(a,b,speed);t=t[t<c['n']-1];i=t.astype(int);f=t-i;g=lambda x:x[i]*(1-f).reshape(-1,*[1]*(x.ndim-1))+x[i+1]*f.reshape(-1,*[1]*(x.ndim-1))
    return {'p':g(c['p']),'q':slerp(c['q'][i],c['q'][i+1],f),'con':c['con'][i],'sh':g(c['sh']),'n':len(i)}
def join(a,b,bl):
    """b starts bl frames before a ends"""
    n=a['n']-bl;h=heading(a['q'])[n]-heading(b['q'])[0];r=Ry(np.array([h]))[0];p=(b['p']-b['p'][0]*[1,0,1])@r.T+a['p'][n]*[1,0,1];q=r@b['q'];w=np.linspace(0,1,bl);w=w*w*(3-2*w);W=w[:,None]
    mix=lambda x,y,s=1:np.concatenate([x[:n],x[n:]*(1-W.reshape(bl,*[1]*(x.ndim-1)))+y[:bl]*W.reshape(bl,*[1]*(x.ndim-1)),y[bl:]])
    return {'p':mix(a['p'],p),'q':np.concatenate([a['q'][:n],slerp(a['q'][n:],q[:bl],w),q[bl:]]),'con':(mix(a['con'],b['con'])>.6).astype(float),'sh':mix(a['sh'],b['sh']),'n':n+b['n']}
def turn(c,yaw,x,z,i=0):
    """put frame i at (x,z) facing yaw"""
    r=Ry(np.array([yaw-heading(c['q'])[i]]))[0];o=c['p'][i]*[1,0,1];return {**c,'p':(c['p']-o)@r.T+[x,0,z],'q':r@c['q']}
def ik(s,t,a,b,pole):
    d=t-s;L=np.linalg.norm(d,axis=-1,keepdims=True);d=d/np.maximum(L,1e-6);L=np.clip(L,.5,(a+b)*.9985);x=(a*a-b*b+L*L)/(2*L);h=np.sqrt(np.maximum(0,a*a-x*x));p=nz(pole-d*(pole*d).sum(-1,keepdims=True));return s+d*x+p*h,s+d*L
def legs(c,lock=True):
    """hold planted feet still, keep soles out of the floor"""
    J=fk(c['p'],c['q'],c['sh']);F=c['n'];q=c['q'].copy();p=c['p'].copy();T=[]
    for s in(0,1):
        f=13+s*3;t=J[:,f].copy();con=c['con'][:,s]>.5;toe=t+np.einsum('fab,b->fa',q[:,f],[0,-.3,.55]);off=np.zeros((F,3));i=0
        # drop flickers
        while i<F:
            if con[i]:
                j=i
                while j<F and con[j]:j+=1
                if j-i>=5 and lock:
                    m=toe[i:j].mean(0);off[i:j]=(m-toe[i:j])*[1,0,1]
                i=j
            else:i+=1
        off=gf(off,2.2,axis=0);t=t+off
        # the sole: heel and toe points
        for v in([0,-.33,-.3],[0,-.32,.68]):
            y=t[:,1]+np.einsum('fab,b->fa',q[:,f],np.array(v,float))[:,1];t[:,1]+=np.maximum(0,-y+.0)
        T.append(t)
    # hips come down if a foot cannot be reached
    for s,sg in enumerate([1,-1]):
        hp=p+np.einsum('fab,b->fa',q[:,0],[sg*.36,-.05,0]);d=T[s]-hp;hh=np.linalg.norm(d[:,[0,2]],axis=1);need=np.sqrt(np.maximum(.2,(LEG*.997)**2-hh**2));drop=np.maximum(0,-d[:,1]-need);p[:,1]-=gf(np.minimum(drop,.35),1.5)
    for s,sg in enumerate([1,-1]):
        hp=p+np.einsum('fab,b->fa',q[:,0],[sg*.36,-.05,0]);l=11+s*3;k,e=ik(hp,T[s],TH,SH,q[:,l,:,2]);z=q[:,l,:,2];q[:,l]=frame(hp-k,z);q[:,l+1]=frame(k-e,q[:,l+1,:,2])
    return {**c,'p':p,'q':q}
def arm(c,s,target,w,pole=None):
    """bring wrist s to target by weight w"""
    J=fk(c['p'],c['q'],c['sh']);a=5+s*3;q=c['q'];S=J[:,a];t=J[:,a+2]*(1-w[:,None])+target*w[:,None];po=-(q[:,a,:,2]) if pole is None else pole;e,h=ik(S,t,UA,FA,po);n=q.copy();z=-nz(po);n[:,a]=frame(S-e,z);n[:,a+1]=frame(e-h,z);return {**c,'q':n}
def pack(c):
    J=fk(c['p'],c['q'],c['sh']);Q=R.from_matrix(c['q'].reshape(-1,3,3)).as_quat().reshape(-1,17,4);return np.concatenate([J,Q],-1).round(4).tolist()
