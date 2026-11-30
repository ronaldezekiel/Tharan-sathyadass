import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw
def blurnoise(rng,w,h,scale,blur):
    a=rng.random((max(2,h//scale),max(2,w//scale))).astype(np.float32)
    im=Image.fromarray((a*255).astype(np.uint8)).resize((w,h),Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im,np.float32)/255
def make(w,h,seed,out,lay='split'):
    rng=np.random.default_rng(seed)
    dark=np.zeros((h,w),np.float32)   # 0 = clean, 1 = full black
    # mottle + grain
    dark+= (blurnoise(rng,w,h,60,20)-.5)*.05 + (blurnoise(rng,w,h,14,3)-.5)*.035
    dark+= (rng.random((h,w)).astype(np.float32)-.5)*.05
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    m=min(w,h); ins=int(m*.011)
    # distance to sheet edge
    de=np.minimum.reduce([xx,yy,w-1-xx,h-1-yy])
    # dirty margin outside the border + grime near edges
    fine=np.asarray(Image.fromarray((rng.random((h,w))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)),np.float32)/255
    mid=blurnoise(rng,w,h,30,6)
    edge=np.clip(1-(de/(ins*2.6)),0,1)**1.4
    tone=np.clip((fine-.5)*5+ (mid-.5)*3 + edge*2.2 -1.6,0,1)
    dark+= edge*tone*.32*np.clip(mid*1.6,0,1)
    dark+= (de<ins)*(.07+(mid-.5)*.08)
    # border line (broken, irregular)
    img=Image.new('L',(w,h),0); d=ImageDraw.Draw(img)
    def wob(p0,p1,n=60,amp=1.2):
        pts=[]
        for t in np.linspace(0,1,n):
            pts.append((p0[0]+(p1[0]-p0[0])*t+rng.normal(0,amp),p0[1]+(p1[1]-p0[1])*t+rng.normal(0,amp)))
        return pts
    corners=[(ins,ins),(w-ins,ins+2),(w-ins-1,h-ins),(ins+1,h-ins-1)]
    for i in range(4):
        pts=wob(corners[i],corners[(i+1)%4],120,0.9)
        for a,b in zip(pts,pts[1:]):
            if rng.random()<.86: d.line([a,b],fill=int(rng.uniform(90,200)),width=int(rng.choice([1,1,2])))
    # fold creases: vertical at middle with broken ticks, faint horizontal at 1/3
    cx=int(w*(.585 if w>h else .5))+int(rng.normal(0,3))
    pts=wob((cx,ins),(cx+3,h-ins),200,0.6)
    for a,b in zip(pts,pts[1:]): d.line([a,b],fill=int(rng.uniform(25,55)),width=1)
    for _ in range(4):
        y0=rng.uniform(.86,.97)*h; L=rng.uniform(6,40)
        d.line([(cx+rng.normal(0,1),y0),(cx+rng.normal(0,1),y0+L)],fill=int(rng.uniform(120,220)),width=2)
    cy=int(h*.36)
    pts=wob((ins,cy),(w-ins,cy+4),200,0.6)
    for a,b in zip(pts,pts[1:]): d.line([a,b],fill=int(rng.uniform(15,40)),width=1)
    # pencil loop (faint, wobbly rounded shape)
    lx,ly=w*.76,h*.13; rw,rh=w*.13,h*.075
    if lay=='centre': lx,ly,rw,rh=w*.8,h*.36,w*.08,h*.07
    if h>w: lx,ly,rw,rh=w*.62,h*.6,w*.3,h*.035
    if h>w and lay=='centre': lx,ly,rw,rh=w*.82,h*.66,w*.12,h*.02
    t=np.linspace(0,2*np.pi,260); r=1+0.06*np.sin(3*t+1)+rng.normal(0,.004,t.size).cumsum()*.15
    px=lx+rw*np.cos(t)*r*np.abs(np.cos(t))**-.35*.75; py=ly+rh*np.sin(t)*r
    px=lx+rw*np.sign(np.cos(t))*np.abs(np.cos(t))**.55*r; py=ly+rh*np.sign(np.sin(t))*np.abs(np.sin(t))**.55*r
    for i in range(len(t)-1):
        if rng.random()<.95: d.line([(px[i],py[i]),(px[i+1],py[i+1])],fill=int(rng.uniform(40,75)),width=1)
    # scuffs: short faint strokes
    for _ in range(int(w*h/16000)):
        x0,y0=rng.uniform(0,w),rng.uniform(0,h); ang=rng.normal(.2,.6); L=rng.uniform(8,60)
        d.line([(x0,y0),(x0+L*np.cos(ang),y0+L*np.sin(ang))],fill=int(rng.uniform(10,32)),width=1)
    # dust specks, denser near edges
    n=int(w*h/3400)
    for _ in range(n):
        x0,y0=rng.uniform(0,w),rng.uniform(0,h)
        e=min(x0,y0,w-x0,h-y0)/m
        if rng.random()>np.exp(-e*9)*0.95+0.08: continue
        r=rng.choice([.6,.8,1,1.3,1.8,2.4],p=[.36,.28,.2,.1,.05,.01])
        d.ellipse([x0-r,y0-r*rng.uniform(.6,1.2),x0+r,y0+r],fill=int(rng.uniform(120,240)))
    lines=np.asarray(img,np.float32)/255
    dark+= lines*(1-dark)
    # charcoal smudges: soft smeared blobs with a little texture
    spots=[(w*.86,h*.08,w*.05,h*.05)] if w>h else [(w*.62,h*.035,w*.13,h*.018)]
    spots.append((w*.7,h*.91,w*.035,h*.03) if w>h else (w*.2,h*.94,w*.07,h*.01))
    if lay=='centre': spots=[(w*.2,h*.3,w*.045,h*.045),(w*.82,h*.7,w*.03,h*.03)] if w>h else [(w*.12,h*.42,w*.08,h*.012),(w*.86,h*.8,w*.06,h*.01)]
    for (sx,sy,sw,sh) in spots:
        g=np.exp(-(((xx-sx)/sw)**2+((yy-sy)/sh)**2)*1.3)
        tex=blurnoise(rng,w,h,5,1.4)*.7+blurnoise(rng,w,h,18,4)*.5
        blob=np.clip((g*1.9+tex-1.25)*1.6,0,1)
        b=Image.fromarray((blob*255).astype(np.uint8))
        b=b.resize((w//5,h)).resize((w,h),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))
        blob=np.asarray(b,np.float32)/255
        grit=np.asarray(Image.fromarray((rng.random((h,w))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)),np.float32)/255
        dark+= blob*np.clip(.12+(grit-.45)*1.6+tex*.15,0,.75)*(1-dark)
    dark=np.clip(dark,0,1)
    Image.fromarray(((1-dark)*255).astype(np.uint8)).save(out+'.jpg',quality=82)
    Image.fromarray((dark*255).astype(np.uint8)).save(out+'-dark.jpg',quality=82)
D=sys.argv[1]
make(1600,1000,3,D+'/paper-wide'); make(900,3000,7,D+'/paper-long')
make(1600,1000,13,D+'/paper-c-wide','centre'); make(900,1950,17,D+'/paper-c-tall','centre')
