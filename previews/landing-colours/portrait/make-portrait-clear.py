import numpy as np, sys
from PIL import Image, ImageFilter, ImageOps, ImageDraw
src,out_path=sys.argv[1],sys.argv[2]
GRAIN=float(sys.argv[4]) if len(sys.argv)>4 else 2.2  # film grain strength (mugshot look: ~14)
PAPER=tuple(int(x) for x in sys.argv[3].split(',')) if len(sys.argv)>3 else (246,243,236)  # border paper colour
rng=np.random.default_rng(11)
im=Image.open(src).convert('RGB').crop((90,215,870,1190))
W,H=im.size
g=ImageOps.grayscale(im)
a=np.asarray(g,np.float32)/255
a=np.clip((a-18/255)/((235-18)/255),0,1)**(1/0.95)   # gentle levels, keep shadows open
g=Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6,90,2))
arr=np.clip(np.asarray(g,np.float32)+rng.normal(0,GRAIN,(H,W)),0,255).astype(np.uint8)  # very fine grain only
g=Image.fromarray(arr)
def torn_mask(w,h,amp=7,margin=6):
    m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m)
    def edge(n,base):
        v=np.cumsum(rng.normal(0,1.2,n)); v=v-np.linspace(v[0],v[-1],n); return base+np.clip(v,-amp,amp)+rng.normal(0,.8,n)
    N=160
    top=edge(N,margin); bot=edge(N,h-margin); lef=edge(N,margin); rig=edge(N,w-margin)
    pts=[(x,top[i]) for i,x in enumerate(np.linspace(0,w,N))]+[(rig[i],y) for i,y in enumerate(np.linspace(0,h,N))]+[(x,bot[i]) for i,x in enumerate(np.linspace(w,0,N))]+[(lef[i],y) for i,y in enumerate(np.linspace(h,0,N))]
    d.polygon(pts,fill=255); return m
paper=Image.new('RGB',(W+44,H+44),PAPER)
tone=Image.merge('RGB',[g.point(lambda v:int(v*0.97+4)),g.point(lambda v:int(v*0.96+4)),g.point(lambda v:int(v*0.94+5))])
paper.paste(tone,(22,22))
pm=torn_mask(W+44,H+44).filter(ImageFilter.GaussianBlur(.6))
o=paper.convert('RGBA'); o.putalpha(pm)
o=o.resize(((W+44)*3//4,(H+44)*3//4),Image.LANCZOS)
o.save(out_path,'WEBP',quality=88)
print(o.size)
