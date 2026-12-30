/* Wer würde eher ...?: reine Spiellogik, ohne Anzeige.
   Phasen: frage (geheime Wahl), loesung (Stimmen zeigen), ende */
var _e=typeof require!=='undefined'?require('./eher-worte.js'):{EHER:EHER};
var EHER_SEK=30,EHER_MIN=3;
function zufall(n){return Math.floor(Math.random()*n)}
/* ---------- Was schon dran war: bleibt auf dem Gerät, egal in welchem Raum. Älteste zuerst ---------- */
var _war=null;
function gesehen(){if(!_war){try{_war=JSON.parse(localStorage.getItem('eher_war')||'[]')}catch(e){_war=[]}if(!Array.isArray(_war))_war=[]}return _war}
function kurz(s){var h=5381;for(var i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return h.toString(36)}
function merken(k){var w=gesehen(),i=w.indexOf(k);if(i>=0)w.splice(i,1);w.push(k);if(w.length>3000)w.splice(0,w.length-3000);try{localStorage.setItem('eher_war',JSON.stringify(w))}catch(e){}}
/* kat = Thema oder '' für gemischt. letzt = Thema der vorigen Frage, das kommt gemischt nicht gleich noch einmal */
function neueFrage(kat,letzt){
  var war=gesehen(),wann={},alle=[],i;for(i=0;i<war.length;i++)wann[war[i]]=i+1;
  (_e.EHER[kat]?[kat]:Object.keys(_e.EHER)).forEach(function(t){_e.EHER[t].forEach(function(f){alle.push({f:f,kat:t,k:kurz(f)})})});
  var l=alle.filter(function(x){return !wann[x.k]});
  if(l.length){var anders=l.filter(function(x){return x.kat!==letzt});if(anders.length)l=anders}
  /* alles schon gesehen: aus dem, was am längsten her ist */
  else l=alle.sort(function(a,b){return wann[a.k]-wann[b.k]}).slice(0,Math.ceil(alle.length/4));
  return l[zufall(l.length)];
}
/* ---------- Ablauf ---------- */
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function frage(G){
  var x=neueFrage(G.kat,G.thema);merken(x.k);
  G.f=x.f;G.thema=x.kat;G.k=x.k;G.dabei=G.alle.slice();G.stimme={};G.z={};G.sieger=[];G.plus={};G.einig=false;
  G.dabei.forEach(function(i){if(G.punkte[i]===undefined)G.punkte[i]=0});
  geh(G,'frage',EHER_SEK);
}
function neu(cfg,ids,alt){
  alt=alt||{};
  var G={n:alt.n||0,runde:(alt.runde||0)+1,nr:1,von:[10,15,20,30].indexOf(cfg.anzahl)>=0?cfg.anzahl:15,kat:_e.EHER[cfg.kat]?cfg.kat:'',offen:cfg.offen===true,
    alle:ids.slice(),punkte:{},log:[],thema:'',grund:'',bereit:{}};
  frage(G);return G;
}
/* z = Stimmen je Person. Einig ist man sich erst ab zwei Stimmen: dann gibt es 1 Punkt für alle, die richtig lagen */
function loesen(G){
  var z={},b=0,n=0;
  G.dabei.forEach(function(i){var w=G.stimme[i];if(w===undefined)return;n++;z[w]=(z[w]||0)+1;b=Math.max(b,z[w])});
  G.z=z;G.sieger=b>=2?G.dabei.filter(function(i){return z[i]===b}):[];
  G.einig=b>=EHER_MIN&&b===n;
  G.plus={};
  G.dabei.forEach(function(i){if(G.sieger.indexOf(G.stimme[i])>=0){G.plus[i]=1;G.punkte[i]=(G.punkte[i]||0)+1}});
  if(b>=2){var k={};G.sieger.forEach(function(i){k[i]=z[i]});G.log.push({f:G.f,z:k})}
  geh(G,'loesung');
}
function weiter(G){if(G.nr>=G.von)geh(G,'ende');else{G.nr++;frage(G)}}
/* Für jeden die Frage, bei der er am deutlichsten gewählt wurde */
function urkunden(G){
  var u={};G.log.forEach(function(e){for(var i in e.z)if(!u[i]||e.z[i]>u[i].z)u[i]={f:e.f,z:e.z[i]}});return u;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  if(a.t==='skip'){if(!chef)return false;if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G);else return false;return true}
  if(a.t==='andere'){if(!chef||G.phase!=='frage')return false;frage(G);return true}
  if(a.t==='wahl'&&G.phase==='frage'&&G.dabei.indexOf(id)>=0&&G.dabei.indexOf(a.w)>=0){G.stimme[id]=a.w;return true}
  if(a.t==='bereit'&&G.phase==='loesung'&&G.dabei.indexOf(id)>=0){G.bereit[id]=1;return true}
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht.
   da = wer gerade verbunden ist, spieler = wer im Raum ist */
function pruefe(G,da,spieler){
  if(G.phase==='ende')return false;
  G.alle=spieler.slice();/* Neue sind ab der nächsten Frage dabei */
  if(spieler.length<EHER_MIN){G.grund='weg';geh(G,'ende');return true}
  var bleibt=G.dabei.filter(function(i){return spieler.indexOf(i)>=0});
  if(G.phase==='frage'&&bleibt.length<G.dabei.length){
    /* jemand ist gegangen: seine Stimme und die Stimmen für ihn zählen nicht mehr */
    if(bleibt.length<EHER_MIN){frage(G);return true}/* zu wenige übrig: neue Frage mit allen, die jetzt da sind */
    var s={};bleibt.forEach(function(i){if(bleibt.indexOf(G.stimme[i])>=0)s[i]=G.stimme[i]});G.stimme=s;G.dabei=bleibt;G.n++;return true;
  }
  var l=G.dabei.filter(function(i){return da.indexOf(i)>=0});
  if(G.phase==='frage'&&l.length>=2&&l.every(function(i){return G.stimme[i]!==undefined})){loesen(G);return true}
  if(G.phase==='loesung'&&l.length&&l.every(function(i){return G.bereit[i]})){weiter(G);return true}
  return false;
}
function zeit(G){if(G.phase==='frage')loesen(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,neueFrage:neueFrage,merken:merken,gesehen:gesehen,kurz:kurz,urkunden:urkunden};
