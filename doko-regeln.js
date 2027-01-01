/* Doppelkopf: reine Spiellogik, ohne Anzeige. Vier Spieler, 48 Karten, jede doppelt (ohne Neunen 40).
   Die zweite gleiche Karte hat den Rang plus 20, damit jede Karte eindeutig bleibt. */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
Object.keys(EIN).forEach(function(r){EIN[+r+20]=EIN[r]});for(var _r=9;_r<11;_r++)EIN[_r+20]=String(_r);
var PIK=0,HERZ=1,KARO=2,KREUZ=3,ALT=[3,0,1,2]; /* ALT: Rangfolge der Farben bei Damen und Buben */
var AUGEN={1:11,10:10,13:4,12:3,11:2,9:0},FEHL=[9,13,10,1];
var SOLO={dame:'Damensolo',bube:'Bubensolo',ass:'Fleischlos',f3:'Kreuzsolo',f0:'Piksolo',f1:'Herzsolo',f2:'Karosolo'};
var STUFE=['','Keine 90','Keine 60','Keine 30','Schwarz'],GRENZE=[120,90,60,30,0];
function rang(c){return c.r%20}
function augen(c){return AUGEN[rang(c)]}
function summe(l){return l.reduce(function(a,c){return a+augen(c)},0)}
function gleich(a,b){return a.s===b.s&&a.r===b.r}
function gleicheArt(a,b){return a.s===b.s&&rang(a)===rang(b)}
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
/* Trumpfhöhe, 0 heißt Fehlfarbe. spiel: 'normal' oder ein Solo */
function trumpf(spiel,c){
  var r=rang(c),h=4-ALT.indexOf(c.s);
  if(spiel==='ass')return 0;if(spiel==='dame')return r===12?h:0;if(spiel==='bube')return r===11?h:0;
  if(c.s===HERZ&&r===10)return 30;if(r===12)return 20+h;if(r===11)return 10+h;
  var t=spiel[0]==='f'?+spiel[1]:KARO;return c.s===t?1+FEHL.indexOf(r):0;
}
/* wonach bedient werden muss: 'T' oder die Farbe */
function art(spiel,c){return trumpf(spiel,c)?'T':c.s}
/* in reinen Solos ordnen sich auch Dame und Bube in die Farbe ein */
function fehl(spiel,c){return[9,11,12,13,10,1].indexOf(rang(c))}
function ordnen(h,spiel){return h.sort(function(a,b){var x=trumpf(spiel,a),y=trumpf(spiel,b);return y-x||(x?ALT.indexOf(a.s)-ALT.indexOf(b.s):ALT.indexOf(a.s)-ALT.indexOf(b.s)||fehl(spiel,b)-fehl(spiel,a))})}
function newDeal(G){
  var d=[],s,n=G.o.neunen===false?10:12;
  for(s=0;s<4;s++)[1,9,10,11,12,13].forEach(function(r){if(r===9&&n===10)return;d.push({s:s,r:r},{s:s,r:r+20})});mischen(d);
  G.n=n;G.spiel='normal';G.hands=[0,1,2,3].map(function(){return ordnen(d.splice(0,n),'normal')});
  G.re=[0,1,2,3].filter(function(p){return G.hands[p].some(alte)});
  G.hoch=G.re.length===1?G.re[0]:null; /* beide Kreuz-Damen in einer Hand */
  G.hochzeit=false;G.solist=null;G.vor=[];G.klaer=0;
  G.trick=[];G.ntr=0;G.stiche=[0,0,0,0];G.augen=[0,0,0,0];G.offen=[false,false,false,false];G.sonder=[];G.ansage=[-1,-1];G.lastWinner=null;G.letzter=null;G.lief=[0,0,0,0];
  G.last=null;G.said=['','','',''];G.phase='play';G.st='vor';G.res=null;G.turn=(G.dealer+1)%4;
}
function newGame(o){var G={o:o||{},total:[0,0,0,0],wins:[0,0,0,0],round:1,runden:o&&+o.target||8,dealer:Math.floor(Math.random()*4),winner:null,v:0,id:0};newDeal(G);return G}
function alte(c){return c.s===KREUZ&&rang(c)===12}
function istRe(G,p){return G.re.indexOf(p)>=0}
function legal(G,p){
  var h=G.hands[p];if(!G.trick.length)return h;
  var a=art(G.spiel,G.trick[0].c),l=h.filter(function(c){return art(G.spiel,c)===a});return l.length?l:h;
}
function sieger(G,tr){
  var b=tr[0],a=art(G.spiel,b.c);
  tr.slice(1).forEach(function(x){
    var tx=trumpf(G.spiel,x.c),tb=trumpf(G.spiel,b.c);
    if(tx&&tb===30&&tx===30){if(G.o.zweite&&G.ntr<G.n-1)b=x;return}
    if(tx||tb){if(tx>tb)b=x;return}
    if(art(G.spiel,x.c)===a&&fehl(G.spiel,x.c)>fehl(G.spiel,b.c))b=x;
  });
  return b;
}
/* ---- Ansagen: Re oder Kontra, dann keine 90 und so weiter. Jede Stufe hat ihre letzte Gelegenheit ---- */
function klar(G){return !(G.hochzeit&&G.klaer===0)}
function naechsteAnsage(G,p){
  if(G.phase!=='play'||G.st!=='play'&&G.st!=='trick'||!klar(G))return null;
  var t=istRe(G,p)?0:1,s=G.ansage[t]+1,aus=Math.max(0,G.klaer-1);if(s>4||s>0&&G.ansage[1-t]>0)return null;
  if(G.hands[p].length<G.n-1-s-aus)return null;
  return{s:s,t:s?STUFE[s]:t?'Kontra':'Re'};
}
function beginne(G){
  G.st='play';G.turn=(G.dealer+1)%4;
  /* Solo geht vor Hochzeit, bei mehreren Solos der Erste in der Reihe */
  var solo=G.vor.filter(function(x){return SOLO[x.w]})[0],hz=G.vor.filter(function(x){return x.w==='hochzeit'})[0];
  if(solo){G.spiel=solo.w;G.solist=solo.p;G.re=[solo.p];G.offen=[true,true,true,true];G.hands.forEach(function(h){ordnen(h,G.spiel)})}
  else if(hz){G.hochzeit=true;G.solist=hz.p;G.offen[hz.p]=true}
  else if(G.hoch!==null)G.solist=G.hoch; /* stilles Solo: bleibt geheim */
  G.said=['','','',''];if(solo)G.said[solo.p]=SOLO[solo.w]+'!';else if(hz)G.said[hz.p]='Hochzeit!';
  G.last={t:'los',p:solo?solo.p:hz?hz.p:G.turn,id:++G.id};
}
function act(G,p,a){
  if(a.t==='next'){
    if(G.phase!=='end')return false;
    if(G.winner!==null){G.total=[0,0,0,0];G.nr=0;G.winner=null}G.round++;
    G.dealer=(G.dealer+1)%4;newDeal(G);return true;
  }
  if(a.t==='clear')return G.st==='trick'&&raeume(G);
  if(a.t==='ansage'){
    var n=naechsteAnsage(G,p);if(!n||n.s!==a.s)return false;
    G.ansage[istRe(G,p)?0:1]=n.s;G.offen[p]=true;G.said[p]=n.t+'!';G.last={t:'ansage',p:p,s:n.s,w:n.t,id:++G.id};return true;
  }
  if(G.phase!=='play'||p!==G.turn)return false;
  if(G.st==='vor'){
    if(a.t!=='vor'||a.w!=='gesund'&&!SOLO[a.w]&&!(a.w==='hochzeit'&&G.hoch===p))return false;
    G.vor.push({p:p,w:a.w});G.said[p]=a.w==='gesund'?'Normal':'Moment!';G.last={t:'vor',p:p,id:++G.id};
    if(G.vor.length===4)beginne(G);else G.turn=(p+1)%4;return true;
  }
  if(a.t==='card'&&G.st==='play'){
    var h=G.hands[p],c=legal(G,p).filter(function(x){return gleich(x,a)})[0];if(!c)return false;
    h.splice(h.indexOf(c),1);if(!G.trick.length)G.said=['','','',''];else G.said[p]='';
    G.trick.push({p:p,c:c});G.last={t:'card',p:p,c:c,id:++G.id};
    /* wer eine Kreuz-Dame legt, zeigt sich */
    if(G.spiel==='normal'&&alte(c)&&!G.offen[p]){G.offen[p]=true;G.said[p]='Re-Partei';G.last.zeigt=true}
    if(G.trick.length===4){G.st='trick';G.turn=sieger(G,G.trick).p;G.last.voll=true}else G.turn=(p+1)%4;
    return true;
  }
  return false;
}
function raeume(G){
  var b=sieger(G,G.trick),w=b.p,pt=summe(G.trick.map(function(x){return x.c})),erst=[];
  G.ntr++;G.stiche[w]++;G.augen[w]+=pt;G.said=['','','',''];
  if(G.hochzeit&&!G.klaer){
    if(w!==G.solist){G.klaer=G.ntr;G.re=[G.solist,w];G.offen=[true,true,true,true];erst.push('Partner gefunden');G.solist=null}
    else if(G.ntr===3){G.klaer=3;G.offen=[true,true,true,true];erst.push('Allein gegen alle')}
  }
  /* Sonderpunkte, endgültig gezählt wird am Schluss, wenn die Parteien feststehen */
  if(G.spiel==='normal'){
    if(pt>=40){G.sonder.push({a:'Doppelkopf',p:w});erst.push('Doppelkopf!')}
    G.trick.forEach(function(x){if(x.c.s===KARO&&rang(x.c)===1&&x.p!==w)G.sonder.push({a:'Fuchs gefangen',p:w,von:x.p})});
    if(G.ntr===G.n&&b.c.s===KREUZ&&rang(b.c)===11)G.sonder.push({a:'Karlchen',p:w});
  }
  if(!trumpf(G.spiel,G.trick[0].c))G.lief[G.trick[0].c.s]++;
  G.letzter=G.trick;G.trick=[];G.lastWinner=w;G.turn=w;G.last={t:'trick',p:w,pt:pt,sagt:erst,id:++G.id};
  if(G.ntr===G.n)werte(G);else G.st='play';return true;
}
function werte(G){
  var allein=G.re.length===1,A=[0,0],i;for(i=0;i<4;i++){A[istRe(G,i)?0:1]+=G.augen[i];}
  var st=[0,0];for(i=0;i<4;i++)st[istRe(G,i)?0:1]+=G.stiche[i];
  var an=G.ansage,ziel;
  /* Re braucht 121, Kontra 120. Hat nur Kontra angesagt, ist es umgekehrt. Mit Absage zählt die Absage */
  function schafft(t){
    if(an[t]===4)return st[1-t]===0;if(an[t]>0)return A[1-t]<GRENZE[an[t]];
    if(an[1-t]===4)return st[t]>0;if(an[1-t]>0)return A[t]>=GRENZE[an[1-t]];
    ziel=t===0?(an[1]>=0&&an[0]<0?120:121):(an[1]>=0&&an[0]<0?121:120);return A[t]>=ziel;
  }
  var s=schafft(0)?0:1,z=[['Gewonnen',1]],v=A[1-s];
  [90,60,30].forEach(function(g){if(v<g)z.push(['Unter '+g,1])});if(!st[1-s])z.push(['Schwarz',1]);
  for(i=0;i<2;i++){if(an[i]>=0)z.push([i?'Kontra angesagt':'Re angesagt',2]);for(var k=1;k<=an[i];k++)z.push([STUFE[k]+' angesagt',1])}
  if(!allein){
    if(s===1)z.push(['Gegen die Alten',1]);
    G.sonder.forEach(function(x){var t=istRe(G,x.p)?0:1;if(x.a==='Fuchs gefangen'&&istRe(G,x.von)===istRe(G,x.p))return;z.push([x.a,t===s?1:-1])});
  }
  var p=z.reduce(function(a,x){return a+x[1]},0),sc=[0,1,2,3].map(function(q){var re=istRe(G,q),w=(re?0:1)===s?p:-p;return allein&&re?w*3:w});
  G.res={sieg:s,augen:A,zeilen:z,punkte:p,score:sc,allein:allein};sc.forEach(function(x,q){G.total[q]+=x});
  G.nr=(G.nr||0)+1;G.phase='end';G.st='end';G.offen=[true,true,true,true];
  if(G.nr>=G.runden){var m=Math.max.apply(null,G.total);G.winner=G.total.indexOf(m);[0,1,2,3].forEach(function(q){if(G.total[q]===m)G.wins[q]++})}
}
/* ---- Computer: kennt die eigene Hand, was gespielt wurde, und die Parteien, soweit sie offen sind ---- */
function freund(G,p,q){
  if(p===q)return true;var ich=istRe(G,p);
  if(G.solist!==null&&klar(G)&&G.solist===p)return false;
  if(G.offen[q])return istRe(G,q)===ich;
  var bekannt=[0,1,2,3].filter(function(x){return x!==p&&G.offen[x]});
  if(ich&&bekannt.some(function(x){return istRe(G,x)}))return false;
  if(!ich&&bekannt.filter(function(x){return istRe(G,x)}).length===2)return true;
  if(!ich&&bekannt.filter(function(x){return !istRe(G,x)}).length===1)return false;
  if(ich&&bekannt.filter(function(x){return !istRe(G,x)}).length===2)return true;
  return null;
}
function staerke(h){return h.reduce(function(a,c){var t=trumpf('normal',c);return a+(t===30?3:t>20?2:t>10?1.1:t?.7:rang(c)===1?1:0)},0)}
function botVor(G,p){
  var h=G.hands[p];function n(f){return h.filter(f).length}
  var d=n(function(c){return rang(c)===12}),b=n(function(c){return rang(c)===11}),a=n(function(c){return rang(c)===1}),z=n(function(c){return rang(c)===10});
  if(a>=6&&z>=3)return'ass';
  if(d>=5&&a>=4&&h.some(alte))return'dame';if(b>=5&&a>=4&&h.some(function(c){return rang(c)===11&&c.s===KREUZ}))return'bube';
  return G.hoch===p?'hochzeit':'gesund';
}
/* eine Ansage ja, aber nur mit starker Hand oder klarem Vorsprung */
function botAnsage(G,p){
  var n=naechsteAnsage(G,p);if(!n||!klar(G))return null;var t=istRe(G,p)?0:1,f=staerke(G.hands[p]);
  if(n.s===0)return G.ntr<2&&f>=(G.spiel!=='normal'?0:t?16.5:15.5)?{t:'ansage',s:0}:null;
  return null;
}
function botAct(G,p){
  if(G.st==='vor')return{t:'vor',w:botVor(G,p)};
  var an=!G.trick.length&&botAnsage(G,p);if(an)return an;
  var S=G.spiel,l=legal(G,p).slice(),h=G.hands[p];
  function T(c){return trumpf(S,c)}
  function k(c){return{t:'card',s:c.s,r:c.r}}
  function billig(c){return augen(c)*1.3+T(c)*.55+(c.s===KARO&&rang(c)===1&&S==='normal'?9:0)+(!T(c)&&rang(c)===1?4:0)}
  function min(a,f){return a.slice().sort(function(x,y){return f(x)-f(y)})[0]}
  if(!G.trick.length){
    /* Asse zuerst, am liebsten in kurzen Farben, die noch nicht liefen */
    var as=l.filter(function(c){return !T(c)&&rang(c)===1&&!G.lief[c.s]}),z=function(c){return h.filter(function(x){return !T(x)&&x.s===c.s}).length+(c.s===HERZ&&S==='normal'?1.5:0)};
    if(as.length){var x=min(as,z);if(z(x)<5)return k(x)}
    var tr=l.filter(T),fe=l.filter(function(c){return !T(c)});
    if(istRe(G,p)&&tr.length>=6&&staerke(h)>9||!fe.length){var hoch=tr.slice().sort(function(a,b){return T(b)-T(a)});return k(tr.length>5&&T(hoch[0])>=24?hoch[0]:min(tr,billig))}
    return k(min(fe.length&&Math.random()<.6?fe:l,billig));
  }
  var b=sieger(G,G.trick),pt=summe(G.trick.map(function(x){return x.c})),hinten=3-G.trick.length,fr=freund(G,p,b.p);
  var st=l.filter(function(c){return sieger(G,G.trick.concat([{p:p,c:c}])).c===c}),sicher=!hinten||T(b.c)>=23||!T(b.c)&&rang(b.c)===1&&G.ntr<3;
  /* dem Partner Augen geben */
  if(fr===true&&sicher){return k(min(l,function(c){return-augen(c)+T(c)*.25}))}
  if(st.length){
    var w=min(st,function(c){return hinten?T(c)>=21||!T(c)&&rang(c)===1?billig(c)*.6:billig(c)+(augen(c)>9?8:0):T(c)*.6-augen(c)*.8});
    var lohnt=pt+hinten*3+(hinten?0:augen(w)*.6);
    if(!hinten&&(pt+augen(w)>=8||T(w)<20)||lohnt>=11+(T(w)>=23?3:0)||!T(w)&&rang(w)===1)return k(w);
  }
  return k(min(l,billig));
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,legal:legal,sieger:sieger,istRe:istRe,naechsteAnsage:naechsteAnsage,trumpf:trumpf,SOLO:SOLO};
