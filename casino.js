/* Casino: was alle sechs Spiele teilen. Spielchips, Kopfzeile, Chip-Leiste, Knöpfe, Regelblatt, Karten und Gewinne.
   Die Chips liegen nur auf diesem Gerät, haben nichts mit den Punkten im Konto zu tun und kosten nie Geld.
   Ein Spiel ruft Casino.los({...}) auf und zeichnet dann in Casino.feld. */
var Casino=(function(){
var WERTE=[20,100,200,500,1000],RM=REDUCE,app,opt,gezeigt=0,lauf=0,C={RM:RM,WERTE:WERTE};
function lies(k,s){try{var v=JSON.parse(localStorage.getItem('casino_'+k));return v===null?s:v}catch(e){return s}}
function schreib(k,v){try{if(v===null)localStorage.removeItem('casino_'+k);else localStorage.setItem('casino_'+k,JSON.stringify(v))}catch(e){}}
C.lies=lies;C.schreib=schreib;
function z(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.')}C.zahl=z;
/* kurz für kleine Chips: 950, 12,5k, 1M */
function kurz(n){function k(x){return String(Math.floor(x*10)/10).replace('.',',')}return n<1000?String(n):n<1e6?k(n/1000)+'k':k(n/1e6)+'M'}C.kurz=kurz;
function mal(q){return'×'+(q<10?q.toFixed(2):q.toFixed(1)).replace('.',',')}C.mal=mal;
/* ---------- Uhr ----------
   Alle Casinospiele laufen nach dieser Uhr. gang 1 = normal, höher = schneller: so lässt sich jede Animation überspringen,
   ohne dass ein Spiel etwas davon wissen muss. Date.now bleibt echt (die Rakete fliegt nach der wirklichen Zeit). */
C.gang=1;
var uhrEcht=performance.now.bind(performance),uhrV=uhrEcht(),uhrL=uhrV,bildEcht=window.requestAnimationFrame.bind(window),setzEcht=window.setTimeout.bind(window),loeschEcht=window.clearTimeout.bind(window),wecker={};
function uhr(){var e=uhrEcht();uhrV+=(e-uhrL)*C.gang;uhrL=e;return uhrV}
performance.now=uhr;
window.requestAnimationFrame=function(f){return bildEcht(function(){f(uhr())})};
function stellen(k){var w=wecker[k];w.id=setzEcht(function(){delete wecker[k];w.f.apply(window,w.a)},Math.max(0,(w.bis-uhr())/C.gang))}
window.setTimeout=function(f,ms){
  if(typeof f!=='function')return setzEcht(f,ms);
  var w={f:f,a:[].slice.call(arguments,2),bis:uhr()+(+ms||0)},k=setzEcht(function(){},0);loeschEcht(k);wecker[k]=w;stellen(k);return k};
window.clearTimeout=function(k){var w=wecker[k];if(w){loeschEcht(w.id);delete wecker[k]}else loeschEcht(k)};
function schalte(g){
  if(g===C.gang)return;uhr();C.gang=g;Object.keys(wecker).forEach(function(k){loeschEcht(wecker[k].id);stellen(k)});
  if(document.getAnimations&&!treibt){treibt=true;treib()}
}
/* CSS-Übergänge und Web-Animationen laufen mit. Dauerlichter bleiben, wie sie sind */
var treibt=false;
function treib(){
  document.getAnimations().forEach(function(a){try{if(a.playbackRate!==C.gang&&a.effect.getComputedTiming().iterations!==Infinity)a.playbackRate=C.gang}catch(e){}});
  if(C.gang===1)treibt=false;else bildEcht(treib);
}
/* bei weniger Bewegung bleiben nur kurze Pausen, damit man das Ergebnis trotzdem Schritt für Schritt sieht */
C.warte=function(ms){return new Promise(function(ok){setTimeout(ok,RM?Math.min(ms,160):ms)})};

/* ---------- Chips ---------- */
/* Farben: Rand dunkel, Rand hell, Mitte hell, Mitte dunkel */
var FARBEN={20:['#17478f','#3f86e6','#2f6fce','#1d4f9e'],100:['#8d1527','#ea4a5c','#cf2f43','#9c1c2e'],200:['#0e5a3a','#2fae76','#1f8f5d','#136a43'],500:['#43207e','#8f5fe0','#6f42bd','#4e2a92'],1000:['#0c0c10','#4a4a57','#2c2c36','#15151b'],mehr:['#8a5210','#ffe08a','#d79a2b','#8f5a12']};
var DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
WERTE.concat('mehr').forEach(function(w){var f=FARBEN[w];
  DEFS+='<radialGradient id="cr'+w+'" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="'+f[1]+'"/><stop offset="1" stop-color="'+f[0]+'"/></radialGradient><linearGradient id="cm'+w+'" x2=".5" y2="1"><stop offset="0" stop-color="'+f[2]+'"/><stop offset="1" stop-color="'+f[3]+'"/></linearGradient>';
  var i,k='';for(i=0;i<8;i++)k+='<path d="M27.600 1.300A31 31 0 0 1 36.400 1.300L34.900 11.200A21 21 0 0 0 29.100 11.200Z" transform="rotate('+i*45+' 32 32)"/>';
  DEFS+='<symbol id="chip'+w+'" viewBox="0 0 64 68"><ellipse cx="32" cy="36.500" rx="31" ry="31" fill="'+f[0]+'"/><path d="M1.300 38a31 31 0 0 0 61.400 0v-2H1.300Z" fill="#000" opacity=".28"/>'+
    '<g fill="#fff7e6" opacity=".55"><path d="M27.500 63.500h9v4h-9ZM8 53l6 6-2 2.500-6-6ZM56 53l-6 6 2 2.500 6-6Z"/></g>'+
    '<circle cx="32" cy="32" r="31" fill="url(#cr'+w+')"/><g fill="#fff7e6">'+k+'</g><circle cx="32" cy="32" r="30.400" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.200"/>'+
    '<circle cx="32" cy="32" r="21.500" fill="#0004"/><circle cx="32" cy="32" r="20.500" fill="url(#cm'+w+')"/><circle cx="32" cy="32" r="18" fill="none" stroke="#ffe3a0" stroke-width="1.100" stroke-dasharray="2.200 1.570" opacity=".85"/>'+
    '<path d="M13 27a20 20 0 0 1 38 0q-19-8-38 0Z" fill="#fff" opacity=".16"/><text x="32" y="'+(w>999?36.600:37.600)+'" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" letter-spacing="-.6" font-size="'+(w>999?13.500:w>99?15.500:18)+'" fill="#fff">'+(w==='mehr'?'':w)+'</text></symbol>';
});
DEFS+='</defs></svg>';
function chip(w,kl){return'<svg class="chip '+(kl||'')+'" viewBox="0 0 64 68" aria-hidden="true"><use href="#chip'+w+'"/></svg>'}
C.chip=chip;
/* goldener Chip mit eigener Aufschrift */
function chipMehr(t){return'<svg class="chip" viewBox="0 0 64 68" aria-hidden="true"><use href="#chipmehr"/><text x="32" y="'+(t.length>4?36.3:37)+'" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" letter-spacing="-.6" font-size="'+(t.length>4?12:t.length>3?14:17)+'" fill="#fff" stroke="#5a3206" stroke-width="2.500" paint-order="stroke" stroke-linejoin="round">'+t+'</text></svg>'}
/* Betrag als Stapel aus höchstens fünf Chips, große unten */
C.stapel=function(n,ohne){
  var a=[],r=n,i;for(i=WERTE.length-1;i>=0;i--)while(r>=WERTE[i]&&a.length<5){a.push(WERTE[i]);r-=WERTE[i]}
  if(!a.length)a.push(20);
  return'<span class="stapel" style="--n:'+a.length+'">'+a.map(function(w,i){return'<i style="--i:'+i+'">'+chip(w)+'</i>'}).join('')+(ohne?'':'<b>'+z(n)+'</b>')+'</span>';
};

/* ---------- Kasse ---------- */
function geld(){return Kasse.geld()}
C.geld=geld;
function anzeige(n,sofort){
  var e=app&&app.querySelector('.cgeld b');if(!e)return;var a=gezeigt,t0=performance.now(),id=++lauf;gezeigt=n;
  if(sofort||RM||a===n){e.textContent=z(n);return}
  (function f(t){if(id!==lauf)return;var u=Math.min(1,Math.max(0,(t-t0)/650));u=1-Math.pow(1-u,3);e.textContent=z(a+(n-a)*u);if(u<1)requestAnimationFrame(f)})(t0);
}
/* Einsatz weg. Der Gewinn wird sofort gutgeschrieben, aber erst gezeigt, wenn der Tisch so weit ist (zeige). */
C.ab=function(n){if(!Kasse.ab(n))return false;anzeige(geld()-Kasse.geplatzt());if(!Kasse.geplatzt())topfZeige();return true};
C.dazu=function(n){Kasse.dazu(n)};
C.zeige=function(){anzeige(geld()-Kasse.geplatzt());titel();clearTimeout(tiT);tiT=setTimeout(titel,900)};
var tiT;
/* der Titel wird kleiner statt abgeschnitten, wenn viele Chips daneben stehen */
function titel(){var h=app&&app.querySelector('.ctitel');if(!h)return;var o=h.parentNode,f;function passt(){h.style.fontSize='';f=parseFloat(getComputedStyle(h).fontSize);for(var n=0;n<4&&f>11;n++){var b=h.scrollWidth,p=h.clientWidth;if(b<=p)return true;f=Math.max(11,Math.min(f-.5,Math.floor(f*p/b*2)/2));h.style.fontSize=f-.4+'px'}return h.scrollWidth<=h.clientWidth}
  /* reicht auch das nicht, rückt der Kopf zusammen und das Chipbild macht Platz */o.classList.remove('eng');if(!passt()){o.classList.add('eng');passt()}}
/* eigener Einsatz: ganze Zehner, damit alle Quoten glatt aufgehen */
var MAX=1000000;
C.einsatz=function(){
  var c=lies('chip',100),g=geld(),i=WERTE.length-1;if(WERTE.indexOf(c)<0&&!(c>=20&&c<=MAX&&c%10===0))c=100;
  if(c>g){while(i>0&&(WERTE[i]>g||WERTE[i]>c))i--;c=WERTE[i]}return c;
};

/* ---------- Seite ---------- */
var SYM='<svg class="fz" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9.200a3.100 3.100 0 1 1 4.600 2.700c-1.100.6-1.600 1.300-1.600 2.400M12 17.600v.1" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
C.los=function(o){
  opt=o;app=document.getElementById('app');app.className='cas cas-'+o.id;
  app.innerHTML=CARD_DEFS+DEFS+'<div class="top"><a class="pill" href="index.html" aria-label="Alle Spiele">‹</a><h1 class="ctitel">'+o.name+'</h1><span class="luft"></span><div class="pill cgeld" role="status" aria-label="Deine Chips">'+chip(100)+'<b></b></div><button class="pill cfrage" aria-label="Regeln und Gewinne">'+SYM+'</button></div>'+
    '<div class="cfeld"></div><div class="cstat" role="status" aria-live="polite"></div><div class="cfuss"><div class="coben"></div><div class="cunten"></div></div><canvas id="fx"></canvas>';
  /* der Pfeil zahlt einen offenen Topf aus, bevor es zurückgeht */
  app.querySelector('.top a').onclick=function(){auto=null;var n=opt.raus?opt.raus():0;if(n>0){C.dazu(n);Kasse.zettel([[opt.name+' ausgezahlt',n]])}};
  C.feld=app.querySelector('.cfeld');anzeige(geld(),true);titel();addEventListener('resize',titel);
  topfBau();
  app.addEventListener('pointerdown',function(e){
    if(!laeuft||eilt||auto||performance.now()-laeuftSeit<220||e.target.closest('.top,.cjack'))return;
    eilt=true;if(lies('tipp',0)<9)schreib('tipp',9);schalte(9);
  });
  app.querySelector('.cfrage').onclick=regeln;
  app.querySelector('.cgeld').onclick=function(){Kasse.blatt()};
  window.addEventListener('pageshow',function(){C.zeige()});
  /* ein anderes Gerät hat gespielt: neuer Stand, aber nicht mitten in der Runde */
  window.addEventListener('kassefern',function(){if(laeuft||auto)return;C.zeige();if(letzt&&letzt[0]==='chips')C.fuss(letzt[0],letzt[1])});
};
/* Kartenbühne im Feld, dieselbe Physik wie in den Kartenspielen */
C.buehne=function(){
  var l=document.createElement('div');l.id='layer';C.feld.appendChild(l);
  C.S=Stage(l,document.getElementById('fx'));C.S.w=0;groesse();return C.S;
};
/* Die Funken liegen über der ganzen Seite, die Karten nur im Feld */
var fxS=null;
function groesse(){if(C.S)C.S.size()}
function funken(){if(!fxS){var c=document.createElement('canvas');c.className='cfx';var l=document.createElement('div');l.className='cfxl';app.appendChild(l);app.appendChild(c);fxS=Stage(l,c)}return fxS}
C.beiGroesse=function(f){
  var t;function g(){groesse();if(fxS)fxS.size();f()}
  window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(g,60)});
  if(window.ResizeObserver)new ResizeObserver(function(){clearTimeout(t);t=setTimeout(g,30)}).observe(C.feld);
};
C.text=function(t,art){var e=app.querySelector('.cstat');if(e.dataset.t===t&&e.dataset.a===(art||''))return;e.dataset.t=t;e.dataset.a=art||'';e.className='cstat '+(art||'');e.innerHTML='<span>'+t+'</span>';
  if(e.firstChild.animate&&!RM&&t)e.firstChild.animate([{transform:art==='gut'?'scale(.7)':'translateY(6px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:Weich.kurve('--schwung')})};

/* ---------- Fuß ----------
   oben: 'chips' (Leiste zum Wählen), 'zu' (Leiste gesperrt) oder eine Liste von Knöpfen. unten: Liste von Knöpfen. */
function knopf(k,i){return'<button class="'+(k.kl||'')+'" data-i="'+i+'"'+(k.aus?' disabled':'')+'>'+(k.sym||'')+'<span>'+k.t+(k.klein?'<small>'+k.klein+'</small>':'')+'</span></button>'}
var laeuft=false,laeuftSeit=0,eilt=false,auto=null,HAST=2.4,RUNDEN=25;
var PFEILE='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.500" class="r"/><path d="M8.500 10.500l6.500 5.500-6.500 5.500ZM16.500 10.500l6.500 5.500-6.500 5.500Z" class="p"/></svg>';
/* Schnellmodus: spielt mit demselben Einsatz von selbst weiter, höchstens 25 Runden, bis man stoppt oder die Chips nicht reichen */
function autoAus(text){if(!auto)return;auto=null;if(!laeuft)schalte(1);if(text)C.text(text);if(letzt)C.fuss(letzt[0],letzt[1])}
function autoWeiter(rein){
  var a=auto,l=letzt,k=l[1].filter(function(x){return /\bgo\b/.test(x.kl||'')&&!x.aus})[0];
  if(rein){
    if(a.n>=RUNDEN)return autoAus(RUNDEN+' Runden gespielt');
    if(geld()<lies('chip',100))return autoAus('Die Chips reichen nicht mehr');
    if(!k)return autoAus('Setz zuerst Chips');
  }
  if(!k)return;
  clearTimeout(a.t);a.t=setTimeout(function(){if(auto!==a||letzt!==l)return;if(rein)a.n++;(rein&&opt.autoLos||k.f)()},a.n?420:120);
}
var letzt=null;
C.fuss=function(oben,unten){
  var rein=oben==='chips',warLaeuft=laeuft;letzt=[oben,unten];laeuft=!rein&&unten.length>0&&unten.every(function(k){return k.aus});
  if(laeuft&&!warLaeuft)laeuftSeit=performance.now();if(!laeuft)eilt=false;
  schalte(auto?HAST:laeuft&&eilt?9:1);
  if(rein&&Kasse.geplatzt()){
    var warAuto=auto;auto=null;schalte(1);topfFeier().then(function(){if(warAuto){warAuto.n=0;auto=warAuto}if(letzt)C.fuss(letzt[0],letzt[1])});
  }
  if(auto){setTimeout(function(){if(auto)autoWeiter(rein)},0);unten=[{t:'Stopp',klein:'Schnellmodus, Runde '+Math.max(1,auto.n+(rein?1:0))+' von '+RUNDEN,kl:'stopp',f:function(){autoAus()}}];if(oben==='chips')oben='zu'}
  else if(laeuft&&!RM){var tp=lies('tipp',0);if(tp<4){if(!warLaeuft)schreib('tipp',tp+1);unten=unten.map(function(k){return /\bgo\b/.test(k.kl||'')&&!k.klein?Object.assign({},k,{klein:'Tippen überspringt'}):k})}}
  var o=app.querySelector('.coben'),u=app.querySelector('.cunten'),g=geld(),jetzt=C.einsatz();
  function binde(el,l){el.querySelectorAll('button').forEach(function(b){b.onclick=function(){var k=l[+b.dataset.i];if(k&&!k.aus)k.f()}})}
  var leiste=oben==='chips'||oben==='zu',pleite=oben==='chips'&&g<WERTE[0]&&!(opt.liegt&&opt.liegt());
  if(pleite){
    unten=[{t:'Chips verdienen',kl:'go',f:function(){Kasse.blatt()}}];C.text('Keine Chips. Spiel dir welche!');
  }
  o.className='coben'+(leiste?' leiste'+(oben==='zu'||pleite?' zu':''):' n'+oben.length);
  if(leiste){
    if(o.dataset.l!=='1'){o.innerHTML=(opt.auto?'<button class="cauto" aria-label="Schnellmodus">'+PFEILE+'<small>Auto</small></button>':'')+WERTE.map(function(w){return'<button class="cwahl" data-w="'+w+'" aria-label="Chip '+w+'">'+chip(w)+'</button>'}).join('')+'<button class="cwahl cmehr"></button>';o.dataset.l='1';
      var ca=o.querySelector('.cauto');if(ca)ca.onclick=function(){if(auto){autoAus();return}Ton.spiel('cwahl',{hoch:1.3});auto={n:0};if(letzt)C.fuss(letzt[0],letzt[1])};
      o.querySelector('.cmehr').onclick=function(){eigen(function(n){schreib('chip',n);marke();Ton.spiel('cwahl');if(opt.gewaehlt)opt.gewaehlt(n)})};
      o.querySelectorAll('.cwahl[data-w]').forEach(function(b){b.onclick=function(){schreib('chip',+b.dataset.w);marke();Ton.spiel('cwahl');if(opt.gewaehlt)opt.gewaehlt(+b.dataset.w)}})}
    marke();
  }else{o.dataset.l='';o.innerHTML=oben.map(knopf).join('');binde(o,oben)}
  function marke(){var c=C.einsatz(),ca=o.querySelector('.cauto');if(ca){ca.classList.toggle('an',!!auto);ca.setAttribute('aria-pressed',!!auto);ca.disabled=!auto&&(oben==='zu'||pleite)}
    var m=o.querySelector('.cmehr'),e=WERTE.indexOf(c)<0;m.innerHTML=chipMehr(e?kurz(c):'Mehr');m.setAttribute('aria-label',e?'Eigener Einsatz '+z(c)+', ändern':'Eigener Einsatz');m.classList.toggle('an',e&&!pleite);m.setAttribute('aria-pressed',e);m.disabled=oben==='zu'||pleite;
    o.querySelectorAll('.cwahl[data-w]').forEach(function(b){var w=+b.dataset.w;b.classList.toggle('an',w===c&&!pleite);b.setAttribute('aria-pressed',w===c);b.disabled=oben==='zu'||pleite||w>g})}
  u.className='cunten n'+unten.length;u.innerHTML=unten.map(knopf).join('');binde(u,unten);
};

/* ---------- Eigener Einsatz ---------- Zahlenfeld statt Tastatur, die würde auf dem Handy das Blatt verdecken */
function eigen(f){
  if(document.getElementById('ceigen'))return;
  var g=geld(),max=Math.min(MAX,Math.floor(g/10)*10),c=C.einsatz(),n=WERTE.indexOf(c)<0?c:0,frisch=true,d=document.createElement('div');d.id='ceigen';
  d.innerHTML='<div class="cblatt"><h2>Dein Einsatz</h2><output></output><small></small><div class="cschnell"><button data-m=".5">Hälfte</button><button data-m="1">'+(max<MAX?'Alles':'Höchster')+'</button></div><div class="ctasten">'+['1','2','3','4','5','6','7','8','9','000','0','weg'].map(function(t){return'<button data-t="'+t+'"'+(t==='weg'?' aria-label="Letzte Ziffer löschen"':'')+'>'+(t==='weg'?'<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M9 1.500H24a2.500 2.500 0 0 1 2.500 2.500V16a2.500 2.500 0 0 1-2.500 2.500H9L1.500 10ZM13 6.500l7 7M20 6.500l-7 7" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>':t)+'</button>'}).join('')+'</div><button class="go">Übernehmen</button></div>';
  document.body.appendChild(d);var o=d.querySelector('output'),h=d.querySelector('small'),go=d.querySelector('.go');
  function zehner(){return Math.floor(n/10)*10}
  function male(zuviel){
    o.textContent=z(n);o.classList.toggle('leer',!n);go.disabled=zehner()<20;
    h.textContent=zuviel?(max<MAX?'Mehr hast du nicht':'Höchstens '+z(MAX)):n>=20&&n%10?'Wird auf '+z(zehner())+' abgerundet':'Du hast '+z(g)+' Chips';h.classList.toggle('zuviel',!!zuviel);
    if(zuviel&&o.animate&&!RM)o.animate([0,-7,6,-4,0].map(function(x){return{transform:'translateX('+x+'px)'}}),{duration:260});
  }
  function taste(t){var s=t==='weg'?String(n).slice(0,-1):(frisch?'':String(n||''))+t;frisch=false;n=+s||0;var viel=n>max;if(viel)n=max;male(viel);Ton.spiel('gib',{hoch:1.6,laut:.4})}
  function weg(){document.removeEventListener('keydown',tipp,true);Weich.weg(d)}
  function fertig(){if(go.disabled)return;weg();f(zehner())}
  function tipp(e){if(/^\d$/.test(e.key))taste(e.key);else if(e.key==='Backspace')taste('weg');else if(e.key==='Enter')fertig();else if(e.key==='Escape')weg();else return;e.preventDefault();e.stopPropagation()}
  d.onclick=function(e){
    if(e.target===d)return weg();var b=e.target.closest('button');if(!b)return;
    if(b===go)fertig();else if(b.dataset.t)taste(b.dataset.t);else{n=Math.max(20,Math.floor(max*b.dataset.m/10)*10);frisch=true;male();Ton.spiel('cwahl')}
  };
  document.addEventListener('keydown',tipp,true);male();Weich.auf(d,'blatt',{zu:weg});
}

/* ---------- Regeln ---------- */
function regeln(){
  if(document.getElementById('cregeln'))return;
  var d=document.createElement('div');d.id='cregeln';
  d.innerHTML='<div class="cblatt"><h2>'+opt.name+'</h2><button class="clern">Mit Bildern erklärt</button><ul>'+opt.regeln.map(function(r){return'<li>'+r+'</li>'}).join('')+'</ul><h3>Gewinne</h3><table>'+opt.gewinne.map(function(g){return'<tr><td>'+g[0]+'</td><td>'+g[1]+'</td></tr>'}).join('')+'</table><p>'+opt.ehrlich+'</p><h3>Jackpot</h3><p>Alle Casinospiele füllen denselben Topf: 1 % von jedem Einsatz wandert hinein, 2.000 legt das Haus vor. Er kann bei jeder Runde platzen. Mit 100 Chips passiert das im Schnitt einmal in 1.500 Runden, mit 1.000 Chips einmal in 150, öfter als einmal in 10 nie. Auf Dauer bringt der Topf gut 2 % vom Einsatz zusätzlich zurück.</p><p>Gespielt wird nur mit Spielchips, nie mit Geld.</p><button class="go">Alles klar</button></div>';
  document.body.appendChild(d);function weg(){Weich.weg(d)}
  d.onclick=function(e){if(e.target===d)weg()};d.querySelector('.go').onclick=weg;
  d.querySelector('.clern').onclick=function(){function f(){Lernen.merke(null,opt.name);Lernen.zeige()}if(window.Lernen){f();return}var s=document.createElement('script');s.src='lernen.js?v=11';s.onload=f;document.head.appendChild(s)};Weich.auf(d,'blatt',{zu:weg});
}

/* ---------- Gewinn ---------- */
/* el: von wo die Chips zur Kasse fliegen. netto: Gewinn über dem Einsatz, einsatz bestimmt, wie groß gefeiert wird.
   Gibt ein Versprechen zurück, das bei großen Gewinnen erst nach der Feier eingelöst wird. */
var serie=0,FLAMME='<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10.500 0C12 5 18.500 8 18.500 15A8.500 8.500 0 0 1 1.500 15C1.500 11 4 9 4.500 6 6 7 7 8.500 7 10 9.500 7.500 10.800 4 10.500 0Z" fill="#ffd566"/><path d="M10.200 11C11 14 14 14.500 14 18A4 4 0 0 1 6 18C6 15.500 9.500 14.500 10.200 11Z" fill="#fff6d5"/></svg>';
C.ruettel=function(m){if(!RM&&navigator.vibrate)try{navigator.vibrate(m)}catch(e){}};
C.beben=function(px){
  if(RM||!app.animate)return;var k=[],i;for(i=0;i<9;i++){var s=px*(1-i/9);k.push({transform:'translate('+(i%2?s:-s)+'px,'+(i%3?-s:s)*.6+'px)'})}k.push({transform:'none'});app.animate(k,{duration:520});
};
/* jede Runde meldet sich: Serie zählt Gewinne hintereinander */
C.runde=function(gewonnen){
  serie=gewonnen?serie+1:0;var e=app.querySelector('.cserie');
  if(!e){e=document.createElement('div');e.className='cserie';C.feld.parentNode.insertBefore(e,C.feld)}
  if(serie>1)e.innerHTML=FLAMME+serie+'er-Serie';e.classList.toggle('an',serie>1);
};
/* kleiner Treffer ohne Vollbild: Funken, Klang, Chips fliegen. Für Spiele, die währenddessen weiterlaufen */
C.treffer=function(el,netto,einsatz){
  C.zeige();if(!(netto>0))return;C.runde(true);
  var F=funken(),a=el.getBoundingClientRect(),r=app.getBoundingClientRect(),x=a.left+a.width/2-r.left,y=a.top+a.height/2-r.top,viel=netto>=einsatz*4;
  F.ring(x,y,30,viel?260:170,Thema.akzent,{al:.7,lw:viel?6:4});F.sparks(x,y,viel?44:22,Thema.hell||'#ffe9a8',viel?640:440);
  C.ruettel(viel?[50,40,60]:35);Ton.spiel('cgewinn');fliege(el,app.querySelector('.cgeld .chip'),viel?9:6);
};
C.gewinn=function(el,netto,einsatz){
  C.zeige();if(!(netto>0))return Promise.resolve();C.runde(true);
  var F=funken(),a=el.getBoundingClientRect(),r=app.getBoundingClientRect(),x=a.left+a.width/2-r.left,y=a.top+a.height/2-r.top,q=netto/einsatz;
  var stufe=q>=30?3:q>=12?2:q>=4?1:0;
  F.ring(x,y,30,stufe?340:170,Thema.akzent,{al:.7,lw:stufe?7:4});F.sparks(x,y,stufe?60:22,Thema.hell||'#ffe9a8',stufe?800:440);
  C.ruettel(stufe?[60,50,60,50,140]:35);
  if(!stufe){Ton.spiel('cgewinn');fliege(el,app.querySelector('.cgeld .chip'),6);return Promise.resolve()}
  C.beben(stufe*5);fliege(el,app.querySelector('.cgeld .chip'),8+stufe*4);
  return feier(stufe,netto);
};
/* ---------- Jackpot ---------- */
function topfBau(){
  var e=document.createElement('button');e.className='cjack';e.setAttribute('aria-label','Jackpot');e.innerHTML='<span>Jackpot</span><b></b>';
  app.insertBefore(e,app.querySelector('.cfeld'));e.onclick=regeln;topfZeige(true);window.addEventListener('kasse',function(){if(!Kasse.geplatzt())topfZeige()});
}
/* Zählwerk: jede Ziffer ist eine Rolle */
function topfZeige(sofort){
  var b=app.querySelector('.cjack b');if(!b)return;var t=z(Kasse.topf());if(b.dataset.t===t)return;b.dataset.t=t;
  if(b.children.length!==t.length)b.innerHTML=t.split('').map(function(c){return c==='.'?'<s>.</s>':'<i><u>'+[0,1,2,3,4,5,6,7,8,9].join('<br>')+'</u></i>'}).join('');
  t.split('').forEach(function(c,i){if(c!=='.'){var u=b.children[i].firstChild;u.style.transition=sofort?'none':'';u.style.transform='translateY('+-c*10+'%)'}});
}
async function topfFeier(){
  var n=Kasse.geplatzt(true),e=app.querySelector('.cjack');if(!n)return;
  app.classList.add('platzt');Ton.spiel('cspannung');C.ruettel([40,60,40,60,40,60,200]);C.text('Der Jackpot platzt!','heiss');
  var r=e.getBoundingClientRect(),a=app.getBoundingClientRect(),F=funken(),i;
  for(i=0;i<3;i++){F.sparks(r.left+r.width/2-a.left,r.top+r.height/2-a.top,26,i%2?'#ff7a4a':'#ffe07a',620);await C.warte(430)}
  C.beben(14);await feier(3,n,'JACKPOT','jp');app.classList.remove('platzt');topfZeige();C.zeige();C.text('Jackpot +'+z(n),'gut');
}
var TITEL=['','Großer Gewinn','Mega-Gewinn','Riesengewinn'];
function feier(stufe,netto,titel,art){return new Promise(function(ok){
  var d=document.createElement('div');d.className='cfeier s'+stufe+(art?' '+art:'');d.setAttribute('role','status');
  var regen='',i,N=RM?0:14+stufe*14;
  for(i=0;i<N;i++)regen+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;animation-delay:'+(Math.random()*1.6).toFixed(2)+'s;animation-duration:'+(1.3+Math.random()*1.3).toFixed(2)+'s;width:'+(22+Math.random()*30).toFixed(0)+'px">'+chip(WERTE[i%WERTE.length])+'</i>';
  d.innerHTML='<div class="cstrahlen"></div><div class="cregen">'+regen+'</div><div class="cjubel"><h2>'+(titel||TITEL[stufe])+'</h2><b>+0</b><small>Tippen zum Weiterspielen</small></div>';
  document.body.appendChild(d);Ton.spiel(stufe>1?'cjackpot':'cgross');
  var b=d.querySelector('b'),D=RM?0:900+stufe*600,t0=performance.now(),fertig=false,letzter=0;
  (function f(t){var u=D?Math.min(1,Math.max(0,(t-t0)/D)):1;b.textContent='+'+z(netto*(1-Math.pow(1-u,2.4)));
    if(u<1&&!fertig){if(t-letzter>95){letzter=t;Ton.spiel('czaehl',{hoch:.8+u*.9,laut:.7})}requestAnimationFrame(f)}else{b.textContent='+'+z(netto);d.classList.add('voll')}})(t0);
  function weg(){if(fertig)return;fertig=true;b.textContent='+'+z(netto);d.classList.add('weg');setTimeout(function(){d.remove()},300);ok()}
  var auf=performance.now();d.onclick=function(){if(performance.now()-auf>500)weg()};setTimeout(weg,D+1500+stufe*500);
})}
function fliege(von,nach,n){
  if(RM||!von.animate)return;var a=von.getBoundingClientRect(),b=nach.getBoundingClientRect(),i;
  for(i=0;i<n;i++)(function(i){
    var e=document.createElement('div');e.className='cflug';e.innerHTML=chip(WERTE[i%3]);document.body.appendChild(e);
    var x=a.left+a.width/2,y=a.top+a.height/2,X=b.left+b.width/2,Y=b.top+b.height/2,w=(Math.random()-.5)*110,h=(Math.random()-.5)*50;
    var an=e.animate([{transform:'translate('+x+'px,'+y+'px) scale(.5)',opacity:0},{transform:'translate('+(x+w)+'px,'+(y+h)+'px) scale(1)',opacity:1,offset:.3,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:'translate('+X+'px,'+Y+'px) scale(.55)',opacity:1}],{duration:720,delay:i*55,easing:'cubic-bezier(.27,.5,.1,1)',fill:'both'});
    an.onfinish=function(){e.remove();if(i===0&&nach.animate)nach.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:400,easing:'ease-out'})};
  })(i);
}
C.fliege=fliege;C.funken=funken;C.brumm=C.ruettel;
/* Große Feier für alles ab dem Vierfachen. n: Auszahlung, sichtbar: angezeigter Betrag, sonst der Gewinn über dem Einsatz */
C.jackpot=topfFeier;
C.gross=function(n,einsatz,sichtbar){var q=n/einsatz;return feier(q>=30?3:q>=12?2:1,sichtbar||n-einsatz)};
/* kleine Auswahl im Feld, z. B. wie wild es zugeht. l: [[wert,text,zusatz]] */
C.wahl=function(el,l,jetzt,f){
  el.classList.add('cwahlr');el.innerHTML='<u></u>'+l.map(function(x,i){return'<button data-i="'+i+'">'+x[1]+(x[2]?'<small>'+x[2]+'</small>':'')+'</button>'}).join('');el.style.setProperty('--n',l.length);
  function an(v){l.forEach(function(x,i){var b=el.children[i+1];b.setAttribute('aria-pressed',x[0]===v);if(x[0]===v)el.style.setProperty('--i',i)})}an(jetzt);
  el.onclick=function(e){var b=e.target.closest('button');if(!b||el.classList.contains('zu'))return;var v=l[+b.dataset.i][0];an(v);Ton.spiel('gib',{hoch:1.5,laut:.6});f(v)};
  return an;
};
/* Verlust beendet die Serie */
C.pech=function(){C.runde(false);Ton.spiel('cpech',{nach:.15})};

/* ---------- Karten ---------- */
C.gesicht=function(c){return CARD_FACES[CR.farbe(c)+'_'+CR.rang(c)]};
C.name=function(c){var r=CR.rang(c);return['Pik','Herz','Karo','Kreuz'][CR.farbe(c)]+' '+({1:'Ass',11:'Bube',12:'Dame',13:'König'}[r]||r)};
C.breite=function(w){w=Math.round(w);var r=document.documentElement.style;r.setProperty('--cw',w+'px');r.setProperty('--ch',Math.round(w*1.4205)+'px')};
/* Kartenschlitten: hier kommen die Karten her */
C.SCHUH='<svg class="schuh" viewBox="0 0 120 92" aria-hidden="true"><defs><linearGradient id="shA" x2="0" y2="1"><stop offset="0" stop-color="#4a4650"/><stop offset=".12" stop-color="#2a2730"/><stop offset="1" stop-color="#121016"/></linearGradient><linearGradient id="shB" x2="1" y2=".3"><stop offset="0" stop-color="#6b6675"/><stop offset="1" stop-color="#211e27"/></linearGradient></defs><ellipse cx="62" cy="86" rx="54" ry="6" fill="#000" opacity=".35"/><path d="M34 10L104 4Q112 4 113 12L117 76Q117 84 109 84L30 86Z" fill="url(#shA)"/><path d="M42 17l60-5 1 8-60 5Z" fill="#f7f0e0"/><path d="M42 19.500l60-5M42.300 22l60-5" stroke="#b9ab8d" stroke-width=".8"/><path d="M43 25l60-5 3.500 50-62 4Z" fill="#000" opacity=".35"/><path d="M36 9L12 74Q9 86 20 86L38 86 44 12Z" fill="url(#shB)"/><path d="M33 26L19 66q-2 8 5 8l8-.5 5-46Z" fill="#f7f0e0"/><path d="M32 32L22 64q-1 5 3 5l5-.4 4.500-36Z" fill="var(--rueck-farbe,#12686b)"/><path d="M36 9L104 4" stroke="#fff" stroke-opacity=".4" stroke-width="1.200"/><path d="M48 34l52-4M50 74l57-3" stroke="#e9bf5e" stroke-width="1.300" opacity=".8"/></svg>';
return C;
})();
