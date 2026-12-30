# the colonists' own clothes: SRC=p/ OUT=n/ python3 clothes.py. How solid a dot is says what it is, as on the suit (heads.py):
# 1 as painted, .85 the main colour, .7 the second colour, .55 skin
from heads import *
import os
LOGO=os.environ.get('LOGO','../../art/logo.webp')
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
    for n,av,B in(('swimm','Sports_Male_01',(.425,.82,.575,.995)),):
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
def swimsuit():
    # women: a plain, sporty two-piece swimsuit, painted on by where each dot of the picture sits on the body (w/n/swimf.json: DUMP=1 node pack.js swimf=...)
    import json
    from PIL import ImageDraw
    q=json.load(open(O+'swimf.json'));P=np.array(q['pos'],'float32').reshape(-1,3);U=np.array(q['uv']).reshape(-1,2);I=np.array(q['I']).reshape(-1,3);at=np.full((1024,1024,3),np.nan,'float32')
    for t in I:
        u=np.c_[U[t,0]*1024-.5,(1-U[t,1])*1024-.5];a=np.maximum(np.floor(u.min(0))-3,0).astype(int);b=np.minimum(np.ceil(u.max(0))+4,1024).astype(int)
        if (b<=a).any():continue
        X,Y=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1]));D=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(D)<1e-6:continue
        k=((u[1,1]-u[2,1])*(X-u[2,0])+(u[2,0]-u[1,0])*(Y-u[2,1]))/D;l=((u[2,1]-u[0,1])*(X-u[2,0])+(u[0,0]-u[2,0])*(Y-u[2,1]))/D;m=1-k-l
        inn=(k>-1e-3)&(l>-1e-3)&(m>-1e-3);near=(k>-.12)&(l>-.12)&(m>-.12);z=at[a[1]:b[1],a[0]:b[0]];w=inn|(near&np.isnan(z[...,0]));z[w]=(k[...,None]*P[t[0]]+l[...,None]*P[t[1]]+m[...,None]*P[t[2]])[w]
    X,Y,Z=[np.nan_to_num(at[...,i],nan=9) for i in range(3)];ax=abs(X);front=ss(-.05,-.01,Z);d=abs(x-.5)
    leg=np.where(Z>-.02,.815+ax*.62,.795+ax*.40)                              # the legs: an ordinary cut, and it covers the seat
    neck=front*(1.335+np.clip(ax/.055,0,3)**3*.03)+(1-front)*(1.27+np.clip(ax/.055,0,3)**3*.04) # a scoop in front and behind, up to the straps
    side=np.where(Y>1.27,.122-(Y-1.27)*.05,np.where(Y>1.19,.137-(Y-1.19)*.19,9))                                # the armholes, along the straps
    e=np.minimum(np.minimum((Y-leg)*.8,(neck-Y)*.35),side-ax);e=np.where((d<.24)&((y>.30)|(d<.17))|(y>.5),e,-1);e=np.where(X>8,-1,e)
    e=np.minimum(e,np.maximum(Y-1.135,.995-Y))                                # two pieces: a sports top down to under the ribs, and high bottoms
    c=rd('Sports_Female_01__body_color');cup=(y>.765)&(d<.22);old=(y>.52)&(y<.70)&(d>.17);cord=cup&(y<.8205);top=cup&(front>.5)&(Y>neck);suit=((e>0)|cup)&~cord&~top
    sm=np.median(c[(mx_(c)>.5)&(y>.3)&(y<.5)],0);m=blur(old.astype('float32'),6)[...,None];c=c*(1-m)+sm*m;c[cord|top]=sm # the old tie round the neck is skin now: the body is open under it
    rng=np.random.default_rng(11);g=.60+blur(rng.normal(0,1,(1024,1024)).astype('float32')*.5+.5,12)*.12-.06+rng.normal(0,.008,(1024,1024))
    side=suit&~cup&(ax>.098+(Y-1.07)**2*1.5)&(Y>.875)&(Y<1.19);c[suit]=g[suit][:,None]
    # the skin round the neck comes from the head and has no picture of its own: a strip, from the middle to the shoulder, carries the straps on (pack.js)
    strip=(y>.736)&(y<.760)&(x>.29)&(x<.71);to=(x-.31)/.38*.13;st=strip&(to>.078)&(to<.113);suit=(suit&~strip)|st;side&=~strip;c[strip]=sm;c[st]=.60
    put('swimf',c,suit&~side,side,~suit&(mx_(c)>.02),1.0,1.0);nrm('swimf','Sports_Female_01',suit|old|cord|top)
