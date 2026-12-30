/* Arschloch: reine Spiellogik, ohne Anzeige */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
/* Ämter nach der Reihenfolge, in der die Hände leer werden */
var AMT=['Präsident','Vizepräsident','Vize-Arschloch','Arschloch'],PUNKTE=[3,2,1,0];
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
/* natürliche Höhe: Ass ist oben */
function hoehe(r){return r===1?14:r}
/* Stärke im Moment: eine Revolution dreht die Reihenfolge um */
function staerke(G,r){return G.rev?-hoehe(r):hoehe(r)}
/* Schlägt diesen Wert nichts mehr? */
function hoechste(G,r){return G.rev?r===(G.o.gross?2:7):r===1}
function sortHand(G,h){return h.sort(function(a,b){return staerke(G,a.r)-staerke(G,b.r)||a.s-b.s})}
function ck(c){return c.s+'-'+c.r}
/* nächster Platz nach p, auf den f zutrifft, sonst -1 */
function naechster(p,f){for(var i=1;i<4;i++){var q=(p+i)%4;if(f(q))return q}return -1}
function oben(G){return G.stapel.length?G.stapel[G.stapel.length-1]:null}
function newDeal(G){
  var d=[],s,r;for(s=0;s<4;s++)for(r=1;r<=13;r++)if(G.o.gross||r===1||r>=7)d.push({s:s,r:r});mischen(d);
  var je=d.length/4;G.rev=false;
  G.hands=[0,1,2,3].map(function(){return sortHand(G,d.splice(0,je))});
  G.stapel=[];G.weg=[];G.passt=[false,false,false,false];G.fertig=[];G.said=['','','',''];G.last=null;G.phase='play';G.chef=null;
  G.neu=[[],[],[],[]];G.ab=[[],[],[],[]];G.tausch=null;
  if(G.rang){
    var g=G.rang;G.starter=g[3];G.turn=-1;
    G.tausch={stufe:'nimm',i:0,plan:[{oben:g[0],unten:g[3],n:2},{oben:g[1],unten:g[2],n:1}]};
  }else G.turn=G.starter;
}
function newGame(o){
  o=o||{};
  var G={o:{gross:!!o.gross,rev:o.rev!==false},punkte:[0,0,0,0],amt:[null,null,null,null],rang:null,round:1,starter:Math.floor(Math.random()*4),v:0,id:0};
  newDeal(G);return G;
}
function gib(G,von,an,karten){
  karten.forEach(function(c){
    var h=G.hands[von];for(var i=0;i<h.length;i++)if(ck(h[i])===ck(c)){G.hands[an].push(h.splice(i,1)[0]);break}
    G.ab[von].push({k:ck(c),an:an});G.neu[an].push(ck(c));
  });
  sortHand(G,G.hands[an]);
}
/* Die unteren Ämter geben ihre besten Karten ab, ohne zu wählen */
function nimm(G){
  G.tausch.plan.forEach(function(t){var h=sortHand(G,G.hands[t.unten]);gib(G,t.unten,t.oben,h.slice(h.length-t.n))});
  G.tausch.stufe='wahl';G.turn=G.tausch.plan[0].oben;G.last={t:'nimm',id:++G.id};
}
/* Alle anderen haben gepasst: der Stich bleibt kurz liegen */
function stich(G,p){G.phase='stich';G.chef=p;G.turn=p}
function raeumen(G){
  G.stapel.forEach(function(z){G.weg=G.weg.concat(z.c)});G.stapel=[];G.passt=[false,false,false,false];G.said=['','','',''];
  function da(q){return G.hands[q].length>0}
  G.turn=da(G.chef)?G.chef:naechster(G.chef,da);G.phase='play';G.last={t:'clear',id:++G.id};
}
function ende(G){
  G.rang=G.fertig.concat([0,1,2,3].filter(function(q){return G.fertig.indexOf(q)<0}));
  G.rang.forEach(function(p,i){G.amt[p]=i;G.punkte[p]+=PUNKTE[i]});
  G.phase='end';
}
/* Liegen diese Karten richtig? Gleicher Wert, gleiche Anzahl wie oben und höher */
function passend(G,c){
  if(!c.length||c.some(function(x){return x.r!==c[0].r}))return false;
  var o=oben(G);return !o||(c.length===o.c.length&&staerke(G,c[0].r)>staerke(G,o.c[0].r));
}
/* Kann der Spieler den Stapel überhaupt schlagen? */
function kann(G,p){
  var o=oben(G);if(!o)return G.hands[p].length>0;
  var z={};G.hands[p].forEach(function(c){z[c.r]=(z[c.r]||0)+1});
  return Object.keys(z).some(function(r){return z[r]>=o.c.length&&staerke(G,+r)>staerke(G,o.c[0].r)});
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;newDeal(G);return true}
  /* macht nur der Gastgeber nach kurzer Pause: Zwangstausch und Abräumen */
  if(a.t==='clear'){
    if(G.tausch&&G.tausch.stufe==='nimm'){nimm(G);return true}
    if(G.phase!=='stich')return false;raeumen(G);return true;
  }
  if(G.phase!=='play'||p!==G.turn)return false;
  var h=G.hands[p],c=[];
  if(a.t==='gib'||a.t==='lay'){
    if(!Array.isArray(a.c))return false;
    for(var i=0;i<a.c.length;i++){
      var x=a.c[i],da=x&&h.filter(function(y){return y.s===x.s&&y.r===x.r})[0];if(!da||c.indexOf(da)>=0)return false;c.push(da);
    }
  }
  if(G.tausch){
    var t=G.tausch.plan[G.tausch.i];if(a.t!=='gib'||c.length!==t.n)return false;
    gib(G,t.oben,t.unten,c);G.last={t:'gib',von:t.oben,an:t.unten,n:t.n,id:++G.id};
    if(++G.tausch.i<G.tausch.plan.length)G.turn=G.tausch.plan[G.tausch.i].oben;else{G.tausch=null;G.turn=G.starter}
    return true;
  }
  function mit(q){return G.hands[q].length>0&&!G.passt[q]}
  if(a.t==='lay'){
    if(!passend(G,c))return false;
    c.forEach(function(x){h.splice(h.indexOf(x),1)});G.stapel.push({p:p,c:c});
    G.neu=[[],[],[],[]];G.ab=[[],[],[],[]];G.said[p]='';G.last={t:'lay',p:p,id:++G.id};
    if(c.length===4&&G.o.rev){G.rev=!G.rev;G.last.rev=true;G.said[p]='Revolution!';G.hands.forEach(function(l){sortHand(G,l)})}
    if(!h.length){
      G.fertig.push(p);G.last.fertig=G.fertig.length-1;G.said[p]='Fertig!';
      if(G.fertig.length===3){ende(G);return true}
    }else if(h.length===1&&!G.last.rev)G.said[p]='Letzte Karte!';
    var n=hoechste(G,c[0].r)?-1:naechster(p,mit);
    if(n<0)stich(G,p);else G.turn=n;
    return true;
  }
  if(a.t==='pass'){
    var o=oben(G);if(!o)return false;
    G.passt[p]=true;G.said[p]='Passe';G.last={t:'pass',p:p,id:++G.id};
    var m=naechster(p,function(q){return mit(q)&&q!==o.p});
    if(m<0)stich(G,o.p);else G.turn=m;
    return true;
  }
  return false;
}
/* ---- Computer: kennt nur die eigene Hand und wie viele Karten die anderen haben ---- */
function botAct(G,p){
  var h=G.hands[p],z={};h.forEach(function(c){(z[c.r]=z[c.r]||[]).push(c)});
  var gr=Object.keys(z).map(function(r){return z[r]}).sort(function(a,b){return staerke(G,a[0].r)-staerke(G,b[0].r)});
  if(G.tausch){
    /* abgeben: kleine Einzelkarten zuerst, Paare bleiben zusammen, das Höchste nie */
    function preis(c){return staerke(G,c.r)+(z[c.r].length-1)*5+(hoechste(G,c.r)?100:0)}
    return{t:'gib',c:h.slice().sort(function(a,b){return preis(a)-preis(b)}).slice(0,G.tausch.plan[G.tausch.i].n)};
  }
  var o=oben(G),knapp=Math.min.apply(null,G.hands.map(function(l,q){return q!==p&&l.length?l.length:99}));
  if(!o){
    /* Ausspielen: erst das Sichere, wenn danach nur noch eine Gruppe bleibt */
    if(gr.length===2&&hoechste(G,gr[1][0].r))return{t:'lay',c:gr[1]};
    var vier=gr.filter(function(g){return g.length===4})[0];
    if(vier&&G.o.rev&&gr.length>1){
      var rest=h.filter(function(c){return c.r!==vier[0].r}),m=rest.reduce(function(s,c){return s+hoehe(c.r)},0)/rest.length,mitte=G.o.gross?8:10.5;
      if(G.rev?m>mitte:m<mitte)return{t:'lay',c:vier};
    }
    /* steht jemand kurz vor dem Ende, lieber mehrere oder eine hohe Karte */
    if(knapp===1){var paar=gr.filter(function(g){return g.length>1})[0];return{t:'lay',c:paar||gr[gr.length-1]}}
    return{t:'lay',c:gr[0]};
  }
  var n=o.c.length,ok=gr.filter(function(g){return g.length>=n&&staerke(G,g[0].r)>staerke(G,o.c[0].r)});
  if(!ok.length)return{t:'pass'};
  function teuer(g){return staerke(G,g[0].r)+(g.length>n?6:0)}
  var best=ok.slice().sort(function(a,b){return teuer(a)-teuer(b)})[0];
  if(h.length===n)return{t:'lay',c:best.slice(0,n)};
  if(knapp>3&&h.length>4){
    if(best.length>n&&Math.random()<.7)return{t:'pass'};
    if(hoechste(G,best[0].r)&&Math.random()<.6)return{t:'pass'};
  }
  return{t:'lay',c:best.slice(0,n)};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,passend:passend,kann:kann,staerke:staerke,oben:oben,AMT:AMT};
