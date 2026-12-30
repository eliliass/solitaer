/* Konkan (arabisches Rommé): reine Spiellogik, ohne Anzeige.
   Karte {s,r}: s = Farbe 0 bis 3, 4 = Joker. r = Rang 1 bis 13 (Joker 14), beim zweiten Blatt plus 20. */
var NAMES=['Pik','Herz','Karo','Kreuz','Joker'],EIN={};
(function(){var n={1:'Ass',11:'Bube',12:'Dame',13:'König',14:' '},r;for(r=1;r<=14;r++){EIN[r]=n[r]===undefined?String(r):n[r];EIN[r+20]=EIN[r]}})();
var OEFFNEN=51;
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function kid(c){return c.s+'-'+c.r}
function rang(c){return c.r%20}
function istJoker(c){return c.s===4}
/* Was eine Karte auf der Hand als Minuspunkte kostet */
function kosten(c){var r=rang(c);return c.s===4?15:r===1?11:r>10?10:r}
/* Wert an einer Stelle der Folge: 1 ist das tiefe Ass, 14 das hohe */
function stelle(v){return v===1?1:v===14?11:v>10?10:v}
function sortHand(h){function v(c){return c.s===4?99:rang(c)===1?14:rang(c)}return h.sort(function(a,b){return a.s-b.s||v(a)-v(b)||a.r-b.r})}
function neuesBlatt(){
  var d=[],n,s,r;for(n=0;n<2;n++){for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r+20*n});d.push({s:4,r:14+20*n})}return d;
}

/* ---------- Auslagen ---------- */
function satzWert(r,n){return n*(r===1?11:r>10?10:r)}
function folgeWert(lo,n){var p=0,i;for(i=0;i<n;i++)p+=stelle(lo+i);return p}
/* Liest Karten als eine Auslage: Satz (gleicher Rang, verschiedene Farben) oder Folge (eine Farbe). null = geht nicht */
function ordnen(karten){
  var n=karten.length;if(n<3)return null;
  var joker=karten.filter(istJoker),echt=karten.filter(function(c){return !istJoker(c)});
  if(joker.length>1||echt.length<2)return null;
  var best=null,farben={},r=rang(echt[0]);
  if(n<=4&&echt.every(function(c){if(farben[c.s]||rang(c)!==r)return false;return farben[c.s]=true}))
    best={typ:'s',r:r,cards:echt.slice().sort(function(a,b){return a.s-b.s}).concat(joker),pts:satzWert(r,n)};
  var s=echt[0].s;
  if(n<=13&&echt.every(function(c){return c.s===s}))[1,14].forEach(function(ass){
    var an={},lo=99,hi=0,ok=true;
    echt.forEach(function(c){var v=rang(c)===1?ass:rang(c);if(an[v])ok=false;an[v]=c;lo=Math.min(lo,v);hi=Math.max(hi,v)});
    if(!ok||hi-lo+1>n)return;
    if(hi-lo+1<n){if(hi<14)hi++;else lo--}
    var l=[],v,j=0;for(v=lo;v<=hi;v++){if(an[v])l.push(an[v]);else l.push(joker[j++])}
    var p=folgeWert(lo,n);if(!best||p>best.pts)best={typ:'f',s:s,lo:lo,cards:l,pts:p};
  });
  return best;
}
/* Karten an eine liegende Auslage anlegen. Ein Joker, der schon liegt, behält seinen Platz. */
function anlegen(m,neu){
  if(!neu.length)return null;
  var alle=m.cards.concat(neu),joker=alle.filter(istJoker),echt=neu.filter(function(c){return !istJoker(c)}),nj=neu.length-echt.length,i;
  if(joker.length>1)return null;
  if(m.typ==='s'){
    var farben={};if(alle.length>4)return null;
    for(i=0;i<alle.length;i++){var c=alle[i];if(istJoker(c))continue;if(rang(c)!==m.r||farben[c.s])return null;farben[c.s]=1}
    return{o:m.o,typ:'s',r:m.r,cards:alle,pts:satzWert(m.r,alle.length)};
  }
  var n=alle.length;if(n>13||!echt.every(function(c){return c.s===m.s}))return null;
  var best=null,hat=m.lo+m.cards.length-1;
  [1,14].forEach(function(ass){
    var an={},lo=m.lo,hi=hat,ok=true,v;
    m.cards.forEach(function(c,k){an[m.lo+k]=c});
    echt.forEach(function(c){var v=rang(c)===1?ass:rang(c);if(an[v])ok=false;an[v]=c;lo=Math.min(lo,v);hi=Math.max(hi,v)});
    if(!ok||hi-lo+1>n)return;
    if(hi-lo+1<n){if(hi<14)hi++;else if(lo>1)lo--;else return}
    var l=[],frei=0;for(v=lo;v<=hi;v++){if(an[v])l.push(an[v]);else{if(frei>=nj)return;l.push(neu.filter(istJoker)[frei++])}}
    var p=folgeWert(lo,n);if(!best||p>best.pts)best={o:m.o,typ:'f',s:m.s,lo:lo,cards:l,pts:p};
  });
  return best;
}
/* Liegt ein Joker für genau diese Karte da, darf man sie gegen ihn tauschen.
   Beim Satz erst, wenn er zu viert ist: vorher stehen noch zwei Farben offen. */
