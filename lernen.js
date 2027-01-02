/* So geht's: jedes Spiel in wenigen Seiten mit Bild erklärt. Die Texte stehen in lernen-texte.js und laden erst, wenn sie gebraucht werden.
   Lernen.zeige() öffnet das Blatt, Lernen.erst() öffnet es beim allerersten Besuch von selbst. */
var Lernen=(function(){
var DATEI='lernen-texte.js?v=6',SEITE=(typeof location!=='undefined'?location.pathname.split('/').pop():'')||'index.html',BUCH={},laedt=null,offen=null;
if(!/\.html$/.test(SEITE))SEITE+='.html';
function hol(){return laedt||(laedt=new Promise(function(ok,nein){var s=document.createElement('script');s.src=DATEI;s.onload=ok;s.onerror=function(){laedt=null;nein()};document.head.appendChild(s)}))}
/* ---------- Zeichnen ---------- Fläche 320 x 180 */
var T='#17181d',R='#d11a2a',G='#f3c545',Z={
  p:'<path d="M50 3C50 3 7 38 7 62C7 76 18 85 30 85C38 85 44 81 47 75C46 87 42 93 33 97L67 97C58 93 54 87 53 75C56 81 62 85 70 85C82 85 93 76 93 62C93 38 50 3 50 3Z"/>',
  h:'<path d="M50 94C20 68 4 50 4 31C4 16 16 6 29 6C39 6 47 12 50 21C53 12 61 6 71 6C84 6 96 16 96 31C96 50 80 68 50 94Z"/>',
  d:'<path d="M50 2C60 20 72 36 86 50C72 64 60 80 50 98C40 80 28 64 14 50C28 36 40 20 50 2Z"/>',
  c:'<path d="M50 4A21 21 0 0 1 66 39A21 21 0 1 1 54 72C56 86 60 92 68 97H32C40 92 44 86 46 72A21 21 0 1 1 34 39A21 21 0 0 1 50 4Z"/>',
  s:'<path d="M50 4L62.9 35.200L96.600 37.900L70.900 59.800L78.800 92.700L50 75L21.200 92.700L29.100 59.800L3.400 37.900L37.100 35.200Z"/>'};
function e(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var M={
  T:T,R:R,G:G,ROT:'#d8324a',BLAU:'#3a7bdc',GRUEN:'#2c9c5e',GELB:'#f0b41e',LILA:'#8a4bd0',TUERKIS:'#159a9c',ORANGE:'#ee7c26',ELF:'#fff4dd',HOLZ:'#8a5a33',
  g:function(x,y,r,s,k){return'<g transform="translate('+x+' '+y+')'+(r?' rotate('+r+')':'')+(k?' scale('+k+')':'')+'">'+s+'</g>'},
  re:function(x,y,b,h,r,f,a){return'<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+(a||'')+'/>'},
  ci:function(x,y,r,f,a){return'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(a||'')+'/>'},
  li:function(d,f,b,a){return'<path d="'+d+'" fill="none" stroke="'+f+'" stroke-width="'+b+'" stroke-linecap="round" stroke-linejoin="round" '+(a||'')+'/>'},
  pfad:function(d,f,a){return'<path d="'+d+'" fill="'+f+'" '+(a||'')+'/>'},
  tx:function(x,y,t,g,f,a){return'<text x="'+x+'" y="'+y+'" font-size="'+(g||13)+'" fill="'+(f||'#fff')+'" text-anchor="middle" font-weight="750" '+(a||'')+'>'+e(t)+'</text>'},
  z:function(n,x,y,g,f){return'<g fill="'+(f||(n==='h'||n==='d'?R:T))+'" transform="translate('+(x-g/2)+' '+(y-g/2)+') scale('+g/100+')">'+Z[n]+'</g>'},
  /* Karte um ihre Mitte. w Wert, f Farbe (p h d c oder s für Joker), o: r Drehung, k Größe, hell, blass */
  karte:function(x,y,w,f,o){o=o||{};var c=o.farbe||(f==='h'||f==='d'?R:T),s=M.re(-23,-31,46,66,7,'#0005')+M.re(-23,-33,46,66,7,o.grund||'#fffaf0',o.hell?'stroke="'+G+'" stroke-width="3.500"':'')+
    (f==='s'&&!o.farbe?M.z('s',0,-4,26,'#8a4bd0')+M.tx(0,24,'Joker',10,'#8a4bd0'):'<text x="0" y="-7" font-size="'+(String(w).length>2?15:23)+'" text-anchor="middle" font-weight="800" letter-spacing="-1" fill="'+(o.schrift||c)+'">'+e(w)+'</text>'+(Z[f]?M.z(f,0,13,20,o.schrift||c):''));
    return M.g(x,y,o.r||0,'<g'+(o.blass?' opacity=".38"':'')+'>'+s+'</g>',o.k||1)},
  rueck:function(x,y,o){o=o||{};return M.g(x,y,o.r||0,M.re(-23,-31,46,66,7,'#0005')+M.re(-23,-33,46,66,7,'#fffaf0')+M.re(-19.5,-29.5,39,59,4.5,'#12686b')+M.li('M0 -20L12 0L0 20L-12 0Z','#ffffff70',2),o.k||1)},
  /* Fächer: liste wie 'Ap Kh 10d' */
  blatt:function(x,y,l,o){o=o||{};var a=l.split(' '),n=a.length,ab=o.ab||34;return a.map(function(k,i){var h=/\+$/.test(k),b=/-$/.test(k);k=k.replace(/[+-]$/,'');var p=i-(n-1)/2,q={r:o.glatt?0:p*(o.dreh||5),k:o.k,hell:h,blass:b},yy=y+(o.glatt?0:Math.abs(p)*Math.abs(p)*1.6)-(h&&!o.glatt?8:0);return k==='?'?M.rueck(x+p*ab,yy,q):M.karte(x+p*ab,yy,k==='*'?'':k.slice(0,-1),k==='*'?'s':k.slice(-1),q)}).join('')},
  wuerfel:function(x,y,n,o){o=o||{};var P={1:[[0,0]],2:[[-9,-9],[9,9]],3:[[-9,-9],[0,0],[9,9]],4:[[-9,-9],[9,-9],[-9,9],[9,9]],5:[[-9,-9],[9,-9],[0,0],[-9,9],[9,9]],6:[[-9,-10],[9,-10],[-9,0],[9,0],[-9,10],[9,10]]}[n];
    return M.g(x,y,o.r||0,M.re(-18,-16,36,37,8,'#0005')+M.re(-18,-18,36,36,8,o.f||'#fffaf0',o.hell?'stroke="'+G+'" stroke-width="3.500"':'')+P.map(function(p){return M.ci(p[0],p[1],n===1?5:3.6,n===1&&!o.f?R:o.auge||T)}).join(''),o.k||1)},
  chip:function(x,y,f,t,k){return M.g(x,y,0,M.ci(0,3,18,'#0005')+M.ci(0,0,18,f||M.ROT)+[0,60,120,180,240,300].map(function(a){return'<path d="M-4 -17.600A18 18 0 0 1 4 -17.600L3 -12.500H-3Z" fill="#fff4dd" transform="rotate('+a+')"/>'}).join('')+M.ci(0,0,11.5,'#fff4dd')+M.ci(0,0,10.2,f||M.ROT)+(t?'<text y="4" font-size="'+(String(t).length>2?9:11)+'" font-weight="800" text-anchor="middle" fill="#fff">'+t+'</text>':''),k||1)},
  stein:function(x,y,r,f,o){o=o||{};return M.ci(x,y+r*.16,r,'#0006')+M.ci(x,y,r,f,o.hell?'stroke="'+G+'" stroke-width="3"':'')+M.ci(x,y,r*.66,'none','stroke="#ffffff55" stroke-width="1.500"')+(o.geist?M.ci(x,y,r+1,'#4a1420','opacity=".55"'):'')+(o.krone?M.z('s',x,y,r*1.05,G):'')},
  /* Raster: zeilen aus Zeichen, farben je Zeichen. Gibt Felder der Größe g ab x,y */
  raster:function(x,y,g,zeilen,farben,o){o=o||{};return M.re(x-5,y-5,zeilen[0].length*g+10,zeilen.length*g+10,8,o.rahmen||M.HOLZ)+zeilen.map(function(r,j){return r.split('').map(function(c,i){var f=farben[c]||((i+j)%2&&o.b?o.b:o.a||'#fbf3e1');return M.re(x+i*g+.5,y+j*g+.5,g-1,g-1,o.r||2,f)}).join('')}).join('')},
  /* Text in der Mitte eines Rasterfeldes */
  feld:function(x,y,g,i,j,t,f,k){return M.tx(x+i*g+g/2,y+j*g+g*.72,t,k||g*.6,f||T)},
  blase:function(x,y,t,o){o=o||{};var b=o.b||Math.max(40,String(t).length*7.6+20),f=o.f||'#fffaf0';return M.g(x,y,0,M.re(-b/2,-15,b,30,13,f)+M.pfad(o.rechts?'M10 13L20 26L22 12Z':'M-10 13L-20 26L-22 12Z',f)+M.tx(0,5,t,14,o.c||'#2a0a12'))},
  pfeil:function(a,b,c,d,f){var w=Math.atan2(d-b,c-a),q=function(x){return(c-Math.cos(w+x)*11).toFixed(1)+' '+(d-Math.sin(w+x)*11).toFixed(1)};return M.li('M'+a+' '+b+'L'+(c-Math.cos(w)*6)+' '+(d-Math.sin(w)*6),f||G,4)+M.pfad('M'+c+' '+d+'L'+q(.5)+'L'+q(-.5)+'Z',f||G,'stroke="'+(f||G)+'" stroke-width="2.500" stroke-linejoin="round"')},
  bogen:function(a,b,c,d,h,f){var mx=(a+c)/2,my=Math.min(b,d)-h,w=Math.atan2(d-my,c-mx),q=function(x){return(c-Math.cos(w+x)*11).toFixed(1)+' '+(d-Math.sin(w+x)*11).toFixed(1)};return M.li('M'+a+' '+b+'Q'+mx+' '+my+' '+(c-Math.cos(w)*6)+' '+(d-Math.sin(w)*6),f||G,4)+M.pfad('M'+c+' '+d+'L'+q(.5)+'L'+q(-.5)+'Z',f||G,'stroke="'+(f||G)+'" stroke-width="2.500" stroke-linejoin="round"')},
  kopf:function(x,y,f,n,o){o=o||{};return M.g(x,y,0,M.pfad('M-19 30C-19 12 -11 7 0 7S19 12 19 30Z',f)+M.ci(0,-6,11.5,f)+(o.krone?M.pfad('M-10 -18L-11 -29L-4 -23L0 -32L4 -23L11 -29L10 -18Z',G):'')+(n?M.tx(0,44,n,12,'#fffd'):''),o.k||1)},
  ja:function(x,y){return M.ci(x,y,11,'#2c9c5e')+M.li('M'+(x-5)+' '+y+'l4 4.500l7 -8','#fff',3)},
  nein:function(x,y){return M.ci(x,y,11,'#c4293f')+M.li('M'+(x-4)+' '+(y-4)+'l8 8M'+(x+4)+' '+(y-4)+'l-8 8','#fff',3)},
  schild:function(x,y,t,f,c){var b=String(t).length*8+22;return M.re(x-b/2,y-14,b,28,14,f||'#0006')+M.tx(x,y+5,t,14,c||'#fff')}
};
function buch(f){var b=f(M);Object.keys(b).forEach(function(k){Object.defineProperty(BUCH,k,{configurable:true,enumerable:true,get:function(){var w=b[k];Object.defineProperty(BUCH,k,{value:w,enumerable:true,configurable:true});return w}})})}
/* ---------- Blatt ---------- */
function stil(){if(document.getElementById('lstil'))return;document.head.insertAdjacentHTML('beforeend','<style id="lstil">'+
'#lernen{position:fixed;inset:0;z-index:90;display:flex;align-items:flex-end;justify-content:center;background:#000c;color:#fff;padding:calc(env(safe-area-inset-top) + 12px) 10px calc(env(safe-area-inset-bottom) + 10px);font-family:-apple-system,system-ui,sans-serif;touch-action:none}'+
'#lernen .lbl{width:min(460px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:var(--blatt,#24070f);border-radius:28px;padding:14px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;box-sizing:border-box}'+
'#lernen .lkopf{display:flex;align-items:center;gap:8px;margin:0 4px 10px}#lernen .lkopf b{flex:1;font-size:15px;opacity:.75;font-weight:650}#lernen button{border:0;color:#fff;font:700 16px -apple-system,system-ui,sans-serif;border-radius:16px;background:#ffffff17;padding:14px;margin:0;width:auto}#lernen .lzu{padding:8px 13px;font-size:14px;border-radius:12px}'+
'#lernen .lb{border-radius:20px;overflow:hidden;background:radial-gradient(110% 90% at 50% 20%,var(--tisch-hell,#722635),var(--tisch,#581a28) 60%,var(--tisch-tief,#3e101b));box-shadow:inset 0 0 0 1px #ffffff1a}#lernen .lb svg{display:block;width:100%;height:auto;font-family:-apple-system,system-ui,sans-serif}'+
'#lernen .ls{min-height:118px;padding:14px 6px 4px}#lernen h3{margin:0 0 5px;font-size:22px;letter-spacing:-.025em;line-height:1.15}#lernen p{margin:0;font-size:16px;line-height:1.42;opacity:.9;text-align:left}#lernen p b{color:var(--akzent,#f3c545)}'+
'#lernen ul{margin:0;padding:0;list-style:none}#lernen li{position:relative;padding:8px 4px 8px 20px;font-size:15px;line-height:1.4;border-bottom:1px solid #ffffff14}#lernen li:last-child{border:0}#lernen li::before{content:"";position:absolute;left:4px;top:15px;width:7px;height:7px;border-radius:50%;background:var(--akzent,#f3c545)}'+
'#lernen .lpu{display:flex;gap:7px;justify-content:center;padding:10px 0 12px}#lernen .lpu i{width:7px;height:7px;border-radius:9px;background:#fff4;transition:width .3s,background .3s}#lernen .lpu i.an{width:22px;background:var(--akzent,#f3c545)}'+
'#lernen .lkn{display:flex;gap:8px}#lernen .lkn button{flex:1}#lernen .lkn .lgo{flex:1.8;color:var(--akzent-text,#2a1a00);background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));font-weight:800;font-size:17px}'+
'@media(max-height:700px){#lernen .ls{min-height:100px;padding-top:10px}#lernen p{font-size:15px}#lernen h3{font-size:20px}#lernen .lpu{padding:6px 0 9px}}'+
'@media(orientation:landscape) and (max-height:520px){#lernen .lbl{width:min(760px,100%)}#lernen .lb{width:44%;float:left;margin-right:14px}}</style>')}
var regeln=null;
/* Liste aller Regeln, die ein Spiel selbst mitbringt (für die letzte Seite) */
function merke(l,name){regeln=l&&l.length?l:regeln;if(name)titel=name}
var titel='';
/* Zurück-Taste und Wischen vom Rand schließen nur das Blatt: beim Öffnen kommt ein Eintrag in den Verlauf, beim Schließen wieder heraus */
var zuBlatt=null,drin=false,wartet=false,wache=null;
function merkeVerlauf(){if(wartet)return;try{history.pushState({lernen:1},'');drin=true}catch(x){}}
function verlaufRein(zu){zuBlatt=zu;merkeVerlauf();
  /* Android: fängt die Zurück-Geste auch ab, bevor jemand die Seite berührt hat */
  if(window.CloseWatcher)try{wache=new CloseWatcher();wache.onclose=function(){wache=null;if(zuBlatt)zuBlatt()}}catch(x){wache=null}}
function verlaufRaus(){zuBlatt=null;if(wache){var w=wache;wache=null;w.onclose=null;w.destroy()}if(drin){drin=false;wartet=true;history.back()}}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('popstate',function(){if(wartet){wartet=false;if(zuBlatt)merkeVerlauf();return}if(drin){drin=false;if(zuBlatt)zuBlatt()}});
}
function da(){return hol().then(function(){return SEITE in BUCH},function(){return false})}
function zeige(){return hol().then(auf,function(){auf()})}
function auf(){
  if(offen)return;var s=(BUCH[SEITE]||[]).slice(),n,i=0;
  if(regeln)s.push({t:'Alle Regeln',l:regeln});if(!s.length)return;n=s.length;stil();gesehen();
  var b=document.createElement('div');b.id='lernen';b.innerHTML='<div class="lbl" role="dialog" aria-modal="true" aria-label="So geht’s"><div class="lkopf"><b></b><button class="lzu">Schließen</button></div><div class="lin"></div><div class="lpu">'+s.map(function(){return'<i></i>'}).join('')+'</div><div class="lkn"><button class="lzur">Zurück</button><button class="lgo"></button></div></div>';
  b.querySelector('.lkopf b').textContent='So geht’s: '+(titel||document.title.split(' – ')[0]);document.body.appendChild(b);offen=b;
  function zu(){if(!offen)return;offen=null;verlaufRaus();removeEventListener('keydown',taste,true);if(window.Weich)Weich.weg(b);else b.remove();try{window.dispatchEvent(new Event('gelernt'))}catch(x){}}
  function geh(d){var j=i+d;if(j>=n){zu();return}if(j<0)return;i=j;male(d)}
  function male(d){var x=s[i],l=b.querySelector('.lin');
    l.innerHTML=(x.b?'<div class="lb"><svg viewBox="0 0 320 180" aria-hidden="true">'+x.b+'</svg></div>':'')+'<div class="ls"><h3>'+x.t+'</h3>'+(x.l?'<ul>'+x.l.map(function(r){return'<li>'+r+'</li>'}).join('')+'</ul>':'<p>'+x.x+'</p>')+'</div>';
    b.querySelectorAll('.lpu i').forEach(function(p,k){p.classList.toggle('an',k===i)});b.querySelector('.lzur').style.display=i?'':'none';b.querySelector('.lgo').textContent=i===n-1?'Los geht’s':'Weiter';b.querySelector('.lbl').scrollTop=0;
    if(d&&l.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)l.animate([{transform:'translateX('+d*36+'px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.27,.5,.1,1)'})}
  function taste(ev){if(ev.key==='ArrowRight'||ev.key==='Enter')geh(1);else if(ev.key==='ArrowLeft')geh(-1);else if(ev.key==='Escape')zu();else return;ev.preventDefault();ev.stopPropagation()}
  addEventListener('keydown',taste,true);
  b.onclick=function(ev){if(ev.target===b){zu();return}var k=ev.target.closest('button');if(!k)return;/* classList statt className: beim Drücken hängt Weich noch 'druck' an den Knopf */if(k.classList.contains('lzu'))zu();else geh(k.classList.contains('lgo')?1:-1)};
  /* wischen zum Blättern */
  var p=null;b.addEventListener('pointerdown',function(ev){p=[ev.clientX,ev.clientY]});b.addEventListener('pointerup',function(ev){if(!p)return;var x=ev.clientX-p[0],y=ev.clientY-p[1];p=null;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.6){if(x<0&&i===n-1)return;geh(x<0?1:-1)}});
  male(0);if(window.Weich)Weich.auf(b,'blende',{zu:zu});verlaufRein(zu);
}
var WAR='gelernt_'+SEITE.replace('.html','');
function gesehen(){try{localStorage.setItem(WAR,'1')}catch(x){}}
function war(){try{return!!localStorage.getItem(WAR)}catch(x){return true}}
function erst(){if(!war())da().then(function(j){if(j){if(window.Weich&&Weich.bereit)Weich.bereit(function(){setTimeout(auf,120)});else setTimeout(auf,250)}})}
return{zeige:zeige,erst:erst,war:war,merke:merke,da:da,buch:buch,M:M,BUCH:BUCH,auf:function(){return!!offen},verlauf:function(){return drin||wartet}};
})();
if(typeof module!=='undefined')module.exports=Lernen;
