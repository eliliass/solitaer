/* Kritzel: reine Spiellogik, ohne Anzeige. Einer zeichnet, die anderen raten.
   Phasen je Zug: wahl (Wort aussuchen), malen, auf (Auflösung). Am Schluss: ende.
   Die Striche stehen NICHT im Spielstand, sie laufen direkt von Handy zu Handy. */
var _k=typeof require!=='undefined'?require('./kritzel-worte.js'):{KRITZEL:KRITZEL};
var WAHLZEIT=15,AUFZEIT=7;
function misch(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function eins(a){return a[Math.floor(Math.random()*a.length)]}
/* was schon zur Wahl stand, bleibt auf dem Gerät, egal in welchem Raum */
var _war=[];
function gemerkt(){try{var w=JSON.parse(localStorage.getItem('kri_war')||'[]');return Array.isArray(w)?w:[]}catch(e){return _war}}
function merken(w){_war=w.slice(-700);try{localStorage.setItem('kri_war',JSON.stringify(_war))}catch(e){}}
function frisch(l,war){var f=l.filter(function(x){return war.indexOf(x)<0});return eins(f.length?f:l)}

/* ---------- Wörter vergleichen ---------- */
function norm(s){return String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'')}
function abstand(a,b){
  var z=[],i,j,v,t;for(j=0;j<=b.length;j++)z[j]=j;
  for(i=1;i<=a.length;i++){v=z[0];z[0]=i;for(j=1;j<=b.length;j++){t=z[j];z[j]=Math.min(z[j]+1,z[j-1]+1,v+(a[i-1]===b[j-1]?0:1));v=t}}
  return z[b.length];
}
/* 'ja' = richtig, 'nah' = knapp daneben oder das Wort steckt drin (den Text sieht dann nur der Tipper), '' = daneben */
function vergleiche(tipp,wort){
  var w=norm(wort),t=String(tipp).toLowerCase().trim(),g=norm(t),ohne=norm(t.replace(/^(der|die|das|ein|eine|einen|einem|einer)\s+/,''));
  if(!g)return '';
  if(g===w||ohne===w)return 'ja';
  var d=abstand(ohne,w);
  if((w.length>=4&&d<=1)||(w.length>=8&&d<=2))return 'nah';
  if(ohne.length>=4&&w.indexOf(ohne)>=0)return 'nah';
  if(w.length>=4&&g.indexOf(w)>=0)return 'nah';
  if(t.split(/[^a-z0-9äöüß]+/).some(function(x){return norm(x)===w}))return 'nah';
  return '';
}
/* Stellen, die im Lauf der Zeit aufgedeckt werden: höchstens zwei, nie mehr als ein Drittel */
function hilfen(wort){
  var l=[],i;for(i=0;i<wort.length;i++)if(/[a-zäöüß]/i.test(wort[i]))l.push(i);
  return misch(l).slice(0,Math.min(2,Math.floor(l.length/3)));
}
/* wie viele davon bei diesem Zeitrest (1 = gerade begonnen) schon offen sind */
function offen(rest){return rest<=.25?2:rest<=.5?1:0}

