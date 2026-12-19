// Glass, distant street and reflected lights have separate depths.
function winterWindows(){
 const panes=[],streetView=exterior()
 for(const side of [false,true]){
  const glass=plane(902,380,side?450:0,190,side?0:450,'transparent',side?-90:180,0,'',2)
  glass.className='glazing'
  glass.innerHTML='<div class="reflection"></div><div class="mullions"></div>'
  const [reflection]=glass.children

  const reflections=[]
  for(let row of [-254,-196])for(let i=-3;i<=3;i++){
   const glint=document.createElement('i')
   reflection.append(glint)
   reflections.push([glint,side?row:-i*59,side?450-i*59:450-row])
  }
  panes.push({side,reflections})
  const trim='linear-gradient(90deg,#080a0e,#3d3630 18%,#151416 28%,#09090a 91%,#8c6b4a)'
  for(let j=-3;j<=3;j++){
   const u=j*128
   box(side?10:5,380,side?5:10,side?445:u,190,side?u:445,trim,dark,trim)
  }
  for(let [h,w] of [[8,16],[289,5],[366,28]])
   box(side?12:902,w,side?902:12,side?445:0,h,side?0:445,'#141415','#544337','#171619')
  plane(890,1.4,side?436:0,349,side?0:436,'#ffdda0',side?-90:180).style.boxShadow='0 3px 18px 3px #ffad5877'
 }
 return (cam,f)=>{
  streetView(cam,f)
  const [x,y,z]=cam
  for(const {side,reflections} of panes){
   let eye=side?z:-x,d=450-(side?x:z)
   for(const [dot,u,depth] of reflections){
    const t=d/(d+depth)
    dot.style.transform='translate('+((451+eye+(u-eye)*t)*2)+'px,'+((380-y-(307-y)*t)*2)+'px) scale('+t+')'
   }
  }
 }
}

