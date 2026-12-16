import {grades,kinds,scale,equivalents,honors,awards,minimum,manual,sources,caveat} from './policy.mjs'
import {totals,actual,fmt,points,included} from './math.mjs'
import {band,scholarship,checks} from './eligibility.mjs'
import {goal,limit,totalsFrom} from './simulation.mjs'
import {key,initial,validate,subject,csv,parseCSV,statuses} from './storage.mjs'
import {termName,terms,semester,progress,bar,distribution,trend} from './charts.mjs'

const $=s=>document.querySelector(s)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=['Dashboard','GWA Calculator','Academic Records','Latin Honors','Scholarships','What-If Simulator','Target GWA','Academic Analytics','CMU Academic Policies','Settings']
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M5 2h14v20H5z M8 6h8 M8 11h1m3 0h1m3 0h.1 M8 15h1m3 0h1m3 0v4 M8 19h5','M4 4h6l3 3h8v13H4z M4 10h17','M12 15a6 6 0 1 1 .01 0 M8 14l-2 8 6-3 6 3-2-8','M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v7','M3 6h5q4 0 4 6t5 6h4m-3-3 3 3-3 3 M3 18h4l2-2 M15 7l2-1h4l-3 3m3-3-3-3','M12 3a9 9 0 1 0 9 9 M12 8a4 4 0 1 0 4 4 M12 12l9-9 M17 3v4h4','M4 3v17h17 M8 16v-4m5 4V6m5 10V9','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M3 6h6m4 0h8M3 17h10m4 0h4 M9 4h4v4H9z M13 15h4v4h-4z']
let d,history=[],index=0,issue='',locked=false,install
try{d=validate(JSON.parse(localStorage.getItem(key)??JSON.stringify(initial())))}
catch{d=initial();locked=true;issue='Stored data is unreadable. Showing an unsaved sample. Export raw data in Settings before restoring or resetting.'}
const page=()=>Math.max(0,pages.indexOf(decodeURIComponentSafe(location.hash.slice(1))))
function decodeURIComponentSafe(v){try{return decodeURIComponent(v)}catch{return ''}}
const href=i=>'#'+encodeURIComponent(pages[i])
const link=(i,label)=>'<a class="btn" href="'+href(i)+'">'+label+'</a>'
const btn=(action,label,cls='')=>'<button type="button" class="'+cls+'" data-act="'+action+'">'+label+'</button>'
const opts=(arr,v)=>arr.map((a,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+esc(a)+'</option>').join('')
const select=(field,arr,v,label)=>'<select aria-label="'+label+'" data-field="'+field+'">'+opts(arr,v)+'</select>'
const input=(field,v,label,num=false)=>'<input aria-label="'+label+'" data-field="'+field+'" value="'+esc(v)+'" placeholder="'+label+'" '+(num?'type="number" min="0" max="999" step="0.01"':'')+'>'
const card=(title,html)=>'<section><h2>'+title+'</h2>'+html+'</section>'
const grid=(...cells)=>'<div class="grid">'+cells.join('')+'</div>'
const detail=(title,html)=>'<details><summary>'+title+'</summary>'+html+'</details>'
const stats=(...items)=>'<div class="stats">'+items.map(([a,b,c])=>'<section><small>'+a+'</small><strong>'+b+'</strong>'+c+'</section>').join('')+'</div>'
const badge=(s,c='')=>'<span class="badge '+c+'">'+s+'</span>'
const table=(heads,rows)=>'<table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>'<td data-label="'+heads[i]+'">'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const sum=t=>fmt(t.gwa)+(t.provisional?' *':'')
const choices=[...honors,...awards.slice(0,2),['Custom target GWA']]
const target=()=>choices[d.target][2]??d.custom
const group=()=>page()===5?d.scenarios[index]?.rows:d.rows
const switcher=()=>select('term',Array.from({length:30},(_,i)=>termName(i)),d.term,'Choose semester')
const source='2017 handbook • historical criteria'
function review(rows){
 const list=checks(rows,d.answers,d.years)
 return list.map(([name,status,note,i],n)=>detail((n+1)+'. '+name+' '+badge(status,status==='Failed'?'red':['Pending','At Risk','Requires Verification'].includes(status)?'amber':''),
 '<p>'+esc(note)+'</p>'+(i!=null?select('answer:'+i,i===6?statuses:statuses.slice(0,4),statuses.indexOf(d.answers[i]),'Self assessment'):'')+'<p>'+source+' · '+link(8,'View basis')+'</p>')).join('')
}
function award(rows){
 const i=awards.findIndex((a,i)=>scholarship(rows,i)==='Potentially eligible')
 return i<0?'Review criteria':awards[i][0]
}
function warnings(rows){
 const issues=checks(rows,d.answers,d.years).map(([name,status,note],i)=>['At Risk','Failed','Requires Verification'].includes(status)?(i+1)+'. '+status+' · '+name+' — '+esc(note):'').filter(Boolean)
 const last=terms(rows).at(-1)
 for(let i=0;i<last;i++)if(i%3!==2&&!semester(rows,i).length)issues.push('Check missing record for '+termName(i))
 const t=totals(semester(rows,d.term))
 if(t.units<minimum)issues.push('Selected term has fewer than '+minimum+' graded units. Verify scholarship load.')
 const g=d.target===3||d.target===4?t.gwa:totals(rows).gwa
 if(g===target())issues.push('Your GWA is exactly at the '+fmt(g)+' target. A higher numerical average would exceed it.')
 else if(g!=null)issues.push((d.target===3||d.target===4?'Semester':'Cumulative')+' GWA '+fmt(g)+' is '+fmt(Math.abs(target()-g))+(g<=target()?' inside':' beyond')+' your '+fmt(target(),3)+' target.'+(Math.abs(g-target())<=.05?' Close to the cutoff.':''))
 return issues.length?'<div class="warn">'+issues.join('<br>')+'</div>':''
}
function editor(rows){
 const sim=page()===5
 const list=semester(rows,d.term),t=totals(list)
 const line=list.map(r=>{
 const i=rows.indexOf(r),f='row:'+i+':'
 return [input(f+'code',r.code,'Code')+input(f+'name',r.name,'Subject name'),input(f+'units',r.units,'Units',true),select(f+'grade',grades,grades.indexOf(r.grade),'Grade'),select(f+'kind',kinds,kinds.indexOf(r.kind),'Course classification')+(sim?'':select(f+'projected',['Actual','Projected'],+r.projected,'Grade type')),included(r)?points(r.units*r.grade):'—',btn('up:'+i,'↑<em>Move up</em>')+btn('down:'+i,'↓<em>Move down</em>')+btn('copy:'+i,'Copy')+btn('delete:'+i,'Delete','danger')]
 })
 return stats(['Semester GWA',sum(t),termName(d.term)],['Included units',t.units,t.earned+' passing units'],['Weighted grades',points(t.points),list.length+' courses'],['Cumulative',sum(totals(rows)),'All recorded terms'])+
 card('Subjects '+btn('add','＋ Add subject','primary'),(line.length?table(['Subject','Units','Grade','Classification','Weighted','Actions'],line):'<p>No subjects this semester.</p>')+
 detail('How is my GWA calculated?','<p>Σ (grade × academic units) ÷ included units</p>'+list.map(r=>'<p>'+esc(r.name)+' · '+(included(r)?r.grade+' × '+r.units+' = '+points(r.units*r.grade):'Excluded • '+(r.kind!=='Academic'?r.kind:r.grade))+'</p>').join('')+'<b>'+points(t.points)+' ÷ '+t.units+' → '+fmt(t.gwa)+'</b><p>Full JS precision · '+(t.gwa??'undefined')+'</p>')+
 '<p>* Provisional for estimates, unresolved or special grades. D, W, INC and pending grades have no numeric weight. Set NSTP and CWTS to their excluded category.</p>'+btn('clear','Clear semester','danger'))+warnings(rows)
}
function dashboard(){
 const t=totals(d.rows),a=totals(actual(d.rows)),s=semester(d.rows,d.term),l=checks(d.rows,d.answers,d.years)
 const pass=l.filter(x=>x[1]==='Passed'||x[1]==='Not Applicable').length
 return stats(['Cumulative GWA',sum(a),'Actual grades'],['Semester GWA',sum(totals(s)),'Includes projections'],['Earned units',a.earned,d.remaining+' remaining · manual'],['Honors checks',pass+' / '+l.length,(l.length-pass)+' unresolved or failed'])+
 grid(card('Graduation outlook',badge('Historical GWA projection')+'<h3>'+band(t.gwa)+'</h3>'+progress(t.gwa)+'<p>Overall eligibility pending verification</p>'+link(3,'Review conditions →')),
 card('Semester scholarship',badge(award(s)==='Review criteria'?'Check term':'Potentially eligible')+'<h3>'+award(s)+'</h3><p>'+termName(d.term)+' · '+totals(s).units+' units</p>'+link(4,'View scholarships →')+'<hr><h2>Degree progress</h2>'+completion(a)+link(6,'Plan next grades →')))+
 card('Academic reminders',warnings(d.rows)+'<p>Check your manual honors conditions and replace sample subjects before planning. * Provisional average.</p>'+link(1,'Edit subjects →'))+
 grid(card('Semester progression',trend(d.rows)),card('Grade distribution',distribution(d.rows)))
}
function completion(a){return bar('Passing units',a.earned,a.earned+d.remaining,a.earned+' / '+(a.earned+d.remaining),'Adjust remaining units in Settings. Check repeated credits manually.')}
function records(){
 return card('Semester history '+btn('open','Open selected term','primary'),table(['Term','GWA','Graded units','Planning status','Scholarship','Flags'],terms(d.rows).map(i=>{
 const r=semester(d.rows,i),t=totals(r)
 return [btn('open:'+i,termName(i)),sum(t),t.units,t.provisional?'Provisional':r.some(x=>x.grade==='5.00')?'Failure recorded':'Recorded',award(r),[...r.filter(x=>!(+x.grade<=3)).map(x=>esc(x.name)+' '+x.grade),...(t.units<minimum?['Low load']:[])].join(', ')||'—']
 })))+card('Actual cumulative GWA',sum(totals(actual(d.rows)))+' · * Provisional. Select any term above to add records. Standing here describes recorded grades only.')+warnings(d.rows)
}
function latin(){
 const g=totals(d.rows).gwa,next=honors.findLast(x=>x[2]<g)
 return card('Projected by GWA · '+fmt(g),'<h3>'+band(g)+'</h3>'+progress(g)+'<p>'+(next?fmt(g-next[2])+' improvement to the '+next[0]+' ceiling.':'')+' Overall status · Pending Eligibility Verification</p>')+
 card('Graduation checklist',review(d.rows)+'<p>Open each row to review the basis or record your answer. A failed check blocks this historical projection pending review.</p>')+warnings(d.rows)
}
function scholarships(){
 const r=semester(d.rows,d.term)
 return card('Prior semester assessed · '+termName(d.term),'<h3>GWA '+sum(totals(r))+' · '+totals(r).units+' units</h3>Use the preceding semester. Estimates include projected entries. Confirm special grades and summer terms with CMU.')+
 awards.map(([n,a,b],i)=>card(n,'<b>'+scholarship(r,i)+'</b><p>GWA '+fmt(a,2)+'–'+fmt(b,2)+' · '+minimum+' units minimum · no failures'+(i===2?' or 3.00':'')+'</p>')).join('')+source+' · Academic Excellence Scholars · '+link(8,'References')
}

function simulator(){
 const s=d.scenarios[index]
 const a=totals(actual(d.rows))
 return card('Scenario library',btn('new','＋ From records','primary')+(s?select('scenario',d.scenarios.map(s=>s.name),index,'Active scenario')+btn('rename','Rename')+btn('remove','Delete scenario','danger'):'')+'<p>Scenarios save independently. Switch terms to plan future courses. Best and worst cases replace all academic grades in the selected term.</p>'+
 table(['Record','Cumulative','Change','GWA band'],[{name:'Actual',rows:actual(d.rows)},...d.scenarios].map(s=>{
 const g=totals(s.rows).gwa
 return [esc(s.name),fmt(g),a.gwa==null||g==null?'—':fmt(g-a.gwa),band(g)]
 })))+(s?btn('best','Best case · 1.00')+btn('worst','Worst case · 5.00')+editor(s.rows)+impact(s.rows):'')
}
function plan(){
 const isTerm=[3,4].includes(d.target),a=totals(actual(isTerm?semester(d.rows,d.term):d.rows))
 const u=isTerm?d.termLeft??Math.max(0,minimum-a.units):d.remaining
 const {needed,best,possible}=goal(a,u,target())
 const low=choices[d.target][1]??1
 const floor=u?(low*(a.units+u)-a.points)/u:null
 const tooGood=isTerm&&totalsFrom(a,u,3)<low
 return card('What Grades Do I Need?',select('target',choices.map(x=>x[0]),d.target,'Target classification')+(d.target===5?'<label>Target '+input('custom',d.custom,'Custom target',true)+'</label>':'')+
 '<label>Remaining '+(isTerm?'semester':'degree')+' units '+input(isTerm?'termLeft':'remaining',u,'Remaining units',true)+'</label><p>'+(isTerm?termName(d.term)+' only. Scholarship forecasts use a single term.':'All terms combined.')+' Actual numeric grades only. Include ungraded work in the remaining units.</p>')+
 stats(['Actual GWA',sum(a),a.units+' graded units'],['Target ceiling',fmt(target()),a.earned+' passing units'],['Required average',fmt(needed),u+' future units'],['Best possible',fmt(best),'Future average of 1.00'])+
 card(!a.units&&!u?'No units entered':!possible?'Target impossible':tooGood?'Above this scholarship band':'Ceiling reachable',
 (u?'('+fmt(target())+' × '+(a.units+u)+' − '+points(a.points)+') ÷ '+u+' = '+fmt(needed):'No future units. Comparing existing grades only.')+
 '<p>'+(!possible?'Even with all 1.00 grades you cannot reach this ceiling. ':tooGood?'Even 3.00 in every remaining course gives a better GWA. ':'')+'Best GWA band · '+band(best,isTerm?awards:honors)+'</p>'+
 (possible&&u&&!tooGood?'Aim for '+fmt(Math.max(1,floor))+' to '+fmt(Math.min(3,needed))+' using passing grades. ':'')+
 (isTerm&&a.units+u<minimum?'Below minimum scholarship load. ':'')+'Continuous estimate. Course weights, available grades and non-GWA rules may limit the outcome.')+warnings(d.rows)
}
function impact(rows){
 const t=totals(rows),termOnly=[3,4].includes(d.target)
 return card('Grade impact','<p>Sorted by unit weight, independent of difficulty. ±0.25 is a mathematical sensitivity test. Last column shows the worst passing grade that keeps the '+fmt(target(),3)+' '+(termOnly?'term':'cumulative')+' ceiling with other grades fixed.</p>'+
 table(['Course','Units','GWA share','Better by .25','Worse by .25','Limit'],rows.filter(included).sort((a,b)=>b.units-a.units).map(r=>{
 const delta=t.units?r.units*.25/t.units:null
 return [esc(r.name)+' · '+termName(r.term),r.units,t.units?fmt(r.units*r.grade/t.units):'—',+r.grade>1&&delta!=null?fmt(-delta):'—',+r.grade<5&&delta!=null?'+'+fmt(delta):'—',fmt(limit(termOnly?semester(rows,r.term):rows,r,target()),2)]
 })))
}
function analytics(){
 const r=d.rows,a=actual(r),t=totals(a)
 const sorted=terms(a).map(i=>[i,totals(semester(a,i)).gwa]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1])
 const values=a.filter(included).map(r=>+r.grade).sort((a,b)=>a-b)
 const term=x=>x?termName(x[0]):'No grades'
 return stats(['Best semester',fmt(sorted[0]?.[1]),term(sorted[0])],['Lowest semester',fmt(sorted.at(-1)?.[1]),term(sorted.at(-1))],['Best grade',fmt(values[0],2),'Actual'],['Lowest grade',fmt(values.at(-1),2),'Actual'])+
 grid(card('Term GWA',trend(r)),card('Grade distribution',distribution(r)),card('Actual vs projected',[a,r].map((rows,i)=>bar(i?'Including projections':'Actual',5-(totals(rows).gwa??5),4,sum(totals(rows)),totals(rows).units+' units')).join('')+completion(t)),card('Honors progress',progress(totals(r).gwa)))+impact(r)
}
function policies(){
 const list=a=>a.map(([n,min,max])=>n+' · '+min+'–'+max).join('<br>')
 return card('Evidence reviewed 17 December 2026','<p>'+caveat+' No current consolidated undergraduate code was verified. Scholarship names here refer to historical University and College Scholars.</p>'+sources)+
 card('Handbook guide',
 detail('Grading scale · pp. 16–17, items 4–8',table(['Grade','Percent'],scale.map((g,i)=>[fmt(g,2),equivalents[i]]))+'3.00 passes. 4.00 requires removal. 5.00 fails and requires a repeat. D denotes dropped, W withdrawn. Pending is a planner label.')+
 detail('Graduation with honors · §X, pp. 23–24',list(honors)+'<p>'+manual.map(x=>x[1]).join('<br>')+'</p>No failures in any subject. No stricter individual limit verified.')+
 detail('Academic Excellence Scholars · item a.1–3',list(awards)+'<p>Preceding semester, at least '+minimum+' units and no failures. Grant-in-Aid also excludes 3.00. See the 2015 report for corroborating bands. Current benefits and INC restrictions unverified.</p>')+
 detail('GWA and rounding · planning assumptions','Sum grade × units across included entries and divide by included units. The handbook refers to a weighted average. Exact weighting, repeat replacement, load definitions and rounding procedures remain unconfirmed. All numeric academic attempts count here, including provisional 4 and failed 5. Four decimals are for display. Band comparisons use the raw quotient and flag gaps.')+
 detail('Incomplete grades · pp. 16–18, items 8–10, 15','Historical deadlines differ by reason. A missed final had a one-week window. Missing coursework or component grades had a year from finals, with unresolved INC converting to failure after a year. Contact your instructor immediately and follow your term notice. The planner never converts an INC automatically.')+
 detail('FAQ · What should I exclude?','Mark NSTP including CWTS separately for the honors estimate. This planner uses the same exclusions for all averages. Confirm PE, other non-academic courses, D/W and scholarship treatment. Classify each entry manually.')+
 detail('FAQ · I shifted, transferred or underloaded','Review §X with your college for accepted external credits, previous failures and exceptions. Verify irregular status, shifts, underloads, repeated credits and graduation timing individually. No extra automatic disqualifications are assumed.'))
}
function settings(){
 return card('Degree program','<label>Program '+input('program',d.program,'Degree program')+'</label><label>Prescribed years '+select('years',Array.from({length:10},(_,i)=>i+1),d.years-1,'Years')+'</label><label>Remaining units '+input('remaining',d.remaining,'Remaining units',true)+'</label><p>Update remaining units as you complete courses. The sample uses 96 remaining units.</p>')+
 card('Your data','<p>Saved in this browser on this device. Back up before clearing storage or changing sites. JSON includes scenarios and settings. CSV covers courses only. Use semester 3 for midyear.</p>'+btn('backup','Export JSON')+btn('restore','Restore JSON')+btn('csv','Export CSV')+btn('import','Import CSV')+btn('print','Print summary')+(locked?btn('raw','Export raw'):'')+'<input type="file" hidden id="file">')+
 card('Offline access',(install?btn('install','Install Compass'):'Use your browser’s Install app or Add to Home Screen menu when available.')+'<p id="cache">Checking offline cache…</p>')+
 card('Start over',btn('blank','Start empty')+btn('reset','Restore sample','danger'))
}
const views=[dashboard,editor,records,latin,scholarships,simulator,plan,analytics,policies,settings]
function render(){
 const p=page()
 document.title=pages[p]+' · Academic Compass'
 $('nav').innerHTML=pages.map((n,i)=>'<a href="'+href(i)+'" '+(i===p?'aria-current="page"':'')+'><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'+n+'</a>').join('')
 $('#program').textContent=d.program||'CMU  /  Student planner'
 $('h1').textContent=pages[p]
 $('#tools').innerHTML=(history.length?btn('undo','↶ Undo'):'')+([0,1,2,4,5,6].includes(p)?switcher():'')
 $('#page').innerHTML=views[p](d.rows)
 $('footer').textContent=caveat
 $('#notice').textContent=issue
 if(p===9)offline()
}
async function offline(){
 let ok=false
 try{ok=!!(await navigator.serviceWorker.getRegistration())?.active&&!!await caches.match(new URL('index.html',location.href))}catch{}
 if($('#cache'))$('#cache').textContent=ok?'Offline cache ready':'Offline cache unavailable or installing. Recheck when online.'
}
function save(){
 if(!locked)try{localStorage.setItem(key,JSON.stringify(validate(d)));issue=''}catch{issue='Unable to save. Export a backup before leaving.'}
 render()
}
function change(fn){
 const open=[...document.querySelectorAll('details')].map(x=>x.open)
 history.push([structuredClone(d),index])
 if(history.length>40)history.shift()
 fn();save()
 document.querySelectorAll('details').forEach((x,i)=>x.open=!!open[i])
}

