/* Aussehen: Tischfarbe, Kartenrücken und Akzent. Gilt auf allen Seiten.
   Einbinden: <script src="thema.js?v=6"></script> im <head> (weich.js lädt es notfalls selbst nach).
   Im CSS nur die Variablen benutzen, mit dem alten Wert als Rückfall:
     --tisch-hell --tisch --tisch-tief --tisch-grund --tisch-kante   der Tisch (Verlauf von hell nach tief)
     --blatt --blatt-hoch --blatt-tief                               Fenster, Blätter, Bildkreise
     --akzent --akzent-hell --akzent-a --akzent-b --akzent-text      Knöpfe und Hervorhebungen (--gold = --akzent)
     --rueck (Bild für background)  --rueck-farbe                    Kartenrücken
   In JavaScript (Canvas, Funken): Thema.akzent, Thema.hell. Änderungen meldet window.addEventListener('thema',...). */
/* Zahlen mit Punkten: der eingebaute Weg braucht auf schwachen Handys beim ersten Mal über 50 ms */
(function(){var alt=Number.prototype.toLocaleString;Number.prototype.toLocaleString=function(l,o){var n=+this;
  return l==='de-DE'&&!o&&n%1===0&&Math.abs(n)<1e15?String(n).replace(/\B(?=(\d{3})+$)/g,'.'):alt.call(this,l,o)}})();