function tauschbar(m,c){
  if(istJoker(c))return null;
  var j=-1,i;for(i=0;i<m.cards.length;i++)if(istJoker(m.cards[i]))j=i;
  if(j<0)return null;
  if(m.typ==='s'){
    if(m.cards.length!==4||rang(c)!==m.r||m.cards.some(function(x){return x.s===c.s}))return null;
  }else{
    var v=m.lo+j;if(c.s!==m.s||rang(c)!==(v===14?1:v))return null;
  }
  var l=m.cards.slice(),joker=l[j];l[j]=c;
  return{m:{o:m.o,typ:m.typ,r:m.r,s:m.s,lo:m.lo,cards:l,pts:m.pts},joker:joker};
}

/* ---------- Die beste Aufteilung einer Hand ---------- */
/* alle Auslagen, die in diesen Karten stecken, als Bitmasken */
function moeglich(h){
  var liste={},joker=[],r,s,i;
  h.forEach(function(c,i){if(istJoker(c))joker.push(i)});
  function merke(mask,n,pts){var a=liste[mask];if(!a||a.pts<pts)liste[mask]={mask:mask,n:n,pts:pts}}
  for(r=1;r<=13;r++){
    var nach=[[],[],[],[]];h.forEach(function(c,i){if(!istJoker(c)&&rang(c)===r)nach[c.s].push(i)});
    (function satz(s,mask,n){
      if(s===4){
        if(n>=3)merke(mask,n,satzWert(r,n));
        if(n>=2&&n<4)joker.forEach(function(j){merke(mask|1<<j,n+1,satzWert(r,n+1))});
        return;
      }
      satz(s+1,mask,n);nach[s].forEach(function(i){satz(s+1,mask|1<<i,n+1)});
    })(0,0,0);
  }
  for(s=0;s<4;s++){
    var an=[];for(i=0;i<=14;i++)an.push([]);
    h.forEach(function(c,i){if(c.s!==s)return;var v=rang(c);an[v].push(i);if(v===1)an[14].push(i)});
    for(var lo=1;lo<=12;lo++)(function folge(v,mask,n,echt,pts,hatJoker){
      if(n>=3&&echt>=2)merke(mask,n,pts);
      if(v>14||n>=13)return;
      an[v].forEach(function(i){if(!(mask&1<<i))folge(v+1,mask|1<<i,n+1,echt+1,pts+stelle(v),hatJoker)});
      if(!hatJoker)joker.forEach(function(j){folge(v+1,mask|1<<j,n+1,echt,pts+stelle(v),true)});
    })(lo,0,0,0,0,false);
  }
  return Object.keys(liste).map(function(k){return liste[k]});
}
/* o.muss = Karte, die dabei sein muss. o.viele = möglichst viele Karten statt möglichst viele Punkte.
   o.alle = jede Karte muss aufgehen. Ohne o.alle bleibt immer mindestens eine Karte zum Abwerfen übrig.
   Ergebnis {g:[[Schlüssel]],pts,n} oder null */
