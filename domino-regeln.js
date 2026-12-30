/* Domino: reine Spiellogik, ohne Anzeige.
   Ein Stein ist [a,b] mit a<=b. In der Kette liegt er gedreht als {a,b}: a zeigt nach links, b nach rechts.
   G.anker ist der zuerst gelegte Stein, G.turn der Platz (0 bis 3), der dran ist. */
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function steine(){var d=[],a,b;for(a=0;a<=6;a++)for(b=a;b<=6;b++)d.push([a,b]);return d}
function skey(s){return Math.min(s[0],s[1])+'-'+Math.max(s[0],s[1])}
function augen(h){return h.reduce(function(n,s){return n+s[0]+s[1]},0)}
function sortiere(h){return h.sort(function(x,y){return x[0]-y[0]||x[1]-y[1]})}
/* wer spielt mit: alle Menschen, dazu Computer bis zur gewünschten Zahl. Zu zweit sitzt man sich gegenüber. */
var REIHE=[0,2,1,3];
function plaetze(n,belegt){
  var l=[0,1,2,3].filter(function(p){return p===0||belegt&&belegt[p]});
  REIHE.forEach(function(p){if(l.length<n&&l.indexOf(p)<0)l.push(p)});
  return l.sort();
}
function weiter(G,p){var i=0;do{p=(p+1)%4;i++}while(G.aktiv.indexOf(p)<0&&i<4);return p}
/* offene Enden [links, rechts], null = noch nichts gelegt */
function enden(G){return G.kette.length?[G.kette[0].a,G.kette[G.kette.length-1].b]:null}
/* an welche Seiten passt der Stein? */
function seiten(G,s){
  var e=enden(G);if(!e)return !G.muss||skey(G.muss)===skey(s)?['r']:[];
  var l=[];if(s[0]===e[0]||s[1]===e[0])l.push('l');if(s[0]===e[1]||s[1]===e[1])l.push('r');return l;
}
function kann(G,p){return G.hands[p].some(function(s){return seiten(G,s).length>0})}
function darfZiehen(G){return !!G.o.zieh&&G.stock.length>0}
/* gesperrt: keiner kann legen und es gibt nichts mehr zu ziehen */
function gesperrt(G){return !darfZiehen(G)&&!G.aktiv.some(function(p){return kann(G,p)})}

