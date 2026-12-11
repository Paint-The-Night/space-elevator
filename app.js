import * as T from './three.module.min.js'
const R=6378137, mu=3.986004418e14,w=2*Math.PI/86164.09,G=(Math.cbrt(mu/w**2)-R)/1000
const potential=h=>mu*(1/R-1/(R+h))-w*w*h*(R+h/2)
const fmt=x=>Math.round(x).toLocaleString('en-US')
let maxHeight
fiber.onchange=()=>{
 const [s,d]=[[7,1790],[3,1440],[2,7850]][fiber.selectedIndex],q=s*1e9/d
 let l=0,u=G*1000
 for(let i=0;i<60;i++){let m=(u+l)/2;if(potential(m)<q)l=m;else u=m}
 maxHeight=l/1000
 limit.textContent=maxHeight.toFixed(1)+' km'
 jump.textContent=(100*maxHeight/G).toFixed(2)+'% of the way to GEO   →'
 detail.textContent=s+' GPa tensile strength · '+fmt(d)+' kg/m³'
 taper.textContent='A constant-stress tapered tether with a safety factor of two would need about '+Math.exp(2*potential(G*1000)/q).toExponential(1)+' times the surface cross-section at GEO for this material. The taper follows exp(2 × integrated acceleration / specific strength).'
}
fiber.onchange()
const values=[20,5000,200,10000,10]
;['Fiber (g/m)','Fiber ($/kg)','Seed (tonnes)','Launch ($/kg)','Other works ($B)'].forEach((name,i)=>{
 inputs.insertAdjacentHTML('beforeend','<label>'+name+'<b></b><input type="range" min="1" max="100" value="20" aria-label="'+name+'"></label>')
 let row=inputs.lastChild
 row.lastChild.oninput=()=>{values[i]=row.lastChild.value*[1,250,10,500,.5][i];budget()}
})
function budget(){
 values.forEach((v,i)=>inputs.children[i].firstChild.nextSibling.textContent=v.toLocaleString('en-US'))
 let [m,p,t,c,o]=values,a=m*p/1e4,b=t*c/1e6
 total.textContent='$'+(a+b+o).toFixed(2)+' billion'
 parts.textContent=fmt(m*100)+' tonnes of fiber at $'+a.toFixed(3)+'B plus $'+b.toFixed(3)+'B for launch and $'+o+'B for other works.'
}
budget()
const stopsKm=[0,100,400,G,100000]
let height=400,playing=false,last=0
function update(){
 requestAnimationFrame(()=>dirty=true)
 let f=slider.value/1000,i=Math.min(3,Math.floor(f))
 height=stopsKm[i]+(f-i)*(stopsKm[i+1]-stopsKm[i])
 alt.textContent=fmt(height)+' km'
 slider.setAttribute('aria-valuetext',alt.textContent)
 let r=R+height*1000
 gravity.textContent=(mu/r**2-w*w*r).toFixed(3)+' m/s² effective'
}
function toggle(v){
 playing=v;play.textContent=v?'Ⅱ':'►';play.ariaLabel=v?'Pause':'Play ascent';last=performance.now()
}
slider.oninput=()=>{toggle(false);update()}
Array.from(document.getElementById("stops").children).forEach((el,i)=>el.onclick=()=>{slider.value=i*1000;slider.oninput()})
jump.onclick=()=>{let i=stopsKm.findIndex(x=>x>maxHeight)-1;slider.value=1000*(i+(maxHeight-stopsKm[i])/(stopsKm[i+1]-stopsKm[i]));slider.oninput()}
play.onclick=()=>{if(+slider.value===4000)slider.value=0;toggle(!playing)}
update()
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,50)
cam.position.z=10
const stars=[]
for(let i=0;i<6000;i++)stars.push(Math.random()*8-4,Math.random()*4-2,-8)
scene.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({size:1.35,color:0xbad8ff,transparent:true,opacity:.65})))
const earth=new T.Group(),car=new T.Group(),rig=new T.Group()
scene.add(earth,rig,new T.AmbientLight(0xaacfff,.55))
rig.add(car)
const sun=new T.DirectionalLight(0xfffafa,3.7)
sun.position.set(-3,6,2);scene.add(sun)
function mesh(group,geo,mat,x=0,y=0,z=0){
 let obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);group.add(obj);return obj
}
let dirty=true;T.DefaultLoadingManager.onLoad=()=>dirty=true;const loader=new T.TextureLoader()
for(let [url,size] of [['earth.jpg',1],['clouds.png',1.002]]){
 let map=loader.load(url);map.colorSpace=T.SRGBColorSpace
 mesh(earth,new T.SphereGeometry(size,160,96),new T.MeshPhongMaterial({map,transparent:size>1,opacity:size>1?.84:1,specular:0x22364c}))
}
for(let outer of [true,false])mesh(earth,new T.SphereGeometry(outer?1.05:1.004,160,96),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:outer?T.BackSide:T.FrontSide,
 vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 n;void main(){float f=abs(normalize(n).z);float a='+ (outer?'pow(min(1.,f/.31),7.)':'pow(1.-f,3.)')+';gl_FragColor=vec4(.12+.5*a,.5+.4*a,1.,a);}'
}))
function box(g,x,y,z,a,b,c,color){
 return mesh(g,new T.BoxGeometry(a,b,c),new T.MeshPhongMaterial({color,specular:0x888888}),x,y,z)
}
const white=0xe6e8ef,dark=0x293447,gold=0xffa329
for(let i of [-1,1]){
 box(rig,i*.003,1.5,0,.002,3,.002,white)
 box(car,i*.042,0,0,.045,.15,.042,white)
 for(let j of [-1,1]){
 box(car,i*.042,j*.065,0,.048,.012,.048,gold)
 box(car,i*.042,j*.089,0,.035,.025,.036,dark)
 }
 box(car,i*.14,0,0,.16,.009,.009,white)
 for(let j=0;j<7;j++)for(let k=-3;k<=3;k++)
 box(car,i*(.086+j*.021),k*.016,.009,.020,.015,.004,0x214c96)
}
for(let i=-4;i<=4;i++){
 let radius=[.051,.053,.056,.06,.042][Math.abs(i)]
 mesh(car,new T.CylinderGeometry(radius,radius,.026,12),new T.MeshPhongMaterial({color:[dark,white,gold,dark,white][Math.abs(i)]}),0,i*.026,.012)
}
let angle=0
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))angle+=e.movementX*.01;dirty=true}
function resize(){dirty=true;
 let a=canvas.parentNode.clientWidth/canvas.parentNode.clientHeight
 cam.left=-a;cam.right=a;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,document.body.clientHeight)
}
window.onresize=resize;resize()
renderer.setAnimationLoop(now=>{
 if(!playing && !dirty)return;dirty=false;if(playing){slider.value=+slider.value+(now-last)/5;last=now;update();if(+slider.value===4000)toggle(false)}
 let f=slider.value/4000,mobile=innerWidth<=740,a=cam.right
 let size=(mobile?.84:1.85)*Math.pow(4,.5-f),gap=mobile?.09+.42*f:.10+.95*f
 rig.rotation.z=-.32
 rig.position.set((mobile?.26*a:.36*a-.18),mobile?-.56:-.33,0)
 car.position.y=gap
 car.rotation.set(.32,angle+.31,0)
 car.scale.setScalar(mobile?.47:1)
 earth.scale.setScalar(size)
 earth.position.copy(rig.position).addScaledVector(new T.Vector3(Math.sin(.32),Math.cos(.32),0),-size)
 earth.rotation.set(.27,angle+1.5,-.42)
 renderer.render(scene,cam)
})
