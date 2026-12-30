/* Schätzduell: reine Spiellogik. Phasen: frage, loesung, ende
   Wertung zu mehreren: am nächsten dran 2 Punkte, Zweiter 1 (ab drei Tipps), genau getroffen 1 extra. Gleich nah = gleich viel.
   Allein: je näher, desto mehr (0 bis 3). */
var _s=typeof require!=='undefined'?require('./schaetz-worte.js'):{SCHAETZ:SCHAETZ,SCHAETZ_THEMEN:SCHAETZ_THEMEN};
var MAXZAHL=999999999999;
function zufall(n){return Math.floor(Math.random()*n)}
function kurz(s){var h=5381;for(var i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return h.toString(36)}
/* ---------- Fragen ---------- */
var _alle=null;
function alle(){
  if(_alle)return _alle;_alle=[];
  Object.keys(_s.SCHAETZ).forEach(function(kat){_s.SCHAETZ[kat].split('\n').forEach(function(z){var p=z.split('|');_alle.push({k:kurz(p[0]),kat:kat,t:p[0],v:+p[1],e:p[2]||'',i:p[3]||''})})});
  return _alle;
}
function jahr(e){return e==='Jahr'||e==='v. Chr.'}
/* was schon dran war, bleibt auf dem Gerät, egal in welchem Raum. Älteste zuerst */
var _war=null;
function gesehen(){if(!_war){try{_war=JSON.parse(localStorage.getItem('schaetz_war')||'[]')}catch(e){_war=[]}if(!Array.isArray(_war))_war=[]}return _war}
function merken(k){var w=gesehen(),i=w.indexOf(k);if(i>=0)w.splice(i,1);w.push(k);if(w.length>3000)w.splice(0,w.length-3000);try{localStorage.setItem('schaetz_war',JSON.stringify(w))}catch(e){}}
/* kat = Thema oder '' für gemischt. letzte = Themen der letzten Fragen, die kommen nicht gleich wieder */
function neueFrage(kat,letzte,dran){
  var war=gesehen(),wann={},i;for(i=0;i<war.length;i++)wann[war[i]]=i+1;dran=dran||[];
  var l=alle().filter(function(f){return(!kat||f.kat===kat)&&dran.indexOf(f.k)<0});
  if(!l.length)l=alle().filter(function(f){return!kat||f.kat===kat});
  var neu=l.filter(function(f){return!wann[f.k]});
  /* alles schon gesehen: das, was am längsten her ist */
  if(!neu.length)neu=l.slice().sort(function(a,b){return wann[a.k]-wann[b.k]}).slice(0,Math.max(12,Math.ceil(l.length/4)));
  if(!kat){
    var t={};neu.forEach(function(f){(t[f.kat]=t[f.kat]||[]).push(f)});
    var k=Object.keys(t),frei=k.filter(function(x){return(letzte||[]).indexOf(x)<0});if(frei.length)k=frei;neu=t[k[zufall(k.length)]];
  }
  return neu[zufall(neu.length)];
}
/* ---------- Wertung ---------- */
function allein(q,z){
  var d=Math.abs(z-q.v);if(!d)return 3;
  if(jahr(q.e))return d<=5?2:d<=20?1:0;
  var a=d/Math.max(1,q.v);return a<=.05?2:a<=.25?1:0;
}
function punkteFuer(q,tipps,solo){
  var ids=Object.keys(tipps),r={plus:{},best:[]};
  ids.forEach(function(i){
    var d=Math.abs(tipps[i]-q.v),vor=ids.filter(function(j){return Math.abs(tipps[j]-q.v)<d}).length;
    if(!vor)r.best.push(i);
    r.plus[i]=solo?allein(q,tipps[i]):(vor===0?2:vor===1&&ids.length>2?1:0)+(d?0:1);
  });
  return r;
}
/* ---------- Ablauf ---------- */
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function frage(G){
  var f=neueFrage(G.kat,G.letzte,G.dran);merken(f.k);G.dran.push(f.k);G.letzte=G.letzte.concat(f.kat).slice(-3);
  G.k=f.k;G.q={kat:f.kat,t:f.t,v:f.v,e:f.e,i:f.i};G.tipp={};G.plus={};G.best=[];geh(G,'frage',G.sek);
}
function neu(cfg,ids,alt){
  alt=alt||{};
  var G={n:alt.n||0,runde:(alt.runde||0)+1,nr:1,von:[5,10,15,20].indexOf(cfg.anzahl)>=0?cfg.anzahl:10,sek:[20,30,45,60].indexOf(cfg.zeit)>=0?cfg.zeit:30,
    kat:_s.SCHAETZ_THEMEN[cfg.kat]?cfg.kat:'',letzte:[],dran:[],punkte:{},nah:{},bereit:{}};
  ids.forEach(function(i){G.punkte[i]=0;G.nah[i]=0});frage(G);return G;
}
function loesen(G){
  G.solo=Object.keys(G.punkte).length<2;
  var r=punkteFuer(G.q,G.tipp,G.solo);G.plus=r.plus;G.best=r.best;
  Object.keys(r.plus).forEach(function(i){G.punkte[i]=(G.punkte[i]||0)+r.plus[i]});
  r.best.forEach(function(i){G.nah[i]=(G.nah[i]||0)+1});
  geh(G,'loesung',25);
}
function weiter(G){if(G.nr>=G.von)geh(G,'ende');else{G.nr++;frage(G)}}
function tippOk(z){return typeof z==='number'&&z>=0&&z<=MAXZAHL&&z%1===0}
function act(G,id,a,chef){
  if(a.t==='skip'){if(!chef)return false;if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G);else return false;return true}
  if(a.t==='tipp'&&G.phase==='frage'&&G.tipp[id]===undefined&&tippOk(a.z)){G.tipp[id]=a.z;if(G.punkte[id]===undefined){G.punkte[id]=0;G.nah[id]=0}return true}
  if(a.t==='bereit'&&G.phase==='loesung'){G.bereit[id]=1;return true}
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da){
  if(!da.length)return false;
  if(G.phase==='frage'&&da.every(function(i){return G.tipp[i]!==undefined})){loesen(G);return true}
  if(G.phase==='loesung'&&da.every(function(i){return G.bereit[i]})){weiter(G);return true}
  return false;
}
function zeit(G){if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,neueFrage:neueFrage,merken:merken,gesehen:gesehen,punkteFuer:punkteFuer,allein:allein,alle:alle,jahr:jahr,MAXZAHL:MAXZAHL};
