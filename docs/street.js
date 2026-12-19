// One exterior in the lobby's centimetre coordinates. The glass is at x=450
// and z=450. The same world and camera serve both sides of the corner.
function exterior(){
 let canvas=document.createElement('canvas')
 canvas.id='outside';view.prepend(canvas)
 let seed=1957
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const vertices=[],halos=[]
 const color=(s,k=1)=>[16,8,0].map(i=>((s>>i)&255)/255*k)
 const night=0x131721,iron=0x1d2026,trim=0x786754,ivory=0xc3b399
 let axis=0
 const world=([u,y,d])=>axis?[d,y,u]:[u,y,d]
 function quad(a,b,c,d,col,k=1,kind=0){
  const C=color(col,k),pts=[a,b,c,d].map(world)
  for(const i of [0,1,2,0,2,3])vertices.push(...pts[i],...(kind===1||kind===1.25?[+(i===1||i===2),+(i<2),Math.abs(a[0]%397)/397]:C),kind)
 }
 function panel(x,y,z,w,h,col,k=1,type=0){
  quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,k,type)
 }
 function box(x,y,z,w,h,d,col,k=1){
  let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,t=y+h
  panel(x,y,f,w,h,col,k)
  panel(x,y,b,w,h,col,k*.65)
  for(let u of [l,r])quad([u,y,f],[u,y,b],[u,t,b],[u,t,f],col,k*(u===l?.52:.74))
  quad([l,t,f],[r,t,f],[r,t,b],[l,t,b],col,k*1.22)
  quad([l,y,f],[r,y,f],[r,y,b],[l,y,b],col,k*.32)
 }
 function rod(a,b,r,col,sides=6,end=r){
  let [x,y,z]=b.map((v,i)=>v-a[i]),len=Math.hypot(x,y,z)||1
  x/=len;y/=len;z/=len
  let h=Math.hypot(x,z),U=h?[z/h,0,-x/h]:[1,0,0],V=[y*U[2],z*U[0]-x*U[2],-y*U[0]]
  const pt=(o,R,t)=>o.map((v,i)=>v+R*(U[i]*Math.cos(t)+V[i]*Math.sin(t)))
  for(let i=0;i<sides;i++){
   let t=i*2*Math.PI/sides,u=(i+1)*2*Math.PI/sides
   quad(pt(a,r,t),pt(b,end,t),pt(b,end,u),pt(a,r,u),col,.82+.35*Math.cos(t+.6))
  }
 }
 function glow(x,y,z,r,c=0xffac50,p=.6){
  const pos=world([x,y,z])
  for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])halos.push(...pos,...color(c,p),r,u,v)
 }
 // Stone piers, recessed sash windows, cornices, shop lights and ironwork.
 function building(mid,z,bays,stories){
  const stone=pick([0x746259,0x655b53,0x665e56,0x585964,0x897365,0x766d64])
  const w=bays*268,H=400+stories*328
  for(let j=0;j<stories;j++){
   const y=399+j*328
   box(mid,y-13,z-1,w,7,45,stone,1.18)
   for(let x of [mid-w/2+10,mid+w/2-10])box(x,y,z+1,18,318,36,stone,1.25)
  }
  const awn=pick([0x4e2024,0x162e30,0x30212a,0x1c2431])
  box(mid,-20,z+438,w,H+20,820,stone,.62)
  box(mid,H,z+288,w,175,595,0x212432)
  for(let [y,h,d] of [[0,48,50],[349,32,66],[381,10,86],[H-54,28,78],[H-20,20,118],[H,12,123]])
   box(mid,y,z+8,w,h,d,stone,1.18)
  for(let i=0;i<bays;i++){
   const u=mid-w/2+i*268+134
   const arch=rand()>.4
   box(u-122,0,z+10,28,352,52,stone,.92)
   for(let m=0;m<6;m++)box(u-122,50+m*48,z-17,32,3,9,trim)
   // Shop interior at a different depth from its frame.
   const lit=rand()>.19
   const type=lit?(i%2?1:1.25):2
   panel(u,16,z+25,214,305,lit?0xc4894f:0x252831,.8,type)
   if(lit)for(let j=0;j<10;j++)rand() // preserve the street layout
   for(const j of [-1,1])box(u+j*56,20,z+4,5,300,14,night)
   for(let y of [15,73,244,310])box(u,y,z,216,8,18,iron)
   if(arch){
    quad([u-108,228,z-85],[u+108,228,z-85],[u+108,305,z],[u-108,305,z],awn,1.3)
    box(u,211,z-85,216,18,4,awn)
    panel(u,211,z-88,216,2,0xd4ac6a)
   }
   if(lit)glow(u,136,z-26,230,0xff9c52,.26)
   for(let j=0;j<stories;j++){
    let y=399+j*328
    const warm=rand()<.36,balcony=j===0&&i%2===1
    const glass=warm?pick([0xffbb72,0xdf9054,0xffda94,0xfed5a5]):pick([0x152133,0x272b38,0x2d3446,0x171b26])
    panel(u,y,z+26,268,328,stone,.93-j*.065)
    panel(u,y+40,z+23,149,229,night)
    panel(u,y+52,z+19,123,205,glass,warm?.87:.9,2)
    if(warm){
     panel(u-37,y+52,z+16,18,205,0x805235)
     panel(u+46,y+52,z+16,19,205,0xa56837)
     panel(u,y+51,z+14,119,rand()*57,0x463024)
     glow(u,y+139,z-8,155,0xffb868,.2)
    }
    box(u,y+45,z+9,6,214,9,iron)
    box(u,y+192,z+8,135,7,12,iron)
    for(let a of [-1,1])box(u+a*75,y+38,z+9,14,233,34,stone,1.25)
    box(u,y+29,z,179,13,54,stone,1.3)
    box(u,y+264,z,169,19,46,stone,1.07)
    box(u,y+282,z-3,187,9,55,stone,1.35)
    if(balcony){
     box(u,y+21,z-42,204,14,112,stone,1.27)
     for(let a of [-1,1])box(u+a*69,y-11,z-29,21,34,56,stone)
     for(let m=-5;m<=5;m++)box(u+m*19,y+33,z-94,3,83,4,iron)
     for(let h of [42,99,115])box(u,y+h,z-94,201,4,6,iron)
     for(let a of [-1,1])box(u+a*98,y+115,z-43,4,5,104,iron)
    }
   }
  }
 }
 function lamp(x,z){
  for(let [y,h,r,t] of [[-8,41,17,12],[33,9,14,14],[42,61,9,6],[103,211,5,4],[314,12,9,14],[326,9,16,16],[335,54,13,23],[389,5,27,27],[394,23,26,3],[417,8,3,1]])
   rod([x,y,z],[x,y+h,z],r,y===335?0xffde96:0x29272a,8,t)
  for(let i=0;i<6;i++){
   let a=i*Math.PI/3
   rod([x+13*Math.sin(a),335,z+13*Math.cos(a)],[x+23*Math.sin(a),389,z+23*Math.cos(a)],1.35,iron,4)
  }
  glow(x,361,z,178,0xffa752,.93);glow(x,361,z,59,0xffe4a8,.92)
 }
 function tree(x,z){
  box(x,-7,z,100,6,94,0x131820)
  rod([x,-3,z],[x,240,z],11,0x302422,7,6)
  function limb(o,a,l,r,n){
   const end=[o[0]+Math.cos(a)*l,o[1]+l*(.44+rand()*.95),o[2]+Math.sin(a)*l]
   rod(o,end,r,0x2c2222,4,r*.53)
   if(n)for(let i=0;i<3;i++)limb(end,a+(i-1)*1.19+rand()*.5,l*(.43+rand()*.36),r*.54,n-1)
   if(rand()<.5)glow(...end,rand()*4+6,0xffce7f,1.52)
  }
  for(let i=0;i<8;i++)limb([x,165+i*19,z],i*2.4,51+rand()*67,4.7,3)
  for(let i=0;i<57;i++)glow(x+11*Math.sin(i*.64),40+i*3.4,z+11*Math.cos(i*.64),6,0xffc16a,1.1)
 }
 for(axis=0;axis<2;axis++){
  const wall=axis?2150:2340
  for(let i=-4;i<=0;i++)building(64+i*1340,wall+rand()*87,5,3+Math.floor(rand()*3))
  for(let i=0;i<3;i++)building(2820+i*1340,wall+rand()*84,5,3+Math.floor(rand()*3))
  for(let u of axis?[-3810,-2220,-740,356,2450,3780]:[-3610,-2260,-965,680,2730,3910])lamp(u,axis?835:854)
  for(let u of axis?[-1630,-407,74,2600,3490]:[-1420,-195,536,2340,3790])tree(u,axis?734:695)
  for(let u=-2530;u<720;u+=175){
   rod([u,-4,886],[u,78,886],6,iron,7,5)
   rod([u,68,886],[u,73,886],5.5,ivory)
   rod([u,78,886],[u,84,886],6,iron,7,.5)
  }
  // Outside curb, separate from the lobby's collision boundary.
  for(let u=-5900;u<900;u+=200)box(u,-19,899,200,17,24,0x877e74)
  for(let u of axis?[-1840,-680,375,2480,3970]:[-2130,-350,504,2630,4600])lamp(u,1935)
  for(let i=-3;i<4;i++)box(1310+i*54,-12,958,29,1,254,0x837d77)
  for(let u of [-1510,220,2220])rod([u,540,440],[u,620,2230],1.2,night,4)
 }
 // Timber slats and iron supports on the plaza side.
 axis=0
 for(let j=0;j<7;j++)box(170,46,703+j*6,175,4,5,0x755139)
 for(let j=0;j<5;j++)box(170,56+j*8,743+j,175,6,5,0x815538)
 for(let u of [102,238]){
  for(let v of [704,738])box(u,-2,v,6,48,7,iron)
  box(u,39,747,5,56,6,iron)
  box(u,40,721,7,6,53,iron)
  rod([u,44,704],[u,73,704],2,iron)
  rod([u,73,704],[u,73,745],2,iron)
 }
 axis=1
 for(let x of [1185,1329]){
  box(0,-12,x,14000,2,8,0xa09e94)
  rod([-6000,570,x],[6000,570,x],1.4,iron,4)
 }
 // A cream and vermilion streetcar, standing on the rails outside the side window.
 const car=-616
 box(car,22,1257,1130,75,217,0x201f25)
 box(car,64,1257,1200,94,232,0x962820)
 box(car,158,1257,1200,132,232,0xd7c6a4)
 box(car,290,1257,1180,27,220,0x433e40)
 box(car,317,1257,720,17,184,0x292732)
 for(let u of [-116,116])box(car,135,1257+u,1200,6,3,0xe5cfad)
 for(let i=-5;i<=5;i++){
  let u=car+i*106
  panel(u,171,1139,92,96,iron)
  panel(u,177,1138,80,85,0xd4a163,1,2)
  panel(u,216,1137.5,79,21,0xe9b877)
  panel(u,242,1137.5,79,5,0xffdf96)
  panel(u,241,1137,80,4,0x513927)
  panel(u-16,176,1136,4,85,0x483523)
  for(let j=0;j<2;j++){
   let px=u-22+j*42
   panel(px,176,1134,27,21+rand()*18,0x433537)
   if(rand()>.56){
    panel(px,178,1133,20,32,0x292431)
    rod([px,204,1132],[px,218,1132],7,0x30282a)
   }
  }
  panel(u,71,1139,104,3,0xbf5242)
  panel(u,144,1139,104,3,0xffcaa2)
  if(i===-4||i===4){
   for(let a of [-1,1])box(u+a*23,55,1130,43,190,5,0x2e2825)
   for(let a of [-1,1])panel(u+a*23,124,1126,32,107,0x9a724c)
  }
 }
 for(let a of [-1,1]){
  let x=car+601*a
  box(x,166,1257,4,99,200,0x1f2935)
  box(x,166,1257,6,99,6,iron)
  box(x,265,1257,6,21,97,0x493d29)
  for(let j of [-1,1]){
   box(x,97,1257+66*j,9,17,19,0xffe0a1)
   glow(x,105,1257+66*j,60,0xffcb85)
  }
  rod([car,333,1257],[car+170*a,453,1257],3,iron)
  rod([car+170*a,453,1257],[car,570,1257],3,iron)
 }
 axis=0
 // Return façades along the cross street, visible in profile at the corner.
 for(axis=0;axis<2;axis++){
  for(let end of [733,2148]){
   const dir=end<1000?1:-1
   for(let j=0;j<4;j++){
    let u=(axis?2340:2150)+163+j*202
    for(let k=0;k<4;k++){
     const y=55+329*k
     panel(u,y,end+dir*7,126,223,0x121722)
     panel(u,y+12,end+dir*10,106,191,rand()>.52?0x293540:0xe1a86b,.89,2)
     box(u,y,end+dir*15,6,213,7,iron)
     box(u,y+157,end+dir*15,118,6,7,iron)
     box(u,y-9,end+dir*16,158,13,31,trim)
    }
   }
  }
 }
 axis=0
 for(let i=0;i<80;i++){
  const a=rand()*Math.PI*2
  box(Math.sin(a)*7500,-30,Math.cos(a)*7500,1050,900+rand()*2640,822,0x1e2a40)
 }
 for(const y of [-13,-2]){
  const r=y===-13?11600:895
  quad([-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r],0x262b33,1,y===-13?3:4)
 }
 const shaderV=`
 precision highp float;
 attribute vec3 pt,tint;
 attribute float kind;
 attribute vec2 offset;
 uniform vec3 eye;
 uniform vec4 rot;
 uniform vec2 lens;
 uniform float mirror;
 varying vec3 world,hue;
 varying float mat,dist;
 varying vec2 uv;
 void main(){
  vec3 p=pt-eye;p.y=eye.y-pt.y*mirror;
  float v=p.x*rot.x+p.z*rot.y;
  float depth=-v*rot.w-p.y*rot.z;
  vec2 xy=vec2(p.x*rot.y-p.z*rot.x,v*rot.z-p.y*rot.w);
  if(kind>5.)xy+=offset*kind;
  gl_Position=vec4(xy*lens,1.004*depth-64.,depth);
  world=pt; hue=tint;mat=kind;dist=depth;uv=offset;
 }`
 const shaderF=`
 precision highp float;
 varying vec3 world,hue;
 varying float mat,dist;
 varying vec2 uv;
 uniform sampler2D wet,atlas;
 uniform float ready;
 uniform vec2 pixels;
 uniform vec3 eye;
 float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 void main(){
  float mist=1.-exp(-max(0.,dist-480.)*.000172);
  vec3 air=vec3(.105,.154,.222);
  if(mat>5.){
   float t=length(uv);
   float a=exp(-t*4.7)*.76+exp(-t*t*86.)*.7;
   gl_FragColor=vec4(hue*a*(1.-mist),1.);return;
  }
  vec3 c=hue;
  vec2 p=world.xz;
  float grain=hash(floor(gl_FragCoord.xy));
  if(mat>.8&&mat<1.4){
   vec2 st=hue.xy;
   if(hue.z>.5)st.x=1.-st.x;
   st.x=st.x*.68+hue.z*.31;
   vec3 shop=texture2D(atlas,vec2(mat>1.1?.507:.007,.007)+st*.485).rgb;
   c=mix(vec3(.49,.34,.21),shop*(1.16-.36*hue.z)+vec3(.055,.055,.07),ready);
  }else if(mat>2.5){
   vec2 q=gl_FragCoord.xy/pixels;
   float stone=step(3.5,mat);
   vec2 tile=p/vec2(88.,56.);
   tile.x+=.5*mod(floor(tile.y),2.);
   vec2 seam=abs(fract(tile)-.5);
   float paving=1.-.45*step(.485,max(seam.x,seam.y));
   vec2 ripple=vec2(hash(floor(p*vec2(.12,.4))),hash(floor(p*vec2(.026,.63))))-.5;
   vec2 dq=(ripple+vec2(grain-.5)*.45)*vec2(.018,.108)*(1.-stone*.4);
   vec3 reflected=texture2D(wet,q+dq).rgb*.58+texture2D(wet,q+dq*.51).rgb*.42;
   float spec=.21+.63*pow(1.-abs(normalize(eye-world).y),2.);
   if(stone>.5){
    c=(vec3(.115,.119,.137)+hash(floor(tile))*.047)*paving;
    c+=vec3(.25,.134,.055)*exp(-abs(max(p.x,p.y)-454.)*.014);
    spec*=.44*paving;
   }else c=vec3(.035,.049,.078);
   float rough=texture2D(atlas,.506+.487*fract(p/390.)).r;
   c+=ready*rough*vec3(.17,.185,.21);
   spec*=1.+ready*(rough-.22)*1.5;
   c+=reflected*spec*(.58+.55*grain);
   c+=vec3(.25,.158,.061)*exp(-length(p-vec2(618.,854.))*.005);
   c+=vec3(.25,.158,.061)*exp(-length(p-vec2(835.,618.))*.005);
   c+=(grain-.5)*.039;
  }else if(mat>1.5){
   float blind=mod(world.y,5.);
   c*=.9+.1*smoothstep(0.,1.,blind);
   c*=.78+.26*abs(sin((world.x+world.z)*.067));
  }else{
   float block=step(1900.,max(world.x,world.z))*step(.22,hue.r);
   vec3 rock=texture2D(atlas,vec2(.007,.507)+.486*fract(vec2(world.x+world.z,-world.y)/384.)).rgb;
   c*=mix(vec3(1.),vec3(.29)+rock*1.13,block*ready);
   c*=1.-.23*smoothstep(300.,1400.,world.y);
   c*=.85+.15*smoothstep(0.,22.,mod(350.-world.y,345.));
   c*=.97+.055*grain;
   c+=vec3(.19,.085,.028)*block*exp(-abs(world.y-285.)*.005);
   c*=.76+.24*smoothstep(0.,95.,world.y);
  }
  gl_FragColor=vec4(mix(c,air,mist),1.);
 }`
 const ground=vertices.length/7-12
 const mesh=new Float32Array(vertices),lights=new Float32Array(halos)
 vertices.length=halos.length=0
 // Conservative bounding spheres for contiguous groups of mesh faces.
 const chunks=[]
 for(let start=0;start<ground;start+=384){
  const count=Math.min(384,ground-start),lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
  for(let j=start*7;j<(start+count)*7;j+=7)for(let k=0;k<3;k++){
   lo[k]=Math.min(lo[k],mesh[j+k]);hi[k]=Math.max(hi[k],mesh[j+k])
  }
  const center=lo.map((v,k)=>(v+hi[k])/2)
  chunks.push([start,count,...center,Math.hypot(...center.map((v,k)=>v-lo[k]))])
 }
 function ranges(x,y,z,a,b,f,w,h,mirror=1){
  const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b)
  const u=w/(2*f),v=h/(2*f),du=Math.hypot(1,u),dv=Math.hypot(1,v),out=[]
  let tail
  for(const [start,n,X,Y,Z,r] of chunks){
   const t=(X-x)*sa+(Z-z)*ca,dy=y-Y*mirror,d=-t*cb-dy*sb
   if(d < -r||Math.abs((X-x)*ca-(Z-z)*sa)>u*d+r*du||Math.abs(dy*cb-t*sb)>v*d+r*dv)continue
   if(tail&&tail[0]+tail[1]===start)tail[1]+=n
   else out.push(tail=[start,n])
  }
  return out
 }
 let gl,render,last,upload,atlasData
 const atlas=new Image()
 atlas.onload=()=>{upload();if(last)render(...last)}
 function softwareAtlas(){
  const tile=document.createElement('canvas');tile.width=tile.height=512
  const c=tile.getContext('2d');c.drawImage(atlas,0,0,512,512)
  atlasData=c.getImageData(0,0,512,512).data
 }
 function init(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl)throw Error('WebGL unavailable')
  const g=gl,program=g.createProgram()
  function compile(type,src){
   const shader=g.createShader(type);g.shaderSource(shader,src);g.compileShader(shader)
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
   g.attachShader(program,shader)
  }
  compile(g.VERTEX_SHADER,shaderV);compile(g.FRAGMENT_SHADER,shaderF);g.linkProgram(program)
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
  g.useProgram(program)
  const material=g.createTexture()
  g.uniform1i(g.getUniformLocation(program,'atlas'),1)
  upload=()=>{
   g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,material)
   for(const i of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(g.TEXTURE_2D,i,g.LINEAR)
   for(const i of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,i,g.CLAMP_TO_EDGE)
   if(atlas.naturalWidth)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas)
   else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
   g.uniform1f(g.getUniformLocation(program,'ready'),atlas.naturalWidth?1:0)
   g.activeTexture(g.TEXTURE0)
  }
  upload()
  function buffer(data){
   const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);return buf
  }
  const solids=buffer(mesh),shine=buffer(lights)
  const [eye,rot,lens,mirror,pixels]=['eye','rot','lens','mirror','pixels'].map(n=>g.getUniformLocation(program,n))
  const attrs=['pt','tint','kind','offset'].map(n=>g.getAttribLocation(program,n))
  function bind(buf,stride){
   g.bindBuffer(g.ARRAY_BUFFER,buf)
   attrs.forEach((loc,i)=>{
    if(i===3&&stride===7){g.disableVertexAttribArray(loc);return}
    g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,[3,3,1,2][i],g.FLOAT,false,stride*4,[0,12,24,28][i])
   })
  }
  const frame=g.createFramebuffer(),tex=g.createTexture(),depth=g.createRenderbuffer()
  g.bindTexture(g.TEXTURE_2D,tex)
  for(let i of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(g.TEXTURE_2D,i,g.LINEAR)
  for(let i of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,i,g.CLAMP_TO_EDGE)
  const mw=416,mh=288
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,mw,mh,0,g.RGBA,g.UNSIGNED_BYTE,null)
  g.bindFramebuffer(g.FRAMEBUFFER,frame)
  g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0)
  g.bindRenderbuffer(g.RENDERBUFFER,depth);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,mw,mh)
  g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth)
  const blank=g.createTexture();g.bindTexture(g.TEXTURE_2D,blank)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
  g.enable(g.DEPTH_TEST);g.blendFunc(g.ONE,g.ONE)
  g.clearColor(.048,.081,.156,1)
  render=([x,y,z,a,b],f,w,h)=>{
   g.uniform3f(eye,x,y,z);g.uniform4f(rot,Math.sin(a),Math.cos(a),Math.sin(b),Math.cos(b))
   g.uniform2f(lens,2*f/w,2*f/h)
   for(const reflection of [true,false]){
    g.bindFramebuffer(g.FRAMEBUFFER,reflection?frame:null)
    g.bindTexture(g.TEXTURE_2D,reflection?blank:tex)
    const W=reflection?mw:canvas.width,H=reflection?mh:canvas.height
    g.viewport(0,0,W,H);g.uniform2f(pixels,W,H);g.uniform1f(mirror,reflection?-1:1)
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
    bind(solids,7)
    for(const [start,n] of ranges(x,y,z,a,b,f,w,h,reflection?-1:1))g.drawArrays(g.TRIANGLES,start,n)
    if(!reflection)g.drawArrays(g.TRIANGLES,ground,12)
    g.enable(g.BLEND);g.depthMask(false);bind(shine,9)
    g.drawArrays(g.TRIANGLES,0,lights.length/9);g.disable(g.BLEND);g.depthMask(true)
   }
  }
 }
 // Same 3D vertices in software for browsers that disable WebGL.
 function software(){
  upload=softwareAtlas
  const replacement=document.createElement('canvas')
  replacement.id=canvas.id;canvas.replaceWith(replacement);canvas=replacement
  const ctx=canvas.getContext('2d'),buffer=document.createElement('canvas'),bc=buffer.getContext('2d')
  let frame,pix,depth,W,H
  const pack=(r,g,b)=>0xff000000|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)
  const lit=(p,r,g,b)=>pack((p&255)+r,((p>>8)&255)+g,((p>>16)&255)+b)
  const pts=new Float64Array(24)
  function triangle(a,b,c,col){
   if(pts[a+1]>pts[b+1]){let t=a;a=b;b=t}
   if(pts[b+1]>pts[c+1]){let t=b;b=c;c=t}
   if(pts[a+1]>pts[b+1]){let t=a;a=b;b=t}
   const top=pts[a+1],mid=pts[b+1],bottom=pts[c+1]
   const last=Math.min(H,Math.ceil(bottom))
   for(let row=Math.max(0,Math.ceil(top));row<last;row++){
    const u=row<mid?a:b,v=row<mid?b:c
    const t=(row-top)/(bottom-top),s=(row-pts[u+1])/(pts[v+1]-pts[u+1])
    let x0=pts[a]+t*(pts[c]-pts[a]),x1=pts[u]+s*(pts[v]-pts[u])
    let z0=pts[a+2]+t*(pts[c+2]-pts[a+2]),z1=pts[u+2]+s*(pts[v+2]-pts[u+2])
    if(x0>x1){let tmp=x1;x1=x0;x0=tmp;tmp=z1;z1=z0;z0=tmp}
    const l=Math.max(0,Math.ceil(x0)),r=Math.min(W,Math.ceil(x1))
    if(r<=l)continue
    const dz=(z1-z0)/(x1-x0)
    let d=z0+dz*(l-x0),i=row*W+l
    for(let x=l;x<r;x++,i++,d+=dz)if(d>depth[i]){depth[i]=d;pix[i]=col}
   }
  }
  render=([x,y,z,a,b],f,w,h)=>{
   const scale=travelling?Math.min(.8,Math.sqrt(200000/(w*h))):Math.min(1.4,Math.sqrt(620000/(w*h)))
   const width=Math.ceil(w*scale),height=Math.ceil(h*scale)
   if(W!==width||H!==height){
    W=buffer.width=width;H=buffer.height=height
    frame=bc.createImageData(W,H);pix=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H)
   }
   depth.fill(0);pix.fill(0xff30170b)
   f*=scale
   const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b)
   const coords=new Float64Array(12)
   for(const [start,nFaces] of ranges(x,y,z,a,b,f,W,H))for(let j=start*7;j<(start+nFaces)*7;j+=42){
    let near=0,mask=15,D=0
    for(let k=0;k<4;k++){
     const off=j+(k===3?35:k*7),X=mesh[off]-x,Y=y-mesh[off+1],Z=mesh[off+2]-z
     const v=X*sa+Z*ca,d=-v*cb-Y*sb,u=(X*ca-Z*sa)*f,t=(Y*cb-v*sb)*f
     D+=d
     if(d<5)near++
     mask&=(u<-W*.5*d?1:0)|(u>W*.5*d?2:0)|(t<-H*.5*d?4:0)|(t>H*.5*d?8:0)
     coords[k*3]=u;coords[k*3+1]=t;coords[k*3+2]=d
    }
    if(near===4||mask)continue
    let n=0
    for(let i=0;i<12;i+=3){
     const p=(i+9)%12,d=coords[i+2],e=coords[p+2]
     if((d>5)!=(e>5)){
      let t=(5-e)/(d-e)
      pts[n++]=W*.5+(coords[p]+t*(coords[i]-coords[p]))*.2
      pts[n++]=H*.5+(coords[p+1]+t*(coords[i+1]-coords[p+1]))*.2
      pts[n++]=.2
     }
     if(d>5){pts[n++]=W*.5+coords[i]/d;pts[n++]=H*.5+coords[i+1]/d;pts[n++]=1/d}
    }
    const mist=1-Math.exp(-Math.max(0,D*.25-480)*.000172),k=(1-mist)*(mesh[j+6]===2?270:229)
    let col=pack(mesh[j+3]*k+mist*27,mesh[j+4]*k+mist*39,mesh[j+5]*k+mist*57)
    if(mesh[j+6]===1||mesh[j+6]===1.25)col=atlasData?j+1:0xff354877
    else if(atlasData&&mesh[j+6]===0&&mesh[j+3]>.22&&Math.max(mesh[j],mesh[j+2])>1900)col&=0xfeffffff
    for(let i=3;i<n-3;i+=3)triangle(0,i,i+3,col)
   }
   // Resolve textures only on the nearest visible surface.
   if(atlasData)for(let i=0;i<pix.length;i++){
    const c=pix[i];if(c>>>24===255)continue
    const d=1/depth[i],t=(Math.floor(i/W)-H/2)*d/f,u=(i%W-W/2)*d/f
    const v=-cb*d-sb*t,X=x+ca*u+sa*v,Z=z-sa*u+ca*v,Y=y-cb*t+sb*d
    if(c>>>24===254){
     const j=4*((0+(Math.floor((X+Z)*.65)&255))+(256+(Math.floor(-Y*.65)&255))*512)
     const k=.48+atlasData[j]*.003
     pix[i]=pack((c&255)*k,((c>>8)&255)*k,((c>>16)&255)*k)
    }else{
     const j=c-1,s=mesh[j+5]
     let U=Math.min(1,Math.abs(X-mesh[j]+Z-mesh[j+2])/214)
     if(s>.5)U=1-U
     const off=((mesh[j+6]>1?260:4)+Math.floor(U*168+s*75)+512*(4+Math.min(247,Math.max(0,Math.floor((321-Y)*.81)))))*4
     const k=.88-.25*s
     pix[i]=pack(18+k*atlasData[off],22+k*atlasData[off+1],28+k*atlasData[off+2])
    }
   }
   for(let j=0;j<lights.length;j+=54){
    const X=lights[j]-x,Y=y-lights[j+1],Z=lights[j+2]-z
    const v=X*sa+Z*ca,d=-v*cb-Y*sb
    if(d<8)continue
    const u=W*.5+(X*ca-Z*sa)*f/d,t=H*.5+(Y*cb-v*sb)*f/d,r=f*lights[j+6]/d
    if(u+r<0||t+r<0||u-r>W||t-r>H)continue
    for(let l=Math.max(0,Math.floor(t-r));l<Math.min(H,t+r);l++){
     for(let m=Math.max(0,Math.floor(u-r));m<Math.min(W,u+r);m++){
      const i=l*W+m
      if(depth[i]*(d-35)>1)continue
      let s=((m-u)**2+(l-t)**2)/(r*r)
      let p=255*(1/(1+s*27)-.035+.75/(1+s*194))
      if(p>0)pix[i]=lit(pix[i],p*lights[j+3],p*lights[j+4],p*lights[j+5])
     }
    }
   }
   const horizon=H/2+f*sb/cb
   for(let l=Math.max(0,Math.ceil(horizon));l<H;l++){
    const slope=(l-H/2)/f,q=slope*cb-sb
    if(q<.01)continue
    const d=(y+13)/q,v=-d*(cb+slope*sb),r=(1-(l-horizon)/H)*.5
    for(let m=0;m<W;m++){
     const u=(m-W/2)*d/f,i=l*W+m
     const X=x+u*ca+v*sa,Z=z-u*sa+v*ca
     const sidewalk=Math.max(Math.abs(X),Math.abs(Z))<895
     if(depth[i]*d>(sidewalk?1.062:1))continue
     const noise=((Math.imul(i,1664525)^Math.imul(i+55,173493))>>>8)%101
     const l2=Math.floor(2*horizon-l+(noise-50)*.08)
     const col=l2>0&&l2<H?pix[l2*W+m]:0xff201715
     const blur=l2>6&&l2<H?pix[(l2-5)*W+m]:col
     let k=sidewalk?36:12
     if(sidewalk&&(Math.abs(X%90)<1.5||Math.abs(Z%58)<1.5))k=21
     if(Math.abs(X-1185)<3||Math.abs(X-1329)<3)k=116
     let s=(.72+noise*.004)*(sidewalk?.32:1)*r
     if(atlasData)k+=atlasData[4*((256+(Math.floor(X*.65)&255))+(256+(Math.floor(Z*.65)&255))*512)]*.14
     k+=noise*.063
     pix[i]=pack(k+s*((col&255)*.6+(blur&255)*.4),k+2+s*(((col>>8)&255)*.6+((blur>>8)&255)*.4),k+7+s*(((col>>16)&255)*.6+((blur>>16)&255)*.4))
    }
   }
   bc.putImageData(frame,0,0);ctx.drawImage(buffer,0,0,canvas.width,canvas.height)
  }
 }
 try{init()}catch(e){console.warn(e);software()}
 atlas.src='materials.webp'
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>{init();if(last)render(...last)})
 return (cam,f)=>{
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  const mask=windowPath(cam,f,w,h)
  if(!mask){canvas.style.visibility='hidden';last=null;return}
  canvas.style.clipPath='path("'+mask+'")'
  canvas.style.visibility='visible'
  const ratio=Math.min(devicePixelRatio,1.3,Math.sqrt(1150000/w/h))
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  last=[cam,f,w,h]
  render(...last)
 }
}

