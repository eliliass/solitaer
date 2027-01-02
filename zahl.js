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
  'kniffel.html':[1,4],'vier.html':[1,2],'schiffe.html':[1,2],'reversi.html':[1,2],'poker.html':[1,6],'speed.html':[1,2],'romme.html':[1,4],'elbland.html':[1,4],'kiezkampf.html':[1,4],'skat.html':[1,3],'durak.html':[1,4],'doko.html':[1,4],'flickenland.html':[1,4],'paare.html':[1,4],'wortwerk.html':[1,4],'bombe.html':[2,8],
  'sudoku.html':[1,1],'wort.html':[1,1],'zwei.html':[1,1],'minenfeld.html':[1,1],'bilder.html':[1,1],'roehren.html':[1,1],'kisten.html':[1,1],'parken.html':[1,1],'eisweg.html':[1,1],'koenigin.html':[1,1],'faeden.html':[1,1],'strich.html':[1,1],'pfeile.html':[1,1],'sonne.html':[1,1],'bruecken.html':[1,1],'leitung.html':[1,1],'hoelzer.html':[1,1],'zelte.html':[1,1],'rechnen.html':[1,1],'flaechen.html':[1,1],'zielzahl.html':[1,1],'code.html':[1,1],'lichter.html':[1,1],'schieben.html':[1,1],'wortsuche.html':[1,1]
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
  h+='<label>Computer</label>'+reihe('bots',l);
  h+='<label>Wie stark</label>'+reihe('stufe',STUFEN.map(function(n,i){return[i+1,n,w.stufe===i+1]}));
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
/* ---------- Startseite eines Spiels ---------- */
var ROBO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V4.5M9 13v1M15 13v1"/><circle cx="12" cy="3.6" r="1" fill="currentColor"/></svg>';
function sauber(s){return String(s).replace(/[<>&"]/g,'')}
/* l: {name, bild (Adresse), bot, frei, farbe, unter, klasse}. Computer und freie Plätze tragen das Plus zum Einladen */
function sitzHtml(l){
  return '<div class="zsitze n'+l.length+'">'+l.map(function(x){var t=x.bot||x.frei?'button':'div';
    return '<'+t+' class="zs '+(x.bot?'bot ':'')+(x.klasse||'')+'" style="--t:'+x.farbe+'"'+(t==='button'?' data-ein aria-label="Freund einladen statt '+sauber(x.name)+'"':'')+'>'+
      '<i>'+(x.bot?ROBO:x.bild?'<img src="'+x.bild+'" alt="">':sauber(x.name.charAt(0).toUpperCase()))+(t==='button'?'<em>+</em>':'')+'</i><b>'+sauber(x.name)+'</b>'+(x.unter?'<small>'+x.unter+'</small>':'')+'</'+t+'>'}).join('')+'</div>';
}
/* Erklärung mit Bildern aus lernen.js, lädt erst beim Antippen */
function lernen(f){
  if(window.Lernen){f();return}
  var s=document.createElement('script');s.src='lernen.js?v=5';s.onload=f;document.head.appendChild(s);
}
function regelnKnopf(box,titel){
  var h=box&&box.querySelector('h1');if(!h)return;
  var ul=box.querySelector('ul.regeln'),punkte=null,neu=false;
  if(ul){punkte=[].map.call(ul.children,function(li){return li.innerHTML});ul.remove()}
  try{neu=!localStorage.getItem('gelernt_'+location.pathname.split('/').pop().replace('.html',''))}catch(e){}
  var k=document.createElement('button');k.type='button';k.className='zregel'+(neu?' neu':'');k.innerHTML='<i>?</i>'+(neu?'Neu hier? So geht’s':'So geht’s');
  h.parentNode.insertBefore(k,h.nextSibling);
  k.onclick=function(){lernen(function(){Lernen.merke(punkte,titel);Lernen.zeige();k.classList.remove('neu');k.lastChild.data='So geht’s'})};
}
if(typeof document!=='undefined'&&document.head)document.head.insertAdjacentHTML('beforeend','<style>'+
'.lobby h1{margin-bottom:0}'+
'.zsitze{display:flex;justify-content:center;gap:8px;margin:18px 0 6px}'+
'.lobby .zs{flex:1;min-width:0;max-width:104px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px 10px;margin:0;border:0;border-radius:18px;background:#0003;color:#fff;font:inherit;box-shadow:none}'+
'.zs i{position:relative;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font:700 22px/1 -apple-system,system-ui,sans-serif;font-style:normal;background:#0005;box-shadow:inset 0 0 0 2px var(--t)}'+
'.zs i img{width:100%;height:100%;border-radius:50%;object-fit:cover}.zs i svg{width:28px;height:28px;opacity:.85}'+
'.zs em{position:absolute;right:-4px;bottom:-3px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:700 17px/1 -apple-system,system-ui,sans-serif;font-style:normal;background:var(--akzent,#f3c545);color:#2a0a12}'+
'.zs b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}.zs small{font-size:11px;opacity:.65;margin-top:-4px}button.zs{cursor:pointer}'+
'.lobby .zregel{display:inline-flex;align-items:center;gap:7px;width:auto;margin:10px auto 0;padding:7px 15px 7px 8px;border-radius:99px;background:#ffffff14;font-size:13px}.lobby .zregel.neu{background:#f3c54526;box-shadow:inset 0 0 0 1.5px var(--akzent,#f3c545)}.zregel.neu i{background:var(--akzent,#f3c545)!important;color:#2a1a00}.zregel i{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#ffffff26;font-style:normal;font-weight:800}'+
'.lobby .zblatt,.lobby .zwahl{display:block!important;margin-top:10px;padding:6px 12px 12px;border-radius:18px;background:#0003}'+
'.lobby .zwahl:empty{display:none!important}.lobby .zblatt label,.lobby .zwahl label{display:block;margin:10px 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:.08em;opacity:.6}'+
'.lobby .zblatt .zreihe,.lobby .zblatt .chips,.lobby .zblatt .row,.lobby .zwahl .chips,.lobby .zwahl .row{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:0}'+
'.lobby .zblatt button,.lobby .zwahl button{flex:1;width:auto!important;margin:0;padding:10px 8px!important;font-size:14px}'+
'.lobby .zwahl .chips button{flex:0 1 auto;min-width:64px;padding:9px 13px!important}'+
'.lobby .row #start,.lobby .row [data-war=start]{flex:1 1 100%;order:-1;padding:16px;font-size:19px}'+
'</style>');
return{sitzHtml:sitzHtml,regelnKnopf:regelnKnopf,lernen:lernen,SPIELE:SPIELE,STUFEN:STUFEN,SYMBOL:SYMBOL,wahl:wahl,waehle:waehle,passt:passt,stand:stand,merke:merke,blattHtml:blattHtml,blattBinde:blattBinde,klemme:klemme};
})();
if(typeof module!=='undefined')module.exports=Zahl;
