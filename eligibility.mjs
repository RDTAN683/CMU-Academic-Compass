import {honors,awards,minimum,manual} from './policy.mjs'
import {totals} from './math.mjs'
export function band(g,list=honors){
 if(g==null)return 'Pending Eligibility Verification'
 return list.find(([,a,b])=>g>=a&&g<=b)?.[0]??(g>list.at(-1)[2]?(list===honors?'No Latin Honors':'Outside range'):'Verify rounding')
}
export function scholarship(rows,index){
 const {gwa,units,provisional}=totals(rows)
 const [,min,max]=awards[index]
 const reasons=[]
 if(rows.some(r=>+r.grade===5))reasons.push('Failing grade')
 if(index===2&&rows.some(r=>+r.grade===3))reasons.push('3.00 on record')
 if(units<minimum)reasons.push('Below '+minimum+' graded units')
 if(gwa!=null&&(gwa<min||gwa>max))reasons.push(band(gwa,awards)==='Verify rounding'?'Verify rounding':'Outside GWA band')
 if(provisional)reasons.push('Provisional • verify final grades and load')
 return reasons.join(' · ')||'Potentially eligible'
}
export function checks(rows,answers,years){
 const {gwa}=totals(rows)
 const has=g=>rows.some(r=>r.grade===g)
 const names=g=>rows.filter(r=>r.grade===g).map(r=>r.name).join(', ')
 return [
 ['Cumulative GWA',gwa==null?'Pending':gwa>honors.at(-1)[2]?'Failed':band(gwa)==='Verify rounding'?'Requires Verification':'Passed','§X.1 • '+band(gwa)+'. Future grades can change this result.'],
 ['Incomplete work',has('INC')?'At Risk':'Passed',has('INC')?names('INC')+' • Contact your instructor about completion before the deadline.':'No INC recorded. See pp. 16–17.'],
 ['No failing grade',has('5.00')?'Failed':has('4.00')?'At Risk':'Passed','§X.2d • '+(has('5.00')?names('5.00')+' • Repeating does not establish that a failure is waived.':has('4.00')?names('4.00')+' • Confirm removal result.':'3.00 is passing under the historical scale.')],
 ['Record complete',rows.some(r=>['D','W'].includes(r.grade))?'Requires Verification':!rows.length||rows.some(r=>r.projected||r.grade==='Pending')?'Pending':'Passed','Planning check • verify D/W treatment and replace estimates with final results.'],
 ...manual.map(([name,note],i)=>[name,i===1&&rows.some(r=>r.term>=years*3)?'At Risk':i===4&&rows.some(r=>r.kind==='NSTP / CWTS'&&!(+r.grade<=3))?'At Risk':answers[i],note,i])]
}
