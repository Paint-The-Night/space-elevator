// Equivalent continuous steel chords, SI units, fixed base and free tip.
export const radius=(t,{shape=2.4}={})=>52+920*(1-t)**shape
export const area=(t,{taper=3.1}={})=>500*Math.exp(taper*(1-t))

export function solve(h,wind=60,n=500,design={}){
 const dy=h/n,rows=[]
 let mass=2e7,load=mass*9.78,shear=0,moment=0,steel=0
 for(let i=n-1;i>=0;i--){
  const t=(i+.5)/n,y=t*h,r=radius(t,design),A=area(t,design)
  const dm=A*7850*dy
  const weight=dm*1.35*9.78/(1+y/6378137)**2
  const drag=.5*1.225*Math.exp(-y/8500)*wind**2*1.3*.4*2*r*dy
  steel+=dm
  mass+=dm*1.35
  // I = A r²/2 for chords distributed around a circle
  rows.push({A,r,N:load+weight/2,windM:moment+shear*dy/2+drag*dy/8,
   EI:200e9*A*r*r/2,slope:1})
  load+=weight
  moment+=(shear+drag/2)*dy
  shear+=drag
 }
 // Geometric stiffness. Integrate axial load times local slope down
 // from the free tip, then integrate curvature up from the fixed base.
 function iterate(withWind){
  let extra=0,angle=0
  for(const row of rows){
   const dM=row.N*row.slope*dy
   row.M=extra+dM/2+(withWind?row.windM:0)
   extra+=dM
  }
  for(let j=n-1;j>=0;j--){
   const row=rows[j],da=row.M/row.EI*dy
   row.slope=angle+da/2
   angle+=da
  }
  return angle
 }
 // Power iteration estimates the first elastic global buckling factor.
 let gain=0
 for(let k=0;k<45;k++){
  const old=gain
  gain=iterate(false)
  for(const row of rows)row.slope/=gain
  if(Math.abs(gain-old)<1e-9)break
 }
 const buckling=1/gain
 if(buckling<=1)return {mass,steel,buckling,peak:Infinity,drift:Infinity}
 for(const row of rows)row.slope=0
 let last=0
 for(let k=0;k<100;k++){
  const value=iterate(true)
  if(Math.abs(value-last)<1e-11)break
  last=value
 }
 let peak=0,drift=0
 for(const row of rows){
  peak=Math.max(peak,(row.N+2*row.M/row.r)/row.A)
  drift+=row.slope*dy
 }
 // Peak contact under a rigid circular mat, full contact assumed.
 const b=radius(0,design),mean=load/(Math.PI*b*b)
 const edge=4*rows.at(-1).M/(Math.PI*b**3)
 return {mass,steel,peak,drift,buckling,pressure:mean+edge,minimum:mean-edge}
}
export function limit(wind,safety=1.5,design={},n=500){
 let low=0,high=3000
 while(high-low>1){
  const mid=Math.floor((high+low)/2)
  const {peak,buckling,pressure,minimum}=solve(mid*10,wind,n,design)
  if(peak<=(design.grade??690)*5e5&&buckling>=safety&&pressure<=(design.bearing??Infinity)*1e6&&minimum>=0)low=mid
  else high=mid
 }
 return low*10
}

// Search a discrete family, with no cost objective. Tie-break by steel mass.
export function search(wind,safety,grade,bearing){
 let best=null
 for(const shape of [1.5,1.95,2.4])for(const taper of [2.5,3.1,3.7,4.3]){
  const design={shape,taper,grade,bearing}
  const h=limit(wind,safety,design)
  const result=solve(h,wind,500,design)
  if(!best||h>best.h||(h===best.h&&result.steel<best.steel))
   best={...result,...design,h}
 }
 const next=solve(best.h+10,wind,500,best)
 best.binding=next.buckling<safety?'Global buckling':next.peak>grade*5e5?'Steel stress':'Foundation pressure'
 return best
}