def summer():
    # a tank top or a T-shirt (.85) with shorts (.70) and sneakers, for men and women
    rng=np.random.default_rng(5);d=abs(x-.5)
    c=rd('Sports_Male_04__body_color');shirt=(d<.18)&(c[...,2]>c[...,0]*1.25)&(L0(c)>.015);sh=(d>.18)&(y<.196);sock=(d>.18)&(y>.43)&(y<.505)&~isskin(c);shoe=(d<.275)&(y>.80)&~isskin(c);sk=~shirt&~sh&~sock&~shoe&(mx_(c)>.3)
    lo=c.copy();lo[shirt]=lo[shirt]*1.6;put('tankm',lo,shirt,sh,sk,2.2,1.0);nrm('tankm','Sports_Male_04')
    c=rd('Male_Adult_01__body_color');sh=(d>.18)&(y<.25);shirt=(d<.178)&(y<.93)|(d>.18)&(y>.435)&(y<.625)&(c[...,0]-c[...,2]<.17);shoe=(d<.28)&(y>.70)&~shirt&~isskin(c);sk=~shirt&~sh&~shoe&(mx_(c)>.3)
    put('shortsm',c,shirt&(L0(c)>.02),sh&(L0(c)>.02),sk,.8,1.5);nrm('shortsm','Male_Adult_01')
    # women: the top of one, the legs of another, the sneakers of a third, and plain shorts (BOX in swim.js)
    for n,av in(('tankf','Sports_Female_02'),('shortsf','Female_Adult_17'),('gymf','Sports_Female_02'),('dressf','Sports_Female_02'),('easyf','Female_Adult_17'),('activef','Sports_Female_02')):
        tee=n in('shortsf','easyf');B=(.33,.885,.67,.995) if tee else (.33,.845,.67,.99);a,b0,A,B1=B;t2=rd(av+'__body_color');t2=patch(patch(t2,.522,.553,.567,.582,18),.572,.753,.622,.787,18) if tee else t2;leg=rd('Sports_Female_01__body_color');low=(y>.52)&(d>.17);foot=(y<.30)&(d>.17)&(d<.335)|(y<.11)&(d>.33)&(d<.35)
        r,g,b,mx,s=hue(t2);top=(d<.335)&(y<.86)&((g>r*1.12)|((y<.80)&(s<.22)&(mx>.12)))&~isskin(t2) if tee else box(.31,0,.69,.83)&~isskin(t2)&(mx_(t2)>.1)
        if tee:top=(blur(top.astype('float32'),2)>.5)|((d<.17)&(y>.74)&(y<.86));top&=(d<.235)&((y>.27)&(y<.53)|(d<.17))
        top&=~foot
        c=np.where(low[...,None],leg,t2);sn=rd('Female_Adult_12__body_color');hand=(d>.335)
        c=np.where(foot[...,None],sn,c);green=foot&(c[...,1]>c[...,0]*1.3)&(c[...,1]>c[...,2]*1.3);c[green]=(L0(c)[green]*.55+.45)[:,None];dark=foot&~isskin(sn);c[dark]=np.clip(.30+(L0(c)-blur(L0(c),7))[dark]*2.6+.55*ss(.0,.5,blur(L0(c),7))[dark]+.18,0,.95)[:,None]
        cover=low&(y<.70);sm=np.median(leg[(mx_(leg)>.5)&(y>.75)&low],0);m=blur(cover.astype('float32'),6)[...,None];c=c*(1-m)+sm*m
        big=box(a-.01,b0-.008,A+.01,B1+.008);t=np.clip((y-b0)/(B1-b0),0,1);u=((x-a)/(A-a)*2)%1
        q=.60+blur(rng.normal(0,1,(1024,1024)).astype('float32')*.5+.5,4)*.2-.1+rng.normal(0,.018,(1024,1024));q=q+.05*np.sin(u*60)*(t>.8)
        if n in('tankf','shortsf'):
            q=np.where((abs(t-.13)<.012)|(abs(t-.85)<.012),q-.14,q);q=np.where(t>.85,q+.08,q);q=np.where((abs(u-.5)<.005)&(t>.13)&(t<.5),q-.13,q)
            for k in(.22,.78):q=np.where((abs(t-.13-1.6*abs(u-k)*(1 if k<.5 else 1))<.014)&(abs(u-k)<.13)&(t>.13),q-.10,q)
        elif n in('gymf','easyf'): # smooth leggings with a wide waistband
            q=.60+blur(rng.normal(0,1,(1024,1024)).astype('float32')*.5+.5,9)*.14-.07+rng.normal(0,.010,(1024,1024));q=np.where(abs(t-.07)<.006,q-.12,q)
        elif n=='activef': # gym shorts: thin cloth, a gathered waistband, and a white stripe down each side
            q=.60+blur(rng.normal(0,1,(1024,1024)).astype('float32')*.5+.5,7)*.18-.09+rng.normal(0,.010,(1024,1024));q=np.where(t<.16,q+.04*np.sin(u*150),q);q=np.where((abs(t-.16)<.010)|(abs(t-.95)<.008),q-.12,q)
            line=big&((u<.05)|(u>.95))&(t>.16);q=np.where(line,.90,q)
        else: # a skirt that falls in soft folds, with a hem
            q=.60+.045*np.sin(u*40+np.sin(u*17)*1.5)*ss(.15,.8,t)+blur(rng.normal(0,1,(1024,1024)).astype('float32')*.5+.5,6)*.16-.08+rng.normal(0,.014,(1024,1024));q=np.where(abs(t-.95)<.008,q-.12,q)
        c[big]=q[big][:,None];ankle=foot&isskin(sn);c[foot&(y>.2445)]=sm;ankle|=foot&(y>.2445);sk=~big&~top&(~foot|ankle)&(mx_(c)>.02);put(n,c,top&~big,big&~line if n=='activef' else big,sk,1.5,1.0)
        if not tee: # the shadow her hair left on the back
            q=np.asarray(Image.open(O+n+'_body.webp').convert('RGBA'),'float32')/255;q=q.copy();G=L0(t2);e=(ss(.40,.43,x)*ss(.60,.57,x)*ss(.15,.18,y)*ss(.31,.295,y)*top)[...,None];q[...,:3]=q[...,:3]*(1-e)+e*(.60+(G-blur(G,5))*1.5)[...,None];im(q).save(O+n+'_body.webp',quality=84,method=6,exact=True)
        N=np.where(low[...,None],rd('Sports_Female_01__body_normal'),rd(av+'__body_normal'));N=np.where(foot[...,None],rd('Female_Adult_12__body_normal'),N);nrm(n,av,big|(m[...,0]>.4),N)
