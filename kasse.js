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
  return ordne(k);
}
function ordne(k){
  if(!(k.chips>=0&&isFinite(k.chips)))k.chips=0;
  if(k.tag!==heute()){k.tag=heute();k.p=0;k.s=0;k.spiele=[];k.fertig={};if(k.b){k.b.p=k.b.s=0;k.b.sp=[];k.b.f={}}}
  return k;
}
function lege(k){try{localStorage.setItem(SCHLUESSEL,JSON.stringify(k))}catch(e){}}
function schreib(k){lege(k);melde();plane(2500)}
function melde(){try{window.dispatchEvent(new Event('kasse'))}catch(e){}}
function zahl(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.')}

function geld(){return Math.floor(lies().chips)}
function ab(n){var k=lies();if(n>k.chips)return false;k.chips-=n;k.gesetzt=(k.gesetzt||0)+n;topfen(k,n);schreib(k);return true}
/* Gemeinsamer Jackpot: aus jedem Casino-Einsatz wandert 1 % in den Topf, die ersten 2.000 legt das Haus hinein.
   Wer viel setzt, trifft ihn öfter: Chance = Einsatz / 150.000, höchstens 1 zu 10. Ausgezahlt wird sofort, gezeigt nach der Runde (geplatzt). */
var TOPF=2000,TEILER=150000;
function topfen(k,n){
  k.topf=(k.topf>=TOPF?k.topf:TOPF)+n*.01;
  if(Math.random()<Math.min(.1,n/TEILER)){var g=Math.floor(k.topf);k.chips+=g;k.platzt=(k.platzt||0)+g;k.topf=TOPF}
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

/* ---------- Chips gehören zum Konto ----------
   Der Stand liegt auf dem Gerät und auf dem Server. Verschickt werden nur Änderungen (Pakete), nie Stände: so überschreibt
   kein Gerät das andere. Ein Paket bleibt liegen und unverändert, bis der Server seine Nummer bestätigt, und zählt dort nur einmal.
   k.wer = Konto, k.b = letzter Stand vom Server, k.paket = unterwegs. Ohne Konto bleibt alles auf dem Gerät. */
var SB='https://vunklfxqbhqsrdhwxoam.supabase.co/rest/v1/rpc/spiel_kasse',KEY='sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y';
var unterwegs=false,stopp=false,uhr=0;
function konto(){try{var k=JSON.parse(localStorage.getItem('konto'));return k&&k.name&&k.token?k:null}catch(e){return null}}
function tagD(){var t=heute().split('-');return t[0]+'-'+('0'+t[1]).slice(-2)+'-'+('0'+t[2]).slice(-2)}
function topfVon(k){return k.topf>=TOPF?k.topf:TOPF}
function null0(){return{c:0,g:0,v:0,t:TOPF,p:0,s:0,sp:[],f:{}}}
function dazuListe(a,b){a=a||[];(b||[]).forEach(function(x){if(a.indexOf(x)<0)a.push(x)});return a}
/* Passt die Kasse zum angemeldeten Konto? Beim Abmelden wird sie weggelegt, beim Anmelden wieder geholt.
   Was vorher ohne Konto verdient wurde, kommt dazu. */
function wechsel(){
  var k=lies(),j=konto(),w=j?j.name:'';if((k.wer||'')===w)return k;
  try{
    if(k.wer){localStorage.setItem(SCHLUESSEL+'_'+k.wer,JSON.stringify(k));k=ordne({chips:0,gesetzt:0,verdient:0})}
    if(w){
      var a=null;try{a=JSON.parse(localStorage.getItem(SCHLUESSEL+'_'+w))}catch(e){}
      if(a&&typeof a==='object'){
        ordne(a);a.chips+=k.chips;a.gesetzt=(a.gesetzt||0)+(k.gesetzt||0);a.verdient=(a.verdient||0)+(k.verdient||0);a.topf=topfVon(a)+topfVon(k)-TOPF;
        a.p+=k.p;a.s+=k.s;dazuListe(a.spiele,k.spiele);Object.assign(a.fertig,k.fertig);a.platzt=(a.platzt||0)+(k.platzt||0);
        a.runden=dazuListe(a.runden,k.runden).slice(-60);a.bezahlt=dazuListe(a.bezahlt,k.bezahlt).slice(-30);a.zettel=(a.zettel||[]).concat(k.zettel||[]);
        if(k.offen&&k.offen.n){if(a.offen&&a.offen.n){a.offen.n+=k.offen.n;a.offen.summe+=k.offen.summe}else a.offen=k.offen}
        k=a;
      }
      k.wer=w;k.b=k.b||null0();
    }
  }catch(e){return lies()}
  lege(k);if(w)try{localStorage.removeItem(SCHLUESSEL+'_'+w)}catch(e){}
  melde();return k;
}
/* Was weiß der Server noch nicht? */
function neues(k){
  var b=k.b,d={c:k.chips-b.c,g:(k.gesetzt||0)-b.g,v:(k.verdient||0)-b.v,t:topfVon(k)-b.t,p:k.p-b.p,s:k.s-b.s,tag:tagD(),sp:k.spiele,f:k.fertig};
  var da=['c','g','v','t','p','s'].some(function(x){return Math.abs(d[x])>.005})||k.spiele.some(function(x){return b.sp.indexOf(x)<0})||Object.keys(k.fertig).some(function(x){return !b.f[x]});
  if(!da)return null;
  d.id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);return d;
}
function plane(ms){if(stopp)return;clearTimeout(uhr);uhr=setTimeout(abgleich,ms)}
function abgleich(){
  clearTimeout(uhr);uhr=0;var k=wechsel(),j=konto();if(!j||unterwegs||stopp||!k.b)return;
  if(!k.paket){var n=neues(k);if(n){k.paket=n;lege(k)}}
  unterwegs=true;
  fetch(SB,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p_name:j.name,p_token:j.token,p_paket:k.paket||null}),keepalive:true}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(S){
    unterwegs=false;var a=konto();
    if(!a||a.name!==j.name||a.token!==j.token){if(a)plane(0);return}
    if(S.fehler){stopp=true;return}
    uebernimm(S);var q=lies();if(q.b&&(q.paket||neues(q)))plane(1200);
  }).catch(function(){unterwegs=false});
}
/* Stand vom Server plus das, was seitdem hier passiert ist */
function uebernimm(S){
  var k=wechsel(),b=k.b,vor=k.chips,pvor=k.p+k.s+k.spiele.length;if(!b||S.ver<(k.ver||0))return;
  var da=k.paket&&S.ids.indexOf(k.paket.id)>=0?k.paket:null,tag=tagD();
  function rest(ist,x){return ist-b[x]-(da?da[x]:0)}
  k.chips=Math.max(0,S.c+rest(k.chips,'c'));k.gesetzt=Math.max(0,S.g+rest(k.gesetzt||0,'g'));k.verdient=Math.max(0,S.v+rest(k.verdient||0,'v'));k.topf=Math.max(TOPF,S.t+rest(topfVon(k),'t'));
  var n={c:S.c,g:S.g,v:S.v,t:S.t,p:b.p,s:b.s,sp:b.sp,f:b.f};
  if(S.tag===tag){
    if(da&&da.tag!==tag)da={p:0,s:0};
    k.p=Math.max(0,S.p+rest(k.p,'p'));k.s=Math.max(0,S.s+rest(k.s,'s'));dazuListe(k.spiele,S.sp);k.fertig=Object.assign({},S.f,k.fertig);
    n.p=S.p;n.s=S.s;n.sp=S.sp;n.f=S.f;
  }else if(da&&da.tag===tag){n.p=k.p;n.s=k.s;n.sp=k.spiele.slice();n.f=Object.assign({},k.fertig)} /* Uhr geht vor: nicht ewig nachschicken */
  k.b=n;k.ver=S.ver;if(k.paket&&S.ids.indexOf(k.paket.id)>=0)k.paket=null;
  var zeilen=[];if(k.p+k.s+k.spiele.length>pvor)pruefe(k,zeilen);
  lege(k);melde();if(zeilen.length)hinweis(zeilen);
  if(Math.floor(k.chips)!==Math.floor(vor)){
    try{window.dispatchEvent(new Event('kassefern'))}catch(e){}
    var g=document.querySelector('#kblatt .kgr');if(g)g.innerHTML=CHIP+zahl(k.chips);
  }
}
/* Konto gelöscht: die Chips bleiben auf diesem Gerät */
function behalte(){var k=lies();k.wer='';k.b=k.paket=null;k.ver=0;lege(k)}
/* Der Gratisdreh zählt einmal am Tag, egal auf welchem Gerät */
function gratisWeg(setzen){var k=lies();if(setzen){k.fertig.rad=1;schreib(k)}return !!k.fertig.rad}

