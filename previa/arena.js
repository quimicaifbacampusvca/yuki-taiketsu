import {fillNames,viewerSeats,portraitSeat,escapeHtml} from './valentia.js'
import {families,actions,round,nextRound,outcome,personalCards,publicView,actor,play,bot,score,leader,counts,familyOf} from './engine.mjs'

const root=document.querySelector('#mesa'), dialog=document.querySelector('#detail')
const base='../assets/'
const markers=await (await fetch(base+'marcadores-acao/manifest.json')).json()
const src=path=>'../'+path
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll(' ','-')
const files={}
for(const f of families){
 for(const k of ['central-'+f.id,'marcador-'+f.id,'verso-'+f.id,...f.cards])
  files[k]='assets/cartas/'+slug(f.name)+'/'+k+'.webp'
}
files.back='assets/cartas/verso-auxiliar.webp'
const picture=(path,alt='',cl='')=>`<img class="${cl}" alt="${escapeHtml(alt)}" src="${src(path)}" draggable="false">`
const art=(key,alt,cl)=>picture(files[key],alt,cl)
const label=k=>({'acido-etanoico':'Ácido etanoico','acido-ciclopropanocarboxilico':'Ácido ciclopropanocarboxílico','benzaldeido':'Benzaldeído','etanoato-de-metila':'Etanoato de metila','n-metiletanamina':'N-metiletanamina'}[k]||k)
const btn=(cmd,content,i='',cl='',attr='')=>`<button type="button" data-c="${cmd}" data-i="${i}" class="${cl}" ${attr}>${content}</button>`
const rules=['Primeiro escolha uma ação. Depois selecione os versos sem olhar.',
 'Reserve uma carta em segredo. Ela só entra na disputa no fim da rodada.',
 'Retire duas cartas sem revelá-las. Elas não pontuam.',
 'Escolha três cartas às cegas. O rival vê a oferta e escolhe uma. Você recebe as outras duas.',
 'Monte dois pares às cegas, em ordem. O rival vê os pares e escolhe um. Você fica com o outro.']
