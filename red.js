// Capa de red. Dos versiones con las mismas funciones: Firebase y la demostración en una sola ventana.
// Todos los valores viajan como texto JSON, porque Firebase borra las listas vacías.
const DEMO=location.search.includes('demo');
const Red={
 uid:null,_r:null,
 async abre(){return DEMO?this._demo():this._firebase()},
 async _firebase(){
  if(!window.FIREBASE?.databaseURL)throw Error('config');
  firebase.initializeApp(window.FIREBASE);
  const E=window.EMULADOR,db=firebase.database(),au=firebase.auth();
  if(E){db.useEmulator('127.0.0.1',E.db);au.useEmulator('http://127.0.0.1:'+E.auth)}
  if(!au.currentUser)await new Promise((r,j)=>{const f=au.onAuthStateChanged(u=>{f();r(u)},j)});
  this.uid=(au.currentUser||(await au.signInAnonymously()).user).uid;
  let dif=0;db.ref('.info/serverTimeOffset').on('value',s=>dif=s.val()||0);
  this.ahora=()=>Date.now()+dif;
  const lee=s=>{try{return typeof s=='string'?JSON.parse(s):null}catch{return null}};
  this.pon=(p,v)=>db.ref(p).set(v==null?null:JSON.stringify(v));
  this.crudo=(p,v)=>db.ref(p).set(v);
  this.varios=o=>db.ref().update(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v==null?null:JSON.stringify(v)])));
  this.saca=async p=>{const v=(await db.ref(p).get()).val();return p.endsWith('/host')?v:lee(v)};
  this.oye=(p,f,mal)=>{const g=s=>f(lee(s.val())),r=db.ref(p);r.on('value',g,mal||(()=>{}));return()=>r.off('value',g)};
  this.oyeHijos=(p,f)=>{const g=s=>f(Object.fromEntries(Object.entries(s.val()||{}).map(([k,v])=>[k,lee(v)]))),r=db.ref(p);r.on('value',g);return()=>r.off('value',g)};
  this.alCaer=(p,v)=>db.ref(p).onDisconnect().set(JSON.stringify(v));
  this.conexion=f=>db.ref('.info/connected').on('value',s=>f(!!s.val()));
 },
 async _demo(){
  const B=parent.BUS;this.uid=new URLSearchParams(location.search).get('u');this.ahora=()=>Date.now();
  this.pon=async(p,v)=>B.pon(p,v==null?null:JSON.stringify(v));this.crudo=async(p,v)=>B.pon(p,v);
  this.varios=async o=>{for(const k in o)await this.pon(k,o[k])};
  const lee=s=>s==null?null:JSON.parse(s);
  this.saca=async p=>p.endsWith('/host')?B.d[p]??null:lee(B.d[p]);
  this.oye=(p,f)=>B.oye(q=>q==p,()=>f(lee(B.d[p])));
  this.oyeHijos=(p,f)=>B.oye(q=>q.startsWith(p+'/'),()=>f(Object.fromEntries(Object.entries(B.d).filter(([k,v])=>k.startsWith(p+'/')&&v!=null).map(([k,v])=>[k.slice(p.length+1),lee(v)]))));
  this.alCaer=()=>{};this.conexion=f=>f(true);
 }
};
const guardado=(k,v)=>{k='uv-'+(DEMO?Red.uid+'-':'')+k;try{if(v===undefined)return JSON.parse(localStorage.getItem(k));v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
