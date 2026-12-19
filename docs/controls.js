const view=$('view'),pi=Math.PI
let lightDeck,travelling=false,settle
let page=0,perPage=33
function drawWall(){lightDeck.populate(genres().slice(page*perPage,(page+1)*perPage))}
function shelves(){page=0;drawWall()}
function deskPile(drop=false){lightDeck.history(jackets(),drop)}
function render(){lightDeck.invalidate()}
function deckView(){
 if(current||heard.length){
  const yaw=.29,dist=Math.max(126,baseF*141/innerWidth,baseF*119/view.clientHeight)
  return [-5+Math.sin(yaw)*dist,140+dist*.68,-222+Math.cos(yaw)*dist,yaw,-.60]
 }
 const mobile=innerWidth<700,yaw=.49
 const dist=mobile?Math.max(128,baseF*90/innerWidth):Math.max(103,baseF*132/innerHeight)
 return [-30+Math.sin(yaw)*dist,145+dist*(mobile?.61:.51),-222+Math.cos(yaw)*dist,yaw,mobile?-.53:-.475]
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
function focusRecord(g,t,x,y,side){
 clearTimeout(focusTimer)
 returnView={pose:target.slice(),scale:desired}
 target=side?[-178,y,-x,pi/2,0]:[x,Math.max(203,y),-126,0,Math.atan2(Math.min(0,y-203),306)]
 cam[3]-=Math.round((cam[3]-target[3])/(2*pi))*2*pi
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
 function allowed(x,z){return !(Math.hypot(x-298,z+164)<90||x< -338||x>418||Math.abs(z)>408||Math.abs(x)<244&&z< -146&&z> -301||x>295&&z>0||x< -215&&x> -323&&z>0&&z<285)}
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
 view.setPointerCapture(e.pointerId)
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
function finishPointer(e){
 if(!points.delete(e.pointerId))return
 if(e.type==='pointerup'&&hold&&!dragged)lightDeck.hit(e.clientX,e.clientY)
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

function fallback(){
 const message=document.createElement('div')
 message.className='compat'
 message.innerHTML='WebGL unavailable · <a href="classic.html">Use the classic lobby</a>'
 document.body.append(message)
}
function begin(){
 const canvas=document.createElement('canvas')
 const options={alpha:false,antialias:true,powerPreference:'high-performance'}
 const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options)
 if(!context){location.replace('classic.html?mode=compat');return}
 view.replaceChildren(canvas)
 const renderer=new THREE.WebGLRenderer({...options,context,canvas})
 lightDeck=hotel(THREE,renderer)
 canvas.addEventListener('webglcontextrestored',render)
 new ResizeObserver(render).observe(view)
 window.onresize=resize
 resize();restoreListens();shelves();lightDeck.draw(performance.now(),true);requestAnimationFrame(frame)
}
try{begin()}catch(err){console.error(err);fallback()}
