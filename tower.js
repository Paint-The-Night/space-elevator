import * as T from './three.module.min.js'
import {spaceMode} from './space.js'
import {geo} from './orbit.js'
import {radius as profile,search} from './model.js'
const $=id=>document.getElementById(id), V=(...p)=>new T.Vector3(...p)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.75,170000)
const gl=new T.WebGLRenderer({antialias:true})
gl.setPixelRatio(Math.min(devicePixelRatio,1.65))
document.body.prepend(gl.domElement)
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gl.setSize(innerWidth,innerHeight)
}
window.onresize=()=>{resize();dirty=true};resize()
scene.fog=new T.FogExp2(0xffe5cf,.000033)
scene.add(new T.HemisphereLight(0xd8edff,0x987865,1.45))
const sun=new T.DirectionalLight(0xffe1b7,2.65)
sun.position.set(-.82,.48,.36);scene.add(sun)
const sky=new T.Mesh(new T.SphereGeometry(120000,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;
 void main(){
 vec3 d=normalize(ray);
 float h=clamp(cameraPosition.y/13000.,0.,1.);
 float y=max(0.,d.y+.04+h*.08);
 float l=max(0.,dot(d,normalize(vec3(-.82,.48,.36))));
 vec3 blue=mix(vec3(.09,.42,.68),vec3(.015,.095,.24),h);
 vec3 c=mix(vec3(1.,.88,.76),blue,1.-exp(-y*3.8));
 c+=vec3(.8,.5,.24)*(pow(l,12.)*.4+pow(l,500.)+.6*step(.99985,l));
 gl_FragColor=vec4(c,1.);}`
}))
scene.add(sky)
let dirty=true,seed=7
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,32),rod=new T.CylinderGeometry(1,1,1,8)
const metal=new T.MeshLambertMaterial(),plain=new T.MeshBasicMaterial()
const tmp=new T.Object3D(),up=V(0,1,0)
let batches=new Map()
function part(geo,p,size,color,rotation=0,mat=metal){
 tmp.position.copy(p);tmp.scale.copy(size)
 if(typeof rotation==='number')tmp.rotation.set(0,rotation,0)
 else tmp.quaternion.setFromUnitVectors(up,rotation)
 tmp.updateMatrix()
 if(!batches.has(mat))batches.set(mat,new Map())
 const map=batches.get(mat)
 if(!map.has(geo))map.set(geo,[])
 map.get(geo).push([tmp.matrix.clone(),new T.Color(color)])
}
function flush(group){
 for(let [mat,map] of batches)for(let [geo,list] of map){
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)})
  group.add(mesh)
 }
 batches.clear()
}
function tube(a,b,r,c,mat=metal){
 const v=b.clone().sub(a)
 part(rod,a.clone().lerp(b,.5),V(r,v.length()+.1,r),c,v.normalize(),mat)
}
const ring=(y,r,h,c,mat=metal)=>part(round,V(0,y,0),V(r,h,r),c,0,mat)
const polar=(r,a,y)=>V(r*Math.sin(a),y,r*Math.cos(a))
const white=0xe7e5dc,navy=0x243948,orange=0xff5915,slate=0x8096a2,glass=0x325574,light=0xffcd76
// Coastal city and mountain ranges
ring(-34,85000,50,0x337e93)
for(let j=0;j<3;j++){
 const geo=new T.PlaneGeometry(95000,32000,240,100),pos=geo.attributes.position
 geo.rotateX(-Math.PI/2)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  pos.setY(i,(1750+700*Math.sin(x/1500)+400*Math.sin(x/530+z/1500)+rand()*500)*Math.sin(Math.PI*(z+16000)/32000)-350)
 }
 geo.computeVertexNormals()
 const hill=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x486378,flatShading:true}))
 hill.position.copy(polar(34500,2.35+j*1.8,0));hill.rotation.y=2.35+j*1.8;scene.add(hill)
}
ring(-9,1570,19,0x66747a)
for(const r of [1080,1240,1490]){
 for(let j=0;j<120;j++){
  const a=j*Math.PI/60
  part(cube,polar(r,a,1.3),V(r*.053,1,34),navy,a)
  part(cube,polar(r,a,2),V(28,.5,.8),white,a)
 }
}
for(let j=0;j<48;j++){
 const a=j*Math.PI/24
 if(j%8===0)continue
 for(const r of [1150,1370]){
  const h=9+rand()*27
  const p=polar(r,a,h/2+1)
  part(cube,p,V(118,h,70),slate,a)
  part(cube,p.clone().add(V(0,h/2,0)),V(120,3,72),white,a)
  for(let k=0;k<4;k++)part(cube,p.clone().add(polar(k*23-34,a+Math.PI/2,h/2+3)),V(14,4,60),glass,a)
 }
}
for(let j=0;j<300;j++){
 const a=rand()*Math.PI*2
 part(cube,polar(j%2?1233:1497,a,3.5),V(6,3,2.6),[white,navy,orange][j%3],a)
}
for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 part(cube,polar(3000,a,-5),V(42,10,3300),navy,a)
 for(let j=0;j<24;j++)part(cube,polar(1560+j*125,a,1),V(3,1,46),light,a,plain)
}
const facade=document.createElement('canvas');facade.width=128;facade.height=256
const ctx=facade.getContext('2d')
ctx.fillStyle='#617789';ctx.fillRect(0,0,128,256)
for(let y=0;y<256;y+=6)for(let x=0;x<128;x+=8){
 ctx.fillStyle=rand()<.095?'#ffdb91':'#344855';ctx.fillRect(x,y,7,4)
}
const windows=new T.MeshLambertMaterial({map:new T.CanvasTexture(facade)})
for(let x=-38;x<=38;x++)for(let z=-38;z<=38;z++){
 const r=Math.hypot(x,z),a=Math.atan2(x,z)
 if(r<13||r>28+5*Math.sin(5*a)+4*Math.sin(9*a))continue
 const p=V(x*128,-10,z*128)
 part(cube,p,V(129,19,129),0x59656a)
 if(Math.abs(Math.sin(a-.39))*128*r<300)continue
 for(let j=0;j<4;j++){
  const h=12+rand()**4*(r<20?240:114)
  const q=p.clone().add(V(j%2*56-28,h/2+10,j<2?-28:28))
  part(cube,q,V(28+rand()*22,h,28+rand()*22),rand()<.5?0xe7d9c8:0xaebdca,0,windows)
  if(h>110)part(cube,q.add(V(0,h/2,0)),V(20,14,22),slate)
 }
}
for(let i=0;i<50;i++){
 const a=i*.48,r=5500+rand()*5000
 part(cube,polar(r,a,1),V(20,12,110),white,a)
 part(cube,polar(r,a,10),V(18,14,24),orange,a)
}
flush(scene)
// Wispy cloud banks in world space
const cloud=document.createElement('canvas');cloud.width=512;cloud.height=192
const cc=cloud.getContext('2d')
const field=cc.createImageData(512,192)
const noise=Float32Array.from({length:256*256},rand)
function n(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
 const a=(x,y)=>noise[(x&255)+256*(y&255)]
 return (1-v)*((1-u)*a(i,j)+u*a(i+1,j))+v*((1-u)*a(i,j+1)+u*a(i+1,j+1))
}
for(let y=0;y<192;y++)for(let x=0;x<512;x++){
 const d=((x-256)/245)**2+((y-107)/72)**2
 let density=0
 for(let k=1;k<128;k*=2)density+=(n(x*k/87,y*k/79)-.46)/Math.sqrt(k)
 const alpha=Math.max(0,Math.min(1,(.64-d+density)*1.7))
 const shade=Math.min(255,274-y*.49+40*density)
 field.data.set([shade,shade,shade+9,alpha*230],4*(y*512+x))
}
cc.putImageData(field,0,0)
const mist=new T.SpriteMaterial({map:new T.CanvasTexture(cloud),transparent:true,opacity:.72,depthWrite:false})
for(let i=0;i<73;i++){
 const puff=new T.Sprite(mist),size=1800+rand()*4900
 puff.scale.set(size,size*.21,1)
 puff.position.copy(polar(5200+rand()*19500,i*2.4,1350+rand()*1450+(i%7===0?3500:0)))
 if(puff.position.z<0||Math.abs(puff.position.x)>4700)scene.add(puff)
}
const tower=new T.Group(),car=new T.Group()
scene.add(tower,car)
let resume=false,H,y=0,mode=0,yaw=.39,pitch=0,zoom=1,running=false,direction=1,elapsed=0,start=0,duration=0,ramp=0,speed=20
const bays=48
let design
const radius=t=>profile(t,design)
const leg=t=>9+26*(1-t)**1.7
const track=t=>radius(t)+leg(t)+6
function build(){
 for(const m of [...tower.children]){tower.remove(m);m.dispose()}
 const point=(i,t)=>polar(radius(t),i*Math.PI/3,H*t)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  for(let k=0;k<4&&i!==0;k++){
   const r=185-k*32
   part(round,polar(radius(0),a,25+k*53),V(r,54,r),[navy,slate,white,orange][k],a)
  }
  for(let j=0;j<bays;j++){
   const t=j/bays,u=(j+1)/bays,p=point(i,t),q=point(i,u),d=leg(t)
   tube(p,q,d,white)
   tube(p,p.clone().lerp(q,.12),d*1.07,j%4===0?orange:navy)
   for(let s of [-1,1]){
    const v=polar(d*.92,a+s*.94,0)
    tube(p.clone().add(v),q.clone().add(v),d*.15,slate)
   }
   const end=point(i+1,u)
   tube(p,end,d*.36,slate)
   tube(q,point(i+1,t),d*.36,white)
   tube(p,point(i+1,t),d*.39,navy)
   if(j%4===0)tube(p,V(0,t*H,0),d*.6,slate)
   if(i===0){
    for(let s of [-1,1]){
     const rail=f=>V(s*3.8,H*f+5,track(f)+5)
     tube(rail(t),rail(t).add(V(0,0,-16)),1.4,slate)
     tube(rail(t),rail(u),1.1,navy)
     tube(rail(t).add(V(0,0,1)),rail(u).add(V(0,0,1)),.32,light,plain)
    }
   }
  }
 }
 // Terminal canopies beside the lift and boarding bridges
 for(const level of [0,H]){
  const z=track(level/H)+11
  part(cube,V(0,level-.55,z-10),V(28,1,37),slate)
  for(const side of [-1,1]){
   part(cube,V(side*10,level+3,z),V(5,6,14),glass)
   part(cube,V(side*10,level+6,z),V(6,.55,15),white)
   part(cube,V(side*10,level+5.65,z+7.1),V(5,.18,.1),light,0,plain)
   for(let k=-2;k<=2;k++)part(cube,V(side*10+k,level+3,z+7.1),V(.12,6,.12),slate)
  }
 }
 for(let j=0;j<bays;j++){
  let t=j/bays,span=H/bays,r=32+135*(1-t)**3
  ring((j+.5)*span,r,span,glass)
  for(let k=0;k<14;k++)ring((j+k/14)*span,r+1,2.5,slate)
  if(j%4===0&&j>0){
   const R=radius(t)*.86
   ring(j*span,R,39,navy)
   ring(j*span+16,R+2,7,white)
   ring(j*span-12,R+1,4,light,plain)
   ring(j*span+36,R*.77,35,glass)
   ring(j*span+54,R*.8,5,white)
  }
 }
 for(let i=0;i<6;i++){
  const p=polar(972,i*Math.PI/3,0)
  for(let j=0;j<6;j++){
   if(i===0&&j===0)continue
   const q=p.clone().add(polar(145,j*Math.PI/3,0))
   tube(q,p.clone().add(V(0,155,0)),14,slate)
  }
 }
 for(let k=0;k<5;k++)ring(22+40*k,820-k*105,42,k%2?navy:white)
 for(let k=0;k<16;k++)ring(12*k,800-k*28,3,light,plain)
 for(let [offset,r,h,c] of [[-91,57,46,navy],[-66,59,9,orange],[-49,58,26,white],[-30,58,12,glass],[-19,59,8,white],[-10,58,10,navy],[-3,58,6,white]])ring(H+offset,r,h,c)
 for(let i=0;i<12;i++){
  const p=polar(57,i*Math.PI/6,H-20)
  tube(p,p.clone().add(V(0,18,0)),1.3,orange,plain)
 }
 flush(tower)
}
// Panoramic lift with wraparound glazing and wheel housings
for(const s of [-1,1]){
 part(cube,V(0,s*4,0),V(13,1.1,11),orange)
 part(cube,V(0,s*3.2,0),V(12,.5,10.5),white)
 part(cube,V(s*5.65,0,0),V(.55,7,10),navy)
 part(cube,V(s*4,0,-5.2),V(2,10,3),slate)
 for(const k of [-1,1])part(cube,V(s*5.1,0,k*4.7),V(.45,7,.5),white)
}
part(cube,V(0,0,-4.9),V(11,7,1),navy)
for(let s of [-1,1]){
 part(cube,V(s*4.9,0,4.98),V(.14,5.6,.12),light,0,plain)
 part(cube,V(s*5.7,0,0),V(.65,2.8,4),slate)
 for(let k=-3;k<=3;k++)
  part(cube,V(s*6.06,k*.31,0),V(.1,.145,3.5),navy)
 for(let k of [-1,1]){
  part(cube,V(s*5.1,k*3.98,5.54),V(1.3,.38,.09),light,0,plain)
  part(cube,V(s*4,k*5,-5.9),V(2.7,1.5,2.9),navy)
 }
}
for(let i=-2;i<=2;i++)part(cube,V(1.65*i,4.65,0),V(1.48,.5,7),slate)
part(cube,V(0,-1.65,4.6),V(11,.16,.18),light,0,plain)
flush(car)
const pane=new T.Mesh(new T.BoxGeometry(10,6,.12),new T.MeshStandardMaterial({color:0x397aa7,transparent:true,opacity:.62}))
pane.position.z=4.8;car.add(pane)
function engineering(){
 const wind=+$('wind').value,rate=+$('rate').value
 const safety=+$('safety').value
 $('margin').textContent=safety.toFixed(1)+'×'
 const next=search(wind,safety,+$('grade').value,+$('bearing').value)
 const h=next.h,changed=H!==h||design?.shape!==next.shape
 design=next
 if(changed){
  H=h;resume=false;y=Math.min(y,H);$('altitude').max=H;stop();build()
 }
 const {peak,drift,steel,buckling,pressure,shape,taper,binding}=design
 $('ratio').textContent=(H/1000).toFixed(2)+' km · '+(H/10/geo).toFixed(3)+'% of GEO height'
 $('reason').textContent=binding+' limits the next 10 m.'
 $('rock').textContent=design.bearing+' MPa'
 $('foot').textContent='Peak ground pressure '+(pressure/1e6).toFixed(2)+' MPa · Shape s = '+shape+' · Taper k = '+taper
 $('ws').textContent=wind+' m/s'
 $('price').textContent='$'+rate.toLocaleString('en-US')+'/t'
 $('height').textContent=$('topStop').textContent=(H/1000).toFixed(2)+' km'
 $('title').textContent=$('height').textContent+' steel megatower'
 $('loads').textContent='Peak stress '+(peak/1e6).toFixed(1)+' MPa · Static tip drift '+drift.toFixed(1)+' m · Buckling factor '+buckling.toFixed(2)+'×'
 const cost=steel/1000*rate/1e12
 $('cost').textContent='$'+(cost*1.5).toFixed(2)+'–'+(cost*3).toFixed(2)+' trillion'
 $('mass').textContent=(steel/1e9).toFixed(1)+' million tonnes of main steel. This scenario adds 50–200% for bracing, foundations, transport, lifts and systems. The rates and allowances are assumptions. Land, operations and financing are excluded.'
}
const buttons=[...document.querySelectorAll('nav button')]
function view(i){
 mode=i;buttons.forEach((b,k)=>b.classList.toggle('active',i===k))
 yaw=[.39,.83,0,.39][i];pitch=[0,.24,-.4,0][i];zoom=1
 pane.visible=i!==2
 $('guide').firstChild.textContent=(i===2?'Drag to look around':'Drag to orbit')+' · Scroll to zoom'
}
buttons.forEach((b,i)=>b.onclick=()=>view(i))
function stop(){
 running=false
 $('ride').textContent=y>=H?'↓  Return to base':direction<0&&y>0?'↓  Continue down':y?'↑  Continue up':'↑  Ride to summit'
}
function ride(){
 last=performance.now()
 if(running){resume=true;stop();return}
 if(y>=H)direction=-1
 if(y<=0)direction=1
 if(mode===0)view(1)
 if(resume){resume=false;running=true;$('ride').textContent='Ⅱ  Pause ride';return}
 start=y;elapsed=0
 const distance=direction>0?H-y:y
 ramp=Math.min(20,Math.sqrt(distance))
 duration=distance/ramp+ramp
 running=true;$('ride').textContent='Ⅱ  Pause ride'
}
function jump(value){
 resume=false;if(mode===0)view(1);y=value;direction=y===H?-1:1;stop()
}
$('altitude').oninput=e=>jump(+e.target.value)
$('topStop').onclick=()=>{jump(H);view(1)}
$('base').onclick=()=>{jump(0);view(1)}
$('reset').onclick=()=>{jump(0);view(0)}
$('ride').onclick=ride
$('speed').onclick=()=>{speed=({1:5,5:20,20:60,60:1})[speed];$('speed').textContent=speed+'×'}
$('open').onclick=()=>{if(running)resume=true;stop();document.querySelector('dialog').showModal()}
$('close').onclick=()=>document.querySelector('dialog').close()
$('grade').onchange=$('bearing').onchange=$('safety').oninput=$('wind').oninput=$('rate').oninput=engineering
engineering()
spaceMode(()=>H,()=>{if(running)resume=true;stop()})
const c=gl.domElement,pointers=new Map()
const distance=()=>{let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
function scale(f){zoom=T.MathUtils.clamp(zoom*f,mode===2?.55:.25,mode===2?1.25:2.8)}
c.onpointerdown=e=>{pointers.set(e.pointerId,e);c.setPointerCapture(e.pointerId)}
c.onpointerup=c.onpointercancel=e=>pointers.delete(e.pointerId)
c.onpointermove=e=>{
 const old=pointers.get(e.pointerId)
 if(!old)return
 dirty=true
 const before=pointers.size===2?distance():0
 pointers.set(e.pointerId,e)
 if(before){scale(before/distance());return}
 yaw-=(e.clientX-old.clientX)*.006
 if(mode===1||mode===2)yaw=T.MathUtils.clamp(yaw,-1.38,1.38)
 pitch=T.MathUtils.clamp(pitch+(e.clientY-old.clientY)*.005,-1.28,1.24)
}
c.onwheel=e=>scale(Math.exp(e.deltaY*.001))
let last=performance.now()
for(const type of ['input','click','wheel','keydown'])window.addEventListener(type,()=>dirty=true)
function animate(now){
 if(!running&&!dirty){last=now;return}
 dirty=false
 const dt=Math.min(1,Math.max(0,(now-last)/1000));last=now
 if(running){
  elapsed+=dt*speed
  let t=elapsed
  if(t>=duration){y=direction>0?H:0;direction*=-1;stop()}
  else y=start+direction*(t<ramp?.5*t*t:t>duration-ramp?ramp*(duration-ramp)-.5*(duration-t)**2:ramp*(t-ramp/2))
 }
 const f=y/H
 $('read').textContent=Math.round(y).toLocaleString('en-US')+' m'
 $('station').textContent=(y===0?'Ground terminal':y>=H?'Summit deck':running?direction>0?'Ascending':'Descending':'Lift stopped')+'  /  '+(100*f).toFixed(1)+'%'+(running?'  ·  '+Math.max(0,Math.min(elapsed,ramp,duration-elapsed)).toFixed(1)+' m/s':'')
 $('air').textContent=(15-.0065*Math.min(y,11000)).toFixed(1)+' °C   ·   '+(101.325*(1-.0065*Math.min(y,11000)/288.15)**5.256*Math.exp(-Math.max(0,y-11000)/6342)).toFixed(1)+' kPa outside'
 $('altitude').value=y
 const a=Math.min(bays-1,Math.floor(f*bays))
 car.position.set(0,y+5,T.MathUtils.lerp(track(a/bays),track((a+1)/bays),f*bays-a)+11)
 cam.fov=mode===2?75*zoom:mode===0?96:mode===3?57:61
 cam.updateProjectionMatrix()
 if(!mode){
  const d=Math.max(1450,2290*zoom)
  const rise=265*Math.min(1,Math.abs(Math.sin(yaw-.39))*d/240)
  cam.position.copy(polar(d,yaw,12+rise))
  const theta=Math.atan((H-12-rise)/d)*.575+pitch
  cam.lookAt(cam.position.clone().add(polar(-Math.cos(theta),yaw,Math.sin(theta))))
 }else if(mode===3){
  const d=H*1.39*zoom
  const target=V(0,H*(.51+(f-.51)*Math.max(0,1-zoom)),0)
  cam.position.copy(polar(d*Math.cos(Math.min(1.53,pitch+.26)),yaw,Math.max(5,target.y+d*Math.sin(pitch+.26))))
  cam.lookAt(target)
 }else if(mode===1){
  const d=39*zoom*(cam.aspect<.8?1.33:1)
  cam.position.copy(car.position).add(polar(d*Math.cos(pitch),yaw,d*Math.sin(pitch)))
  cam.position.y=Math.max(2,cam.position.y);cam.position.z=Math.max(cam.position.z,car.position.z+7+(y+5-cam.position.y)*.21)
  cam.lookAt(car.position)
 }else{
  cam.position.copy(car.position).add(V(0,.65,.6))
  cam.lookAt(cam.position.clone().add(polar(Math.cos(pitch),yaw,Math.sin(pitch))))
 }
 sky.position.copy(cam.position)
 gl.render(scene,cam)
}
gl.setAnimationLoop(animate)