function besteAuslage(h,o){
  o=o||{};if(h.length<3)return null;
  var mk=moeglich(h),von=h.map(function(){return[]}),memo={},voll=(1<<h.length)-1;
  mk.forEach(function(a){a.w=o.viele?a.n*1000+a.pts:a.pts*100+a.n;for(var i=0;i<h.length;i++)if(a.mask&1<<i)von[i].push(a)});
  function f(mask){
    if(!mask)return{w:0,a:null};
    var m=memo[mask];if(m!==undefined)return m;
    var i=0;while(!(mask&1<<i))i++;
    var best=null,rest;
    if(!o.alle){rest=f(mask&~(1<<i));best={w:rest.w,a:rest.a}}
    von[i].forEach(function(a){
      if((a.mask&mask)!==a.mask)return;var r=f(mask&~a.mask);if(!r)return;
      var w=a.w+r.w;if(!best||w>best.w)best={w:w,a:{hier:a,dann:r.a}};
    });
    return memo[mask]=best;
  }
  var muss=-1;if(o.muss)h.forEach(function(c,i){if(kid(c)===o.muss)muss=i});
  if(o.muss&&muss<0)return null;
  function loese(mask){
    if(muss<0)return f(mask);
    var best=null;von[muss].forEach(function(a){
      if((a.mask&mask)!==a.mask)return;var r=f(mask&~a.mask);if(!r)return;
      var w=a.w+r.w;if(!best||w>best.w)best={w:w,a:{hier:a,dann:r.a}};
    });return best;
  }
  function form(r){
    if(!r||!r.a)return null;var g=[],pts=0,n=0,k;
    for(k=r.a;k;k=k.dann){var a=k.hier;g.push(h.filter(function(c,i){return a.mask&1<<i}).map(kid));pts+=a.pts;n+=a.n}
    return{g:g,pts:pts,n:n,w:r.w};
  }
  var e=form(loese(voll));
  if(o.alle)return e;
  if(e&&e.n===h.length){
    e=null;h.forEach(function(c,i){var x=form(loese(voll&~(1<<i)));if(x&&(!e||x.w>e.w))e=x});
  }
  return e;
}

