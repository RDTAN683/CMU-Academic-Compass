import {test} from 'node:test'
import assert from 'node:assert/strict'
import {totals,actual,fmt} from './math.mjs'
import {band,checks,scholarship} from './eligibility.mjs'
import {goal,limit} from './simulation.mjs'
import {initial,validate,csv,parseCSV,subject} from './storage.mjs'
import {honors} from './policy.mjs'
const {rows,answers}=initial()
const one=(grade,units=3)=>({...subject(0,1),grade,units})
test('sample',()=>{
 assert.deepEqual(totals(rows),{units:24,earned:24,points:42,gwa:1.75,provisional:false})
 assert.equal(scholarship(rows,1),'Potentially eligible')
 assert.equal(band(1.75),'Cum Laude')
})
test('multi-year weighting and display precision',()=>{
 const r=[one('1.00',1),{...one('3.00',5),term:13}]
 assert.equal(totals(r).gwa,16/6)
 assert.equal(fmt(totals(r).gwa),'2.6667')
 assert.equal(totals(rows.map(()=>one('1.00'))).gwa,1)
 assert.equal(totals([one('1.00',.5),one('2.00',1.5)]).gwa,1.75)
})
test('special statuses and projections',()=>{
 for(const status of ['D','INC','W','Pending']){
 const t=totals([one(status)])
 assert.equal(t.gwa,null);assert.ok(t.provisional)
 }
 assert.equal(totals([]).gwa,null)
 assert.equal(totals([{...rows[0],kind:'Non-academic'}]).units,0)
 assert.equal(totals(actual([{...rows[0],projected:true}])).gwa,null)
 assert.equal(checks([one('INC')],answers,4)[1][1],'At Risk')
 assert.equal(totals([one('4.00')]).earned,0)
})
test('exact thresholds and unverified rounding',()=>{
 for(const [name,a,b] of honors){assert.equal(band(a),name);assert.equal(band(b),name)}
 assert.equal(band(1.45001),'Verify rounding')
 assert.equal(band(1.75001),'No Latin Honors')
 assert.equal(band(null),'Pending Eligibility Verification')
})
test('load, failure and Grant-in-Aid restrictions',()=>{
 assert.match(scholarship(rows.slice(0,5),1),/Below/)
 assert.match(scholarship([...rows,one('5.00',0)],1),/Failing/)
 assert.match(scholarship([...rows,one('3.00')],2),/3.00/)
 assert.equal(checks([one('5.00')],answers,4)[2][1],'Failed')
 assert.equal(totals([one('3.00'),one('5.00')]).earned,3)
})
test('target feasibility and replacement',()=>{
 assert.equal(goal(totals(rows),1,1.2).possible,false)
 assert.equal(goal(totals(rows),24,1.5).needed,1.25)
 assert.equal(goal(totals(rows),0,1.75).possible,true)
 assert.equal(limit(rows,rows[0],1.75),1.75)
})
test('storage round trips and rejects corruption',()=>{
 const d=initial()
 d.rows[0].name='=Review, "name"\ncontinued'
 d.rows[0].term=14
 assert.deepEqual(parseCSV(csv(d.rows)),d.rows)
 assert.deepEqual(validate(JSON.parse(JSON.stringify(d))),d)
 assert.throws(()=>validate({}))
 assert.throws(()=>parseCSV('year,code'))
 assert.throws(()=>parseCSV(csv([one('1.751')])))
 d.rows[0].units=-1
 assert.throws(()=>validate(d))
})
