const scene=$('scene'),view=$('view'),pi=Math.PI
function plane(w,h,x,y,z,bg,ry=0,rx=0,html='',scale=1){
 const el=document.createElement('div')
 el.style.cssText='width:'+w*scale+'px;height:'+h*scale+'px;background:'+bg+';transform:translate3d('+x+'px,'+(-y)+'px,'+z+'px) rotateY('+ry+'deg) rotateX('+rx+'deg) scale('+1/scale+') translate(-50%,-50%);'
 el.style.transform='var(--eye) '+el.style.transform
 el.innerHTML=html;scene.append(el);return el
}
const dark='#121216',edge='linear-gradient(#76583a,#392c22 4%,#121114 10%,#080708)',wood='linear-gradient(90deg,#14090088,transparent,#18090088),repeating-linear-gradient(1deg,#7a452b,#a56639 2px,#754427 3px,#87502b 5px,#774425 5.5px)'
function box(w,h,d,x,y,z,front,top=dark,side=dark){
 let f=plane(w,h,x,y,z+d/2,front)
 plane(w,h,x,y,z-d/2,side,180)
 for(let a of [-1,1])plane(d,h,x+a*w/2,y,z,side,a*90)
 plane(w,d,x,y+h/2,z,top,0,90);return f
}
function shadow(x,z,w,d,y=.5){plane(w,d,x,y,z,'radial-gradient(ellipse,#000e 12%,#0008 46%,transparent 71%)',0,90)}
let floor=plane(906,906,0,0,0,'radial-gradient(ellipse at 50% 6%,#ffa34668,transparent 47%),radial-gradient(ellipse at 83% 69%,#44659655,transparent 40%),linear-gradient(0deg,#08060990,transparent 42%),repeating-linear-gradient(90deg,#120e0c77 0 1px,transparent 1px 90px),repeating-linear-gradient(0deg,#120e0c88 0 1px,transparent 1px 90px),#504742',0,90)
const noise=document.createElement('canvas');noise.width=noise.height=512;let nc=noise.getContext('2d'),im=nc.createImageData(512,512);for(let i=0;i<im.data.length;i+=4){let v=Math.random()*255;im.data.set([v,v,v,35],i)}nc.putImageData(im,0,0);floor.style.backgroundImage='url('+noise.toDataURL()+'),'+floor.style.backgroundImage;floor.style.backgroundBlendMode='overlay,normal,normal,normal,normal,normal'
plane(905,905,0,380,0,'repeating-linear-gradient(90deg,#080709,#201c19 31px,#060606 32px,#101012 42px)',0,-90)
const sidePanels=[]
for(let a of [-1,1]){
 if(a<0)for(let h of [-1,1]){let panel=plane(451,382,a*450,190,h*225,a>0?'linear-gradient(#0003,#08080966),url(back.webp) '+(h===1?'right':'left')+' top / 200% 124%':'linear-gradient(#05040920,#04030727),url(side.webp) '+(a*h===1?'right':'left')+' top / 200% 111%',-90*a);if(a<0){
 panel.className='solidWall'
 panel.style.backgroundColor='#211a17'
 const light='linear-gradient(transparent 9%,#ffc36e42 12.8%,#ffe5b3 13.15%,#fff3cf 13.47%,#ffc36e3b 13.8%,transparent 18%)'
 panel.style.backgroundImage=light+','+panel.style.backgroundImage
 panel.style.backgroundSize='100% 100%,200% 111%,200% 111%'
 sidePanels.push(panel);panel.onclick=()=>{if(!dragged)library()}}}
 for(let z of [-446,446])box(12,380,12,442*a,190,z,edge,dark,edge)
}
let perPage=18,pages=[],page=0
const wall=plane(902,382,0,190,-450,'linear-gradient(#151a21,#29252a)',0,0,'',2)
wall.className='solidWall'
const albumImg=new Image();albumImg.src='wall.webp';albumImg.onload=drawWall
const shelfImages=new Map(),frontJobs=[],spineJobs=[]
let fetching=0
function fetchSleeves(){
 while(fetching<5&&(frontJobs.length||spineJobs.length)){
  const {id,ready}=frontJobs.shift()||spineJobs.shift()
  fetching++
  imageFor(id).then(ready).finally(()=>{fetching--;fetchSleeves()})
 }
}
function paintCover(c,img,x,top,height,art){
  if(img.naturalWidth)c.drawImage(img,x,top,112,height)
  else c.drawImage(albumImg,...coords(art),x,top,112,height)
  let shine=c.createLinearGradient(x,top,x+112,top+height)
  shine.addColorStop(0,'#fff5db36');shine.addColorStop(.4,'transparent');shine.addColorStop(1,'#1b0a0033')
  c.fillStyle=shine;c.fillRect(x,top,112,height);c.strokeStyle='#efd4a888';c.strokeRect(x,top,112,height)
  // Folded paper and a thin highlight on the exposed spines.
  const edge=c.createLinearGradient(x-2,top,x+4,top)
  edge.addColorStop(0,'#100a05cc');edge.addColorStop(.28,'#e3ca9d')
  edge.addColorStop(.5,'#fff6de66');edge.addColorStop(1,'#18090344')
  c.fillStyle=edge;c.fillRect(x-2,top,4,height)
  c.fillStyle='#ffe5b770';c.fillRect(x,top,112,.85)
}
function drawPile(c,albums,center,y,base,first=0,mount=null,watch=true){
 const count=Math.min(5,albums.length),height=base-y
 for(let k=count-1;k>=0;k--){
  let album=albums[(first+k)%albums.length],t=album.tracks[0],x=center-56+(count-1)*3.5-k*7,top=y-k*1.2
  if(mount){
   const surface=document.createElement('canvas')
   surface.width=230;surface.height=height*2
   mount(surface,k,x,top)
   c=surface.getContext('2d')
   c.scale(2,2);c.translate(2-x,-top)
  }
  c.save();c.shadowColor='#0d0603';c.shadowBlur=9;c.shadowOffsetX=4;c.fillStyle='#170f09';c.fillRect(x-2,top-1,115,height+1);c.restore()
  const id=t.id||t.name+t.artist
  if(!shelfImages.has(id)){
   let im=new Image();shelfImages.set(id,im)
   const ready=url=>{im.src=url||printFor(t)}
   if(t.id){
    const queue=k===0?frontJobs:spineJobs
    queue.push({id:t.id,ready})
    if(queue.length===1)queueMicrotask(fetchSleeves)
   }else ready()
  }
  let img=shelfImages.get(id)
  const ctx=c
  paintCover(ctx,img,x,top,height,album.art)
  if(watch&&!img.naturalWidth)img.addEventListener('load',()=>{
   if(!ctx.canvas.isConnected)return
   if(mount)paintCover(ctx,img,x,top,height,album.art)
   else {
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    drawPile(ctx,albums,center,y,base,first,null,false)
   }
  },{once:true})
  if(k===0)return {x,top,width:112,height}
 }
}
// Keep the generous tap target, but trace only the visible front sleeve.
function frameSleeve(button,front,left,top,w,h){
 button.style.setProperty('--sleeve-x',(front.x-left)*100/w+'%')
 button.style.setProperty('--sleeve-y',(front.top-top)*100/h+'%')
 button.style.setProperty('--sleeve-w',front.width*100/w+'%')
 button.style.setProperty('--sleeve-h',front.height*100/h+'%')
}