// Clip both physical windows in camera space before perspective division.
function windowPath([x,y,z,a,b],f,w,h){
 const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b)
 function project(X,Y,Z){
  const u=X-x,v=Z-z,t=y-Y,l=u*sa+v*ca
  return [(u*ca-v*sa)*f,(t*cb-l*sb)*f,-l*cb-t*sb]
 }
 const edges=[p=>p[2]-1,p=>w*.5*p[2]+p[0],p=>w*.5*p[2]-p[0],p=>h*.5*p[2]+p[1],p=>h*.5*p[2]-p[1]]
 let path=''
 for(const side of [true,false]){
  let poly=[[-446,10],[450,10],[450,366],[-446,366]].map(([u,v])=>side?project(450,v,u):project(u,v,450))
  for(const test of edges){
   if(!poly.length)break
   const next=[]
   let prev=poly.at(-1),s=test(prev)
   for(const p of poly){
    const t=test(p)
    if((s<0)!=(t<0))next.push(p.map((v,i)=>prev[i]+(v-prev[i])*s/(s-t)))
    if(t>=0)next.push(p)
    prev=p;s=t
   }
   poly=next
  }
  if(poly.length>=3)path+='M'+poly.map(([u,v,d])=>(w/2+u/d).toFixed(2)+' '+(h/2+v/d).toFixed(2)).join('L')+'Z'
 }
 return path
}
