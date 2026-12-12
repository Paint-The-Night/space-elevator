// km, s. Equatorial co-rotation in an inertial Earth-centered frame.
export const R=6378.137, mu=398600.4418, omega=2*Math.PI/86164.09
export const geo=Math.cbrt(mu/omega**2)-R
export const work=mu*(1/R-1/(R+geo))-omega**2*geo*(R+geo/2) // MJ/kg
export const taper=(specific,safety=2)=>Math.exp(work*safety/specific)
export function release(h){
 const r=R+h, v=omega*r, circular=Math.sqrt(mu/r)
 const k=v*v*r/mu, p=k*r, e=k-1
 const perigee=p/(1+Math.abs(e))
 const hits=perigee<=R
 const end=hits?Math.acos((p/R-1)/e):k>=2?Math.acos((p/(r*2)-1)/e):2*Math.PI
 const points=[]
 for(let i=0;i<=600;i++){
  const a=end*i/600,d=p/(1+e*Math.cos(a))
  points.push([d*Math.cos(a),d*Math.sin(a)])
 }
 return {v,circular,perigee,hits,escape:k>=2,points}
}