function drawSide(){
 const groups=(pages[page]||[]).slice().sort((a,b)=>b.albums.length-a.albums.length)
 if(!groups.length)return
 sidePanels.forEach((panel,index)=>{
  const j=1-index
  panel.replaceChildren()
  const boxes=j?[[3,18,90,12],[3,36,73,12]]:[[11,18,59,12],[11,36,59,12]]
  boxes.forEach(([left,top,w,h],r)=>{
   const strip=document.createElement('div')
   strip.style.cssText='position:absolute;display:flex;left:'+left+'%;top:'+top+'%;width:'+w+'%;height:'+h+'%;background:linear-gradient(#30231b,#805d40);box-shadow:0 3px 3px #070605'
   let count=j?7-r:5
   for(let i=0;i<count;i++){
    let group=groups[(i+r*5+j*10)%groups.length],albums=group.albums,idx=(1+r+j)%albums.length
    const btn=document.createElement('button'),can=document.createElement('canvas')
    btn.style.cssText='position:relative;flex:1;min-width:0;padding:0;display:block;border:none;background:none'
    btn.ariaLabel=albums[idx].artist+' — '+albums[idx].title
    can.width=142;can.height=122;can.style.cssText='width:100%;height:100%;display:block'
    btn.className='sideSleeve'
    frameSleeve(btn,drawPile(can.getContext('2d'),albums,71,5,121,idx),0,0,142,122)
    btn.onclick=e=>{e.stopPropagation();if(!dragged)openStack(group.g,albums[idx].tracks[0])}
    const tag=document.createElement('span');tag.className='sideTag';tag.textContent=group.g
    btn.append(can,tag);strip.append(btn)
   }
   panel.append(strip)
  })
 })
}

