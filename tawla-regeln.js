/* Tawla (Backgammon): reine Spiellogik, ohne Anzeige.
   Jeder zählt die Felder aus seiner Sicht: er zieht von 24 nach 1. pos[s][0] = ausgewürfelt, pos[s][1..24] = Felder,
   pos[s][25] = geschlagen (auf der Mittelleiste). Mein Feld i ist für den Gegner das Feld 25-i.
   Phasen: start (Anwurf), wurf (würfeln), zug (ziehen und bestätigen), ende.
   G.ende gehört party.js: bis wann der Computer mit seinem nächsten Schritt wartet. */
function startPos(){var a=[],i;for(i=0;i<26;i++)a.push(0);a[24]=2;a[13]=5;a[8]=3;a[6]=5;return a}
function wuerfel(){return 1+Math.floor(Math.random()*6)}
function gesperrt(pos,p,ziel){return pos[1-p][25-ziel]>=2}
function alleDaheim(a){for(var i=7;i<26;i++)if(a[i])return false;return true}
/* Darf der Stein von "von" mit dieser Zahl ziehen? */
function geht(pos,p,von,w){
  var a=pos[p],i,z=von-w;
  if(!a[von]||von<1||a[25]&&von!==25)return false;
  if(z>=1)return !gesperrt(pos,p,z);
  if(!alleDaheim(a))return false;
  /* mit höherer Zahl nur, wenn dahinter kein Stein mehr steht */
  if(z<0)for(i=von+1;i<=6;i++)if(a[i])return false;
  return true;
}
/* neuer Stand nach einem Schritt, der alte bleibt unverändert */
function setze(pos,p,von,w){
  var z=Math.max(0,von-w),ich=pos[p].slice(),er=pos[1-p].slice(),n=[];
  ich[von]--;ich[z]++;
  if(z>0&&er[25-z]===1){er[25-z]=0;er[25]++}
  n[p]=ich;n[1-p]=er;return n;
}
function ohne(l,w){var r=l.slice();r.splice(r.indexOf(w),1);return r}
function einzeln(l){return l.filter(function(w,i){return l.indexOf(w)===i})}
function schritte(pos,p,w){var l=[],v;for(v=25;v>0;v--)if(geht(pos,p,v,w))l.push(v);return l}
/* Wie viele Zahlen lassen sich höchstens noch ziehen? Wer alle Steine raus hat, ist fertig. */
function meist(pos,p,rest,merk){
  if(!rest.length)return 0;
  if(pos[p][0]===15)return rest.length;
  var k=pos[0].join()+'|'+pos[1].join()+'|'+rest.slice().sort().join();
  if(merk[k]!==undefined)return merk[k];
  var best=0;
  einzeln(rest).some(function(w){return schritte(pos,p,w).some(function(v){
    best=Math.max(best,1+meist(setze(pos,p,v,w),p,ohne(rest,w),merk));return best===rest.length})});
  return merk[k]=best;
}
/* Erlaubte nächste Schritte: es müssen so viele Zahlen wie möglich gezogen werden,
   geht nur eine von zweien, dann die höhere */
function erlaubt(pos,p,rest){
  var merk={},m=meist(pos,p,rest,merk),l=[];
  if(!m||pos[p][0]===15)return l;
  einzeln(rest).forEach(function(w){schritte(pos,p,w).forEach(function(v){
    if(1+meist(setze(pos,p,v,w),p,ohne(rest,w),merk)===m)l.push({von:v,nach:Math.max(0,v-w),w:w})})});
  if(m===1&&rest.length===2&&rest[0]!==rest[1]){
    var hoch=Math.max(rest[0],rest[1]);
    if(l.some(function(z){return z.w===hoch}))l=l.filter(function(z){return z.w===hoch});
  }
  return l;
}
/* Alle Ziele eines Steins, auch mit mehreren Zahlen nacheinander: {Ziel: [Zahlen]}.
   Kurze Wege gewinnen, bei gleicher Länge der ohne Schlagen unterwegs, dann die kleinere Zahl. */
function ziele(pos,p,rest,von){
  var da={},stufe=[{pos:pos,rest:rest,ort:von,weg:[],schlaege:0}];
  while(stufe.length){
    var neu=[],fund={};
    stufe.forEach(function(s){
      erlaubt(s.pos,p,s.rest).forEach(function(z){
        if(z.von!==s.ort)return;
        var n=setze(s.pos,p,z.von,z.w),k={pos:n,rest:ohne(s.rest,z.w),ort:z.nach,weg:s.weg.concat(z.w),
          unterwegs:s.schlaege,schlaege:s.schlaege+(n[1-p][25]>s.pos[1-p][25]?1:0)};
        if(z.nach>0)neu.push(k);
        if(da[z.nach]!==undefined)return;
        var f=fund[z.nach];
        if(!f||k.unterwegs<f.unterwegs||k.unterwegs===f.unterwegs&&z.w<f.weg[f.weg.length-1])fund[z.nach]=k;
      });
    });
    for(var q in fund)da[q]=fund[q].weg;
    stufe=neu;
  }
  return da;
}
function augen(a){var s=0,i;for(i=1;i<26;i++)s+=i*a[i];return s}

