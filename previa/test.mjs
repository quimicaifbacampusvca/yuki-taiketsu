import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {personalCards,nextRound,outcome,round,actor,play,bot,publicView,score,families,shuffle,leader} from './engine.mjs'
import {viewerSeats,portraitSeat} from './valentia.js'
for(const seat of viewerSeats(2))assert.equal(portraitSeat(seat.slot,seat.slot).position,'bottom')
for(const f of families){
 const dir=f.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll(' ','-')
 for(const k of ['central-'+f.id,'marcador-'+f.id,'verso-'+f.id,...f.cards])
  assert(existsSync(new URL('../assets/cartas/'+dir+'/'+k+'.webp',import.meta.url)),k)
}
let seed=723
const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
for(let trial=0;trial<500;trial++){
 const s=round(rng)
 const reserved=s.reserved
 assert(families.some(f=>f.cards.includes(reserved)))
 assert.deepEqual(s.hands.map(h=>h.length),[6,6])
 assert.equal(s.deck.length,16)
 assert.equal(new Set([reserved,...s.hands.flat(),...s.deck]).size,29)
 assert(!play(s,'pick',0))
 assert(!play(s,'take',0))
 assert(!play(s,'confirm'))
 let limit=80
 while(s.phase!=='end'&&--limit){
  const v=publicView(s),json=JSON.stringify(v)
  assert.equal(s.reserved,reserved)
  assert(!("reserved" in v))
  for(const c of [reserved,...s.deck,...s.hands.flat(),...s.secret.flat(),...s.discard])assert(!json.includes('"'+c+'"'))
  if(s.phase==='select'){
   assert(!play(s,'draw'))
   assert(!play(s,'pick',-1))
   for(const n of s.used[s.active])assert(!play(s,'action',n))
   if(!s.action)assert(!play(s,'pick',0))
  }
  if(s.phase==='offer'){
   assert(!play(s,'draw'))
   assert(!play(s,'action',2))
   assert(!play(s,'take',9))
   assert.equal(actor(s),1-s.active)
   assert.equal(s.groups.length,s.action===3?3:2)
  }
  const takePrivate=s.phase==="select"&&s.action>0&&s.action<3&&s.selected.length===s.action
  const who=s.active,n=s.action,chosen=s.selected.map(i=>s.hands[who][i])
  assert(play(s,...bot(v,rng)))
  if(takePrivate){assert.deepEqual(personalCards(s,who,n),chosen);assert(!personalCards(s,1-who,n).some(c=>chosen.includes(c)))}
 }
 assert(limit)
 assert.equal(s.log.length,8)
 assert.equal(s.table.flat().length,16)
 assert.equal(s.discard.length,4)
 assert.equal(s.hands.flat().length,0)
 assert.equal(s.deck.length,8)
 assert.equal(s.reserved,reserved)
 assert(!JSON.stringify(publicView(s)).includes(JSON.stringify(reserved)))
 assert.equal(new Set([...s.table.flat(),reserved,...s.deck,...s.discard]).size,29)
 for(const j of [0,1])assert.deepEqual([...s.used[j]].sort(),[1,2,3,4])
 assert.equal(score(s,0).points+score(s,1).points,29-families.filter(f=>leader(s,f)===-1).reduce((sum,f)=>sum+f.cards.length,0))
}
console.log('500 rodadas completas · sigilo, ações, alocação e contagem verificados')
function fixture(a,b,number=3){
 const s=round(rng)
 s.number=number
 s.phase='end'
 s.table=[a,b].map(indices=>indices.map(i=>families[i].cards[0]))
 return s
}
const majority=fixture([2,4,6,7,8],[0,1,3,5],1)
assert(score(majority,0).points<score(majority,1).points)
assert.equal(outcome(majority).winner,0)
assert.equal(nextRound(majority),null)
const early=fixture([1],[6,7],1)
assert.equal(outcome(early),null)
const second=nextRound(early,rng)
assert.deepEqual(score(second,0),{classes:1,points:5})
second.table[1].push('eteno')
assert.equal(leader(second,families[1]),1)
second.table[0].push('propeno')
assert.equal(leader(second,families[1]),0)
assert.equal(nextRound(second),null)
second.phase='end'
assert.equal(outcome(second),null)
const third=nextRound(second,rng)
assert.equal(score(third,0).points,5)
assert.equal(outcome(fixture([1],[6,7])).winner,0)
assert.equal(outcome(fixture([0],[6,7])).winner,1)
assert.equal(outcome(fixture([0],[3])).winner,-1)
let ends=[0,0,0]
for(let trial=0;trial<500;trial++){
 let s=round(rng)
 for(let n=1;n<=3;n++){
  assert.equal(s.number,n)
  assert.equal(s.active,(n-1)%2)
  assert.deepEqual(s.used,[[],[]])
  assert.equal(s.deck.length,16)
  assert.equal(s.table.flat().length,0)
  while(s.phase!=='end'){
   assert.equal(outcome(s),null)
   assert(play(s,...bot(publicView(s),rng)))
  }
  assert.equal(s.turn,8)
  const next=nextRound(s,rng)
  if(outcome(s)){
   assert.equal(next,null)
   if(n<3)assert(score(s,outcome(s).winner).classes>=5)
   ends[n-1]++
   break
  }
  assert(n<3)
  for(const f of families)assert.equal(leader(s,f),leader(next,f))
  for(const j of [0,1])assert.deepEqual(score(s,j),score(next,j))
  s=next
 }
}
assert(ends.every(Boolean))
console.log('500 partidas completas · finais por rodada',ends)