const seats=viewerSeats(2)
let state,names=['Jogador A','Jogador B'],solo=true,timer,viewer=0,veil=false
const who=j=>escapeHtml(names[j])
const badge=j=>`<span class="badge p${j}">${'AB'[j]}</span>`
const marker=(j,n,used)=>picture(markers['AB'[j]][n][used?'verso':'frente'],actions[n])
function home(){
 finishIntro()
 clearTimeout(timer);state=null;veil=false
 document.body.dataset.scene='cover'
 root.innerHTML=`<section class="cover">
 <picture class="landscape"><source media="(orientation:portrait)" srcset="mata-vertical.webp"><img src="mata.webp" alt="Anhangá, Boitatá, Iara, Curupira, Saci, Cuca, Uirapuru, Caipora e Jaci reunidos na mata à beira do rio." fetchpriority="high"></picture>
 <h1 class="wordmark">${art('back','Yūki Taiketsu')}</h1>
 ${btn('prepare','Jogar','','enter')}
 </section>`
 window.scrollTo(0,0)
}
function prepare(){
 document.body.dataset.scene='setup'
 root.innerHTML=`<section class="vp-panel vp-form prepare">
 <span class="kicker">Mesa local · Até 3 rodadas</span><h2>Preparar partida</h2>
 <div class="modes">${btn('mode','Contra o computador',1)}${btn('mode','Duas pessoas',0)}</div>
 <input id="mt-count" type="hidden" value="2"><div id="mt-names" class="vp-names"></div>
 <p>Termine uma rodada com pelo menos 5 das 9 classes para vencer.</p>
 ${btn('start','Iniciar partida','','vp-primary primary')}
 <div class="seals">${families.map((f,i)=>btn('atlas',art('marcador-'+f.id,f.guardian),i)).join('')}</div>
 <small>Toque nos medalhões para conhecer os guardiões.</small>
 </section>`
 fillNames(root,[names[0],names[1]==='Computador'?'Jogador B':names[1]])
 setMode(solo)
}
function setMode(mode){
 solo=mode
 for(const button of root.querySelectorAll('[data-c=mode]'))button.setAttribute('aria-pressed',String(Boolean(+button.dataset.i)===solo))
 const rival=root.querySelectorAll('#mt-names input')[1]
 if(solo){rival.dataset.old=rival.value;rival.value='Computador'}
 else if(rival.disabled)rival.value=rival.dataset.old||'Jogador B'
 rival.disabled=solo
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const one=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)]
const rect=e=>e?.getBoundingClientRect()
const center=r=>[r.left+r.width/2,r.top+r.height/2]
let intro=null
function animate(el,frames,duration,delay=0){
 if(!el||reduced.matches)return
 return el.animate(frames,{duration,delay,fill:el.classList.contains('shuffle')?'both':'backwards',easing:'cubic-bezier(.22,.7,.27,1)'})
}
function arrive(el,from,delay=0,duration=410,angle=-9){
 if(!el||!from)return
 const r=rect(el),[x,y]=center(from),[u,v]=center(r)
 if(!r.width||u<0||u>innerWidth)return
 if(el.closest('.allocation')){
  const copy=el.cloneNode()
  copy.setAttribute('aria-hidden','true')
  copy.style.cssText='position:fixed;pointer-events:none;z-index:50;border-radius:4px;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
  document.body.append(copy)
  animate(el,[{opacity:0},{opacity:0}],duration,delay)
  arrive(copy,from,delay,duration,angle)?.finished.finally(()=>copy.remove())
  return
 }
 return animate(el,[
  {translate:(x-u)+'px '+(y-v)+'px',scale:String(from.width/r.width),rotate:angle+'deg',opacity:0},
  {opacity:1,offset:.12},
  {translate:'0px 0px',scale:'1',rotate:'0deg',opacity:1}
 ],duration,delay)
}
function finishIntro(){
 if(!intro)return
 const {layer,animations}=intro
 intro=null
 animations.forEach(a=>a?.cancel())
 layer.remove()
 root.inert=false
 if(solo&&actor(state)===1)render()
}
function opening(){
 if(reduced.matches)return
 const layer=document.createElement('div')
 layer.className='opening'
 layer.innerHTML='<div class="shuffle" aria-hidden="true">'+art('back','').repeat(10)+'</div>'+btn('skip','Pular abertura')
 document.body.append(layer)
 root.inert=true
 const animations=[]
 intro={layer,animations}
 const stack=layer.firstElementChild,origin=rect(stack)
 all('.zone').forEach((zone,i)=>{
  animations.push(animate(zone,[{opacity:0,translate:'0 -55px',rotate:'-9deg',scale:'.65'},{opacity:1,translate:'0 0',rotate:'0deg',scale:'1'}],410,i*48))
  animations.push(animate(zone.querySelector('.seal'),[{opacity:0,scale:'1.9',rotate:'-35deg'},{opacity:1,scale:'.92',offset:.8},{scale:'1',rotate:'0deg'}],310,690+35*i))
 })
 const dest=rect(one('.stock img')),[x,y]=center(dest),[u,v]=center(origin)
 animations.push(animate(stack,[{opacity:0,scale:'.4'},{opacity:1,scale:'1',offset:.13},{opacity:1,scale:'1',translate:'0 0',offset:.8},{opacity:0,translate:(x-u)+'px '+(y-v)+'px',scale:String(dest.width/origin.width)}],1830,1120))
 ;[...stack.children].forEach((e,i)=>{
  const s=i%2?1:-1
  animations.push(animate(e,[{translate:'0 0'},{translate:s*103+'% -8%',rotate:s*14+'deg'},{translate:'0 0',rotate:'0deg'},{translate:-s*85+'% 5%',rotate:-s*11+'deg'},{translate:'0 0',rotate:'0deg'}],870,1290+i*19))
 })
 animations.push(animate(one('.stock'),[{opacity:0},{opacity:1}],180,2730))
 animations.push(arrive(one('.reserved img'),origin,2250,430))
 animations.push(animate(one('.piles span:not(.reserved)'),[{opacity:0},{opacity:1}],150,2920))
 for(const side of ['near','far'])all('.'+side+' .slot').forEach((el,i)=>{
  animations.push(arrive(el,origin,2430+132*i+(side==='near'?66:0),360,side==='near'?13:-13))
 })
 animations.push(animate(one('.mt-dock'),[{opacity:0},{opacity:1}],180,3470))
 Promise.allSettled(animations.map(a=>a?.finished)).then(()=>{if(intro?.layer===layer)finishIntro()})
}
window.addEventListener('resize',finishIntro)
reduced.addEventListener('change',finishIntro)
document.addEventListener('keydown',e=>{if(e.key==='Escape')finishIntro()})
function snapshot(){
 if(reduced.matches)return
 return {
  action:state.action,stock:rect(one('.stock img')),
  cards:new Map(all('.allocation img,.choices img').map(el=>[el.src,rect(el)])),
  seals:all('.seal').map(el=>[el.className,rect(el)]),
  hands:all('.seat').map(el=>el.querySelectorAll('.slot').length)
 }
}
function motion(old,cmd,i){
 if(!old||reduced.matches)return
 all('.seat').forEach((seat,j)=>{
  const slots=seat.querySelectorAll('.slot')
  if(slots.length>old.hands[j])arrive(slots[slots.length-1],old.stock,0,440)
 })
 if(cmd==='pick')animate(all('.near .slot')[i],[{scale:'.94'},{scale:'1.05'},{scale:'1'}],200)
 if(cmd==='confirm')animate(all('.near .action img')[old.action-1],[{transform:'rotateY(85deg)'},{transform:'rotateY(0deg)'}],300)
 all('.choices img').forEach((el,k)=>animate(el,[{transform:'perspective(480px) rotateY(88deg) translateY(-50px)',opacity:0},{transform:'perspective(480px) rotateY(0)',opacity:1}],390,k*75))
 all('.allocation img').forEach(el=>{
  const source=old.cards.get(el.src)
  if(!source||source.height>42)arrive(el,source||rect(one('.seat.'+(el.closest('.allocation').classList.contains('p0')?'p0':'p1')+' .action img')),0,420)
 })
 all('.seal').forEach((el,k)=>{
  const [cl,from]=old.seals[k]
  if(el.className!==cl){
   const dy=center(from)[1]-center(rect(el))[1]
   animate(el,[{translate:'0 '+dy+'px'},{scale:'1.18',offset:.55},{translate:'0 0',scale:'1'}],410,280)
  }
 })
}

