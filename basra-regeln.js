/* Basra: reine Spiellogik, ohne Anzeige. Plätze 0 und 2 spielen gegen 1 und 3. */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function sortHand(h){return h.sort(function(a,b){return a.r-b.r||a.s-b.s})}
function feger(c){return c.r===11||(c.r===7&&c.s===2)}
function gebe(G){G.hands=[0,1,2,3].map(function(){return sortHand(G.draw.splice(0,4))});G.gang++}
function newDeal(G){
  var d=[],s,r,i;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});mischen(d);
  /* Bube und Karo 7 dürfen am Anfang nicht offen liegen */
  G.tisch=[];for(i=0;G.tisch.length<4;)if(feger(d[i]))i++;else G.tisch.push(d.splice(i,1)[0]);
  G.draw=mischen(d);G.gang=0;gebe(G);G.karten=[[],[]];G.basra=[0,0];G.letzter=null;G.last=null;G.said=['','','',''];G.turn=G.starter;G.phase='play';G.res=null;
}
function newGame(o){var G={o:o||{},target:(o&&o.target)||101,punkte:[0,0],winner:null,round:1,starter:Math.floor(Math.random()*4),v:0,id:0};newDeal(G);return G}
/* Was nimmt diese Karte mit? Gleiche Karten und alle Zahlen, die zusammen denselben Wert ergeben. */
function fang(tisch,c){
  if(!tisch.length)return[];
  if(feger(c))return tisch.slice();
  var gleich=tisch.filter(function(x){return x.r===c.r});if(c.r>10)return gleich;
  var z=tisch.filter(function(x){return x.r<c.r}).slice(0,13),n=z.length,m,i,sum,gr=[],best=0,bn=0;
  for(m=1;m<1<<n;m++){sum=0;for(i=0;i<n;i++)if(m>>i&1)sum+=z[i].r;if(sum===c.r)gr.push(m)}
  function zahl(x){var k=0;while(x){x&=x-1;k++}return k}
  (function such(k,b){var q=zahl(b);if(q>bn){bn=q;best=b}for(;k<gr.length;k++)if(!(gr[k]&b))such(k+1,b|gr[k])})(0,0);
  return gleich.concat(z.filter(function(x,j){return best>>j&1}));
}
function wieviel(c){return c.r===11||c.r===1?1:c.r===10&&c.s===2?3:c.r===2&&c.s===3?2:0}
function weiter(G){
  G.turn=(G.turn+1)%4;
  if(G.hands.some(function(h){return h.length}))return;
  if(G.draw.length){gebe(G);return}
  if(G.letzter!==null)G.karten[G.letzter%2]=G.karten[G.letzter%2].concat(G.tisch);G.tisch=[];
  G.res=[0,1].map(function(t){var k=G.karten[t].reduce(function(a,c){return a+wieviel(c)},0),m=G.karten[t].length>26?30:0;return{karten:G.karten[t].length,mehr:m,bild:k,basra:G.basra[t],plus:k+m+G.basra[t]*10}});
  G.res.forEach(function(r,t){G.punkte[t]+=r.plus});
  if(Math.max(G.punkte[0],G.punkte[1])>=G.target&&G.punkte[0]!==G.punkte[1])G.winner=G.punkte[0]>G.punkte[1]?0:1;
  G.phase='end';G.starter=(G.starter+1)%4;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){if(G.phase!=='end')return false;if(G.winner!==null){G.punkte=[0,0];G.winner=null}G.round++;newDeal(G);return true}
  if(a.t==='clear'){
    if(G.phase!=='nimm')return false;var l=G.last;G.karten[l.p%2]=G.karten[l.p%2].concat(l.take,[l.c]);
    G.tisch=G.tisch.filter(function(x){return !l.take.some(function(y){return y.s===x.s&&y.r===x.r})&&!(x.s===l.c.s&&x.r===l.c.r)});G.letzter=l.p;G.said=['','','',''];G.phase='play';weiter(G);return true;
  }
  if(a.t==='lay'){
    if(G.phase!=='play'||p!==G.turn)return false;
    var h=G.hands[p],c=a.c&&h.filter(function(x){return x.s===a.c.s&&x.r===a.c.r})[0];if(!c)return false;
    h.splice(h.indexOf(c),1);var t=fang(G.tisch,c),b=t.length>0&&t.length===G.tisch.length&&!feger(c);
    G.last={p:p,c:c,take:t,basra:b,id:++G.id};G.tisch.push(c);G.said=['','','',''];
    if(t.length){G.phase='nimm';if(b){G.basra[p%2]++;G.said[p]='Basra!'}}else weiter(G);
    return true;
  }
  return false;
}
/* ---- Computer: kennt nur die eigene Hand und den Tisch ---- */
function botAct(G,p){
  var h=G.hands[p],T=G.tisch;
  var best=h.map(function(c){
    var t=fang(T,c),w;
    if(t.length){w=6+t.length+wieviel(c)+t.reduce(function(a,x){return a+wieviel(x)*2},0);if(t.length===T.length&&!feger(c))w+=30;if(feger(c)&&t.length<3)w-=9}
    else{
      /* so ablegen, dass der Nächste keine Basra machen kann */
      var sum=T.reduce(function(a,x){return a+(x.r>10?20:x.r)},0)+(c.r>10?20:c.r);w=-wieviel(c)*3-(feger(c)?12:0)+(sum>10?3:-2)+(c.r>11&&T.length?1:0);
    }
    return{c:c,w:w+Math.random()};
  }).sort(function(a,b){return b.w-a.w})[0];
  return{t:'lay',c:best.c};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,fang:fang};