def legless():
    # a man's plain T-shirt, from somebody in jeans: the picture, and what on it is legs, shirt and skin
    c=rd('Male_Adult_16__body_color');c=patch(patch(c,.41,.52,.585,.75),.485,.415,.515,.445,20);r,g,b,mx,s=hue(c);d=abs(x-.5)
    leg=(d>.18)&(y<.432);shirt=((d<.18)&(y<.87)|(d>.18)&(y>.43)&(y<.60))&(b>r*1.15)&(mx>.03)&~leg;shirt=blur(shirt.astype('float32'),1.5)>.5;shirt|=(d>.18)&(y<.56)&~leg
    return c,leg,shirt,isskin(c)&(y>.55)&~shirt
def easy():
    # men: the T-shirt (.85) over sweatpants (.70). The legs were jeans: only their big folds stay, under a soft knit
    rng=np.random.default_rng(7);c,leg,shirt,sk=legless()
    L=L0(c);w=(leg&(L>.05)).astype('float32');f=lambda k:blur(L*w,k)/np.maximum(blur(w,k),.02)
    q=.60+np.clip((f(9)-f(50))*.9,-.10,.10)+blur(rng.normal(0,1,L.shape).astype('float32')*.5+.5,3)*.16-.08+rng.normal(0,.016,L.shape)
    rib=(y>.385)&leg;q=np.where(rib,q+.035*np.sin(x*1024*1.1),q);q=np.where(leg&(abs(y-.385)<.003),q-.10,q)
    L=np.where(leg,q,L);out=np.where(leg[...,None],L[...,None],c)
    put('easym',out,shirt,leg,sk,1.7,1.0);nrm('easym','Male_Adult_16',blur(leg.astype('float32'),3)*.65)
