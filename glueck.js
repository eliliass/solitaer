/* Glückssträhne: die Chip-Anzeige oben eine Sekunde gedrückt halten, dann gewinnt im Casino fünf Minuten lang jede neue Runde.
   Diese Datei legt sich nur über die Ziehungen aus casino-regeln.js, casino-schnell.js und pferde-regeln.js (danach laden).
   Ist die Zeit um, laufen wieder genau die normalen Ziehungen. Gespeichert wird nur das Ende, so läuft die Uhr über Seiten hinweg. */
var Glueck=(function(){
var DAUER=300000,KEY='casino_glueck';
function rest(){var b=0;try{b=+localStorage.getItem(KEY)||0}catch(e){}var r=b-Date.now();return r>0&&r<=DAUER?r:0}
function an(){return rest()>0}
/* f ersetzt o[n], solange die Strähne läuft. f bekommt das Original als erstes */
function leg(o,n,f){var alt=o[n];o[n]=function(){return an()?f.apply(o,[alt.bind(o)].concat([].slice.call(arguments))):alt.apply(o,arguments)}}
var zuf=CR.zufall,rang=CR.rang;
/* alle Einträge mit dem höchsten Wert, davon ein zufälliger */
function bester(l,wert){var b=-Infinity,a=[];l.forEach(function(x){var w=wert(x);if(w>b){b=w;a=[x]}else if(w===b)a.push(x)});return a[zuf(a.length)]}
function reihe(n){for(var a=[],i=0;i<n;i++)a.push(i);return a}

/* ---------- Roulette, Automat, Baccarat ---------- */
leg(CR.RO,'dreh',function(alt,wetten){return bester(reihe(37),function(n){return CR.RO.auszahlung(wetten||{},n)})});
leg(CR.SL,'dreh',function(){var W=CR.SL.WALZE,l=CR.SL.LINIEN[zuf(5)];return l.map(function(r){return(W.indexOf(0)-r+W.length)%W.length})});
leg(CR.BA,'spiel',function(alt,schuh,wetten){
  var s=bester(['spieler','bank','gleich'],function(x){return CR.BA.auszahlung(wetten||{},x)}),R;do R=alt();while(R.sieger!==s);return R;
});
/* ---------- Blackjack ---------- Der Dealer muss ziehen und kauft sich immer über, eigene Karten gehen nie über 21 */
function vor(s,ab,gut){for(var i=ab;i<s.length;i++)if(gut(s[i])){var c=s.splice(i,1)[0];s.splice(ab,0,c);return}}
function zehn(c){return rang(c)>9}
leg(CR.BJ,'neu',function(alt,e){
  var s=CR.ziehe(CR.stapel(6),80),r=Math.min(10,rang(s[1])),z=r===1?5:r<7?10:12-r;
  vor(s,3,function(c){return Math.min(10,rang(c))===z});return alt(e,s);
});
leg(CR.BJ,'tu',function(alt,S,was){
  var h=S.h[S.i],ab=was==='teilen'?2:0;
  if(h&&(was==='karte'||was==='doppeln')){
    ab=1;var b=bester(S.s,function(c){var n=CR.BJ.wert(h.k.concat([c])).n;return n>21?-n:n});vor(S.s,0,function(c){return c===b});
  }
  for(var i=0;i<3;i++)vor(S.s,ab+i,zehn);return alt(S,was);
});
/* ---------- Video-Poker ---------- Royal Flush auf die Hand, und wer doch tauscht, bekommt das Beste, was noch geht */
function misch(a){return CR.ziehe(a,a.length)}
leg(CR.VP,'neu',function(alt,e){
  var S=alt(e),f=zuf(4)*13,k=misch([0,9,10,11,12].map(function(x){return f+x}));
  S.k=k;S.rest=CR.ziehe(reihe(52).filter(function(c){return k.indexOf(c)<0}),5);return S;
});
leg(CR.VP,'tausche',function(alt,S){
  var h=S.k.filter(function(c,i){return S.halt[i]}),n=5-h.length,d=reihe(52).filter(function(c){return S.k.indexOf(c)<0}),l=[],b,f,i;
  if(n){
    /* Straßen in einer Farbe direkt prüfen, den Rest würfeln */
    for(f=0;f<4;f++)for(b=0;b<10;b++){
      var z=[0,1,2,3,4].map(function(x){return f*13+(b+x)%13}),neu=z.filter(function(c){return h.indexOf(c)<0});
      if(neu.length===n&&neu.every(function(c){return d.indexOf(c)>=0}))l.push(neu);
    }
    if(n===1)d.forEach(function(c){l.push([c])});else for(i=0;i<4000;i++)l.push(CR.ziehe(d,n));
    var best=misch(bester(l,function(x){var p=CR.VP.hand(h.concat(x));return p<0?0:CR.VP.MAL[p]}));
    S.rest=S.rest.map(function(c,i){return S.halt[i]?c:best.pop()});
  }
  return alt(S);
});
/* ---------- Höher oder tiefer ---------- */
leg(CR.HT,'tippe',function(alt,S,hoch){
  for(var T,ok;;){T=JSON.parse(JSON.stringify(S));ok=alt(T,hoch);if(ok!==false)break}
  return ok===null?null:(Object.assign(S,T),ok);
});
/* ---------- Schnelle Spiele ---------- */
if(typeof CS!=='undefined'){
  /* die Rakete fliegt bis zum höchsten Punkt, abflug.html steigt dort von selbst aus */
  leg(CS.AB,'neu',function(){return 1000});
  /* liegt unter der Kachel eine Mine, rückt sie auf ein freies Feld */
  leg(CS.MI,'tippe',function(alt,S,f){
    var i=S.b.indexOf(f),frei=reihe(25).filter(function(x){return x!==f&&S.b.indexOf(x)<0&&S.auf.indexOf(x)<0});
    if(!S.ende&&i>=0&&frei.length)S.b[i]=frei[zuf(frei.length)];return alt(S,f);
  });
  leg(CS.KU,'neu',function(){var w=zuf(2);return reihe(CS.KU.R).map(function(){return w})});
  /* die Spur klappt, wie weit es danach ginge, wird normal neu gezogen */
  leg(CS.EN,'lauf',function(alt,S){
    if(!S.ende&&S.k>=S.bis)S.bis=S.k+1+CS.EN.neu(0,S.w).bis;S.bis=Math.min(S.bis,CS.EN.N);return alt(S);
  });
  leg(CS.RA,'dreh',function(alt,gratis){var l=gratis?CS.RA.GRATIS:CS.RA.FELD;return bester(reihe(20),function(i){return l[i]})});
  leg(CS.RU,'neu',function(alt,e){return alt(e,CS.RU.STUFEN.length-1)});
}
if(typeof PF!=='undefined')leg(PF,'einlauf',function(alt,f,rnd,wetten){
  var l=alt(f,rnd),p=[];l.forEach(function(a){l.forEach(function(b){if(a!==b)p.push([a,b])})});
  p=bester(p,function(x){return PF.auszahlung(f,wetten||{},x)});return p.concat(l.filter(function(i){return p.indexOf(i)<0}));
});

/* ---------- Uhr ---------- */
var CSS='#glueck{position:fixed;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 53px);width:46px;height:46px;z-index:40;pointer-events:none;border-radius:50%;background:radial-gradient(circle at 38% 28%,#4a1a26,#1b0509 78%);box-shadow:0 5px 14px #0009,0 0 16px #ffb02055;animation:gluein .55s cubic-bezier(.3,1.5,.4,1)}'+
'#glueck svg{position:absolute;inset:0;transform:rotate(-90deg)}#glueck circle{fill:none;stroke-width:4}#glueck .b{stroke:#ffffff1f}#glueck .r{stroke:var(--akzent,#f3c545);stroke-linecap:round;transition:stroke-dashoffset 1s linear}'+
'#glueck b{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:800 13px/1 -apple-system,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em}'+
'#glueck.knapp .r{stroke:#ff5b6e}#glueck.knapp b{color:#ff9aa6}#glueck.weg{opacity:0;transform:scale(.3);transition:opacity .3s,transform .3s}'+
'@keyframes gluein{from{opacity:0;transform:scale(.2)}}'+
'@media(min-width:700px) and (min-height:700px){#glueck{width:66px;height:66px;left:calc(env(safe-area-inset-left) + 16px);top:calc(env(safe-area-inset-top) + 54px)}#glueck b{font-size:18px}}'+
'@media(prefers-reduced-motion:reduce){#glueck{animation:none}#glueck .r{transition:none}}';
var uhr=null,takt=0,U=2*Math.PI*20;
function zeig(){
  var r=rest();
  if(!r){
    clearInterval(takt);takt=0;try{localStorage.removeItem(KEY)}catch(e){}
    if(uhr){var e=uhr;uhr=null;e.classList.add('weg');setTimeout(function(){e.remove()},320)}
    return;
  }
  if(!uhr){
    if(!document.getElementById('gluecks')){var s=document.createElement('style');s.id='gluecks';s.textContent=CSS;document.head.appendChild(s)}
    uhr=document.createElement('div');uhr.id='glueck';uhr.setAttribute('role','timer');uhr.setAttribute('aria-label','Glückssträhne');
    uhr.innerHTML='<svg viewBox="0 0 46 46"><circle class="b" cx="23" cy="23" r="20"/><circle class="r" cx="23" cy="23" r="20" stroke-dasharray="'+U+'"/></svg><b></b>';
    document.body.appendChild(uhr);
  }
  var n=Math.ceil(r/1000),t=Math.floor(n/60)+':'+('0'+n%60).slice(-2),b=uhr.querySelector('b');
  if(b.textContent!==t){b.textContent=t;uhr.querySelector('.r').style.strokeDashoffset=U*(1-r/DAUER);uhr.classList.toggle('knapp',n<=10)}
  if(!takt)takt=setInterval(zeig,100);
}
function los(){
  if(an())return;try{localStorage.setItem(KEY,Date.now()+DAUER)}catch(e){return}
  zeig();Ton.spiel('cgross');Casino.ruettel([30,40,60]);
}
/* Chip-Anzeige oben eine Sekunde gedrückt halten. Der Klick danach öffnet dann nicht die Kasse */
var druck=0,stumm=false;
document.addEventListener('pointerdown',function(e){
  stumm=false;clearTimeout(druck);if(!e.target.closest||!e.target.closest('.cgeld')||an())return;
  druck=setTimeout(function(){stumm=true;los()},900);
},true);
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){clearTimeout(druck)},true)});
document.addEventListener('click',function(e){if(stumm){stumm=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('.cgeld'))e.preventDefault()});
window.addEventListener('pageshow',zeig);document.addEventListener('visibilitychange',zeig);
window.addEventListener('storage',function(e){if(e.key===KEY)zeig()});
zeig();
return{an:an,rest:rest,los:los};
})();
