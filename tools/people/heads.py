# repaints the colonists, the bank teller and the boat dealer: SRC=p/ OUT=n/ python3 heads.py
# p/ holds the library's pictures, named <Avatar>__<picture>.png. See README.md
import numpy as np,json,os,sys
from PIL import Image,ImageFilter
from concurrent.futures import ProcessPoolExecutor
P=os.environ.get('SRC','p/');O=os.environ.get('OUT','n/')
WHO={'wren':'Business_Female_01','juno':'Female_Adult_12','otto':'Male_Adult_05','mara':'Pilot_Female_02','theo':'Male_Adult_16','ines':'Female_Adult_05','kofi':'Male_Adult_12',
 'yuki':'Female_Adult_03','samir':'Business_Male_05','freya':'Business_Female_02','bo':'Delivery_Male_01','teller':'Business_Female_04','dealer':'Male_Adult_03',
 'mason':'Male_Adult_01','diego':'Male_Adult_07','hailey':'Female_Adult_17','paige':'Female_Adult_08',
 'nell':'Business_Female_03','tess':'Female_Adult_01','ruth':'Female_Adult_02','clara':'Female_Adult_07','lani':'Female_Adult_11','greta':'Female_Adult_13',
 'robin':'Female_Adult_14','dolly':'Female_Party_01','marta':'Medical_Female_02','sylvie':'Sports_Female_02','felix':'Business_Male_01','owen':'Business_Male_03',
 'walt':'Business_Male_04','rico':'Business_Male_06','jonah':'Male_Adult_02','miles':'Male_Adult_04','brett':'Male_Adult_08','kip':'Male_Adult_11',
 'gus':'Male_Adult_13','colin':'Male_Adult_20','dean':'Sports_Male_01','wes':'Sports_Male_02','zeke':'Sports_Male_03','abel':'Medical_Male_03'}
def rd(f,m='RGB',s=1024):return np.asarray(Image.open(P+f+'.png').convert(m).resize((s,s),Image.LANCZOS),'float32')/255
def im(a):return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
def blur(a,r):return np.asarray(im(a).filter(ImageFilter.GaussianBlur(r)),'float32')/255
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
lum=lambda c:(c[...,:3]@np.array([.3,.59,.11],'float32'))[...,None]
y,x=np.mgrid[0:1024,0:1024].astype('float32')/1024
part=((x<.225)&(y>.595)&((y>.64)|(x<.10)))|((x<.36)&(y>.84))      # the mouth and the eye
def dye(c,m,rgb,k):
    L=lum(c);return c[...,:3]*(1-m)+m*np.clip(L*k,0,1)*np.array(rgb)
def one(a):
    i,n=a;c=rd(n+'__head_color');op=P+n+'__opacity_color.png';o=np.asarray(Image.open(op).convert('RGBA').resize((1024,1024),Image.LANCZOS),'float32')/255 if os.path.exists(op) else None
    face=c[int(.36*1024):int(.42*1024),int(.40*1024):int(.60*1024)].reshape(-1,3);face=np.median(face,0)
    if i=='juno':  # auburn
        L=lum(c);h=(ss(.38,.24,blur(L[...,0],3))*(np.hypot((x-.5)/.23,(y-.385)/.155)>1)*((y<.47)|(y>.68))*~part)[...,None]
        c=dye(c,h,[1.35,.62,.34],1.75);o[...,:3]=np.where((L_:=lum(o))<.45,np.clip(L_*1.75,0,1)*np.array([1.35,.62,.34]),o[...,:3])
    if i=='mara':  # darker skin than Wren, who comes from the same head
        k=np.where(part[...,None],1,np.array([.60,.52,.49]));c=c*k;face=face*np.array([.60,.52,.49])
    if i=='wren':c=c*np.where(part[...,None],1,np.array([.90,.86,.84]));face=face*np.array([.90,.86,.84])
    im(c).save(O+i+'_head.webp',quality=84,method=6)
    Image.open(P+n+'__head_normal.png').convert('RGB').resize((512,512),Image.LANCZOS).save(O+i+'_head_normal.webp',quality=84,method=6)
    if o is not None:
        g=[f for f in os.listdir(P) if f.startswith(n+'__glasses') and 'color' in f]
        q=im(o).resize((512,512),Image.LANCZOS)
        if g:  # the glasses share the hair's picture, on its right half
            z=Image.new('RGBA',(1024,512));z.paste(q,(0,0));z.paste(Image.open(P+g[0]).convert('RGBA').resize((512,512),Image.LANCZOS),(512,0));q=z
        q.save(O+i+'_opacity.webp',quality=84,method=6)
    if i in('teller','dealer'):
        im(rd(n+'__body_color')).save(O+i+'_body.webp',quality=84,method=6)
        Image.open(P+n+'__body_normal.png').convert('RGB').resize((1024,1024),Image.LANCZOS).save(O+i+'_body_normal.webp',quality=82,method=6)
    return i,[round(float(v),3) for v in face]
