/* Funkspruch: reine Spiellogik, ohne Anzeige.
   Phasen: teams (Seiten wählen), funk (Funker sendet), raten (Empfänger decken auf), ende.
   Felder auf dem Brett: 0 = Team Gold, 1 = Team Türkis, 2 = Rauschen, 3 = Störsender.
   Zwei Teams oder, bis drei Leute, gemeinsam gegen eine begrenzte Zahl Funksprüche.
   G.n wechselt nur mit dem Bild (teams, Spiel, ende), G.z mit jedem Zug: so bleibt das Brett stehen. */
var _fk=typeof require!=='undefined'?require('./funk-worte.js'):{FUNKWORTE:FUNKWORTE};
var FK={felder:20,duell:{anfang:7,zweite:6,rauschen:6,stoer:1},koop:{eigene:9,rauschen:9,stoer:2,funks:6}};
function fkMisch(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* klein, ohne Umlaute und Bindestriche: so fällt auch „Mäuse“ zu „Maus“ auf */
function fkNorm(s){return String(s).toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[^a-z]/g,'')}
/* steckt ein Wort im anderen? Ab vier Buchstaben überall, bei drei nur vorn oder hinten */
function fkAehnlich(x,y){
  var a=fkNorm(x),b=fkNorm(y),k=a.length<=b.length?a:b,l=k===a?b:a,p=l.indexOf(k);
  if(a===b)return true;
  if(k.length>=4)return p>=0;
  return k.length===3&&(p===0||l.slice(-3)===k);
}
/* '' = der Funkspruch ist erlaubt, sonst der Grund */
function fkPruefWort(w,G){
  w=String(w||'').trim();
  if(!w)return 'Gib ein Wort ein';
  if(/\s/.test(w))return 'Nur ein einziges Wort';
  if(!/^\p{L}+(-\p{L}+)*$/u.test(w))return 'Nur Buchstaben';
  if(w.length<2)return 'Zu kurz';
  if(w.length>24)return 'Zu lang';
  for(var i=0;i<G.worte.length;i++)if(!G.offen[i]&&fkAehnlich(w,G.worte[i]))return 'Zu nah an „'+G.worte[i]+'“';
  return '';
}
/* ---------- Wörter: was schon dran war, bleibt auf dem Gerät. Älteste zuerst ---------- */
var _fkWar=[];
function fkGemerkt(){try{var w=JSON.parse(localStorage.getItem('funk_war')||'[]');return Array.isArray(w)?w:[]}catch(e){return _fkWar}}
function fkMerken(neue){
  var w=fkGemerkt().filter(function(x){return neue.indexOf(x)<0}).concat(neue).slice(-_fk.FUNKWORTE.length);
  _fkWar=w;try{localStorage.setItem('funk_war',JSON.stringify(w))}catch(e){}
}
function fkWaehle(n){
  var war=fkGemerkt(),wann={},i;for(i=0;i<war.length;i++)wann[war[i]]=i+1;
  var l=fkMisch(_fk.FUNKWORTE.filter(function(w){return !wann[w]})).concat(_fk.FUNKWORTE.filter(function(w){return wann[w]}).sort(function(a,b){return wann[a]-wann[b]}));
  var r=[];
  for(i=0;i<l.length&&r.length<n;i++)if(!r.some(function(x){return fkAehnlich(x,l[i])}))r.push(l[i]);
  fkMerken(r);return fkMisch(r);
}
/* ---------- Leute ---------- */
function fkTeam(G,id){return G.koop?0:G.team[id]}
function fkLeute(G,t){return G.dabei.filter(function(i){return G.koop?t===0:G.team[i]===t})}
function fkRest(G,t){var n=0;for(var i=0;i<G.farbe.length;i++)if(G.farbe[i]===t&&!G.offen[i])n++;return n}
function fkDrin(G,id){return G.dabei.indexOf(id)>=0}
/* darf gerade aufdecken: im Team am Zug, aber nicht der Funker */
function fkRaet(G,id){return G.phase==='raten'&&fkDrin(G,id)&&fkTeam(G,id)===G.dran&&G.funker[G.dran]!==id}
function fkKleiner(G){return fkLeute2(G,0)<=fkLeute2(G,1)?0:1}
function fkLeute2(G,t){return G.dabei.filter(function(i){return G.team[i]===t}).length}
function fkDazu(G,id,t){G.dabei.push(id);if(t===0||t===1)G.team[id]=t;else if(G.team[id]!==0&&G.team[id]!==1)G.team[id]=fkKleiner(G)}
/* Jedes Team braucht einen Funker aus den eigenen Reihen */
function fkOrdne(G){
  if(G.phase==='teams')G.koop=G.wunsch==='koop'||G.dabei.length<4;
  [0,1].forEach(function(t){var l=fkLeute(G,t);if(l.indexOf(G.funker[t])<0){G.funker[t]=l.length?l[0]:null;if(G.funker[t]&&(G.phase==='funk'||G.phase==='raten'))G.kannte[G.funker[t]]=1}});
}
/* ---------- Ablauf ---------- */
function fkFrist(G){return G.sek?Date.now()+G.sek*1000:0}
function neu(cfg,ids,alt){
  alt=alt||{};
  var G={n:(alt.n||0)+1,z:(alt.z||0)+1,runde:(alt.runde||0)+1,phase:'teams',wunsch:cfg.modus==='koop'?'koop':'duell',koop:false,sek:cfg.uhr>0?+cfg.uhr:0,
    dabei:[],team:{},nr:{},funker:[null,null],kannte:{},worte:[],farbe:[],offen:[],dran:0,start:alt.start===0?1:alt.start===1?0:(Math.random()<.5?0:1),
    funks:0,max:FK.koop.funks,clue:null,frei:0,getippt:0,marke:{},letzt:null,log:[],sieger:null,grund:'',punkte:alt.punkte||{},tafel:alt.tafel||[0,0],ende:0};
  var vorher=alt.dabei||[],war=alt.team||{};
  vorher.filter(function(i){return ids.indexOf(i)>=0}).forEach(function(i){fkDazu(G,i,war[i])});
  fkMisch(ids.filter(function(i){return vorher.indexOf(i)<0})).forEach(function(i){fkDazu(G,i)});
  /* reihum: im nächsten Spiel funkt der Nächste */
  [0,1].forEach(function(t){
    var koop=G.wunsch==='koop'||G.dabei.length<4,l=G.dabei.filter(function(i){return koop?t===0:G.team[i]===t});
    var p=l.indexOf(alt.funker?alt.funker[t]:null);G.funker[t]=l.length?l[(p+1)%l.length]:null;
  });
  fkOrdne(G);return G;
}
/* geht es los? '' oder was noch fehlt */
function fkFehlt(G){
  if(G.dabei.length<2)return 'Ihr braucht mindestens zwei';
  if(!G.koop&&(fkLeute(G,0).length<2||fkLeute(G,1).length<2))return 'Jedes Team braucht mindestens zwei';
  return '';
}
function fkLos(G){
  var f=[],i,K=FK.koop,D=FK.duell;
  function dazu(t,n){while(n--)f.push(t)}
  if(G.koop){dazu(0,K.eigene);dazu(2,K.rauschen);dazu(3,K.stoer);G.dran=0}
  else{dazu(G.start,D.anfang);dazu(1-G.start,D.zweite);dazu(2,D.rauschen);dazu(3,D.stoer);G.dran=G.start}
  G.farbe=fkMisch(f);G.worte=fkWaehle(FK.felder);G.offen=[];for(i=0;i<FK.felder;i++)G.offen.push(0);
  G.phase='funk';G.n++;G.z++;G.kannte={};G.kannte[G.funker[0]]=1;if(!G.koop)G.kannte[G.funker[1]]=1;G.ende=fkFrist(G);
}
/* sieger: 0 oder 1, bei gemeinsam 0 = geschafft und -1 = verloren, null = abgebrochen */
function fkFertig(G,sieger,grund){
  G.phase='ende';G.n++;G.z++;G.sieger=sieger;G.grund=grund;G.ende=0;G.marke={};
  if(sieger===0||sieger===1){
    if(!G.koop)G.tafel[sieger]++;
    fkLeute(G,sieger).forEach(function(i){G.punkte[i]=(G.punkte[i]||0)+1});
  }
}
function fkWeiter(G){
  G.z++;G.clue=null;G.marke={};G.frei=0;G.getippt=0;
  if(G.koop){if(G.funks>=G.max)return fkFertig(G,-1,'funks')}else G.dran=1-G.dran;
  G.phase='funk';G.ende=fkFrist(G);
}
function fkAufdecken(G,i){
  var f=G.farbe[i];G.offen[i]=1;G.letzt={i:i,z:G.z};if(G.log.length)G.log[G.log.length-1].tr.push(i);
  Object.keys(G.marke).forEach(function(k){if(G.marke[k]===i)delete G.marke[k]});
  if(f===3)return fkFertig(G,G.koop?-1:1-G.dran,'stoer');
  if(!fkRest(G,0))return fkFertig(G,0,'alle');
  if(!G.koop&&!fkRest(G,1))return fkFertig(G,1,'alle');
  if(f!==G.dran)return fkWeiter(G);
  G.frei--;G.getippt++;G.z++;
  if(G.frei<=0)fkWeiter(G);
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  var p=G.phase,spielt=p==='funk'||p==='raten';
  if(a.t==='dazu'){
    if(!spielt||fkDrin(G,id)||G.kannte[id]||(a.s!==0&&a.s!==1))return false;
    fkDazu(G,id,a.s);return true;
  }
  /* a.z = für welchen Zug der Tipp gemeint war: Doppeltes und Verspätetes zählt nicht */
  if(/^(funk|auf|genug|skip|ersetzen)$/.test(a.t)&&a.z!==G.z)return false;
  if(a.t==='skip'){if(!chef||!spielt)return false;if(p==='funk'&&G.koop)G.funks++;fkWeiter(G);return true}
  if(a.t==='ersetzen'){
    if(!chef||!spielt)return false;
    var l=fkLeute(G,G.dran),k=l.indexOf(G.funker[G.dran]),nx=l.indexOf(a.w)>=0?a.w:l[(k+1)%l.length];
    if(nx===G.funker[G.dran])return false;
    G.funker[G.dran]=nx;G.kannte[nx]=1;delete G.marke[nx];G.z++;return true;
  }
  if(a.t==='los'){if(!chef||p!=='teams'||fkFehlt(G))return false;fkLos(G);return true}
  if(a.t==='mischen'){
    if(!chef||p!=='teams'||G.koop)return false;
    fkMisch(G.dabei).forEach(function(i,n){G.team[i]=n%2});G.funker=[null,null];fkOrdne(G);return true;
  }
  if(!fkDrin(G,id))return false;
  /* a.nr zählt je Spieler hoch: eine verspätet wiederholte Wahl darf eine neuere nicht überschreiben */
  if((a.t==='seite'||a.t==='funker'||a.t==='marke')&&a.nr!==undefined){if(!(a.nr>(G.nr[id]||0)))return false;G.nr[id]=a.nr}
  if(a.t==='seite'){if(p!=='teams'||G.koop||(a.s!==0&&a.s!==1)||G.team[id]===a.s)return false;G.team[id]=a.s;fkOrdne(G);return true}
  if(a.t==='funker'){if(p!=='teams')return false;G.funker[fkTeam(G,id)]=id;return true}
  if(a.t==='funk'){
    var w=String(a.w||'').trim();
    if(p!=='funk'||G.funker[G.dran]!==id||fkPruefWort(w,G)||a.zahl%1!==0||!(a.zahl>=1&&a.zahl<=fkRest(G,G.dran)))return false;
    G.clue={w:w,zahl:+a.zahl};G.funks++;G.frei=a.zahl+1;G.getippt=0;G.marke={};G.log.push({t:G.dran,w:w,zahl:+a.zahl,tr:[]});
    G.phase='raten';G.z++;G.ende=fkFrist(G);return true;
  }
  if(a.t==='marke'){
    if(!fkRaet(G,id)||!(a.i>=0&&a.i<FK.felder)||a.i%1!==0||G.offen[a.i])return false;
    if(a.an===false||(a.an===undefined&&G.marke[id]===a.i))delete G.marke[id];else G.marke[id]=a.i;return true;
  }
  if(a.t==='auf'){if(!fkRaet(G,id)||!(a.i>=0&&a.i<FK.felder)||a.i%1!==0||G.offen[a.i])return false;fkAufdecken(G,a.i);return true}
  if(a.t==='genug'){if(!fkRaet(G,id)||!G.getippt)return false;fkWeiter(G);return true}
  return false;
}
/* Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase==='ende')return false;
  function stand(){return JSON.stringify([G.dabei,G.team,G.funker,G.koop,G.marke])}
  var vorher=stand();
  G.dabei=G.dabei.filter(function(i){return spieler.indexOf(i)>=0});
  if(G.phase==='teams'){
    spieler.forEach(function(i){if(!fkDrin(G,i))fkDazu(G,i)});
  }else{
    if(G.koop?G.dabei.length<2:fkLeute(G,0).length<2||fkLeute(G,1).length<2){fkFertig(G,null,'weg');return true}
    Object.keys(G.marke).forEach(function(i){if(!fkDrin(G,i))delete G.marke[i]});
  }
  fkOrdne(G);
  return stand()!==vorher;
}
function zeit(G){
  if(G.phase==='funk'){if(G.koop)G.funks++;fkWeiter(G)}else if(G.phase==='raten')fkWeiter(G);else G.ende=0;
}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,FK:FK,fkPruefWort:fkPruefWort,fkAehnlich:fkAehnlich,fkFehlt:fkFehlt,fkRest:fkRest,fkLeute:fkLeute,fkTeam:fkTeam,fkRaet:fkRaet,fkWaehle:fkWaehle};
