import numpy as np, sys
from PIL import Image, ImageFilter, ImageOps, ImageDraw, ImageChops
src,D=sys.argv[1],sys.argv[2]
rng=np.random.default_rng(11)
im=Image.open(src).convert('RGB').crop((90,215,870,1190))   # head & chest, 4:5
W,H=im.size
g=ImageOps.grayscale(im)
def levels(img,lo,hi,gamma):
    a=np.asarray(img,np.float32)/255; a=np.clip((a-lo/255)/((hi-lo)/255),0,1)**(1/gamma); return Image.fromarray((a*255).astype(np.uint8))
def halftone(img,cell=6,angle=45):
    big=img.rotate(angle,expand=True,fillcolor=255,resample=Image.BICUBIC)
    bw,bh=big.size; a=np.asarray(big,np.float32)/255
    out=Image.new('L',(bw*2,bh*2),255); d=ImageDraw.Draw(out)
    for y in range(0,bh,cell):
        for x in range(0,bw,cell):
            v=1-a[y:y+cell,x:x+cell].mean()
            r=cell*np.sqrt(v)*0.75*2
            if r>0.4: cx,cy=(x+cell/2)*2,(y+cell/2)*2; d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=0)
    out=out.resize((bw,bh),Image.LANCZOS).rotate(-angle,expand=True,fillcolor=255,resample=Image.BICUBIC)
    ow,oh=out.size; l,t=(ow-img.size[0])//2,(oh-img.size[1])//2
    return out.crop((l,t,l+img.size[0],t+img.size[1]))
def noise(sig): return (rng.normal(0,sig,(H,W))).astype(np.float32)
def torn_mask(w,h,amp=6,sides='lt',margin=10):
    m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m)
    def edge(n,base): 
        v=np.cumsum(rng.normal(0,1.2,n)); v=v-np.linspace(v[0],v[-1],n); return base+np.clip(v,-amp,amp)+rng.normal(0,.8,n)
    N=160
    top=edge(N,margin if 't' in sides else 2); bot=edge(N,h-(margin if 'b' in sides else 2))
    lef=edge(N,margin if 'l' in sides else 2); rig=edge(N,w-(margin if 'r' in sides else 2))
    pts=[(x,top[i]) for i,x in enumerate(np.linspace(0,w,N))]+[(rig[i],y) for i,y in enumerate(np.linspace(0,h,N))]+[(x,bot[i]) for i,x in enumerate(np.linspace(w,0,N))]+[(lef[i],y) for i,y in enumerate(np.linspace(h,0,N))]
    d.polygon(pts,fill=255); return m

# --- A: photocopied print, torn, halftone mix (opaque paper print)
a=levels(g,25,215,.9).filter(ImageFilter.UnsharpMask(2,120,2))
arr=np.clip(np.asarray(a,np.float32)+noise(8),0,255)
a=Image.fromarray(arr.astype(np.uint8))
ht=halftone(a,5)
mix=Image.fromarray((np.asarray(a,np.float32)*.45+np.asarray(ht,np.float32)*.55).astype(np.uint8))
# photocopy toner: slight crush + light fringe; paper colour around
paper=Image.new('RGB',(W+44,H+44),(246,243,236))
tone=Image.merge('RGB',[mix.point(lambda v:int(v*0.96+6)),mix.point(lambda v:int(v*0.95+6)),mix.point(lambda v:int(v*0.93+6))])
paper.paste(tone,(22,22))
pm=torn_mask(W+44,H+44,amp=7,sides='ltrb',margin=6)
pm=pm.filter(ImageFilter.GaussianBlur(.6))
out=paper.convert('RGBA'); out.putalpha(pm)
out.resize(((W+44)*3//4,(H+44)*3//4),Image.LANCZOS).save(D+'/print.png',optimize=True)

# --- B: charcoal ink: darkness as alpha, grainy threshold, edges dissolve
b=levels(g,10,225,1.0)
arr=np.asarray(b,np.float32)/255
dark=1-arr
dark=np.clip((dark-.06)*1.25,0,1)**1.1
grit=np.asarray(Image.fromarray((rng.random((H,W))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)),np.float32)/255
dark=np.clip(dark+(grit-.5)*.32,0,1)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
vig=np.clip(1.25-np.sqrt(((xx-W*.5)/(W*.52))**2+((yy-H*.42)/(H*.62))**2),0,1)
vig=np.clip(vig*1.8+(np.asarray(Image.fromarray((rng.random((H//6,W//6))*255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(6)),np.float32)/255-.5)*.6,0,1)
edge=np.clip(np.minimum.reduce([xx,W-1-xx,yy,H-1-yy])/(W*.13),0,1)**1.3
alpha=(dark*vig*edge*255).astype(np.uint8)
ink=Image.new('RGBA',(W,H),(0,0,0,0)); ink.putalpha(Image.fromarray(alpha))
ink.resize((W*3//4,H*3//4),Image.LANCZOS).save(D+'/ink.png',optimize=True)

# --- C: faded print: warm-toned, low contrast, edges dissolve into paper with grain (multiply)
c=ImageOps.autocontrast(g,cutoff=1)
c=levels(c,0,222,.85)
arr=np.asarray(c,np.float32)/255
col=np.asarray(ImageOps.autocontrast(im,cutoff=1),np.float32)/255
lum=col.mean(-1,keepdims=True)
col=lum+(col-lum)*.6                      # muted colour
col=np.clip((col-0.02)/0.9,0,1)**.9
tint=col*np.array([1,.97,.9])+np.array([.04,.03,.0])
grain=(rng.normal(0,.045,(H,W)))[...,None]
tint=np.clip(tint+grain,0,1)
fade=np.clip(1.35-np.sqrt(((xx-W*.5)/(W*.55))**2+((yy-H*.44)/(H*.6))**2)*1.05,0,1)
fn=np.asarray(Image.fromarray((rng.random((H//3,W//3))*255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)),np.float32)/255
fade=(np.clip(fade*1.6+(fn-.5)*.9-.15,0,1)*np.clip(np.minimum.reduce([xx,W-1-xx,yy,H-1-yy])/(W*.13),0,1)**1.3)[...,None]
outc=1-(1-tint)*fade        # white where faded -> multiply-friendly
Image.fromarray((outc*255).astype(np.uint8)).resize((W*3//4,H*3//4),Image.LANCZOS).save(D+'/faded.jpg',quality=86)
