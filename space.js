import * as T from './three.module.min.js'
import {R,geo,release,work,taper} from './orbit.js'
const $=id=>document.getElementById(id)
const fmt=x=>Math.round(x).toLocaleString('en-US')
export function spaceMode(height,stop){
 let renderer,scene,cam,ball,line,path,marker,tether,texture,animation,planet
 const dialog=$('space')
 const narrow=()=>innerWidth<=900&&innerHeight>555
 function init(){
  renderer=new T.WebGLRenderer({canvas:$('planet'),antialias:true})
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
  scene=new T.Scene()
  scene.background=new T.Color(0x050b18)
  cam=new T.OrthographicCamera(-1,1,1,-1,1,600000)
  cam.position.z=300000
  const sun=new T.DirectionalLight(0xfff2da,3)
  sun.position.set(.95,.2,.45)
  scene.add(sun,new T.AmbientLight(0x99bbff,.6))
  texture=new T.TextureLoader().load('earth.jpg',()=>renderer.render(scene,cam))
  texture.colorSpace=T.SRGBColorSpace
  planet=new T.Mesh(new T.SphereGeometry(R,256,180),new T.MeshPhongMaterial({map:texture}))
  planet.rotation.x=Math.PI/2;planet.rotation.y=2.3
  scene.add(planet)
  const rim=new T.Mesh(new T.SphereGeometry(R+65,384,240),new T.ShaderMaterial({
   side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;void main(){float f=pow(min(1.,abs(normalize(n).z)/.142),4.);gl_FragColor=vec4(.18,.54,1.,.78*f);}'
  }))
  scene.add(rim)
  function curve(color){
   const l=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color}))
   scene.add(l)
   return l
  }
  function dot(color){
   const mesh=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color}))
   scene.add(mesh)
   return mesh
  }
  ball=dot(0xff7236);marker=dot(0xffdd80)
  line=curve(0xffdc70);tether=curve(0x80dcff)
  const stars=[]
  for(let i=0;i<3200;i++)stars.push(Math.random()*2-1,Math.random()*2-1,-1)
  const sky=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({color:0x98b4cd,size:1.2}))
  sky.name='sky';scene.add(sky)
 }
 function trace(obj,pts){
  obj.geometry.dispose()
  obj.geometry=new T.BufferGeometry().setFromPoints(pts)
 }
 function paint(){
  if(!dialog.open)return
  cancelAnimationFrame(animation)
  const w=innerWidth,h=innerHeight,aspect=w/h
  renderer.setSize(w,h)
  const i=$('level').selectedIndex
  const km=[height()/1000,100,400,geo,100000][i]
  const {points,v,circular,hits,escape}=release(km)
  const r=R+km
  const span=hits?Math.max(km*3.3,70):escape?r*2.55:r*2.45
  const mobile=narrow()
  const scale=span/Math.min(w*(mobile?.95:.5),h*(mobile?.3:.72))
  const dx=hits?R+km*.28:escape?r*.48:0
  const dy=escape?r*.79:0
  cam.left=dx-w*scale*(mobile?.5:.737)
  cam.right=cam.left+w*scale
  cam.top=dy+h*scale*(mobile?.22:.5)
  cam.bottom=cam.top-h*scale
  cam.updateProjectionMatrix()
  const sky=scene.getObjectByName('sky')
  sky.position.set(dx,dy,-10000);sky.scale.set(w*scale,h*scale,1)
  path=points.map(([x,y])=>new T.Vector3(x,y,0))
  trace(line,path)
  trace(tether,[new T.Vector3(R,0,0),new T.Vector3(r,0,0)])
  ball.scale.setScalar(scale*6);marker.scale.setScalar(scale*4)
  marker.position.copy(path[0]);ball.position.copy(path[0])
  line.geometry.setDrawRange(0,0)
  renderer.render(scene,cam)
  $('velocity').textContent='Earth gives you '+fmt(v*1000)+' m/s sideways. Circular orbit here needs '+fmt(circular*1000)+' m/s.'
  $('outcome').textContent=hits?'You fall back to Earth.':escape?'You escape Earth’s gravity in this two-body model.':'You stay in geostationary orbit, over the same longitude.'
  $('launch').onclick=()=>{
   cancelAnimationFrame(animation)
   const start=performance.now()
   function frame(now){
    const step=Math.min(600,Math.max(0,Math.floor((now-start)/5)))
    ball.position.copy(path[step])
    line.geometry.setDrawRange(0,step+1)
    renderer.render(scene,cam)
    if(step<600)animation=requestAnimationFrame(frame)
   }
   animation=requestAnimationFrame(frame)
  }
  $('launch').click()
 }
 $('level').onchange=paint
 window.addEventListener('resize',paint)
 $('gap').onclick=()=>{
  stop()
  $('summit').textContent=(height()/1000).toFixed(2)+' km · Tower summit'
  dialog.showModal()
  if(!renderer)init()
  paint()
 }
 $('back').onclick=()=>dialog.close()
 dialog.onclose=()=>cancelAnimationFrame(animation)
 function fiber(){
  const strength=[7000/1790,3000/1440,+$('strength').value][$('fiber').selectedIndex]
  const ratio=taper(strength)
  $('strength').value=strength
  $('specific').textContent=strength.toFixed(2)+' MJ/kg'
  const text=ratio>1e15?ratio.toExponential(2):ratio>1e9?(ratio/1e9).toFixed(1)+' billion':ratio.toFixed(2)
  $('taper').textContent='At GEO the cable needs '+text+' times the ground cross-section just to support itself.'
  $('target').textContent='For a 10× area ratio, the finished tether would need '+(2*work/Math.log(10)).toFixed(1)+' MJ/kg, about 11× T1100G’s nominal fiber strength per density.'
 }
 $('fiber').onchange=fiber
 $('strength').oninput=()=>{$('fiber').selectedIndex=2;fiber()}
 fiber()
}
