// Datos y reglas del juego. Sin pantalla y sin red: lo usan la mesa, los móviles y las pruebas.
const T=[['Combustible','roja','#c9412f','M13 9h11l4 5v18H12V10zM16 16l8 11M24 16l-8 11'],['Tabaco','naranja','#ee8a1c','M10 15h20v16H10zM14 15V8M20 15V6M26 15V9'],['Medicinas','blanca','#f7f7f0','M20 10v20M10 20h20'],['Comida','verde','#4f7f35','M9 23q0-11 11-11t11 11v5H9zM15 15l3 6M22 14l2 7'],['Dinero','azul','#2f73a8','M8 13h24v14H8zM20 17a3 3 0 1 0 .1 0'],['Joyas','amarilla','#f5cf2b','M13 11h14l5 7-12 13L8 18zM8 18h24M20 31l-5-13 5-7 5 7z']];
// nombre, copias, efecto, efecto desde Londres, necesita elegir jugador (en la granja), desde Londres
const C={
trueque:['Trueque',7,'Cambia una ficha con otro jugador, si acepta. Cada uno elige la que da. Antes puedes preguntar a quién le interesa, pero solo puedes hacer una oferta y a un único jugador: si la rechaza, se acaba tu turno.','',true],
hurto:['Hurto',7,'Roba una ficha al azar a otro jugador. No le das nada.','',true],
cambiazo:['Cambiazo',7,'Roba una ficha al azar a otro jugador y dale una tuya, la que quieras.','',true],
mercado:['Mercado negro',10,'Devuelve una ficha tuya al saco y saca otra al azar.','Desde Londres: elige a un jugador. Devuelve la ficha que él decida y saca otra al azar.',false],
paracaidas:['Paracaídas',5,'Devuelve una ficha tuya al saco y coge de él la que elijas.','Desde Londres: elige a un jugador. Devuelve una ficha y coge del saco la que él pida.',false],
extravio:['Extravío',5,'Elige a un jugador: devuelve al saco dos fichas al azar, o las que tenga si son menos.','',true],
niebla:['Niebla',5,'Reacción: cuando alguien acepte la oferta del piloto, no despega. Podrá intentarlo en su próximo turno.','',false]};
const AV=['Golondrina','Halcón','Mirlo','Garza','Cuervo','Lechuza','Gorrión','Cigüeña'];
const ESP={4:1,5:2,6:2,7:2,8:3},META={4:2,5:2,6:3,7:4,8:3};
const SOLO=['trueque','hurto','cambiazo'];
const FR=['Y no me cuentes tu vida.','Ni una cosa menos. Ya me juego bastante el cuello.','No acepto pagarés.','Si me lo traes, no te he visto nunca.','Es mi última palabra.','Haz las cuentas antes de venir a llorarme.','La plaza es estrecha; mi paciencia, más.','Cobro por adelantado.'];
const UN=['una lata de combustible','un paquete de tabaco','una caja de medicinas','una ración de comida','un fajo de billetes','una joya'],DS=['dos latas de combustible','dos paquetes de tabaco','dos cajas de medicinas','dos raciones de comida','dos fajos de billetes','dos joyas'];
const SEG_NIEBLA=10;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ico=i=>`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${T[i][2]}" stroke="#13292e" stroke-width="1.5"/><path d="${T[i][3]}" fill="none" stroke="${i==2?'#c9412f':i==1||i==5?'#13292e':'#fff'}" stroke-width="${i==2?6:2}" stroke-linejoin="round"/></svg>`;
const pagoHTML=of=>`<div class="pago">${of.map(t=>`<span>${ico(t)}${T[t][0]}</span>`).join('')}</div>`;
const desdeLondres=(c,l)=>l&&C[c][3]||C[c][2];
const eligeA=(c,l)=>c=='niebla'?false:l||C[c][4];

