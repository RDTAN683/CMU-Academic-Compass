import {fmt,totals,actual,included} from './math.mjs'
import {honors,scale} from './policy.mjs'
export const termName=t=>'Year '+(1+Math.floor(t/3))+' · '+['1st semester','2nd semester','Midyear'][t%3]
export const terms=rows=>[...new Set(rows.map(r=>r.term))].sort((a,b)=>a-b)
export const semester=(rows,t)=>rows.filter(r=>r.term===t)
export function bar(label,n,max,value,note){
 return '<details class="bar"><summary>'+label+'<b>'+value+'</b><progress max="'+(max||1)+'" value="'+Math.min(Math.max(n,0),max)+'"></progress></summary>'+note+'</details>'
}
export function progress(g){
 if(g===null)return 'Add numeric academic grades to see your progress.'
 return honors.map(([label,,b])=>bar(label,5-g,5-b,fmt(b,3),fmt(Math.abs(g-b))+(g<=b?' inside the ceiling':' improvement needed')+' • scale starts at 5.00')).join('')
}
export function trend(rows){
 return terms(rows).map(t=>{
 const list=semester(rows,t),g=totals(list).gwa
 return bar(termName(t),g?5-g:0,4,fmt(g),'Actual '+fmt(totals(actual(list)).gwa)+' · '+totals(list).units+' graded units')
 }).join('')||'No terms yet'
}
export function distribution(rows){
 const a=rows.filter(included)
 return scale.map(g=>{
 const b=a.filter(r=>+r.grade===g)
 return b.length?bar(fmt(g,2),b.length,a.length,b.length+' courses',totals(b).units+' units'):''
 }).join('')||'No grades yet'
}
