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
