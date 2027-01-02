export const families = [
 ['Álcool','anhanga','Anhangá','#537733','ciclohexanol etanol metanol propan-1-ol'],
 ['Alceno','boitata','Boitatá','#b44321','but-1-eno cicloexeno cis-but-2-eno eteno propeno'],
 ['Éter','iara','Iara','#137885','etoxietano metoxietano tetraidrofurano'],
 ['Aldeído','curupira','Curupira','#aa620d','benzaldeido etanal metanal propanal'],
 ['Amina','saci','Saci','#755194','n-metiletanamina piperidina propan-1-amina'],
 ['Cetona','cuca','Cuca','#466360','butan-2-ona ciclohexanona ciclopentanona propanona'],
 ['Amida','uirapuru','Uirapuru','#ad4761','2-pirrolidona propanamida'],
 ['Éster','caipora','Caipora','#95451c','etanoato-de-metila γ-butirolactona'],
 ['Ácido carboxílico','jaci','Jaci','#425690','acido-ciclopropanocarboxilico acido-etanoico']
].map(([name,id,guardian,color,cards])=>({name,id,guardian,color,cards:cards.split(' ')}))
export const actions=['','Oculta','Corte','Oferta','Pares']
export const familyOf=c=>families.find(f=>f.cards.includes(c))
export function shuffle(items,random=Math.random){
 const arr=items.slice()
 for(let i=arr.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[arr[i],arr[j]]=[arr[j],arr[i]]
 }
 return arr
}
export function round(random=Math.random){
 const deck=shuffle(families.flatMap(f=>f.cards),random)
 const reserved=deck.pop()
 const hands=[deck.splice(0,6),deck.splice(0,6)]
 return {number:1,owners:{},deck,reserved,hands,used:[[],[]],table:[[],[]],secret:[[],[]],discard:[],
  turn:0,active:0,phase:'draw',groups:[],action:0,selected:[],log:[]}
}
export const actor=s=>s.phase==='offer'?1-s.active:s.active
export const counts=(s,f)=>s.table.map(row=>row.filter(c=>f.cards.includes(c)).length)
export function leader(s,f){
 const [a,b]=counts(s,f)
 return a===b?(s.owners[f.id]??-1):a>b?0:1
}
export function score(s,j){
 const won=families.filter(f=>leader(s,f)===j)
 return {classes:won.length,points:won.reduce((sum,f)=>sum+f.cards.length,0)}
}
// Só o fechamento da rodada consolida o controle das classes.
export function outcome(s){
 if(s.phase!=='end')return null
 const a=score(s,0),b=score(s,1)
 if(Math.max(a.classes,b.classes)>=5)return {winner:a.classes>b.classes?0:1,reason:'Maioria de classes'}
 if(s.number<3)return null
 if(a.points!==b.points)return {winner:a.points>b.points?0:1,reason:'Desempate por pontos'}
 if(a.classes!==b.classes)return {winner:a.classes>b.classes?0:1,reason:'Desempate por classes'}
 return {winner:-1,reason:'Empate em pontos e classes'}
}
export function nextRound(s,random=Math.random){
 if(s.phase!=='end'||outcome(s))return null
 const fresh=round(random)
 fresh.number=s.number+1
 fresh.active=(fresh.number-1)%2
 fresh.owners=Object.fromEntries(families.map(f=>[f.id,leader(s,f)]))
 return fresh
}
function advance(s){
 s.active=1-s.active
 s.action=0
 s.groups=[]
 s.selected=[]
 s.phase=++s.turn===8?'end':'draw'
 if(s.phase==='end') for(const j of [0,1])s.table[j].push(...s.secret[j].splice(0))
}
export function play(s,cmd,i){
 const j=s.active,h=s.hands[j],sel=s.selected
 if(cmd==='draw'&&s.phase==='draw'){
  h.push(s.deck.pop())
  s.phase='select'
 }else if(cmd==='action'&&s.phase==='select'&&[0,1,2,3,4].includes(i)&&!s.used[j].includes(i)){
  s.action=i
  s.selected=[]
 }else if(cmd==='pick'&&s.phase==='select'&&s.action&&Number.isInteger(i)&&h[i]){
  if(sel.includes(i))sel.splice(sel.indexOf(i),1)
  else if(sel.length<s.action)sel.push(i)
  else return false
 }else if(cmd==='confirm'&&s.phase==='select'&&s.action&&sel.length===s.action){
  const n=s.action,cards=sel.map(k=>h[k])
  s.hands[j]=h.filter((_,k)=>!sel.includes(k))
  s.used[j].push(n)
  s.log.push({j,n,taken:[],kept:[]})
  s.selected=[]
  if(n===1)s.secret[j].push(...cards)
  if(n===2)s.discard.push(...cards)
  if(n<=2)advance(s)
  else{
   s.groups=n===3?cards.map(c=>[c]):[cards.slice(0,2),cards.slice(2)]
   s.phase='offer'
  }
 }else if(cmd==='take'&&s.phase==='offer'&&Number.isInteger(i)&&s.groups[i]){
  const entry=s.log.at(-1)
  entry.taken=s.groups[i].slice()
  entry.kept=s.groups.filter((_,k)=>k!==i).flat()
  s.table[1-j].push(...entry.taken)
  s.table[j].push(...entry.kept)
  advance(s)
 }else return false
 return true
}
// O computador recebe apenas quantidades, ações e ofertas públicas.
export function personalCards(s,j,n){
 if((j!==0&&j!==1)||!s.used[j].includes(n))return []
 if(n===1)return s.phase==='end'?[s.table[j].at(-1)]:s.secret[j].slice()
 if(n!==2)return []
 // Cada Corte grava duas cartas consecutivas na ordem do histórico.
 const i=s.log.filter(e=>e.n===2).findIndex(e=>e.j===j)
 return i<0?[]:s.discard.slice(i*2,i*2+2)
}
export function publicView(s){
 const {hands,secret,discard,reserved,deck,...v}=s
 return {...v,hands:hands.map(h=>h.length),deck:deck.length}
}
export function bot(v,random=Math.random){
 if(v.phase==='draw')return ['draw']
 if(v.phase==='offer'){
  const values=v.groups.map(group=>group.reduce((sum,c)=>{
   const f=familyOf(c),[a,b]=counts(v,f)
   return sum+f.cards.length/(1+Math.abs(a-b))
  },0))
  return ['take',values.indexOf(Math.max(...values))]
 }
 if(!v.action)return ['action',shuffle([1,2,3,4].filter(n=>!v.used[v.active].includes(n)),random)[0]]
 if(v.selected.length===v.action)return ['confirm']
 return ['pick',shuffle(Array.from({length:v.hands[v.active]},(_,k)=>k).filter(i=>!v.selected.includes(i)),random)[0]]
}
