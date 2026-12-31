/* Bombe: reine Spiellogik, ohne Anzeige.
   Phasen: bereit (Bombe liegt, noch keine Aufgabe), brennt, knall, ende.
   Ein Handy (virtuell, Namen) oder jeder am eigenen. */
var _bo=typeof require!=='undefined'?require('./bombe-worte.js').BOMBE:BOMBE;
var BO_ARTEN=['kat','silbe','reim','abc','kette'],BO_GEWICHT={kat:48,silbe:22,reim:10,abc:13,kette:7};
var BO_STUFEN={1:[1],2:[1,2],3:[2,3]},BO_PAUSE=400;
function boZufall(n){return Math.floor(Math.random()*n)}
function boMisch(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=boZufall(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
/* ---------- Was schon dran war: bleibt auf dem Gerät. Älteste zuerst ---------- */
var _boWar=null;
function boGesehen(){if(!_boWar){try{_boWar=JSON.parse(localStorage.getItem('bombe_war')||'[]')}catch(e){_boWar=[]}if(!Array.isArray(_boWar))_boWar=[]}return _boWar}
function boMerken(k){var w=boGesehen(),i=w.indexOf(k);if(i>=0)w.splice(i,1);w.push(k);if(w.length>1500)w.splice(0,w.length-1500);try{localStorage.setItem('bombe_war',JSON.stringify(w))}catch(e){}}
/* ---------- Aufgaben ---------- */
/* alle Aufgaben einer Art, gefiltert nach Stufe und Thema */
function boVorrat(art,stufen,thema){
  var l=[];function gut(d){return stufen.indexOf(+d)>=0}
  if(art==='kat')(_bo.KAT[thema]?[thema]:Object.keys(_bo.KAT)).forEach(function(th){_bo.KAT[th].forEach(function(liste,i){if(gut(i+1))liste.forEach(function(t){l.push({art:'kat',k:'k:'+t,t:t,th:th})})})});
  else if(art==='silbe')_bo.SILBE.forEach(function(z){var p=z.split('|');if(gut(p[2]))l.push({art:'silbe',k:'s:'+p[0]+p[1],s:p[0],p:p[1],bsp:p[3].split(',')})});
  else if(art==='reim')_bo.REIM.forEach(function(z){var p=z.split('|');if(gut(p[1]))l.push({art:'reim',k:'r:'+p[0],w:p[0],bsp:p[2].split(',')})});
  else if(art==='abc')_bo.ABC.forEach(function(z){var p=z.split('|');if(gut(p[2]))l.push({art:'abc',k:'a:'+p[0]+p[1],was:p[0],b:p[1],bsp:p[3].split(',')})});
  else if(art==='kette')_bo.KETTE.forEach(function(z){var p=z.split('|');if(gut(p[3]))l.push({art:'kette',k:'w:'+p[0],t:p[0],erkl:p[1],start:p[2],bsp:p[4].split(',')})});
  else if(art==='stumm')_bo.STUMM.forEach(function(liste,i){if(gut(i+1))liste.forEach(function(t){l.push({art:'stumm',k:'m:'+t,t:t})})});
  return l;
}
function boWaehle(l){
  var war=boGesehen(),wann={},i;for(i=0;i<war.length;i++)wann[war[i]]=i+1;
  var neu=l.filter(function(x){return !wann[x.k]});
  if(!neu.length)neu=l.slice().sort(function(a,b){return wann[a.k]-wann[b.k]}).slice(0,Math.ceil(l.length/3));
  return neu[boZufall(neu.length)];
}
function boAufgabe(G){
  var stufen=BO_STUFEN[G.schwer],arten=G.arten.filter(function(a){return boVorrat(a,stufen,G.thema).length});
  if(G.sonder==='stumm')arten=['stumm'];
  else if(arten.length>1){var anders=arten.filter(function(a){return a!==G.letzteArt});if(anders.length)arten=anders}
  var summe=0;arten.forEach(function(a){summe+=BO_GEWICHT[a]||1});
  var r=Math.random()*summe,art=arten[0];
  for(var i=0;i<arten.length;i++){r-=BO_GEWICHT[arten[i]]||1;if(r<0){art=arten[i];break}}
  var x=boWaehle(boVorrat(art,stufen,G.thema));boMerken(x.k);G.letzteArt=art;G.auf=x;
}
/* ---------- Ablauf ---------- */
function boGeh(G,p){G.phase=p;G.n++;G.ende=0}
function boLebt(G,id){return G.wertung!=='leben'||G.leben[id]>0}
function boLebende(G){return G.reihe.filter(function(i){return boLebt(G,i)})}
/* Platz des Nächsten in Richtung r, der noch mitspielt (und, wenn möglich, da ist) */
function boNaechster(G,von,r,da){
  var n=G.reihe.length,k,j;
  for(k=1;k<=n;k++){j=((von+r*k)%n+n)%n;if(boLebt(G,G.reihe[j])&&(!da||da.indexOf(G.reihe[j])>=0))return j}
  return da?boNaechster(G,von,r):von;
}
function boName(G,id){return G.virtuell?G.namen[id]:null}
/* neue Bombe hinlegen: ob sie eine besondere ist, sieht man vor dem Zünden, die Aufgabe nicht */
function boLege(G){
  G.bombe++;G.richtung=1;G.auf=null;G.davor=null;G.paesse=0;G.dreh=0;G.getauscht=false;G.opfer=null;G.bsp=[];G.sonder='';
  if(G.sondern&&G.bombe>1&&Math.random()<.3){
    var l=['schnell','stumm'];if(boLebende(G).length>2)l.push('wende');
    G.sonder=l[boZufall(l.length)];
  }
  boGeh(G,'bereit');
}
function boZuenden(G){
  boAufgabe(G);
  var sek=G.sonder==='schnell'?8+Math.random()*20:G.sonder==='stumm'?25+Math.random()*35:15+Math.random()*45;
  G.dauer=Math.round(sek*1000);
  /* damit die Anzeige nicht verrät, wie lang es noch dauert */
  G.schief=Math.round((.75+Math.random()*.65)*100)/100;
  G.wendeNach=2+boZufall(3);G.letzt=0;
  boGeh(G,'brennt');G.ende=Date.now()+G.dauer;
}
function boGibWeiter(G,da){
  G.davor=G.reihe[G.dran];G.dran=boNaechster(G,G.dran,G.richtung,da);G.z++;G.paesse++;
  if(G.sonder==='wende'&&G.paesse>=G.wendeNach){G.richtung=-G.richtung;G.dreh++;G.wendeNach=G.paesse+2+boZufall(3)}
}
function boKnall(G){
  var id=G.reihe[G.dran];G.opfer=id;G.punkte[id]=(G.punkte[id]||0)+1;
  if(G.wertung==='leben'){G.leben[id]--;if(G.leben[id]<=0)G.raus.push(id)}
  G.bsp=G.auf&&G.auf.bsp?boMisch(G.auf.bsp).slice(0,4):[];
  boGeh(G,'knall');G.z++;
}
function boVorbei(G){return G.wertung==='leben'?boLebende(G).length<2:G.bombe>=G.von}
function boSchluss(G,grund){
  var l=boLebende(G);G.grund=grund||'';
  if(G.wertung==='leben')G.sieger=l.length===1?l:[];
  else{var min=Math.min.apply(null,l.map(function(i){return G.punkte[i]||0}));G.sieger=l.filter(function(i){return (G.punkte[i]||0)===min})}
  if(grund==='weg')G.sieger=[];
  G.auf=null;boGeh(G,'ende');
}
/* Rangliste: erst wer länger lebt, dann wer seltener getroffen wurde */
function boRang(G){
  return G.reihe.slice().sort(function(a,b){
    if(G.wertung==='leben'){var x=G.leben[b]-G.leben[a];if(x)return x;x=G.raus.indexOf(b)-G.raus.indexOf(a);if(x)return x}
    return (G.punkte[a]||0)-(G.punkte[b]||0);
  });
}
/* Namen für das Spiel an einem Handy: aus dem Feld, sonst "Person 1, 2, ..." */
function boNamen(cfg){
  var l=String(cfg.namen||'').split(/[,;\n]/).map(function(s){return s.replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}).filter(Boolean).slice(0,8);
  if(l.length>1)return l;
  var n=Math.max(2,Math.min(8,cfg.leute|0||3)),r=[],i;for(i=0;i<n;i++)r.push(i===0&&l[0]?l[0]:'Person '+(i+1));return r;
}
function neu(cfg,ids,alt){
  alt=alt||{};ids=ids.slice(0,8);
  var G={n:alt.n||0,z:(alt.z||0)+1,runde:(alt.runde||0)+1,phase:'',ende:0,bombe:0,letzteArt:'',grund:'',sieger:[],raus:[],
    wertung:cfg.wertung==='punkte'?'punkte':'leben',start:[2,3,5].indexOf(cfg.leben)>=0?cfg.leben:3,von:[5,10,15].indexOf(cfg.bomben)>=0?cfg.bomben:10,
    schwer:BO_STUFEN[cfg.schwer]?cfg.schwer:2,thema:_bo.KAT[cfg.thema]?cfg.thema:'',sondern:cfg.sonder!==false,
    arten:BO_ARTEN.filter(function(a){return cfg['a_'+a]!==false}),virtuell:ids.length<2,namen:{},reihe:[],leben:{},punkte:{}};
  if(!G.arten.length)G.arten=['kat'];
  if(G.virtuell)boNamen(cfg).forEach(function(n,i){G.reihe.push('p'+(i+1));G.namen['p'+(i+1)]=n});else G.reihe=ids;
  G.reihe.forEach(function(i){G.leben[i]=G.start;G.punkte[i]=0});
  /* den Anfang macht, wen es zuletzt erwischt hat, sonst das Los */
  var a=G.reihe.indexOf(alt.opfer);G.dran=a>=0?a:boZufall(G.reihe.length);
  boLege(G);return G;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,id,a,chef){
  if(!a||typeof a!=='object')return false;
  var drin=G.virtuell?chef:G.reihe.indexOf(id)>=0,halter=G.reihe[G.dran],haelt=G.virtuell?chef:id===halter;
  if(G.phase==='bereit'){
    if(a.t==='los'&&(haelt||chef)){boZuenden(G);return true}
    return false;
  }
  if(G.phase==='brennt'){
    if(Date.now()>=G.ende)return false;/* erst knallt es */
    if(a.t==='weiter'){
      if(!(haelt||chef)||a.z!==G.z||Date.now()-G.letzt<BO_PAUSE)return false;
      boGibWeiter(G);G.letzt=Date.now();return true;
    }
    if(a.t==='zurueck'){
      if(a.z!==G.z||G.davor===null||!(chef||drin&&id!==halter))return false;
      var j=G.reihe.indexOf(G.davor);if(j<0||!boLebt(G,G.davor))return false;
      G.dran=j;G.davor=null;G.z++;return true;
    }
    if(a.t==='andere'){
      if(!chef||G.getauscht||a.z!==G.z)return false;G.getauscht=true;boAufgabe(G);G.z++;return true;
    }
    return false;
  }
  if(G.phase==='knall'){
    if(a.t==='naechste'&&(chef||id===G.opfer)){
      if(boVorbei(G))boSchluss(G);
      else{G.dran=Math.max(0,G.reihe.indexOf(G.opfer));if(G.reihe[G.dran]!==G.opfer||!boLebt(G,G.opfer))G.dran=boNaechster(G,G.dran,1);G.z++;boLege(G)}
      return true;
    }
    return false;
  }
  return false;
}
/* Geht es weiter? Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht */
function pruefe(G,da,spieler){
  if(G.phase==='ende'||G.virtuell)return false;
  var fort=G.reihe.filter(function(i){return spieler.indexOf(i)<0});
  if(fort.length){
    var davor=G.reihe.slice(0,G.dran).filter(function(i){return fort.indexOf(i)<0}).length;
    G.reihe=G.reihe.filter(function(i){return fort.indexOf(i)<0});G.raus=G.raus.filter(function(i){return fort.indexOf(i)<0});
    if(fort.indexOf(G.davor)>=0)G.davor=null;
    if(boLebende(G).length<2){G.dran=0;boSchluss(G,'weg');return true}
    G.dran=davor%G.reihe.length;if(!boLebt(G,G.reihe[G.dran]))G.dran=boNaechster(G,G.dran,1);
    G.z++;return true;
  }
  /* wer die Bombe hat und gerade weg ist, gibt sie weiter */
  if((G.phase==='brennt'||G.phase==='bereit')&&da.indexOf(G.reihe[G.dran])<0){
    var j=boNaechster(G,G.dran,G.richtung,da);
    if(j!==G.dran&&da.indexOf(G.reihe[j])>=0){G.dran=j;G.davor=null;G.z++;return true}
  }
  return false;
}
function zeit(G){if(G.phase==='brennt')boKnall(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,boLebende:boLebende,boRang:boRang,boVorrat:boVorrat,boAufgabe:boAufgabe,boNamen:boNamen,boVorbei:boVorbei,boGesehen:boGesehen};