function start(fresh=round()){
 delete document.body.dataset.scene
 clearTimeout(timer)
 viewTable=false;choice=-1;state=fresh;viewer=solo?0:state.active;veil=false
 render()
 opening()
}
function show(html){
 dialog.innerHTML=btn('close','×','','close','aria-label="Fechar"')+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function guide(){
 show(`<h2>Como jogar</h2><p>Embaralhe as 29 cartas. A mesa separa uma carta fechada antes de distribuir seis para cada lado. Essa reserva não pode ser comprada, revelada nem pontuada. Sua mão está embaixo, a do rival em cima. As duas permanecem fechadas. Toque em uma classe no centro para ampliar seus compostos. No celular, deslize a fileira para ver as demais classes. Escolha uma ação e selecione as cartas. Até confirmar, você pode mudar de ideia.</p>${[1,2,3,4].map(n=>`<div class="explain">${marker(0,n,false)}<div><b>${n} · ${actions[n]}</b><br>${rules[n]}</div></div>`).join('')}
 <p>Cada ação vale uma vez por jogador. O verso cinza indica que já foi usada. Depois de confirmar Oculta ou Corte, consulte suas cartas em segredo. Nos seus próximos turnos, toque no marcador usado para revê-las. Feche a consulta antes de passar o dispositivo. Em Oferta e Pares, ambos conferem os compostos. Use Ver mesa para consultar as classes e Voltar à escolha para retomar. Toque em uma opção para ver quem recebe cada carta e troque de opção à vontade antes de confirmar. Só a confirmação coloca os compostos nas classes correspondentes.</p>
 <p>Os medalhões começam no centro de cada carta. Se um jogador lidera, o medalhão vai para o lado dele. Em empate, vale o dono da rodada anterior. Uma classe sem dono fica no centro. Após os oito turnos, só as cartas da ação Oculta são reveladas. A maioria conquista os pontos impressos na classe. Os medalhões passam para a rodada seguinte com seus valores, sem somar o mesmo medalhão duas vezes.</p>
 <p>A rodada tem oito compras, uma por turno. Sobram oito cartas no monte, além da reserva da mesa. O primeiro a controlar 5 das 9 classes no fim de uma rodada vence. Quem começa alterna a cada rodada. Sem maioria após a terceira, vence a maior soma de pontos dos medalhões atuais. Se os pontos empatarem, vence quem tiver mais classes. Se ambas as contagens forem iguais, a partida termina empatada.</p>`)
}
function atlas(i){
 const f=families[i]
 const rows=state?publicView(state).table:[f.cards]
 show(`<h2>${f.name} · ${f.guardian}</h2><div class="atlas">${art('central-'+f.id,f.name)}<div>
 ${rows.map((row,j)=>`<h3>${state?badge(j)+who(j):'Compostos'}</h3><div class="mini">${row.filter(k=>f.cards.includes(k)).map(k=>btn('zoom',art(k,label(k))+label(k),k)).join('')||'Nenhum revelado'}</div>`).join('')}</div></div>
 <div class="row">${btn('atlas','‹ Anterior',(i+8)%9)}${btn('atlas','Próxima ›',(i+1)%9)}</div>`)
}
// O painel entra após a confirmação. Só carregamos as faces ao pedir a consulta.
let privacy=null
function privatePanel(owner,n,after=null){
 if(privacy||owner!==viewer||!state.used[owner].includes(n)||![1,2].includes(n))return
 privacy={owner,n,after}
 maskPrivate()
}
function maskPrivate(){
 if(!privacy)return
 const {owner,n,after}=privacy
 dialog.dataset.private='masked'
 show(`<h2>${badge(owner)} ${who(owner)} · ${actions[n]}</h2><p>Somente ${who(owner)} deve olhar a tela. Feche a consulta antes de passar o dispositivo.</p>
 <div class="personal">${art('back','Carta fechada').repeat(n)}</div>
 <div class="row">${btn('unmask',n===1?'Ver minha carta':'Ver minhas cartas','','primary')}${btn('close',after?'Prosseguir':'Voltar')}</div>`)
}
function unmask(){
 if(!privacy||privacy.owner!==viewer||dialog.dataset.private!=='masked')return
 const {owner,n}=privacy
 const cards=personalCards(state,owner,n)
 dialog.dataset.private='open'
 show(`<h2>${who(owner)} · ${actions[n]}</h2><p>${n===1?'Vai para a sua classe ao fim da rodada.':'Estas duas cartas ficam fora da pontuação.'}</p>
 <div class="personal">${cards.map(c=>'<div>'+art(c,label(c))+'<b>'+label(c)+'</b><small>'+familyOf(c).name+'</small></div>').join('')}</div>
 ${btn('close','Ocultar e continuar','','primary')}`)
}
dialog.addEventListener('close',()=>{
 if(!privacy)return
 const {after}=privacy
 privacy=null
 dialog.replaceChildren()
 delete dialog.dataset.private
 after?.()
})
window.addEventListener('blur',()=>{if(dialog.open&&privacy)maskPrivate()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open&&privacy)maskPrivate()})

