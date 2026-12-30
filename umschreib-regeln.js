/* Drumherum: reine Spiellogik, ohne Anzeige. Zwei Teams (0 = Gold, 1 = Türkis).
   Phasen: bereit (wer erklärt), zug (Uhr läuft), bilanz (Gegner prüft die Karten), ende */
var _w=typeof require!=='undefined'?require('./umschreib-worte.js'):{KARTEN:KARTEN};
var WEITER=3,ERGEBNIS=['richtig','tabu','weg'];
function zufall(n){return Math.floor(Math.random()*n)}
/* Wer in welchem Team ist: was der Gastgeber festgelegt hat (cfg['t_'+id]), der Rest füllt das kleinere Team */
function teamsVon(cfg,ids){
  var t=[[],[]];
  ids.forEach(function(i){var w=cfg['t_'+i];if(w===0||w===1)t[w].push(i)});
  ids.forEach(function(i){var w=cfg['t_'+i];if(w!==0&&w!==1)t[t[1].length<t[0].length?1:0].push(i)});
  return t;
}
/* Jedes Team braucht zwei: einer erklärt, einer rät. fest = wer gerade erklärt und nicht wandern darf */
function ausgleich(t,fest){
  var g=false;
  while(t[0].length+t[1].length>=4&&Math.min(t[0].length,t[1].length)<2){
    var a=t[0].length<t[1].length?0:1,v=t[1-a],i=v.length-1;if(v[i]===fest)i--;t[a].push(v.splice(i,1)[0]);g=true;
  }
  return g;
}
/* ---------- Karten: was schon dran war, merkt sich das Gerät des Gastgebers ---------- */
var _war=[];
function gemerkt(){try{var w=JSON.parse(localStorage.getItem('drum_war')||'[]');return Array.isArray(w)?w:_war}catch(e){return _war}}
function merke(w){_war=w;try{localStorage.setItem('drum_war',JSON.stringify(w))}catch(e){}}
var _alle={};
function stapel(kat){
  var k=_w.KARTEN[kat]?kat:'';
  if(!_alle[k])_alle[k]=(k?[k]:Object.keys(_w.KARTEN)).reduce(function(a,n){return a.concat(_w.KARTEN[n].map(function(z){var p=z.split(':');return{w:p[0],t:p[1].split(',')}}))},[]);
  return _alle[k];
}
function ziehe(G){
  var l=stapel(G.kat),war=gemerkt(),s={};war.forEach(function(w){s[w]=1});
  var frei=l.filter(function(k){return !s[k.w]});
  if(!frei.length){
    /* alles gespielt: dieser Stapel beginnt von vorn, die letzte Karte kommt nicht gleich wieder */
    var drin={};l.forEach(function(k){drin[k.w]=1});var letzt=war[war.length-1];war=war.filter(function(w){return !drin[w]||w===letzt});
    frei=l.filter(function(k){return k.w!==letzt});
  }
  var k=frei[zufall(frei.length)];war=war.filter(function(w){return w!==k.w});war.push(k.w);merke(war);
  G.karte=k;G.nr++;
}
/* ---------- Ablauf ---------- */
function geh(G,p,sek){G.phase=p;G.n++;G.ende=sek?Date.now()+sek*1000:0}
/* im Team kommt dran, wer am seltensten erklärt hat */
function waehle(G,da,nicht){
  var l=G.teams[G.dran].filter(function(i){return i!==nicht&&(!da||da.indexOf(i)>=0)});if(!l.length)l=G.teams[G.dran].filter(function(i){return i!==nicht});
  var m=Math.min.apply(null,l.map(function(i){return G.gemacht[i]||0}));
  return l.filter(function(i){return (G.gemacht[i]||0)===m})[0];
}
function neu(cfg,ids,alt){
  alt=alt||{};
  var t=teamsVon(cfg,ids);ausgleich(t);
  t.forEach(function(l){for(var i=l.length-1;i>0;i--){var j=zufall(i+1),x=l[i];l[i]=l[j];l[j]=x}});
  var G={n:(alt.n||0)+1,runde:(alt.runde||0)+1,phase:'bereit',sek:[45,60,90].indexOf(cfg.sek)>=0?cfg.sek:60,runden:cfg.runden>=1&&cfg.runden<=8?cfg.runden:4,kat:_w.KARTEN[cfg.kat]?cfg.kat:'',
    teams:t,punkte:[0,0],zug:0,dran:zufall(2),erkl:null,gemacht:{},nr:0,karte:null,log:[],frei:WEITER,sieger:-1,grund:'',ende:0};
  G.erkl=waehle(G);
  return G;
}
/* Punkte aus den Karten dieses Zugs: richtig zählt für die Erklärenden, verboten für die anderen */
function zugPunkte(G){
  var p=[0,0];G.log.forEach(function(e){if(e.r==='richtig')p[G.dran]++;else if(e.r==='tabu')p[1-G.dran]++});return p;
}
function zugEnde(G){
  if(G.karte){G.log.push({w:G.karte.w,r:'weg'});G.karte=null}
  geh(G,'bilanz');
}
function schluss(G,grund){
  G.grund=grund||'';G.karte=null;
  G.sieger=grund||G.punkte[0]===G.punkte[1]?-1:G.punkte[0]>G.punkte[1]?0:1;
  geh(G,'ende');
}
function naechster(G){
  var p=zugPunkte(G);G.punkte[0]+=p[0];G.punkte[1]+=p[1];G.gemacht[G.erkl]=(G.gemacht[G.erkl]||0)+1;G.zug++;
  if(G.zug>=G.runden*2)return schluss(G);
  G.log=[];G.dran=1-G.dran;G.erkl=waehle(G);geh(G,'bereit');
}
/* gibt true zurück, wenn die Aktion gültig war. a.c = für welche Karte der Tipp gemeint war */
function act(G,id,a,chef){
  var team=G.teams[0].indexOf(id)>=0?0:G.teams[1].indexOf(id)>=0?1:-1,gegner=team===1-G.dran,erkl=id===G.erkl;
  if(a.t==='skip'){
    if(!chef)return false;
    if(G.phase==='bereit'){G.erkl=waehle(G,null,G.erkl);G.n++;return true}
    if(G.phase==='zug'){zugEnde(G);return true}
    return false;
  }
  if(G.phase==='bereit'){
    if(a.t!=='los'||!erkl)return false;
    G.log=[];G.frei=WEITER;geh(G,'zug',G.sek);ziehe(G);return true;
  }
  if(G.phase==='zug'){
    if(a.c!==G.nr)return false;
    var r=a.t==='richtig'&&erkl?'richtig':a.t==='weiter'&&erkl&&G.frei>0?'weg':a.t==='tabu'&&(gegner||erkl)?'tabu':'';
    if(!r)return false;
    if(r==='weg')G.frei--;
    G.log.push({w:G.karte.w,r:r});ziehe(G);return true;
  }
  if(G.phase==='bilanz'){
    if(!gegner&&!chef)return false;
    if(a.t==='setze'){if(!G.log[a.i]||ERGEBNIS.indexOf(a.r)<0)return false;G.log[a.i].r=a.r;return true}
    if(a.t==='fertig'){naechster(G);return true}
  }
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase==='ende')return false;
  var anders=false;
  G.teams=G.teams.map(function(l){var n=l.filter(function(i){return spieler.indexOf(i)>=0});if(n.length!==l.length)anders=true;return n});
  /* Nachzügler kommen ins kleinere Team */
  spieler.forEach(function(i){if(G.teams[0].indexOf(i)<0&&G.teams[1].indexOf(i)<0&&da.indexOf(i)>=0){G.teams[G.teams[1].length<G.teams[0].length?1:0].push(i);anders=true}});
  if(G.teams[0].length+G.teams[1].length<4){schluss(G,'weg');return true}
  if(ausgleich(G.teams,G.erkl))anders=true;
  if(G.phase!=='bilanz'&&G.teams[G.dran].indexOf(G.erkl)<0){
    /* wer erklärt, ist gegangen: der Zug endet, die Punkte bis hierher bleiben */
    if(G.phase==='zug'){zugEnde(G);return true}
    G.erkl=waehle(G,da);anders=true;
  }
  if(anders)G.n++;
  return anders;
}
function zeit(G){if(G.phase==='zug')zugEnde(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,teamsVon:teamsVon,zugPunkte:zugPunkte,stapel:stapel};
