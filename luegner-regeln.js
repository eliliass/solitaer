/* Lügner: reine Spiellogik, ohne Anzeige */
var SUITS=['♠','♥','♦','♣'],NAMES=['Pik','Herz','Karo','Kreuz'];
var EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'},VIELE={1:'Asse',11:'Buben',12:'Damen',13:'Könige'};
function sageAn(n,k){return n+' × '+(n>1?(VIELE[k]||k+'er'):(EIN[k]||k))}
function sortHand(h){return h.sort(function(a,b){return (a.r===1?14:a.r)-(b.r===1?14:b.r)||a.s-b.s})}
function newDeal(G){
  var d=[],s,r,i,j,t;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});
  for(i=51;i>0;i--){j=Math.floor(Math.random()*(i+1));t=d[i];d[i]=d[j];d[j]=t}
  G.hands=[0,1,2,3].map(function(p){return sortHand(d.slice(p*13,p*13+13))});
  G.phase='play';G.turn=G.starter;G.pile=[];G.rank=null;G.last=null;G.passes=0;G.said=['','','',''];G.rev=null;G.moved=null;G.winner=null;
}
function newGame(o){var G={o:o||{},wins:[0,0,0,0],round:1,starter:Math.floor(Math.random()*4),v:0,id:0};newDeal(G);return G}
function lead(G,p,to){G.moved={to:to,n:++G.id};G.pile=[];G.rank=null;G.last=null;G.passes=0;G.rev=null;G.phase='play';G.turn=p}
function win(G,p){G.phase='end';G.winner=p;G.wins[p]++;G.starter=p;G.rev=null}
/* Zweifeln darf nur, wer direkt nach dem Leger dran ist. Passt er oder legt er, ist die Chance vorbei. */
function darfZweifeln(G,p){return !!G.last&&(G.phase==='play'||G.phase==='final')&&G.passes===0&&G.turn===p&&p===(G.last.p+1)%4}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;newDeal(G);return true}
  if(a.t==='doubt'){
    if(!darfZweifeln(G,p)||a.id!==G.last.id)return false;
    var lie=G.last.cards.some(function(c){return c.r!==G.rank});
    G.said[p]='Lügner!';G.rev={by:p,p:G.last.p,lie:lie,cards:G.last.cards,rank:G.rank,final:G.phase==='final',id:G.last.id};G.phase='reveal';return true;
  }
  if(a.t==='clear'){
    if(G.phase!=='reveal')return false;var v=G.rev;
    if(v.final&&!v.lie){win(G,v.p);return true}
    var taker=v.lie?v.p:v.by,first=v.lie?v.by:v.p;
    G.pile.forEach(function(x){G.hands[taker]=G.hands[taker].concat(x.cards)});sortHand(G.hands[taker]);
    G.said=['','','',''];lead(G,first,taker);return true;
  }
  if(a.t==='accept'){if(G.phase!=='final'||p!==G.turn)return false;win(G,G.last.p);return true}
  if(G.phase!=='play'||p!==G.turn)return false;
  if(a.t==='pass'){
    if(!G.last)return false;G.said[p]='Passe';G.passes++;G.turn=(p+1)%4;
    if(G.passes>=3){var l=G.last.p;G.said=['','','',''];lead(G,l,-1)}
    return true;
  }
  if(a.t==='lay'){
    var k=G.rank===null?a.k|0:G.rank,h=G.hands[p],cs=[];if(k<2||k>13||!Array.isArray(a.c)||a.c.length<1||a.c.length>4)return false;
    for(var i=0;i<a.c.length;i++){var f=h.filter(function(x){return x.s===a.c[i].s&&x.r===a.c[i].r&&cs.indexOf(x)<0})[0];if(!f)return false;cs.push(f)}
    if(G.rank===null)G.said=['','','',''];
    G.hands[p]=h.filter(function(x){return cs.indexOf(x)<0});G.rank=k;G.pile.push({p:p,cards:cs});G.last={p:p,cards:cs,id:++G.id};G.passes=0;G.said[p]=sageAn(cs.length,k);
    G.turn=(p+1)%4;if(!G.hands[p].length)G.phase='final';
    return true;
  }
  return false;
}
/* ---- Computer: kennt nur die eigene Hand, was er selbst gelegt hat und was angesagt wurde ---- */
function botDoubts(G,p){
  if(!darfZweifeln(G,p))return false;
  var k=G.rank,has=function(c){return c.r===k},own=G.hands[p].filter(has).length,n=G.last.cards.length,said=0,size=0;
  G.pile.forEach(function(x){size+=x.cards.length;if(x.p===p)own+=x.cards.filter(has).length;else said+=x.cards.length});
  if(n>4-own)return true;
  var q=[0,.06,.12,.26,.5][n]+(said>4-own?.32:0)+own*.05,left=G.hands[G.last.p].length;
  if(left===0)q+=.38;else if(left<4)q+=.14;
  if(size>12)q*=.6;return Math.random()<q;
}
function botAct(G,p){
  var h=G.hands[p],by={},i;h.forEach(function(c){(by[c.r]=by[c.r]||[]).push(c)});
  function junk(not,n){return h.filter(function(c){return c.r!==not}).sort(function(a,b){return by[a.r].length-by[b.r].length||Math.random()-.5}).slice(0,n)}
  if(G.rank===null){
    var ks=Object.keys(by).filter(function(x){return x!=='1'}).sort(function(a,b){return by[b].length-by[a].length||Math.random()-.5});
    /* nur noch Asse auf der Hand: als irgendwas anderes ausgeben */
    if(!ks.length)return{t:'lay',k:2+Math.floor(Math.random()*12),c:h.slice(0,4)};
    var k=+ks[0],c=by[k].slice();
    if(c.length<4&&h.length>c.length+1&&Math.random()<.24)c=c.concat(junk(k,1));
    return{t:'lay',k:k,c:c};
  }
  var mine=(by[G.rank]||[]).slice(),l=h.length;
  if(mine.length){if(mine.length<4&&l>mine.length&&Math.random()<.2)mine=mine.concat(junk(G.rank,1));return{t:'lay',c:mine}}
  if(Math.random()<(l<4?.6:.42))return{t:'lay',c:junk(G.rank,Math.random()<.7?1:2)};
  return{t:'pass'};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,botDoubts:botDoubts,darfZweifeln:darfZweifeln};
