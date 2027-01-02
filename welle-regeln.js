/* Wellenlänge: reine Spiellogik. Phasen: geber (Hinweis ausdenken), raten (Zeiger stellen), loesung, ende
   Ziel und Tipps liegen zwischen 0 (links) und 100 (rechts). Nah dran gibt 4, 3 oder 2 Punkte.
   Ein Handy: alle zusammen gegen die Skala. Ab drei Handys jeder für sich, wer den Hinweis gibt, bekommt den Schnitt der anderen. */
var _w=typeof require!=='undefined'?require('./welle-worte.js'):{WELLE:WELLE,WELLE_THEMEN:WELLE_THEMEN};
var ZONE=[[3.5,4],[9,3],[15,2]];
function zufall(n){return Math.floor(Math.random()*n)}
var _alle=null;
function alle(){if(_alle)return _alle;_alle=[];Object.keys(_w.WELLE).forEach(function(k){_w.WELLE[k].split('\n').forEach(function(z){var p=z.split('|');_alle.push({kat:k,l:p[0],r:p[1]})})});return _alle}
/* was schon dran war, merkt sich das Gerät */
var _war=null;
function gesehen(){if(!_war){try{_war=JSON.parse(localStorage.getItem('welle_war')||'[]')}catch(e){_war=[]}if(!Array.isArray(_war))_war=[]}return _war}
function merken(k){var w=gesehen(),i=w.indexOf(k);if(i>=0)w.splice(i,1);w.push(k);try{localStorage.setItem('welle_war',JSON.stringify(w))}catch(e){}}
function neuesPaar(kat,dran){
  var w=gesehen(),l=alle().filter(function(p){return(!kat||p.kat===kat)&&dran.indexOf(p.l)<0});if(!l.length)l=alle().filter(function(p){return!kat||p.kat===kat});
  var f=l.filter(function(p){return w.indexOf(p.l)<0});if(!f.length)f=l.slice().sort(function(a,b){return w.indexOf(a.l)-w.indexOf(b.l)}).slice(0,Math.max(6,Math.ceil(l.length/4)));
  return f[zufall(f.length)];
}
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function paar(G){var p=neuesPaar(G.kat,G.dran);merken(p.l);G.dran.push(p.l);G.p={l:p.l,r:p.r};G.ziel=6+zufall(89);G.farbe=zufall(6)}
function runde(G){paar(G);G.tausch=2;G.wort='';G.tipp={};G.plus={};geh(G,'geber')}
function punkte(ziel,x){var d=Math.abs(ziel-x);for(var i=0;i<ZONE.length;i++)if(d<=ZONE[i][0])return ZONE[i][1];return 0}
function neu(cfg,ids,alt){
  alt=alt||{};var allein=ids.length<2,mal=[1,2,3].indexOf(cfg.mal)>=0?cfg.mal:1,reihe=ids.slice();
  for(var i=reihe.length-1;i>0;i--){var j=zufall(i+1),t=reihe[i];reihe[i]=reihe[j];reihe[j]=t}
  var G={n:alt.n||0,runde:(alt.runde||0)+1,allein:allein,zusammen:ids.length<3,nr:1,von:allein?([5,7,10].indexOf(cfg.karten)>=0?cfg.karten:7):ids.length===2?4*mal:ids.length*mal,sek:[0,30,60,90].indexOf(cfg.zeit)>=0?cfg.zeit:60,
    kat:_w.WELLE_THEMEN[cfg.kat]?cfg.kat:'',dran:[],punkte:{},summe:0,voll:0,reihe:reihe,geber:reihe[0],bereit:{}};
  ids.forEach(function(i){G.punkte[i]=0});runde(G);return G;
}
function loesen(G){
  var ids=Object.keys(G.tipp),s=0;
  ids.forEach(function(i){var p=punkte(G.ziel,G.tipp[i]);G.plus[i]=p;s+=p;if(p===4)G.voll++});
  var mittel=ids.length?Math.round(s/ids.length):0;
  if(!G.allein&&G.punkte[G.geber]!==undefined)G.plus[G.geber]=mittel;
  Object.keys(G.plus).forEach(function(i){G.punkte[i]=(G.punkte[i]||0)+G.plus[i]});
  G.summe+=mittel;geh(G,'loesung',G.allein?0:40);
}
function weiter(G,da){
  if(G.nr>=G.von){geh(G,'ende');return}
  G.nr++;
  /* gemeinsames Spiel: mit dem zweiten Handy wird aus dem Herumgeben ein Spiel auf mehreren Geräten und umgekehrt */
  if(G.zusammen&&da&&G.allein!==da.length<2){G.allein=da.length<2;G.reihe=da.slice();da.forEach(function(i){if(G.punkte[i]===undefined)G.punkte[i]=0});if(da.indexOf(G.geber)<0)G.geber=da[0]}
  if(!G.allein)naechsterGeber(G,da);runde(G);
}
function naechsterGeber(G,da){var i=G.reihe.indexOf(G.geber);for(var k=1;k<=G.reihe.length;k++){var w=G.reihe[(i+k)%G.reihe.length];if(!da||da.indexOf(w)>=0){G.geber=w;return}}}
function ok(x){return typeof x==='number'&&x>=0&&x<=100}
function act(G,id,a,chef){
  if(a.t==='skip'){if(!chef||G.phase==='ende')return false;if(G.phase==='geber'){if(!G.allein)naechsterGeber(G);runde(G)}else if(G.phase==='raten')loesen(G);else weiter(G);return true}
  if(G.phase==='geber'&&id===G.geber){
    if(a.t==='tausch'&&G.tausch>0){var t=G.tausch-1;paar(G);G.tausch=t;geh(G,'geber');return true}
    if(a.t==='hinweis'){G.wort=String(a.w||'').replace(/[<>&"]/g,'').trim().slice(0,40);geh(G,'raten',G.allein?0:G.sek);return true}
  }
  if(a.t==='tipp'&&G.phase==='raten'&&(G.allein?id===G.geber:id!==G.geber)&&G.tipp[id]===undefined&&ok(a.x)){G.tipp[id]=Math.round(a.x*10)/10;if(G.punkte[id]===undefined)G.punkte[id]=0;return true}
  if(a.t==='bereit'&&G.phase==='loesung'&&(!G.allein||id===G.geber)){G.bereit[id]=1;return true}
  return false;
}
function pruefe(G,da,spieler){
  if(!da.length||G.phase==='ende')return false;spieler=spieler||da;
  if(G.allein&&da.indexOf(G.geber)<0){G.geber=da[0];if(G.phase!=='loesung')runde(G);return true}
  if(!G.allein){
    spieler.forEach(function(i){if(G.reihe.indexOf(i)<0){G.reihe.push(i);if(G.punkte[i]===undefined)G.punkte[i]=0}});
    G.reihe=G.reihe.filter(function(i){return spieler.indexOf(i)>=0||i===G.geber});
    if(G.phase==='geber'&&spieler.indexOf(G.geber)<0){naechsterGeber(G,da);G.reihe=G.reihe.filter(function(i){return spieler.indexOf(i)>=0});runde(G);return true}
  }
  if(G.phase==='raten'){var l=da.filter(function(i){return G.allein?i===G.geber:i!==G.geber});if(l.length&&l.every(function(i){return G.tipp[i]!==undefined})){loesen(G);return true}}
  if(G.phase==='loesung'&&da.every(function(i){return G.bereit[i]||(G.allein&&i!==G.geber)})){weiter(G,da);return true}
  return false;
}
function zeit(G){if(G.phase==='raten')loesen(G);else if(G.phase==='loesung')weiter(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,punkte:punkte,alle:alle,ZONE:ZONE};
