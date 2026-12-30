/* Stadt Land Fluss: reine Spiellogik, ohne Anzeige.
   Phasen: start (Buchstabe fällt), schreiben, sammeln (nach dem Stopp), pruefen (Kategorie für Kategorie), zwischen, ende.
   Was jemand tippt, bleibt bis zum Stopp auf seinem Gerät und steht vorher nicht im Spielstand. */
var KATS={stadt:'Stadt',land:'Land',fluss:'Fluss',name:'Vorname',tier:'Tier',beruf:'Beruf',pflanze:'Pflanze',essen:'Essen',trinken:'Getränk',promi:'Promi',film:'Film oder Serie',musik:'Band oder Lied',
  marke:'Marke',sport:'Sportart',ding:'Gegenstand',kleid:'Kleidung',fahrzeug:'Fahrzeug',suess:'Süßigkeit',instrument:'Instrument',urlaub:'Urlaubsziel',schule:'Im Schulranzen',markt:'Im Supermarkt',
  spiel:'Videospiel',spitz:'Kosename',kraft:'Superkraft',ausrede:'Ausrede',hobby:'Hobby',nervt:'Das nervt',geschenk:'Schlechtes Geschenk',insel:'Auf einsame Insel'};
var LEICHT='ABDEFGHIJKLMNOPRSTUVWZ',SCHWER='CQXY',KMAX=8,WMAX=24,ZEITEN=[0,60,120,180],RUNDEN=[3,5,8],DAUER={start:3200,sammeln:2600,warten:4000,pruefen:60000,zwischen:30000};
function zufall(n){return Math.floor(Math.random()*n)}
/* die gewählten Kategorien als Namen: erst die festen in ihrer Reihenfolge, dann die eigenen */
function eigeneListe(s){return String(s||'').split('|').map(katName).filter(function(x,i,l){return x&&l.indexOf(x)===i})}
function katName(s){return String(s||'').replace(/[^\p{L}\p{N} .\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,22)}
function kategorien(cfg){
  var l=Object.keys(KATS).filter(function(k){return cfg['kat_'+k]}).map(function(k){return KATS[k]});
  l=l.concat(eigeneListe(cfg.eigene).filter(function(x){return l.indexOf(x)<0})).slice(0,KMAX);
  return l.length?l:['Stadt','Land','Fluss'];
}
/* ---------- Wörter prüfen ---------- */
function saeubere(s){return String(typeof s==='string'?s:'').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,WMAX).trim()}
function anfang(s){var c=String(s).replace(/^[^\p{L}\p{N}]+/u,'').charAt(0);return c.normalize?c.normalize('NFD').charAt(0).toUpperCase():c.toUpperCase()}
function ohneArtikel(s){return String(s).replace(/^(der|die|das|ein|eine) +(?=\S)/i,'')}
/* mindestens zwei Buchstaben und der richtige am Anfang. Ä zählt wie A, ein Artikel davor stört nicht */
function passt(w,b){w=saeubere(w);return (w.match(/\p{L}/gu)||[]).length>=2&&(anfang(w)===b||anfang(ohneArtikel(w))===b)}
/* gleiche Antwort trotz Schreibweise: Köln = koeln, „der Rhein“ = Rhein */
function gleich(w){return ohneArtikel(saeubere(w)).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'')}
function blattVon(G,w){return G.kats.map(function(k,i){return saeubere(Array.isArray(w)?w[i]:'')})}
function voll(G,w){return G.kats.filter(function(k,i){return passt(w[i]||'',G.b)}).length}
/* Wertung der Kategorie i. da = wer gerade abstimmen kann.
   Allein eine Antwort: 20, eigene Antwort: 10, doppelte: 5, ungültig: 0 */
