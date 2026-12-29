/* Eins: reine Spiellogik, ohne Anzeige.
   Karte: s = Farbe (0 Rot, 1 Gelb, 2 Grün, 3 Blau, 4 Joker), r = Wert + 20 mal Nummer des Doppels, damit jede Karte einmalig ist.
   Werte: 0-9, 10 Aussetzen, 11 Richtung, 12 +2, 13 Farbwahl, 14 +4 */
var NAMES=['Rot','Gelb','Grün','Blau','Joker'],EIN={};
(function(){for(var r=0;r<80;r++){var w=r%20;EIN[r]=w<10?String(w):['Aussetzen','Richtungswechsel','+2','Farbwahl','+4'][w-10]||''}})();
function wert(c){return c.r%20}
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function sortHand(h){return h.sort(function(a,b){return a.s-b.s||wert(a)-wert(b)||a.r-b.r})}
function deck(){
  var d=[],s,r,k;
  for(s=0;s<4;s++)for(r=0;r<13;r++){d.push({s:s,r:r});if(r)d.push({s:s,r:r+20})}
  for(k=0;k<4;k++){d.push({s:4,r:13+20*k});d.push({s:4,r:14+20*k})}
  return d;
}
function newDeal(G){
  var d=mischen(deck()),i=0;
  G.hands=[0,1,2,3].map(function(){return sortHand(d.splice(0,7))});
  /* die erste Karte ist immer eine Zahl */
  while(wert(d[i])>9)i++;
  G.pile=d.splice(i,1);G.draw=d;G.farbe=G.pile[0].s;G.dir=1;G.strafe=0;G.gezogen=null;G.last=null;G.zog=null;G.fang=null;
  /* ruf = hat schon "Eins!" gerufen, offen = hat es bei der vorletzten Karte vergessen */
  G.ruf=[false,false,false,false];G.offen=null;G.ruhe=false;G.said=['','','',''];
  G.turn=G.starter;G.phase='play';G.winner=null;
}
function newGame(o){var G={o:{stapel:!(o&&o.stapel===false)},wins:[0,0,0,0],round:1,starter:Math.floor(Math.random()*4),v:0,id:0};newDeal(G);return G}
function oben(G){return G.pile[G.pile.length-1]}
function weiter(G,p,n){return (p+G.dir*n+8)%4}
function gleich(a,b){return !!a&&a.s===b.s&&a.r===b.r}
/* Darf diese Karte jetzt gelegt werden? */
function geht(G,c){
  var w=wert(c),o=wert(oben(G));
  if(G.strafe)return !!G.o.stapel&&(w===14||(w===12&&o===12));
  if(G.gezogen&&!gleich(G.gezogen,c))return false;
  return c.s===4||c.s===G.farbe||(oben(G).s!==4&&w===o);
}
function zieh(G,p,n){
  var k=0,c=null;for(;k<n;k++){
    if(!G.draw.length){if(G.pile.length<2)break;G.draw=mischen(G.pile.splice(0,G.pile.length-1))}
    c=G.draw.pop();G.hands[p].push(c);
  }
  sortHand(G.hands[p]);G.ruf[p]=false;G.zog={p:p,n:k,id:++G.id};return c;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;newDeal(G);return true}
  if(G.phase!=='play')return false;
  /* rufen und erwischen geht auch, wenn man nicht dran ist */
  if(a.t==='ruf'){
    if(G.offen===p)G.offen=null;else if(p!==G.turn||G.hands[p].length!==2||G.ruf[p]||!G.hands[p].some(function(c){return geht(G,c)}))return false;
    G.ruf[p]=true;G.said[p]='Eins!';return true;
  }
  if(a.t==='fang'){
    if(G.offen===null||G.offen===p)return false;
    var o=G.offen;G.offen=null;zieh(G,o,2);G.fang={p:o,von:p,id:G.id};G.said[p]='Erwischt!';G.said[o]='+2';return true;
  }
  if(p!==G.turn)return false;
  var n=weiter(G,p,1),w;
  if(a.t==='lay'){
    var h=G.hands[p],c=a.c&&h.filter(function(x){return gleich(a.c,x)})[0];if(!c||!geht(G,c))return false;
    if(c.s===4&&h.length>1&&[0,1,2,3].indexOf(a.w)<0)return false;
    w=wert(c);h.splice(h.indexOf(c),1);G.pile.push(c);G.farbe=c.s===4?(h.length?a.w:G.farbe):c.s;G.gezogen=null;G.last={p:p,c:c,id:++G.id};
    G.offen=null;G.ruhe=false;G.said=['','','',''];
    if(!h.length){G.said[p]='Fertig!';G.phase='end';G.winner=p;G.wins[p]++;G.starter=p;G.strafe=0;return true}
    if(h.length===1){if(G.ruf[p]||a.ruf){G.ruf[p]=true;G.said[p]='Eins!'}else G.offen=p}else G.ruf[p]=false;
    if(w===12)G.strafe+=2;
    if(w===14)G.strafe+=4;
    if(w===10){G.said[n]='Aussetzen';n=weiter(G,p,2)}
    if(w===11){G.dir=-G.dir;n=weiter(G,p,1)}
    G.turn=n;return true;
  }
  if(a.t==='draw'){
    if(G.gezogen)return false;G.offen=null;G.ruhe=false;G.said[p]='';
    if(G.strafe){zieh(G,p,G.strafe);G.said[p]='+'+G.zog.n;G.strafe=0;G.turn=n;return true}
    var neu=zieh(G,p,1);if(neu&&geht(G,neu))G.gezogen=neu;else G.turn=n;
    return true;
  }
  if(a.t==='pass'){if(!G.gezogen)return false;G.gezogen=null;G.said[p]='';G.turn=n;return true}
  return false;
}
/* ---- Computer: kennt nur die eigene Hand und wie viele Karten die anderen haben ---- */
function botAct(G,p){
  var h=G.hands[p],ok=h.filter(function(c){return geht(G,c)}),z=[0,0,0,0];if(!ok.length)return{t:G.gezogen?'pass':'draw'};
  h.forEach(function(c){if(c.s<4)z[c.s]++});
  var knapp=G.hands[weiter(G,p,1)].length<3;
  var best=ok.map(function(c){
    var w=wert(c),x=(c.s<4?z[c.s]:0)+Math.random();
    if(w===13)x-=h.length>2?5:0;
    if(w===14)x+=knapp?7:h.length>2?-7:0;
    if(w===12)x+=knapp?6:.5;
    if(w===10||w===11)x+=knapp?5:.5;
    return{c:c,x:x};
  }).sort(function(a,b){return b.x-a.x})[0].c;
  /* ab und zu vergisst auch ein Computer das Rufen */
  return{t:'lay',c:best,w:z.indexOf(Math.max.apply(null,z)),ruf:Math.random()<.85};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,geht:geht,deck:deck,wert:wert};
