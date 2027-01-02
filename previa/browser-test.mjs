import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('proof',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 for(const [width,height] of [[1360,820],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())})
  p.setDefaultTimeout(9000)
  const sel=(c,i)=>'[data-c="'+c+'"]'+(i==null?'':'[data-i="'+i+'"]')
  const click=async(c,i)=>p.locator(sel(c,i)).first().click()
  async function proof(name){
   await p.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())))
   await p.screenshot({path:'proof/'+width+'-'+name+'.png',fullPage:true})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
  }
  await p.goto('http://127.0.0.1:9000/previa/')
  await p.waitForSelector(sel('start'))
  await proof('inicio')
  await click('mode',0)
  await click('start')
  const handCounts=()=>p.locator('.seat .hand').evaluateAll(els=>els.map(e=>e.querySelectorAll('img').length))
  assert.deepEqual(await handCounts(),[6,6])
  assert.equal(await p.locator('.face .neutral').count(),9)
  const verifyMedals=async()=>assert(await p.locator('.zone').evaluateAll(zones=>zones.length===9&&zones.every(z=>{
   const [upper,lower]=Array.from(z.querySelectorAll('.num'),n=>Number(n.textContent))
   const medal=z.querySelector('.seal'),face=z.querySelector('.face').getBoundingClientRect()
   const r=medal.getBoundingClientRect()
   const delta=r.y+r.height/2-face.y-face.height/2
   return Math.abs(r.x+r.width/2-face.x-face.width/2)<1&&(upper===lower?Math.abs(delta)<1:upper>lower?delta<0:delta>0)
  })))
  await proof('distribuicao')
  await verifyMedals()
  let step=0
  for(const n of [3,4,1,2,2,1,4,3]){
   if(await p.locator(sel('ready')).count())await click('ready')
   assert.equal(await p.locator('.reserved img').count(),1)
   assert((await p.locator('.reserved img').getAttribute('src')).endsWith('verso-auxiliar.webp'))
   const before=await handCounts()
   await click('draw')
   assert.deepEqual(await handCounts(),[before[0],before[1]+1])
   assert.equal(await p.locator('.far button').count(),0)
   assert.equal(await p.locator('.seat .action').count(),8)
   assert.equal(await p.locator('.near .slot').count(),before[1]+1)
   assert(await p.locator('.hand img').evaluateAll(els=>els.length>0&&els.every(e=>e.src.endsWith('verso-auxiliar.webp'))))
   assert(await p.locator('.near .slot').first().isDisabled())
   await click('action',n)
   for(let i=0;i<n;i++)await click('pick',i)
   if(!step++)await proof('mesa')
   assert.equal(await p.locator('.near .slot[aria-pressed=true]').count(),n)
   assert.equal(await p.locator('.far .slot[aria-pressed=true]').count(),0)
   await click('confirm')
   if(n>=3){
    await click('ready')
    if(n===4)await proof('pares')
    await click('take',0)
   }
  }
  assert.equal(await p.locator('.piles span').first().innerText(),'Monte · 8')
  assert.equal(await p.locator('.reserved').innerText(),'1 reservada')
  assert.deepEqual(await handCounts(),[0,0])
  assert.equal(await p.locator('.allocation img').count(),16)
  await proof('resultado')
  await verifyMedals()
  await click('home')
  await click('mode',1)
  await click('start')
  for(const n of [4,2,3,1]){
   await click('draw')
   await click('action',n)
   for(let i=0;i<n;i++)await click('pick',i)
   await click('confirm')
   await p.waitForSelector('[data-c="take"],[data-c="again"],[data-c="draw"]')
   if(await p.locator(sel('take')).count())await click('take',0)
  }
  await p.waitForSelector(sel('again'))
  assert.deepEqual(errors,[])
  console.log(width,'OK local + computador')
  await p.close()
 }
}finally{await browser.close()}