function geben(G){
  var n=G.o.n;G.aktiv=plaetze(n,G.belegt);
  var d=mischen(steine()),je=G.o.zieh&&G.aktiv.length>2?5:7;
  G.hands=[0,1,2,3].map(function(p){return G.aktiv.indexOf(p)>=0?sortiere(d.splice(0,je)):[]});
  G.stock=d;G.kette=[];G.anker=0;G.muss=null;G.passe=0;G.said=['','','',''];G.fehlt=[{},{},{},{}];G.last=null;G.phase='play';G.ergebnis=null;G.winner=null;
  if(G.starter===null||G.aktiv.indexOf(G.starter)<0){
    /* Erste Runde: der höchste Pasch fängt an (liegt keiner auf der Hand, der höchste Stein) */
    var best=null;
    G.aktiv.forEach(function(p){G.hands[p].forEach(function(s){var w=(s[0]===s[1]?100:0)+s[0]+s[1]+s[1]/10;if(!best||w>best.w)best={w:w,p:p,s:s}})});
    G.starter=best.p;G.muss=best.s.slice();
  }
  G.turn=G.starter;
}
function neu(G){G.punkte=[0,0,0,0];G.round=1;G.starter=null;geben(G)}
function newGame(o){
  var n=o&&+o.n>=2&&+o.n<=4?+o.n:2;
  var G={o:{n:n,zieh:!(o&&o.zieh===false),target:o&&+o.target>0?+o.target:100,stufe:o&&+o.stufe||3},belegt:o&&o.belegt||null,v:0,id:0};
  neu(G);return G;
}
function ende(G,p){
  var werte=[0,1,2,3].map(function(q){return G.aktiv.indexOf(q)>=0?augen(G.hands[q]):null}),art='domino',wer=p,plus=0;
  if(wer===undefined){
    art='gesperrt';var min=Math.min.apply(null,G.aktiv.map(function(q){return werte[q]})),l=G.aktiv.filter(function(q){return werte[q]===min});
    wer=l.length===1?l[0]:null;
  }
  if(wer!==null){G.aktiv.forEach(function(q){if(q!==wer)plus+=werte[q]});if(art==='gesperrt')plus-=werte[wer];G.punkte[wer]+=plus;if(G.punkte[wer]>=G.o.target)G.winner=wer}
  G.ergebnis={art:art,sieger:wer,plus:plus,werte:werte};G.phase='end';G.id++;
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(!a)return false;
  if(a.t==='next'){
    if(G.phase!=='end')return false;
    if(G.winner!==null){neu(G);G.id++;return true}
    var w=G.ergebnis.sieger;G.starter=w!==null?w:weiter(G,G.starter);G.round++;geben(G);G.id++;return true;
  }
  if(G.phase!=='play'||p!==G.turn||G.aktiv.indexOf(p)<0)return false;
  var h=G.hands[p],e=enden(G);
  if(a.t==='leg'){
    if(!a.k||(a.seite!=='l'&&a.seite!=='r'))return false;
    var i=-1;h.forEach(function(s,j){if(skey(s)===skey(a.k))i=j});if(i<0)return false;
    var s=h[i],seite=e?a.seite:'r';if(seiten(G,s).indexOf(seite)<0)return false;
    h.splice(i,1);
    if(!e)G.kette.push({a:s[0],b:s[1]});
    else if(seite==='l'){G.kette.unshift({a:s[0]===e[0]?s[1]:s[0],b:e[0]});G.anker++}
    else G.kette.push({a:e[1],b:s[0]===e[1]?s[1]:s[0]});
    G.muss=null;G.passe=0;G.said[p]='';G.last={t:'leg',p:p,k:s.slice(),seite:seite,id:++G.id};
    if(!h.length){ende(G,p);return true}
    if(gesperrt(G)){ende(G);return true}
    G.turn=weiter(G,p);return true;
  }
  if(a.t==='zieh'){
    if(!darfZiehen(G)||kann(G,p))return false;
    if(e){G.fehlt[p][e[0]]=1;G.fehlt[p][e[1]]=1}
    var z=G.stock.pop();h.push(z);G.said[p]='Ich ziehe';G.last={t:'zieh',p:p,id:++G.id};
    /* gezogene Zahlen könnte man jetzt wieder haben */
    delete G.fehlt[p][z[0]];delete G.fehlt[p][z[1]];
    if(gesperrt(G))ende(G);
    return true;
  }
  if(a.t==='passe'){
    if(darfZiehen(G)||kann(G,p))return false;
    if(e){G.fehlt[p][e[0]]=1;G.fehlt[p][e[1]]=1}
    G.said[p]='Ich passe';G.passe++;G.last={t:'passe',p:p,id:++G.id};
    if(G.passe>=G.aktiv.length){ende(G);return true}
    G.turn=weiter(G,p);return true;
  }
  return false;
}
/* ---- Computer: sieht nur die eigene Hand, die Kette und wer wobei gepasst hat ---- */
function botAct(G,p){
  if(!kann(G,p))return{t:darfZiehen(G)?'zieh':'passe'};
  var h=G.hands[p],e=enden(G),best=null,q=weiter(G,p);
  /* Stufe 1 legt irgendetwas Passendes, Stufe 2 oft auch, Stufe 3 rechnet immer */
  if(Math.random()<(G.o.stufe===1?.9:G.o.stufe===2?.35:0)){var frei=[];h.forEach(function(s){seiten(G,s).forEach(function(x){frei.push({t:'leg',k:s.slice(),seite:x})})});if(frei.length)return frei[Math.floor(Math.random()*frei.length)]}
  h.forEach(function(s){
    seiten(G,s).forEach(function(seite){
      var rest=h.filter(function(x){return x!==s}),neu;
      if(!e)neu=[s[0],s[1]];
      else{var i=seite==='l'?0:1,andere=s[0]===e[i]?s[1]:s[0];neu=e.slice();neu[i]=andere}
      /* hohe Steine loswerden, Paschs früh, und hinterher selbst noch legen können */
      var w=(s[0]+s[1])*.45+(s[0]===s[1]?3.5:0);
      var passt=rest.filter(function(x){return x[0]===neu[0]||x[1]===neu[0]||x[0]===neu[1]||x[1]===neu[1]}).length;
      w+=Math.min(passt,4)*1.8+(passt?2:0);
      w+=((G.fehlt[q][neu[0]]?1:0)+(G.fehlt[q][neu[1]]?1:0))*1.5;
      w+=Math.random()*1.5;
      if(!best||w>best.w)best={w:w,a:{t:'leg',k:s.slice(),seite:seite}};
    });
  });
  return best.a;
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,seiten:seiten,enden:enden,kann:kann,darfZiehen:darfZiehen,augen:augen,skey:skey,plaetze:plaetze};
