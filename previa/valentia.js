// Componentes locais de quimicaifbacampusvca/valentia @ 75319cc8c9536f470f50e4f4ff5fb530051b8da4
// src/ui/escape-html.js, preparation-view.js, mesa-layout.js e motion-player.js
export const escapeHtml = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

const esc=escapeHtml;

const paths={users:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',exit:'<path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h12"/>',play:'<path d="M8 4v16l13-8Z"/>'};
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';

export function fillNames(root,values=[]){
 const count=Number(root.querySelector('#mt-count').value),fields=root.querySelector('#mt-names');
 fields.querySelectorAll('input').forEach((el,i)=>values[i]=el.value);
 fields.innerHTML=Array.from({length:count},(_,i)=>'<label><span class="vp-number">'+'AB'[i]+'</span><input aria-label="Jogador '+(i+1)+'" maxlength="18" value="'+esc(values[i]??'Jogador '+(i+1))+'"></label>').join('');
}

export const FIXED_SEATS=Object.freeze([
 {slot:1,position:'bottom-left',x:25,y:83,angle:0},
 {slot:2,position:'bottom-right',x:75,y:83,angle:0},
 {slot:3,position:'right',x:83,y:50,angle:-90},
 {slot:4,position:'top-right',x:75,y:17,angle:180},
 {slot:5,position:'top-left',x:25,y:17,angle:180},
 {slot:6,position:'left',x:17,y:50,angle:90},
].map(Object.freeze));
const occupancy={2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,4,5],6:[1,2,3,4,5,6]};
export function seatPositions(count){
 const slots=occupancy[count];if(!slots)throw Error('Quantidade de jogadores inválida.');
 return slots.map(slot=>FIXED_SEATS[slot-1].position);
}
export function viewerSeats(count,viewer=0){
 if(!Number.isInteger(viewer)||viewer<0||viewer>=count)throw Error('Assento inválido.');
 // A vista é global. O argumento viewer fica por compatibilidade; não gira assentos.
 return seatPositions(count).map((position,owner)=>({position,owner,slot:FIXED_SEATS.find(s=>s.position===position).slot}));
}
export function fixedSeat(position){
 const seat=FIXED_SEATS.find(s=>s.position===position);if(!seat)throw Error('Posição fixa inválida.');return seat;
}

// Vista responsiva de celular vertical. A ponta inferior pertence ao
// observador (online) ou ao participante com o dispositivo (local).
// Percorrer o anel dos assentos físicos conserva a ordem, inclusive vazios.
export const PORTRAIT_SEATS=Object.freeze([
 {position:'bottom',x:50,y:88,angle:0},
 {position:'right-lower',x:83,y:64,angle:-90},
 {position:'right-upper',x:83,y:36,angle:-90},
 {position:'top',x:50,y:12,angle:180},
 {position:'left-upper',x:17,y:36,angle:90},
 {position:'left-lower',x:17,y:64,angle:90},
].map(Object.freeze));
export function portraitSeat(slot,anchorSlot){
 if(!Number.isInteger(slot)||slot<1||slot>6||!Number.isInteger(anchorSlot)||anchorSlot<1||anchorSlot>6)throw Error('Assento de celular inválido.');
 return PORTRAIT_SEATS[(slot-anchorSlot+6)%6];
}

export const waitAnimation=(el,frames,duration)=>{
 const a=el.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'});
 return Promise.race([a.finished.catch(()=>{}),new Promise(r=>setTimeout(r,duration+120))]).finally(()=>a.cancel());
};

