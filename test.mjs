import assert from 'node:assert/strict'
import {limit,solve} from './model.js'

for (const factor of [1.5,2,3]) {
  const h=limit(60,factor)
  const result=solve(h,60)
  const taller=solve(h+10,60)
  assert(result.buckling>=factor && result.peak<=345e6)
  assert(taller.buckling<factor || taller.peak>345e6)
  const refined=solve(h,60,2000)
  for(const key of ['peak','drift','buckling','steel'])
    assert(Math.abs(refined[key]/result[key]-1)<.005,key)
  console.log(factor,h,result.drift)
}
assert(limit(60,2)<limit(60,1.5))
assert.equal(solve(10000,0).drift,0)
assert(Math.abs(solve(10000,40).drift/solve(10000,20).drift-4)<.001)

import {search} from './model.js'
import {R,geo,work,taper,release} from './orbit.js'
assert(Math.abs(geo-35786)<.1)
assert(Math.abs(work-48.42)<.01)
assert(Math.abs(taper(7000/1790)/1e9-56.91)<.01)
const low=release(400),high=release(geo)
assert(low.hits && Math.abs(Math.hypot(...low.points.at(-1))-R)<1e-6)
assert(Math.abs(low.circular-7.669)<.001)
assert(!high.hits && Math.abs(high.v-high.circular)<1e-8)
assert(release(100000).escape)
for(const bearing of [.5,2,5])for(const grade of [460,690,960]){
 const best=search(60,1.5,grade,bearing)
 assert(best.pressure<=bearing*1e6 && best.minimum>=0)
 assert(best.peak<=grade*5e5 && best.buckling>=1.5)
 assert(best.h>=limit(60,1.5,{grade,bearing}))
 console.log(grade,bearing,best.h,best.binding)
}