// World-space lighting and foliage. One transparent drawing surface keeps
// the number of composited layers independent of the number of branches.
function winterScene(){
 const glass=winterWindows()
 const canvas=document.createElement('canvas')
 canvas.id='winter';scene.append(canvas)
 const c=canvas.getContext('2d')
 let seed=2412
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const TAU=2*Math.PI,cos=Math.cos,sin=Math.sin
 function texture(w,h,paint){
  const img=document.createElement('canvas');img.width=w;img.height=h
  paint(img.getContext('2d'));return img
 }
 function gradient(g,colors){
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function halo(colors){
  return texture(160,160,g=>{
   g.fillStyle=gradient(g.createRadialGradient(80,80,0,80,80,80),colors)
   g.fillRect(0,0,160,160)
  })
 }
 const glow=halo(['#fffef0','#ffeebbaa','#ffb44952','#ff92211a','#ffae3400'])
 const soft=halo(['#ffdfa340','#ffc37427','#ffbc640d','#ff992200'])
 const bulb=texture(192,192,g=>{
  g.beginPath();g.arc(96,96,90,0,TAU)
  g.fillStyle=gradient(g.createRadialGradient(94,98,1,96,96,91),['#fffde5','#ffe49d94','#ffcc7233','#fff5bf66'])
  g.fill();g.strokeStyle='#ffe3ad';g.lineWidth=4;g.stroke()
  g.beginPath();g.arc(96,96,79,3.42,4.11);g.strokeStyle='#fffdf4';g.lineWidth=7;g.stroke()
  g.fillStyle='white';g.beginPath();g.arc(165,117,6,0,TAU);g.fill()
 })
 const golds=['#ffebaf','#ce923c','#906438','#eed6aa'].map(col=>texture(112,112,g=>{
  g.beginPath();g.arc(56,56,54,0,TAU);g.clip()
  g.fillStyle=gradient(g.createRadialGradient(32,24,1,51,52,63),['#fffbe3',col,'#ad7031','#5d3214',col]);g.fillRect(0,0,112,112)
  g.fillStyle='#25120078';g.beginPath();g.ellipse(65,71,51,13,-.26,0,TAU);g.fill()
  g.fillStyle='#fff7cf';g.fillRect(25,21,9,16);g.fillRect(36,20,4,15)
  for(let i=0;i<10;i++){g.fillStyle='#fff8c988';g.fillRect(i*12,56+sin(i*.4)*5,3,3)}
 }))
 const sprigs=Array.from({length:12},(_,i)=>texture(200,112,g=>{
  g.lineCap='round'
  const snow=i%4
  function stroke(x,y,u,v,color,w){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  function twig(x,y,len,a){
   stroke(x,y,x+len*cos(a),y+len*sin(a),'#4f402b',3)
   for(let k=0;k<92;k++){
    let t=rand(),u=x+len*t*cos(a),v=y+len*t*sin(a)
    let alpha=a+(rand()>.5?1:-1)*(.45+rand()*.98),l=(7+rand()*11)*(1.3-t*.6)
    let light=rand()+snow*.154
    stroke(u,v,u+l*cos(alpha),v+l*sin(alpha),light<.48?'#13231d':light<.72?'#344035':light<.9?'#747a64':light<1.09?'#aba995':light<1.27?'#e0d6c2':'#fff5e4',1.4+rand()*2.1)
   }
  }
  twig(6,56,168,0)
  for(let j=0;j<10;j++)twig(15+j*13,56,52-j*1.6,(j%2?1:-1)*(.48+rand()*.34))
 }))
 // Pre-filter fine needles at distance so the snow stays soft while walking.
 for(const img of sprigs){
  img.medium=texture(80,45,g=>{g.imageSmoothingQuality='high';g.drawImage(img,0,0,80,45)})
  img.small=texture(32,18,g=>{g.imageSmoothingQuality='high';g.drawImage(img.medium,0,0,32,18)})
 }
 const tree=[],cx=298,cz=-164
 function item(x,y,z,img,w,h=w,angle=0){tree.push({x:cx+x,y,z:cz+z,img,w,h,angle})}
 for(let i=-3;i<20;i++){
  const y=42+i*10.4,r=69*(1-i/21)**.83,n=Math.round(8+r*.41)
  for(let j=0;j<n;j++){
   let a=(j+rand()*.6)*TAU/n+i*.84,len=r*(.79+rand()*.29)
   for(let k=1;k<=3;k++){
    const reach=len*k/3
    item(cos(a)*reach,y+rand()*9-5+(3-k)*4,sin(a)*reach,sprigs[Math.floor(rand()*12)],20+r*.23,13+rand()*7,rand()*.57-.24)
   }
   if(rand()<.38)item(cos(a)*(len+6),y+rand()*8,sin(a)*(len+6),glow,9+rand()*7)
  }
 }
 for(let i=0;i<72;i++){
  let a=i*2.4,y=17+i*3.02+rand()*5,r=72*Math.pow((257-y)/215,.84)+5
  item(cos(a)*r,y,sin(a)*r,golds[i%4],7+rand()*6)
 }
 for(let i=0;i<122;i++){
  let a=i*.42,y=15+i*1.92,r=71*Math.pow((257-y)/215,.84)+8
  item(cos(a)*r,y,sin(a)*r,glow,12)
  item(cos(a)*r,y,sin(a)*r,bulb,1.65)
 }
 const star=Array.from({length:46},(_,i)=>{
  let v=(i+.5)*2/46-1,a=i*2.4,r=15+rand()*7
  return [cx+cos(a)*r*Math.sqrt(1-v*v),265+v*r,cz+sin(a)*r*Math.sqrt(1-v*v)]
 })
 let W,H,project
 let sortYaw=Infinity,sortPitch=Infinity
 function draw(cam,f){
  glass(cam,f)
  W=view.clientWidth;H=view.clientHeight
  if(!W||!H)return
  const ratio=Math.min(devicePixelRatio,1.55,Math.sqrt(1850000/W/H))
  const w=Math.round(W*ratio),h=Math.round(H*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,W+1,H+1)
  const [X,Y,Z,A,B]=cam,sa=sin(A),ca=cos(A),sb=sin(B),cb=cos(B)
  function camera(x,y,z){
   x-=X;y=Y-y;z-=Z
   let v=x*sa+z*ca
   return [x*ca-z*sa,y*cb-v*sb,-v*cb-y*sb]
  }
  function screen([x,y,z]){return [W/2+f*x/z,H/2+f*y/z,f/z]}
  project=(x,y,z)=>screen(camera(x,y,z))
  function sprite(img,p,w,h=w,a=0){
   const [x,y,s]=p
   if(s<=0||x+w*s<0||x-w*s>W||y+h*s<0||y-h*s>H)return
   if(img.small)img=w*s*ratio<50?img.small:w*s*ratio<115?img.medium:img
   if(!a){c.drawImage(img,x-w*s/2,y-h*s/2,w*s,h*s);return}
   c.save();c.translate(x,y);c.rotate(a);c.drawImage(img,-w*s/2,-h*s/2,w*s,h*s);c.restore()
  }
  function tube(start,end,diam,palette){
   let a=camera(...start),b=camera(...end)
   if(a[2]<4&&b[2]<4)return
   if(b[2]<4)[a,b]=[b,a]
   if(a[2]<4)a=a.map((v,i)=>v+(b[i]-v)*(4-a[2])/(b[2]-a[2]))
   const [x,y,s]=screen(a),[u,v,t]=screen(b),r=s*diam/2,q=t*diam/2
   if(Math.max(x+r,u+q)<0||Math.min(x-r,u-q)>W||Math.max(y+r,v+q)<0||Math.min(y-r,v-q)>H)return
   const len=Math.hypot(v-y,u-x)||1,m=(v-y)/len,n=(x-u)/len
   c.beginPath();c.moveTo(x-m*r,y-n*r);c.lineTo(u-m*q,v-n*q);c.lineTo(u+m*q,v+n*q);c.lineTo(x+m*r,y+n*r);c.closePath()
   const mid=(r+q)*.5,px=(x+u)/2,py=(y+v)/2
   c.fillStyle=typeof palette==='string'?palette:gradient(c.createLinearGradient(px-m*mid,py-n*mid,px+m*mid,py+n*mid),palette)
   c.fill()
  }
  const steel=['#08080a','#242326','#4c4440','#262427','#0b0b0d','#17171a'],brass=['#301906','#ffe2a3','#aa7438','#46220d']
  const runs=[[-392,21],[-353,32],[-320,16],[-152,14],[-126,25],[114,16],[147,34],[188,24],[351,21],[392,30]]
  runs.sort((a,b)=>Math.abs(b[0]-X)-Math.abs(a[0]-X))
  for(let [x,d] of runs){
   for(let i=0;i<9;i++){
    let z=-450+100*i
    tube([x,359,z],[x,359,z+100.2],d,steel)
    tube([x,359,z],[x,359,z+4],d+2,['#060606','#343434','#0b0a0b'])
    tube([x,359,z+4],[x,359,z+4.7],d+2,'#524942')
   }
  }
  for(let z of [-254,-196]){
   for(let x of [-188,188])tube([x,335,z],[x,380,z],1.5,steel)
   tube([-209,335,z],[209,335,z],4,steel)
   for(let i=-3;i<=3;i++){
    const x=i*59,y=298+((i+3)%2)*5
    tube([x,335,z],[x,y+13,z],.8,'#100d0c')
    tube([x,y+13,z],[x,y+6,z],5,brass)
    const p=project(x,y,z)
    sprite(soft,p,99);sprite(glow,p,54);sprite(bulb,p,18)
    tube([x,y+4,z],[x,y-4,z],2,'#fffde8')
    sprite(glow,p,15)
   }
  }
  const center=project(cx,143,cz)
  if(Math.hypot(cx-X,cz-Z)>180&&(center[2]<0||center[0]+170*center[2]<0||center[0]-170*center[2]>W))return
  tube([cx,10,cz],[cx,259,cz],6,'#3a2110')
  const heading=Math.atan2(cx-X,cz-Z)
  if(Math.abs(A-sortYaw)+Math.abs(B-sortPitch)>.024){
  sortYaw=A;sortPitch=B
  tree.forEach(t=>{t.depth=(t.x-X)*sa+(t.z-Z)*ca+(Y-t.y)*sb/Math.max(.1,cb)})
  tree.sort((a,b)=>a.depth-b.depth)
  }
  for(let t of tree){
   const p=project(t.x,t.y,t.z)
   if(p[2]<=0||p[2]>f/7)continue
   let dir=cos(heading)*(t.x-cx)-sin(heading)*(t.z-cz)
   sprite(t.img,p,t.w,t.h,t.h===t.w?0:t.angle-dir*.005+(t.y>190?(t.y-190)*.022:0))
  }
  for(const end of star){tube([cx,265,cz],end,.68,brass);sprite(golds[0],project(...end),1.3)}
  sprite(glow,project(cx,265,cz),25)
 }
 return draw
}
