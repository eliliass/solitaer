/* Spielerzahl: einmal zentral, für wie viele Menschen jedes Spiel geht, die gemerkte Wahl,
   das Personen-Symbol und die Aufstellung (Menschen an diesem Handy, Bots, Bot-Stufe). */
var Zahl=(function(){
/* [wenigste Menschen, meiste Menschen]. Aus den Regeln: Kartentische haben vier Plätze, freie füllen Bots.
   Partyspiele: Untergrenze ist ihr min, mehr als acht passen nicht in einen Raum. */
var SPIELE={
  'tarneb.html':[1,4],'luegner.html':[1,4],'solitaer.html':[1,2],'eins.html':[1,4],'maumau.html':[1,4],'schwimmen.html':[1,4],
  'basra.html':[1,4],'gipfel.html':[1,1],'trix.html':[1,4],'konkan.html':[1,4],'arsch.html':[1,4],'baloot.html':[1,4],
  'impostor.html':[3,8],'fakt.html':[1,8],'stadt.html':[2,8],'wolf.html':[5,8],'kritzel.html':[2,8],'eher.html':[3,8],
  'umschreib.html':[4,8],'funk.html':[2,8],'schaetz.html':[1,8],'welle.html':[1,8],'werbin.html':[1,8],
  'tawla.html':[1,2],'rauswurf.html':[1,4],'domino.html':[1,4],
  'monopoly.html':[1,4],'schach.html':[1,2],'dame.html':[1,2],'muehle.html':[1,2],'leitern.html':[1,4],'halma.html':[1,4],
  'kniffel.html':[1,4],'vier.html':[1,2],'schiffe.html':[1,2],'reversi.html':[1,2],'poker.html':[1,6],'speed.html':[1,2],'romme.html':[1,4],'elbland.html':[1,4],'kiezkampf.html':[1,4],'skat.html':[1,3],'durak.html':[1,4],'doko.html':[1,4],'flickenland.html':[1,4],'paare.html':[1,4],'wortwerk.html':[1,4],'bombe.html':[2,8],
  'sudoku.html':[1,1],'block.html':[1,1],'tore.html':[1,1],'beat.html':[1,1],'wort.html':[1,1],'zwei.html':[1,1],'minenfeld.html':[1,1],'bilder.html':[1,1],'roehren.html':[1,1],'kisten.html':[1,1],'parken.html':[1,1],'eisweg.html':[1,1],'koenigin.html':[1,1],'faeden.html':[1,1],'strich.html':[1,1],'pfeile.html':[1,1],'sonne.html':[1,1],'bruecken.html':[1,1],'leitung.html':[1,1],'hoelzer.html':[1,1],'zelte.html':[1,1],'rechnen.html':[1,1],'flaechen.html':[1,1],'zielzahl.html':[1,1],'code.html':[1,1],'lichter.html':[1,1],'schieben.html':[1,1],'wortsuche.html':[1,1]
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
'@media(max-width:345px){.top{gap:5px}.top .pill{padding-left:9px!important;padding-right:9px!important;font-size:13px}}'+
'.auftakt button.amehr.amehr.breit{position:sticky;bottom:0;z-index:3;background:var(--blatt-hoch,#2a0a12)!important;box-shadow:inset 0 0 0 1.5px #ffffff40,0 14px 0 var(--tisch,#581a28)!important}.auftakt .amehr.breit::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:20px;pointer-events:none;background:linear-gradient(#0000,var(--tisch,#581a28))}'+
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
      '<i>'+(x.bot?(window.Gesicht?Gesicht.svg(x.name):ROBO):x.bild?'<img src="'+x.bild+'" alt="">':sauber(x.name.charAt(0).toUpperCase()))+(t==='button'?'<em>+</em>':'')+'</i><b>'+sauber(x.name)+'</b>'+(x.unter?'<small>'+x.unter+'</small>':'')+'</'+t+'>'}).join('')+'</div>';
}
/* Erklärung mit Bildern aus lernen.js, lädt erst beim Antippen */
function lernen(f){
  if(window.Lernen){f();return}
  var s=document.createElement('script');s.src='lernen.js?v=11';s.onload=f;document.head.appendChild(s);
}
/* Fragezeichen in der laufenden Partie: dieselbe Erklärung wie in der Lobby */
var regeln=null;
function frage(){return'<button class="pill zfrage" aria-label="So geht’s">?</button>'}
if(typeof document!=='undefined')document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.zfrage'))lernen(function(){if(regeln)Lernen.merke(regeln.l,regeln.t);Lernen.zeige()})});
/* ---------- Auftakt ----------
   Startbildschirm eines Spiels: oben groß sein Menübild mit dem Namen, unten fest die Knöpfe, dazwischen die Einstellungen.
   Passen sie nicht alle hin, wandert der Rest hinter „Mehr Einstellungen“. Bilder: auftakt/NAME.webp */