// Keep the focused input alive while dependent results refresh.
document.oninput=e=>{
 const el=e.target
 if(el.type==='number'||!el.matches('input[data-field]')||!el.validity.valid||el.type==='number'&&(!el.value||el.dataset.field==='custom'&&(+el.value<1||+el.value>5)))return
 const pos=el.selectionStart,top=scrollY
 update(e)
 const next=document.querySelector('[data-field="'+el.dataset.field+'"]')
 next.value=el.value
 next.focus({preventScroll:true})
 if(pos!==null)next.setSelectionRange(pos,pos)
 scrollTo(0,top)
}
document.onchange=update
function update(e){
 const el=e.target
 if(!el.dataset.field)return
 const [f,i,k]=el.dataset.field.split(':'),v=el.value,n=+v
 if(el.type==='number'&&(!v||!el.validity.valid||f==='custom'&&(n<1||n>5))){alert('Enter a valid value with up to two decimals. GWA targets must be 1–5.');render();return}
 if(f==='scenario'){index=n;render();return}
 change(()=>{
 if(f==='row')group()[i][k]=k==='units'?n:k==='grade'?grades[n]:k==='kind'?kinds[n]:k==='projected'?!!n:v
 else if(f==='answer')d.answers[i]=statuses[n]
 else {
 if(f==='term')delete d.termLeft
 d[f]=f==='program'?v:f==='years'?n+1:n
 }
 })
}
function download(data,ext){
 const a=document.createElement('a')
 a.download='compass.'+ext
 a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function upload(json){
 const f=$('#file')
 f.accept=json?'.json':'.csv'
 f.onchange=async()=>{
 try{
 const text=await f.files[0].text()
 const next=json?validate(JSON.parse(text)):validate({...d,rows:parseCSV(text)})
 if(confirm(json?'Replace all records, settings and scenarios?':'Replace all recorded courses?')){
 locked=false;change(()=>{d=next;index=0})
 }
 }catch{alert('Invalid file. Check the Compass format. No data changed.')}
 f.value=''
 }
 f.click()
}
document.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 const [action,arg]=button.dataset.act.split(':'),i=+arg,rows=group()
 switch(action){
 case 'undo': [d,index]=history.pop();save();break
 case 'open':if(arg!=null)change(()=>d.term=i);location.hash=href(1);break
 case 'add':change(()=>rows.push(subject(d.term,semester(rows,d.term).length+1,page()===5)));break
 case 'copy':change(()=>rows.splice(i+1,0,{...rows[i],name:rows[i].name+' copy'}));break
 case 'delete':change(()=>rows.splice(i,1));break
 case 'up':case 'down':{
 const list=semester(rows,d.term),j=rows.indexOf(list[list.indexOf(rows[i])+(action==='up'?-1:1)])
 if(j>=0)change(()=>{[rows[i],rows[j]]=[rows[j],rows[i]]})
 break}
 case 'clear':if(confirm('Remove all courses in this semester?'))change(()=>{for(let i=rows.length-1;i>=0;i--)if(rows[i].term===d.term)rows.splice(i,1)});break
 case 'best':case 'worst':change(()=>semester(rows,d.term).filter(r=>r.kind==='Academic').forEach(r=>r.grade=action==='best'?'1.00':'5.00'));break
 case 'new':case 'rename':{
 const name=prompt('Scenario name',action==='new'?'Plan '+(d.scenarios.length+1):d.scenarios[index].name)
 if(name?.trim())change(()=>{
 if(action==='new')index=d.scenarios.push({name,rows:structuredClone(d.rows)})-1
 else d.scenarios[index].name=name
 })
 break}
 case 'remove':if(confirm('Remove this scenario?'))change(()=>{d.scenarios.splice(index,1);index=0});break
 case 'backup':download(JSON.stringify(d,null,2),'json');break
 case 'raw':download(localStorage.getItem(key),'json');break
 case 'csv':download(csv(d.rows),'csv');break
 case 'restore':case 'import':upload(action==='restore');break
 case 'blank':case 'reset':if(confirm('Replace all courses, scenarios and settings?')){locked=false;change(()=>{d=initial();index=0;if(action==='blank'){d.rows=[];d.remaining=0}})}break
 case 'print':$('#page').innerHTML=dashboard()+records()+table(['Term','Course','Units','Grade','Kind'],d.rows.map(r=>[termName(r.term),esc(r.code+' '+r.name),r.units,r.grade+(r.projected?' projected':''),r.kind]));$('h1').textContent='Academic summary';window.print();render();break
 case 'install':install.prompt();install=null;render()
 }
}
window.onhashchange=()=>{render();scrollTo(0,0);$('nav [aria-current]').scrollIntoView({block:'nearest',inline:'center'})}
window.onbeforeinstallprompt=e=>{e.preventDefault();install=e;if(page()===9)render()}
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(offline).catch(()=>{})


