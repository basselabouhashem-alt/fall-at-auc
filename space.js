'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(hover:hover) and (pointer:fine)').matches
let paused=reduced
const mast=$('#mast'),toggle=$('#toggle'),progress=$('#progress')
function menu(open){document.body.classList.toggle('menu',open);toggle.setAttribute('aria-expanded',String(open))}
toggle.onclick=()=>menu(!document.body.classList.contains('menu'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu')){menu(false);toggle.focus()}})
const links=all('nav a'),sections=links.map(l=>$(l.getAttribute('href')))
function reading(){
 const t=window.scrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 mast.classList.toggle('scrolled',t>20)
 progress.style.transform='scaleX('+Math.min(1,t/max)+')'
 let index=-1
 sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)index=i})
 if(t>max-10)index=links.length-1
 links.forEach((a,i)=>a.classList.toggle('current',i===index))
}
addEventListener('scroll',reading,{passive:true});addEventListener('resize',reading);reading()
const dialog=$('#viewer'),big=$('#view'),legend=$('#legend')
let group=[],slide=0,focusReturn
function show(n){
 slide=(n+group.length)%group.length
 const img=group[slide].querySelector('img')
 big.src=img.src;big.alt=img.alt;legend.textContent=img.alt
}
all('[data-zoom]').forEach(b=>{
 if(b.classList.contains('photograph'))b.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#expand"/></svg>')
 b.onclick=()=>{
  group=all('[data-zoom]').filter(x=>x.dataset.zoom===b.dataset.zoom)
  $('#prev').style.display=$('#next').style.display=group.length===1?'none':''
  focusReturn=b;show(group.indexOf(b));dialog.showModal()
 }
})
$('#prev').onclick=()=>show(slide-1);$('#next').onclick=()=>show(slide+1)
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{big.removeAttribute('src');focusReturn?.focus({preventScroll:true})}
dialog.onkeydown=e=>{if(e.key==='ArrowLeft')show(slide-1);if(e.key==='ArrowRight')show(slide+1)}
let touch
big.addEventListener('touchstart',e=>{touch=e.changedTouches[0].clientX},{passive:true})
big.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>55)show(slide-Math.sign(dx))},{passive:true})
const film=$('.film'),back=$('#back'),forward=$('#forward')
function filmState(){back.disabled=film.scrollLeft<2;forward.disabled=film.scrollLeft+film.clientWidth>=film.scrollWidth-3}
function shift(n){film.scrollBy({left:n*(film.querySelector('figure').offsetWidth+16),behavior:paused?'instant':'smooth'})}
back.onclick=()=>shift(-1);forward.onclick=()=>shift(1)
film.addEventListener('scroll',filmState,{passive:true});addEventListener('resize',filmState);filmState()
all('.face').forEach(el=>el.innerHTML='<i></i>'.repeat(9))
if(!reduced && 'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(events=>events.forEach(e=>{
  if(!e.isIntersecting)return
  e.target.classList.add('shown');reveal.unobserve(e.target)
  e.target.querySelectorAll('[data-count]').forEach(n=>{
   const to=Number(n.dataset.count),start=performance.now()
   function count(now){const t=Math.min(1,(now-start)/900);n.textContent=paused?to:Math.round(to*(1-(1-t)**3));if(t<1&&!paused)requestAnimationFrame(count)}
   requestAnimationFrame(count)
  })
 }),{rootMargin:'0px 0px 25px 0px'})
 all('.chapter h2,.feature,.note-pair,.builds article,.proofs figure,.study-list,.records,.after,.plans article').forEach(el=>{
  el.classList.add('reveal');reveal.observe(el)
 })
}
if(fine&&!reduced)all('.tilt').forEach(b=>{
 b.onpointermove=e=>{
  if(paused)return
  const r=b.getBoundingClientRect()
  b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*12+'deg')
  b.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*11+'deg')
 }
 b.onpointerleave=()=>{b.style.removeProperty('--rx');b.style.removeProperty('--ry')}
})
// Polar particles on the front of the disk and along the lensed upper arc.
const hero=$('.hero'),layer=$('.matter'),sky=$('#sky'),disk=$('#disk'),motion=$('#motion')
const sc=sky.getContext('2d'),dc=disk.getContext('2d')
let W,H,L,K,stars=[],dust=[],running=false,last=0,clock=0,mx=0,my=0,px=0,py=0,awake=true
function fit(canvas,c,w,h){let d=Math.min(1.5,devicePixelRatio||1);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0)}
function setup(){
 W=hero.offsetWidth;H=hero.offsetHeight;L=layer.offsetWidth;K=layer.offsetHeight
 fit(sky,sc,W,H);fit(disk,dc,L,K)
 const r=Math.random
 stars=Array.from({length:Math.min(1200,Math.round(W*H/1900))},()=>[r()*W,r()*H,.3+r()**4*1.3,r()*6.28,r()])
 dust=Array.from({length:W<760?250:520},()=>[r()*6.284,1.6+r()**1.6*2.5,r(),r()])
 draw()
}
function draw(){
 const R=L/8.8,time=clock*.001,angle=-.188
 const sx=layer.offsetLeft+px*24,sy=layer.offsetTop+py*16
 layer.style.transform='translate3d('+px*24+'px,'+py*16+'px,0) rotate('+px*2+'deg) scale('+(1+Math.abs(py)*.025)+')'
 sc.clearRect(0,0,W,H);sc.fillStyle='#fff4df'
 for(const [x,y,s,q,z] of stars){
   const a=x+px*(9+z*36),b=y+py*(10+z*28),dist=((a-sx)**2+(b-sy)**2)/(R*R)
   if(dist<1.04)continue
   sc.globalAlpha=(.14+z*.47)*(.75+.25*Math.sin(time*1.4+q))*Math.min(1,(dist-1)*.4)
   sc.fillRect(a,b,s,s)
   if(s>1.54&&z>.56){sc.globalAlpha*=.64;sc.fillRect(a+.4,b-3,.75,8);sc.fillRect(a-3,b+.4,8,.75)}
 }
 dc.clearRect(0,0,L,K);dc.save();dc.translate(L/2,K/2);dc.rotate(angle)
 dc.strokeStyle='#fff4c1';dc.lineCap='round'
 for(const [p,r,t,k] of dust){
   let a=(p+time*(.3+t*.15)/Math.pow(r,1.3))%(Math.PI*2)
   const front=a<Math.PI,rx=r*R,ry=front?.129*rx:R*(1.04+(r-1.6)*.2)
   const x=rx*Math.cos(a),y=ry*Math.sin(a),s=k*.022+.004
   dc.globalAlpha=.46*(1-Math.abs(Math.cos(a))**5)*(1-(r-1.6)/2.6)*t
   dc.lineWidth=.48+k*.82;dc.beginPath();dc.moveTo(x,y)
   dc.lineTo(rx*Math.cos(a+s),ry*Math.sin(a+s));dc.stroke()
 }
 dc.restore()
}
function frame(t){
 if(paused||!awake||document.hidden){running=false;return}
 if(t-last>31){clock+=Math.min(70,t-last);last=t;px+=(mx-px)*.085;py+=(my-py)*.085;draw()}
 requestAnimationFrame(frame)
}
function start(){if(!paused&&awake&&!document.hidden&&!running){running=true;requestAnimationFrame(frame)}}
function state(){
 motion.classList.toggle('still',paused);motion.title=paused?'Play motion':'Pause motion';motion.setAttribute('aria-label',motion.title)
 document.body.classList.toggle('paused',paused);start()
}
motion.onclick=()=>{paused=!paused;state()}
hero.onpointermove=e=>{if(!fine)return;let r=hero.getBoundingClientRect();mx=(e.clientX/W-.5)*2;my=((e.clientY-r.top)/H-.5)*2}
hero.onpointerleave=()=>{mx=0;my=0}
if('IntersectionObserver' in window)new IntersectionObserver(e=>{awake=e[0].isIntersecting;start()}).observe(hero)
document.addEventListener('visibilitychange',start);addEventListener('resize',setup)
setup();state()
