import json,numpy as np
M=json.load(open('moment.json'))
for k in M['P']:
    A=np.array(M['P'][k])[:,:,:3];v=np.diff(A,axis=0);a=np.linalg.norm(np.diff(v,axis=0),axis=2);o=np.dstack(np.unravel_index(np.argsort(-a.ravel())[:5],a.shape))[0];print(k,'sharpest jerks (frame,joint,ft):',[(int(i),int(j),round(float(a[i,j]),2)) for i,j in o])
