import {totals} from './math.mjs'
import {scale} from './policy.mjs'
export function goal(t,remaining,target){
 const needed=remaining? (target*(t.units+remaining)-t.points)/remaining:null
 const best=totalsFrom(t,remaining,1)
 return {needed,best,possible:best!=null&&best<=target+1e-12}
}
export function totalsFrom(t,u,g){
 return t.units+u?(t.points+u*g)/(t.units+u):null
}
export function limit(rows,row,target){
 const rest=totals(rows.filter(r=>r!==row))
 return scale.filter(g=>g<=3&&totalsFrom(rest,row.units,g)<=target+1e-12).at(-1)
}