const Motor={
 baraja(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
 sala(code){return{v:1,code,fase:'sala',uids:[],nom:[],fuera:[]}},
 empezar(G){
  const n=G.uids.length;if(!ESP[n])return false;const b=Motor.baraja;
  G.rol=b(Array(n).fill(0).map((_,i)=>i<ESP[n]?1:0));
  G.of=G.rol.map(e=>{const a=b([0,1,2,3,4,5]).slice(0,3);return{p:[a[0],a[0],a[1],a[1],a[2],...(e?[a[2]]:[])],t:`«${DS[a[0]][0].toUpperCase()+DS[a[0]].slice(1)}, ${DS[a[1]]} y ${(e?DS:UN)[a[2]]}. ${FR[Math.floor(Math.random()*FR.length)]}»`}});
  G.mazo=b(Object.entries(C).flatMap(([k,c])=>Array(c[1]).fill(k)));G.desc=[];G.mano=G.uids.map(()=>[]);
  Object.assign(G,{id:Date.now(),fase:'juego',paso:'preparar',turno:0,jugada:false,carta:null,vuelos:[],publico:[],lunas:0,fin:null,hasta:0,ultimo:null,v:G.v+1});return true},
 roba(G,s){if(!G.mazo.length){G.mazo=Motor.baraja(G.desc);G.desc=[]}if(G.mazo.length)G.mano[s].push(G.mazo.pop())},
 suelta(G,s,i){const c=G.mano[s].splice(i,1)[0];G.desc.push(c);return c},
 pasa(G){G.turno=(G.turno+1)%G.uids.length;G.paso='inicio';G.jugada=false;G.lunas++},
 fin(G){const c=e=>G.vuelos.filter(s=>G.rol[s]==e).length,n=G.uids.length;return c(0)>=META[n]?'a':c(1)>=ESP[n]?'e':null},
 // Aplica una acción de un móvil (s = sitio) o de la mesa (s = -1). Devuelve false si no está permitida.
 accion(G,s,a,ahora){
  if(G.fase!='juego'||!a||a.v!==G.v)return false;
  const mio=s===G.turno,ha=G.vuelos.includes(s),m=G.mano[s];let ok=false;
  if(s<0){
   if(a.t=='listos'&&(G.paso=='preparar'||G.paso=='vuelo')){if(G.paso=='preparar')G.paso='inicio';else Motor.pasa(G);G.carta=null;ok=true}
   else if(a.t=='despega'&&G.paso=='anuncio'&&ahora>=G.hasta){G.paso='pago';if(!G.publico.includes(G.turno))G.publico.push(G.turno);ok=true}
   else if(a.t=='pagado'&&G.paso=='pago'){G.vuelos.push(G.turno);G.ultimo=G.turno;G.lunas=0;G.fin=Motor.fin(G);if(G.fin)G.fase='fin';else G.paso='vuelo';ok=true}
   else if(a.t=='impago'&&G.paso=='pago'){G.ultimo=G.turno;Motor.pasa(G);G.carta={impago:G.ultimo};ok=true}
   else if(a.t=='saltar'&&['inicio','juego','trueque'].includes(G.paso)){const x=G.mano[G.turno];while(x.length>3)Motor.suelta(G,G.turno,Math.floor(Math.random()*x.length));Motor.pasa(G);G.carta=null;ok=true}
  }else if(a.t=='niebla'){
   const i=m?m.indexOf('niebla'):-1;
   if(G.paso=='anuncio'&&!mio&&i>=0){Motor.suelta(G,s,i);const q=G.turno;Motor.pasa(G);G.carta={c:'niebla',s,q};ok=true}
  }else if(a.t=='responde'){
   if(G.paso=='trueque'&&G.carta.q===s){if(a.si){G.paso='juego';G.carta.r='si'}else{Motor.pasa(G);G.carta.r='no'}ok=true}
  }else if(mio){
   if(a.t=='turno'&&G.paso=='inicio'){Motor.roba(G,s);G.paso='juego';G.jugada=false;G.carta=null;ok=true}
   else if(G.paso=='juego'){
    if(a.t=='jugar'){const c=m[a.i],el=c&&eligeA(c,ha),q=a.q;
     if(c&&c!='niebla'&&!G.jugada&&!(ha&&SOLO.includes(c))&&(!el||(Number.isInteger(q)&&q>=0&&q<G.uids.length&&q!==s&&!G.vuelos.includes(q)))){
      Motor.suelta(G,s,a.i);G.jugada=true;G.carta={c,s,q:el?q:null,l:ha};if(c=='trueque')G.paso='trueque';ok=true}}
    else if(a.t=='tirar'&&m[a.i]){Motor.suelta(G,s,a.i);ok=true}
    else if(a.t=='acaba'&&m.length<=3){Motor.pasa(G);G.carta=null;ok=true}
    else if(a.t=='volar'&&!ha&&m.length<=3){G.paso='anuncio';G.carta=null;G.hasta=ahora+SEG_NIEBLA*1000;ok=true}
   }}
  if(ok)G.v++;return ok},
 // Lo que ve todo el mundo: nunca incluye bandos ocultos, ofertas ni manos.
 publico(G){
  const n=G.uids.length,p={v:G.v,code:G.code,fase:G.fase,nom:G.nom,n};if(G.fase=='sala')return p;
  Object.assign(p,{id:G.id,paso:G.paso,turno:G.turno,jugada:G.jugada,carta:G.carta,vuelos:G.vuelos,lunas:G.lunas,hasta:G.hasta,fin:G.fin,ultimo:G.ultimo,cartas:G.mano.map(m=>m.length),
   rol:G.rol.map((r,i)=>G.fase=='fin'||G.publico.includes(i)||G.vuelos.includes(i)?r:null)});
  if(G.paso=='pago'||G.paso=='vuelo'||G.fase=='fin')p.pago=G.of[G.paso=='pago'?G.turno:G.ultimo].p;
  return p},
 privado(G,s){return{s,id:G.id,rol:G.rol[s],of:G.of[s],mano:G.mano[s],comp:G.rol[s]?G.rol.map((r,i)=>r&&i!=s?i:-1).filter(i=>i>=0):[]}}
};
if(typeof module!='undefined')module.exports={Motor,C,ESP,META,T,AV,SOLO,eligeA};