function werte(G,i,da){
  var r={},zahl={},n=0;
  G.dabei.forEach(function(id){
    var w=(G.w[id]||[])[i]||'',ok=passt(w,G.b),waehler=G.dabei.filter(function(x){return x!==id&&da.indexOf(x)>=0}),
      gegen=Object.keys(G.veto[id]||{}).filter(function(x){return waehler.indexOf(x)>=0}),raus=ok&&gegen.length*2>waehler.length;
    r[id]={wort:w,passt:ok,gegen:gegen,raus:raus,gilt:ok&&!raus,doppelt:false,p:0};
    if(ok&&!raus){var k=gleich(w);r[id].k=k;zahl[k]=(zahl[k]||0)+1;n++}
  });
  G.dabei.forEach(function(id){var x=r[id];if(!x.gilt)return;x.doppelt=zahl[x.k]>1;x.p=n===1?20:x.doppelt?5:10});
  return r;
}
/* ---------- Ablauf ---------- */
function geh(G,p,ms){G.phase=p;G.n++;G.bereit={};G.ende=ms?Date.now()+ms:0}
/* war = die letzten Buchstaben, keiner kommt so schnell wieder */
function buchstabe(G){
  var alle=LEICHT+(G.schwer?SCHWER:''),frei=alle.split('').filter(function(c){return G.war.slice(-Math.floor(alle.length*.7)).indexOf(c)<0});
  var c=frei[zufall(frei.length)];G.war=G.war.concat(c).slice(-24);return c;
}
function runde(G){
  G.b=buchstabe(G);G.w={};G.voll={};G.veto={};G.seq={};G.plus={};G.stopper=null;G.k=0;G.extra=0;
  geh(G,'start',DAUER.start);
}
function neu(cfg,ids,alt){
  alt=alt||{};
  var G={n:alt.n||0,runde:(alt.runde||0)+1,nr:1,von:RUNDEN.indexOf(cfg.runden)>=0?cfg.runden:5,sek:ZEITEN.indexOf(cfg.zeit)>=0?cfg.zeit:120,schwer:cfg.schwer===true,
    kats:kategorien(cfg),dabei:ids.slice(),hier:ids.slice(),war:alt.war||[],punkte:{},bereit:{},grund:''};
  ids.forEach(function(i){G.punkte[i]=0});runde(G);return G;
}
function stoppen(G,wer){G.stopper=wer;G.extra=0;geh(G,'sammeln',DAUER.sammeln)}
function pruefStart(G){G.k=0;G.veto={};G.seq={};G.plus={};geh(G,'pruefen',DAUER.pruefen)}
function naechsteKat(G){
  var r=werte(G,G.k,G.hier);G.dabei.forEach(function(i){G.plus[i]=(G.plus[i]||0)+r[i].p;G.punkte[i]=(G.punkte[i]||0)+r[i].p});
  G.k++;G.veto={};G.seq={};
  if(G.k<G.kats.length)geh(G,'pruefen',DAUER.pruefen);else if(G.nr<G.von)geh(G,'zwischen',DAUER.zwischen);else geh(G,'ende');
}
function naechsteRunde(G){
  G.nr++;
  /* wer dazugekommen ist, spielt ab jetzt mit */
  G.hier.forEach(function(i){if(G.dabei.indexOf(i)<0){G.dabei.push(i);if(G.punkte[i]===undefined)G.punkte[i]=0}});
  runde(G);
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  if(a.t==='skip'){
    if(!chef)return false;
    if(G.phase==='schreiben')stoppen(G,null);else if(G.phase==='sammeln')pruefStart(G);else if(G.phase==='pruefen')naechsteKat(G);else if(G.phase==='zwischen')naechsteRunde(G);else return false;
    return true;
  }
  if(G.dabei.indexOf(id)<0)return false;
  if(a.t==='voll'&&G.phase==='schreiben'&&a.z>=0&&a.z<=G.kats.length&&a.z%1===0){G.voll[id]=a.z;return true}
  if(a.t==='stopp'&&G.phase==='schreiben'){
    var w=blattVon(G,a.w);if(voll(G,w)<G.kats.length)return false;
    G.w[id]=w;G.voll[id]=G.kats.length;stoppen(G,id);return true;
  }
  /* auch wer beim Stopp kurz weg war, darf bei der ersten Kategorie noch abgeben */
  if(a.t==='abgabe'&&(G.phase==='sammeln'||G.phase==='pruefen'&&G.k===0)){if(G.w[id])return false;G.w[id]=blattVon(G,a.w);return true}
  if(a.t==='veto'&&G.phase==='pruefen'&&a.w!==id&&G.dabei.indexOf(a.w)>=0){
    /* a.s = Reihenfolge: ein verspätet wiederholter Tipp überschreibt keinen neueren */
    var s=a.w+'>'+id;if(a.s<=(G.seq[s]||0))return false;G.seq[s]=+a.s||0;
    if(a.an){(G.veto[a.w]||(G.veto[a.w]={}))[id]=1}else if(G.veto[a.w])delete G.veto[a.w][id];
    return true;
  }
  if(a.t==='bereit'&&(G.phase==='pruefen'||G.phase==='zwischen')){G.bereit[id]=1;return true}
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  G.hier=da.slice();
  if(G.phase==='ende')return false;
  if(G.dabei.filter(function(i){return spieler.indexOf(i)>=0}).length<2){G.grund='weg';geh(G,'ende');return true}
  var l=G.dabei.filter(function(i){return da.indexOf(i)>=0});if(!l.length)return false;
  if(G.phase==='sammeln'&&G.extra&&l.every(function(i){return G.w[i]})){pruefStart(G);return true}
  if((G.phase==='pruefen'||G.phase==='zwischen')&&l.every(function(i){return G.bereit[i]})){if(G.phase==='pruefen')naechsteKat(G);else naechsteRunde(G);return true}
  return false;
}
function zeit(G){
  if(G.phase==='start')geh(G,'schreiben',G.sek*1000);
  else if(G.phase==='schreiben')stoppen(G,null);
  else if(G.phase==='sammeln'){
    /* fehlt noch ein Blatt, wird einmal etwas länger gewartet */
    if(!G.extra&&G.dabei.some(function(i){return G.hier.indexOf(i)>=0&&!G.w[i]})){G.extra=1;G.ende=Date.now()+DAUER.warten}else pruefStart(G);
  }
  else if(G.phase==='pruefen')naechsteKat(G);
  else if(G.phase==='zwischen')naechsteRunde(G);
}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,werte:werte,passt:passt,gleich:gleich,saeubere:saeubere,voll:voll,kategorien:kategorien,KATS:KATS,LEICHT:LEICHT,SCHWER:SCHWER};
