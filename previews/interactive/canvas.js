/* Pannable canvas prototype: drag/swipe to pan, pinch / ctrl+wheel / buttons to zoom */
(function(){
var vp=document.getElementById('vp'),world=document.getElementById('world');
var WW=+vp.dataset.w,WH=+vp.dataset.h,st={x:0,y:0,s:1},min=.35,max=2.2,vel={x:0,y:0},raf=0;
function fitMin(){min=Math.max(Math.min(vp.clientWidth/WW,vp.clientHeight/WH)*0.9,.2)}
function clamp(){var w=WW*st.s,h=WH*st.s,pad=60;
 st.x=w<vp.clientWidth?(vp.clientWidth-w)/2:Math.min(pad,Math.max(vp.clientWidth-w-pad,st.x));
 st.y=h<vp.clientHeight?(vp.clientHeight-h)/2:Math.min(pad,Math.max(vp.clientHeight-h-pad,st.y))}
function apply(){clamp();world.style.transform='translate('+st.x+'px,'+st.y+'px) scale('+st.s+')';reveal()}
function zoomAt(f,cx,cy){var n=Math.min(max,Math.max(min,st.s*f));f=n/st.s;st.x=cx-(cx-st.x)*f;st.y=cy-(cy-st.y)*f;st.s=n;apply()}
function reveal(){var r=vp.getBoundingClientRect();world.querySelectorAll('.it:not(.in)').forEach(function(e){var b=e.getBoundingClientRect();if(b.right>r.left&&b.left<r.right&&b.bottom>r.top&&b.top<r.bottom)e.classList.add('in')})}
/* pointers */
var P=new Map(),moved=0,pd=0,t0=0;
vp.addEventListener('pointerdown',function(e){vp.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});cancelAnimationFrame(raf);vel={x:0,y:0};if(P.size==1){moved=0;pd=0}if(P.size==2)pd=dist();vp.classList.add('grab')});
vp.addEventListener('pointermove',function(e){var p=P.get(e.pointerId);if(!p)return;var dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(P.size==1){st.x+=dx;st.y+=dy;moved+=Math.abs(dx)+Math.abs(dy);vel={x:dx,y:dy};p.x=e.clientX;p.y=e.clientY;apply()}
 else if(P.size==2){p.x=e.clientX;p.y=e.clientY;var d=dist(),c=mid();if(pd){zoomAt(d/pd,c.x,c.y)}pd=d;moved=99}});
function up(e){if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(!P.size){vp.classList.remove('grab');if(moved>6)glide();pd=0}else{pd=0;var r=[...P.values()][0];}}
vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
function dist(){var a=[...P.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}
function mid(){var a=[...P.values()],r=vp.getBoundingClientRect();return{x:(a[0].x+a[1].x)/2-r.left,y:(a[0].y+a[1].y)/2-r.top}}
function glide(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;(function f(){vel.x*=.93;vel.y*=.93;if(Math.abs(vel.x)+Math.abs(vel.y)<.4)return;st.x+=vel.x;st.y+=vel.y;apply();raf=requestAnimationFrame(f)})()}
vp.addEventListener('wheel',function(e){e.preventDefault();var r=vp.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);else{st.x-=e.deltaX;st.y-=e.deltaY;apply()}},{passive:false});
vp.addEventListener('dblclick',function(e){var r=vp.getBoundingClientRect();zoomAt(st.s<1?1.8:.6,e.clientX-r.left,e.clientY-r.top)});
vp.addEventListener('keydown',function(e){var k={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(k){e.preventDefault();st.x+=k[0];st.y+=k[1];apply()}if(e.key=='+'||e.key=='=')zoomAt(1.25,vp.clientWidth/2,vp.clientHeight/2);if(e.key=='-')zoomAt(.8,vp.clientWidth/2,vp.clientHeight/2)});
document.getElementById('zin').onclick=function(){zoomAt(1.3,vp.clientWidth/2,vp.clientHeight/2)};
document.getElementById('zout').onclick=function(){zoomAt(.77,vp.clientWidth/2,vp.clientHeight/2)};
/* open (click without dragging) */
var ov=document.getElementById('ov');
world.addEventListener('click',function(e){if(moved>6)return;var it=e.target.closest('.it');if(!it)return;ov.querySelector('img').src=it.dataset.full;ov.querySelector('p').textContent=it.dataset.cap;ov.hidden=false});
ov.onclick=function(){ov.hidden=true};addEventListener('keydown',function(e){if(e.key=='Escape')ov.hidden=true});
/* start */
window.PAN={items:function(list){list.forEach(function(o){var f=document.createElement('figure');f.className='it '+(o.cls||'');f.style.cssText='left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px;transform:rotate('+(o.r||0)+'deg)';f.dataset.full=o.full;f.dataset.cap=o.cap;f.innerHTML='<img src="'+o.src+'" alt="'+o.cap+'" draggable="false"'+(o.h?' height="'+o.h+'"':'')+'><figcaption>'+o.cap+'</figcaption>';world.appendChild(f)});
 world.insertAdjacentHTML('beforeend','');},
 label:function(t,x,y,n){var d=document.createElement('div');d.className='lab';d.style.cssText='left:'+x+'px;top:'+y+'px';d.innerHTML='<b>'+t+'</b><span>'+n+'</span>';world.appendChild(d)},
 start:function(s0,cx,cy){fitMin();st.s=s0;st.x=vp.clientWidth/2-cx*s0;st.y=vp.clientHeight/2-cy*s0;apply();addEventListener('resize',function(){fitMin();apply()})}};
})();
