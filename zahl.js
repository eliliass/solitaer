/* Spielerzahl: einmal zentral, für wie viele Menschen jedes Spiel geht, die gemerkte Wahl,
   das Personen-Symbol und die Aufstellung (Menschen an diesem Handy, Bots, Bot-Stufe). */
var Zahl=(function(){
/* [wenigste Menschen, meiste Menschen]. Aus den Regeln: Kartentische haben vier Plätze, freie füllen Bots.
   Partyspiele: Untergrenze ist ihr min, mehr als acht passen nicht in einen Raum. */
var SPIELE={
  'tarneb.html':[1,4],'luegner.html':[1,4],'solitaer.html':[1,2],'eins.html':[1,4],'maumau.html':[1,4],'schwimmen.html':[1,4],
  'basra.html':[1,4],'gipfel.html':[1,1],'trix.html':[1,4],'konkan.html':[1,4],'arsch.html':[1,4],'baloot.html':[1,4],
  'impostor.html':[3,8],'fakt.html':[1,8],'stadt.html':[2,8],'wolf.html':[5,8],'kritzel.html':[2,8],'eher.html':[3,8],
  'umschreib.html':[4,8],'funk.html':[2,8],'schaetz.html':[1,8],'werbin.html':[1,8],
  'tawla.html':[1,2],'rauswurf.html':[1,4],'domino.html':[1,4],
  'monopoly.html':[1,4],'schach.html':[1,2],'dame.html':[1,2],'muehle.html':[1,2],'leitern.html':[1,4],'halma.html':[1,4],
  'kniffel.html':[1,4],'vier.html':[1,2],'schiffe.html':[1,2],'reversi.html':[1,2]
};
var STUFEN=['Leicht','Mittel','Schwer'];
function lies(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function schreib(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function klemme(x,a,b){return x<a?a:x>b?b:x}
/* die Wahl aus dem Menü: n = 0 heißt Alle, 5 heißt fünf oder mehr */
function wahl(){var w=lies('leute_wahl');return w&&w.n>=0?w:{n:0,t:0}}
function waehle(n,lobby){schreib('leute_wahl',{n:n,t:Date.now(),lobby:lobby||0})}
function passt(seite,n){var s=SPIELE[seite];if(!s||!n)return true;return n>=5?s[1]>=5:n>=s[0]&&n<=s[1]}
/* Aufstellung für ein Brettspiel. sitze = {min, max, standard} Plätze am Brett.
   Die zuletzt gewählte Zahl gilt: im Menü oder im Spiel, je nachdem, was neuer ist. Beim ersten Mal: einer gegen Bots. */
function stand(pre,sitze){
  var g=lies('auf_'+pre)||{},w=wahl(),m=g.menschen||0;
  if(w.n&&!(g.t>w.t))m=w.n;
  m=klemme(m||1,1,sitze.max);
  var bots=g.bots>=0&&!(w.n&&!(g.t>w.t))?g.bots:(sitze.standard||2)-m;
  bots=klemme(bots,Math.max(0,sitze.min-m),sitze.max-m);
  return{menschen:m,bots:bots,stufe:g.stufe||2,opt:g.opt||{}};
}
function merke(pre,neu){var g=lies('auf_'+pre)||{},k;for(k in neu)g[k]=neu[k];g.t=Date.now();schreib('auf_'+pre,g)}
var SYMBOL='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-4 3.4-6 7-6s6.4 2 7 6"/></svg>';
if(typeof document!=='undefined'&&document.head)document.head.insertAdjacentHTML('beforeend','<style>'+
'.zknopf{display:inline-flex;align-items:center;gap:4px;font:700 13px -apple-system,system-ui,sans-serif}.zknopf svg{width:17px;height:17px}'+
'.zreihe{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.zreihe button{width:auto!important;min-width:44px;padding:10px 12px!important}'+
'.zreihe button.on{box-shadow:inset 0 0 0 2px var(--akzent,#f3c545)}.zreihe button:disabled{opacity:.3}'+
'.zblatt label{margin:2px 0 -3px;font-size:12px;opacity:.75;display:block}.zblatt .chips,.zblatt .row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.zblatt .chips button,.zblatt .row button{width:auto}.zblatt .regeln{text-align:left}'+
'</style>');
/* Inhalt des Blatts im Spiel. o: pre, sitze, fern (Zahl der Leute an eigenen Handys), extra (HTML der Spiel-Optionen), nurBots (false = keine Bots) */
function blattHtml(o){
  var w=stand(o.pre,o.sitze),i,h='<div class="zblatt" style="display:contents">';
  function reihe(k,l){return '<div class="zreihe">'+l.map(function(x){return '<button data-z="'+k+'" data-w="'+x[0]+'" class="'+(x[2]?'on':'')+'"'+(x[3]?' disabled':'')+'>'+x[1]+'</button>'}).join('')+'</div>'}
  var l=[];
  if(o.fern)h+='<small>'+(o.fern+1)+' Leute in der Lobby, jeder am eigenen Handy</small>';
  else{for(i=1;i<=o.sitze.max;i++)l.push([i,i,i===w.menschen]);h+='<label>Menschen an diesem Handy</label>'+reihe('menschen',l)}
  var m=o.fern?o.fern+1:w.menschen,b=klemme(w.bots,Math.max(0,o.sitze.min-m),Math.max(0,o.sitze.max-m));
  l=[];for(i=0;i<o.sitze.max;i++)l.push([i,i,i===b,i+m<o.sitze.min||i+m>o.sitze.max]);
  h+='<label>Bots</label>'+reihe('bots',l);
  h+='<label>Bot-Stufe</label>'+reihe('stufe',STUFEN.map(function(n,i){return[i+1,n,w.stufe===i+1]}));
  return h+(o.extra||'')+'</div>';
}
/* Tipps im Blatt: merkt die Wahl und zeichnet das Blatt neu */
function blattBinde(box,o,neu){
  box.querySelectorAll('[data-z]').forEach(function(b){b.onclick=function(){
    var k=b.dataset.z,v=+b.dataset.w,n={},w=stand(o.pre,o.sitze);
    n.menschen=w.menschen;n.bots=w.bots;n[k]=v;
    if(k==='menschen')n.bots=klemme(n.bots,Math.max(0,o.sitze.min-v),o.sitze.max-v);
    merke(o.pre,n);neu();
  }});
}
return{SPIELE:SPIELE,STUFEN:STUFEN,SYMBOL:SYMBOL,wahl:wahl,waehle:waehle,passt:passt,stand:stand,merke:merke,blattHtml:blattHtml,blattBinde:blattBinde,klemme:klemme};
})();
if(typeof module!=='undefined')module.exports=Zahl;