/* ---------- Anzeige ---------- */
var CHIP='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#e9bf5e"/><circle cx="16" cy="16" r="12.5" fill="none" stroke="#7a4a12" stroke-width="4" stroke-dasharray="5 4.8"/><circle cx="16" cy="16" r="8.5" fill="#fff0bd"/><circle cx="16" cy="16" r="5" fill="#c98f2e"/></svg>';
var CSS='#kzettel{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 10px);transform:translateX(-50%);z-index:90;min-width:230px;max-width:calc(100vw - 24px);background:var(--blatt,#24070f);color:#fff;border-radius:18px;padding:11px 16px;box-shadow:0 14px 34px #000a,inset 0 1px #fff3;font:650 14px -apple-system,system-ui,sans-serif;pointer-events:none;animation:krein .5s cubic-bezier(.3,1.4,.4,1),kraus .4s ease 3.6s forwards}'+
'#kzettel div{display:flex;justify-content:space-between;gap:18px;align-items:center;line-height:1.7;white-space:nowrap}#kzettel b{font-variant-numeric:tabular-nums;color:var(--akzent,#f3c545)}#kzettel svg{width:18px;height:18px;vertical-align:-4px;margin-left:5px}'+
'@keyframes krein{from{opacity:0;transform:translate(-50%,-30px) scale(.8)}}@keyframes kraus{to{opacity:0;transform:translate(-50%,-20px)}}'+
'#kblatt{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;--sch:#000b;color:#fff;padding:calc(env(safe-area-inset-top) + 20px) 12px calc(env(safe-area-inset-bottom) + 12px);font-family:-apple-system,system-ui,sans-serif}'+
'#kblatt .kbl{width:min(440px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:var(--blatt,#24070f);border-radius:28px;padding:24px 18px 16px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3}'+
'#kblatt h2{margin:0;text-align:center;font-size:15px;font-weight:650;opacity:.7}#kblatt .kgr{display:flex;align-items:center;justify-content:center;gap:10px;font-size:46px;font-weight:850;letter-spacing:-.03em;color:var(--akzent,#f3c545);margin:2px 0 4px;font-variant-numeric:tabular-nums}#kblatt .kgr svg{width:36px;height:36px}'+
'#kblatt .krg{text-align:center;font-size:13px;opacity:.8;margin-bottom:14px}#kblatt .kbalken{height:7px;border-radius:4px;background:#ffffff17;overflow:hidden;margin-top:6px}#kblatt .kbalken i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#b97c1e,#ffe08a)}'+
'#kblatt h3{margin:14px 0 8px;font-size:16px}#kblatt .ka{background:#ffffff0e;border-radius:16px;padding:11px 14px;margin-bottom:8px}#kblatt .ka div:first-child{display:flex;justify-content:space-between;gap:10px;font-size:14.500px;font-weight:650}#kblatt .ka b{color:var(--akzent,#f3c545);white-space:nowrap}#kblatt .ka.ok{opacity:.55}'+
'#kblatt p{font-size:13.500px;line-height:1.45;opacity:.75;margin:10px 2px}#kblatt .kkn{display:grid;grid-template-columns:1fr 1fr;gap:9px}#kblatt a,#kblatt button{display:block;text-align:center;border:0;border-radius:16px;padding:14px;font:750 16px -apple-system,system-ui,sans-serif;color:#2a1a00;background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));text-decoration:none}#kblatt button{color:#fff;background:#ffffff1a}'+
'#kbanner>div:nth-of-type(1){flex:1;min-width:0}#kbanner .kjack{text-align:center;padding:5px 11px 6px;border-radius:12px;background:#0004}#kbanner .kjack b{font-size:18px}'+
'#kbanner{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:20px;background:linear-gradient(160deg,#ffffff1f,#ffffff0b);box-shadow:inset 0 1px #ffffff2e;cursor:pointer;color:#fff}#kbanner svg{width:38px;height:38px;flex:none}#kbanner b{display:block;font-size:22px;color:var(--akzent,#f3c545);font-variant-numeric:tabular-nums}#kbanner span{display:block;font-size:12.500px;opacity:.8}';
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
    '<p>Chips gibt es nur fürs Spielen: <b>+'+PARTIE+'</b> für jede fertige Partie in einem der anderen Spiele, <b>+'+SIEG+'</b> extra für einen Sieg. Fertige Runden und Level bekommst du auch, wenn du früher gehst. Höchstens eine Auszahlung alle '+PAUSE/1000+' Sekunden. Nie mit echtem Geld.</p><p>'+(konto()?'Deine Chips hängen an deinem Konto und sind auf allen deinen Geräten gleich.':'Melde dich auf der Startseite an, dann hast du deine Chips auf allen Geräten.')+'</p>'+
    '<div class="kkn"><a href="solitaer.html">Solitär spielen</a><a href="index.html">Alle Spiele</a></div><button style="width:100%;margin-top:9px">Schließen</button></div>';
  document.body.appendChild(d);abgleich();
  function weg(){if(window.Weich)Weich.weg(d);else d.remove()}
  d.onclick=function(e){if(e.target===d||e.target.tagName==='BUTTON')weg()};
  if(window.Weich)Weich.auf(d,'blatt',{zu:weg});
}
/* die Regeln für das Blatt schon in Ruhe einsetzen: beim Tippen müsste sonst die ganze Seite neu gerechnet werden */
window.addEventListener('load',function(){setTimeout(stil,700)});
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
window.addEventListener('storage',function(e){if(e.key===SCHLUESSEL)melde();else if(e.key==='konto'){stopp=false;wechsel()}});
window.addEventListener('konto',function(){if((lies().wer||'')!==(konto()||{name:''}).name){stopp=false;wechsel();plane(0)}});
window.addEventListener('online',abgleich);
window.addEventListener('pagehide',function(){if(uhr)abgleich()});
document.addEventListener('visibilitychange',function(){if(!document.hidden)abgleich();else if(uhr)abgleich()});
/* einmalig, nur wo die Glückssträhne vom 1. Januar 2027 gelaufen ist: offene Runden und Verläufe daraus wegräumen. Die Chips setzt der Server zurück. */
try{if(!localStorage.getItem('casino_sauber')){
  localStorage.setItem('casino_sauber','1');var kk=lies();
  if(kk.chips>1e6){['glueck','glueck_j','ab','bj','en','ht','mi','ru','vp','pf','ro_alt','ab_alt','ba_alt'].forEach(function(x){localStorage.removeItem('casino_'+x)});kk.platzt=0;lege(kk)}
}}catch(e){}
wechsel();plane(400);
banner();auszahlen();window.addEventListener('pageshow',function(e){if(e.persisted)auszahlen()});
return{abgleich:function(){stopp=false;abgleich()},behalte:behalte,gratisWeg:gratisWeg,runde:runde,zettel:zettel,topf:topf,geplatzt:geplatzt,heute:function(){return lies().p||0},geld:geld,ab:ab,dazu:dazu,partie:partie,sieg:sieg,rang:rang,auftraege:auftraege,blatt:blatt,PARTIE:PARTIE,SIEG:SIEG};
})();
