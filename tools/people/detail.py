# The women's clothes and skin get what the men's pictures have by themselves: seams, hems, pockets, folds, and skin that isn't one flat color.
# (Tyler, Jan 2 2027: "the men look more detailed than the women in some cases")
# Runs on finished files, after pack.js: SRC=before/ OUT=after/ python3 detail.py [names]. It needs numpy and Pillow.
# Every dot of a picture knows its place on the body, so a seam or a knee is put where it sits in the world, in metres: x to her left, y up, z ahead.
# `H` is how far something stands out, in millimetres, and ends up in the bump picture. `G` makes the picture lighter or darker.
import re,json,base64,io,os,sys
import numpy as np
from PIL import Image,ImageFilter
SRC=os.environ.get('SRC','before/');OUT=os.environ.get('OUT','after/');S=1024
ALL=['tankf','shortsf','gymf','dressf','easyf','logof','activef','teef','hoodf','bedf','swimf']
def ss(a,b,x):
    x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def bump(d,w):return np.exp(-(d/w)**2)
def blur(a,r):return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),'float32')/255
def noise(p,seed=1):
    # soft random hills over places in space, 0 to 1
    i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);o=0
    def h(a):
        n=(a[...,0]*374761393+a[...,1]*668265263+a[...,2]*2147483647+seed*974634777)&0xffffffff
        n=((n^(n>>13))*1274126177)&0xffffffff;return((n^(n>>16))&0xffff)/65535.
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
                o=o+w*h(i+np.array([a,b,c]))
    return o.astype('float32')
def load(n):
    s=open(SRC+n+'.js').read();i=s.index('CAST.got(');H=json.JSONDecoder().raw_decode(s,s.index('{',i))[0];m=re.search(r'[\]}],"([A-Za-z0-9+/=]{2000,})",\{"',s[i:]);d=base64.b64decode(m.group(1));N=H['n'];at=0
    def take(t,k):
        nonlocal at
        r=np.frombuffer(d,t,k,at);at+=-(-r.nbytes//4)*4;return r
    P=take('<i2',N*3).reshape(-1,3)/8192.;take('i1',N*3);U=take('<f4',N*2).reshape(-1,2);take('u1',N*4);take('u1',N*4);I=np.concatenate([take('<u2',k) for k in H['i']]).reshape(-1,3)
    pic={k:Image.open(io.BytesIO(base64.b64decode(b))) for k,b in re.findall(r'"(body|body_normal)":"data:image/webp;base64,([A-Za-z0-9+/=]+)"',s)}
    return s,H,P,U,I,pic
def places(P,U,I):
    at=np.full((S,S,3),np.nan,'float32')
    for t in I:
        u=np.c_[U[t,0]*S-.5,(1-U[t,1])*S-.5];a=np.maximum(np.floor(u.min(0))-3,0).astype(int);b=np.minimum(np.ceil(u.max(0))+4,S).astype(int)
        if(b<=a).any():continue
        X,Y=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1]));D=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(D)<1e-6:continue
        k=((u[1,1]-u[2,1])*(X-u[2,0])+(u[2,0]-u[1,0])*(Y-u[2,1]))/D;l=((u[2,1]-u[0,1])*(X-u[2,0])+(u[0,0]-u[2,0])*(Y-u[2,1]))/D;m=1-k-l
        inn=(k>-1e-3)&(l>-1e-3)&(m>-1e-3);near=(k>-.12)&(l>-.12)&(m>-.12);z=at[a[1]:b[1],a[0]:b[0]];w=inn|(near&np.isnan(z[...,0]));z[w]=(k[...,None]*P[t[0]]+l[...,None]*P[t[1]]+m[...,None]*P[t[2]])[w]
    return at