/* ---------- Spielablauf ---------- */
function neu(cfg,ids,alt){
  cfg=cfg||{};alt=alt||null;
  var ziel=+cfg.ziel||1,weiter=!!(alt&&alt.phase==='ende'&&!alt.matchEnde&&alt.ziel===ziel&&alt.sitze);
  /* im laufenden Match bleiben die Plätze, außer jemand Neues ersetzt den Computer */
  if(weiter&&alt.sitze[1]===null&&ids.length>1)weiter=false;
  return{n:((alt&&alt.n)||0)+1,runde:weiter?alt.runde+1:1,gid:Math.random().toString(36).slice(2,10),
    phase:'start',sitze:weiter?alt.sitze.slice():[ids[0],ids[1]||null],punkte:weiter?alt.punkte.slice():[0,0],ziel:ziel,
    stufe:cfg.stufe==='leicht'||cfg.stufe===1?'leicht':cfg.stufe==='locker'||cfg.stufe===2?'locker':'stark',pos:[startPos(),startPos()],turn:0,wurf:null,rest:[],anwurf:null,hist:[],
    z:0,nr:0,zuege:0,last:null,sieger:null,wert:0,matchEnde:false,ende:0};
}
function rollen(G,p,a,b){
  G.turn=p;G.wurf=[a,b];G.rest=a===b?[a,a,a,a]:[a,b];G.hist=[];G.phase='zug';G.nr++;
}
function fertig(G,p){
  G.sieger=p;G.wert=G.pos[1-p][0]===0?2:1;G.punkte[p]+=G.wert;G.matchEnde=G.punkte[p]>=G.ziel;G.phase='ende';G.hist=[];G.rest=[];
}
/* eine Aktion für Platz p, egal ob Mensch oder Computer */
function tue(G,p,a){
  if(a.t==='wurf'){
    if(G.phase==='start'){
      var x=wuerfel(),y=wuerfel();G.anwurf=[x,y];
      if(x===y){G.last={t:'gleich',p:p};G.nr++}else{rollen(G,x>y?0:1,x,y);G.last={t:'anwurf',p:G.turn}}
    }else{
      if(G.phase!=='wurf'||p!==G.turn)return false;
      rollen(G,p,wuerfel(),wuerfel());G.last={t:'wurf',p:p};
    }
  }else{
    if(G.phase!=='zug'||p!==G.turn)return false;
    if(a.t==='zug'){
      var pos=G.pos,rest=G.rest,ort=a.von,i,treffer=[],weg=[];
      if(!Array.isArray(a.w)||!a.w.length||a.w.length>4)return false;
      for(i=0;i<a.w.length;i++){
        var w=a.w[i];
        if(!erlaubt(pos,p,rest).some(function(z){return z.von===ort&&z.w===w}))return false;
        var n=setze(pos,p,ort,w);ort=Math.max(0,ort-w);if(n[1-p][25]>pos[1-p][25])treffer.push(ort);
        pos=n;rest=ohne(rest,w);weg.push(ort);
      }
      G.hist.push({pos:G.pos,rest:G.rest});G.pos=pos;G.rest=rest;G.last={t:'zug',p:p,von:a.von,nach:ort,weg:weg,treffer:treffer};
      if(G.pos[p][0]===15)fertig(G,p);
    }else if(a.t==='zurueck'){
      var h=G.hist.pop();if(!h)return false;G.pos=h.pos;G.rest=h.rest;G.last={t:'zurueck',p:p};
    }else if(a.t==='fertig'){
      if(erlaubt(G.pos,p,G.rest).length)return false;
      G.turn=1-p;G.phase='wurf';G.hist=[];G.rest=[];G.zuege++;G.last={t:'fertig',p:p};
    }else return false;
  }
  G.z++;G.ende=0;return true;
}
/* gibt true zurück, wenn die Aktion gültig war. a.z = auf welchen Stand sie sich bezieht */
function act(G,id,a){
  var p=G.sitze.indexOf(id);if(p<0||a.z!==G.z)return false;
  return tue(G,p,a);
}
/* Wer für Platz p ziehen muss: der Computer, wenn dort niemand (mehr) sitzt */
function botDran(G,da){
  if(G.phase==='ende')return false;
  if(G.phase==='start')return !G.sitze.some(function(i){return i&&da.indexOf(i)>=0});
  var id=G.sitze[G.turn];return !(id&&da.indexOf(id)>=0);
}
/* Setzt nur die Wartezeit des Computers, party.js ruft dann zeit() auf */
function pruefe(G,da){
  if(!botDran(G,da))G.ende=0;
  else if(!G.ende){
    var ms=G.phase==='zug'?(erlaubt(G.pos,G.turn,G.rest).length?G.hist.length?750:1150:G.hist.length?800:1900):1100;
    G.ende=Date.now()+ms;
  }
  return false;
}
function zeit(G){
  G.ende=0;if(G.phase==='ende')return;
  if(G.phase==='start'){tue(G,0,{t:'wurf'});return}
  if(G.phase==='wurf'){tue(G,G.turn,{t:'wurf'});return}
  var z=botZug(G.pos,G.turn,G.rest,G.stufe);
  tue(G,G.turn,z?{t:'zug',von:z.von,w:[z.w]}:{t:'fertig'});
}

