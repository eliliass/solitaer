/* Mau-Mau: reine Spiellogik, ohne Anzeige */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function sortHand(h){return h.sort(function(a,b){return a.s-b.s||(a.r===1?14:a.r)-(b.r===1?14:b.r)})}
function newDeal(G){
  var d=[],s,r;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});mischen(d);
  G.hands=[0,1,2,3].map(function(){return sortHand(d.splice(0,6))});
  /* die erste Karte hat keine Sonderwirkung */
  var i=0;while([7,8,11].indexOf(d[i].r)>=0)i++;
  G.pile=d.splice(i,1);G.draw=d;G.wunsch=null;G.strafe=0;G.gezogen=false;G.last=null;G.zog=null;G.said=['','','',''];
  G.turn=G.starter;G.phase='play';G.winner=null;
}
function newGame(o){var G={o:o||{},wins:[0,0,0,0],round:1,starter:Math.floor(Math.random()*4),v:0,id:0};newDeal(G);return G}
function oben(G){return G.pile[G.pile.length-1]}
/* Darf diese Karte jetzt gelegt werden? */
function geht(G,c){
  var o=oben(G);
  if(G.strafe)return c.r===7;
  if(c.r===11)return o.r!==11;
  if(G.wunsch!==null)return c.s===G.wunsch;
  return c.s===o.s||c.r===o.r;
}
function zieh(G,p,n){
  var k=0;for(;k<n;k++){
    if(!G.draw.length){if(G.pile.length<2)break;G.draw=mischen(G.pile.splice(0,G.pile.length-1))}
    G.hands[p].push(G.draw.pop());
  }
  sortHand(G.hands[p]);G.zog={p:p,n:k,id:++G.id};return k;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;newDeal(G);return true}
  if(G.phase!=='play'||p!==G.turn)return false;
  var n=(p+1)%4;
  if(a.t==='lay'){
    var h=G.hands[p],c=a.c&&h.filter(function(x){return x.s===a.c.s&&x.r===a.c.r})[0];if(!c||!geht(G,c))return false;
    if(c.r===11&&h.length>1&&[0,1,2,3].indexOf(a.w)<0)return false;
    h.splice(h.indexOf(c),1);G.pile.push(c);G.wunsch=c.r===11&&h.length?a.w:null;G.gezogen=false;G.last={p:p,c:c,id:++G.id};
    G.said=['','','',''];if(h.length===1)G.said[p]='Mau!';
    if(!h.length){G.said[p]='Mau-Mau!';G.phase='end';G.winner=p;G.wins[p]++;G.starter=p;G.strafe=0;return true}
    if(c.r===7)G.strafe+=2;
    if(c.r===8){G.said[n]='Aussetzen';n=(n+1)%4}
    G.turn=n;return true;
  }
  if(a.t==='draw'){
    if(G.gezogen)return false;G.said[p]='';
    if(G.strafe){var k=zieh(G,p,G.strafe);G.said[p]='+'+k;G.strafe=0;G.turn=n;return true}
    zieh(G,p,1);G.gezogen=true;
    if(!G.hands[p].some(function(x){return geht(G,x)})){G.gezogen=false;G.turn=n}
    return true;
  }
  if(a.t==='pass'){if(!G.gezogen)return false;G.gezogen=false;G.said[p]='';G.turn=n;return true}
  return false;
}
/* ---- Computer: kennt nur die eigene Hand und wie viele Karten die anderen haben ---- */
function botAct(G,p){
  var h=G.hands[p],ok=h.filter(function(c){return geht(G,c)}),z=[0,0,0,0];if(!ok.length)return{t:G.gezogen?'pass':'draw'};
  h.forEach(function(c){if(c.r!==11)z[c.s]++});var naechster=G.hands[(p+1)%4].length;
  var best=ok.map(function(c){
    var w=z[c.s]+Math.random();
    if(c.r===11)w-=h.length>2?5:-1;
    if(c.r===7)w+=naechster<4?6:.5;
    if(c.r===8)w+=naechster<3?5:.5;
    return{c:c,w:w};
  }).sort(function(a,b){return b.w-a.w})[0].c;
  return{t:'lay',c:best,w:z.indexOf(Math.max.apply(null,z))};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,geht:geht};
