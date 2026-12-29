import numpy as np,re
def load(p):
    L=open(p,errors='replace').read().replace('\r','').split('\n');names=[];par=[];off=[];stack=[];chan=[];end=False;i=0
    while not L[i].startswith('MOTION'):
        t=L[i].split();i+=1
        if not t:continue
        if t[0] in('ROOT','JOINT'):names.append(t[1]);par.append(stack[-1] if stack else -1);off.append(None);cur=len(names)-1;end=False
        elif t[0]=='End':names.append(names[cur]+'_e');par.append(cur);off.append(None);cur=len(names)-1;end=True
        elif t[0]=='{':stack.append(cur)
        elif t[0]=='}':stack.pop();cur=stack[-1] if stack else -1
        elif t[0]=='OFFSET':off[cur]=[float(x) for x in t[1:4]]
        elif t[0]=='CHANNELS':chan.append(cur)
    n=int(L[i+1].split()[1]);D=np.array([[float(x) for x in l.split()] for l in L[i+3:i+3+n] if l.strip()])
    off=np.array(off);N=len(names);F=len(D);G=np.zeros((F,N,3,3));P=np.zeros((F,N,3))
    def R(ax,a):
        a=np.radians(a);c,s=np.cos(a),np.sin(a);z=np.zeros_like(a);o=np.ones_like(a)
        m={'x':[[o,z,z],[z,c,-s],[z,s,c]],'y':[[c,z,s],[z,o,z],[-s,z,c]],'z':[[c,-s,z],[s,c,z],[z,z,o]]}[ax];return np.moveaxis(np.array(m),-1,0)
    k=3;rot={}
    for j in chan:rot[j]=R('z',D[:,k])@R('y',D[:,k+1])@R('x',D[:,k+2]);k+=3
    for j in range(N):
        if par[j]<0:G[:,j]=rot[j];P[:,j]=D[:,:3]
        else:
            P[:,j]=P[:,par[j]]+np.einsum('fab,b->fa',G[:,par[j]],off[j]);G[:,j]=G[:,par[j]]@rot[j] if j in rot else G[:,par[j]]
    return names,par,P,G