/* ---------- Ablauf ---------- */
function geh(G,p,sek){G.phase=p;G.n++;G.ende=sek?Date.now()+sek*1000:0}
function zugStart(G){
  var war=gemerkt();G.maler=G.dabei[G.pos];G.zid=Math.random().toString(36).slice(2,9);
  G.angebot=_k.KRITZEL.map(function(l){var w=frisch(l,war);war.push(w);return w});
  merken(war);G.wort='';G.stufe=0;G.hilfe=[];G.richtig={};G.tipps=[];G.schon={};G.plus={};G.grund='';
  geh(G,'wahl',WAHLZEIT);
}
function neu(cfg,ids,alt){
  alt=alt||{};
  var G={n:(alt.n||0)+1,runde:(alt.runde||0)+1,id:Math.random().toString(36).slice(2,9),dabei:misch(ids),pos:0,durch:1,
    max:[1,2,3].indexOf(+cfg.durch)>=0?+cfg.durch:2,sek:cfg.zeit>=20&&cfg.zeit<=180?+cfg.zeit:80,hilfeAn:cfg.hilfe!==false,punkte:{},nr:0,ende:0};
  G.dabei.forEach(function(i){G.punkte[i]=0});
  zugStart(G);return G;
}
function waehle(G,i){G.wort=G.angebot[i];G.stufe=i;G.hilfe=G.hilfeAn?hilfen(G.wort):[];geh(G,'malen',G.sek)}
/* Zug auswerten. Zeichner bekommt den Schnitt aller, die raten durften */
function aufdecken(G,grund){
  var sum=0,raten=Math.max(1,G.dabei.length-(G.dabei.indexOf(G.maler)>=0?1:0),Object.keys(G.richtig).length);
  Object.keys(G.richtig).forEach(function(i){G.plus[i]=G.richtig[i];sum+=G.richtig[i]});
  var m=Math.round(sum/raten/5)*5;
  if(m&&G.punkte[G.maler]!==undefined){G.plus[G.maler]=m;G.punkte[G.maler]+=m}
  G.grund=grund;geh(G,'auf',AUFZEIT);
}
function fertig(G){G.maler=null;geh(G,'ende')}
function weiter(G){
  G.pos++;if(G.pos>=G.dabei.length){G.pos=0;G.durch++}
  if(G.durch>G.max){G.durch=G.max;return fertig(G)}
  zugStart(G);
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  if(a.t==='skip'){
    if(!chef)return false;
    if(G.phase==='wahl'){G.wort=G.wort||'';aufdecken(G,'weiter')}else if(G.phase==='malen')aufdecken(G,'weiter');else if(G.phase==='auf')weiter(G);else return false;
    return true;
  }
  if(G.dabei.indexOf(id)<0)return false;
  if(a.t==='wort'){
    if(G.phase!=='wahl'||id!==G.maler||[0,1,2].indexOf(a.i)<0)return false;
    waehle(G,a.i);return true;
  }
  if(a.t==='tipp'){
    if(G.phase!=='malen'||id===G.maler||G.richtig[id]||typeof a.w!=='string')return false;
    var w=a.w.replace(/[<>&"]/g,'').trim().slice(0,30),k=norm(w);if(!k)return false;
    var s=G.schon[id]||(G.schon[id]=[]);if(s.indexOf(k)>=0)return false;s.push(k);if(s.length>8)s.shift();
    var art=vergleiche(w,G.wort);
    if(art==='ja'){
      var rest=Math.max(0,Math.min(1,(G.ende-Date.now())/(G.sek*1000)));
      var p=Math.round((40+60*rest+10*G.stufe+(Object.keys(G.richtig).length?0:10))/5)*5;
      G.richtig[id]=p;G.punkte[id]=(G.punkte[id]||0)+p;w='';
    }
    G.tipps.push({i:id,t:w,a:art,nr:++G.nr});if(G.tipps.length>5)G.tipps.shift();
    return true;
  }
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase==='ende')return false;
  var i,id;
  /* wer später dazukommt, reiht sich hinten ein */
  for(i=0;i<spieler.length;i++)if(G.dabei.indexOf(spieler[i])<0){id=spieler[i];G.dabei.push(id);if(G.punkte[id]===undefined)G.punkte[id]=0;return true}
  /* wer die Runde verlassen hat, fällt aus der Reihe */
  for(i=0;i<G.dabei.length;i++){
    id=G.dabei[i];if(spieler.indexOf(id)>=0)continue;
    var warMaler=id===G.maler;G.dabei.splice(i,1);if(i<=G.pos)G.pos--;
    delete G.richtig[id];
    if(G.dabei.length<2)fertig(G);else if(warMaler&&G.phase!=='auf')aufdecken(G,'weg');
    return true;
  }
  var l=G.dabei.filter(function(x){return da.indexOf(x)>=0});if(!l.length)return false;
  var malerDa=l.indexOf(G.maler)>=0;
  if(G.phase==='wahl'&&!malerDa){weiter(G);return true}
  if(G.phase==='malen'){
    if(!malerDa){aufdecken(G,'weg');return true}
    var r=l.filter(function(x){return x!==G.maler});
    if(r.length&&r.every(function(x){return G.richtig[x]})){aufdecken(G,'alle');return true}
  }
  return false;
}
function zeit(G){if(G.phase==='wahl')waehle(G,0);else if(G.phase==='malen')aufdecken(G,'zeit');else if(G.phase==='auf')weiter(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,vergleiche:vergleiche,norm:norm,offen:offen,hilfen:hilfen};
