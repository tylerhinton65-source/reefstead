import numpy as np,os
from PIL import Image,ImageFilter
T='/tmp/rb/w/t/';O='/tmp/rb/w/n/';os.makedirs(O,exist_ok=True)
def rd(f):return np.asarray(Image.open(T+f+'.png').convert('RGB'),np.float32)/255
def sv(a,f,s,q=84):
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((s,s),Image.LANCZOS);im.save(O+f+'.webp',quality=q,method=6)
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
y,x=np.mgrid[0:2048,0:2048].astype('float32')/2048
lum=lambda c:(c@np.array([.3,.59,.11],'float32'))[...,None]
def iris(c,cx,cy,col):
    r=np.hypot(x-cx,y-cy);m=(ss(.0195,.016,r))[...,None];L=lum(c)
    c[:]=c*(1-m)+m*np.clip(L*1.0,0,1)*np.array(col)*1.6
    c[:]=c*(1-.22*(ss(.06,.02,r)*ss(.017,.022,r))[...,None])
# Jerry
c=rd('Business_Male_07/head_color');L=lum(c);sat=(c.max(2)-c.min(2))/(c.max(2)+1e-3)
xx=np.minimum(x,1-x)                 # both sides
side=ss(.365,.29,xx+.10*np.maximum(0,.12-y)/.12-.0*y)*ss(.385,.31,y+.12*np.maximum(0,xx-.22)*2)
# bare on top: the crown is where the two halves meet
crown=ss(.02,.12,y+.35*np.maximum(0,.16-xx))
grain=np.asarray(Image.fromarray((np.random.default_rng(3).random((2048,2048))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)),'float32')/255
grain=(grain-.5)*3
hp=L[...,0]-np.asarray(Image.fromarray((L[...,0]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)),'float32')/255
ear=ss(.052,.075,np.hypot((xx-.25)*1.0,(y-.345)*.72))
m=(side*crown*ear)[...,None]*.86
hair=np.array([.30,.27,.245],'float32')*(.95+2.6*hp[...,None]+.5*grain[...,None])
c=c*(1-m)+hair*m
iris(c,.262,.931,[.60,.44,.30]);sv(c,'jerry_head',2048)
Image.fromarray((m[...,0]*255).astype('uint8')).resize((512,512)).save('/tmp/rb/mask.png')
c=rd('Business_Male_07/body_color');L=lum(c);b=c[...,2]-c[...,0]
jean=((y<.432)&((x<.29)|(x>.71)))[...,None]&(L<.93);beltz=((y<.03))[...,None]
c=np.where(jean&~beltz,(.05+.32*L+.0*c)*np.array([.86,.92,1.06]),c)
# the waistband and the belt loops are cloth too: everything up there that is not the leather or the buckle
buckle=(x>.7755)&(x<.8)&(y<.0275);band=(y<.0312)&((x<.29)|(x>.71))&~buckle&(c[...,0]-c[...,2]<=.015)
k=np.clip((L-.16)/.10,0,1)*band[...,None];c=c*(1-k)+(.05+.32*L)*np.array([.86,.92,1.06])*k
skin=(c[...,0]-c[...,2]>.12)[...,None]
shirt=(((y>.08)&(y<.83)&(x>.32)&(x<.68))|((y>.44)&(y<.83)&((x<.32)|(x>.68))))[...,None]&(L>.35)&~skin
c=np.where(shirt,c*np.array([.80,.89,1.0]),c)
tie=((y>.835)&(x>.355)&(x<.665))[...,None];T1=lum(rd('Business_Male_07/body_color'))
c=np.where(tie,np.where((T1<.50)|(T1>.80),np.array([.80,.74,.62])*np.maximum(T1,.72),np.array([.56,.10,.14])*(T1*1.35)),c)
sv(c,'jerry_body',1024)
# Nora
def brown(c,m,k=.62):
    L=lum(c);return c*(1-m)+m*np.clip(L*k,0,1)*np.array([1.32,.93,.70])
c=rd('Female_Adult_15/head_color')
hue=(c[...,0]-c[...,2])/(c.max(2)+1e-3);dark=c.max(2)
S=lambda a,r:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),'float32')/255
q=np.hypot((x-.5)/.235,(y-.33)/.21)     # the face stays as it is
d=np.abs(x-.5)
top=np.where(d>.34,ss(.52,.45,y),ss(.41,.34,y));low=ss(-.004,.004,y-(.79-(d-.12)*.72))*(y>.5)
skinny=ss(.80,.92,S(c[...,0],6))
hm=np.clip(np.maximum(ss(.98,1.12,q)*top*(1-skinny),low),0,1)[...,None]
keep=(((y>.6)&(x<.157))|(np.hypot(x-.262,(y-.935)*.9)<.077))[...,None]
c=np.where(keep,c,brown(c,hm));iris(c,.262,.931,[.52,.43,.31]);sv(c,'nora_head',2048)
im=Image.open(T+'Female_Adult_15/opacity_color.png');a=np.asarray(im,'float32')/255
rgb=brown(a[...,:3],np.where(x<.90,1,.0)[...,None].astype('float32'))
Image.fromarray((np.clip(np.dstack([rgb,a[...,3]]),0,1)*255).astype('uint8')).resize((1024,1024),Image.LANCZOS).save(O+'nora_opacity.webp',quality=84,method=6)
c=rd('Female_Adult_15/body_color');bl=c[...,2]-c[...,0];m=ss(.03,.09,S(np.clip(bl,0,1),2))[...,None];L=lum(c)
c=c*(1-m)+m*np.clip(L*1.08,0,1)*np.array([.36,1.06,1.05]);sv(c,'nora_body',1024)
for p,s in(('jerry','Business_Male_07'),('nora','Female_Adult_15')):
    for k,z in(('head',1024),('body',1024)):
        Image.open(T+s+f'/{k}_normal.png').resize((z,z),Image.LANCZOS).save(O+f'{p}_{k}_normal.webp',quality=86,method=6)
o=Image.new('RGB',(2100,700))
for i,f in enumerate(('jerry_head','jerry_body','nora_head')):o.paste(Image.open(O+f+'.webp').resize((700,700)),(i*700,0))
o.save('/tmp/rb/tex.jpg')

import glob
S1=[f for f in glob.glob('/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Professions/Security_Female_01/Textures/*body*.tga')]
for f in S1:
    if 'specular' in f: continue
    im=Image.open(f).convert('RGB').resize((1024,1024),Image.LANCZOS)
    if 'normal' in f: im.save(O+'suit_body_normal.webp',quality=86);continue
    im.save('/tmp/rb/suit0.jpg')
    a=np.asarray(im,'float32')/255;L=lum(a);k=((a.max(2)-a.min(2))<.16)[...,None]&(L<.6)
    Image.fromarray((np.clip(np.where(k,(L*2.6+.02)*np.array([.16,.52,.56]),a),0,1)*255).astype('uint8')).save(O+'suit_body.webp',quality=86)
