"""Mugshot portraits from a background-removed photo (rembg, u2net_human_seg).
usage: make-mugshot.py cut.png outdir
  black-*.webp : him on a plain black backdrop inside the torn, grainy print
  cut-*.webp   : him cut out with scissors (thin paper edge), no backdrop
  -light = white paper edge, -dark = dimmer warm paper edge
"""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageOps, ImageDraw
src,D=sys.argv[1],sys.argv[2]
rng=np.random.default_rng(11)
cut=Image.open(src).convert('RGBA').crop((90,215,870,1190)); W,H=cut.size
rgb=cut.convert('RGB'); al=np.asarray(cut.split()[3],np.float32)/255
g=np.asarray(ImageOps.grayscale(rgb),np.float32)/255
g=np.clip((g-18/255)/((235-18)/255),0,1)**(1/0.95)
gi=Image.fromarray((g*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6,90,2))
g=np.asarray(gi,np.float32)
def grain(a,s=16): return np.clip(a+rng.normal(0,s,a.shape),0,255)
def torn(w,h,amp=7,margin=6):
    m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m)
    def edge(n,b):
        v=np.cumsum(rng.normal(0,1.2,n)); v=v-np.linspace(v[0],v[-1],n); return b+np.clip(v,-amp,amp)+rng.normal(0,.8,n)
    N=160; t,b,l,r=edge(N,margin),edge(N,h-margin),edge(N,margin),edge(N,w-margin)
    pts=[(x,t[i]) for i,x in enumerate(np.linspace(0,w,N))]+[(r[i],y) for i,y in enumerate(np.linspace(0,h,N))]+[(x,b[i]) for i,x in enumerate(np.linspace(w,0,N))]+[(l[i],y) for i,y in enumerate(np.linspace(h,0,N))]
    d.polygon(pts,fill=255); return m.filter(ImageFilter.GaussianBlur(.6))
def tone(a,paper):
    a=a.astype(np.uint8); i=Image.fromarray(a)
    return Image.merge('RGB',[i.point(lambda v:int(v*0.97+4)),i.point(lambda v:int(v*0.96+4)),i.point(lambda v:int(v*0.94+5))])
for mode,paper in (('light',(246,243,236)),('dark',(170,156,134))):
    # A: plain black backdrop inside the print
    a=grain(g*al+8*(1-al))
    p=Image.new('RGB',(W+44,H+44),paper); p.paste(tone(a,paper),(22,22))
    o=p.convert('RGBA'); o.putalpha(torn(W+44,H+44))
    o.resize(((W+44)*3//4,(H+44)*3//4),Image.LANCZOS).save(f'{D}/black-{mode}.webp',quality=88)
    # B: cut-out: him only, with a rough scissor-cut paper edge around the figure
    m=Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))  # soft matte keeps the curls
    edge=m.point(lambda v:255 if v>60 else 0).filter(ImageFilter.GaussianBlur(4)).point(lambda v:255 if v>40 else 0).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.2))
    pad=22; cv=Image.new('RGBA',(W+2*pad,H+2*pad),(0,0,0,0))
    e=Image.new('RGBA',(W,H),paper+(255,)); e.putalpha(edge); cv.alpha_composite(e,(pad,pad))
    fig=tone(grain(g),paper).convert('RGBA'); fig.putalpha(m); cv.alpha_composite(fig,(pad,pad))
    # bottom of the figure is cut straight by the photo frame: close it with a straight paper edge
    cv=cv.crop(cv.getbbox())
    cv.resize((cv.width*3//4,cv.height*3//4),Image.LANCZOS).save(f'{D}/cut-{mode}.webp',quality=88)
print('ok')
