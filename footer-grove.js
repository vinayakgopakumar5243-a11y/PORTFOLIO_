/* Hand-painted forest and intermittent sprite animation; no work while offscreen. */
(()=>{
const stage=document.querySelector('.footer-grove'),canvas=document.getElementById('grove-dog'),sprite=document.getElementById('dog-sprite-source'),home=document.getElementById('homepage');
if(!stage||!canvas||!sprite||!home)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,dpr=1,visible=false,complete=false,timer=0,raf=0,start=0,last=0;
function prepareDog(){if(reduce.matches)return;if(!sprite.src)sprite.src=sprite.dataset.src;else schedule(true)}
function fit(){
 // Use the actual content viewport not 100vw plus a desktop scrollbar.
 const vw=document.documentElement.clientWidth||innerWidth;
 home.style.setProperty('--page-width',vw+'px');
 const rect=stage.getBoundingClientRect();
 w=Math.max(1,rect.width);h=Math.max(1,rect.height);
 dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);render(performance.now());
}
function clear(){
 if(raf)cancelAnimationFrame(raf);raf=0;
 clearTimeout(timer);timer=0;start=0;
 ctx.clearRect(0,0,w,h);
}
function schedule(first){
 if(timer||raf||start||!visible||!complete||document.hidden||reduce.matches)return;
 timer=setTimeout(()=>{timer=0;start=performance.now();last=0;raf=requestAnimationFrame(tick)},first?18000+Math.random()*22000:95000+Math.random()*45000);
}
function render(now){
 ctx.clearRect(0,0,w,h);
 if(!start||!complete||!w||!h||reduce.matches)return;
 const elapsed=(now-start)/1000;
 const dw=Math.min(100,Math.max(55,w*.082)),dh=dw*.75;
 // Ground matches the lower edge of the painted scenery. The dog approaches a
 // tree in the right-hand cluster, lifts a leg briefly, then disappears offscreen.
 const ground=h*.975;
 const target=w*.82,stop=Math.min(w-dw*.35,target+dw*.32);
 const entryX=-dw,exitX=w+dw;
 const speed=Math.min(125,Math.max(58,w*.15)),inTime=(stop-entryX)/speed,pause=2.0,outTime=(exitX-stop)/speed;
 if(elapsed>=inTime+pause+outTime){start=0;schedule(false);return;}
 let x,mark=false;
 if(elapsed<inTime)x=entryX+speed*elapsed;
 else if(elapsed<inTime+pause){x=stop;mark=true;}
 else x=stop+(elapsed-inTime-pause)*speed;
 // Atlas is exactly 3 columns x 2 rows. Crop the equal transparent margin
 // above/below each dog so all painted paws share the same baseline.
 const frame=mark?5:[0,1,2,3,4,1][Math.floor(elapsed*8)%6],
   cellW=sprite.naturalWidth/3,cellH=sprite.naturalHeight/2,
   sx=(frame%3)*cellW,sy=Math.floor(frame/3)*cellH+cellH*.125,
   sw=cellW,sh=cellH*.75,dy=ground-dh*.91;
 ctx.save();
 ctx.filter=document.body.dataset.portfolioTheme==='dark'?'brightness(1.18) contrast(1.08)':'contrast(1.1)';
 // Soft contact shadow anchors paws to the ground instead of floating.
 ctx.globalAlpha=.28;ctx.fillStyle='#151515';ctx.beginPath();ctx.ellipse(x,ground-1,dw*.35,Math.max(1,dw*.035),0,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=.97;ctx.drawImage(sprite,sx,sy,sw,sh,x-dw/2,dy,dw,dh);
 ctx.filter='none';ctx.globalAlpha=1;
 if(mark){
   ctx.globalAlpha=.52;ctx.strokeStyle='#bfa16d';ctx.lineWidth=.85;ctx.lineCap='round';ctx.setLineDash([2,3]);ctx.lineDashOffset=-elapsed*16;
   ctx.beginPath();ctx.moveTo(x-dw*.27,ground-dh*.41);ctx.quadraticCurveTo(x-dw*.4,ground-dh*.2,target-dw*.13,ground-1);ctx.stroke();ctx.setLineDash([]);
 }
 ctx.restore();
}
function tick(now){raf=0;if(!visible||!start||document.hidden||reduce.matches)return;if(now-last>=1000/30){last=now;render(now)}if(start)raf=requestAnimationFrame(tick);}
sprite.addEventListener('load',()=>{complete=true;schedule(true)});
if(sprite.complete&&sprite.naturalWidth){complete=true;}
new ResizeObserver(fit).observe(stage);
window.addEventListener('resize',fit,{passive:true});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)prepareDog();else clear()},{threshold:.22}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else schedule(true)});
document.addEventListener('portfolio:themechange',()=>{if(start)render(performance.now())});
reduce.addEventListener('change',()=>{clear();if(visible)prepareDog()});
fit();
})();
