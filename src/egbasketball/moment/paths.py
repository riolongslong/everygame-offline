from rt import *
import sys
for x in sys.argv[1:]:
    c=clip(x);c=turn(c,0,0,0);h=np.degrees(np.unwrap(heading(c['q'])));print(x,c['n']/60)
    print('  t   ',*[f'{i/60:6.1f}' for i in range(0,c['n'],12)]);
    for k,v in (('x(left+)',c['p'][:,0]),('z(fwd)',c['p'][:,2]),('hipy',c['p'][:,1]),('yaw',h)):print('  %-6s'%k[:6],*[f'{v[i]:6.1f}' for i in range(0,c['n'],12)])
