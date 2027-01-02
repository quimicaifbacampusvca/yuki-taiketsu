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
  for(const n of [3,4,1,2,2,1,4,3]){
   if(await p.locator(sel('ready')).count())await click('ready')
   assert.equal(await p.locator('.reserved img').count(),1)
   assert((await p.locator('.reserved img').getAttribute('src')).endsWith('verso-auxiliar.webp'))
   await click('draw')
   assert(await p.locator('.hand img').evaluateAll(els=>els.length>0&&els.every(e=>e.src.endsWith('verso-auxiliar.webp'))))
   assert(await p.locator('.slot').first().isDisabled())
   await click('action',n)
   for(let i=0;i<n;i++)await click('pick',i)
   if(n===3)await proof('mesa')
   await click('confirm')
   if(n>=3){
    await click('ready')
    if(n===4)await proof('pares')
    await click('take',0)
   }
  }
  assert.equal(await p.locator('.piles span').first().innerText(),'Monte · 8')
  assert.equal(await p.locator('.reserved').innerText(),'1 reservada')
  await proof('resultado')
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
