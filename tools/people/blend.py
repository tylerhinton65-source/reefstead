# Ada's neck and feet, and Barnaby's gray hair. Run it once, from the repo, on the files as onlyhead.py and pack.js leave them:
#   python3 tools/people/blend.py neck      people/ada.js runs over into people/swimf.js without an edge: shape, light and colour
#   python3 tools/people/blend.py feet      softer lines between the toes in people/swimf.js
#   python3 tools/people/blend.py barnaby   people/barnaby.js: the head of Abel, older, gray and tanned by the sea
# Raise VERSION in js/game/cast.js afterwards. Needs numpy and Pillow.
import sys,json,base64,io
import numpy as np
from PIL import Image,ImageFilter
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
blur=lambda g,r:np.asarray(Image.fromarray((np.clip(g,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),'float32')/255
class File:
    def __init__(s,path):
        s.path=path;t=open(path).read();at=t.index('CAST.got(')+9;e=t.rindex(')')
        s.pre,s.post,s.a=t[:at],t[e:],json.loads('['+t[at:e]+']');s.H=H=s.a[1];n=H['n'];d=base64.b64decode(s.a[2]);p=0
        def take(k,c):
            nonlocal p
            r=np.frombuffer(d,k,c,p).copy();p+=-(-r.nbytes//4)*4;return r
        s.P=take('<i2',n*3).reshape(n,3)/8192;s.N=take('i1',n*3).reshape(n,3)/127;s.U=take('<f4',n*2).reshape(n,2)
        s.rest=d[p:];q=take('u1',n*8)
        s.I=[take('<u2',k) for k in H['i']]
    def pic(s,k):return Image.open(io.BytesIO(base64.b64decode(s.a[3][k].split(',')[1])))
    def put(s,k,im,q=86):
        b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,exact=True);s.a[3][k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    def save(s,path=None):
        o=b''
        for a,k in((np.round(s.P*8192),'<i2'),(np.clip(np.round(s.N*127),-127,127),'i1'),(s.U,'<f4')):
            b=a.astype(k).tobytes();o+=b+bytes(-len(b)%4)
        s.a[2]=base64.b64encode(o+s.rest).decode()
        open(path or s.path,'w').write(s.pre+','.join(json.dumps(v,separators=(',',':'),ensure_ascii=False) for v in s.a)+s.post)
# what each dot of the picture is on the body: a number per corner, spread over the triangles
def spread(f,I,val,size,ok):
    out=np.full((size,size,val.shape[1]),np.nan,'float32')
    for t in I.reshape(-1,3):
        if not ok(f.P[t]):continue
        u=f.U[t].copy();u[:,1]=1-u[:,1];u=u*size-.5
        a,b=np.floor(u.min(0)).astype(int)-2,np.ceil(u.max(0)).astype(int)+3
        a=np.clip(a,0,size);b=np.clip(b,0,size)
        if (b<=a).any():continue
        X,Y=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1]))
        d=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(d)<1e-9:continue
        l=((u[1,1]-u[2,1])*(X-u[2,0])+(u[2,0]-u[1,0])*(Y-u[2,1]))/d;m=((u[2,1]-u[0,1])*(X-u[2,0])+(u[0,0]-u[2,0])*(Y-u[2,1]))/d;n=1-l-m
        e=1.5/max(1,np.sqrt(abs(d)));k=(l>=-e)&(m>=-e)&(n>=-e)
        v=np.stack([l,m,n],-1)@val[t]
        q=out[Y,X];new=k&(np.isnan(q[...,0])|((l>=0)&(m>=0)&(n>=0)));q[new]=v[new];out[Y,X]=q
    return out
