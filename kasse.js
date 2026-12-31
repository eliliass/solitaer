/* Chip-Kasse: Casino-Chips werden in den anderen Spielen verdient, geschenkt wird nichts.
   Nach konto.js laden. Jedes Spiel, das Konto.buchen aufruft, zahlt von selbst; die Brettspiele rufen Kasse.partie in brett-runde.js. */
var Kasse=(function(){
var SCHLUESSEL='casino_kasse',PARTIE=150,SIEG=250,RUNDE=75,PAUSE=45000;
var AUFTRAEGE=[
  {id:'p',t:'Spiel 3 Partien zu Ende',ziel:3,lohn:600},
  {id:'s',t:'Gewinne eine Partie',ziel:1,lohn:500},
  {id:'v',t:'Spiel 2 verschiedene Spiele',ziel:2,lohn:400}
];
var RAENGE=[[0,'Neuling'],[2000,'Bronze'],[10000,'Silber'],[40000,'Gold'],[150000,'Platin'],[500000,'Diamant']];

function heute(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function lies(){
  var k=null;try{k=JSON.parse(localStorage.getItem(SCHLUESSEL))}catch(e){}
  if(!k||typeof k!=='object'){k={chips:0,gesetzt:0,verdient:0};try{localStorage.removeItem('casino_chips')}catch(e){}}
  if(!(k.chips>=0&&isFinite(k.chips)))k.chips=0;
  if(k.tag!==heute()){k.tag=heute();k.p=0;k.s=0;k.spiele=[];k.fertig={}}
  return k;
}
function schreib(k){try{localStorage.setItem(SCHLUESSEL,JSON.stringify(k))}catch(e){}melde()}
function melde(){try{window.dispatchEvent(new Event('kasse'))}catch(e){}}
function zahl(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.')}

function geld(){return Math.floor(lies().chips)}
function ab(n){var k=lies();if(n>k.chips)return false;k.chips-=n;k.gesetzt=(k.gesetzt||0)+n;topfen(k,n);schreib(k);return true}
/* Gemeinsamer Jackpot: aus jedem Casino-Einsatz wandert 1 % in den Topf, die ersten 2.000 legt das Haus hinein.
   Wer viel setzt, trifft ihn öfter: Chance = Einsatz / 150.000. Ausgezahlt wird sofort, gezeigt nach der Runde (geplatzt). */
var TOPF=2000,TEILER=150000;
function topfen(k,n){
  k.topf=(k.topf>=TOPF?k.topf:TOPF)+n*.01;
  if(Math.random()<n/TEILER){var g=Math.floor(k.topf);k.chips+=g;k.platzt=(k.platzt||0)+g;k.topf=TOPF}
}
function topf(){var t=lies().topf;return Math.floor(t>=TOPF?t:TOPF)}
function geplatzt(weg){var k=lies(),g=k.platzt||0;if(weg&&g){k.platzt=0;schreib(k)}return g}
function dazu(n){if(!n)return;var k=lies();k.chips+=n;schreib(k)}
function rang(){
  var g=lies().gesetzt||0,i=0;while(i<RAENGE.length-1&&g>=RAENGE[i+1][0])i++;
  var n=RAENGE[i+1];return{stufe:i,name:RAENGE[i][1],naechster:n?n[1]:'',fehlt:n?n[0]-g:0,anteil:n?(g-RAENGE[i][0])/(n[0]-RAENGE[i][0]):1};
}
function stand(a,k){return Math.min(a.ziel,a.id==='p'?k.p:a.id==='s'?k.s:k.spiele.length)}
function auftraege(){var k=lies();return AUFTRAEGE.map(function(a){return{t:a.t,ziel:a.ziel,lohn:a.lohn,ist:stand(a,k),fertig:!!k.fertig[a.id]}})}
/* fertige Aufträge sofort auszahlen */
function pruefe(k,zeilen){
  AUFTRAEGE.forEach(function(a){if(!k.fertig[a.id]&&stand(a,k)>=a.ziel){k.fertig[a.id]=1;k.chips+=a.lohn;k.verdient=(k.verdient||0)+a.lohn;zeilen.push(['Auftrag: '+a.t,a.lohn])}});
}
/* Eine Runde (Level, Hand) mitten in einer längeren Partie ist fertig: sie wird gemerkt und am Ende der Partie ausgezahlt
   oder sobald man das Spiel verlässt. Bezahlt wird beim Öffnen der nächsten Seite, so geht auch nichts verloren, wenn die App einfach zugeht. */
function runde(schluessel,lohn){
  var k=lies(),r=k.runden||[],o=k.offen||{n:0,summe:0,spiel:''};if(!schluessel||r.indexOf(schluessel)>=0)return;
  r.push(schluessel);k.runden=r.slice(-60);o.n++;o.summe+=lohn||RUNDE;o.spiel=document.title.split(' – ')[0];k.offen=o;schreib(k);
}
function offenes(k,zeilen){var o=k.offen;if(!o||!o.n)return;zeilen.push([(o.n===1?'1 Runde ':o.n+' Runden ')+o.spiel,o.summe]);k.chips+=o.summe;k.verdient=(k.verdient||0)+o.summe;k.offen=null}
/* Zettel für die nächste Seite, das Geld ist dann schon gebucht */
function zettel(zeilen){var k=lies();k.zettel=(k.zettel||[]).concat(zeilen);schreib(k)}
function auszahlen(){
  var k=lies(),z=(k.zettel||[]).slice(-4);if(!z.length&&!(k.offen&&k.offen.n))return;
  k.zettel=[];offenes(k,z);schreib(k);hinweis(z);
}
/* Eine Partie ist zu Ende. Zwischen zwei bezahlten Partien muss etwas Zeit liegen, sonst ließe sich Aufgeben melken. */
function partie(sieg,schluessel){
  var k=lies(),jetzt=Date.now();k.bezahlt=k.bezahlt||[];
  if(schluessel&&k.bezahlt.indexOf(schluessel)>=0)return 0;
  if(k.letzte&&jetzt-k.letzte<PAUSE&&jetzt>=k.letzte)return 0;
  var spiel=location.pathname.split('/').pop().replace('.html',''),zeilen=[['Partie gespielt',PARTIE]],n=PARTIE;
  if(sieg){zeilen.push(['Sieg',SIEG]);n+=SIEG;k.s++}
  k.chips+=n;k.verdient=(k.verdient||0)+n;k.p++;k.letzte=jetzt;k.siegOffen=!sieg;
  if(k.spiele.indexOf(spiel)<0)k.spiele.push(spiel);
  if(schluessel){k.bezahlt.push(schluessel);k.bezahlt=k.bezahlt.slice(-30)}
  offenes(k,zeilen);pruefe(k,zeilen);schreib(k);hinweis(zeilen);return n;
}
/* der Sieg steht erst später fest (Solitär-Duell) */
function sieg(){
  var k=lies();if(!k.siegOffen||Date.now()-k.letzte>900000)return;
  var zeilen=[['Sieg',SIEG]];k.siegOffen=false;k.chips+=SIEG;k.verdient=(k.verdient||0)+SIEG;k.s++;pruefe(k,zeilen);schreib(k);hinweis(zeilen);
}

/* ---------- Anzeige ---------- */
var CHIP='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#e9bf5e"/><circle cx="16" cy="16" r="12.5" fill="none" stroke="#7a4a12" stroke-width="4" stroke-dasharray="5 4.8"/><circle cx="16" cy="16" r="8.5" fill="#fff0bd"/><circle cx="16" cy="16" r="5" fill="#c98f2e"/></svg>';
var CSS='#kzettel{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 10px);transform:translateX(-50%);z-index:90;min-width:230px;max-width:calc(100vw - 24px);background:linear-gradient(#2a1c08,#140d03);color:#fff0bd;border-radius:18px;padding:11px 16px;box-shadow:0 0 0 1.500px #e9bf5e,0 14px 34px #000b;font:650 14px -apple-system,system-ui,sans-serif;pointer-events:none;animation:krein .5s cubic-bezier(.3,1.4,.4,1),kraus .4s ease 3.6s forwards}'+
'#kzettel div{display:flex;justify-content:space-between;gap:18px;align-items:center;line-height:1.7;white-space:nowrap}#kzettel b{font-variant-numeric:tabular-nums;color:#ffd566}#kzettel svg{width:18px;height:18px;vertical-align:-4px;margin-left:5px}'+
'@keyframes krein{from{opacity:0;transform:translate(-50%,-30px) scale(.8)}}@keyframes kraus{to{opacity:0;transform:translate(-50%,-20px)}}'+
'#kblatt{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;--sch:#000b;color:#fff;padding:calc(env(safe-area-inset-top) + 20px) 12px calc(env(safe-area-inset-bottom) + 12px);font-family:-apple-system,system-ui,sans-serif}'+
'#kblatt .kbl{width:min(440px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:linear-gradient(#22140a,#0e0805);border-radius:28px;padding:24px 18px 16px;box-shadow:0 0 0 1.500px #e9bf5e99,0 24px 60px #000c}'+
'#kblatt h2{margin:0;text-align:center;font-size:15px;font-weight:650;opacity:.7}#kblatt .kgr{display:flex;align-items:center;justify-content:center;gap:10px;font-size:46px;font-weight:850;letter-spacing:-.03em;color:#ffd566;margin:2px 0 4px;font-variant-numeric:tabular-nums}#kblatt .kgr svg{width:36px;height:36px}'+
'#kblatt .krg{text-align:center;font-size:13px;opacity:.8;margin-bottom:14px}#kblatt .kbalken{height:7px;border-radius:4px;background:#ffffff17;overflow:hidden;margin-top:6px}#kblatt .kbalken i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#b97c1e,#ffe08a)}'+
'#kblatt h3{margin:14px 0 8px;font-size:16px}#kblatt .ka{background:#ffffff0e;border-radius:16px;padding:11px 14px;margin-bottom:8px}#kblatt .ka div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:14.500px;font-weight:650}#kblatt .ka b{color:#ffd566;white-space:nowrap}#kblatt .ka.ok{opacity:.55}'+
'#kblatt p{font-size:13.500px;line-height:1.45;opacity:.75;margin:10px 2px}#kblatt .kkn{display:grid;grid-template-columns:1fr 1fr;gap:9px}#kblatt a,#kblatt button{display:block;text-align:center;border:0;border-radius:16px;padding:14px;font:750 16px -apple-system,system-ui,sans-serif;color:#2a1a00;background:linear-gradient(#ffe08a,#e5a92a);text-decoration:none}#kblatt button{color:#fff;background:#ffffff1a}'+
'#kbanner>div:nth-of-type(1){flex:1;min-width:0}#kbanner .kjack{text-align:center;padding:5px 11px 6px;border-radius:12px;background:#120202;box-shadow:inset 0 0 0 1.500px #ff5a3c,0 0 14px #ff3a2055}#kbanner .kjack b{font-size:18px;color:#ff7a4a;text-shadow:0 0 9px #ff4a20}#kbanner .kjack span{color:#ffd9a0}'+
'#kbanner{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:20px;background:linear-gradient(100deg,#4a3209,#241604 55%,#4a3209);box-shadow:inset 0 0 0 1.500px #e9bf5eaa;cursor:pointer;color:#fff}#kbanner svg{width:38px;height:38px;flex:none}#kbanner b{display:block;font-size:22px;color:#ffd566;font-variant-numeric:tabular-nums}#kbanner span{display:block;font-size:12.500px;opacity:.8}';
function stil(){if(document.getElementById('kstil'))return;var s=document.createElement('style');s.id='kstil';s.textContent=CSS;document.head.appendChild(s)}
function hinweis(zeilen){
  if(!document.body)return;stil();var alt=document.getElementById('kzettel');if(alt)alt.remove();
  var d=document.createElement('div');d.id='kzettel';d.setAttribute('role','status');
  d.innerHTML=zeilen.map(function(z){return'<div><span>'+z[0]+'</span><b>+'+zahl(z[1])+CHIP+'</b></div>'}).join('');
  document.body.appendChild(d);setTimeout(function(){d.remove()},4100);
}
function blatt(){
  if(document.getElementById('kblatt'))return;stil();
  var r=rang(),d=document.createElement('div');d.id='kblatt';
  d.innerHTML='<div class="kbl"><h2>Deine Chips</h2><div class="kgr">'+CHIP+zahl(geld())+'</div><div class="krg">Rang <b>'+r.name+'</b>'+(r.naechster?' · noch '+zahl(r.fehlt)+' Einsatz bis '+r.naechster:'')+'<div class="kbalken"><i style="width:'+Math.round(r.anteil*100)+'%"></i></div></div>'+
    '<h3>Heutige Aufträge</h3>'+auftraege().map(function(a){return'<div class="ka'+(a.fertig?' ok':'')+'"><div><span>'+a.t+'</span><b>'+(a.fertig?'✓ erledigt':'+'+zahl(a.lohn))+'</b></div><div class="kbalken"><i style="width:'+Math.round(a.ist/a.ziel*100)+'%"></i></div></div>'}).join('')+
    '<p>Chips gibt es nur fürs Spielen: <b>+'+PARTIE+'</b> für jede fertige Partie in einem der anderen Spiele, <b>+'+SIEG+'</b> extra für einen Sieg. Fertige Runden und Level bekommst du auch, wenn du früher gehst. Höchstens eine Auszahlung alle '+PAUSE/1000+' Sekunden. Nie mit echtem Geld.</p>'+
    '<div class="kkn"><a href="solitaer.html">Solitär spielen</a><a href="index.html">Alle Spiele</a></div><button style="width:100%;margin-top:9px">Schließen</button></div>';
  document.body.appendChild(d);
  function weg(){if(window.Weich)Weich.weg(d);else d.remove()}
  d.onclick=function(e){if(e.target===d||e.target.tagName==='BUTTON')weg()};
  if(window.Weich)Weich.auf(d,'blatt',{zu:weg});
}
/* Startseite: Kontostand oben im Casino-Reiter */
function banner(){
  var g=document.querySelector('#mehr .gi[data-s="3"]');if(!g)return;stil();
  var b=document.createElement('div');b.id='kbanner';b.setAttribute('data-druck','');b.setAttribute('role','button');b.tabIndex=0;
  function f(){b.innerHTML=CHIP+'<div><b>'+zahl(geld())+'</b><span>Chips · Aufträge ansehen</span></div><div class="kjack"><span>Jackpot</span><b>'+zahl(topf())+'</b></div>'}
  f();b.onclick=blatt;g.insertBefore(b,g.firstChild);window.addEventListener('kasse',f);window.addEventListener('pageshow',f);
}
/* an Konto.buchen anhängen: so zählt jedes Spiel, auch ohne angemeldetes Profil */
if(window.Konto&&Konto.buchen){
  var buchen=Konto.buchen;
  Konto.buchen=function(punkte,spiele,siege){buchen(punkte,spiele,siege);try{if(spiele)partie(siege>0);else if(siege)sieg()}catch(e){}};
}
window.addEventListener('storage',function(e){if(e.key===SCHLUESSEL)melde()});
banner();auszahlen();window.addEventListener('pageshow',function(e){if(e.persisted)auszahlen()});
return{runde:runde,zettel:zettel,topf:topf,geplatzt:geplatzt,heute:function(){return lies().p||0},geld:geld,ab:ab,dazu:dazu,partie:partie,sieg:sieg,rang:rang,auftraege:auftraege,blatt:blatt,PARTIE:PARTIE,SIEG:SIEG};
})();