/* ---------- Spiel ---------- */
function newDeal(G){
  var d=mischen(neuesBlatt());
  G.hands=[0,1,2,3].map(function(){return sortHand(d.splice(0,14))});
  G.draw=d;G.ablage=[];G.melds=[];G.offen=[false,false,false,false];G.said=['','','',''];G.misch=0;G.zuege=0;G.last=null;G.res=null;G.aus=null;G.hand=false;G.phase='play';
  beginne(G,G.starter);
}
function beginne(G,p){G.turn=p;G.drew=false;G.pflicht=null;G.neu=null;G.verzicht=null;G.warOffen=G.offen[p];G.fremd=false}
function newGame(o){
  var G={o:o||{},target:(o&&o.target)||5,total:[0,0,0,0],winner:null,round:1,nr:1,starter:Math.floor(Math.random()*4),v:0,id:0};
  newDeal(G);return G;
}
/* aus = wer keine Karte mehr hat, null = der Stapel ist aufgebraucht */
function ende(G,aus){
  G.aus=aus;G.hand=aus!==null&&!G.warOffen&&!G.fremd;
  var f=G.hand?2:1;
  G.res=[0,1,2,3].map(function(p){
    if(p===aus)return G.hand?-60:-30;
    return f*(G.offen[p]?G.hands[p].reduce(function(a,c){return a+kosten(c)},0):100);
  });
  G.res.forEach(function(v,p){G.total[p]+=v});
  if(G.nr>=G.target){
    var min=Math.min.apply(null,G.total),b=[0,1,2,3].filter(function(p){return G.total[p]===min});
    /* Gleichstand an der Spitze: es wird noch eine Runde gespielt */
    if(b.length===1)G.winner=b[0];
  }
  G.phase='end';G.drew=false;G.pflicht=null;
}
/* darf p die oberste Karte der Ablage nehmen? Nur, wenn er sie sofort auslegen kann */
function kannNehmen(G,p){
  if(!G.ablage.length)return false;
  var c=G.ablage[G.ablage.length-1],h=G.hands[p].concat([c]),k=kid(c);
  if(!G.offen[p]){var b=besteAuslage(h,{muss:k});if(b&&b.pts>=OEFFNEN)return true;b=besteAuslage(h,{muss:k,viele:true});return !!b&&b.n===h.length-1}
  if(besteAuslage(h,{muss:k}))return true;
  return G.melds.some(function(m){return anlegen(m,[c])||tauschbar(m,c)});
}
/* sucht Schlüssel in der Hand, jeden nur einmal */
function holen(h,keys){
  if(!keys||!keys.length)return null;var l=[],da={},i,j;
  for(i=0;i<keys.length;i++){
    if(da[keys[i]])return null;da[keys[i]]=1;
    for(j=0;j<h.length;j++)if(kid(h[j])===keys[i])break;
    if(j===h.length)return null;l.push(h[j]);
  }
  return l;
}
function ohne(h,l){return h.filter(function(c){return l.indexOf(c)<0})}
function meldAct(G,p,a){
  var h=G.hands[p],neu=[],benutzt=[],pts=0,i;
  if(!a.g||!a.g.length)return false;
  for(i=0;i<a.g.length;i++){
    var l=holen(h,a.g[i]);if(!l||l.some(function(c){return benutzt.indexOf(c)>=0}))return false;
    var m=ordnen(l);if(!m)return false;m.o=p;neu.push(m);pts+=m.pts;benutzt=benutzt.concat(l);
  }
  var rest=ohne(h,benutzt),pf=G.pflicht!==null&&benutzt.some(function(c){return kid(c)===G.pflicht});
  if(!rest.length||(G.pflicht!==null&&!pf&&rest.length<2))return false;
  /* Rauskommen: 51 Punkte, außer man wird alles auf einmal los (Hand) */
  if(!G.offen[p]&&((G.pflicht!==null&&!pf)||(pts<OEFFNEN&&rest.length>1)))return false;
  var erst=!G.offen[p];
  G.hands[p]=rest;G.melds=G.melds.concat(neu);G.offen[p]=true;if(pf)G.pflicht=null;
  G.said[p]='';G.last={p:p,t:'meld',erst:erst,pts:pts,m:G.melds.length-neu.length,n:neu.length,id:++G.id};return true;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){
    if(G.phase!=='end')return false;
    if(G.winner!==null){G.total=[0,0,0,0];G.winner=null;G.nr=1}else G.nr++;
    G.round++;G.starter=(G.starter+1)%4;newDeal(G);return true;
  }
  if(G.phase!=='play'||p!==G.turn)return false;
  var h=G.hands[p],c,l,m;
  if(a.t==='draw'){
    if(G.drew)return false;
    if(!G.draw.length){
      if(G.misch>=2||G.ablage.length<2){G.last={p:p,t:'leer',id:++G.id};ende(G,null);return true}
      var oben=G.ablage.pop();G.draw=mischen(G.ablage);G.ablage=[oben];G.misch++;
    }
    c=G.draw.shift();h.push(c);sortHand(h);G.drew=true;G.neu=kid(c);G.said[p]='';G.last={p:p,t:'draw',id:++G.id};return true;
  }
  if(a.t==='take'){
    if(G.drew||!kannNehmen(G,p))return false;
    c=G.ablage.pop();h.push(c);sortHand(h);G.drew=true;G.pflicht=G.neu=kid(c);G.said[p]='';G.last={p:p,t:'take',k:kid(c),id:++G.id};return true;
  }
  if(!G.drew)return false;
  if(a.t==='back'){
    if(G.pflicht===null)return false;l=holen(h,[G.pflicht]);if(!l)return false;
    G.hands[p]=ohne(h,l);G.ablage.push(l[0]);G.drew=false;G.verzicht=G.pflicht;G.pflicht=G.neu=null;G.last={p:p,t:'back',id:++G.id};return true;
  }
  if(a.t==='meld')return meldAct(G,p,a);
  if(a.t==='add'||a.t==='swap'){
    m=G.melds[a.m];if(!m||!G.offen[p])return false;
    l=holen(h,a.t==='add'?a.k:[a.k]);if(!l)return false;
    var rest=ohne(h,l),pf=G.pflicht!==null&&l.some(function(c){return kid(c)===G.pflicht});
    if(a.t==='add'){
      var x=anlegen(m,l);if(!x||!rest.length||(G.pflicht!==null&&!pf&&rest.length<2))return false;
      G.melds[a.m]=x;G.hands[p]=rest;
    }else{
      var t=tauschbar(m,l[0]);if(!t)return false;
      G.melds[a.m]=t.m;rest.push(t.joker);G.hands[p]=sortHand(rest);G.neu=kid(t.joker);
    }
    if(pf)G.pflicht=null;if(m.o!==p)G.fremd=true;G.said[p]='';G.last={p:p,t:a.t,m:a.m,id:++G.id};return true;
  }
  if(a.t==='discard'){
    if(G.pflicht!==null)return false;l=holen(h,[a.k]);if(!l)return false;
    if(istJoker(l[0])&&!h.every(istJoker))return false;
    G.hands[p]=ohne(h,l);G.ablage.push(l[0]);G.said[p]='';G.last={p:p,t:'discard',k:a.k,id:++G.id};G.zuege++;
    if(!G.hands[p].length){ende(G,p);G.said[p]=G.hand?'Hand!':'Fertig!'}
    else if(G.zuege>600)ende(G,null);
    else beginne(G,(p+1)%4);
    return true;
  }
  return false;
}

