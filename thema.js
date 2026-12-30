/* Aussehen: Tischfarbe, Kartenrücken und Akzent. Gilt auf allen Seiten.
   Einbinden: <script src="thema.js?v=1"></script> im <head> (weich.js lädt es notfalls selbst nach).
   Im CSS nur die Variablen benutzen, mit dem alten Wert als Rückfall:
     --tisch-hell --tisch --tisch-tief --tisch-grund --tisch-kante   der Tisch (Verlauf von hell nach tief)
     --blatt --blatt-hoch --blatt-tief                               Fenster, Blätter, Bildkreise
     --akzent --akzent-hell --akzent-a --akzent-b --akzent-text      Knöpfe und Hervorhebungen (--gold = --akzent)
     --rueck (Bild für background)  --rueck-farbe                    Kartenrücken
   In JavaScript (Canvas, Funken): Thema.akzent, Thema.hell. Änderungen meldet window.addEventListener('thema',...). */
var Thema=window.Thema||(function(){
var SCHLUESSEL='thema',R=document.documentElement;
var STANDARD={tisch:'wein',rueck:'petrol',muster:'gitter',akzent:'gold'};
/* [Name, hell, mitte, tief] */
var TISCHE={wein:['Weinrot','#722635','#581a28','#3e101b'],tanne:['Tanne','#1d6b47','#14523a','#0d3a29'],petrol:['Petrol','#17696b','#0f4f52','#093638'],blau:['Nachtblau','#274b85','#1b3666','#122547'],violett:['Violett','#53318c','#3a2068','#261346'],schoko:['Schokolade','#6a4128','#4f2f1c','#342012'],anthrazit:['Anthrazit','#343a46','#20242d','#12151b'],schwarz:['Schwarz','#1c1c1f','#0e0e10','#000000']};
var RUECKEN={petrol:['Petrol','#12686b'],rot:['Rubin','#8e1f33'],blau:['Saphir','#1d3f8f'],gruen:['Smaragd','#14603a'],violett:['Amethyst','#4b2080'],rosa:['Beere','#a3355f'],schwarz:['Schwarz','#17181d'],elfenbein:['Elfenbein','#efe4c8']};
var MUSTER={gitter:'Gitter',punkte:'Punkte',glatt:'Glatt'};
var AKZENTE={gold:['Gold','#f3c545'],koralle:['Koralle','#ff8a70'],rose:['Rosé','#ff8fb8'],flieder:['Flieder','#bfa2ff'],himmel:['Himmel','#7cc4ff'],mint:['Mint','#7fe3a6'],silber:['Silber','#d9dee6']};
var HEX=/^#[0-9a-f]{6}$/i;

function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
function hex(a){return'#'+a.map(function(x){x=Math.max(0,Math.min(255,Math.round(x)));return(x<16?'0':'')+x.toString(16)}).join('')}
function misch(a,b,t){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*t}))}
function mal(h,f){return hex(rgb(h).map(function(v){return v*f}))}
function licht(h){var a=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}

