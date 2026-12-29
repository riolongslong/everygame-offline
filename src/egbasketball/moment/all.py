import json,pickle;from rt import *
from compose import H,tA,tB,t0,seg,join,warp_yaw,turn,legs,S60
ST=42                                    # start a little before the crossover
H={k:(v[ST:] if k!='n' else v-ST) for k,v in H.items()};N=H['n'];T=lambda s:int(round(s*60))-ST;fr=np.arange(N)
def settle(c,f1,L=16):
    t=np.arange(c['n'],dtype=float);t=np.where(t>f1,f1+L*(1-np.exp(-(t-f1)/L)),t);i=np.minimum(t.astype(int),c['n']-2);f=t-i;g=lambda x:x[i]*(1-f).reshape(-1,*[1]*(x.ndim-1))+x[i+1]*f.reshape(-1,*[1]*(x.ndim-1))
    return {'p':g(c['p']),'q':slerp(c['q'][i],c['q'][i+1],f),'con':c['con'][i],'sh':g(c['sh']),'n':c['n']}
H=settle(H,T(4.78))
JH=fk(H['p'],H['q'],H['sh'])
def sm(w):w=np.clip(w,0,1);return w*w*(3-2*w)
def path(pts,sig=7):
    t=np.array([p[0] for p in pts],float)*60-ST;return np.stack([gf(np.interp(fr,t,[p[i] for p in pts]),sig,mode='nearest') for i in(1,2)],1)
def steer(c,tgt=None,yaw=None,sig=9):
    """bend a recording onto a path on the floor and a facing, gently"""
    c=dict(c)
    if yaw is not None:
        h=np.unwrap(heading(c['q']));d=yaw-h;d=(d+np.pi)%(2*np.pi)-np.pi;d=gf(np.unwrap(d),sig*1.6,mode='nearest');r=Ry(d);v=np.diff(c['p'],axis=0,prepend=c['p'][:1]);v=np.einsum('fab,fb->fa',r,v);p=c['p'][:1]+np.cumsum(v,0);p[:,1]=c['p'][:,1];c['p']=p;c['q']=r[:,None]@c['q']
    if tgt is not None:
        d=np.stack([gf(tgt[:,i]-c['p'][:,2*i],sig,mode='nearest') for i in(0,1)],1);p=c['p'].copy();p[:,0]+=d[:,0];p[:,2]+=d[:,1];c['p']=p
    return c
def pp(n,a,b,m=False,sp=.6,start=0.,N=N):
    """a short stretch played forwards and backwards for as long as needed"""
    c=clip(n,m);A,B=a*60,b*60;t=np.zeros(N);L=B-A;u=(np.arange(N)*sp+start*L)%(2*L);u=np.where(u<L,u,2*L-u);u=L*(.5-.5*np.cos(np.pi*u/L))+A;i=u.astype(int);f=u-i;g=lambda x:x[i]*(1-f).reshape(-1,*[1]*(x.ndim-1))+x[i+1]*f.reshape(-1,*[1]*(x.ndim-1))
    return {'p':g(c['p']),'q':slerp(c['q'][i],c['q'][i+1],f),'con':np.ones((N,2)),'sh':g(c['sh']),'n':N}
def fit(c):
    n=c['n'];
    if n>=N:return {k:(v[:N] if k!='n' else N) for k,v in c.items()}
    return {k:(np.concatenate([v,np.repeat(v[-1:],N-n,0)]) if k!='n' else N) for k,v in c.items()}
hoop=np.array([0,5.25]);look=lambda p,q:np.arctan2(q[:,0]-p[:,0],q[:,1]-p[:,1])
hp=np.stack([H['p'][:,0],H['p'][:,2]],1)
# ---- the man guarding him: a low stance, a slide back with the drive, then up to bother the shot
g0=T(2.42);sl=(.12,1.28);jp=(2.93,4.6)
d1=pp('102_24',1.72,2.55,sp=.85,N=g0+14);d2=seg('102_26',*sl);jt=T(4.2)-S60(3.36-2.93)  # top of his jump just after the release
need=jt-(g0);sp=(S60(sl[1]-sl[0])-14)/need;d2=cut(clip('102_26'),sl[0]*60,sl[1]*60+14*sp,sp);d3=seg('124_06',*jp,m=True)
D=fit(join(join(d1,d2,14),d3,12));print('defender slide speed',round(sp,2),'jump begins',(jt+ST)/60)
u=hoop-hp;u=u/np.linalg.norm(u,axis=1,keepdims=True);side=np.stack([-u[:,1],u[:,0]],1);tt=(fr+ST)/60
gap=np.interp(tt,[0,2.3,2.8,3.4,3.8,4.3,5.8],[3.9,3.8,3.6,4.0,4.2,3.2,4.4]);off=np.interp(tt,[0,1.3,1.8,2.3,2.8,3.4,3.9,4.3,5.8],[.2,-.3,.9,-.3,-1.2,-1.6,-.9,-.4,-1.0])
D=settle(D,T(4.86));tg=hp+u*gap[:,None]+side*off[:,None];D=turn(D,0,*tg[0]);yw=np.unwrap(look(tg,hp));yw=yw+np.interp(tt,[0,2.4,2.9,3.5,3.9],[0,0,np.radians(38),np.radians(30),0]);D=legs(steer(D,tg,yw))
P={'H':legs(H),'D':D}
def stand(k,n,a,b,at,yaw=None,m=False,sp=.55,s=0.,sig=9):
    c=turn(pp(n,a,b,m,sp,s),0,at[0][1],at[0][2]);p=path(at);P[k]=legs(steer(c,p,np.unwrap(look(p,hp)) if yaw is None else np.full(N,yaw)))