const displayedSleeves=[],sleeveEnd=document.createComment('end jackets');scene.append(sleeveEnd)
function drawWall(){
 if(!albumImg.naturalWidth)return
 displayedSleeves.splice(0).forEach(el=>el.remove())
 wall.innerHTML='';let can=document.createElement('canvas');can.width=1672;can.height=941;can.style.cssText='width:100%;height:100%';let c=can.getContext('2d')
 c.filter='saturate(.76) brightness(.94)';c.drawImage(albumImg,0,0);c.filter='none'
 let set=pages[page]||[]
for(let row=0;row<3;row++){
 let y=[162,355,546][row],base=[280,470,665][row]
 let grad=c.createLinearGradient(0,y,0,base);grad.addColorStop(0,'#322119');grad.addColorStop(.85,'#69472c');grad.addColorStop(1,'#edaf6c')
 c.fillStyle=grad;c.fillRect(22,y-2,1629,base-y+2)
 let rowItems=set.slice(Math.ceil(row*set.length/3),Math.ceil((row+1)*set.length/3)),step=1610/Math.max(1,rowItems.length)
 rowItems.forEach((item,j)=>{
 let center=30+(j+.5)*step,albums=item.albums,m=Math.min(5,albums.length),gap=7
 // Keep a solid three-dimensional pack. Composite the overlapping
 // artwork into a single texture so the faces cannot blink independently.
 const thickness=m*1.38,mid=-449.9+thickness/2,shift=(m-1)*gap
 const width=(115+shift)*902/1672,height=(base-y+6)*382/941
 const X=(center-.5-836)*902/1672,Y=381-(y-6+(base-y+6)/2)*382/941
 function layer(w,h,u,v,z,bg,ry=0,rx=0){
  const el=plane(w,h,u,v,z,bg,ry,rx,'',3)
  el.style.pointerEvents='none';displayedSleeves.push(el)
  scene.insertBefore(el,sleeveEnd);return el
 }
 const paper='repeating-linear-gradient(90deg,#462e20 0,#d2b997 .8px,#594633 1.38px)'
 layer(thickness,height-2,X-width/2,Y-1,mid,paper,-90)
 layer(thickness,height-2,X+width/2,Y-1,mid,paper,90)
 layer(width,thickness,X,Y+height/2-1.8,mid,paper.replace('90deg','0deg'),0,90)
 const jacket=layer(width,height,X,Y,mid+thickness/2,'transparent')
 jacket.className='wallJacket'
 const surface=document.createElement('canvas')
 surface.width=(115+shift)*2;surface.height=(base-y+6)*2
 surface.style.cssText='display:block;width:100%;height:100%'
 jacket.append(surface)
 const ctx=surface.getContext('2d')
 ctx.scale(2,2)
 const front=drawPile(ctx,albums,58+shift/2,6,base-y+6)
 frameSleeve(jacket,front,0,0,115+shift,base-y+6)
 c.fillStyle='#ffe2b7';c.font='bold 21px Arial';c.textAlign='center';c.fillText(item.g,center,base+20,step-10)
 let b=document.createElement('button');b.className='cover';b.title=item.g+' · '+albums.length+(albums.length===1?' record':' records');b.ariaLabel=b.title;b.style.cssText='left:'+(center-step/2)/16.72+'%;top:'+y/9.41+'%;width:'+step/16.72+'%;height:15%'
 b.onpointerenter=b.onfocus=()=>jacket.classList.add('lit')
 b.onpointerleave=b.onblur=()=>jacket.classList.remove('lit')
 b.onclick=e=>{
  if(dragged&&e.detail)return
  let local=e.detail?e.offsetX/b.clientWidth*step-step/2:0
  let k=Math.max(0,Math.min(m-1,Math.ceil((-local-56+(m-1)*gap/2)/gap)))
  focusRecord(item.g,albums[k].tracks[0],(center/1672-.5)*902,381-(base+y)*191/941)
 }
 wall.append(b)
 })
}
 wall.prepend(can);drawSide()
}
function shelves(){
 let all=genres();perPage=Math.ceil(all.length/Math.ceil(all.length/18));pages=[]
 for(let i=0;i<all.length;i+=perPage)pages.push(all.slice(i,i+perPage).map(g=>({g,albums:records(g)})))
 page=0;drawWall()
}
for(let y of [253,176,97]){box(897,3,9,0,y,-444,edge,'#9b734f');plane(891,1.45,0,y-1.6,-439,'#f1cd94').style.boxShadow='0 2px 9px #ffad52'}
// Warm indirect light on the service ceiling and along the listening wall.
for(let x of [-253,253]){
 plane(4,885,x,376,0,'#efc994',0,-90).style.boxShadow='0 0 22px 6px #ffc88570'
 plane(119,884,x,377,0,'linear-gradient(90deg,transparent,#ffbd663b,transparent)',0,-90)
}