function lese(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function gueltig(t,liste){return typeof t==='string'&&(liste.hasOwnProperty(t)||HEX.test(t))}
function laden(){
  var j=lese(SCHLUESSEL),w={};
  if(!j){
    /* einmalig: wer im Solitär schon selbst Tisch oder Rücken gewählt hat, behält das */
    var c=((lese('sol_v2')||{}).cfg)||{};
    if(c.ui===2){
      j={tisch:{green:'tanne',navy:'blau',night:'anthrazit',violet:'violett'}[c.table],rueck:{crimson:'rot',navy:'blau',gold:'schwarz',emerald:'gruen',violet:'violett','plain-blue':'blau','plain-red':'rot','plain-black':'schwarz','plain-ivory':'elfenbein',dots:'blau'}[c.back],muster:c.back==='dots'?'punkte':/^plain-(?!teal)/.test(c.back||'')?'glatt':undefined};
    }
    j=j||{};
  }
  w.tisch=gueltig(j.tisch,TISCHE)?j.tisch:STANDARD.tisch;
  w.rueck=gueltig(j.rueck,RUECKEN)?j.rueck:STANDARD.rueck;
  w.muster=MUSTER.hasOwnProperty(j.muster)?j.muster:STANDARD.muster;
  w.akzent=gueltig(j.akzent,AKZENTE)?j.akzent:STANDARD.akzent;
  return w;
}

function tischFarben(k){
  if(TISCHE[k]){var t=TISCHE[k];return{hell:t[1],mitte:t[2],tief:t[3]}}
  /* eigene Farbe: so weit abdunkeln, dass weiße Schrift lesbar bleibt */
  var c=k;for(var i=0;i<40&&licht(c)>.075;i++)c=mal(c,.93);
  return{hell:mal(c,1.28),mitte:c,tief:mal(c,.7)};
}
function akzentFarbe(k){
  if(AKZENTE[k])return AKZENTE[k][1];
  var c=k;for(var i=0;i<30&&licht(c)<.3;i++)c=misch(c,'#ffffff',.1);return c;
}
function rueckFarbe(k){return RUECKEN[k]?RUECKEN[k][1]:k}
var bilder={};
function rueckBild(farbe,muster){
  var f=rueckFarbe(farbe);
  if(farbe==='petrol'&&muster==='gitter')return'url(rueck.webp)';
  var k=f+muster;if(bilder[k])return bilder[k];
  var strich=licht(f)>.45?'#1d3f8f':'#ffffff',fuell='';
  if(muster==='gitter')fuell='<pattern id="m" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H26M0 0V26" stroke="'+strich+'" stroke-opacity=".2" stroke-width="6" fill="none"/></pattern>';
  if(muster==='punkte')fuell='<pattern id="m" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="3.4" fill="'+strich+'" fill-opacity=".3"/></pattern>';
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 341" width="240" height="341" preserveAspectRatio="none">'+(fuell?'<defs>'+fuell+'</defs>':'')+
    '<rect width="240" height="341" rx="24" fill="#f8f3e8"/><rect x="8" y="8" width="224" height="325" rx="18" fill="'+f+'"/>'+(fuell?'<rect x="17" y="17" width="206" height="307" rx="11" fill="url(#m)"/>':'')+
    '<rect x="17" y="17" width="206" height="307" rx="11" fill="none" stroke="'+strich+'" stroke-opacity=".55" stroke-width="3"/></svg>';
  return bilder[k]='url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
}

var wahl=laden(),stil=null,aus={};
function anwenden(){
  var t=tischFarben(wahl.tisch),a=akzentFarbe(wahl.akzent),v={},std=wahl.tisch===STANDARD.tisch;
  if(!std){
    v['--tisch-hell']=t.hell;v['--tisch']=t.mitte;v['--tisch-tief']=t.tief;
    v['--tisch-grund']=misch(t.mitte,t.tief,.55);v['--tisch-kante']=misch(t.mitte,t.hell,.15);
    var basis=licht(t.mitte)<.008?'#26262a':t.mitte;
    v['--blatt']=mal(basis,basis===t.mitte?.45:.75);v['--blatt-hoch']=mal(basis,basis===t.mitte?.55:.9);v['--blatt-tief']=mal(basis,.25);
    v['--hb']=v['--tisch-grund'];v['--ob']=misch(t.hell,t.mitte,.55);
  }
  if(wahl.akzent!==STANDARD.akzent){
    var dunkel=mal(a,.17);
    v['--akzent']=a;v['--akzent-hell']=misch(a,'#ffffff',.12);v['--akzent-a']=misch(a,'#ffffff',.22);v['--akzent-b']=mal(a,.91);v['--akzent-text']=dunkel;v['--gold']=a;
    /* ist der Akzent selbst grün oder blau, bekommt die Gegenmannschaft Gold, sonst sähen beide gleich aus */
    var c=rgb(a);if(c[1]>c[0]+40)v['--teal']='#f3c545';
  }
  var rueck=wahl.rueck!==STANDARD.rueck||wahl.muster!==STANDARD.muster;
  if(rueck){v['--rueck']=rueckBild(wahl.rueck,wahl.muster);v['--rueck-farbe']=rueckFarbe(wahl.rueck)}
  var css='';
  var k=Object.keys(v);
  if(k.length){
    /* :root:root ist stärker als die Regeln der Seiten, egal in welcher Reihenfolge sie kommen */
    css+=':root:root{'+k.map(function(n){return n+':'+v[n]}).join(';')+'}';
    if(!std)css+='html:root,html:root body{background-color:var(--tisch-grund)!important}html:root body{background-image:radial-gradient(120% 90% at 50% 25%,var(--tisch-hell),var(--tisch) 62%,var(--tisch-tief))}';
    if(rueck)css+=':root:root .c .bk,:root:root .geheim .hi{background:var(--rueck) center/100% 100%}';
  }
  if(!stil){stil=document.createElement('style');stil.id='thema';(document.head||R).appendChild(stil)}
  stil.textContent=css;
  aus.akzent=a;aus.hell=wahl.akzent===STANDARD.akzent?'#ffd566':misch(a,'#ffffff',.12);
  aus.tisch=t.mitte;
  meta(std?null:misch(t.mitte,t.hell,.15));
}
var metaAlt=null;
function meta(farbe){
  var m=document.querySelector('meta[name="theme-color"]');if(!m)return;
  if(metaAlt===null)metaAlt=m.content;m.content=farbe||metaAlt;
}
function setze(neu){
  for(var k in neu)wahl[k]=neu[k];
  try{localStorage.setItem(SCHLUESSEL,JSON.stringify(wahl))}catch(e){}
  anwenden();window.dispatchEvent(new Event('thema'));
}
function frisch(){var n=laden();if(JSON.stringify(n)===JSON.stringify(wahl))return;wahl=n;anwenden();window.dispatchEvent(new Event('thema'))}
window.addEventListener('storage',function(e){if(e.key===SCHLUESSEL||e.key===null)frisch()});
window.addEventListener('pageshow',function(e){if(e.persisted)frisch()});
anwenden();
/* die theme-color steht oft erst hinter diesem Skript */
document.addEventListener('DOMContentLoaded',function(){anwenden();knopf()});

/* ---------- Blatt zum Aussuchen ---------- */
var PALETTE='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3a9 9 0 100 18c1.3 0 2-.9 2-1.9 0-1.3-1-1.5-1-2.6 0-.9.8-1.5 1.8-1.5H17a4 4 0 004-4c0-4.4-4-8-9-8z"/><circle cx="7.6" cy="11" r="1.1" fill="currentColor"/><circle cx="11" cy="7.4" r="1.1" fill="currentColor"/><circle cx="15.6" cy="8.4" r="1.1" fill="currentColor"/></svg>';
var cssDa=false;
function blattStil(){
  if(cssDa)return;cssDa=true;
  var s=document.createElement('style');s.textContent=
  '#thknopf{position:fixed;z-index:6;top:var(--kopf,10px);left:14px;width:36px;height:36px;border:0;border-radius:50%;padding:7px;background:#0005;color:#fff}#thknopf svg{display:block;width:22px;height:22px}'+
  '#thblatt{position:fixed;inset:0;z-index:4000;display:flex;align-items:flex-end;justify-content:center;--sch:#0006;padding:12px 12px calc(env(safe-area-inset-bottom) + 12px);color:#fff;font:600 16px -apple-system,system-ui,sans-serif;box-sizing:border-box}'+
  'html.app #thblatt{padding-top:var(--kopf)}'+
  '#thblatt>div{position:relative;width:min(390px,100%);max-height:100%;box-sizing:border-box;background:var(--blatt,#24070f);border-radius:28px;padding:22px 14px 14px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;display:flex;flex-direction:column;gap:12px}'+
  '#thblatt h3{margin:0;font-size:21px;letter-spacing:-.02em;text-align:center}'+
  '#thblatt .vor{flex:none;display:flex;align-items:center;justify-content:center;gap:18px;height:104px;border-radius:20px;background:radial-gradient(120% 110% at 50% 20%,var(--tisch-hell,#722635),var(--tisch,#581a28) 62%,var(--tisch-tief,#3e101b));box-shadow:inset 0 0 0 1px #ffffff1a}'+
  '#thblatt .vor .kk{position:relative;width:74px;height:78px}#thblatt .vor i{position:absolute;left:14px;top:4px;width:48px;height:68px;border-radius:5px;background:var(--rueck,url(rueck.webp)) center/100% 100%;box-shadow:0 3px 9px #0007}#thblatt .vor i:first-child{transform:translateX(-12px) rotate(-10deg)}#thblatt .vor i:last-child{transform:translateX(12px) rotate(10deg)}'+
  '#thblatt .vor span{padding:11px 20px;border-radius:13px;background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00);font-weight:700;font-size:15px}'+
  '#thblatt .rolle{flex:0 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;display:flex;flex-direction:column;gap:10px}'+
  '#thblatt h4{margin:0 0 6px 4px;font-size:13px;font-weight:600;opacity:.65}'+
  '#thblatt .farben{display:grid;grid-template-columns:repeat(5,1fr);gap:8px 6px}'+
  '#thblatt .farben>*{position:relative;justify-self:center;width:40px;height:40px;border:0;border-radius:50%;padding:0;margin:0;box-shadow:inset 0 0 0 1px #ffffff40;cursor:pointer}'+
  '#thblatt .farben>[aria-pressed=true],#thblatt .farben>label.on{box-shadow:inset 0 0 0 1px #ffffff40,0 0 0 2px var(--blatt,#24070f),0 0 0 4px #fff}'+
  '#thblatt .farben label{background:conic-gradient(#ff5d5d,#ffd84d,#5fd97a,#4cc9f0,#7b6cff,#e064d8,#ff5d5d)}#thblatt .farben label input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;padding:0;border:0}#thblatt .farben label::after{content:"+";position:absolute;inset:0;display:grid;place-items:center;font:600 22px -apple-system,system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000a}'+
  '#thblatt .seg{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:3px;margin-top:8px;border-radius:14px;background:#0004}#thblatt .seg button{font:600 14px -apple-system,system-ui,sans-serif;color:#fff;border:0;margin:0;padding:9px;border-radius:11px;background:none;opacity:.6;box-shadow:none}#thblatt .seg button[aria-pressed=true]{background:#ffffff26;opacity:1}'+
  '#thblatt small{font-size:12px;font-weight:400;opacity:.6;text-align:center;line-height:1.35}'+
  '#thblatt .unten{display:flex;gap:8px;flex:none}#thblatt .unten button{flex:1;font:600 16px -apple-system,system-ui,sans-serif;border:0;margin:0;border-radius:14px;padding:13px;background:#ffffff14;color:#fff;box-shadow:none}#thblatt .unten .fertig{background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00)}'+
  'html.app:has(#thblatt:not(.geht)) body{background-color:var(--blatt-tief,#220911)!important}';
  document.head.appendChild(s);
}
function zu(){var b=document.querySelector('#thblatt:not(.geht)');if(!b)return;if(window.Weich)Weich.weg(b);else b.remove()}
function oeffne(){
  if(document.querySelector('#thblatt:not(.geht)'))return;blattStil();
  var b=document.createElement('div');b.id='thblatt';b.setAttribute('role','dialog');b.setAttribute('aria-label','Aussehen');
  function reihe(art,liste,titel,farbe){
    return '<section><h4>'+titel+'</h4><div class="farben" data-art="'+art+'">'+Object.keys(liste).map(function(k){return '<button type="button" data-k="'+k+'" aria-label="'+titel+' '+liste[k][0]+'" style="background:'+farbe(liste[k])+'"></button>'}).join('')+
      '<label title="Eigene Farbe"><input type="color" aria-label="'+titel+': eigene Farbe"></label></div>'+
      (art==='rueck'?'<div class="seg" data-art="muster">'+Object.keys(MUSTER).map(function(k){return '<button type="button" data-k="'+k+'">'+MUSTER[k]+'</button>'}).join('')+'</div>':'')+'</section>';
  }
  b.innerHTML='<div><h3>Aussehen</h3><div class="vor" aria-hidden="true"><div class="kk"><i></i><i></i><i></i></div><span>Los geht\'s</span></div><div class="rolle">'+
    reihe('tisch',TISCHE,'Tisch',function(t){return 'linear-gradient('+t[1]+','+t[3]+')'})+
    reihe('rueck',RUECKEN,'Kartenrücken',function(t){return t[1]})+
    reihe('akzent',AKZENTE,'Akzent',function(t){return t[1]})+
    '<small>Eigene Farben werden bei Bedarf abgedunkelt oder aufgehellt, damit man alles lesen kann.</small></div><div class="unten"><button type="button" class="std">Standard</button><button type="button" class="fertig">Fertig</button></div></div>';
  function zeig(){
    [].forEach.call(b.querySelectorAll('[data-art]'),function(r){
      var art=r.dataset.art,v=wahl[art];
      [].forEach.call(r.querySelectorAll('button'),function(k){k.setAttribute('aria-pressed',String(k.dataset.k===v))});
      var l=r.querySelector('label');if(!l)return;var eigen=HEX.test(v);l.classList.toggle('on',eigen);
      l.style.background=eigen?v:'';
      var liste=art==='tisch'?TISCHE:art==='rueck'?RUECKEN:AKZENTE,i=l.firstChild;i.value=eigen?v:art==='tisch'?liste[v][2]:liste[v][1];
    });
  }
  document.body.appendChild(b);zeig();if(window.Weich)Weich.auf(b,'blatt',{zu:zu});
  b.addEventListener('click',function(e){
    if(e.target===b||e.target.closest('.fertig')){zu();return}
    if(e.target.closest('.std')){setze({tisch:STANDARD.tisch,rueck:STANDARD.rueck,muster:STANDARD.muster,akzent:STANDARD.akzent});zeig();return}
    var k=e.target.closest('button[data-k]');if(!k)return;var n={};n[k.parentElement.dataset.art]=k.dataset.k;setze(n);zeig();
  });
  b.addEventListener('input',function(e){if(e.target.type!=='color')return;var n={};n[e.target.closest('[data-art]').dataset.art]=e.target.value;setze(n);zeig()});
}
/* auf der Startseite ein kleiner Knopf oben links */
function knopf(){
  if(!document.querySelector('#app .fan')||document.getElementById('thknopf'))return;blattStil();
  var k=document.createElement('button');k.id='thknopf';k.setAttribute('aria-label','Aussehen wählen');k.innerHTML=PALETTE;k.onclick=oeffne;document.body.appendChild(k);
}
aus.oeffne=oeffne;aus.setze=setze;aus.wahl=function(){return JSON.parse(JSON.stringify(wahl))};
aus.name=function(){function n(v,l){return l[v]?l[v][0]:'Eigene'}return n(wahl.tisch,TISCHE)+', '+n(wahl.rueck,RUECKEN)};
return aus;
})();