# their team-mates and markers
stand('T1','124_05',.3,1.2,[(0,-21,9.5),(6,-21,9.5)],s=.3)
stand('T2','102_32',.05,.62,[(0,-17.2,25.5),(6,-17.2,25.5)],s=.6,sp=.5)
stand('T4','124_03',.3,1.3,[(0,20.8,7.5),(6,20.8,7.5)],s=.1)
stand('T3','102_25',1.95,2.42,[(0,-5.2,8.2),(6,-5.2,8.2)],s=.4,sp=.5)
stand('E1','102_24',1.75,2.5,[(0,-15.6,11.6),(6,-15.6,11.6)],s=.5,sp=.6)
stand('E2','102_23',2.2,2.85,[(0,-12,22),(6,-12,22)],s=.2,sp=.6)
stand('E4','102_24',1.8,2.5,[(0,14,9.8),(6,14,9.8)],s=.1,sp=.6,m=True)
e0=T(2.75);x1=pp('102_24',1.85,2.5,sp=.7,N=e0+12,start=.3);x2=seg('102_27',.12,1.0,m=True,sp=.85);x3=pp('102_24',1.85,2.5,sp=.6,N=N,start=.6)
E3=fit(join(join(x1,x2,12),x3,14));pe=path([(0,-3.4,11),(2.75,-3.4,11),(3.75,-.9,10.6),(6,-.9,10.6)],6);E3=turn(E3,0,-3.4,11);P['E3']=legs(steer(E3,pe,np.unwrap(look(pe,hp))))
# ---- the ball
J=fk(P['H']['p'],P['H']['q'],P['H']['sh']);q=P['H']['q']
def grip(s,out=.40,along=.42):
    b=7+s*3;sg=1-2*s;return J[:,b]+np.einsum('fab,b->fa',q[:,b],[0,-along,0])+np.einsum('fab,b->fa',q[:,b],[-sg*out,0,0])
G=[grip(0),grip(1)];ball=np.zeros((N,3));R_=.39;own=np.zeros((N,2))
def fly(a,b,p,r,c):
    """one bounce: leaves p at a, floor at b, meets r at c"""
    ta,tb,tc=(int(round(x*60))-ST for x in(a,b,c));mid=p[0]*.0
    for i in range(max(0,ta),min(N,tc)):
        if i<tb:w=(i-ta)/(tb-ta);y=p[1]+(R_-p[1])*(w*.8+w*w*.2);k=(i-ta)/(tc-ta)
        else:w=(i-tb)/(tc-tb);y=R_+(r[1]-R_)*(w*1.35-w*w*.35);k=(i-ta)/(tc-ta)
        ball[i]=[p[0]+(r[0]-p[0])*k,y,p[2]+(r[2]-p[2])*k]
D_=[(1,.87,1.0,1.17,1),(1,1.50,1.585,1.73,0),(0,2.04,2.12,2.25,1),(1,2.56,2.65,2.81,1),(1,3.2,3.29,3.45,1)]
for h,a,b,c,h2 in D_:
    ia=int(round(a*60))-ST;ic=int(round(c*60))-ST;fly(a,b,G[h][max(0,ia)],G[h2][ic],c)
held=[(1,.7,.87),(1,1.17,1.5),(0,1.73,2.04),(1,2.25,2.56),(1,2.81,3.2),(1,3.45,4.1)]
rel=T(4.1);two=sm((fr-T(3.46))/9.)*(1-sm((fr-T(3.9))/9.))
for h,a,b in held:
    for i in range(max(0,T(a)),T(b)):ball[i]=G[h][i]*(1-two[i]*.5)+G[1-h][i]*two[i]*.5
p0=ball[rel-1];rim=np.array([0,10.05,5.25]);TF=64;g=32.
for i in range(rel,N):
    k=(i-rel+1)/60;tf=TF/60;v=(rim-p0)/tf;v[1]=(rim[1]-p0[1]+.5*g*tf*tf)/tf
    if k<=tf:ball[i]=p0+v*k-np.array([0,.5*g*k*k,0])
    else:
        e=k-tf;ball[i]=[0,max(R_,10.05-7*e-12*e*e),5.25-.4*e]
ball=np.where(True,ball,ball)
print('release at',p0.round(1),'hand gap in the gather',np.linalg.norm(G[0]-G[1],axis=1)[T(3.5):rel:4].round(2))
json.dump({'fps':60,'n':N,'ball':ball.round(3).tolist(),'rel':rel,'net':rel+TF,'P':{k:pack(v) for k,v in P.items()}},open('moment.json','w'));print('frames',N,N/60)