var SEITE=typeof location==='undefined'?'':location.pathname.split('/').pop().replace('.html',''),KARTENBILD=/^(arsch|baloot|basra|doko|durak|eins|konkan|luegner|maumau|romme|schwimmen|skat|speed|tarneb|trix)$/.test(SEITE);
var bildE=null,rollStand=0,mehrAuf=false,mehrK=null;
function auftakt(box,h,frage){
  if(!bildE){bildE=document.createElement('img');bildE.alt='';bildE.decoding='sync';bildE.src='auftakt/'+SEITE+'.webp?v=1';bildE.onerror=function(){bildE.style.visibility='hidden'}}
  var held=document.createElement('div'),roll=document.createElement('div'),fuss=document.createElement('div'),row=null,nach=[];
  held.className='aheld'+(KARTENBILD?' karten':'')+(h.textContent.length>15?' lang':'');roll.className='aroll';fuss.className='afuss';
  [].slice.call(box.children).forEach(function(e){if(e===h||e===frage)return;if(e.classList.contains('row')&&!row){row=e;return}(row?nach:[roll]).push(e);if(!row)roll.appendChild(e)});
  held.appendChild(bildE);held.appendChild(h);held.appendChild(frage);box.appendChild(held);box.appendChild(roll);
  if(row)fuss.appendChild(row);nach.forEach(function(e){if(e.nodeType)fuss.appendChild(e)});box.appendChild(fuss);box.classList.add('auftakt');
  mehrK=roll;passt2();roll.scrollTop=rollStand;
  roll.addEventListener('scroll',function(){rollStand=roll.scrollTop;rand()},{passive:true});
}
function rand(){var r=mehrK;if(r)r.classList.toggle('unten',r.scrollHeight-r.scrollTop-r.clientHeight>6)}
/* Was nicht hinpasst: erst lange Auswahllisten kürzen, dann ganze Einstellungen von hinten wegklappen */
function passt2(){
  var r=mehrK;if(!r||!r.isConnected)return;
  r.querySelectorAll('.amehr').forEach(function(e){e.remove()});r.querySelectorAll('.aweg').forEach(function(e){e.classList.remove('aweg')});
  function voll(){return r.scrollHeight>r.clientHeight+2}
  function knopf(t,wo,f){var k=document.createElement('button');k.type='button';k.className='amehr';k.textContent=t;k.onclick=f;wo.appendChild(k);return k}
  function um(auf){return function(){mehrAuf=auf;if(!auf)rollStand=0;passt2();if(auf){r.scrollTop=rollStand}else r.scrollTop=0}}
  if(!voll()){rand();return}
  var wahl=r.querySelector('.zblatt')||r.querySelector('.zwahl');if(!wahl){rand();return}
  if(mehrAuf){knopf('Weniger zeigen',wahl,um(false)).classList.add('breit');rand();return}
  wahl.querySelectorAll('.chips').forEach(function(c){
    var l=[].filter.call(c.children,function(x){return x.tagName==='BUTTON'});if(l.length<11||!voll())return;
    var frei=Math.max(0,8-l.filter(function(x){return x.classList.contains('on')}).length),n=0;
    l.forEach(function(x){if(x.classList.contains('on'))return;if(frei>0){frei--;return}x.classList.add('aweg');n++});
    if(n)knopf('+ '+n+' mehr',c,um(true));
  });
  if(voll()){
    /* Gruppen: je eine Überschrift mit allem, was bis zur nächsten dazugehört */
    var g=[],kn;[].forEach.call(wahl.children,function(e){if(e.classList.contains('amehr'))return;if(e.tagName==='LABEL'||!g.length)g.push([]);g[g.length-1].push(e)});
    kn=knopf('Mehr Einstellungen',wahl,um(true));kn.classList.add('breit');
    /* einmal messen und ausrechnen, wie viele weg müssen. Danach nur noch nachprüfen */
    var oben=g.map(function(l){return l[0].offsetTop}).concat(kn.offsetTop),zuViel=r.scrollHeight-r.clientHeight-2,i=g.length-1,weg=[];
    for(;i>0&&zuViel>0;i--){zuViel-=oben[i+1]-oben[i];weg=weg.concat(g[i])}
    weg.forEach(function(e){e.classList.add('aweg')});
    for(;i>0&&voll();i--)g[i].forEach(function(e){e.classList.add('aweg')});
  }
  rand();
}
if(typeof window!=='undefined')window.addEventListener('resize',function(){passt2()});
function regelnKnopf(box,titel){
  var h=box&&box.querySelector('h1');if(!h)return;
  var ul=box.querySelector('ul.regeln'),punkte=null,neu=false;
  if(ul){punkte=[].map.call(ul.children,function(li){return li.innerHTML});ul.remove()}
  regeln={l:punkte,t:titel};
  try{neu=!localStorage.getItem('gelernt_'+location.pathname.split('/').pop().replace('.html',''))}catch(e){}
  var k=document.createElement('button');k.type='button';k.className='zregel'+(neu?' neu':'');k.innerHTML='<i>?</i>'+(neu?'Neu hier? So geht’s':'So geht’s');
  h.parentNode.insertBefore(k,h.nextSibling);
  auftakt(box,h,k);
  k.onclick=function(){lernen(function(){Lernen.merke(punkte,titel);Lernen.zeige();k.classList.remove('neu');k.lastChild.data='So geht’s'})};
}
if(typeof document!=='undefined'&&document.head)document.head.insertAdjacentHTML('beforeend','<style>'+
'.lobby h1{margin-bottom:0}'+
'.top .pill.zfrage{min-width:36px;padding-left:0;padding-right:0;justify-content:center;text-align:center;font-weight:800}'+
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
if(typeof document!=='undefined'&&document.head)document.head.insertAdjacentHTML('beforeend','<style>'+
'.lobby.auftakt{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;max-height:820px;margin:auto;overflow:hidden;width:min(390px,100%);padding:4px 2px 0;box-sizing:border-box}'+
'.auftakt .aheld{position:relative;flex:1 1 clamp(100px,21vh,170px);min-height:clamp(100px,21vh,170px);max-height:270px;border-radius:24px;overflow:hidden;box-shadow:0 14px 30px #0006}'+
'.auftakt .aheld img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}'+
'.auftakt .aheld::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(#0000 42%,#000000b8);box-shadow:inset 0 0 0 1px #ffffff26,inset 0 1px #ffffff4d;pointer-events:none}'+
'.auftakt .aheld.karten{max-height:350px;background:radial-gradient(90% 120% at 50% 30%,#ffffff30,#ffffff08 70%)}.auftakt .aheld.karten img{object-fit:contain;height:84%;top:0}'+
'.auftakt .aheld h1{position:absolute;z-index:1;left:16px;right:16px;bottom:11px;margin:0;text-align:left;font-size:33px;line-height:1.02;letter-spacing:-.03em;font-weight:800;text-shadow:0 2px 12px #000b;text-wrap:balance}.auftakt .aheld.lang h1{font-size:27px}'+
'.auftakt .aheld .zregel{position:absolute;z-index:1;right:10px;top:10px;margin:0;min-height:36px;background:#0009;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}.auftakt .aheld .zregel.neu{background:#000000a8}'+
'.auftakt .aroll{flex:0 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -2px;padding:0 2px 6px}.auftakt .aroll::-webkit-scrollbar{display:none}.auftakt .aroll.unten{-webkit-mask:linear-gradient(#000 calc(100% - 34px),#0000);mask:linear-gradient(#000 calc(100% - 34px),#0000)}'+
'.auftakt .afuss{margin-top:auto}.auftakt .bo-schau{display:none}.auftakt .leute{gap:8px 0;margin-top:12px}.auftakt .leute .kopf{width:auto;flex:0 0 68px}.auftakt .aroll .zsitze{margin-top:12px}.auftakt .afuss{flex:none;padding:6px 0 2px}.auftakt .afuss .row{margin-top:0}.auftakt .afuss #inv{flex:1 1 100%;padding:11px}.auftakt .afuss>p{margin:7px 0 0}'+
'.aweg{display:none!important}.lobby button.amehr{flex:0 1 auto;min-width:64px;padding:9px 13px!important;background:none!important;box-shadow:inset 0 0 0 1.5px #ffffff40!important;font-size:14px}.lobby button.amehr.breit{display:block;width:100%!important;margin:12px 0 0!important}'+
'@media(min-width:700px) and (min-height:700px){.lobby.auftakt{width:420px}}'+
'@media(orientation:landscape) and (max-height:520px){.lobby.auftakt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:minmax(0,1fr) auto;gap:0 14px;width:min(780px,100%);height:100%}.auftakt .aheld{grid-area:1/1;max-height:none;min-height:0}.auftakt .aroll{grid-area:1/2/3/3}.auftakt .afuss{grid-area:2/1}.auftakt .afuss>p{display:none}}'+
'</style>');
return{frage:frage,sitzHtml:sitzHtml,regelnKnopf:regelnKnopf,lernen:lernen,SPIELE:SPIELE,STUFEN:STUFEN,SYMBOL:SYMBOL,wahl:wahl,waehle:waehle,passt:passt,stand:stand,merke:merke,blattHtml:blattHtml,blattBinde:blattBinde,klemme:klemme};
})();
if(typeof module!=='undefined')module.exports=Zahl;