plane(236,188,298,1,-164,'radial-gradient(ellipse,#ffab4c69,transparent 69%)',0,90)
shadow(298,-164,157,111,1.2)
let travelling=false,settle
const drawWinter=winterScene()
const rib='linear-gradient(#ffa24f52,transparent 16%,#05050860 67%,#000b),radial-gradient(ellipse at 45% 0%,#f8d4a523,transparent 68%),repeating-linear-gradient(90deg,#070708 0px,#2a2624 1px,#18171a 2px,#080809 4px)'
shadow(0,-225,670,220)
box(425,11,87,0,5,-225,'#0d0907')
box(444,99,94,0,57,-225,rib,dark,rib)
box(451,5,101,0,108,-225,'linear-gradient(#c5935f,#4c3728 35%,#231813 86%,#ffce79)','linear-gradient(90deg,#271e19,#8a6c4e 26%,#4b3929 49%,#957045 80%,#30231c)',edge)
plane(437,1,0,105,-176.5,'#ffdf9f').style.boxShadow='0 1px 9px 2px #ffac56'
plane(300,42,0,58,-176.7,'transparent',0,0,'<div class="sign">SIDE A<small>THE LISTENING LOBBY</small></div>',3)
const lightDeck=buildBrunswick()
function deckView(){
 if(current||heard.length){
  const yaw=.29,dist=Math.max(126,baseF*141/innerWidth,baseF*119/view.clientHeight)
  return [-5+Math.sin(yaw)*dist,140+dist*.68,-222+Math.cos(yaw)*dist,yaw,-.60]
 }
 const mobile=innerWidth<700,yaw=.49
 const dist=mobile?Math.max(128,baseF*90/innerWidth):Math.max(103,baseF*132/innerHeight)
 return [-30+Math.sin(yaw)*dist,145+dist*(mobile?.61:.51),-222+Math.cos(yaw)*dist,yaw,mobile?-.53:-.475]
}
shadow(92,-196,55,33,111)
let bell=plane(28,23,92,122,-192,'transparent',0,0,'<div class="bell"><i></i></div>',9);bell.onclick=()=>{if(!dragged)ring()}
let lamps=[];for(let x of [-173,169]){
shadow(x,-221,74,56,111)
let lamp=plane(42,53,x,137,-220,'transparent',0,0,'<div class="lamp"></div>',5);lamps.push([lamp,x])
}
for(let z of [45,106,167,228]){
 let x=-270
 shadow(x,z,155,120)
 for(let a of [-1,1])box(4,29,4,x+a*26,14,z-25,edge)
 box(65,6,61,x,27,z,edge)
 let b=box(66,16,60,x,38,z,'linear-gradient(#294a6d,#10263e)', 'linear-gradient(95deg,#14263a,#31557c 17%,#28496d 70%,#162b46)','linear-gradient(#284568,#102039)')
 b.style.borderRadius='5px'
}
box(68,13,342,414,102,187,wood,wood,wood)
for(let z of [54,139,224,309]){
 shadow(335,z,97,105)
 for(let a of [-1,1])for(let b of [-1,1])box(3, 73,3,335+a*13,35,z+b*13,edge,dark,edge)
 for(let i=0;i<2;i++){let p=plane(46,46,335,i?78:27,z,i?'radial-gradient(ellipse at 35% 18%,#c07d49,#71391f 72%,#2b160c 80%)':'transparent',0,90);p.style.cssText+='border-radius:50%;border:2px solid #ae794d;'+(i?'box-shadow:0 3px 0 #462211,0 6px 0 #1e100b':'')}
}
let cam=[innerWidth<700?0:-28,168,innerWidth<700?337:245,innerWidth<700?0:.075,-.042],target=cam.slice(),dragged=false,hold=null,keys={},f
function go(n){clearTimeout(focusTimer);returnView=null;desired=1;target=n===1?deckView():n===2?[0,174,-113,0,.16]:[innerWidth<700?0:-28,168,innerWidth<700?337:245,innerWidth<700?0:.075,-.042];cam[3]+=2*pi*Math.round((target[3]-cam[3])/(2*pi))}
let baseF,zoom=1,desired=1,points=new Map(),pinch=null,focusTimer,returnView
function lens(){
 f=baseF*zoom
 view.style.perspective='none'
 $('factor').textContent=Number(zoom.toFixed(1))+'×'
 $('zoomIn').disabled=zoom>=7.99
 $('zoomOut').disabled=zoom<=.801
}
function resize(){baseF=Math.max(innerHeight*.76,Math.min(innerHeight*.88,innerWidth*.49));lens();render()}
function changeZoom(next,x=innerWidth/2,y=innerHeight/2){
 clearTimeout(focusTimer)
 next=Math.min(8,Math.max(.8,next))
 const offset=(p)=>Math.atan(p/(baseF*next))-Math.atan(p/(baseF*desired))
 target[3]+=offset(x-innerWidth/2)/Math.max(.6,Math.cos(target[4]))
 target[4]=Math.min(.68,Math.max(-.85,target[4]+offset(y-innerHeight/2)))
 desired=next
}
$('zoomIn').onclick=()=>changeZoom(desired*1.42)
$('zoomOut').onclick=()=>changeZoom(desired/1.42)
$('factor').onclick=()=>changeZoom(1)
function focusRecord(g,t,x,y){
 clearTimeout(focusTimer)
 returnView={pose:target.slice(),scale:desired}
 target=[x,Math.max(203,y),-126,0,Math.atan2(Math.min(0,y-203),324)]
 cam[3]-=Math.round(cam[3]/(2*pi))*2*pi
 desired=Math.max(1.4,Math.min(4,Math.min(innerWidth,innerHeight)*.49*324/(baseF*60)))
 focusTimer=setTimeout(()=>{if(!modal.open)openStack(g,t)},640)
}
modal.addEventListener('close',()=>{
 if(returnView){target=returnView.pose;desired=returnView.scale;returnView=null}
})
function measure(){
 let [a,b]=[...points.values()]
 return {d:Math.max(5,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
}
function render(){
 drawWinter(cam,f)
 let [x,y,z,a,b]=cam;lightDeck(x,y,z);for(let [obj,cx] of [[bell,92],...lamps]){let dx=x-cx,dz=z+(192);obj.style.transform=obj.style.transform.replace(/rotateY[(][^)]+[)]/,'rotateY('+Math.atan2(dx,dz)+'rad)')};scene.style.setProperty('--eye','perspective('+f+'px) translateZ('+f+'px) rotateX('+b+'rad) rotateY('+(-a)+'rad) translate3d('+(-x)+'px,'+y+'px,'+(-z)+'px)')
}
let stickX=0,stickY=0
let pad=$('walkPad'),knob=pad.firstElementChild
function steer(e){
 let r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 let length=Math.max(r.width*.33,Math.hypot(dx,dy))
 stickX=dx/length;stickY=-dy/length
 knob.style.transform='translate('+stickX*29+'%,'+(-stickY)*29+'%)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=()=>{stickX=stickY=0;knob.style.transform=''}
function walk(u,v){
 let a=target[3],x=target[0]+u*Math.cos(a)-v*Math.sin(a),z=target[2]-u*Math.sin(a)-v*Math.cos(a)
 function allowed(x,z){return !(Math.hypot(x-298,z+164)<90||Math.abs(x)>418||Math.abs(z)>408||Math.abs(x)<244&&z< -146&&z> -301||x>295&&z>0||x< -215&&x> -323&&z>0&&z<285)}
 if(allowed(x,target[2]))target[0]=x
 if(allowed(target[0],z))target[2]=z
 target[1]=168
}
view.onpointerdown=e=>{
 if(modal.open)return
 clearTimeout(focusTimer)
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(points.size>1){
  dragged=true;hold=null;pinch=measure()
  for(let id of points.keys())if(view.hasPointerCapture(id)||e.pointerType==='touch')view.setPointerCapture(id)
  return
 }
 dragged=false;hold=[e.clientX,e.clientY,...target]
 if(e.target===view||e.target===floor)view.setPointerCapture(e.pointerId)
}
window.addEventListener('pointermove',e=>{
 if(!points.has(e.pointerId))return
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch&&points.size>1){
  let m=measure()
  changeZoom(desired*m.d/pinch.d,pinch.x,pinch.y)
  target[3]+=(m.x-pinch.x)/(baseF*desired)
  target[4]=Math.max(-.85,Math.min(.68,target[4]+(m.y-pinch.y)/(baseF*desired)))
  pinch=m;return
 }
 if(!hold)return
 let dx=e.clientX-hold[0],dy=e.clientY-hold[1]
 if(Math.abs(dx)+Math.abs(dy)>5)dragged=true
 if(dragged){target[3]=hold[5]+dx/f;target[4]=Math.max(-.85,Math.min(.68,hold[6]+dy/f))}
})
view.addEventListener('click',e=>{
 if(!dragged&&lightDeck.hit?.(e.clientX,e.clientY)){e.stopPropagation();go(1)}
},true)
function finishPointer(e){
 if(!points.delete(e.pointerId))return
 if(e.type==='pointerup'&&hold&&!dragged&&!lightDeck.hit?.(e.clientX,e.clientY)&&(e.target===view||e.target===floor)){
  let u=(e.clientX-innerWidth/2)/f*95;for(let k=0;k<10;k++)walk(u/10,9)
 }
 hold=null;if(points.size<2)pinch=null
}
window.addEventListener('pointerup',finishPointer)
window.addEventListener('pointercancel',finishPointer)
view.addEventListener('wheel',e=>{
 e.preventDefault()
 changeZoom(desired*Math.exp(-Math.max(-.4,Math.min(.4,e.deltaY*(e.deltaMode?0.064:e.ctrlKey?.009:.002)))),e.clientX,e.clientY)
},{passive:false})
window.onkeydown=e=>{if(!$('modal').open)keys[e.code]=1};window.onkeyup=e=>delete keys[e.code];window.onblur=()=>{points.clear();pinch=null;keys={};hold=null}
let last=0
function frame(t){let dt=Math.min(.06,(t-last)/1000);last=t
 let h=k=>keys[k]||0;if(!$('modal').open){
 target[3]+=(h('ArrowLeft')-h('ArrowRight'))*dt*1.65
 let u=h('KeyD')-h('KeyA')+stickX,v=h('ArrowUp')+h('KeyW')-h('KeyS')-h('ArrowDown')+stickY
 if(u||v){let speed=dt*150/Math.max(1,Math.hypot(u,v));walk(u*speed,v*speed)}}
 let moving=Math.abs(desired-zoom)>.0004
 if(moving){zoom+=(desired-zoom)*(1-Math.exp(-dt*12));lens()}
 if(moving||cam.some((v,i)=>Math.abs(v-target[i])>(i<3?.05:.00035))){
  cam=cam.map((v,i)=>v+(target[i]-v)*(1-Math.exp(-dt*8)))
  travelling=true;render();clearTimeout(settle)
  settle=setTimeout(()=>{travelling=false;cam=target.slice();zoom=desired;lens();render()},115)
 }
 lightDeck.draw?.(t)
 requestAnimationFrame(frame)}
new ResizeObserver(()=>drawWinter(cam,f)).observe(view)
window.onresize=resize;resize();shelves();requestAnimationFrame(frame)
for(let z of [-380,-323,-233,-120,40,200,310]){
 let sheen=plane(242,87,330,.2,z,'radial-gradient(ellipse,#ffbc6838,transparent 70%)',0,90)
 sheen.style.pointerEvents='none'
}
new ResizeObserver(()=>document.body.style.setProperty('--player-height',player.offsetHeight+'px')).observe(player)

// Listening history belongs to this browser, never to the public collection.
const historyKey='sideA.listens.v1'
let heard=[],deskParts=[],logged=false
function restoreListens(){
 const byId=new Map(tracks.filter(t=>t.id).map(t=>[t.id,t]))
 heard=[]
 try{
  const ids=JSON.parse(localStorage.getItem(historyKey)||'[]')
  if(Array.isArray(ids))heard=ids.map(id=>byId.get(id)).filter(Boolean)
 }catch{}
 deskPile()
}
function recordListen(t){
 if(logged||current!==t||!t.id)return
 logged=true
 if(heard[0]?.id===t.id)return
 heard.unshift(t)
 try{localStorage.setItem(historyKey,JSON.stringify(heard.map(s=>s.id)))}catch{}
}
function showListens(){
 const list=heard.slice()
 if(!list.length)return
 let shown=0
 openBox('Listening history','<div id="listens"></div><button class="action" id="older">Earlier tracks</button>')
 function more(){
  const end=Math.min(shown+50,list.length)
  for(;shown<end;shown++){
   const t=list[shown],b=document.createElement('button')
   b.className='row'
   b.innerHTML='<i class="listenArt"></i><span dir="auto">'+esc(t.name)+'<small>'+esc(t.artist)+' · '+esc(genre(t))+'</small></span>'+icon('play')
   b.firstChild.dataset.print=tracks.indexOf(t)
   b.onclick=()=>play(t)
   $('listens').append(b)
  }
  $('older').hidden=shown===list.length
 }
 $('older').onclick=more;more()
}
// The built-in collection has track IDs but no album field. Reuse matching
// Spotify artwork when it resolves, without requesting the entire collection.
const sleeveImages=new Map()
function jackets(){
 // A record on the turntable has one jacket even when several tracks were played.
 const unique=new Map()
 for(const t of current?[current,...heard]:heard){
  const id=t.album?JSON.stringify([who(t),key(t.album)]):sleeveImages.get(t.id)||t.id||t
  if(!unique.has(id))unique.set(id,t)
  if(unique.size===16)break
 }
 return [...unique.values()].reverse()
}
function deskPile(drop=false){
 deskParts.forEach(p=>p.remove());deskParts=[]
 const pile=jackets()
 if(!pile.length)return
 const size=32,scale=10
 let y=110.52
 pile.forEach((t,i)=>{
  let seed=Array.from(t.id||t.name).reduce((v,s)=>(Math.imul(v,31)+s.codePointAt(0))>>>0,71)
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const angle=rand()*13-6.5,x=33+rand()*2.2-1.1,z=-215+rand()*2.4-1.2
  const thickness=.36+rand()*.14,top=i===pile.length-1
  const tint=['#923d2a','#393a35','#b5905f','#294357','#d3b790','#675043'][seed%6]
  function part(w,h,dx,dy,dz,ry,rx,bg){
   const a=angle*pi/180
   const p=plane(w,h,x+dx*Math.cos(a)+dz*Math.sin(a),y+dy,z+dz*Math.cos(a)-dx*Math.sin(a),bg,angle+ry,rx,'',scale)
   p.style.pointerEvents='none';deskParts.push(p)
   if(top&&drop&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const end=p.style.transform
    p.animate([{transform:end.replace('translate3d(','translate3d(14px,-55px,5px) translate3d(')},{transform:end}],{duration:320,easing:'cubic-bezier(.24,.5,.55,1)'})
   }
   return p
  }
  // Four narrow folds, with a darker opening and a pale inner sleeve.
  for(let s of [-1,1]){
   const edge='linear-gradient(#e8d2ad,'+tint+' 31%,#725b46 68%,#241309)'
   part(size,thickness+.04,0,thickness/2,s*16,s<0?180:0,0,edge)
   part(size,thickness+.04,s*16,thickness/2,0,s*90,0,s<0?edge:'linear-gradient(#d5b792,#241708 35%,#ae946e 65%,#261508)')
  }
  const face=part(size,size,0,thickness,0,0,90,'#281d13')
  face.className='deskSleeve'
  const print=document.createElement('i');face.append(print);applyPrint(print,t)
  if(i===0)face.style.boxShadow='4px 7px 14px 4px #140800b3,0 0 4px #120700'
  if(t.id&&!t.album&&!sleeveImages.has(t.id)){
   imageFor(t.id).then(url=>{
    if(!url||sleeveImages.has(t.id))return
    sleeveImages.set(t.id,url)
    if(face.isConnected&&jackets().length!==pile.length)deskPile()
   })
  }
  if(top){
   face.style.pointerEvents='auto'
   face.title='Listening history · '+t.artist+' — '+t.name
   face.setAttribute('role','button');face.tabIndex=0
   face.setAttribute('aria-label',face.title)
   face.onclick=()=>{if(!dragged)heard.length?showListens():openStack(genre(t),t)}
   face.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dragged=false;face.click()}}
  }
  y+=thickness
 })
}
restoreListens()