/* ---- Computer: sieht nur die eigene Hand, die Auslagen und die Ablage ---- */
function ablegen(G,p){
  var h=G.hands[p],offen=G.offen[p],b=besteAuslage(h,{viele:true}),drin={};
  if(b)b.g.forEach(function(g){g.forEach(function(k){drin[k]=1})});
  var nur=h.every(istJoker),best=null;
  h.forEach(function(c){
    if(istJoker(c)&&!nur)return;
    var v=rang(c),n=0;
    h.forEach(function(o){
      if(o===c||istJoker(o))return;var w=rang(o);
      if(o.s===c.s){var d=Math.abs(w-v);if(v===1)d=Math.min(d,Math.abs(14-w));if(w===1)d=Math.min(d,Math.abs(14-v));if(d===1)n+=3;else if(d===2)n+=1.5;else if(d===0)n-=.5}
      else if(w===v)n+=2.5;
    });
    n=Math.min(n,8)+(drin[kid(c)]?10:0)+(offen?-kosten(c)*.25:kosten(c)*.12)+Math.random()*.5;
    if(G.melds.some(function(m){return anlegen(m,[c])}))n+=1.5;
    if(!best||n<best.n)best={n:n,c:c};
  });
  return{t:'discard',k:kid(best.c)};
}
function anlegbar(G,p,nur){
  var h=G.hands[p],i,j;
  for(i=0;i<h.length;i++){
    if(nur&&kid(h[i])!==nur)continue;
    for(j=0;j<G.melds.length;j++){
      if(tauschbar(G.melds[j],h[i]))return{t:'swap',m:j,k:kid(h[i])};
    }
  }
  if(h.length<2)return null;
  for(i=0;i<h.length;i++){
    if(nur&&kid(h[i])!==nur)continue;
    for(j=0;j<G.melds.length;j++)if(anlegen(G.melds[j],[h[i]]))return{t:'add',m:j,k:[kid(h[i])]};
  }
  return null;
}
function botAct(G,p){
  if(G.phase!=='play')return{t:'next'};
  var h=G.hands[p],offen=G.offen[p],b,x;
  if(!G.drew){
    var o=G.ablage[G.ablage.length-1];
    if(o&&!istJoker(o)&&G.verzicht!==kid(o)&&kannNehmen(G,p))return{t:'take'};
    if(o&&istJoker(o)&&G.verzicht!==kid(o)&&offen&&kannNehmen(G,p))return{t:'take'};
    return{t:'draw'};
  }
  if(!offen){
    b=besteAuslage(h,{muss:G.pflicht});if(b&&b.pts>=OEFFNEN)return{t:'meld',g:b.g};
    b=besteAuslage(h,{muss:G.pflicht,viele:true});if(b&&b.n===h.length-1)return{t:'meld',g:b.g};
    return G.pflicht!==null?{t:'back'}:ablegen(G,p);
  }
  if(G.pflicht!==null){
    b=besteAuslage(h,{muss:G.pflicht,viele:true});if(b)return{t:'meld',g:b.g};
    return anlegbar(G,p,G.pflicht)||{t:'back'};
  }
  b=besteAuslage(h,{viele:true});if(b)return{t:'meld',g:b.g};
  x=anlegbar(G,p);if(x)return x;
  return ablegen(G,p);
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,ordnen:ordnen,anlegen:anlegen,tauschbar:tauschbar,besteAuslage:besteAuslage,kannNehmen:kannNehmen,kid:kid,kosten:kosten,istJoker:istJoker};
