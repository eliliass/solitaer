/* Syrisches Tarneb 41: reine Spiellogik, ohne Anzeige.
   Jeder sagt einmal für sich an (2 bis 13), Tarneb ist die Farbe der letzten ausgeteilten Karte. */
var SUITS=['♠','♥','♦','♣'],NAMES=['Pik','Herz','Karo','Kreuz'];
function val(c){return c.r===1?14:c.r}
function newDeal(G){
  var d=[],s,r,i,j,t;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});
  for(i=51;i>0;i--){j=Math.floor(Math.random()*(i+1));t=d[i];d[i]=d[j];d[j]=t}
  G.trump=d[51].s;G.n++;
  G.hands=[0,1,2,3].map(function(p){return d.filter(function(c,i){return (G.dealer+1+i)%4===p}).sort(function(a,b){return a.s-b.s||val(b)-val(a)})});
  G.phase='bid';G.turn=(G.dealer+1)%4;G.bids=[null,null,null,null];G.trick=[];G.won=[0,0,0,0];G.lastWinner=null;G.result=null;
}
function newGame(o){var G={o:o,score:[0,0,0,0],dealer:Math.floor(Math.random()*4),round:1,n:0,v:0,winner:null,note:''};newDeal(G);return G}
function legal(G,p){
  var h=G.hands[p];if(!G.trick.length)return h;
  var f=h.filter(function(c){return c.s===G.trick[0].c.s});return f.length?f:h;
}
function best(G){
  var b=G.trick[0];
  G.trick.forEach(function(x){if(x.c.s===b.c.s){if(val(x.c)>val(b.c))b=x}else if(x.c.s===G.trump)b=x});
  return b;
}
/* Ab 30 eigenen Punkten muss man mindestens 3 ansagen, ab 40 mindestens 4. */
function mindest(G,p){var s=G.score[p];return s>=40?4:s>=30?3:2}
/* Ansagen ab 5 zählen doppelt, gewonnen wie verloren. */
function wert(b){return b>=5?b*2:b}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(G.winner!==null)return false;
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;G.dealer=(G.dealer+1)%4;G.note='';newDeal(G);return true}
  if(a.t==='clear'){if(G.phase!=='trickdone')return false;G.trick=[];
    if(G.hands[0].length){G.phase='play';G.turn=G.lastWinner}else finish(G);return true}
  if(p!==G.turn)return false;
  if(G.phase==='bid'&&a.t==='bid'){
    var n=a.n|0;if(n<mindest(G,p)||n>13)return false;G.bids[p]=n;G.note='';
    if(G.bids.some(function(b){return b===null})){G.turn=(p+1)%4;return true}
    var sum=G.bids.reduce(function(x,y){return x+y},0);
    if(sum<11){G.dealer=(G.dealer+1)%4;newDeal(G);G.note='Nur '+sum+' angesagt, neu gemischt.';return true}
    G.phase='play';G.turn=(G.dealer+1)%4;return true;
  }
  if(G.phase==='play'&&a.t==='card'){
    var c=legal(G,p).filter(function(x){return x.s===a.s&&x.r===a.r})[0];if(!c)return false;
    G.hands[p].splice(G.hands[p].indexOf(c),1);G.trick.push({p:p,c:c});
    if(G.trick.length===4){var b=best(G);G.lastWinner=b.p;G.won[b.p]++;G.phase='trickdone';G.turn=b.p}
    else G.turn=(p+1)%4;
    return true;
  }
  return false;
}
function finish(G){
  var d=G.bids.map(function(b,p){return G.won[p]>=b?wert(b):-wert(b)}),s=G.score;
  d.forEach(function(x,p){s[p]+=x});G.result={d:d};G.phase='end';
  /* Ein Team gewinnt, wenn einer 41 erreicht und der Partner über null steht. */
  var ok=[0,1].map(function(t){return (s[t]>=G.o.target&&s[t+2]>0)||(s[t+2]>=G.o.target&&s[t]>0)}),sum=[s[0]+s[2],s[1]+s[3]];
  if(ok[0]&&ok[1])G.winner=sum[0]===sum[1]?null:sum[0]>sum[1]?0:1;else if(ok[0]||ok[1])G.winner=ok[0]?0:1;
}
/* Computergegner */
function botAct(G,p){
  var h=G.hands[p],T=G.trump;
  if(G.phase==='bid'){
    var x=0,tr=h.filter(function(c){return c.s===T}).length;
    for(var s=0;s<4;s++){
      var f=h.filter(function(c){return c.s===s}),n=f.length;
      f.forEach(function(c){var v=val(c);x+=s===T?(v===14?1:v===13?.85:v===12?.65:v===11?.45:.22):(v===14?.85:v===13&&n>1?.55:v===12&&n>2?.2:0)});
      if(s===T)x+=Math.max(0,n-4)*.55;else if(n<2&&tr>1)x+=n?.35:.7;
    }
    return{t:'bid',n:Math.max(mindest(G,p),Math.min(13,Math.floor(x+.25)))};
  }
  var l=legal(G,p).slice().sort(function(a,b){return (a.s===T)-(b.s===T)||val(a)-val(b)}),want=G.won[p]<G.bids[p],mate=(p+2)%4,c;
  if(!G.trick.length){
    if(want)c=l.filter(function(k){return k.r===1&&k.s!==T})[0]||l.filter(function(k){return k.r===1})[0]||l.filter(function(k){return k.r===13&&k.s!==T})[0];
    c=c||l[0];
  }else{
    var b=best(G),wins=l.filter(function(k){return k.s===b.c.s?val(k)>val(b.c):k.s===T}),lastP=G.trick.length===3;
    var helps=b.p===mate&&G.won[mate]<G.bids[mate]&&(lastP||val(b.c)>12);
    if(wins.length&&!helps&&(want||b.p!==mate))c=lastP||wins[0].s===T&&b.c.s!==T?wins[0]:wins[wins.length-1];
    else c=l[0];
  }
  return{t:'card',s:c.s,r:c.r};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,legal:legal,mindest:mindest,wert:wert};
