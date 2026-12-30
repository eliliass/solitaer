/* Werwölfe: reine Spiellogik, ohne Anzeige. Das Handy leitet das Spiel.
   Phasen: karte (jeder liest seine Rolle), nacht (alle tippen jemanden an), morgen, tag, wahl, urteil,
   jaeger (letzter Schuss), schuss, ende */
var _ww=typeof require!=='undefined'?require('./wolf-worte.js'):{ROLLEN:ROLLEN,DOERFER:DOERFER,SAETZE:SAETZE};
function wMisch(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function wEins(a){return a[Math.floor(Math.random()*a.length)]}
/* Wer ist bei wie vielen dabei? Der Narr ersetzt einen Dorfbewohner, sonst den Jäger */
var BESETZUNG={5:['wolf','seher','wache','dorf','dorf'],6:['wolf','seher','wache','jaeger','dorf','dorf'],
  7:['wolf','wolf','seher','wache','gift','jaeger','dorf'],8:['wolf','wolf','seher','wache','gift','jaeger','dorf','dorf']};
function besetzung(n,narr){
  var l=(BESETZUNG[Math.max(5,Math.min(8,n))]).slice();
  if(narr&&n>=6){var i=l.lastIndexOf('dorf');if(i<0)i=l.indexOf('jaeger');l[i]='narr'}
  return l;
}
/* Sätze und Dorfnamen: erst wenn alle dran waren, kommt einer wieder */
function satz(G,art){
  var l=art==='dorfname'?_ww.DOERFER:_ww.SAETZE[art],war=G.war[art]||(G.war[art]=[]),f=l.filter(function(x,i){return war.indexOf(i)<0});
  if(!f.length){war.splice(0,war.length);f=l.slice()}
  var s=wEins(f);war.push(l.indexOf(s));return s;
}
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function neu(cfg,ids,alt){
  alt=alt||{};var rollen=wMisch(besetzung(ids.length,cfg.narr));
  var G={n:(alt.n||0)+1,runde:(alt.runde||0)+1,phase:'karte',dabei:wMisch(ids),rolle:{},tot:{},auf:cfg.auf!==false,redezeit:+cfg.zeit||0,
    nr:0,ziel:{},bereit:{},stimme:{},gesehen:{},zuletzt:'',gift:true,opfer:[],raus:'',jaeger:'',offen:'',schuss:'',weiter:'',chronik:[],
    sieg:'',grund:'',plus:{},punkte:alt.punkte||{},war:alt.war||{},dorf:'',spruch:'',ende:0};
  G.dabei.forEach(function(i,k){G.rolle[i]=rollen[k]});
  G.dorf=satz(G,'dorfname');
  return G;
}
function lebt(G,id){return G.dabei.indexOf(id)>=0&&!G.tot[id]}
function lebende(G){return G.dabei.filter(function(i){return !G.tot[i]})}
function istWolf(G,id){return G.rolle[id]==='wolf'}
function werHat(G,r){return lebende(G).filter(function(i){return G.rolle[i]===r})[0]}
function nachDa(G,da){return lebende(G).filter(function(i){return da.indexOf(i)>=0})}
function noetig(G,da){return Math.floor(nachDa(G,da).length/2)+1}
function siegPruefen(G){
  var w=0,r=0;lebende(G).forEach(function(i){if(istWolf(G,i))w++;else r++});
  return !w?'dorf':w>=r?'wolf':'';
}
function fertig(G,sieg,grund){
  G.sieg=sieg;G.grund=grund||'';G.plus={};G.offen='';
  if(sieg)G.dabei.forEach(function(i){
    var r=G.rolle[i],p=0,am=!G.tot[i];
    if(sieg==='narr')p=r==='narr'?4:0;
    else if(sieg==='wolf')p=r==='wolf'?3+(am?1:0):0;
    else p=r!=='wolf'&&r!=='narr'?2+(am?1:0):0;
    G.plus[i]=p;G.punkte[i]=(G.punkte[i]||0)+p;
  });
  geh(G,'ende');
}
/* jemand stirbt. Der Jäger merkt sich seinen Schuss */
function stirbt(G,id,wie){
  if(!lebt(G,id))return false;
  G.tot[id]={wie:wie,nr:G.nr};delete G.ziel[id];delete G.stimme[id];
  if(G.rolle[id]==='jaeger'&&wie!=='weg')G.offen=id;
  return true;
}
function nacht(G){G.nr++;G.ziel={};G.opfer=[];G.spruch=satz(G,'nacht');geh(G,'nacht')}
function tag(G){G.stimme={};G.raus='';G.spruch=satz(G,'tag');geh(G,'tag',G.redezeit)}
/* nach einem Tod: erst der Jäger, dann nachsehen ob es vorbei ist */
function nachTod(G,weiter){
  var s=siegPruefen(G);
  if(G.offen&&s!=='dorf'){G.jaeger=G.offen;G.offen='';G.weiter=weiter;G.schuss='';geh(G,'jaeger',40);return}
  if(s)return fertig(G,s);
  if(weiter==='nacht')nacht(G);else tag(G);
}
/* Die Nacht wird ausgewertet. Ungültige Tipps zählen einfach nicht, damit am Bildschirm niemand auffällt */
function auswerten(G){
  var z={},best=0,l=lebende(G),opfer='',schutz='',g,t;
  l.forEach(function(i){t=G.ziel[i];if(istWolf(G,i)&&t&&lebt(G,t)&&!istWolf(G,t)){z[t]=(z[t]||0)+1;best=Math.max(best,z[t])}});
  if(best)opfer=wEins(Object.keys(z).filter(function(i){return z[i]===best}));
  g=werHat(G,'wache');if(g){t=G.ziel[g];if(t&&lebt(G,t)&&t!==G.zuletzt)schutz=t}
  G.zuletzt=schutz;
  g=werHat(G,'seher');if(g){t=G.ziel[g];if(t&&t!==g&&lebt(G,t))G.gesehen[t]=istWolf(G,t)?1:0}
  var gift='';g=werHat(G,'gift');if(g&&G.gift){t=G.ziel[g];if(t&&t!==g&&lebt(G,t)){gift=t;G.gift=false}}
  G.opfer=[];
  if(opfer&&opfer!==schutz&&stirbt(G,opfer,'wolf'))G.opfer.push(opfer);
  if(gift&&stirbt(G,gift,'gift'))G.opfer.push(gift);
  G.opfer=wMisch(G.opfer);
  G.chronik.push({nr:G.nr,zeit:'nacht',wer:G.opfer.slice()});
  G.spruch=satz(G,G.opfer.length?'tod':'ruhe');
  geh(G,'morgen',G.opfer.length?8:6);
}
function zaehlen(G){
  var z={},b=0,t;Object.keys(G.stimme).forEach(function(i){var w=G.stimme[i];z[w]=(z[w]||0)+1;b=Math.max(b,z[w])});
  t=Object.keys(z).filter(function(i){return z[i]===b});
  G.raus=t.length===1&&t[0]!=='-'?t[0]:'';
  geh(G,'urteil',8);
}
function urteilen(G){
  var r=G.raus;G.chronik.push({nr:G.nr,zeit:'tag',wer:r?[r]:[]});
  if(r)stirbt(G,r,'dorf');
  if(r&&G.rolle[r]==='narr')return fertig(G,'narr');
  nachTod(G,'nacht');
}
function schiessen(G,wen){
  G.schuss=wen&&stirbt(G,wen,'schuss')?wen:'';
  if(G.schuss)G.chronik.push({nr:G.nr,zeit:'schuss',wer:[G.schuss]});
  geh(G,'schuss',6);
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  var p=G.phase;
  if(a.t==='skip'){
    if(!chef)return false;
    if(p==='karte')nacht(G);else if(p==='nacht')auswerten(G);else if(p==='tag')geh(G,'wahl');else if(p==='wahl')zaehlen(G);else if(p==='jaeger')schiessen(G,'');else return false;
    return true;
  }
  if(G.dabei.indexOf(id)<0)return false;
  if(p==='jaeger'){if(a.t!=='schuss'||id!==G.jaeger||!lebt(G,a.w))return false;schiessen(G,a.w);return true}
  if(p==='karte'){if(a.t!=='bereit')return false;G.bereit[id]=1;return true}
  if(!lebt(G,id))return false;
  if(p==='nacht'&&a.t==='ziel'&&lebt(G,a.w)){G.ziel[id]=a.w;return true}
  if(p==='nacht'&&a.t==='bereit'){if(!G.ziel[id])return false;G.bereit[id]=1;return true}
  if(p==='tag'&&a.t==='bereit'){if(a.an===false)delete G.bereit[id];else G.bereit[id]=1;return true}
  if(p==='wahl'&&a.t==='wahl'&&a.w!==id&&(a.w==='-'||lebt(G,a.w))){G.stimme[id]=a.w;return true}
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase==='ende')return false;
  var fort=lebende(G).filter(function(i){return spieler.indexOf(i)<0});
  if(fort.length){
    if(G.phase==='karte'){fertig(G,'','weg');return true}
    fort.forEach(function(i){stirbt(G,i,'weg');Object.keys(G.stimme).forEach(function(k){if(G.stimme[k]===i)delete G.stimme[k]})});
    if(fort.indexOf(G.raus)>=0)G.raus='';
    var s=siegPruefen(G);if(s&&!(G.offen&&s!=='dorf'))fertig(G,s);else G.n++; /* Bildschirm neu aufbauen */
    return true;
  }
  if(G.phase==='jaeger'){if(spieler.indexOf(G.jaeger)<0){schiessen(G,'');return true}return false}
  if(G.phase==='karte'){
    var alle=G.dabei.filter(function(i){return da.indexOf(i)>=0});
    if(alle.length&&alle.every(function(i){return G.bereit[i]})){nacht(G);return true}
    return false;
  }
  var l=nachDa(G,da);if(!l.length)return false;
  if(G.phase==='nacht'&&l.every(function(i){return G.bereit[i]})){auswerten(G);return true}
  if(G.phase==='tag'&&l.filter(function(i){return G.bereit[i]}).length>=noetig(G,da)){geh(G,'wahl');return true}
  if(G.phase==='wahl'&&l.every(function(i){return G.stimme[i]})){zaehlen(G);return true}
  return false;
}
function zeit(G){
  var p=G.phase;
  if(p==='morgen')nachTod(G,'tag');else if(p==='tag')geh(G,'wahl');else if(p==='urteil')urteilen(G);else if(p==='jaeger')schiessen(G,'');else if(p==='schuss')nachTod(G,G.weiter);
}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,besetzung:besetzung,lebt:lebt,lebende:lebende,siegPruefen:siegPruefen,auswerten:auswerten};
