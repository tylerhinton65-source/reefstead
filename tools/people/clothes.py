# the colonists' own clothes: SRC=p/ OUT=n/ python3 clothes.py. How solid a dot is says what it is, as on the suit (heads.py):
# 1 as painted, .85 the main colour, .7 the second colour, .55 skin
from heads import *
def hue(c):
    r,g,b=c[...,0],c[...,1],c[...,2];mx=c.max(2);s=(mx-c.min(2))/(mx+.001);return r,g,b,mx,s
def isskin(c):
    r,g,b,mx,s=hue(c);return blur(((r-b>.10)&(r>g)&(g>b)&(mx>.45)&(s>.15)&(s<.62)).astype('float32'),2)>.5
def even(L,m,k=1.5,to=.62,far=60):
    # the same middle gray everywhere, with the folds left in
    w=m.astype('float32');n=blur(L*w,far)/np.maximum(blur(w,far),.02);return np.clip(to+(L-(n*.5+L[m].mean()*.5))*k,.12,.97)
def put(n,c,suit,trim,skin,ks=1.5,kt=1.4):
    L=lum(c)[...,0];a=np.ones_like(L);out=c.copy()
    for m,v,k in((suit,.85,ks),(trim,.70,kt)):
        if m.any():out[m]=even(L,m,k)[m][:,None];a[m]=v
    out[skin]=np.clip(.66+(L-L[skin].mean())*1.15,0,1)[skin][:,None];a[skin]=.55
    im(np.dstack([out,a])).save(O+n+'_body.webp',quality=84,method=6,exact=True)
def nrm(n,av,flat=None,N=None):
    q=np.asarray((im(N) if N is not None else Image.open(P+av+'__body_normal.png').convert('RGB')).resize((512,512),Image.LANCZOS),'float32')/255
    if flat is not None:
        m=np.asarray(im(flat.astype('float32')).resize((512,512)),'float32')[...,None]/255;q=q*(1-m)+m*np.array([.5,.5,1.],'float32')
    im(q).save(O+n+'_body_normal.webp',quality=82,method=6)
def box(a,b,A,B):return(x>a)&(x<A)&(y>b)&(y<B)
no=np.zeros((1024,1024),bool)
def patch(c,a,b,A,B,r=70,seed=1):
    # paint over a print: what is around it, smoothed in, plus the weave
    m=blur(box(a,b,A,B).astype('float32'),6)[...,None];rng=np.random.default_rng(seed);w=(1-box(a-.01,b-.01,A+.01,B+.01)).astype('float32')*(L0(c)>.04)
    f=np.dstack([blur(c[...,i]*w,r) for i in range(3)])/np.maximum(blur(w,r),.004)[...,None];hf=c-blur(c,5)
    return c*(1-m)+m*(f+rng.normal(0,.012,c.shape[:2])[...,None])
def weave(c,a,b,A,B,up):
    # paint over a shadow: the light of what is around it, and the folds and weave from further up the same cloth
    m=blur(box(a,b,A,B).astype('float32'),13)[...,None];w=(1-box(a-.03,b-.03,A+.03,B+.03)).astype('float32')*(L0(c)>.04)
    f=np.dstack([blur(c[...,i]*w,60) for i in range(3)])/np.maximum(blur(w,60),.004)[...,None];hf=np.roll(c-blur(c,24),int(up*1024),0)
    return c*(1-m)+m*(f+hf)
L0=lambda c:lum(c)[...,0]
def tee():
    c=rd('Male_Adult_06__body_color');r,g,b,mx,s=hue(c);shirt=blur(((r>2.0*g)&(r>.18)).astype('float32'),1.5)>.5;sk=isskin(c)&(y>.70)&~shirt;put('teem',c,shirt,no,sk,1.7);nrm('teem','Male_Adult_06')
    c=rd('Female_Adult_08__body_color');shirt=box(.33,0,.67,.775);c=patch(c,.415,.47,.585,.63);c=weave(c,.425,.285,.59,.41,.135);sk=isskin(c)&~shirt&((y<.55)&((x<.35)|(x>.65)))&~((y<.31)&(x>.17)&(x<.83));put('teef',c,shirt&(L0(c)>.13),no,sk|(((y>.27)&(y<.53))&((x<.33)|(x>.67))&(mx_(c)>.1)),1.6);nrm('teef','Female_Adult_08')
mx_=lambda c:c.max(2)
def hood():
    c=rd('Male_Adult_20__body_color');sk=isskin(c)&(y>.68);shoe=(y>.68)&(((x>.22)&(x<.42))|((x>.58)&(x<.78)))&~box(.325,.6,.675,.77);jean=((x<.31)|(x>.69))&(y<.445);h=~sk&~jean&~shoe&((y>.445)|box(.31,0,.69,1))&~((y>.68)&((x<.3)|(x>.7)))|(box(.305,.765,.695,.95)&(np.abs(x-.5)<.2-np.clip(y-.84,0,1)*.9))
    h=h&~(((x<.30)|(x>.70))&(y>.72));put('hoodm',c,h,no,sk,2.4);nrm('hoodm','Male_Adult_20')
    c=rd('Female_Adult_12__body_color');r,g,b,mx,s=hue(c);c=patch(c,.52,.54,.645,.67);r,g,b,mx,s=hue(c);jac=box(.31,0,.69,1)&(y<.82)|((y>.27)&(y<.515));jac&=~((y>.48)&((x<.30)|(x>.70)));sk=isskin(c);gr=blur(((g>1.5*r)&(g>1.25*b)&(g>.2)).astype('float32'),1)>.45
    lin=box(.27,.80,.73,1);put('hoodf',c,(jac|lin)&~sk&~gr&(mx<.5),gr&(jac|lin),sk,2.4);nrm('hoodf','Female_Adult_12')