var Thema=window.Thema||(function(){
var SCHLUESSEL='thema',R=document.documentElement;
var STANDARD={tisch:'wein',rueck:'petrol',muster:'gitter',akzent:'gold'};
/* [Name, hell, mitte, tief] */
var TISCHE={wein:['Je Spiel','#722635','#581a28','#3e101b'],tanne:['Tanne','#1d6b47','#14523a','#0d3a29'],petrol:['Petrol','#17696b','#0f4f52','#093638'],blau:['Nachtblau','#274b85','#1b3666','#122547'],violett:['Violett','#53318c','#3a2068','#261346'],schoko:['Schokolade','#6a4128','#4f2f1c','#342012'],anthrazit:['Anthrazit','#343a46','#20242d','#12151b'],schwarz:['Schwarz','#1c1c1f','#0e0e10','#000000']};
var RUECKEN={petrol:['Petrol','#12686b'],rot:['Rubin','#8e1f33'],blau:['Saphir','#1d3f8f'],gruen:['Smaragd','#14603a'],violett:['Amethyst','#4b2080'],rosa:['Beere','#a3355f'],schwarz:['Schwarz','#17181d'],elfenbein:['Elfenbein','#efe4c8']};
var MUSTER={gitter:'Gitter',punkte:'Punkte',glatt:'Glatt'};
var AKZENTE={gold:['Gold','#f3c545'],koralle:['Koralle','#ff8a70'],rose:['Rosé','#ff8fb8'],flieder:['Flieder','#bfa2ff'],himmel:['Himmel','#7cc4ff'],mint:['Mint','#7fe3a6'],silber:['Silber','#d9dee6']};
/* Jedes Spiel hat seine eigene Farbe. Sie gilt, solange der Tisch nicht selbst gewählt wurde */
var SPIELFARBE={tarneb:'#14523a',luegner:'#4d1a52',eins:'#7c1f1a',maumau:'#0f4f5c',schwimmen:'#14527a',basra:'#6b3d14',trix:'#3d2170',konkan:'#4b4a15',arsch:'#74310f',baloot:'#0c5b4c',speed:'#7a1745',romme:'#2c3a80',skat:'#1f4d24',durak:'#284063',doko:'#553519',
  impostor:'#5c1426',fakt:'#115c55',stadt:'#1d3a6b',wolf:'#241d57',kritzel:'#11605c',eher:'#842a50',umschreib:'#47289a',funk:'#5a2418',schaetz:'#1b4f8f',werbin:'#8a4a10',bombe:'#5e1622',
  monopoly:'#1f2b5e',schach:'#1d4d43',dame:'#643317',muehle:'#1f5a80',reversi:'#125238',vier:'#1b4a9a',kniffel:'#3f2a8a',schiffe:'#14466e',halma:'#0f5a55',tawla:'#5c2a14',rauswurf:'#641a2a',domino:'#14544a',leitern:'#2c5a24',wortwerk:'#23503c',paare:'#145045',flickenland:'#2b4a63',kiezkampf:'#33461f',elbland:'#1e5140',poker:'#0f4a36',gipfel:'#234d75',
  sudoku:'#0f5a58',wort:'#3a2a20',zwei:'#1d5596',minenfeld:'#6a2b4a',bilder:'#7d2c4c',roehren:'#5c1a33',kisten:'#7a4a12',parken:'#2a3a58',eisweg:'#1f5f8c',koenigin:'#4a2c8c',faeden:'#2b2850',strich:'#8a4a14',pfeile:'#274a7a',sonne:'#3a2f6e',bruecken:'#125a8a',leitung:'#0f5f66',hoelzer:'#124a35',zelte:'#1d4f38',rechnen:'#1d4a3d',flaechen:'#2f5a2c',zielzahl:'#452a90',code:'#5e2a20',lichter:'#221c55',schieben:'#0f5a5c',wortsuche:'#0d5a5e',beat:'#2c2470',block:'#1a3a7a',tore:'#5a2a4e',welle:'#3d1f6b'};
var EIGEN=SPIELFARBE[location.pathname.split('/').pop().replace('.html','')]||null;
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

/* oben heller, aber nur so weit, dass weiße Schrift lesbar bleibt */
function aufhellen(k){var h=mal(k,1.5);for(var i=0;i<20&&licht(h)>.15;i++)h=mal(h,.96);return h}
var WEIN='#581a28'; /* 'wein' heißt: jedes Spiel in seiner Farbe. Wer Weinrot überall will, hat diesen Wert gespeichert */
function tischFarben(k){
  if(k===WEIN)k='wein';
  if(TISCHE[k]){var t=TISCHE[k];return{hell:t[1],mitte:t[2],tief:t[3]}}
  if(k===EIGEN)return{hell:aufhellen(k),mitte:k,tief:mal(k,.5)};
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
  var tk=wahl.tisch===STANDARD.tisch&&EIGEN||wahl.tisch,t=tischFarben(tk),a=akzentFarbe(wahl.akzent),v={},std=tk===STANDARD.tisch;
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
document.addEventListener('DOMContentLoaded',anwenden);

/* ---------- Blatt zum Aussuchen ---------- */
var cssDa=false;
function blattStil(){
  if(cssDa)return;cssDa=true;
  var s=document.createElement('style');s.textContent=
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
  'html.app.f-tief body{background-color:var(--blatt-tief,#220911)!important}';
  document.head.appendChild(s);
}
function zu(){var b=document.querySelector('#thblatt:not(.geht)');if(!b)return;if(window.Weich)Weich.weg(b);else b.remove()}
function oeffne(){
  if(document.querySelector('#thblatt:not(.geht)'))return;blattStil();
  var b=document.createElement('div');b.id='thblatt';b.setAttribute('role','dialog');b.setAttribute('aria-label','Aussehen');
  function reihe(art,liste,titel,farbe){
    return '<section><h4>'+titel+'</h4><div class="farben" data-art="'+art+'">'+Object.keys(liste).map(function(k){return '<button type="button" data-k="'+k+'" aria-label="'+titel+' '+liste[k][0]+'" style="background:'+farbe(liste[k])+'"></button>'+(art==='tisch'&&k==='wein'?'<button type="button" data-k="'+WEIN+'" aria-label="Tisch Weinrot" style="background:linear-gradient(#722635,#3e101b)"></button>':'')}).join('')+
      '<label title="Eigene Farbe"><input type="color" aria-label="'+titel+': eigene Farbe"></label></div>'+
      (art==='rueck'?'<div class="seg" data-art="muster">'+Object.keys(MUSTER).map(function(k){return '<button type="button" data-k="'+k+'">'+MUSTER[k]+'</button>'}).join('')+'</div>':'')+'</section>';
  }
  b.innerHTML='<div><h3>Aussehen</h3><div class="vor" aria-hidden="true"><div class="kk"><i></i><i></i><i></i></div><span>Los geht\'s</span></div><div class="rolle">'+
    reihe('tisch',TISCHE,'Tisch',function(t){return t===TISCHE.wein?'conic-gradient(#1d6b47 0 25%,#274b85 0 50%,#6a4128 0 75%,#7a1745 0)':'linear-gradient('+t[1]+','+t[3]+')'})+
    reihe('rueck',RUECKEN,'Kartenrücken',function(t){return t[1]})+
    reihe('akzent',AKZENTE,'Akzent',function(t){return t[1]})+
    '<small>Der bunte Kreis beim Tisch heißt: jedes Spiel hat seine eigene Farbe. Eigene Farben werden bei Bedarf abgedunkelt oder aufgehellt, damit man alles lesen kann.</small></div><div class="unten"><button type="button" class="std">Standard</button><button type="button" class="fertig">Fertig</button></div></div>';
  function zeig(){
    [].forEach.call(b.querySelectorAll('[data-art]'),function(r){
      var art=r.dataset.art,v=wahl[art];
      [].forEach.call(r.querySelectorAll('button'),function(k){k.setAttribute('aria-pressed',String(k.dataset.k===v))});
      var l=r.querySelector('label');if(!l)return;var eigen=HEX.test(v)&&!(art==='tisch'&&v===WEIN);l.classList.toggle('on',eigen);
      l.style.background=eigen?v:'';
      var liste=art==='tisch'?TISCHE:art==='rueck'?RUECKEN:AKZENTE,i=l.firstChild;i.value=eigen?v:art==='tisch'?(liste[v]||['','',WEIN])[2]:liste[v][1];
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
aus.oeffne=oeffne;aus.setze=setze;aus.wahl=function(){return JSON.parse(JSON.stringify(wahl))};
aus.name=function(){function n(v,l){return l===TISCHE&&v===WEIN?'Weinrot':l[v]?l[v][0]:'Eigene'}return n(wahl.tisch,TISCHE)+', '+n(wahl.rueck,RUECKEN)};
return aus;
})();
