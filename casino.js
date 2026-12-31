/* Casino: was alle sechs Spiele teilen. Spielchips, Kopfzeile, Chip-Leiste, Knöpfe, Regelblatt, Karten und Gewinne.
   Die Chips liegen nur auf diesem Gerät, haben nichts mit den Punkten im Konto zu tun und kosten nie Geld.
   Ein Spiel ruft Casino.los({...}) auf und zeichnet dann in Casino.feld. */
var Casino=(function(){
var START=2000,WERTE=[20,100,200,500,1000],RM=REDUCE,app,opt,gezeigt=0,lauf=0,C={RM:RM,WERTE:WERTE,START:START};
function lies(k,s){try{var v=JSON.parse(localStorage.getItem('casino_'+k));return v===null?s:v}catch(e){return s}}
function schreib(k,v){try{if(v===null)localStorage.removeItem('casino_'+k);else localStorage.setItem('casino_'+k,JSON.stringify(v))}catch(e){}}
C.lies=lies;C.schreib=schreib;
function z(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.')}C.zahl=z;
function mal(q){return'×'+(q<10?q.toFixed(2):q.toFixed(1)).replace('.',',')}C.mal=mal;
/* bei weniger Bewegung bleiben nur kurze Pausen, damit man das Ergebnis trotzdem Schritt für Schritt sieht */
C.warte=function(ms){return new Promise(function(ok){setTimeout(ok,RM?Math.min(ms,160):ms)})};

/* ---------- Chips ---------- */
/* Farben: Rand dunkel, Rand hell, Mitte hell, Mitte dunkel */
var FARBEN={20:['#17478f','#3f86e6','#2f6fce','#1d4f9e'],100:['#8d1527','#ea4a5c','#cf2f43','#9c1c2e'],200:['#0e5a3a','#2fae76','#1f8f5d','#136a43'],500:['#43207e','#8f5fe0','#6f42bd','#4e2a92'],1000:['#0c0c10','#4a4a57','#2c2c36','#15151b']};
var DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
WERTE.forEach(function(w){var f=FARBEN[w];
  DEFS+='<radialGradient id="cr'+w+'" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="'+f[1]+'"/><stop offset="1" stop-color="'+f[0]+'"/></radialGradient><linearGradient id="cm'+w+'" x2=".5" y2="1"><stop offset="0" stop-color="'+f[2]+'"/><stop offset="1" stop-color="'+f[3]+'"/></linearGradient>';
  var i,k='';for(i=0;i<8;i++)k+='<path d="M27.600 1.300A31 31 0 0 1 36.400 1.300L34.900 11.200A21 21 0 0 0 29.100 11.200Z" transform="rotate('+i*45+' 32 32)"/>';
  DEFS+='<symbol id="chip'+w+'" viewBox="0 0 64 68"><ellipse cx="32" cy="36.500" rx="31" ry="31" fill="'+f[0]+'"/><path d="M1.300 38a31 31 0 0 0 61.400 0v-2H1.300Z" fill="#000" opacity=".28"/>'+
    '<g fill="#fff7e6" opacity=".55"><path d="M27.500 63.500h9v4h-9ZM8 53l6 6-2 2.500-6-6ZM56 53l-6 6 2 2.500 6-6Z"/></g>'+
    '<circle cx="32" cy="32" r="31" fill="url(#cr'+w+')"/><g fill="#fff7e6">'+k+'</g><circle cx="32" cy="32" r="30.400" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.200"/>'+
    '<circle cx="32" cy="32" r="21.500" fill="#0004"/><circle cx="32" cy="32" r="20.500" fill="url(#cm'+w+')"/><circle cx="32" cy="32" r="18" fill="none" stroke="#ffe3a0" stroke-width="1.100" stroke-dasharray="2.200 1.570" opacity=".85"/>'+
    '<path d="M13 27a20 20 0 0 1 38 0q-19-8-38 0Z" fill="#fff" opacity=".16"/><text x="32" y="'+(w>999?36.600:37.600)+'" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" letter-spacing="-.6" font-size="'+(w>999?13.500:w>99?15.500:18)+'" fill="#fff">'+w+'</text></symbol>';
});
DEFS+='</defs></svg>';
function chip(w,kl){return'<svg class="chip '+(kl||'')+'" viewBox="0 0 64 68" aria-hidden="true"><use href="#chip'+w+'"/></svg>'}
C.chip=chip;
/* Betrag als Stapel aus höchstens fünf Chips, große unten */
C.stapel=function(n,ohne){
  var a=[],r=n,i;for(i=WERTE.length-1;i>=0;i--)while(r>=WERTE[i]&&a.length<5){a.push(WERTE[i]);r-=WERTE[i]}
  if(!a.length)a.push(20);
  return'<span class="stapel" style="--n:'+a.length+'">'+a.map(function(w,i){return'<i style="--i:'+i+'">'+chip(w)+'</i>'}).join('')+(ohne?'':'<b>'+z(n)+'</b>')+'</span>';
};

/* ---------- Kasse ---------- */
function geld(){var g=lies('chips',START);return typeof g==='number'&&g>=0&&isFinite(g)?Math.floor(g):START}
C.geld=geld;
function anzeige(n,sofort){
  var e=app&&app.querySelector('.cgeld b');if(!e)return;var a=gezeigt,t0=performance.now(),id=++lauf;gezeigt=n;
  if(sofort||RM||a===n){e.textContent=z(n);return}
  (function f(t){if(id!==lauf)return;var u=Math.min(1,Math.max(0,(t-t0)/650));u=1-Math.pow(1-u,3);e.textContent=z(a+(n-a)*u);if(u<1)requestAnimationFrame(f)})(t0);
}
/* Einsatz weg. Der Gewinn wird sofort gutgeschrieben, aber erst gezeigt, wenn der Tisch so weit ist (zeige). */
C.ab=function(n){if(n>geld())return false;schreib('chips',geld()-n);anzeige(geld());return true};
C.dazu=function(n){if(n)schreib('chips',geld()+n)};
C.zeige=function(){anzeige(geld());titel();clearTimeout(tiT);tiT=setTimeout(titel,900)};
var tiT;
/* der Titel wird kleiner statt abgeschnitten, wenn viele Chips daneben stehen */
function titel(){var h=app&&app.querySelector('.ctitel');if(!h)return;h.style.fontSize='';var f=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>h.clientWidth&&f>11){f-=.5;h.style.fontSize=f+'px'}}
C.einsatz=function(){var c=lies('chip',100),g=geld();if(WERTE.indexOf(c)<0)c=100;while(c>g&&c>WERTE[0])c=WERTE[WERTE.indexOf(c)-1];return c};

/* ---------- Seite ---------- */
var SYM='<svg class="fz" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9.200a3.100 3.100 0 1 1 4.600 2.700c-1.100.6-1.600 1.300-1.600 2.400M12 17.600v.1" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
C.los=function(o){
  opt=o;app=document.getElementById('app');app.className='cas cas-'+o.id;
  app.innerHTML=CARD_DEFS+DEFS+'<div class="top"><a class="pill" href="index.html" aria-label="Alle Spiele">‹</a><h1 class="ctitel">'+o.name+'</h1><span class="luft"></span><div class="pill cgeld" role="status" aria-label="Deine Chips">'+chip(100)+'<b></b></div><button class="pill cfrage" aria-label="Regeln und Gewinne">'+SYM+'</button></div>'+
    '<div class="cfeld"></div><div class="cstat" role="status" aria-live="polite"></div><div class="cfuss"><div class="coben"></div><div class="cunten"></div></div><canvas id="fx"></canvas>';
  C.feld=app.querySelector('.cfeld');anzeige(geld(),true);titel();addEventListener('resize',titel);
  app.querySelector('.cfrage').onclick=regeln;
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
C.fuss=function(oben,unten){
  var o=app.querySelector('.coben'),u=app.querySelector('.cunten'),g=geld(),jetzt=C.einsatz();
  function binde(el,l){el.querySelectorAll('button').forEach(function(b){b.onclick=function(){var k=l[+b.dataset.i];if(k&&!k.aus)k.f()}})}
  var leiste=oben==='chips'||oben==='zu',pleite=oben==='chips'&&g<WERTE[0]&&!(opt.liegt&&opt.liegt());
  if(pleite){
    unten=[{t:z(START)+' neue Chips',kl:'go',f:function(){schreib('chips',START);C.zeige();Ton.spiel('frei');opt.neu()}}];C.text('Chips alle? Hol dir kostenlos neue.');
  }
  o.className='coben'+(leiste?' leiste'+(oben==='zu'||pleite?' zu':''):' n'+oben.length);
  if(leiste){
    if(o.dataset.l!=='1'){o.innerHTML=WERTE.map(function(w){return'<button class="cwahl" data-w="'+w+'" aria-label="Chip '+w+'">'+chip(w)+'</button>'}).join('');o.dataset.l='1';
      o.querySelectorAll('button').forEach(function(b){b.onclick=function(){schreib('chip',+b.dataset.w);marke();Ton.spiel('gib',{hoch:1.6,laut:.7});if(opt.gewaehlt)opt.gewaehlt(+b.dataset.w)}})}
    marke();
  }else{o.dataset.l='';o.innerHTML=oben.map(knopf).join('');binde(o,oben)}
  function marke(){var c=C.einsatz();o.querySelectorAll('button').forEach(function(b){var w=+b.dataset.w;b.classList.toggle('an',w===c&&!pleite);b.setAttribute('aria-pressed',w===c);b.disabled=oben==='zu'||pleite||w>g})}
  u.className='cunten n'+unten.length;u.innerHTML=unten.map(knopf).join('');binde(u,unten);
};

/* ---------- Regeln ---------- */
function regeln(){
  if(document.getElementById('cregeln'))return;
  var d=document.createElement('div');d.id='cregeln';
  d.innerHTML='<div class="cblatt"><h2>'+opt.name+'</h2><ul>'+opt.regeln.map(function(r){return'<li>'+r+'</li>'}).join('')+'</ul><h3>Gewinne</h3><table>'+opt.gewinne.map(function(g){return'<tr><td>'+g[0]+'</td><td>'+g[1]+'</td></tr>'}).join('')+'</table><p>'+opt.ehrlich+' Gespielt wird nur mit Spielchips, nie mit Geld.</p><button class="go">Alles klar</button></div>';
  document.body.appendChild(d);function weg(){Weich.weg(d)}
  d.onclick=function(e){if(e.target===d)weg()};d.querySelector('.go').onclick=weg;Weich.auf(d,'blatt',{zu:weg});
}

/* ---------- Gewinn ---------- */
/* el: von wo die Chips zur Kasse fliegen. netto: Gewinn über dem Einsatz, einsatz bestimmt, wie groß gefeiert wird */
var ALT=/cas-(bj|ro|au|vp|ba|ht)\b/;
C.gewinn=function(el,netto,einsatz){
  C.zeige();if(!(netto>0))return;
  if(ALT.test(app.className)&&netto>=einsatz*15)setTimeout(function(){C.gross(netto+einsatz,einsatz)},900);
  var F=funken(),a=el.getBoundingClientRect(),r=app.getBoundingClientRect(),x=a.left+a.width/2-r.left,y=a.top+a.height/2-r.top,gross=netto>=einsatz*8;
  Ton.spiel(gross?'sieg':'gut');
  F.ring(x,y,30,gross?320:170,Thema.akzent,{al:.7,lw:gross?7:4});F.sparks(x,y,gross?50:20,Thema.hell||'#ffe9a8',gross?760:440);
  if(gross)F.confetti(x,y,90,['#f3c545','#ff8a70','#7fe3a6','#7cc4ff','#fff6da'],760,true);
  fliege(el,app.querySelector('.cgeld .chip'),gross?9:5);
};
function fliege(von,nach,n){
  if(RM||!von.animate)return;var a=von.getBoundingClientRect(),b=nach.getBoundingClientRect(),i;
  for(i=0;i<n;i++)(function(i){
    var e=document.createElement('div');e.className='cflug';e.innerHTML=chip(WERTE[i%3]);document.body.appendChild(e);
    var x=a.left+a.width/2,y=a.top+a.height/2,X=b.left+b.width/2,Y=b.top+b.height/2,w=(Math.random()-.5)*110,h=(Math.random()-.5)*50;
    var an=e.animate([{transform:'translate('+x+'px,'+y+'px) scale(.5)',opacity:0},{transform:'translate('+(x+w)+'px,'+(y+h)+'px) scale(1)',opacity:1,offset:.3,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:'translate('+X+'px,'+Y+'px) scale(.55)',opacity:1}],{duration:720,delay:i*55,easing:'cubic-bezier(.2,.8,.4,1)',fill:'both'});
    an.onfinish=function(){e.remove();if(i===0&&nach.animate)nach.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:400,easing:'ease-out'})};
  })(i);
}
C.fliege=fliege;C.funken=funken;
/* Großer Gewinn: Betrag zählt über dem Tisch hoch. Tippen schließt sofort. stufe nach Vielfachem des Einsatzes */
C.gross=function(n,einsatz){
  var q=n/einsatz,titel=q>=50?'Jackpot!':q>=20?'Riesengewinn!':'Großer Gewinn!',ms=RM?0:q>=50?2600:q>=20?1900:1300;
  return new Promise(function(ok){
    var d=document.createElement('div');d.className='cgross';d.innerHTML='<u></u><div><span>'+titel+'</span><b>0</b><small>'+(q===Math.round(q)?'×'+z(q):mal(q))+'</small></div>';app.appendChild(d);
    var b=d.querySelector('b'),t0=performance.now(),fertig=false,F=funken(),w=app.clientWidth,h=app.clientHeight,tk=0,zu=null;
    function schluss(){if(fertig)return;fertig=true;clearTimeout(zu);d.classList.add('weg');setTimeout(function(){d.remove()},RM?0:260);ok()}
    function voll(){t0=-1e9}
    d.onclick=function(){if(performance.now()-t0<ms)voll();else schluss()};
    if(!RM){Ton.spiel('sieg');[0,ms*.45,ms*.9].forEach(function(z,i){setTimeout(function(){if(!fertig)F.confetti(w*(.25+.25*i),h*.45,q>=20?80:45,['#f3c545','#ff8a70','#7fe3a6','#7cc4ff','#fff6da'],820,true)},z)});if(navigator.vibrate)try{navigator.vibrate([30,40,30,40,80])}catch(e){}}
    (function f(){if(fertig)return;var u=ms?Math.min(1,(performance.now()-t0)/ms):1;b.textContent=z(n*(1-Math.pow(1-u,2.4)));
      if(u<1){if(++tk%5===0)Ton.spiel('muenze',{laut:.35,hoch:.8+u*.5});requestAnimationFrame(f)}else{if(b.animate&&!RM)b.animate([{transform:'scale(1.25)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.6,.4,1)'});zu=setTimeout(schluss,RM?900:1300)}})();
  });
};
/* kleine Auswahl im Feld, z. B. wie wild es zugeht. l: [[wert,text,zusatz]] */
C.wahl=function(el,l,jetzt,f){
  el.classList.add('cwahlr');el.innerHTML='<u></u>'+l.map(function(x,i){return'<button data-i="'+i+'">'+x[1]+(x[2]?'<small>'+x[2]+'</small>':'')+'</button>'}).join('');el.style.setProperty('--n',l.length);
  function an(v){l.forEach(function(x,i){var b=el.children[i+1];b.setAttribute('aria-pressed',x[0]===v);if(x[0]===v)el.style.setProperty('--i',i)})}an(jetzt);
  el.onclick=function(e){var b=e.target.closest('button');if(!b||el.classList.contains('zu'))return;var v=l[+b.dataset.i][0];an(v);Ton.spiel('gib',{hoch:1.5,laut:.6});f(v)};
  return an;
};
C.brumm=function(m){if(!RM&&navigator.vibrate)try{navigator.vibrate(m)}catch(e){}};

/* ---------- Karten ---------- */
C.gesicht=function(c){return CARD_FACES[CR.farbe(c)+'_'+CR.rang(c)]};
C.name=function(c){var r=CR.rang(c);return['Pik','Herz','Karo','Kreuz'][CR.farbe(c)]+' '+({1:'Ass',11:'Bube',12:'Dame',13:'König'}[r]||r)};
C.breite=function(w){w=Math.round(w);var r=document.documentElement.style;r.setProperty('--cw',w+'px');r.setProperty('--ch',Math.round(w*1.4205)+'px')};
/* Kartenschlitten: hier kommen die Karten her */
C.SCHUH='<svg class="schuh" viewBox="0 0 120 92" aria-hidden="true"><defs><linearGradient id="shA" x2="0" y2="1"><stop offset="0" stop-color="#4a4650"/><stop offset=".12" stop-color="#2a2730"/><stop offset="1" stop-color="#121016"/></linearGradient><linearGradient id="shB" x2="1" y2=".3"><stop offset="0" stop-color="#6b6675"/><stop offset="1" stop-color="#211e27"/></linearGradient></defs><ellipse cx="62" cy="86" rx="54" ry="6" fill="#000" opacity=".35"/><path d="M34 10L104 4Q112 4 113 12L117 76Q117 84 109 84L30 86Z" fill="url(#shA)"/><path d="M42 17l60-5 1 8-60 5Z" fill="#f7f0e0"/><path d="M42 19.500l60-5M42.300 22l60-5" stroke="#b9ab8d" stroke-width=".8"/><path d="M43 25l60-5 3.500 50-62 4Z" fill="#000" opacity=".35"/><path d="M36 9L12 74Q9 86 20 86L38 86 44 12Z" fill="url(#shB)"/><path d="M33 26L19 66q-2 8 5 8l8-.5 5-46Z" fill="#f7f0e0"/><path d="M32 32L22 64q-1 5 3 5l5-.4 4.500-36Z" fill="var(--rueck-farbe,#12686b)"/><path d="M36 9L104 4" stroke="#fff" stroke-opacity=".4" stroke-width="1.200"/><path d="M48 34l52-4M50 74l57-3" stroke="#e9bf5e" stroke-width="1.300" opacity=".8"/></svg>';
return C;
})();