def suit():
    # one suit for everybody. How solid a dot is says what it is: 1 as painted, .85 the suit's colour, .7 the trim, .55 skin
    c=rd('Medical_Male_02__body_color_blue');L=lum(c)[...,0];s=c.max(2)-c.min(2)
    rng=np.random.default_rng(5)
    def patch(a,b,x0,x1):
        q=(slice(int(a*1024),int(b*1024)),slice(int(x0*1024),int(x1*1024)));w=q[1].stop-q[1].start;h=q[0].stop-q[0].start
        l=c[q[0],q[1].start-6:q[1].start-2].mean(1,keepdims=True);r=c[q[0],q[1].stop+2:q[1].stop+6].mean(1,keepdims=True);t=np.linspace(0,1,w)[None,:,None]
        c[q]=blur(l*(1-t)+r*t,3)+rng.normal(0,.008,(h,w,1))
    patch(.275,.345,.385,.615);patch(.480,.548,.548,.605);patch(.505,.575,.825,.885)
    L=lum(c)[...,0];s=c.max(2)-c.min(2)
    blue=blur(((c[...,2]-c[...,0])>.10).astype('float32'),1)>.5
    skin=blur((((c[...,0]-c[...,2])>.10)&(y>.75)).astype('float32'),1.5)>.5
    yoke=(y>.33)&(y<.50)&(x>.36)&(x<.64)&~blue&(L<.35)
    cuff=(y>.75)&(y<.88)&~blue&~skin&(L<.32)&((x<.23)|(x>.75))
    side=(y>.43)&(y<.55)&~blue&(L<.35)&((x<.33)|(x>.68))
    trim=blur((yoke|cuff|side).astype('float32'),1)>.5
    g=L.copy();g=np.where(blue,.62+(L-L[blue].mean())*1.7,g);g=np.where(trim,.62+(L-L[trim].mean())*1.9,g);g=np.where(skin,.66+(L-L[skin].mean())*1.15,g)
    out=np.where((blue|trim|skin)[...,None],g[...,None],c)
    # a round badge on the chest
    r=np.hypot(x-.576,(y-.512));a=np.ones_like(L);a[blue]=.85;a[skin]=.55;a[trim]=.70
    out=np.where((r<.017)[...,None],.66,out);a[r<.017]=.70;ring=(r<.0125)&(r>.0095);out=np.where(ring[...,None],.5,out);a[ring]=.85
    im(np.dstack([out,a])).save(O+'suit_body.webp',quality=86,method=6,exact=True)
    for s,n in(('m','Medical_Male_02'),):Image.open(P+n+'__body_normal.png').convert('RGB').resize((1024,1024),Image.LANCZOS).save(O+'suit_body_normal.webp',quality=84,method=6)
if __name__=='__main__':
    only=sys.argv[1:]  # names, to paint just those heads and leave the suit
    with ProcessPoolExecutor(4) as e:
        f=None if only else e.submit(suit);R=dict(e.map(one,[q for q in WHO.items() if not only or q[0] in only]))
        if f:f.result()
    json.dump(R,open(O+'skin.json','w'));print(R)
