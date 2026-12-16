import {grades,kinds,manual} from './policy.mjs'
export const key='compass.v1'
export const statuses=['Pending','Passed','Failed','Requires Verification','Not Applicable']
export const subject=(term,i,projected=false)=>({term,code:'',name:'Subject '+i,units:3,grade:'1.75',kind:kinds[0],projected})
export const initial=()=>({version:1,program:'',years:4,remaining:96,target:2,custom:1.75,term:0,answers:manual.map(()=>'Pending'),rows:Array.from({length:8},(_,i)=>subject(0,i+1)),scenarios:[]})
const str=x=>typeof x==='string'
const validTerm=t=>Number.isInteger(t)&&t>=0&&t<30
const amount=u=>Number.isFinite(u)&&u>=0&&u<=999&&Math.abs(u*100-Math.round(u*100))<1e-8
function validateRows(a){
 if(!Array.isArray(a)||!a.every(r=>validTerm(r.term)&&str(r.code)&&str(r.name)&&amount(r.units)&&grades.includes(r.grade)&&kinds.includes(r.kind)&&typeof r.projected==='boolean'))throw Error('Invalid course data')
 return a
}
export function validate(d){
 if((d.termLeft!==undefined&&!amount(d.termLeft))||d.version!==1||!validTerm(d.term)||!str(d.program)||!Number.isInteger(d.years)||d.years<1||d.years>10||!amount(d.remaining)||![0,1,2,3,4,5].includes(d.target)||!Number.isFinite(d.custom)||d.custom<1||d.custom>5||!Array.isArray(d.answers)||d.answers.length!==manual.length||!d.answers.every(x=>statuses.includes(x))||!Array.isArray(d.scenarios)||!d.scenarios.every(s=>str(s.name)&&validateRows(s.rows)))throw Error('Invalid Compass backup')
 validateRows(d.rows)
 return d
}
const header='year,semester,code,name,units,grade,kind,projected'
const quote=x=>'"'+String(x).replace(/^(?=['=+@\\\-\t\r])/,"'").replaceAll('"','""')+'"'
export const csv=rows=>[header,...rows.map(r=>[1+Math.floor(r.term/3),r.term%3+1,r.code,r.name,r.units,r.grade,r.kind,r.projected].map(quote).join(','))].join('\r\n')
export function parseCSV(text){
 const lines=[]
 let line=[],field='',quoted=false
 text=text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')+'\n'
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){field+='"';i++}
   else quoted=!quoted
  }else if(!quoted&&(c===','||c==='\n')){
   line.push(field);field=''
   if(c==='\n'){if(line.length>1||line[0])lines.push(line);line=[]}
  }else field+=c
 }
 if(quoted||lines.shift()?.join(',')!==header)throw Error('Use the header from a Compass CSV export')
 const unquote=x=>x.replace(/^'(?=['=+@\\\-\t\r])/,'')
 return validateRows(lines.map(fields=>{
  const [y,s,c,n,u,g,kind,p]=fields
  if(fields.length!==8||!/^([1-9]|10)$/.test(y)||!/[123]/.test(s)||s.length!==1||!u.trim()||!['true','false'].includes(p))throw Error('Invalid CSV row')
  return {term:(+y-1)*3+(+s-1),code:unquote(c),name:unquote(n),units:+u,grade:g.trim()&&Number.isFinite(+g)&&Number((+g).toFixed(2))===+g?(+g).toFixed(2):g,kind,projected:p==='true'}
 }))
}

