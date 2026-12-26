/* Reine Spiellogik, ohne Anzeige */
var SUITS=['♠','♥','♦','♣'],NAMES=['Pik','Herz','Karo','Kreuz'];
function val(c){return c.r===1?14:c.r}
function newDeal(G){
  var d=[],s,r,i,j,t;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});
  for(i=51;i>0;i--){j=Math.floor(Math.random()*(i+1));t=d[i];d[i]=d[j];d[j]=t}
  G.hands=[0,1,2,3].map(function(p){return d.slice(p*13,p*13+13).sort(function(a,b){return a.s-b.s||val(b)-val(a)})});
  G.phase='bid';G.turn=(G.dealer+1)%4;G.high=0;G.bidder=null;G.passed=[0,0,0,0];G.acted=[0,0,0,0];G.said=['','','',''];
  G.trump=null;G.trick=[];G.won=[0,0];G.lastWinner=null;G.result=null;
}
function newGame(o){var G={o:o,score:[0,0],dealer:3,round:1,v:0,winner:null};newDeal(G);return G}
function legal(G,p){
  var h=G.hands[p];if(!G.trick.length)return h;
  var f=h.filter(function(c){return c.s===G.trick[0].c.s});return f.length?f:h;
}
function best(G){
  var b=G.trick[0];
  G.trick.forEach(function(x){
    if(x.c.s===b.c.s){if(val(x.c)>val(b.c))b=x}else if(x.c.s===G.trump)b=x;
  });
  return b;
}
function afterBid(G){
  var alive=[0,1,2,3].filter(function(p){return !G.passed[p]});
  var all=G.acted.every(function(a){return a});
  var over=G.o.once?all:(G.high===13||(all&&alive.length<=1));
  if(over){
    if(G.bidder===null){G.dealer=(G.dealer+1)%4;newDeal(G);G.note='Alle haben gepasst, neu gemischt.';return}
    G.phase='trump';G.turn=G.bidder;return;
  }
  do{G.turn=(G.turn+1)%4}while(!G.o.once&&G.passed[G.turn]);
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(G.winner!==null)return false;
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;G.dealer=(G.dealer+1)%4;newDeal(G);return true}
  if(a.t==='clear'){if(G.phase!=='trickdone')return false;var w=G.lastWinner;G.trick=[];
    if(G.hands[0].length){G.phase='play';G.turn=w}else finish(G);return true}
  if(p!==G.turn)return false;
  G.note='';
  if(G.phase==='bid'&&a.t==='bid'){
    var n=a.n|0;
    if(n){if(n<7||n>13||n<=G.high)return false;G.high=n;G.bidder=p;G.said[p]=String(n)}
    else{G.passed[p]=1;G.said[p]='Passe'}
    G.acted[p]=1;afterBid(G);return true;
  }
  if(G.phase==='trump'&&a.t==='trump'){
    if(!(a.s>=0&&a.s<4))return false;G.trump=a.s|0;G.phase='play';G.turn=G.bidder;G.said=['','','',''];return true;
  }
  if(G.phase==='play'&&a.t==='card'){
    var c=legal(G,p).filter(function(x){return x.s===a.s&&x.r===a.r})[0];if(!c)return false;
    G.hands[p].splice(G.hands[p].indexOf(c),1);G.trick.push({p:p,c:c});
    if(G.trick.length===4){var b=best(G);G.lastWinner=b.p;G.won[b.p%2]++;G.phase='trickdone';G.turn=b.p}
    else G.turn=(p+1)%4;
    return true;
  }
  return false;
}
function finish(G){
  var t=G.bidder%2,o=1-t,made=G.won[t]>=G.high,d=[0,0];
  if(made)d[t]=G.o.exact?G.high:G.won[t];else{d[t]=-G.high;d[o]=G.won[o]}
  G.score[0]+=d[0];G.score[1]+=d[1];G.result={team:t,made:made,d:d};G.phase='end';
  var a=G.score[0],b=G.score[1];
  if(Math.max(a,b)>=G.o.target&&a!==b)G.winner=a>b?0:1;
}
/* Computergegner */
function botAct(G,p){
  var h=G.hands[p];
  function suit(s){return h.filter(function(c){return c.s===s})}
  function strength(s){var t=suit(s),x=t.length*0.75;t.forEach(function(c){x+=c.r===1?1:c.r===13?0.7:c.r===12?0.4:0});
    h.forEach(function(c){if(c.s!==s)x+=c.r===1?0.9:c.r===13?0.5:0});return x}
  var bs=0;for(var s=1;s<4;s++)if(strength(s)>strength(bs))bs=s;
  if(G.phase==='bid'){
    var can=Math.floor(strength(bs)+2),n=Math.max(7,G.high+1);
    if(G.bidder!==null&&G.bidder%2===p%2)n=Math.max(n,G.high+2);
    return{t:'bid',n:(n<=can&&n<=13)?n:0};
  }
  if(G.phase==='trump')return{t:'trump',s:bs};
  var l=legal(G,p).slice().sort(function(a,b){return (a.s===G.trump)-(b.s===G.trump)||val(a)-val(b)}),c;
  if(!G.trick.length){
    c=l.filter(function(x){return x.r===1&&x.s!==G.trump})[0];
    if(!c&&G.bidder%2===p%2){var tr=l.filter(function(x){return x.s===G.trump});if(tr.length>2)c=tr[tr.length-1]}
    if(!c)c=l[0];
  }else{
    var b=best(G),partner=b.p%2===p%2;
    var wins=l.filter(function(x){return x.s===b.c.s?val(x)>val(b.c):x.s===G.trump});
    c=(!partner&&wins.length)?wins[0]:l[0];
  }
  return{t:'card',s:c.s,r:c.r};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,legal:legal};
