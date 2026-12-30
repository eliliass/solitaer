/* Wer bin ich: reine Spiellogik, ohne Anzeige.
   'frage' = jeder hat ein Handy an der Stirn: start, gleich, spiel, ende
   'tempo' = reihum auf Zeit, ein Handy reicht: bereit, gleich, stirn, bilanz, ende */
var _wb=typeof require!=='undefined'?require('./werbin-worte.js'):{BEGRIFFE:BEGRIFFE};
var GLEICH=4;
function misch(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* ---------- Was schon dran war: bleibt auf dem Gerät, egal in welchem Raum. Älteste zuerst ---------- */
var _war=null;
function gesehen(){if(!_war){try{_war=JSON.parse(localStorage.getItem('werbin_war')||'[]')}catch(e){_war=[]}if(!Array.isArray(_war))_war=[]}return _war}
function merken(w){var l=gesehen(),i=l.indexOf(w);if(i>=0)l.splice(i,1);l.push(w);if(l.length>4000)l.splice(0,l.length-4000);try{localStorage.setItem('werbin_war',JSON.stringify(l))}catch(e){}}
/* ein Begriff, der zuletzt noch nicht dran war. kat = Thema oder '' für gemischt */
function zieh(kat){
  var B=_wb.BEGRIFFE,K=B[kat]?[kat]:Object.keys(B),alle=[],war={},l=gesehen(),i;
  for(i=0;i<l.length;i++)war[l[i]]=i+1;
  K.forEach(function(k){B[k].forEach(function(w){alle.push({w:w,k:k})})});
  var neu=alle.filter(function(x){return !war[x.w]});
  /* alles schon gesehen: aus dem, was am längsten her ist */
  if(!neu.length)neu=alle.sort(function(a,b){return war[a.w]-war[b.w]}).slice(0,Math.ceil(alle.length/3));
  var x=neu[Math.floor(Math.random()*neu.length)];merken(x.w);return x;
}
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
/* Namen für das Spiel an einem Handy: aus dem Feld, sonst "Person 1, 2, ..." */
function namenListe(cfg){
  var l=String(cfg.namen||'').split(/[,;\n]/).map(function(s){return s.replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}).filter(Boolean).slice(0,8);
  if(l.length>1)return l;
  var n=Math.max(2,Math.min(8,cfg.leute||3)),r=[];for(var i=0;i<n;i++)r.push(i===0&&l[0]?l[0]:'Person '+(i+1));return r;
}
function neu(cfg,ids,alt){
  alt=alt||{};var m=cfg.modus==='tempo'?'tempo':'frage',kat=_wb.BEGRIFFE[cfg.kat]?cfg.kat:'';
  var G={modus:m,n:(alt.n||0)+1,runde:(alt.runde||0)+1,phase:'',kat:kat,zug:0,dran:0,dabei:ids.slice(),reihe:[],punkte:{},plus:{},bereit:{},namen:{},ende:0};
  if(alt.modus===m&&alt.punkte)for(var p in alt.punkte)G.punkte[p]=alt.punkte[p];
  if(m==='frage'){
    G.reihe=misch(ids);G.wort={};G.thema={};G.fertig={};G.nein={};G.platz=[];G.von=ids.length;
    ids.forEach(function(i){var x=zieh(kat);G.wort[i]=x.w;G.thema[i]=x.k;G.nein[i]=0;if(G.punkte[i]===undefined)G.punkte[i]=0});
    G.phase='start';if(ids.length<2){G.phase='ende';G.grund='weg'}
  }else{
    G.sek=cfg.sek===90||cfg.sek===120?cfg.sek:60;G.lauf=[];G.begriff=null;G.rundeP={};
    if(ids.length>1){var v=(G.runde-1)%ids.length;G.reihe=ids.slice(v).concat(ids.slice(0,v))}
    else{G.virtuell=true;namenListe(cfg).forEach(function(n,i){G.reihe.push('p'+(i+1));G.namen['p'+(i+1)]=n})}
    G.reihe.forEach(function(i){if(G.punkte[i]===undefined)G.punkte[i]=0});
    G.phase='bereit';
  }
  return G;
}
/* ---------- Klassisch ---------- */
function offen(G){return G.reihe.filter(function(i){return !G.fertig[i]})}
/* wer nach dem jetzigen dran ist; da = bevorzugt nur Verbundene */
function naechsterPlatz(G,von,da){
  var n=G.reihe.length,i,j,x;
  for(i=0;i<n;i++){j=(von+i)%n;x=G.reihe[j];if(!G.fertig[x]&&(!da||da.indexOf(x)>=0))return j}
  return -1;
}
function weiterFrage(G){var j=naechsterPlatz(G,G.dran+1);if(j>=0)G.dran=j;G.zug++}
function schlussFrage(G,grund){
  G.plus={};G.grund=grund||'';
  G.dabei.forEach(function(i){var p=G.fertig[i]>0?G.von-G.fertig[i]+1:0;G.plus[i]=p;G.punkte[i]=(G.punkte[i]||0)+p});
  geh(G,'ende');
}
/* ---------- Auf Zeit ---------- */
function bilanz(G){G.begriff=null;var n=G.lauf.filter(function(x){return x.ok}).length,i=G.reihe[G.dran];G.plus={};G.plus[i]=n;G.rundeP[i]=n;G.punkte[i]=(G.punkte[i]||0)+n;geh(G,'bilanz')}
function naechste(G){G.dran++;G.lauf=[];G.begriff=null;if(G.dran>=G.reihe.length){G.dran=0;G.plus=G.rundeP;geh(G,'ende')}else geh(G,'bereit')}
function neuerBegriff(G){var x=zieh(G.kat);G.begriff=x.w;G.thema=x.k;G.zug++}

/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  var drin=G.dabei.indexOf(id)>=0;
  if(G.modus==='frage'){
    if(G.phase==='start'){
      if(a.t==='bereit'&&drin){G.bereit[id]=1;return true}
      if(a.t==='skip'&&chef){geh(G,'gleich',GLEICH);return true}
      return false;
    }
    if(G.phase!=='spiel')return false;
    if(a.t==='schluss'&&chef){schlussFrage(G,'abbruch');return true}
    if(!drin||G.fertig[id])return false;
    var dran=G.reihe[G.dran];
    if(a.t==='auf'){G.fertig[id]=-1;if(id===dran)weiterFrage(G);if(!offen(G).length)schlussFrage(G);return true}
    if(a.z!==G.zug||id!==dran)return false;
    if(a.t==='nein'){G.nein[id]++;weiterFrage(G);return true}
    if(a.t==='erraten'){G.platz.push(id);G.fertig[id]=G.platz.length;weiterFrage(G);if(!offen(G).length)schlussFrage(G);return true}
    return false;
  }
  var wer=G.reihe[G.dran],darf=chef||id===wer;
  if(G.phase==='bereit'){
    if(a.t==='los'&&drin&&darf){geh(G,'gleich',GLEICH);return true}
    if(a.t==='skip'&&chef){naechste(G);return true}
  }else if(G.phase==='stirn'){
    if((a.t==='richtig'||a.t==='passe')&&drin&&a.z===G.zug){G.lauf.push({w:G.begriff,ok:a.t==='richtig'});neuerBegriff(G);return true}
    if(a.t==='schluss'&&darf){bilanz(G);return true}
  }else if(G.phase==='bilanz'){
    if(a.t==='weiter'&&darf){naechste(G);return true}
    /* Verklickt: in der Bilanz lässt sich jeder Begriff umschalten */
    if(a.t==='dreh'&&darf&&G.lauf[a.i]){var x=G.lauf[a.i],p=x.ok?-1:1;x.ok=!x.ok;G.punkte[wer]+=p;G.plus[wer]+=p;G.rundeP[wer]+=p;return true}
  }
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase==='ende')return false;
  var fort=G.reihe.filter(function(i){return !G.virtuell&&spieler.indexOf(i)<0});
  if(G.modus==='frage'){
    if(fort.length){
      var dran=G.reihe[G.dran],vor=G.reihe.slice(0,G.dran).filter(function(i){return fort.indexOf(i)<0}).length;
      G.reihe=G.reihe.filter(function(i){return fort.indexOf(i)<0});G.dabei=G.dabei.filter(function(i){return fort.indexOf(i)<0});
      G.dran=G.reihe.length?vor%G.reihe.length:0;if(fort.indexOf(dran)>=0)G.zug++;
      if(G.reihe.length<2){schlussFrage(G,'weg');return true}
      return true;
    }
    var l=G.dabei.filter(function(i){return da.indexOf(i)>=0});
    if(G.phase==='start'&&l.length&&l.every(function(i){return G.bereit[i]})){geh(G,'gleich',GLEICH);return true}
    if(G.phase==='spiel'){
      if(!offen(G).length){schlussFrage(G);return true}
      /* wer fertig oder gerade weg ist, wird übersprungen */
      var j=naechsterPlatz(G,G.dran,da);if(j>=0&&j!==G.dran){G.dran=j;G.zug++;return true}
    }
    return false;
  }
  if(fort.length){
    var jetzt=G.reihe[G.dran],davor=G.reihe.slice(0,G.dran).filter(function(i){return fort.indexOf(i)<0}).length;
    G.reihe=G.reihe.filter(function(i){return fort.indexOf(i)<0});G.dabei=G.dabei.filter(function(i){return fort.indexOf(i)<0});G.dran=davor;
    if(fort.indexOf(jetzt)>=0){G.lauf=[];G.begriff=null;G.plus={};if(G.dran>=G.reihe.length){G.dran=0;G.plus=G.rundeP;geh(G,'ende')}else geh(G,'bereit')}
    return true;
  }
  return false;
}
function zeit(G){
  if(G.phase==='gleich'){if(G.modus==='frage')geh(G,'spiel');else{G.lauf=[];neuerBegriff(G);geh(G,'stirn',G.sek)}}
  else if(G.phase==='stirn')bilanz(G);
}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,zieh:zieh,merken:merken,gesehen:gesehen,namenListe:namenListe};