/* ---------- Computer ---------- */
/* Wie viele Augen verliert p im Schnitt beim nächsten Wurf des Gegners? */
function gefahr(pos,p){
  var ich=pos[p],er=pos[1-p],offen=[],von=[],i,a,b;
  for(i=1;i<25;i++)if(ich[i]===1)offen.push(i);
  if(!offen.length)return 0;
  /* Gegner aus meiner Sicht: er läuft aufwärts, seine Leiste ist Feld 0 */
  if(er[25])von.push(0);else for(i=1;i<25;i++)if(er[25-i])von.push(i);
  function frei(f){return f<25&&ich[f]<2}
  function trifft(t,a,b){
    return von.some(function(s){
      var d=t-s,k;if(d<=0)return false;
      if(a===b){for(k=1;k<=4;k++){if(k*a===d)return true;if(!frei(s+k*a))return false}return false}
      return d===a||d===b||d===a+b&&(frei(s+a)||frei(s+b));
    });
  }
  var summe=0;
  for(a=1;a<7;a++)for(b=a;b<7;b++){
    var schlimm=0;offen.forEach(function(t){if(25-t>schlimm&&trifft(t,a,b))schlimm=25-t});
    summe+=schlimm*(a===b?1:2);
  }
  return summe/36;
}
var WERT=[0,3,4,7,10,11,9,8,4,3,2,2,1,0,0,0,0,1,4,7,9,8,5,3,1];
function guete(pos,p){
  var ich=pos[p],er=pos[1-p],i,s,hinten=0,erh=0;
  if(ich[0]===15)return 1e6;
  for(i=25;i>0;i--){if(!hinten&&ich[i])hinten=i;if(!erh&&er[i])erh=i}
  s=ich[0]*9-augen(ich);
  if(!(erh&&hinten>25-erh)){
    /* reines Wettrennen: heimholen, verteilen, auswürfeln */
    for(i=7;i<25;i++)s-=ich[i]*(i-6)*.6;
    for(i=1;i<4;i++)if(ich[i]>2)s-=(ich[i]-2)*(4-i)*.8;
    for(i=4;i<7;i++)if(!ich[i])s-=1;
    return s;
  }
  s=s*.55+augen(er)*.55;
  var reihe=0,lang=0,daheim=0,sein=0;
  for(i=1;i<25;i++){
    if(ich[i]>=2){s+=WERT[i];if(i<7)daheim++;if(i<13){reihe++;lang=Math.max(lang,reihe)}}else reihe=0;
    if(ich[i]>3)s-=(ich[i]-3)*(i<7?2:1.2);
    if(i<7&&er[i]>=2)sein++;
  }
  s+=lang*lang*1.3;
  s+=er[25]*(7+daheim*daheim*.9);
  s-=ich[25]*sein*2;
  s-=gefahr(pos,p)*(1.5+sein*.3);
  return s;
}
/* bester ganzer Zug, zurück kommt sein erster Schritt */
function botZug(pos,p,rest,stufe){
  var erst=erlaubt(pos,p,rest);if(erst.length<2)return erst[0]||null;
  if(stufe==='leicht'&&Math.random()<.85)return erst[Math.floor(Math.random()*erst.length)];
  var merk={},schon={},best=null;
  function lauf(q,r,z){
    var k=q[0].join()+'|'+q[1].join()+'|'+r.join();if(schon[k])return;schon[k]=1;
    var m=meist(q,p,r,merk);
    if(!m||q[p][0]===15){
      var g=guete(q,p)+Math.random()*(stufe==='locker'?30:.05);
      if(!best||g>best.g)best={g:g,z:z};return;
    }
    einzeln(r).forEach(function(w){schritte(q,p,w).forEach(function(v){
      var n=setze(q,p,v,w),o=ohne(r,w);if(1+meist(n,p,o,merk)===m)lauf(n,o,z)})});
  }
  erst.forEach(function(z){lauf(setze(pos,p,z.von,z.w),ohne(rest,z.w),z)});
  return best.z;
}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,tue:tue,pruefe:pruefe,zeit:zeit,erlaubt:erlaubt,ziele:ziele,botZug:botZug,augen:augen,geht:geht,setze:setze,meist:meist,startPos:startPos};