def one(n):
    s,Hd,P,U,I,pic=load(n);at=places(P,U,I);on=~np.isnan(at[...,0]);p=np.nan_to_num(at,nan=9.);x,y,z=p[...,0],p[...,1],p[...,2];ax=abs(x)
    c=np.asarray(pic['body'].convert('RGBA'),'float32')/255;N=np.asarray(pic['body_normal'].convert('RGB').resize((S,S),Image.BICUBIC),'float32')/255;a=c[...,3]
    B={b[0]:np.array(b[2]) for b in Hd['b']};H=np.zeros((S,S),'float32');G=np.ones((S,S),'float32')
    skin=on&(a<.625)&(a>.4);low=on&(a>=.625)&(a<.775);up=on&(a>=.775)&(a<.925)
    if n in('teef','hoodf'):low=on&(a>.925)&(y<1.0)&(y>.12) # jeans as painted
    leg=(y<.95)&(ax<.3);kn=B['L_Calf'];hip=B['L_Thigh'];ft=B['L_Foot']
    t=np.clip((hip[1]-y)/(hip[1]-kn[1]),0,1);t2=np.clip((kn[1]-y)/(kn[1]-ft[1]),0,1)
    cx=hip[0]+(kn[0]-hip[0])*t+(ft[0]-kn[0])*t2;cz=hip[2]+(kn[2]-hip[2])*t+(ft[2]-kn[2])*t2
    th=np.arctan2(ax-cx,z-cz);r=np.hypot(ax-cx,z-cz)                     # round the leg: 0 in front, a quarter turn on the outside
    el=B['L_Forearm'];sh=B['L_UpperArm'];wr=B['L_Hand'];q=np.stack([ax,y,z],-1)
    def along(A,Z):
        d=Z-A;l=np.linalg.norm(d);d=d/l;v=q-A;k=v@d;return k/l,np.linalg.norm(v-k[...,None]*d,axis=-1)
    u1,r1=along(sh,el);u2,r2=along(el,wr);arm=(ax>.17)&(y>.9);fore=arm&(u2>0)&(u2<1.02)&(r2<.08)
    def seam(m,d,w=.0035,h=1.,dark=.30,stitch=0):
        # a groove, with the cloth rolled up a little beside it, and a stitched line next to that
        nonlocal H,G
        k=m.astype('float32')
        H+=k*(-h*bump(d,w)+.45*h*bump(abs(d)-w*2,w));G*=1-k*dark*bump(d,w*.85)
        if stitch:
            for o in(stitch,):G*=1-k*.16*bump(abs(d)-o,w*.5)
    # ---- skin: mottled, warmer and darker at knees and elbows, with the muscles under it and a few freckles ----
    f=.5*noise(p*34,2)+.3*noise(p*90,3)+.2*noise(p*210,4)-.5;sk=blur(skin.astype('float32'),1.5)*skin
    G*=1+sk*(.17*f+.05*(noise(p*9,5)-.5));H+=sk*(.10*(noise(p*400,6)-.5)+.25*(noise(p*55,7)-.5))
    fr=noise(p*260,8);G*=1-sk*.16*ss(.90,.97,fr)*ss(.45,.75,noise(p*14,9))
    L=sk*leg;dy=y-kn[1]-.012
    cap=np.exp(-((dy/.036)**2+(th/.62)**2))*(abs(th)<1.6)                 # the kneecap, with a hollow on each side and a crease below
    G*=1-L*(.13*np.exp(-((dy/.055)**2+(th/.8)**2)));H+=L*1.5*(2.6*cap-1.3*np.exp(-((dy/.03)**2+((abs(th)-.95)/.28)**2))-1.0*np.exp(-(((dy+.052)/.010)**2+(th/.55)**2)))
    G*=1-L*.09*np.exp(-((dy/.018)**2+((abs(th)-3.0)/.7)**2));H-=L*1.0*np.exp(-((dy/.006)**2+((abs(th)-3.1)/.8)**2)) # the crease behind it
    H+=L*(y<kn[1]-.05)*(1.5*bump(th-.10,.16)*ss(.12,.25,t2)*ss(.98,.8,t2)+2.2*np.exp(-(((t2-.28)/.17)**2+((abs(th)-2.75)/.34)**2))) # shin and calf
    H+=L*(y>kn[1]+.05)*1.5*(np.exp(-(((t-.84)/.085)**2+((th+.62)/.33)**2))+.8*np.exp(-(((t-.78)/.10)**2+((th-.75)/.33)**2))) # above the knee
    G*=1+L*(.06*bump(th-.10,.3)*(y<kn[1]-.06)-.07*ss(1.5,3.1,abs(th)))
    A=sk*arm;e=np.exp(-(u2*.24/.030)**2)
    back=ss(.0,.035,el[2]-z)
    G*=1-A*e*.12*back;H+=A*e*(back*(.8*np.sin((u2*.24)*900)*ss(.2,.9,noise(p*120,11)))) # wrinkles on the elbow
    vein=abs(noise(p*np.array([26,26,26])+noise(p*40,13)[...,None]*.7,12)-.5);H+=A*(u2>.25)*.25*bump(vein,.03);G*=1-A*(u2>.25)*.035*bump(vein,.03)
    # ---- cloth: folds that fan out from where it is pulled, and the weave ----
    fold=lambda q,k,sd:(1-abs(2*noise(q,sd)-1))**2*k
    warp=np.stack([noise(p*12,28),noise(p*12,35),noise(p*12,36)],-1);wide=np.stack([ax*30,y*16,z*26],-1)+warp*2.2
    cl=(low|up)&(a<.925);G*=1+cl*.05*(noise(p*500,21)-.5)
    yt=np.percentile(y[low],99.5) if low.any() else 1.
    yb=np.percentile(y[low],.6) if low.any() else 0.
    if n in('tankf','shortsf','activef'): # shorts
        w=.034;d=(ax-cx);out=abs(th-1.45)*r;fr=np.arctan2(ax+.02,y-(hip[1]-.055))
        H+=low*(y<yt-w)*1.7*(2.0*ss(.16,.03,np.hypot(ax,(y-(hip[1]-.07))))*np.sin(fr*13+4*noise(p*18,22))*ss(0.,.02,ax)+fold(wide,2.2,23))
        G*=1+low*.20*(fold(wide,1.,23)-.35)+low*.09*ss(.16,.03,np.hypot(ax,(y-(hip[1]-.07))))*np.sin(fr*13+4*noise(p*18,22))*ss(0.,.02,ax)
        seam(low,y-(yt-w),.0035,1.3,.34);H+=low*(y>yt-w)*.9
        seam(low&(y<yb+.05),y-(yb+.017),.0032,1.0,.30)
        seam(low&(z>-.02)&(y<yt-w),ax,.0035,1.2,.3);seam(low&(z<=-.02)&(y<yt-w),ax,.0035,1.2,.3)
        if n=='activef':
            H+=low*(y>yt-w)*.8*np.sin(np.arctan2(x,z)*64)
            for k in(-1,1): # the ends of a drawstring
                sx=.012*k+.010*k*np.clip((yt-w*.5-y)/.07,0,1);st=low&(z>0)&(y<yt-w*.45)&(y>yt-w*.5-.075+.008*k);d2=abs(x-sx);H+=st*2.6*bump(d2,.0045);c[...,:3]=np.where((st&(d2<.0045))[...,None],.90,c[...,:3]);a=np.where(st&(d2<.0045),1.,a)
        else: # denim: pockets in front and behind, a fly, a button and belt loops
            fp=low&(z>0)&(y<yt-w)&(y>yt-w-.07);seam(fp,((ax-.155)**2+(y-(yt-w))**2)**.5-.062,.0035,1.4,.36)
            fly=low&(z>0)&(y<yt-w)&(y>yt-w-.085);seam(fly,np.where(x>0,abs(x-.024-.10*np.clip((yt-w-.05-y),0,1)*-1),9),.003,.9,.28)
            bu=low&(z>0);d2=np.hypot(x,y-(yt-w/2));H+=bu*2.0*ss(.0085,.006,d2);c[...,:3]=np.where((bu&(d2<.0075))[...,None],np.array([.62,.55,.42]),c[...,:3]);a=np.where(bu&(d2<.0075),1.,a)
            bk=low&(z<0);qx=abs(ax-.082)-.046;qy=np.maximum((yt-w-.118+.12*abs(ax-.082)*-1+.006)-y,y-(yt-w-.030));e2=np.maximum(qx,qy);seam(bk&(y<yt-w),e2,.0035,1.5,.36);H+=bk*.8*ss(.002,-.002,e2);seam(bk&(e2<0),y-(yt-w-.046),.003,.7,.25)
            for v in(.0,.55,1.25,1.9,2.6):H+=low*(y>yt-w-.004)*(y<yt-.002)*1.8*ss(.0075,.005,abs(abs(np.arctan2(x,z))-v)*.15)*(v>0)
            G*=1+low*.16*ss(.25,.75,noise(p*13,31))*ss(.02,.09,z)-low*.06;seam(low,out,.0035,1.2,.32)
            G*=1+low*.22*ss(yb+.012,yb,y)*noise(p*420,33)
    elif n in('gymf','easyf','logof'): # leggings: a high waistband, a panel down the side, a pocket, and wrinkles behind the knee and at the ankle
        w=.062;seam(low,y-(yt-w),.003,1.1,.32);seam(low,y-(yt-.006),.0025,.6,.2)
        sd=(th-1.15-.35*np.sin((y-.5)*5.5))*r;seam(low&(y<yt-w),np.where(abs(th)<2.4,sd,9),.0026,1.1,.36);s2=(th-2.25+.25*np.sin((y-.35)*5.5))*r;seam(low&(y<yt-w),np.where(th>.8,s2,9),.0026,1.1,.36)
        pan=low&(y<yt-w)&(sd>0)&(s2<0)&(th>.3);G*=1+pan*.42;H+=pan*.28*np.sin(y*2200)*np.sin(th*r*2200)
        pk=pan&(y>.69)&(y<.80);seam(pan,y-.80,.0028,1.3,.4);seam(pan&(y<.80),y-.665,.0024,.7,.25)
        wr1=np.exp(-((y-kn[1]-.005)/.05)**2)*ss(1.1,2.6,abs(th));wr2=ss(yb+.11,yb+.03,y)
        H+=low*(wr1*2.0+wr2*1.3+.35)*(fold(np.stack([th*1.6,y*62,0*y],-1)+noise(p*20,24)[...,None]*.8,1.,25)-.3)*1.5
        G*=1+low*.14*((wr1+.7*wr2)*(fold(np.stack([th*1.6,y*62,0*y],-1)+noise(p*20,24)[...,None]*.8,1.,25)-.35))
        H+=low*(1.8*np.exp(-(((y-kn[1]-.012)/.036)**2+(th/.62)**2))*(abs(th)<1.6)+1.6*np.exp(-(((t2-.28)/.17)**2+((abs(th)-2.75)/.34)**2)))
        G*=1+low*(.12*bump(th-.1,.55)-.10*ss(1.4,3.1,abs(th)))
        seam(low,y-(yb+.016),.0026,.9,.3);seam(low&(y<yt-w)&(z>0),ax,.0026,.8,.25)
    elif n=='dressf': # the skirt: a belt line, pleats that fall, and a stitched hem
        an=np.arctan2(x,z);pl=np.sin(an*17+1.2*noise(np.stack([an*2,y*3,0*y],-1),26));H+=low*3.0*pl*ss(yt-.02,yt-.16,y);G*=1+low*.11*pl*ss(yt-.02,yt-.16,y)
        seam(low,y-(yb+.020),.003,1.,.28);seam(low,y-(yt-.030),.0032,1.3,.34);H+=low*(y>yt-.030)*1.2
        for k in range(3):H+=low*(y>yt-.030)*.5*bump(y-(yt-.008-.008*k),.002)
    elif n in('teef','hoodf'):
        sd=(th-1.5)*r;seam(low&(y<.95),np.where(th>0,sd,9),.003,.9,.22);G*=1+low*.08*(noise(p*16,27)-.5)
    # ---- tops ----
    if n in('tankf','gymf','dressf','activef'):
        side=np.arctan2(ax,z+.02);sd=(side-1.18-.55*np.clip((y-1.12)/.2,-1,1)**2)*.13
        pan=up&(y<1.30)&(y>.80);seam(pan,np.where(side<1.9,sd,9),.0028,1.1,.30);s2=(side-2.05)*.13;seam(pan,np.where(side>1.5,s2,9),.0028,1.1,.30)
        in1=ss(-.003,.003,sd)*ss(.003,-.003,s2)*pan;G*=1-in1*(.26 if n in('gymf','activef') else .10);H+=in1*.25*np.sin(y*2000)*np.sin(side*260)
        yh=np.percentile(y[up],.8);seam(up,y-(yh+.018),.0028,1.0,.28,.006)
        fl=fold(np.stack([x*9,y*40-np.sqrt(x*x+.006)*46,z*9],-1)+warp*.9,1.,29);k=.35+.9*np.exp(-((y-1.07)/.09)**2);H+=up*1.6*k*(fl-.35);G*=1+up*.10*k*(fl-.35)
        if n in('activef','gymf'): # a small print on the chest: a wave in a ring
            bx=x-.062;by=y-1.275;R=np.hypot(bx,by);m=up&(z>0)&(((abs(R-.0155)<.0022))|((R<.014)&(abs(by+.001-.0035*np.sin(bx*330))<.0022)));c[...,:3]=np.where(m[...,None],.93,c[...,:3]);a=np.where(m,1.,a)
    if n in('easyf','shortsf','logof','teef'):
        yh=np.percentile(y[up],.8);seam(up&~arm,y-(yh+.018),.0028,1.0,.28,.006);seam(up,np.where(arm|(ax>.13),(u1-np.percentile(u1[up&arm],98)+.06)*.27,9),.0028,1.,.28)
        seam(up&(y>1.30),np.where(ax<.2,ax-.142-.10*(y-1.38),9),.0028,1.0,.28)
        fl=fold(np.stack([x*9,y*40-np.sqrt(x*x+.006)*46,z*9],-1)+warp*.9,1.,29);k=.3+.8*np.exp(-((y-1.07)/.09)**2);H+=up*1.3*k*(fl-.35);G*=1+up*.07*k*(fl-.35)
        if n in('easyf','shortsf'): # a small pocket on the chest
            e2=np.maximum(abs(x-.068)-.026,np.maximum(1.222+.35*(-abs(x-.068)+.026)*.45-.006-y,y-1.283));m=up&(z>0);seam(m,e2,.0024,1.1,.17);H+=m*.7*ss(.002,-.002,e2);seam(m&(e2<0),y-1.272,.0022,.7,.12)
    # a watch on the left wrist, like the men's, for those with bare arms
    if n in('tankf','activef','shortsf','gymf'):
        b=fore&(x>0);d=(u2-.90)*.24;band=b&(abs(d)<.0095);c[...,:3]=np.where(band[...,None],np.array([.085,.09,.10])*(1+.25*np.sin(d*2400))[...,None],c[...,:3]);a=np.where(band,1.,a);H+=b*2.2*ss(.0105,.0085,abs(d));G=np.where(band,1.,G);G*=1-b*~band*.25*ss(.018,.0095,abs(d))
        # the face of it is on the back of the hand's side
        v=q-wr;hb=b&(r2>0);top=place_back(q,b,B)
        if top is not None:
            D=np.linalg.norm(q-top,axis=-1);m=b&(D<.0165);c[...,:3]=np.where(m[...,None],np.where((D<.0125)[...,None],np.array([.10,.17,.20]),np.array([.72,.74,.76])),c[...,:3]);hand=m&(D<.011)&((abs(q[...,1]-top[1])<.0016)|(abs(q[...,0]-top[0])<.0013));c[...,:3]=np.where(hand[...,None],.9,c[...,:3]);a=np.where(m,1.,a);H+=b*2.5*ss(.0175,.015,D)
    G=np.where(on,G,1.);H=np.where(on,H,0.)
    c[...,:3]=np.clip(c[...,:3]*G[...,None],0,1);c[...,3]=a
    # the bump picture: how steep H is, along the picture, in metres
    def grad(f,axis):
        g=(np.roll(f,-1,axis)-np.roll(f,1,axis))/2;ok=on&np.roll(on,-1,axis)&np.roll(on,1,axis);return np.where(ok,g,0)
    px=[np.sqrt(sum(grad(p[...,e],ax_)**2 for e in range(3))) for ax_ in(1,0)];px=[np.where((v>2e-4)&(v<.02),v,1e9) for v in px]
    gx=np.clip(grad(H,1)*.001/px[0],-1.2,1.2);gy=np.clip(grad(H,0)*.001/px[1],-1.2,1.2)
    M=N*2-1;M[...,0]-=gx;M[...,1]+=gy;M/=np.linalg.norm(M,axis=-1,keepdims=True)+1e-6
    return s,c,M*.5+.5,at