def bed():
    c=rd('Medical_Male_04__body_color');r,g,b,mx,s=hue(c);gr=blur(((g>1.35*r)&(g>.12)).astype('float32'),1.5)>.5;sk=isskin(c)&(y>.55)&~gr;shoe=(y>.69)&(((x>.2)&(x<.42))|((x>.58)&(x<.8)))&~sk&~gr;put('bedm',c,gr,shoe,sk,1.7);nrm('bedm','Medical_Male_04')
    c=rd('Medical_Female_01__body_color');r,g,b,mx,s=hue(c);bl=blur(((b>r*1.15)&(mx>.1)).astype('float32'),1.5)>.5;sk=isskin(c)&((y<.55)|(box(.45,.38,.55,.5)));sk|=((y>.29)&(y<.52)&((x<.29)|(x>.71))&(mx>.2)&(s>.2));shoe=(y<.30)&((x<.33)|(x>.67))&~sk;w=(mx>.3)&~sk&~bl&~shoe;put('bedf',c,w,bl|shoe,sk,1.6);nrm('bedf','Medical_Female_01')
def swim():
    rng=np.random.default_rng(3)
    for n,av,B in(('swimm','Sports_Male_01',(.425,.82,.575,.995)),('swimf','Sports_Female_01',(.33,.845,.67,.99))):
        c=rd(av+'__body_color');a,b0,A,B1=B;f=n[-1]=='f';big=box(a-.01,b0-.01,A+.01,B1+.01);top=no;N=None
        if f:  # everything above the waist is somebody else's, in a tank top
            m=abs(x-.5);leg=((y>.52)&(m>.17))|((y<.30)&(m>.17)&(m<.295));t2=rd('Sports_Female_02__body_color');c=np.where(leg[...,None],c,t2)
            top=box(.31,0,.69,.83)&~isskin(c)&(mx_(c)>.1);cover=(y>.52)&(y<.70)&(m>.17)
            N=np.where(leg[...,None],rd(av+'__body_normal'),rd('Sports_Female_02__body_normal'))
        else:cover=(y>.034)&(y<.145)&((x<.31)|(x>.69))
        # plain skin wherever the shorts are: nothing to see
        sm=np.median(c[(mx_(c)>.5)&(((y>.3)&(y<.5)) if f else (y>.3))],0);m=blur(cover.astype('float32'),6)[...,None];c=c*(1-m)+sm*m
        t=np.clip((y-b0)/(B1-b0),0,1);u=((x-a)/(A-a)*2)%1;fold=np.sin(u*23+np.sin(t*5+u*9))*.012+blur(rng.normal(0,1,(1024,1024)).astype('float32')*.5+.5,5)*.12-.06
        g=.62+fold+rng.normal(0,.010,(1024,1024))
        g=np.where(t<.10,g-.05,g);g=np.where((abs(t-.10)<.012)|(abs(t-.955)<.008),g-.16,g);g=np.where((abs(u-.5)<.006)&(t>.1)&(t<.45),g-.13,g)
        stripe=big&(((u<.075)|(u>.925))&(t>.1))
        c[big]=g[big][:,None];sk=~big&~top&(mx_(c)>.02);put(n,c,big&~stripe,stripe,sk,1.0,1.0)
        if f:  # the tank top keeps its own folds
            q=np.asarray(Image.open(O+n+'_body.webp').convert('RGBA'),'float32')/255;q=q.copy();q[top,:3]=even(L0(c),top,1.5,far=18)[top][:,None];q[top,3]=.70;G=L0(c);e=(ss(.40,.43,x)*ss(.60,.57,x)*ss(.15,.18,y)*ss(.31,.295,y)*top)[...,None];q[...,:3]=q[...,:3]*(1-e)+e*(.60+(G-blur(G,5))*1.5)[...,None];im(q).save(O+n+'_body.webp',quality=84,method=6,exact=True)
        nrm(n,av,big|(m[...,0]>.4),N)
def necks():
    # which parts of a head's picture are skin: hair that hangs down doesn't go with the clothes
    for n,a in dict(teem='Male_Adult_06',hoodm='Male_Adult_20',bedm='Medical_Male_04',swimm='Sports_Male_01',teef='Female_Adult_08',hoodf='Female_Adult_12',bedf='Medical_Female_01',top='Sports_Female_02').items():
        m=blur(isskin(rd(a+'__head_color')).astype('float32'),4)[8::16,8::16]>.3;open(O+'skin_'+n+'.txt','w').write(''.join('01'[int(v)] for v in m.ravel()))
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:
        for f in[e.submit(k) for k in(tee,hood,bed,swim,necks)]:f.result()
