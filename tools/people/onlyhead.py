# turns somebody with clothes of their own (people/ada.js) into a head for the shared suit, like the colonists:
#   python3 tools/people/onlyhead.py ada .80,.57,.46 swim
# The numbers are the skin colour, for the hands, the last word the clothes (swim: people/swimf.js). No library needed: everything is in the file already.
import sys,json,base64,re
import numpy as np
who,skin=sys.argv[1],[float(v) for v in sys.argv[2].split(',')]
path=f'people/{who}.js'
text=open(path).read()
at=text.index('CAST.got(')
args=json.loads('['+text[at+9:text.rindex(')')]+']')
H,data,pics=args[1],base64.b64decode(args[2]),args[3]
if 'suit' in H:sys.exit('a head already')
pos=0
def take(kind,n):
    global pos
    a=np.frombuffer(data,kind,n,pos)
    pos+=-(-a.nbytes//4)*4
    return a
n=H['n']
P,N,U=take('<i2',n*3).reshape(n,3),take('i1',n*3).reshape(n,3),take('<f4',n*2).reshape(n,2)
SI,SW=take('u1',n*4).reshape(n,4),take('u1',n*4).reshape(n,4)
I=[take('<u2',k) for k in H['i']]
M=[(take('<u2',k),take('<i2',k*3).reshape(k,3)) for k in H['m']]
I[1]=I[1][:0] # the clothes
use=np.unique(np.concatenate(I))
to=np.full(n,-1)
to[use]=np.arange(len(use))
out=b''
def put(a,kind):
    global out
    b=a.astype(kind).tobytes()
    out+=b+bytes(-len(b)%4)
for a,k in((P,'<i2'),(N,'i1'),(U,'<f4'),(SI,'u1'),(SW,'u1')):put(a[use],k)
for a in I:put(to[a],'<u2')
H['m']=[]
for v,d in M:
    ok=to[v]>=0
    put(to[v[ok]],'<u2')
    put(d[ok],'<i2')
    H['m'].append(int(ok.sum()))
H.update(n=len(use),i=[len(a) for a in I],suit=(sys.argv[3] if len(sys.argv)>3 else 'suit')+H['sex'],skin=skin)
pics={k:v for k,v in pics.items() if not k.startswith('body')}
c=lambda v:json.dumps(v,separators=(',',':'))
open(path,'w').write(text[:at]+f'CAST.got({c(who)},{c(H)},{c(base64.b64encode(out).decode())},{c(pics)});\n')
print(H['n'],H['i'],H['m'],len(text),'to',len(open(path).read()))