def place_back(q,b,B):
    # the spot on the wrist that faces the way the back of the hand does: away from the palm, where the fingers' row is flat
    f1,f4,h=B.get('L_Finger1'),B.get('L_Finger4'),B['L_Hand']
    if f1 is None or f4 is None:return None
    n=np.cross(f1-h,f4-h);n/=np.linalg.norm(n);th=B.get('L_Finger0');
    el=B['L_Forearm'];d=(h-el)/np.linalg.norm(h-el);n-=d*(n@d);n/=np.linalg.norm(n)
    if n[0]<0:n=-n                                                          # the palms look at the legs
    w=el+(h-el)*.90;v=q-w;k=np.where(b&(abs(v@d)<.006),v@n,-9);i=np.unravel_index(k.argmax(),k.shape)
    return q[i] if k[i]>0 else None
def webp(a,mode,q):
    o=io.BytesIO();Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'),mode).save(o,'WEBP',quality=q,method=6,exact=True);return base64.b64encode(o.getvalue()).decode()
if __name__=='__main__':
    for n in sys.argv[1:] or ALL:
        s,c,M,_=one(n)
        for k,v in(('body',webp(c,'RGBA',84)),('body_normal',webp(M,'RGB',80))):s=re.sub(r'"%s":"data:image/webp;base64,[A-Za-z0-9+/=]+"'%k,lambda m:'"%s":"data:image/webp;base64,%s"'%(k,v),s)
        open(OUT+n+'.js','w').write(s);print(n,len(s)//1024,'KB')
