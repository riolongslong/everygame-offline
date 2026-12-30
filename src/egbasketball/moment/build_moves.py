"""The movement library: python3 build_moves.py <egbasketball/moves.js>. Recordings (CMU motion capture) cut up, put on our bones and packed small.
Each frame (20 a second): 17 rotations of 4 bytes, hip height, sway, speed over the floor, turning, which feet are planted."""
import sys,base64,json,struct;from rt import *
OFF,DEF,BALL=1,2,4;S=[]
def add(n,t0,t1,tag):S.append((n,t0,t1,tag))
for n in('102_01','102_02','102_03','102_04','102_05','102_06','102_07','102_08','102_10'):add(n,.05,99,OFF|DEF|BALL)
for n in('102_16','102_17','102_33'):add(n,.05,99,OFF)
for n in('102_11','102_12','102_13','102_14','102_15','102_18','102_19','102_30','102_31','102_32'):add(n,.05,99,OFF|BALL)
for n in('102_20','102_21'):add(n,.1,99,BALL)
for n in('102_22','102_23','102_24','102_25','102_26','102_27','102_28'):add(n,.05,99,DEF)
for n in('06_02','06_04','06_06','06_07','06_08','06_09'):add(n,.3,99,BALL)
add('06_12',.6,7.5,BALL);add('06_13',3,36,BALL);add('102_29',.1,6.4,BALL)
add('124_03',4.6,6.4,OFF)
FPS=20;out=bytearray();clips=[];N=0
def q3(R_):
    q=R.from_matrix(R_).as_quat();b=bytearray()
    for v in q:
        i=int(np.argmax(np.abs(v)));v=v*np.sign(v[i] or 1);o=[int(round((v[j]/.70711*.5+.5)*1023)) for j in range(4) if j!=i];b+=struct.pack('<I',i<<30|o[0]<<20|o[1]<<10|o[2])
    return b
def smooth(q,s):
    """a light smoothing of the rotations, so 20 frames a second is enough"""
    x=R.from_matrix(q.reshape(-1,3,3)).as_quat().reshape(len(q),17,4)
    for i in range(1,len(x)):f=np.sign((x[i]*x[i-1]).sum(-1,keepdims=True));f[f==0]=1;x[i]*=f
    x=gf(x,s,axis=0);return R.from_quat(x.reshape(-1,4)).as_matrix().reshape(q.shape)
def prep(n,t0,t1,hs=8):
    c=clip(n);a=max(0,int(t0*60));b=min(c['n']-2,int(t1*60));q=smooth(c['q'],1.3);J=fk(c['p'],q,c['sh']);low=np.minimum(J[:,13,1],J[:,16,1]);air=np.maximum(0,gf(low-ANK-.05,1.5));h=gf(np.unwrap(heading(q)),hs);root=gf(c['p'],6,axis=0);v=np.gradient(root,axis=0)*60;r=Ry(-h);v=np.einsum('fab,fb->fa',r,v);sway=np.einsum('fab,fb->fa',r,(c['p']-root)*[1,0,1]);yr=np.gradient(h)*60
    con=np.zeros((c['n'],2))
    for s,f in enumerate((13,16)):
        toe=J[:,f]+np.einsum('fab,b->fa',q[:,f],[0,-.3,.55]);w=np.linalg.norm(np.gradient(gf(toe,1.2,axis=0),axis=0),axis=1)*60;con[:,s]=(w<4.2)&(toe[:,1]<.42)
    return c,q,np.einsum('fab,fjbc->fjac',r,q),c['p'][:,1]-air,sway,v,yr,con,air,h,root,J,a,b
i16=lambda x:struct.pack('<h',int(np.clip(round(x),-32767,32767)));i8=lambda x:struct.pack('<b',int(np.clip(round(x),-127,127)))
def pack_(n,t0,t1,**k):
    global N
    c,q,Q,y,sw,v,yr,con,air,h,root,J,a,b=prep(n,t0,t1,**k);I=range(a,b,60//FPS)
    for i in I:out.extend(q3(Q[i])+i16(y[i]*1000)+i8(sw[i,0]*100)+i8(sw[i,2]*100)+i16(v[i,0]*500)+i16(v[i,2]*500)+i8(yr[i]*12)+bytes([int(con[i,0])|int(con[i,1])<<1]))
    s=N;N+=len(I);return s,len(I)
for n,t0,t1,tag in S:s,l=pack_(n,t0,t1);clips.append([s,l,tag])
def track(n,t0,rel,t1,grip=2):
    """a shot: start, letting go, end; and where the ball sits in the hands on the way up (left-right, height, in front)"""
    c,q,Q,y,sw,v,yr,con,air,h,root,J,a,b=prep(n,t0,t1,hs=10);s,l=pack_(n,t0,t1,hs=10);B=[]
    for k in range(17):
        f=t0+(rel-t0)*k/16;i=int(round(f*60));g=[]
        for sd in(0,1):
            b7=7+sd*3;sg=1-2*sd;g.append(J[i,b7]+q[i,b7]@np.array([-sg*.38,-.40,0]))
        w=min(1,max(0,(k/16-.72)/.2));w=w*w*(3-2*w);m=(g[0]+g[1])/2*(1-w)+g[1]*w;m=Ry(np.array([-h[i]]))[0]@(m-root[i]*[1,0,1]);B.append([round(float(m[0]),3),round(float(m[1]-air[i]),3),round(float(m[2]),3)])
    up=[i for i in range(a,b) if air[i]>.12];g=max(((up[k],up[m]) for k in range(len(up)) for m in [next((z for z in range(k,len(up)) if z+1==len(up) or up[z+1]>up[z]+2))] ),key=lambda q:q[1]-q[0]) if up else (a,a)
    return {'s':s,'n':l,'r':round((rel-t0)*FPS,2),'a':[round((g[0]-a)/60*FPS,1),round((g[1]-a)/60*FPS,1)],'b':B}
T={'jump':track('124_05',2.72,3.40,4.4),'ft':track('124_04',3.3,4.33,5.3),'lay':track('124_06',2.45,3.3,4.0)}
json.dump({'c':clips,'t':T},open('moves.json','w'))
open(sys.argv[1],'w').write('/* Recorded movement, packed by src/egbasketball/moment/build_moves.py. From the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, created with funding from NSF EIA-0196217), free to use. */\nwindow.EBMOVE='+json.dumps({'n':N,'fps':FPS,'c':clips,'t':T,'d':base64.b64encode(bytes(out)).decode()},separators=(',',':'))+';\n')
print('frames',N,'seconds',N/FPS,'KB',len(out)//1024)
for k in T:print(k,T[k]['n'],T[k]['r'],T[k]['a'])
