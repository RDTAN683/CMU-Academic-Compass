const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
const file=req.url==='/'?'index.html':req.url.slice(1)
if(!/^[\w.-]+$/.test(file)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
res.setHeader('Content-Type',({mjs:'text/javascript',css:'text/css',js:'text/javascript',html:'text/html',png:'image/png',webmanifest:'application/manifest+json'})[file.split('.').pop()])
res.end(fs.readFileSync(file))
}).listen(0,'127.0.0.1')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await browser.newPage({viewport:{width:1440,height:960}})
for(const n of [192,512]){
 const b=await p.evaluate(n=>{
 const c=document.createElement('canvas');c.width=c.height=n
 const x=c.getContext('2d');x.scale(n/100,n/100);x.fillStyle='#426b59';x.fillRect(0,0,100,100)
 x.translate(50,50);x.strokeStyle='white';x.lineWidth=3;x.beginPath();x.arc(0,0,33,0,Math.PI*2);x.stroke()
 x.rotate(.58)
 for(const col of ['white','#b5d6c0']){x.fillStyle=col;x.fill(new Path2D('M0 -42 L11 0 L0 -4 L-11 0Z'));x.rotate(Math.PI)}
 return c.toDataURL().split(',')[1]
 },n);fs.writeFileSync(n+'.png',Buffer.from(b,'base64'))
}
const errors=[]
p.on('pageerror',e=>{errors.push(e);console.log(e)})
p.setDefaultTimeout(3500)
await p.goto('http://127.0.0.1:'+server.address().port)
const go=async i=>{await p.locator('nav a').nth(i).click();await p.waitForFunction(i=>document.querySelector('h1').textContent===document.querySelectorAll('nav a')[i].textContent,i)}
const act=a=>p.locator('[data-act="'+a+'"]').first().click()
const body=()=>p.locator('main').innerText()
await p.waitForSelector('.stats')
await p.screenshot({path:'dashboard.png',fullPage:true})
assert.match(await body(),/1.7500/)
await go(1)
await p.getByLabel('Subject name').first().pressSequentially('abc')
assert.equal(await p.getByLabel('Subject name').first().inputValue(),'abcSubject 1')
await p.getByLabel('Grade',{exact:true}).first().selectOption({label:'INC'})
assert.match(await body(),/At Risk/)
await p.reload()
assert.match(await body(),/At Risk/)
await act('add');await act('copy:0');await act('down:0');await act('delete:0');await act('undo')
p.on('dialog',d=>d.accept(d.type()==='prompt'?'Test':undefined))
await go(5);await act('new');await act('worst');assert.match(await body(),/5.0000/)
await go(1);assert.match(await body(),/At Risk/)
await go(9)
for(const [ex,im] of [['csv','import'],['backup','restore']]){
 const download=p.waitForEvent('download')
 await act(ex)
 const file=await (await download).path()
 await act(im);await p.locator('#file').setInputFiles(file)
}
await act('reset')
await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
await p.context().setOffline(true);await p.reload();await p.waitForSelector('#cache')
assert.match(await body(),/Offline cache ready/)
for(const width of [1440,390,320]){
 await p.setViewportSize({width,height:850})
 for(let i=0;i<10;i++){
 await go(i)
 if(width===390&&i===1)await p.screenshot({path:'mobile.png'})
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Overflow '+i+' '+width)
 }
}
assert.equal(errors.length,0);console.log('OK')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())