function seat(v,j,side){
 const tally=score(v,j),bottom=j===side
 const turn=!veil&&v.phase!=='end'&&actor(v)===j
 const playable=bottom&&turn&&v.phase==='select'&&(!solo||j===0)
 const n=playable?v.action:0
 const markersRow=[1,2,3,4].map(i=>{
  const used=v.used[j].includes(i), img=marker(j,i,used)
  const text=actions[i]+(used?' · usada':'')
  const body=img+'<span>'+actions[i]+'</span>'
  if(bottom&&turn&&v.phase!=='offer'&&used&&i<=2)return btn('private',img+'<span>Ver '+actions[i]+'</span>',i,'action','aria-label="Consultar '+actions[i]+' em segredo"')
  return playable?btn('action',body,i,'action',`aria-label="${text}" aria-pressed="${n===i}" ${used?'disabled':''}`):`<div class="action" title="${text}">${body}</div>`
 }).join('')
 const hand=Array.from({length:v.hands[j]},(_,i)=>{
  const order=playable?v.selected.indexOf(i):-1
  const back=art('back','Carta oculta '+(i+1))
  if(!playable)return '<div class="slot">'+back+'</div>'
  const mark=order<0?'':`<b>${n===4?order<2?'I':'II':order+1}</b>`
  return btn('pick',back+mark,i,'slot',`aria-pressed="${order>=0}" ${!n||order<0&&v.selected.length===n?'disabled':''}`)
 }).join('')
 return `<section class="seat p${j} ${bottom?'near':'far'}" data-turn="${turn}" aria-label="Lugar de ${who(j)}">
 <div class="identity">${badge(j)}<strong>${who(j)}</strong><span>${tally.points} pts · ${tally.classes} classes</span><small>${v.hands[j]} na mão${turn?' · '+(bottom?'Sua vez':'Jogando'):''}</small></div>
 <div class="hand" aria-label="Mão fechada de ${who(j)}">${hand||'<small>Sem cartas</small>'}</div>
 <div class="actions" aria-label="Ações de ${who(j)}">${markersRow}</div></section>`
}
function allocation(v,f,j){
 const cards=v.table[j].filter(c=>f.cards.includes(c))
 return `<span class="allocation p${j}"><span class="num">${cards.length}</span>${cards.map(c=>art(c,label(c))).join('')}</span>`
}
function board(v,side){
 return `<section class="mt-table"><div class="mt-surface"></div>${seat(v,1-side,side)}
 <div class="lane" aria-label="Classes e compostos revelados">${families.map((f,i)=>{
 const win=leader(v,f)
 return btn('atlas',`${allocation(v,f,1-side)}<div class="face">${art('central-'+f.id,f.guardian)}${art('marcador-'+f.id,win<0?'Sem liderança':'Liderança '+('AB'[win]),'seal '+(win<0?'neutral':win===side?'below':'above'))}</div><b>${f.name}</b>${allocation(v,f,side)}`,i,'zone',`style="--tone:${f.color}"`)
 }).join('')}</div>${seat(v,side,side)}</section>`
}
function controls(v){
 const n=v.action
 const tip=n?rules[n]:'Toque em um dos seus quatro marcadores para liberar a seleção de cartas.'
 return `<section class="mt-dock controls"><div class="mt-dock-head"><b>${n?actions[n]:'Escolha a ação'}</b><span role="status">${tip}</span></div>
 ${n?'<div class="commands">'+btn('action','Cancelar',0)+btn('confirm',`Confirmar ${v.selected.length}/${n}`,'','primary',v.selected.length!==n?'disabled':'')+'</div>':''}</section>`
}
let choice=-1,viewTable=false
function offer(v){
 const receiver=actor(v), auto=solo&&receiver===1
 const selected=choice>=0
 const title=auto?'Escolha do computador':who(receiver)+(v.action===3?', escolha uma carta':', escolha um par')
 const groups=v.groups.map((g,k)=>{
  const j=choice===k?receiver:v.active
  const cards=g.map(c=>'<span>'+art(c,label(c))+label(c)+'<small>'+familyOf(c).name+'</small></span>').join('')
  const dest=selected?badge(j)+' '+who(j):v.action===4?'Par '+(k+1):'Carta '+(k+1)
  return btn('take','<strong>'+dest+'</strong><div>'+cards+'</div>',k,'group'+(selected?' p'+j:''),'aria-pressed="'+(choice===k)+'" '+(veil||auto?'disabled':''))
 }).join('')
 const action=veil?btn('ready','Passar para '+who(receiver),'','primary'):btn('apply',auto?'Continuar':'Confirmar escolha','','primary',selected?'':'disabled')
 return '<section class="review" role="dialog" aria-modal="true"><div class="mt-dock"><small>'+actions[v.action]+' · Cartas reveladas para os dois jogadores</small><h2>'+(veil?'Confira a oferta de '+who(v.active):title)+'</h2><div class="choices">'+groups+'</div><div aria-live="polite">'+(selected?(auto?'Confira as cartas de cada lado antes de continuar.':'Você pode mudar a escolha antes de confirmar.'):auto?'Computador escolhendo…':'Quem escolhe recebe a opção selecionada. O restante fica com '+who(v.active)+'.')+'</div><div class="decision">'+btn('table','Ver mesa')+action+'</div></div></section>'
}
function history(v){
 return v.log.filter(e=>e.n<3||e.taken.length).map(e=>`<p>${badge(e.j)} ${actions[e.n]} · ${e.n===1?'Uma carta reservada':e.n===2?'Duas cartas retiradas':who(e.j)+' recebeu '+e.kept.map(label).join(', ')+' · '+who(1-e.j)+' recebeu '+e.taken.map(label).join(', ')}</p>`).reverse().join('')||'<p>Ainda não há ações concluídas.</p>'
}
function result(v){
 const decision=outcome(v)
 const headline=!decision?'Rodada '+v.number+' concluída':decision.winner===-1?'Partida empatada':who(decision.winner)+' venceu!'
 const detail=decision?decision.reason:'Os medalhões permanecem com seus donos. '+who(v.number%2)+' começa a próxima rodada.'
 const proceed=decision?btn('again','Nova partida','','primary'):btn('next','Iniciar rodada '+(v.number+1),'','primary')
 return `<section class="mt-dock"><h2>${headline}</h2><p>${detail}</p><div class="results">${[0,1].map(j=>{
  const scoreJ=score(v,j),card=v.table[j].at(-1)
  return `<div>${art(card,label(card))}<div>${badge(j)} ${who(j)}<h3>${scoreJ.points} pontos · ${scoreJ.classes} classes</h3>Oculta revelada · ${label(card)}</div></div>`
 }).join('')}</div><div class="row">${proceed}${btn('home','Início')}</div></section>`
}
function render(){
 const v=publicView(state),j=actor(v),end=v.phase==='end'
 const cpu=solo&&j===1&&!end
 const side=solo?0:viewer
 const bottom=seats.find(s=>portraitSeat(s.slot,seats[side].slot).position==='bottom').owner

 const prev=root.querySelector('.lane')?.scrollLeft||0
 let dock
 if(end)dock=result(v)
 else if(v.phase==='offer'&&viewTable)dock='<section class="mt-dock resume"><span>'+actions[v.action]+' em pausa</span>'+btn('resume','Voltar à escolha','','primary')+'</section>'
 else if(v.phase==='offer')dock=offer(v)
 else if(veil)dock=`<section class="mt-dock"><h2>Passe o dispositivo para ${who(j)}</h2>${btn('ready',v.phase==='offer'?'Ver oferta':'Assumir turno','','primary')}</section>`
 else if(cpu)dock='<section class="mt-dock"><h2 role="status">Computador escolhendo…</h2></section>'
 else if(v.phase==='draw')dock=`<section class="mt-dock draw"><b>Vez de ${who(j)}</b><span>Compre uma carta sem olhar.</span>${btn('draw','Comprar carta','','primary')}</section>`
 
 else dock=controls(v)
 const canDraw=v.phase==='draw'&&!veil&&!cpu
 const pile=art('back','')+'<span>Monte · '+v.deck+'</span>'
 const stock=canDraw?btn('draw',pile,'','stock','aria-label="Comprar do monte"'):'<div class="stock">'+pile+'</div>'
 root.innerHTML=`<div class="mt-toolbar"><strong>Rodada ${v.number}/3<br>Turno ${Math.min(8,v.turn+1)}/8</strong><div class="piles">${stock}<span class="reserved" title="Fora da rodada, sem revelar nem pontuar">${art('back','Reserva da mesa, carta fechada')}1 reservada</span></div>${btn('log','Histórico')}</div>${board(v,bottom)}${dock}`
 root.querySelector('.lane').scrollLeft=prev
 if(v.phase==='offer'&&!viewTable){
  for(const el of document.querySelectorAll('.mt-toolbar,.mt-table,.nav-header'))el.inert=true
  one('.review button:not(:disabled)')?.focus({preventScroll:true})
 }else document.querySelector('.nav-header').inert=false
 if(cpu&&!intro&&choice<0&&!viewTable){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(intro||viewTable)return
   if(dialog.open){render();return}
   if(state.phase==='offer'){choice=bot(publicView(state))[1];render();return}
   const old=snapshot(),drawing=state.phase==='draw'
   const before=state.turn
   do {if(!play(state,...bot(publicView(state))))throw Error('Ação inválida')}
   while(!drawing&&state.turn===before&&actor(state)===1&&state.phase!=='end')
   render()
   motion(old)
  },700)
 }
}
function move(cmd,i){
 const old=snapshot(),before=actor(state)
 if(veil)return
 if(state.phase==='offer'){
  if(cmd==='take'&&!(solo&&before===1)&&state.groups[i]){
   choice=i
   render()
   all('.choices button')[i].focus({preventScroll:true})
   return
  }
  if(cmd!=='apply'||choice<0)return
  cmd='take';i=choice;choice=-1
 }else if(solo&&before===1||cmd==='take')return
 const personal=cmd==='confirm'&&state.action<=2?state.action:0
 if(!play(state,cmd,i))return
 if(personal){
  privatePanel(before,personal,()=>{
   if(!solo&&state.phase!=='end')veil=true
   render()
   motion(old,cmd,i)
  })
  return
 }
 if(!solo&&state.phase!=='end'&&before!==actor(state))veil=true
 render()
 motion(old,cmd,i)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-c]')
 if(!el||el.disabled)return
 if(intro&&el.dataset.c!=='skip')finishIntro()
 const cmd=el.dataset.c,i=Number(el.dataset.i)
 if(cmd==='skip')finishIntro()
 else if(cmd==='close')dialog.close()
 else if(cmd==='private'&&!veil&&actor(state)===viewer&&state.phase!=='end'&&state.phase!=='offer')privatePanel(viewer,i)
 else if(cmd==='unmask')unmask()
 else if(cmd==='rules')guide()
 else if(cmd==='home'){
  if(!state||outcome(state))home()
  else show('<h2>Sair da partida?</h2><p>O progresso desta partida será perdido.</p>'+btn('close','Continuar')+' '+btn('exit','Sair'))
 }else if(cmd==='exit'){dialog.close();home()}
 else if((cmd==='table'||cmd==='resume')&&state?.phase==='offer'){
  clearTimeout(timer)
  viewTable=cmd==='table'
  render()
  if(viewTable)one('[data-c="resume"]').focus({preventScroll:true})
  else one('.review [aria-pressed=true]:enabled')?.focus({preventScroll:true})
 }
 else if(cmd==='prepare')prepare()
 else if(cmd==='mode')setMode(!!i)
 else if(cmd==='start'){
  names=Array.from(root.querySelectorAll('#mt-names input'),(input,j)=>input.value.trim()||'Jogador '+'AB'[j])
  start()
 }else if(cmd==='again')start()
 else if(cmd==='next'){const next=nextRound(state);if(next)start(next)}
 else if(cmd==='atlas')atlas(i)
 else if(cmd==='zoom'){
  const key=el.dataset.i
  show(art(key,label(key),'big')+btn('atlas','Voltar à classe',families.indexOf(familyOf(key))))
 }else if(cmd==='log')show('<h2>Histórico</h2>'+history(publicView(state)))
 else if(cmd==='ready'){viewer=actor(state);veil=false;render();motion(snapshot())}
 else move(cmd,i)
})
home()
