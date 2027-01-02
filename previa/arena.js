import {fillNames,icon,viewerSeats,portraitSeat,waitAnimation,escapeHtml} from './valentia.js'
import {families,actions,round,publicView,actor,play,bot,score,leader,counts,familyOf} from './engine.mjs'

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
 clearTimeout(timer);state=null;veil=false
 root.innerHTML=`<section class="vp-shell vp-local"><div class="vp-grid">
 <section class="vp-panel scene">
 <span class="kicker">Duelo de classes orgânicas</span>
 <h1>Yūki Taiketsu</h1>
 <div class="fan">${[3,2,0,6,8].map((i,k)=>`<div style="--i:${k-2}">${art('verso-'+families[i].id,families[i].guardian)}</div>`).join('')}</div>
 <div class="seals">${families.map((f,i)=>btn('atlas',art('marcador-'+f.id,f.guardian),i)).join('')}</div>
 <p>Explore os nove guardiões pelos medalhões.</p></section>
 <section class="vp-panel vp-form"><span class="kicker">Mesa local · 8 turnos</span><h2>Preparar rodada</h2>
 <div class="modes">${btn('mode','Contra o computador',1)}${btn('mode',icon('users')+' Duas pessoas',0)}</div>
 <input id="mt-count" type="hidden" value="2"><div id="mt-names" class="vp-names"></div>
 <p>Conquiste classes reunindo mais compostos que o rival. Até as suas cartas ficam ocultas. Escolha uma ação para começar.</p>
 <div class="samples">${[1,2,3,4].map(n=>btn('rules',marker(0,n,false)+actions[n])).join('')}</div>
 <small>Das 29 cartas, uma fica reservada de face para baixo. Cada jogador recebe seis e o monte começa com 16.</small>
 ${btn('start',icon('play')+' Iniciar rodada','','vp-primary primary')}</section></div></section>`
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
function start(){
 clearTimeout(timer)
 state=round();viewer=0;veil=false
 render()
}
function show(html){
 dialog.innerHTML=btn('close','×','','close','aria-label="Fechar"')+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function guide(){
 show(`<h2>Como jogar</h2><p>Embaralhe as 29 cartas. A mesa separa uma carta fechada antes de distribuir seis para cada lado. Essa reserva não pode ser comprada, revelada nem pontuada. Sua mão está embaixo, a do rival em cima. As duas permanecem fechadas. Toque em uma classe no centro para ampliar seus compostos. No celular, deslize a fileira para ver as demais classes. Escolha uma ação e selecione as cartas. Até confirmar, você pode mudar de ideia.</p>${[1,2,3,4].map(n=>`<div class="explain">${marker(0,n,false)}<div><b>${n} · ${actions[n]}</b><br>${rules[n]}</div></div>`).join('')}
 <p>Cada ação vale uma vez por jogador. O verso cinza indica que já foi usada. Os compostos revelados vão para as classes correspondentes.</p>
 <p>Os medalhões começam no centro de cada carta. Se um jogador lidera, o medalhão vai para o lado dele. No empate, volta ao centro. Após os oito turnos, só as cartas da ação Oculta são reveladas. A maioria conquista os pontos impressos na classe. Empates ficam neutros.</p>
 <p>A rodada tem oito compras, uma por turno. Sobram oito cartas no monte, além da reserva da mesa. Compare pontos e classes no fim. A condição de vitória da partida completa continua em revisão.</p>`)
}
function atlas(i){
 const f=families[i]
 const rows=state?publicView(state).table:[f.cards]
 show(`<h2>${f.name} · ${f.guardian}</h2><div class="atlas">${art('central-'+f.id,f.name)}<div>
 ${rows.map((row,j)=>`<h3>${state?badge(j)+who(j):'Compostos'}</h3><div class="mini">${row.filter(k=>f.cards.includes(k)).map(k=>btn('zoom',art(k,label(k))+label(k),k)).join('')||'Nenhum revelado'}</div>`).join('')}</div></div>
 <div class="row">${btn('atlas','‹ Anterior',(i+8)%9)}${btn('atlas','Próxima ›',(i+1)%9)}</div>`)
}
function seat(v,j,side){
 const tally=score(v,j),bottom=j===side
 const turn=!veil&&v.phase!=='end'&&actor(v)===j
 const playable=bottom&&turn&&v.phase==='select'&&(!solo||j===0)
 const n=playable?v.action:0
 const markersRow=[1,2,3,4].map(i=>{
  const used=v.used[j].includes(i), img=marker(j,i,used)
  const text=actions[i]+(used?' · usada':'')
  const body=img+'<span>'+actions[i]+'</span>'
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
function offer(v){
 return `<section class="mt-dock"><h2>${v.action===3?'Escolha uma carta':'Escolha um par'} para você</h2><small>O restante vai para ${who(v.active)}.</small>
 <div class="choices">${v.groups.map((group,i)=>btn('take',group.map(c=>`<span>${art(c,label(c))}${label(c)}<small>${familyOf(c).name}</small></span>`).join(''),i,'group')).join('')}</div></section>`
}
function history(v){
 return v.log.filter(e=>e.n<3||e.taken.length).map(e=>`<p>${badge(e.j)} ${actions[e.n]} · ${e.n===1?'Uma carta reservada':e.n===2?'Duas cartas retiradas':who(e.j)+' recebeu '+e.kept.map(label).join(', ')+' · '+who(1-e.j)+' recebeu '+e.taken.map(label).join(', ')}</p>`).reverse().join('')||'<p>Ainda não há ações concluídas.</p>'
}
function result(v){
 return `<section class="mt-dock"><h2>Resultado da rodada</h2><div class="results">${[0,1].map(j=>{
  const scoreJ=score(v,j),card=v.table[j].at(-1)
  return `<div>${art(card,label(card))}<div>${badge(j)} ${who(j)}<h3>${scoreJ.points} pontos · ${scoreJ.classes} classes</h3>Oculta revelada · ${label(card)}</div></div>`
 }).join('')}</div><div class="row">${btn('again','Jogar de novo','','primary')}${btn('home','Início')}</div></section>`
}
function render(){
 const v=publicView(state),j=actor(v),end=v.phase==='end'
 const cpu=solo&&j===1&&!end
 const side=solo?0:viewer
 const bottom=seats.find(s=>portraitSeat(s.slot,seats[side].slot).position==='bottom').owner

 const prev=root.querySelector('.lane')?.scrollLeft||0
 let dock
 if(end)dock=result(v)
 else if(veil)dock=`<section class="mt-dock"><h2>Passe o dispositivo para ${who(j)}</h2>${btn('ready',v.phase==='offer'?'Ver oferta':'Assumir turno','','primary')}</section>`
 else if(cpu)dock='<section class="mt-dock"><h2 role="status">Computador escolhendo…</h2></section>'
 else if(v.phase==='draw')dock=`<section class="mt-dock draw"><b>Vez de ${who(j)}</b><span>Compre uma carta sem olhar.</span>${btn('draw','Comprar carta','','primary')}</section>`
 else if(v.phase==='offer')dock=offer(v)
 else dock=controls(v)
 const canDraw=v.phase==='draw'&&!veil&&!cpu
 const pile=art('back','')+'<span>Monte · '+v.deck+'</span>'
 const stock=canDraw?btn('draw',pile,'','stock','aria-label="Comprar do monte"'):'<div class="stock">'+pile+'</div>'
 root.innerHTML=`<div class="mt-toolbar"><strong>Turno ${Math.min(8,v.turn+1)} de 8</strong><div class="piles">${stock}<span class="reserved" title="Fora da rodada, sem revelar nem pontuar">${art('back','Reserva da mesa, carta fechada')}1 reservada</span></div>${btn('log','Histórico')}</div>${board(v,bottom)}${dock}`
 root.querySelector('.lane').scrollLeft=prev
 if(cpu){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(dialog.open){render();return}
   const before=state.turn
   do {if(!play(state,...bot(publicView(state))))throw Error('Ação inválida')}
   while(state.turn===before&&actor(state)===1&&state.phase!=='end')
   render()
  },900)
 }
}
function move(cmd,i){
 const before=actor(state)
 if(veil||solo&&before===1||!play(state,cmd,i))return
 if(!solo&&state.phase!=='end'&&before!==actor(state))veil=true
 render()
 if(cmd==='draw'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const el=root.querySelector('.near .slot:last-child')
  if(el?.animate)waitAnimation(el,[{opacity:0,transform:'translateY(-24px)'},{opacity:1,transform:'none'}],300)
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-c]')
 if(!el||el.disabled)return
 const cmd=el.dataset.c,i=Number(el.dataset.i)
 if(cmd==='close')dialog.close()
 else if(cmd==='rules')guide()
 else if(cmd==='home'){
  if(!state||state.phase==='end')home()
  else show('<h2>Sair da rodada?</h2><p>O progresso desta rodada será perdido.</p>'+btn('close','Continuar')+' '+btn('exit','Sair'))
 }else if(cmd==='exit'){dialog.close();home()}
 else if(cmd==='mode')setMode(!!i)
 else if(cmd==='start'){
  names=Array.from(root.querySelectorAll('#mt-names input'),(input,j)=>input.value.trim()||'Jogador '+'AB'[j])
  start()
 }else if(cmd==='again')start()
 else if(cmd==='atlas')atlas(i)
 else if(cmd==='zoom'){
  const key=el.dataset.i
  show(art(key,label(key),'big')+btn('atlas','Voltar à classe',families.indexOf(familyOf(key))))
 }else if(cmd==='log')show('<h2>Histórico</h2>'+history(publicView(state)))
 else if(cmd==='ready'){viewer=actor(state);veil=false;render()}
 else move(cmd,i)
})
home()