def active():
    # men: the same T-shirt over the gym shorts, bare legs and shoes of somebody else. Those legs are squeezed to SQ of their height, or they'd meet the sleeves
    SQ=.85;c,leg,shirt,sk=legless();d=abs(x-.5);foot=((y>.70)&(d>.175)&(d<.275)|(y>.872)&(d<.28))&~isskin(rd('Sports_Male_04__body_color'))
    def join(k,o):
        q=rd('Sports_Male_04__body_'+k);h=int(.507*1024);t=np.asarray(im(q[:h]).resize((1024,int(h*SQ)),Image.LANCZOS),'float32')/255;p=q.copy();p[:t.shape[0]]=t
        return np.where((leg|foot)[...,None],p,o)
    c=join('color',c);sh=leg&(y<.196*SQ);sock=leg&(y>.43*SQ)&~isskin(c);line=sh&(abs(d-.364)<.011);c[line]=.90
    sk=sk&~foot|leg&~sh&~sock&(mx_(c)>.05);put('activem',c,shirt&~foot,sh&~line,sk,1.7,1.0);nrm('activem','Male_Adult_16',None,join('normal',rd('Male_Adult_16__body_normal')))
def logo():
    # T-shirts with the game's own logo: easy, with a print on the chest. LOGO is art/logo.webp or a bigger one
    for n,W,cy in(('m',.175,.590),('f',.128,.586)):
        q=Image.open(O+'easy'+n+'_body.webp').convert('RGBA');l=Image.open(LOGO).convert('RGBA');w=int(W*1024);l=l.resize((w,int(w*l.height/l.width)),Image.LANCZOS)
        a=np.array(q);L=np.asarray(l).astype('float32');x0=512-w//2;y0=int(cy*1024)-l.height//2;m=L[...,3]>110;z=a[y0:y0+l.height,x0:x0+w];z[m,:3]=np.clip(L[m][:,:3]*.90,0,255);z[m,3]=255
        Image.fromarray(a).save(O+'logo'+n+'_body.webp',quality=88,method=6,exact=True);Image.open(O+'easy'+n+'_body_normal.webp').save(O+'logo'+n+'_body_normal.webp',quality=90,method=6)
def necks():
    # which parts of a head's picture are skin: hair that hangs down doesn't go with the clothes
    for n,a in dict(teem='Male_Adult_06',hoodm='Male_Adult_20',bedm='Medical_Male_04',swimm='Sports_Male_01',teef='Female_Adult_08',hoodf='Female_Adult_12',bedf='Medical_Female_01',top='Sports_Female_02',tankm='Sports_Male_04',shortsm='Male_Adult_01',shortsf='Female_Adult_17',easym='Male_Adult_16',swimf='Sports_Female_01').items():
        m=blur(isskin(rd(a+'__head_color')).astype('float32'),4)[8::16,8::16]>.3;open(O+'skin_'+n+'.txt','w').write(''.join('01'[int(v)] for v in m.ravel()))
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:
        for f in[e.submit(k) for k in(tee,hood,bed,swim,summer,easy,active,necks)]:f.result()
    logo()
