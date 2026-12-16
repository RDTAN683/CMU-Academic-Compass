import {scale} from './policy.mjs'
export const included=r=>r.kind==='Academic' && scale.includes(+r.grade)
export const actual=rows=>rows.filter(r=>!r.projected)
export function totals(rows){
 let units=0,points=0,earned=0
 for(const r of rows.filter(included)){
   const u=Math.round(r.units*100)
   units+=u
   points+=u*(+r.grade*4)
   if(+r.grade<=3) earned+=u
 }
 return {units:units/100,points:points/400,earned:earned/100,gwa:units?points/(units*4):null,
 provisional:rows.some(r=>r.projected||['INC','Pending','4.00','W','D'].includes(r.grade))}
}
export const fmt=(x,d=4)=>x==null?'—':x.toFixed(d)
export const points=x=>Number(x.toFixed(4)).toFixed(Math.max(2,String(+x.toFixed(4)).split('.')[1]?.length||0))
