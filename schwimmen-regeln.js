/* Schwimmen (31): reine Spiellogik, ohne Anzeige */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function punkte(r){return r===1?11:r>10?10:r}
/* Wert einer Hand: Summe einer Farbe, drei Gleiche zählen 30,5, drei Asse 33 */
function wert(h){
  if(h.length===3&&h[0].r===h[1].r&&h[1].r===h[2].r)return h[0].r===1?33:30.5;
  var z=[0,0,0,0];h.forEach(function(c){z[c.s]+=punkte(c.r)});return Math.max.apply(null,z);
}
/* Leben: 3, 2, 1, 0 = schwimmt, -1 = raus */
function lebt(G,p){return G.leben[p]>=0}
function weiter(G,p){do p=(p+1)%4;while(!lebt(G,p));return p}
function sortHand(h){return h.sort(function(a,b){return a.s-b.s||punkte(b.r)-punkte(a.r)||b.r-a.r})}
function newDeal(G){
  var d=[],s;for(s=0;s<4;s++)[1,7,8,9,10,11,12,13].forEach(function(r){d.push({s:s,r:r})});mischen(d);
  G.hands=[0,1,2,3].map(function(p){return lebt(G,p)?sortHand(d.splice(0,3)):[]});
  G.mitte=d.splice(0,3);G.draw=d;G.weg=[];G.nr=0;G.klopf=null;G.schub=0;G.said=['','','',''];G.last=null;G.phase='play';G.winner=null;G.verl=[];G.werte=null;
  G.turn=lebt(G,G.starter)?G.starter:weiter(G,G.starter);
  for(var p=0;p<4;p++)if(lebt(G,p)&&(wert(G.hands[p])===31||wert(G.hands[p])===33)){ende(G);return}
}
function newGame(o){var G={o:o||{},wins:[0,0,0,0],leben:[3,3,3,3],round:1,starter:Math.floor(Math.random()*4),v:0,id:0};newDeal(G);return G}
function ende(G){
  var w=G.hands.map(function(h){return h.length?wert(h):null}),da=[0,1,2,3].filter(function(p){return w[p]!==null}),feuer=da.filter(function(p){return w[p]===33});
  var min=Math.min.apply(null,da.map(function(p){return w[p]}));
  G.werte=w;G.verl=feuer.length?da.filter(function(p){return w[p]!==33}):da.filter(function(p){return w[p]===min});
  G.verl.forEach(function(p){G.leben[p]--});
  /* Wären alle auf einmal raus, zählt die Runde nicht */
  if(![0,1,2,3].some(function(p){return lebt(G,p)}))G.verl.forEach(function(p){G.leben[p]++});
  var r=[0,1,2,3].filter(function(p){return lebt(G,p)});if(r.length===1)sieg(G,r[0]);
  G.phase='end';G.id++;
}
function sieg(G,p){G.winner=p;G.wins[p]++}
function nach(G,p){G.nr++;var h=wert(G.hands[p]);if(h===31||h===33){G.said[p]=h===33?'Feuer!':'31!';ende(G);return}var n=weiter(G,p);if(G.klopf===n)ende(G);else G.turn=n}
function neueMitte(G){
  G.weg=G.weg.concat(G.mitte);if(G.draw.length<3){G.draw=mischen(G.draw.concat(G.weg));G.weg=[]}
  G.mitte=G.draw.splice(0,3);G.schub=0;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){
    if(G.phase!=='end')return false;
    if(G.winner!==null){G.leben=[3,3,3,3];G.starter=G.winner}else G.starter=weiter(G,G.starter);
    G.round++;newDeal(G);return true;
  }
  /* Nur noch Computer übrig: Es gewinnt, wer die meisten Leben hat */
  if(a.t==='clear'){
    if(G.phase!=='end'||G.winner!==null)return false;
    var b=[0,1,2,3].filter(function(q){return lebt(G,q)}).sort(function(x,y){return G.leben[y]-G.leben[x]||G.werte[y]-G.werte[x]})[0];sieg(G,b);return true;
  }
  if(G.phase!=='play'||p!==G.turn)return false;
  function idx(l,c){for(var i=0;i<l.length;i++)if(c&&l[i].s===c.s&&l[i].r===c.r)return i;return -1}
  var h=G.hands[p];
  if(a.t==='tausch'){
    var i=idx(h,a.h),j=idx(G.mitte,a.m);if(i<0||j<0)return false;
    var x=h[i];h[i]=G.mitte[j];G.mitte[j]=x;sortHand(h);G.said[p]='';G.schub=0;G.last={p:p,t:'tausch',id:++G.id};nach(G,p);return true;
  }
  if(a.t==='alle'){var m=G.mitte;G.mitte=h;G.hands[p]=sortHand(m);G.said[p]='Alle drei';G.schub=0;G.last={p:p,t:'alle',id:++G.id};nach(G,p);return true}
  if(a.t==='schieb'){
    G.said[p]='Ich schiebe';G.schub++;G.last={p:p,t:'schieb',id:++G.id};
    if(G.klopf===null&&G.schub>=[0,1,2,3].filter(function(q){return lebt(G,q)}).length){neueMitte(G);G.last.neu=true;G.said=['','','','']}
    nach(G,p);return true;
  }
  if(a.t==='klopf'){if(G.klopf!==null)return false;G.klopf=p;G.said[p]='Ich klopfe!';G.last={p:p,t:'klopf',id:++G.id};nach(G,p);return true}
  return false;
}
/* ---- Computer: sieht nur die eigene Hand und die Mitte ---- */
function botAct(G,p){
  var h=G.hands[p],jetzt=wert(h),best=null;
  /* Aussicht: zwei gleiche Farbe oder zwei Gleiche sind mehr wert als nichts */
  function gut(x){var w=wert(x),z={},n=0;x.forEach(function(c){z['s'+c.s]=(z['s'+c.s]||0)+1;z['r'+c.r]=(z['r'+c.r]||0)+1});for(var k in z)if(z[k]===2)n+=k[0]==='s'?1.2:2;return w+n+Math.random()*.6}
  h.forEach(function(a){G.mitte.forEach(function(m){var x=h.filter(function(c){return c!==a}).concat([m]),g=gut(x);if(!best||g>best.g)best={g:g,w:wert(x),a:{t:'tausch',h:a,m:m}}})});
  var ga=gut(G.mitte);if(ga>best.g+1)best={g:ga,w:wert(G.mitte),a:{t:'alle'}};
  if(best.w>=31)return best.a;
  if(G.klopf===null&&(G.nr>3||jetzt>28)&&jetzt>=25+Math.random()*4&&best.w<jetzt+4)return{t:'klopf'};
  if(best.g>gut(h)+.8)return best.a;
  if(G.klopf===null&&G.nr>5&&jetzt>=22&&Math.random()<.3)return{t:'klopf'};
  return{t:'schieb'};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,wert:wert,lebt:lebt};