def neck(head='ada',body='swimf',chin=True):
    # chin: also under the chin. A man's body ends there, and js/game/cast.js hides that edge in the head
    h,b=File(f'people/{head}.js'),File(f'people/{body}.js')
    # the open edge on top of the neck that comes with the clothes
    seen={};w=np.array([seen.setdefault(tuple(np.round(p,4)),i) for i,p in enumerate(b.P)]);c={}
    for t in b.I[1].reshape(-1,3):
        for x,y in((0,1),(1,2),(2,0)):
            e=tuple(sorted((w[t[x]],w[t[y]])));c[e]=c.get(e,0)+1
    R=np.array(sorted({v for e,n in c.items() if n==1 for v in e if b.P[v][1]>1.45}));mid=b.P[R].mean(0)
    turn=lambda p:np.arctan2(p[...,0]-mid[0],p[...,2]-mid[2])
    o=np.argsort(turn(b.P[R]));R=R[o];A=turn(b.P[R]);L=lambda v:np.interp(turn(T),A,v,period=2*np.pi)
    rad=np.hypot(b.P[R][:,0]-mid[0],b.P[R][:,2]-mid[2])
    g=lin(np.asarray(b.pic('body').convert('RGBA'),'float32')/255)[...,1];size=len(g)
    soft=blur(np.asarray(b.pic('body').convert('RGB'),'float32')[...,1]/255,5)
    look=np.array([soft[int(np.clip((1-v)*size,3,size-4)),int(np.clip(u*size,3,size-4))] for u,v in b.U[R]])
    look=(look+np.roll(look,1)+np.roll(look,-1))/3
    # shape: near the edge the head's neck comes in until it lies right on the other one, then it goes in under it
    use=np.unique(h.I[0]);T=h.P[use];y=T[:,1]-L(b.P[R][:,1])
    r=np.hypot(T[:,0]-mid[0],T[:,2]-mid[2]);k=ss(.055,.004,y)*(y>-.02)*(r<.1);to=np.minimum(r,L(rad)+.0006)
    if not chin:k=k*ss(.03,0,T[:,2]-mid[2])
    f=1+(to/r-1)*k
    h.P[use,0]=mid[0]+(T[:,0]-mid[0])*f;h.P[use,2]=mid[2]+(T[:,2]-mid[2])*f
    # light: the same direction where they meet
    T=h.P[use];n=np.stack([L(b.N[R][:,i]) for i in range(3)],-1);n=np.where((b.N[R][:,1]>.6).any()&(n[:,1:2]>.5),h.N[use],n)
    q=h.N[use]*(1-k[:,None]*.8)+n*k[:,None]*.8;h.N[use]=q/np.linalg.norm(q,axis=1,keepdims=True)
    # colour: what the clothes' neck is painted with
    pic=np.asarray(h.pic('head').convert('RGB'),'float32')/255;S=len(pic)
    M=spread(h,h.I[0],h.P.astype('float32'),S,lambda p:p[:,1].min()<1.62 and p[:,1].min()>1.3)
    T=np.nan_to_num(M,nan=9.);y=T[...,1]-L(b.P[R][:,1]);d=lin(L(look))/.343
    Y,X=np.mgrid[0:S,0:S]/S
    part=((X<.225)&(Y>.595)&((Y>.64)|(X<.10)))|((X<.36)&(Y>.84)) # the mouth and the eye
    front=ss(.05,.075,T[...,2]-mid[2])                            # not the chin
    k=np.where(np.isnan(M[...,0])|part,0,ss(.07,.012,y)*(1-front*ss(.02,.05,y)))
    if not chin:k=k*(1-ss(0,.03,T[...,2]-mid[2]))
    # the skin of the body takes after the neck, not the other way round
    here=(k>.3)&(y>0)
    h.H['skin']=[round(float(v),3) for v in srgb(np.median(lin(pic[here]),0)/np.median(d[here])/.95)]
    print('skin',h.H['skin'])
    k=k[...,None]
    want=srgb(lin(np.array(h.H['skin']))[None,None]*d[...,None]*.95)
    fine=pic-np.stack([blur(pic[...,i],6) for i in range(3)],-1)
    h.put('head',Image.fromarray((np.clip(pic*(1-k)+(want+fine*.5)*k,0,1)*255).astype('uint8')))
    h.save()
def feet():
    b=File('people/swimf.js')
    for name,keep in(('body',.3),('body_normal',.4)):
        im=np.asarray(b.pic(name),'float32')/255;S=im.shape[0];M=spread(b,b.I[1],b.P.astype('float32'),S,lambda p:p[:,1].max()<.2)
        k=ss(.16,.1,np.nan_to_num(M[...,1],nan=9.))[...,None]
        flat=np.stack([np.full((S,S),np.nanmedian(np.where(np.isnan(M[...,1]),np.nan,im[...,i]))) for i in range(3)],-1)
        out=im.copy();c=im[...,:3];c2=flat+(c-flat)*keep
        if name=='body':c2=np.maximum(c2,flat*.93)
        out[...,:3]=c*(1-k)+c2*k
        b.put(name,Image.fromarray((np.clip(out,0,1)*255).astype('uint8')))
    b.save()
def barnaby():
    h=File('people/abel.js');h.a[0]='barnaby'
    c=np.asarray(h.pic('head').convert('RGB'),'float32')/255;S=len(c);y,x=np.mgrid[0:S,0:S]/S
    part=((x<.225)&(y>.595)&((y>.64)|(x<.10)))|((x<.36)&(y>.84))
    L=c@np.array([.3,.59,.11],'float32');sat=(c.max(2)-c.min(2))/np.maximum(c.max(2),.01)
    face=np.hypot((x-.5)/.215,(y-.40)/.2)<1
    ear=ss(1.25,1.,np.hypot((np.abs(x-.5)-.262)/.055,(y-.355)/.075))
    hair=ss(.45,.25,blur(L,4))*~face*~part*(y<.5)*(1-ear)
    rim=ss(.5,.3,blur(L,3))*(ear>0)*(ss(.31,.295,y)+ss(.29,.305,np.abs(x-.5))*(y<.42)).clip(0,1) # the hair right round the ear
    lip=np.exp(-((x-.5)/.085)**4-((y-.382)/.026)**4)*ss(.6,.42,blur(L,4))
    brow=(np.exp(-((np.abs(x-.5)-.068)/.045)**4-((y-.262)/.02)**4))*ss(.48,.34,blur(L,1.5))
    k=np.clip(hair+rim+.9*lip+.6*brow,0,1)[...,None]
    gray=np.clip(L*1.5+.22+.12*lip,0,1)[...,None]*np.array([.94,.92,.89])
    tan=c*np.array([.94,.89,.86])
    out=np.where(part[...,None],c,tan*(1-k)+gray*k)
    h.put('head',Image.fromarray((np.clip(out,0,1)*255).astype('uint8')),84)
    h.H['skin']=[round(a*b,3) for a,b in zip(h.H['skin'],(.94,.89,.86))];h.H['suit']='swimm'
    h.save('people/barnaby.js');neck('barnaby','swimm',False)
{'neck':neck,'feet':feet,'barnaby':barnaby}[sys.argv[1]]()
