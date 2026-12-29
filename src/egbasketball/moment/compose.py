import json,sys;from rt import *
S60=lambda t:int(round(t*60))
def seg(n,a,b,m=False,sp=1.):return cut(clip(n,m),S60(a),S60(b),sp)
def bestj(n1,a0,a1,n2,b0,b1,m1=False,m2=False):
    i,j,d=best(clip(n1,m1),(S60(a0),S60(a1)),clip(n2,m2),(S60(b0),S60(b1)));print('join',n1,round(i/60,2),'->',n2,round(j/60,2),'cost',round(d,2));return i/60,j/60
BL=16
# ---- the man with the ball
i1,j1=bestj('06_13',10.4,14.4,'102_32',.55,.85)
i2,j2=bestj('102_32',1.75,2.1,'124_05',1.9,2.75)
a=seg('06_13',i1-2.3,i1+BL/60);b=seg('102_32',j1,i2+BL/60);c=seg('124_05',j2,5.0)
H=join(join(a,b,BL),c,BL);tA=len(a['p'])-BL;tB=tA+len(b['p'])-BL;rel=tB+S60(3.42-j2);print('frames',H['n'],'drive at',tA/60,'gather at',tB/60,'jump top',rel/60)
J=fk(H['p'],H['q'],H['sh']);t0=int(J[tB:tB+130,10,1].argmax())+tB;print('hand highest',t0/60)
# he shoots at the hoop: put the shot at the elbow, facing the rim; ease the last of the turn in while he gathers
HX,HZ=0,5.25;SX,SZ=3.2,18.2
def face(x,z,tx,tz):return np.arctan2(tx-x,tz-z)
want=face(SX,SZ,HX,HZ);net=H['p'][tB]-H['p'][tA];drv=np.arctan2(net[0],net[2]);h=np.unwrap(heading(H['q']));print('drive dir',np.degrees(drv).round(),'shot facing',np.degrees(h[t0]).round())
extra=(h[t0]-drv+np.pi)%(2*np.pi)-np.pi
# the drive runs about 12 degrees off the line to the hoop; whatever is left of the turn is spread over the gather
goal=want-np.radians(58);r1=goal-drv
def warp_yaw(c,f0,f1,ang):
    w=np.clip((np.arange(c['n'])-f0)/(f1-f0),0,1);w=w*w*(3-2*w)*ang;r=Ry(w);v=np.gradient(c['p'],axis=0);v2=np.einsum('fab,fb->fa',r,v*[1,0,1]);p=c['p'].copy();p2=np.cumsum(v2,axis=0);p[:,0]=p2[:,0];p[:,2]=p2[:,2];return {**c,'p':p,'q':r[:,None]@c['q']}
H=warp_yaw(H,0,1,r1);h=np.unwrap(heading(H['q']));left=(want-h[t0]+np.pi)%(2*np.pi)-np.pi;print('turn to add in the gather',np.degrees(left).round());H=warp_yaw(H,tB-26,t0-14,left)
H['p']=H['p']+np.array([SX,0,SZ])*[1,0,1]-H['p'][t0]*[1,0,1]
H=legs(H);J=fk(H['p'],H['q'],H['sh']);print('starts',H['p'][0].round(1),'drive',H['p'][tA].round(1),'gather',H['p'][tB].round(1),'shot',H['p'][t0].round(1),'end',H['p'][-1].round(1))
np.save('H.npy',np.array([tA,tB,t0]));json.dump({'H':pack(H)},open('h.json','w'))
import pickle;pickle.dump((H,tA,tB,t0),open('H.pkl','wb'))
