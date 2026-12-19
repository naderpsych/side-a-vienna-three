function hotel(T,renderer){
 const world=new T.Scene(),camera=new T.PerspectiveCamera(60,1,1.8,16000)
 renderer.setClearColor(0x101929)
 const room=new T.Group(),shelves=new T.Group(),pile=new T.Group(),deck=new T.Group()
 world.add(room,shelves,pile,deck)
 let dirty=true
 function invalidate(){dirty=true}
 const street=city(T,world,camera,renderer,invalidate)
 const PI=Math.PI,V=T.Vector3,boxGeo=new T.BoxGeometry(),flat=new T.PlaneGeometry(),cyl=new T.CylinderGeometry(1,1,1,24),ball=new T.SphereGeometry(1,18,12)
 const mats=new Map()
 function mat(m){
  if(m.isMaterial)return m
  if(!mats.has(m))mats.set(m,new T.MeshStandardMaterial({color:m,roughness:.72}))
  return mats.get(m)
 }
 const fixed=color=>new T.MeshBasicMaterial({color})
 const gold=new T.MeshStandardMaterial({color:0xe6ad60,metalness:.48,roughness:.28})
 const charcoal=0x201f22,iron=0x151519,warm=fixed(0xffdea0)
 function put(g,m,x,y,z,w,h,d,parent=room){
  const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 const box=(...a)=>put(boxGeo,...a),round=(m,x,y,z,r,h,p)=>put(cyl,m,x,y,z,r,h,r,p)
 function rod(m,x,y,z,X,Y,Z,r,p){
  const v=new V(X-x,Y-y,Z-z),o=round(m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),p)
  o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o
 }
 function face(m,x,y,z,w,h,ry=0,rx=0,p=room){
  const o=put(flat,m,x,y,z,w,h,1,p);o.rotation.set(rx,ry,0,'YXZ');return o
 }
 function tex(canvas){
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function ink(canvas,alpha=false){return new T.MeshBasicMaterial({map:tex(canvas),transparent:alpha,depthWrite:!alpha})}
 function text(s,w=640,h=96,size=65,font='Georgia',col='#ffe2ad'){
  return surface(w,h,c=>{c.fillStyle=col;c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,w/2,h*.53,w*.96)})
 }
 function radial(col){return surface(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(0,0,128,128)})}
 const shade=ink(radial('#050302e8'),true)
 const shadow=(x,y,z,w,d,p)=>face(shade,x,y,z,w,d,0,-PI/2,p)
 const flare=new T.SpriteMaterial({map:tex(radial('#ffb33c6a')),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 function glow(x,y,z,r){const o=new T.Sprite(flare);o.position.set(x,y,z);o.scale.set(r,r,1);room.add(o)}
 let seed=102
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function surface(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d');draw(c,w,h)
  return canvas
 }
 const walnut=surface(560,320,(c,w,h)=>{
  let buf=c.createImageData(w,h)
  let grain=Array.from({length:2000},()=>random())
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let v=j+7*Math.sin(i*.006+j*.023)+3*Math.sin(i*.016+j*.008)+Math.cos(i*.032)+14*Math.sin(i*.002-j*.019)
   let b=1+.095*Math.sin(v*.37)+.10*Math.sin(v*.15)+.065*Math.cos(v*.7)+.19*(grain[Math.floor(v+80)]-.5)+.09*Math.cos(i*.023+v*.041)+.23*(random()-.5)
   if(random()<.002)b+=.7
   buf.data.set([91*b,49*b,26*b,255],4*(i+j*w))
  }
  c.putImageData(buf,0,0)
 })

 const wood=new T.MeshStandardMaterial({map:tex(walnut),roughness:.42})
 world.add(new T.HemisphereLight(0xffedd9,0xb8a0a0,1.27))
 const keyLight=new T.DirectionalLight(0xffedd5,1.7);keyLight.position.set(-160,340,200);world.add(keyLight)
 for(const x of [-148,148]){
  const l=new T.PointLight(0xffc27e,36000,370,2);l.position.set(x,237,-196);world.add(l)
 }
 const tile=surface(1024,1024,(c,w,h)=>{
  c.fillStyle='#252122';c.fillRect(0,0,w,h)
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   c.fillStyle='rgba(229,212,191,'+(.21+random()*.025)+')';c.fillRect(i*102.4,j*102.4,101.35,101.35)
  }
  for(let i=0;i<130000;i++){c.fillStyle=random()<.5?'#00000010':'#ffffff0a';c.fillRect(random()*w,random()*h,2,1)}
 })
 const ground=face(new T.MeshStandardMaterial({map:tex(tile),roughness:.62}),0,0,0,902,902,0,-PI/2)
 box(charcoal,0,384,0,906,8,906)
 for(let x of [-249,249]){
  box(warm,x,377,0,2.5,1,899)
  const spill=surface(128,64,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ffca6800');g.addColorStop(.5,'#ffc9696b');g.addColorStop(1,'#ffca6800');c.fillStyle=g;c.fillRect(0,0,w,h)
  })
  face(ink(spill,true),x,379,0,154,898,0,PI/2)
 }
 const wallMat=ink(surface(1024,512,(c,w,h)=>{
  c.fillStyle='#232124';c.fillRect(0,0,w,h)
  for(let row of [73,178,283]){
   const g=c.createLinearGradient(0,row-10,0,row+104)
   ;['#211c19','#574132','#392a20','#936341','#ffce87','#110f10'].forEach((col,i)=>g.addColorStop([0,.16,.52,.79,.88,1][i],col))
   c.fillStyle=g;c.fillRect(0,row-10,w,114)
  }
  for(let i=0;i<65000;i++){c.fillStyle=random()<.5?'#0000000e':'#ffffff09';c.fillRect(w*random(),h*random(),2,1)}
 }))
 // Listening wall, in local coordinates. The original veneer and grille
 // photographs are UV mapped onto individual cabinet fronts.
 const bays=[[-404,-123,5],[19,422,7],[-404,-123,5],[19,354,6]]
 const spots=[]
 for(const [i,[a,b,n]] of bays.entries()){
  for(let j=0;j<n;j++)spots.push([a+(j+.5)*(b-a)/n,i<2?268:193])
 }
 function listening(bay){
  const wall=surface(1800,760,(c,w,h)=>{
   c.fillStyle='#1c191b';c.fillRect(0,0,w,h)
   function wash(x,y,rx,ry,color){
    c.save();c.translate(900+x*2,h-y*2);c.scale(rx*2,ry*2)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   for(const x of [-340,-201,102,246,364]){
    wash(x,265,106,151,'#ffad656c');wash(x,136,95,71,'#ff994549')
   }
   for(const x of [-445,450])wash(x,207,77,259,'#0049878c')
   for(const [i,[a,b]] of bays.entries()){
    const y=i<2?241:166
    wash((a+b)/2,y-11,(b-a)*.63,35,'#030102f0')
    wash((a+b)/2,y+5,(b-a)*.72,24,'#ffc68795')
   }
   for(const x of [-365,-225,175,373])wash(x,65,100,97,'#090303dc')
   wash(-50,309,800,19,'#ffbf7654')
   for(let i=0;i<140000;i++){c.fillStyle=random()<.5?'#ffffff08':'#00000011';c.fillRect(random()*w,random()*h,1.7,1.7)}
  })
  face(ink(wall),0,190,-450,902,381,0,0,bay)
  const B=(m,x,y,z,w,h,d)=>box(m,x,y,z,w,h,d,bay)
  const R=(m,x,y,z,X,Y,Z,r)=>rod(m,x,y,z,X,Y,Z,r,bay)
  const steel=0x82766a
  B(warm,0,309,-444,896,1.65,3)
  for(const [i,[a,b]] of bays.entries()){
   const y=i<2?241:166
   B(iron,(a+b)/2,y,-439,b-a+3,6,22)
   B(0x392920,(a+b)/2,y+2.8,-428,b-a+3,.65,.9)
  }
  const atlas=new Image(),paint=[]
  function detail(x,y,z,w,h,u,v,U,V){
   const m=ink(surface(Math.round((U-u)*2.53),Math.round((V-v)*2.53),(c,W,H)=>{c.fillStyle='#201813';c.fillRect(0,0,W,H)}))
   paint.push(()=>{const t=m.map.image;t.getContext('2d').drawImage(atlas,u*atlas.width/700,v*atlas.height/350,(U-u)*atlas.width/700,(V-v)*atlas.height/350,0,0,t.width,t.height);m.map.needsUpdate=true})
   face(m,x,y,z,w,h,0,0,bay)
  }
  atlas.onload=()=>{paint.forEach(fn=>fn());invalidate()}
  atlas.src='side.webp'
  // Recessed matte door and brushed lever
  B(0x0c0909,-54,147,-448,115,294,4)
  B(0x211e1e,-54,143,-445,103,285,3)
  detail(-54,143,-443.38,103,285,269,56,345,305)
  for(const x of [-108,0])B(0x231f20,x,146,-441,5.5,292,11)
  B(0x242023,-54,291,-441,114,6,11)
  R(steel,-15,146,-443,-15,146,-440,4.1)
  R(steel,-15,146,-440,-15,146,-434,1.65)
  R(steel,-15,146,-434,-32,146,-434,1.32)
  B(0x413932,-54,.6,-440,105,1,18)
  for(const x of [-240,168]){
   face(ink(radial('#ffb06539'),true),x,.13,-415,335,164,0,-PI/2,bay)
  }
  for(const x of [-391,391]){
   shadow(-416,.21,-x,124,118)
   B(wood,x,74,-418,65,141,53)
   B(iron,x,74,-391,62,138,1)
   detail(x,74,-390.3,62,138,22,175,76,302)
   for(const dx of [-26,26])for(const z of [-438,-396])B(iron,x+dx,2,z,6,4,6)
  }
  // Walnut storage trolley and listening console
  for(const [x,width,y] of [[-231,186,122],[176,310,112]]){
   shadow(-409,.2,-x,149,width*1.55)
   for(const dx of [-width/2+7,width/2-7]){
    for(const z of [-436,-386]){
     B(iron,x+dx,(y+3)/2,z,4,y-3,4)
     if(x<0){
      R(steel,x+dx,3,z,x+dx,11,z,2.8)
      R(iron,x+dx-2,4,z,x+dx+2,4,z,4)
     }
    }
   }
   B(iron,x,25,-436,width-10,4,3)
   B(wood,x,y-10,-410,width,20,63)
   B(wood,x,y,-410,width+1,2,64)
   if(x<0){
    B(0x271611,x+46,81,-410,93,48,61)
    for(let j=0;j<5;j++){
     const u=j?x+46:x-46,Y=j?113-(j-1)*15.8:112,H=j?15.3:19
     B(wood,u,Y,-378,91,H,3)
     detail(u,Y,-376.37,91,H,j?164:94,j?201+14*(j-1):201,j?232:160,j?214+14*(j-1):216)
     B(iron,u,Y+H*.32,-375,20,1.25,2.8)
    }
   }else{
    detail(x,102,-378.29,width,19,363,210,614,226)
   }
  }
  for(const x of [86,264]){
   for(const dx of [-37,37])R(steel,x+dx,113,-394,x+dx,116,-394,3)
   B(iron,x,121,-409,88,11,49)
   detail(x,121,-384.3,88,11,385,199,447,206)
   R(steel,x-5,126,-410,x-5,128,-410,20)
   R(0x09090a,x-5,128,-410,x-5,129,-410,19.8)
   R(gold,x-5,129,-410,x-5,129.4,-410,5)
   R(steel,x+26,126,-423,x+26,134,-423,3)
   R(steel,x+26,134,-423,x+8,131,-405,1.1)
   const arc=new T.TorusGeometry(13,1.85,10,32,PI)
   put(arc,iron,x,101,-372,1,1,1,bay)
   for(const i of [-1,1]){
    put(ball,iron,x+i*12,94,-372,5,9,7,bay)
    put(ball,0x48382d,x+i*15,94,-372,2.6,7,6,bay)
   }
   const cable=new T.CatmullRomCurve3([[x-12,89,-372],[x-8,54,-370],[x+3,39,-375],[x+10,46,-375],[x+22,93,-383]].map(p=>new V(...p)))
   put(new T.TubeGeometry(cable,24,.67,6),iron,0,0,0,1,1,1,bay)
  }
  B(wood,175,126,-408,78,26,48)
  detail(175,126,-383.8,77,25,458,181,519,204)
  for(const x of [145,205])R(steel,x,120,-384,x,120,-380,3)
 }
 for(const side of [false,true]){
  const bay=new T.Group();room.add(bay);bay.rotation.y=side?PI/2:0
  if(side)listening(bay)
  else{
  face(wallMat,0,190,-450,901,380,0,0,bay)
  for(const y of [104,182,260,338]){
   box(iron,0,y,-440,898,6,20,bay)
   box(warm,0,y-3,-429.6,892,1.05,1,bay)
  }
  box(iron,0,6,-445,900,12,9,bay)
  }
  const frame=new T.Group();room.add(frame);frame.rotation.y=side?PI/2:0
  for(let i=-3;i<=3;i++)box(iron,i*128,190,447,5,380,7,frame)
  for(const y of [9,290,369])box(iron,0,y,447,900,y===290?4:19,9,frame)
  box(warm,0,357,442,898,1.4,1,frame)
  face(new T.MeshBasicMaterial({color:0x697691,opacity:.072,transparent:true,depthWrite:false}),0,190,449,900,380,PI,0,frame)
 }
 for(let x of [-446,446])for(let z of [-446,446])box(iron,x,190,z,13,380,13)
 for(const x of [-390,-350,-315,-165,-127,130,165,199,350,390]){
  const r=7+random()*9
  rod(charcoal,x,358,-451,x,358,451,r)
  for(let z=-400;z<=400;z+=100)rod(0x373539,x,358,z,x,358,z+4,r+1)
 }
 for(const z of [-242,-182]){
  rod(iron,-215,335,z,215,335,z,2)
  for(const x of [-200,200])round(iron,x,357,z,1,45)
  for(let x=-180;x<=180;x+=60){
   const y=319+random()*5
   round(iron,x,(335+y)/2,z,.55,335-y)
   round(gold,x,y+4,z,2.4,8)
   put(ball,new T.MeshBasicMaterial({color:0xffe5a8,transparent:true,opacity:.21,depthWrite:false}),x,y-7,z,7,8,7)
   put(ball,fixed(0xfff4cf),x,y-7,z,1.6,4,1.6)
   glow(x,y-7,z,70);glow(x,y-7,z,30)
  }
 }
 // Fluted desk, underlit stone top and two pleated brass lamps.
 shadow(0,.3,-221,680,230)
 box(iron,0,52,-225,440,104,92)
 for(let i=-217;i<218;i+=4)box(0x292628,i,56,-178.8,1.8,96,2.1)
 box(0x59483a,0,107.5,-225,450,6,102)
 box(warm,0,104,-173.9,449,1.4,1)
 face(ink(surface(512,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffb36293');g.addColorStop(1,'#ffb36200');c.fillStyle=g;c.fillRect(0,0,w,h)}),true),0,87,-176,438,34)
 face(ink(text('S I D E   A',768,132,115),true),0,63,-175,106,18)
 face(ink(text('T H E   L I S T E N I N G   L O B B Y',1024,80,51),true),0,46,-175,137,10)
 const linen=ink(surface(256,128,(c,w,h)=>{for(let i=0;i<w;i++){const a=Math.cos(i*.76);c.fillStyle='rgb(255,'+(201+a*22)+','+(134+a*40)+')';c.fillRect(i,0,1,h)}}))
 for(const x of [-173,169]){
  shadow(x,110.58,-220,92,63);round(gold,x,111.6,-220,14,2);round(gold,x,126,-220,1.1,29)
  round(linen,x,147,-220,19,27);glow(x,147,-198,99)
 }
 const dome=put(new T.SphereGeometry(1,32,16,0,PI*2,0,PI/2),gold,93,113,-203,11,8,11)
 round(iron,93,112,-203,13,3);round(gold,93,121,-203,1,5);round(gold,93,124,-203,3,1.6)
 shadow(93,110.6,-203,44,44)
 // Four crowned cushions with rounded corners, a woven nap and welt seams.
 const fabric=surface(512,512,(c,w,h)=>{
  const data=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const k=.89+random()*.22+.045*Math.sin(i*.62)+.044*Math.cos(Math.floor(i/w)*2.3)
   data.data.set([40*k,91*k,147*k,255],4*i)
  }
  c.putImageData(data,0,0)
 })
 const velvet=new T.MeshStandardMaterial({map:tex(fabric),roughness:.94,vertexColors:true})
 const cushion=new T.BoxGeometry(66,19,60.6,32,16,32)
 const pos=cushion.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const v=new V().fromBufferAttribute(pos,i),p=v.clone().clamp(new V(-29,-5.5,-26.3),new V(29,5.5,26.3))
  p.add(v.clone().sub(p).normalize().multiplyScalar(4))
  const crown=(1-(p.x/33)**2)*(1-(p.z/30.3)**2)
  if(p.y>4)p.y+=2.3*crown
  const shade=.4+.63*(p.y+9.5)/19+.17*crown
  colors.push(shade,shade,shade)
  pos.setXYZ(i,p.x,p.y,p.z)
 }
 cushion.setAttribute('color',new T.Float32BufferAttribute(colors,3));cushion.computeVertexNormals()
 const benchMat=ink(surface(256,512,(c,w,h)=>{
  const pixels=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const x=Math.max(0,Math.abs(i%w-128)-29)/64
   const y=Math.max(0,Math.abs(Math.floor(i/w)-256)-140)/78
   pixels.data.set([6,4,7,211*Math.exp(-x*x-y*y)],i*4)
  }
  c.putImageData(pixels,0,0)
 }),true)
 face(benchMat,-270,.33,109,195,364,0,-PI/2)
 box(iron,-270,25,109,65,5,243)
 for(let i=0;i<5;i++)for(const x of [-298,-242]){
  box(iron,x,12,109+(i-2)*58,3.4,24,3.4)
  shadow(x,.41,109+(i-2)*58,28,25)
 }
 for(let j=0;j<4;j++){
  const z=109+(j-1.5)*61
  put(cushion,velvet,-270,37,z,1,1,1)
  for(const x of [-303.1,-236.9])rod(0x1b3756,x,33,z-26,x,33,z+26,.24)
 }
 box(wood,414,102,187,68,13,342)
 for(const z of [54,139,224,309]){
  shadow(335,.4,z,100,92)
  for(let a of [-1,1])for(let b of [-1,1])rod(iron,335+a*16,0,z+b*16,335+a*9,73,z+b*9,1.65)
  round(iron,335,73,z,21,4);round(0x945336,335,77,z,22,6)
  put(new T.TorusGeometry(19,.92,8,40),gold,335,26,z,1,1,1).rotation.x=PI/2
 }
 // Frosted fir. Every sprig occupies a position in the crown.
 function fir(){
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
  const leaves=new Map()
  for(const t of tree){
   if(t.img===glow){if(t.w===12)put(ball,warm,t.x,t.y,t.z,1.1,1.1,1.1);continue}
   if(t.img===bulb)continue
   if(!leaves.has(t.img)){
    const m=ink(t.img);m.side=T.DoubleSide;m.alphaTest=.37;leaves.set(t.img,m)
   }
   const leaf=face(leaves.get(t.img),t.x,t.y,t.z,t.w,t.h,Math.atan2(t.x-cx,t.z-cz),-.16)
   leaf.rotation.z=t.angle
  }
  for(const p of star)rod(gold,cx,265,cz,...p,.68)
  round(iron,cx,133,cz,5,215);shadow(cx,.4,cz,202,202)
 }
 fir()
 // Brunswick cabinet
 shadow(-30,110.65,-222,121,91)
 for(let i of [-1,1])for(let j of [-1,1])round(wood,-30+i*28,111.5,-222+j*21,3,2,deck)
 box(wood,-30,124,-222,66,21,50,deck)
 for(const y of [113.7,135.7]){
  box(wood,-30,y,-222,69,3,54,deck);box(0x361708,-30,y+1.27,-222,69.6,.45,54.6,deck)
 }
 box(0x0d0806,-30,124,-196.8,59,15,.8,deck)
 for(let i=0;i<18;i++)box(wood,-57+i*3.18,124,-196,1.2,15,1.15,deck)
 const lid=new T.Group();lid.position.set(-30,137,-247);lid.rotation.x=-.22;deck.add(lid)
 box(wood,0,26,0,69,52,3,lid)
 box(0x321708,0,26,1.55,63,46,.5,lid)
 box(wood,0,26,1.9,62,45,.4,lid)
 face(ink(text('Brunswick',420,92,75),true),0,10,2.3,20,4.4,0,0,lid)
 for(const x of [-54,-6])box(gold,x,137.9,-245,6,1.7,3,deck)
 rod(gold,-61,137,-225,-61,163,-250,.49,deck)
 round(gold,-25,137.85,-221,21.7,1.2,deck)
 round(iron,-25,138.65,-221,21,.6,deck)
 const vinyl=surface(512,512,(c,w,h)=>{
  c.fillStyle='#101013';c.fillRect(0,0,w,h)
  for(let r=77;r<254;r+=2){
   c.strokeStyle='rgba(240,221,200,'+(.045+random()*.13)+')';c.beginPath();c.arc(256,256,r,0,2*PI);c.stroke()
  }
  const g=c.createConicGradient(.45,256,256)
  for(let i=0;i<=8;i++)g.addColorStop(i/8,i%4===0?'#fff3d966':'#00000000')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.beginPath();c.arc(256,256,77,0,2*PI);c.fillStyle='#93291e';c.fill();c.strokeStyle='#efc587';c.stroke()
  c.fillStyle='#ffdf99';c.font='bold 18px Georgia';c.textAlign='center';c.fillText('BRUNSWICK',256,232)
 })
 const original=ink(vinyl),disc=put(new T.CircleGeometry(21,80),original,-25,139.08,-221,1,1,1,deck)
 disc.rotation.x=-PI/2
 round(gold,-25,139.6,-221,.45,1.35,deck)
 for(const r of [5,4,2.35])round(gold,-55,142-r*.65,-236,r,3,deck)
 round(gold,-55,144,-236,1.9,10,deck)
 for(const [a,b] of [[[-55,149,-236],[-40,149,-236]],[[-40,149,-236],[-35,148,-231]]]){
  rod(gold,...a,...b,1.7,deck);put(ball,gold,...a,1.9,1.9,1.9,deck)
 }
 rod(gold,-35,147,-232,-35,147,-228,4.3,deck)
 rod(0x46311e,-35,147,-228,-35,147,-227.6,3.6,deck)
 rod(gold,-35,147,-227.6,-35,147,-227,3,deck)
 rod(gold,-35,144,-228,-34,139.18,-227,.23,deck)
 // Combine identical meshes. Artwork and moving parts stay independent.
 function instance(parent){
  parent.updateWorldMatrix(true,true)
  const inv=parent.matrixWorld.clone().invert(),batches=new Map()
  parent.traverse(o=>{
   if(!o.isMesh||o.userData.act||o.material.transparent||o===ground||o===disc)return
   const key=o.geometry.id+'/'+o.material.id
   if(!batches.has(key))batches.set(key,[])
   batches.get(key).push(o)
  })
  for(const list of batches.values()){
   if(list.length<3)continue
   const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
   list.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld.clone().premultiply(inv));o.removeFromParent()})
   parent.add(batch)
  }
 }
 instance(room);instance(deck)
 // Fixed-size GPU artwork cache with separate references for the wall and player.
 const covers=new Map(),jobs=[]
 let pending=0
 function pump(){
  while(jobs.length&&pending<5){
   const {t,m}=jobs.shift();if(!m.refs)continue
   pending++
   imageFor(t.id).then(url=>new Promise(done=>{
    if(!url||!m.refs)return done()
    const img=new Image();img.crossOrigin='anonymous'
    img.onload=()=>{if(m.refs){m.resolved=true;const c=m.map.image;c.getContext('2d').drawImage(img,0,0,c.width,c.height);m.map.needsUpdate=true;sleeveImages.set(t.id,url);invalidate()}done()}
    img.onerror=done;img.src=url
   })).finally(()=>{pending--;pump()})
  }
 }
 function cover(t,priority=false,size=256){
  if(covers.has(t)){
   const m=covers.get(t);m.refs++
   if(size>m.map.image.width){
    const buffer=surface(size,size,c=>c.drawImage(m.map.image,0,0,size,size))
    m.map.dispose();m.map=tex(buffer);m.needsUpdate=true
    if(t.id){jobs.unshift({t,m});pump()}
   }
   return m
  }
  const m=ink(surface(size,size,c=>{c.fillStyle='#38281f';c.fillRect(0,0,size,size)}))
  m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;m.refs=1;m.track=t;covers.set(t,m)
  const img=new Image()
  img.onload=()=>{if(m.refs&&!m.resolved){m.map.image.getContext('2d').drawImage(img,0,0,m.map.image.width,m.map.image.height);m.map.needsUpdate=true;invalidate()}}
  img.src=printFor(t)
  if(t.id){jobs[priority?'unshift':'push']({t,m});pump()}
  return m
 }
 function release(m){
  if(m.track&&!--m.refs){covers.delete(m.track);m.map.dispose();m.dispose()}
 }
 function clear(parent){
  parent.traverse(o=>{if(o.isInstancedMesh)o.dispose()
   if(o.material?.track)release(o.material)
   if(o.userData.label){o.material.map.dispose();o.material.dispose()}
  })
  parent.clear();invalidate()
 }
 const spine=[0x765b48,0xd7cdb9,0x4b3538,0x938778,0xdfb982].map(mat)
 function populate(groups){
  clear(shelves)
  const section=groups.map(g=>({g,albums:records(g)})).filter(p=>p.albums.length)
  const side=section.splice(18)
  while(side.length<spots.length){
   const p=section.filter(q=>q.albums.length>1).sort((a,b)=>b.albums.length-a.albums.length)[0]
   if(!p)break
   const albums=p.albums.splice(Math.ceil(p.albums.length/2))
   side.push({g:p.g,albums})
  }
  for(const [i,list] of [section,side].entries()){
   const bay=new T.Group();shelves.add(bay);bay.rotation.y=i?PI/2:0
   const cols=Math.ceil(list.length/3)
   list.forEach(({g,albums},n)=>{
    const row=Math.floor(n/cols),span=854/Math.min(cols,list.length-row*cols)
    const [x,y]=i?spots[n]:[(n%cols+.5)*span-427,293-row*78],size=i?48:60
    const count=Math.min(5,albums.length)
    for(let k=0;k<count;k++){
     const t=albums[k].tracks[0],u=x+((count-1)*.5-k)*(i?1.95:3.2),z=-432-k*2.6
     const sleeve=box(spine[(k+n)%5],u,y,z,size,size,1.95,bay)
     const art=face(cover(t,k===0,k?64:256),u,y,z+1.04,size-.3,size-.2,0,0,bay)
     art.userData.act=()=>focusRecord(g,t,x,y,i)
    }
    const badge=surface(512,112,(c,w,h)=>{
     c.fillStyle='#100d0cf0';c.fillRect(0,0,w,h);c.fillStyle='#fff3d7';c.font='bold 69px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(g,w/2,60,w-24)
    })
    const tag=i?face(ink(badge),x,y-18.6,-429,43,10,0,0,bay):face(ink(text(g,768,62,49,'Arial','#ffe1ac'),true),x,y-33,-429,Math.min(span-2,110),8,0,0,bay)
    tag.userData.label=true;tag.userData.act=()=>focusRecord(g,albums[0].tracks[0],x,y,i)
   })
  }
  instance(shelves)
 }
 let dropStart=0
 const contact=ink(surface(256,256,c=>{
  c.shadowColor='#100904';c.shadowBlur=17;c.fillStyle='#100904';c.fillRect(24,24,208,208)
 }),true)
 const gloss=new T.MeshStandardMaterial({color:0xffecd5,transparent:true,opacity:.085,metalness:.19,roughness:.38,depthWrite:false})
 function history(pieces,drop){
  clear(pile)
  pieces.forEach((t,i)=>{
   const x=37+Math.sin(i*7)*1.7,z=-211+Math.cos(i*3)*1.6,angle=.135*Math.sin(i*4+1)
   if(!i)face(contact,x+1,110.56,z+1.1,56,56,angle,-PI/2,pile)
   const jacket=new T.Group()
   pile.add(jacket);jacket.position.set(x,110.54+i*.96,z);jacket.rotation.y=angle
   const paper=spine[(i+1)%5]
   box(paper,0,.1,0,45,.2,45,jacket)
   box(0x36281f,0,.46,-.25,44.8,.55,44.45,jacket)
   box(0xe3d1b4,0,.44,22.16,43.7,.19,.54,jacket)
   box(paper,0,.81,0,45,.25,45,jacket)
   box(spine[i%5],-22.38,.47,0,.32,.94,45.04,jacket)
   box(paper,22.39,.47,0,.23,.94,45,jacket)
   face(cover(t,true,512),0,.95,0,44.8,44.95,0,-PI/2,jacket)
   if(i===pieces.length-1){
    face(gloss,0,.97,0,44.8,44.95,0,-PI/2,jacket)
    box(0xb2a28e,-21.88,.969,0,.09,.035,44.96,jacket)
   }
   jacket.children.forEach(o=>o.userData.act=()=>heard.length?showListens():openStack(genre(t),t))
  })
  dropStart=drop&&pieces.length?performance.now():0
 }
 function change(t){release(disc.material);disc.material=t?cover(t,true,512):original;invalidate()}
 const ray=new T.Raycaster()
 function hit(x,y){
  const r=renderer.domElement.getBoundingClientRect()
  ray.setFromCamera({x:(x-r.left)*2/r.width-1,y:1-(y-r.top)*2/r.height},camera)
  const first=ray.intersectObjects([deck,room,shelves,pile],true).find(k=>!k.object.isSprite&&k.object.material!==shade&&k.object.material!==contact)
  if(!first)return
  if(first.object.userData.act)return first.object.userData.act()
  const p=first.point
  if(p.distanceTo(new V(93,117,-203))<19)return ring()
  if(p.y>110&&p.x>-68&&p.x<6&&p.z< -190&&p.z> -265)return go(1)
  if(first.object===ground){const u=(x-r.width/2)/f*95;for(let i=0;i<10;i++)walk(u/10,9)}
 }
 let last=0
 function draw(t,force=false){
  const playing=current&&document.body.classList.contains('playing')&&!modal.open
  if(!dirty&&!force&&!dropStart&&(!playing||t-last<33))return
  if(playing){disc.rotation.z-=Math.min(80,t-last)*PI/900}
  last=t;dirty=false
  if(dropStart){
   const v=Math.max(0,1-(t-dropStart)/330)
   for(const o of pile.children.slice(-1)){o.position.y+=v*v*13-(o.userData.dy||0);o.userData.dy=v*v*13}
   if(!v)dropStart=0
  }
  const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return
  const d=Math.min(devicePixelRatio,1.7,Math.sqrt(1600000/w/h))
  if(renderer.domElement.width!==Math.floor(w*d)||renderer.domElement.height!==Math.floor(h*d))renderer.setSize(Math.floor(w*d),Math.floor(h*d),false)
  camera.aspect=w/h;camera.fov=2*Math.atan(h/(2*f))*180/PI
  camera.position.set(...cam.slice(0,3));camera.rotation.set(cam[4],cam[3],0,'YXZ')
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  street(frustum.intersectsBox(new T.Box3(new V(449,0,-450),new V(451,380,450)))||frustum.intersectsBox(new T.Box3(new V(-450,0,449),new V(450,380,451))))
  renderer.render(world,camera)
 }
 return {hit,draw,change,history,populate,invalidate}
}
