/* Impostor: reine Spiellogik, ohne Anzeige.
   Phasen: karte (jeder schaut), reden, wahl, raus (wer fliegt), raten (letzte Chance), ende */
var _w=typeof require!=='undefined'?require('./impostor-worte.js'):{WORTE:WORTE,PAARE:PAARE,ORTE:ORTE,ZAHLEN:ZAHLEN};
function misch(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function eins(a){return a[Math.floor(Math.random()*a.length)]}
/* nimmt etwas, das zuletzt noch nicht dran war */
function frisch(l,name,war){var f=l.filter(function(x){return war.indexOf(name(x))<0});return eins(f.length?f:l.slice().sort(function(a,b){return war.lastIndexOf(name(a))-war.lastIndexOf(name(b))}).slice(0,Math.ceil(l.length/3)))}
/* was schon dran war, bleibt auf dem Gerät, egal in welchem Raum */
var _alt=[];
function gemerkt(){try{var w=JSON.parse(localStorage.getItem('imp_war')||'[]');return Array.isArray(w)?w:[]}catch(e){return _alt}}
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function neu(cfg,ids,alt){
  alt=alt||{};var war=gemerkt(),m=cfg.modus,x,k;
  var G={n:(alt.n||0)+1,runde:(alt.runde||0)+1,phase:'karte',modus:m,dabei:misch(ids),imp:eins(ids),wort:'',falsch:'',kat:'',tipp:'',wahlen:[],bereit:{},zahl:{},stimme:{},raus:null,geraten:'',sieg:'',grund:'',plus:{},punkte:alt.punkte||{},ende:0};
  if(m==='doppel'){x=frisch(_w.PAARE,function(p){return p[0]},war);war.push(x[0]);if(Math.random()<.5)x=[x[1],x[0]];G.wort=x[0];G.falsch=x[1]}
  else if(m==='zahl'){x=frisch(_w.ZAHLEN,function(p){return p[0]},war);war.push(x[0]);G.wort=x[0];G.falsch=x[1]}
  else if(m==='spion'){G.wort=frisch(_w.ORTE,String,war);war.push(G.wort);G.wahlen=misch(_w.ORTE.filter(function(o){return o!==G.wort})).slice(0,17).concat(G.wort).sort(function(a,b){return a.localeCompare(b,'de')})}
  else{
    k=_w.WORTE[cfg.kat]?cfg.kat:eins(Object.keys(_w.WORTE));G.kat=k;G.wort=frisch(_w.WORTE[k],String,war);war.push(G.wort);G.tipp=cfg.tipp===false?'':k;
    G.wahlen=misch(misch(_w.WORTE[k].filter(function(o){return o!==G.wort})).slice(0,7).concat(G.wort));
  }
  /* der Impostor fängt nur selten an, sonst hat er es zu schwer */
  if(G.dabei[0]===G.imp&&Math.random()<.75)G.dabei.push(G.dabei.shift());
  try{localStorage.setItem('imp_war',JSON.stringify(war.slice(-400)))}catch(e){}
  return G;
}
function nochDa(G,da){return G.dabei.filter(function(i){return da.indexOf(i)>=0})}
function noetig(G,da){return Math.floor(nochDa(G,da).length/2)+1}
function zaehle(G){
  var z={},b=0,t=[];Object.keys(G.stimme).forEach(function(i){var w=G.stimme[i];z[w]=(z[w]||0)+1;b=Math.max(b,z[w])});
  t=Object.keys(z).filter(function(i){return z[i]===b});G.raus=t.length===1?t[0]:null;
  geh(G,'raus',6.4);
}
function fertig(G,sieg,grund){
  G.sieg=sieg;G.grund=grund;G.plus={};
  if(sieg)G.dabei.forEach(function(i){
    var p=0;if(i===G.imp)p=sieg==='imp'?(grund==='geraten'?2:3):0;else{if(sieg==='crew')p++;if(G.stimme[i]===G.imp)p++}
    G.plus[i]=p;G.punkte[i]=(G.punkte[i]||0)+p;
  });
  geh(G,'ende');
}
function nachRaus(G){
  if(G.raus!==G.imp)return fertig(G,'imp','entkommen');
  if(G.modus==='wort'||G.modus==='spion')return geh(G,'raten',40);
  fertig(G,'crew','erwischt');
}
/* gibt true zurück, wenn die Aktion gültig war. da = wer gerade verbunden ist */
function act(G,id,a,chef){
  if(a.t==='skip'){
    if(!chef)return false;
    if(G.phase==='karte')geh(G,'reden',G.modus==='spion'?360:0);else if(G.phase==='reden')geh(G,'wahl');else if(G.phase==='wahl')zaehle(G);else return false;
    return true;
  }
  if(G.dabei.indexOf(id)<0)return false;
  if(a.t==='bereit'&&(G.phase==='karte'&&G.modus!=='zahl'||G.phase==='reden')){if(a.an===false)delete G.bereit[id];else G.bereit[id]=1;return true}
  if(a.t==='zahl'&&G.phase==='karte'&&G.modus==='zahl'&&a.z>=1&&a.z<=10&&a.z%1===0){G.zahl[id]=a.z;return true}
  if(a.t==='wahl'&&G.phase==='wahl'&&a.w!==id&&G.dabei.indexOf(a.w)>=0){G.stimme[id]=a.w;return true}
  if(a.t==='raten'&&id===G.imp&&G.wahlen.indexOf(a.w)>=0&&(G.phase==='raten'||(G.phase==='reden'&&G.modus==='spion'))){
    G.geraten=a.w;var frueh=G.phase==='reden';
    if(a.w===G.wort)fertig(G,'imp',frueh?'frueh':'geraten');else fertig(G,'crew',frueh?'verraten':'erwischt');
    return true;
  }
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase!=='ende'&&(spieler.indexOf(G.imp)<0||G.dabei.filter(function(i){return spieler.indexOf(i)>=0}).length<3)){fertig(G,'','weg');return true}
  var l=nochDa(G,da);if(!l.length)return false;
  if(G.phase==='karte'&&l.every(function(i){return G.modus==='zahl'?G.zahl[i]:G.bereit[i]})){geh(G,'reden',G.modus==='spion'?360:0);return true}
  if(G.phase==='reden'&&l.filter(function(i){return G.bereit[i]}).length>=noetig(G,da)){geh(G,'wahl');return true}
  if(G.phase==='wahl'&&l.every(function(i){return G.stimme[i]})){zaehle(G);return true}
  return false;
}
function zeit(G){if(G.phase==='reden')geh(G,'wahl');else if(G.phase==='raus')nachRaus(G);else if(G.phase==='raten')fertig(G,'crew','erwischt')}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit};
