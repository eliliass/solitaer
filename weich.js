/* Weiche Bewegung: Fenster, Knöpfe und Seitenwechsel. Alles hängt an Federn und lässt sich mitten in der Bewegung umkehren. */
/* Ohne Internet läuft die Seite im Rahmen von nah.html: dann gehen alle Nachrichten direkt von Handy zu Handy (nah.js) */
try{if(window.parent!==window&&parent.Nah){window.NAH=parent.Nah;window.supabase=NAH.fuer(window)}}catch(e){}
/* Seiten, die thema.js nicht selbst einbinden, bekommen es hier noch vor dem ersten Bild */
if(!window.Thema&&document.readyState==='loading')document.write('<script src="thema.js?v=6"><\/script>');
var Weich=(function(){
/* Echte Uhr und echter Takt: das Casino ersetzt beide später durch seine eigene */
var takt=window.requestAnimationFrame.bind(window),uhr=performance.now.bind(performance);
var RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),R=document.documentElement;
function klemme(x,a,b){return x<a?a:x>b?b:x}
/* Feder exakt ausgerechnet: Start a, Ziel z, Tempo v (pro Sekunde), r = Reaktionszeit, d = Dämpfung (1 = kein Nachschwingen) */
function feder(a,z,v,r,d){
  var w=2*Math.PI/r,A=a-z,B;
  if(d>=1){B=v+w*A;return function(t){var e=Math.exp(-w*t);return[z+(A+B*t)*e,(B-w*(A+B*t))*e]}}
  var q=w*Math.sqrt(1-d*d);B=(v+d*w*A)/q;
  return function(t){var e=Math.exp(-d*w*t),c=Math.cos(q*t),s=Math.sin(q*t),x=A*c+B*s;return[z+x*e,e*(q*(B*c-A*s)-d*w*x)]};
}
/* Bilder einer Feder für Element.animate: fn macht aus dem Wert ein Bild, k ist die Reihe, T die Dauer in Sekunden */
function rahmen(f,z,fein,fn){
  var T=0,i,n,k=[];do{T+=1/60;i=f(T)}while(T<1.8&&(Math.abs(i[0]-z)>fein||Math.abs(i[1])>fein*12));
  n=Math.round(T*60);for(i=0;i<=n;i++)k.push(fn(i===n?z:f(i/60)[0],i/60));return{k:k,T:T};
}
/* ---------- Loslassen ----------
   Was der Finger loslässt, fliegt mit genau seinem Tempo weiter und federt an seinen Platz. Waagerecht und senkrecht sind zwei eigene Federn.
   a=[x,y] jetzt, v=[x,y] Tempo in Punkten pro Sekunde, o.z Ziel (sonst 0,0), o.bild(x,y,q) das Aussehen, q läuft von 1 nach 0.
   Der Ruhezustand muss schon im Style stehen. Nachschwingen gibt es nur nach einem Schwung. */
var WURF=new WeakMap();
function werfe(el,a,v,o){
  o=o||{};v=v||[0,0];var z=o.z||[0,0],ende=o.fertig;fange(el);
  if(RM||!el||!el.animate){if(ende)ende();return null}
  v=[klemme(v[0],-5000,5000),klemme(v[1],-5000,5000)];
  var r=o.r||.38,d=o.d||(Math.hypot(v[0],v[1])>350?.82:1),fx=feder(a[0],z[0],v[0],r,d),fy=feder(a[1],z[1],v[1],r,d),fq=feder(1,0,0,r,1),
    bild=o.bild||function(x,y){return'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'},k=[],T=0,i,n,A,B;
  do{T+=1/60;A=fx(T);B=fy(T)}while(T<1.8&&(Math.abs(A[0]-z[0])+Math.abs(B[0]-z[1])>.4||Math.abs(A[1])+Math.abs(B[1])>14||fq(T)[0]>.004));
  n=Math.round(T*60);for(i=0;i<=n;i++)k.push({transform:i===n?bild(z[0],z[1],0):bild(fx(i/60)[0],fy(i/60)[0],fq(i/60)[0])});
  var an=el.animate(k,{duration:T*1000,easing:'linear'}),w={an:an,fx:fx,fy:fy};WURF.set(el,w);
  an.onfinish=function(){if(WURF.get(el)===w)WURF.delete(el);if(ende)ende()};return an;
}
/* mitten im Flug wieder anfassen: hält an und sagt, wo es gerade ist und wie schnell */
function fange(el){
  var w=el&&WURF.get(el);if(!w)return null;WURF.delete(el);var t=(w.an.currentTime||0)/1000,x=w.fx(t),y=w.fy(t);
  w.an.onfinish=null;w.an.cancel();return{x:x[0],y:y[0],vx:x[1],vy:y[1]};
}
/* Tempo des Fingers aus der Spur [[Zeit,x,y],...]. Wer vor dem Loslassen stehen bleibt, wirft nicht */
function tempo(l,t){
  /* auf langsamen Handys liegen zwei Punkte weiter auseinander: dann zählen die letzten beiden */
  var n=l.length,m=l.filter(function(p){return t-p[0]<90});if(m.length<2&&n>1&&t-l[n-1][0]<Math.max(90,1.5*(l[n-1][0]-l[n-2][0]))&&l[n-1][0]-l[n-2][0]<250)m=l.slice(-2);
  var a=m[0],b=m[m.length-1];
  return a&&b&&b[0]>a[0]?[(b[1]-a[1])/(b[0]-a[0])*1000,((b[2]||0)-(a[2]||0))/(b[0]-a[0])*1000]:[0,0];
}
/* Gummiband: je weiter über den Rand, desto weniger folgt es */
function gummi(x,weite){return x*weite*.55/(weite+.55*Math.abs(x))}
/* „Bewegung reduzieren“: nichts fährt oder springt mehr, Blenden und Farben bleiben. Gilt für jede Bewegung in jedem Spiel.
   Was sich bewegen würde, steht sofort am Ziel, die Dauer bleibt, damit Abläufe weiterzählen. */
if(RM&&window.Element&&Element.prototype.animate)(function(){
  var roh=Element.prototype.animate,BEW=/^(transform|translate|rotate|scale|offsetDistance|left|top|right|bottom|width|height)$/;
  function ruhig(k){
    var e={},p;if(!k)return k;
    if(Array.isArray(k)){k.forEach(function(b){for(p in b)if(BEW.test(p))e[p]=b[p]});return k.map(function(b){var n={},p;for(p in b)if(!BEW.test(p))n[p]=b[p];for(p in e)n[p]=e[p];return n})}
    for(p in k)e[p]=BEW.test(p)&&Array.isArray(k[p])?[k[p][k[p].length-1],k[p][k[p].length-1]]:k[p];return e;
  }
  Element.prototype.animate=function(k,o){return roh.call(this,ruhig(k),o)};
})();
var KURV={};
function kurve(name){name=name||'--feder';return KURV[name]||(KURV[name]=getComputedStyle(R).getPropertyValue(name).trim())||'cubic-bezier(.27,.5,.1,1)'}

if(R.classList.contains('app'))document.addEventListener('DOMContentLoaded',function(){var k=document.createElement('div');k.id='wkopf';k.setAttribute('aria-hidden','true');document.body.appendChild(k)});
/* mit offener Anleitung neu geladen: ihr alter Eintrag im Verlauf muss weg, sonst täte Zurück einmal nichts */
try{if(history.state&&history.state.lernen)history.back()}catch(e){}
/* ---------- Sparen ----------
   Nach dem Öffnen und nach einem Tipp wird kurz mitgezählt, ob Bilder fehlen. Kommt ein Handy öfter nicht mit, steigt die Sparstufe:
   1 = Dauerbewegungen im Hintergrund stehen, weniger Funken, 2 = dazu keine weichen Schatten an Bewegtem. Das Spiel selbst bleibt gleich.
   30 gleichmäßige Bilder (Energiesparmodus) sind kein Aussetzer. Die Stufe gilt einen Tag, dann wird neu geprüft. */
var spar=0,schlecht=0,zaehlt=false,ab=0;
try{var sp=JSON.parse(localStorage.getItem('spar')||'null');if(sp&&Date.now()-sp.t<864e5)spar=sp.s===2?2:sp.s===1?1:0;
  /* sehr schwache Handys fangen gleich sparsam an */
  else if(navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2)spar=1}catch(e){}
function stufe(){R.classList.toggle('spar',spar>0);R.classList.toggle('spar2',spar>1)}stufe();
function zaehle(){
  if(zaehlt||spar>1||document.hidden)return;zaehlt=true;var l=[],alt=0;
  takt(function f(t){
    if(alt)l.push(t-alt);alt=t;if(l.length<70&&!document.hidden){takt(f);return}
    zaehlt=false;if(l.length<70)return;
    var m=l.slice().sort(function(a,b){return a-b})[35],weg=l.filter(function(x){return x>m*1.6&&x<400}).length;
    if(weg>8||m>45)schlecht+=weg>25||m>60?2:1;else if(schlecht)schlecht-=.5;
    if(schlecht>=3){schlecht=0;spar++;stufe();try{localStorage.setItem('spar',JSON.stringify({s:spar,t:Date.now()}))}catch(e){}}
  });
}
document.addEventListener('pointerdown',function(){var n=uhr();if(n-ab>4000){ab=n;zaehle()}},{capture:true,passive:true});
/* ---------- Ruhe ----------
   Fasst eine Weile niemand das Handy an, halten Dauerbewegungen an und der Bildschirm kostet nichts mehr. */
var ruhT=0,ruhend=[];
function ruhe(){
  if(document.hidden)return;
  document.getAnimations().forEach(function(a){if(a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations===Infinity){a.pause();ruhend.push(a)}});
  /* der Zug eines anderen kann neue Dauerbewegungen bringen */
  ruhT=setTimeout(ruhe,15000);
}
function wach(){
  clearTimeout(ruhT);if(ruhend.length){ruhend.forEach(function(a){try{if(a.playState==='paused')a.play()}catch(e){}});ruhend=[]}
  if(document.getAnimations&&!document.hidden)ruhT=setTimeout(ruhe,20000);
}
document.addEventListener('pointerdown',wach,{capture:true,passive:true});window.addEventListener('pageshow',wach);document.addEventListener('visibilitychange',wach);
/* ?messen=1 zeigt Bilder pro Sekunde und Aussetzer, auch auf den nächsten Seiten, bis ?messen=0 */
try{var ms=/[?&]messen=([01])/.exec(location.search);if(ms){if(ms[1]==='1')sessionStorage.setItem('messen','1');else sessionStorage.removeItem('messen')}
  if(sessionStorage.getItem('messen')&&window.top===window)window.addEventListener('load',function(){var j=document.createElement('script');j.src='messen.js?v=1';document.body.appendChild(j)})}catch(e){}
/* ---------- Drücken ---------- */
var letzter=null,letzteZeit=0,gedr=null;
function los(sofort){
  if(!gedr)return;var g=gedr;gedr=null;
  setTimeout(function(){g.el.classList.remove('druck')},sofort?0:Math.max(0,95-(performance.now()-g.t)));
}
document.addEventListener('pointerdown',function(e){
  var b=e.target.closest&&e.target.closest('button,a,[data-druck]');if(e.button||!b||b.disabled)return;
  los(true);letzter=b.getBoundingClientRect();letzteZeit=performance.now();
  b.style.setProperty('--dr',klemme(1-9/Math.max(1,b.offsetWidth),.9,.975).toFixed(3));b.classList.add('druck');gedr={el:b,t:letzteZeit,id:e.pointerId,r:letzter};
},true);
/* wegziehen löst den Knopf, zurückziehen drückt ihn wieder */
document.addEventListener('pointermove',function(e){
  if(!gedr||e.pointerId!==gedr.id)return;var r=gedr.r,m=14;
  gedr.el.classList.toggle('druck',e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m);
},{passive:true,capture:true});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){los()},true)});
document.addEventListener('touchstart',function(){},{passive:true});

/* ---------- Fenster ----------
   p läuft von 0 (weg) bis 1 (da). Jede Art sagt nur, wie p aussieht. */
var W=new WeakMap();
var ART={
  blatt:function(w,p){return{transform:'translateY('+((1-p)*w.H).toFixed(2)+'px)'}},
  mitte:function(w,p){var q=1-p;return{transform:'translate('+(q*w.dx).toFixed(2)+'px,'+(q*w.dy).toFixed(2)+'px) scale('+(.88+.12*p).toFixed(4)+')',opacity:klemme(p*1.35,0,1)}},
  menue:function(w,p){return{transform:'scale('+(.35+.65*p).toFixed(4)+')',opacity:klemme(p*2,0,1)}},
  blende:function(w,p){return{opacity:klemme(p,0,1)}},
  oben:function(w,p){return{translate:'0 '+((p-1)*w.H).toFixed(2)+'px',opacity:klemme(p*1.6,0,1)}},
  unten:function(w,p){return{translate:'0 '+((1-p)*26).toFixed(2)+'px',scale:(.9+.1*p).toFixed(4),opacity:klemme(p*1.4,0,1)}}
};
function wie(w){return RM?ART.blende:ART[w.art]}
function hole(el,art,o){
  var w=W.get(el);if(w)return w;o=o||{};
  w={el:el,art:art,p:0,v:0,ziel:0,an:[],zu:o.zu,innen:el};
  if(art==='blatt'||art==='mitte'){
    var s=document.createElement('u');s.className='wsch';
    w.innen=el.firstElementChild;el.insertBefore(s,el.firstChild);w.sch=s;
    if(art==='blatt'){var g=document.createElement('u');g.className='wgriff';if(getComputedStyle(w.innen).position==='static')w.innen.style.position='relative';w.innen.appendChild(g);ziehbar(w)}
  }
  W.set(el,w);return w;
}
function stand(w){
  if(w.f&&w.an.length){var t=w.an[0].currentTime;return w.f((t===null||t===undefined?0:t)/1000)}
  return[w.p,w.v];
}
function stopp(w){w.an.forEach(function(a){a.onfinish=null;a.cancel()});w.an=[];w.f=null}
function setze(w,p){
  stopp(w);w.p=p;w.v=0;var s=wie(w)(w,p),k;for(k in s)w.innen.style[k]=s[k];if(w.sch)w.sch.style.opacity=klemme(p,0,1);
}
function loese(w){['transform','opacity','translate','scale'].forEach(function(k){w.innen.style[k]=''});if(w.sch)w.sch.style.opacity=''}
function messen(w){
  var alt=w.innen.style.transform;
  if(w.art==='blatt'){w.innen.style.transform='none';var r=w.innen.getBoundingClientRect();w.H=Math.max(80,innerHeight-r.top+40)}
  else if(w.art==='oben'){w.innen.style.translate='none';w.H=w.innen.getBoundingClientRect().bottom+12}
  else if(w.art==='mitte'){
    var frisch=letzter&&performance.now()-letzteZeit<900;w.dx=0;w.dy=18;
    if(frisch){var c=w.innen.getBoundingClientRect();w.dx=klemme((letzter.left+letzter.width/2-(c.left+c.width/2))*.16,-46,46);w.dy=klemme((letzter.top+letzter.height/2-(c.top+c.height/2))*.16,-60,60)}
  }else if(w.art==='menue'){
    var x=w.el.offsetWidth,y=w.el.offsetHeight,m=w.el.getBoundingClientRect(),fr=letzter&&performance.now()-letzteZeit<900;
    if(fr)w.el.style.transformOrigin=klemme(letzter.left+letzter.width/2-m.left,0,x)+'px '+klemme(letzter.top+letzter.height/2-m.top,0,y)+'px';
  }
  w.innen.style.transform=alt;w.innen.style.translate='';
}
/* durch = Ziel liegt hinter dem Rand: das Blatt fährt mit Tempo raus und ist fertig, sobald nichts mehr zu sehen ist */
function bewege(w,ziel,r,d,fertig,durch){
  var s=stand(w),f=feder(s[0],ziel-(durch||0),s[1],r,d),T=0,i,n,A=wie(w),k1=[],k2=[];
  if(durch)do{T+=1/60}while(T<1.6&&f(T)[0]>0);
  else do{T+=1/60;i=f(T)}while(T<1.6&&(Math.abs(i[0]-ziel)>(ziel?.0012:.006)||Math.abs(i[1])>(ziel?.012:.12)));
  n=Math.max(2,Math.round(T*60));
  for(i=0;i<=n;i++){var p=i===n?ziel:f(T*i/n)[0];k1.push(A(w,p));k2.push({opacity:klemme(p,0,1)})}
  var alt=w.an,neu=[],o={duration:T*1000,easing:'linear',fill:'both'};
  if(!w.innen.animate){w.p=ziel;if(fertig)fertig();return}
  neu.push(w.innen.animate(k1,o));if(w.sch)neu.push(w.sch.animate(k2,o));
  alt.forEach(function(a){a.onfinish=null;a.cancel()});
  loese(w);w.an=neu;w.f=f;w.ziel=ziel;
  neu[0].onfinish=function(){if(w.an!==neu)return;w.p=ziel;w.v=0;stopp(w);if(fertig)fertig()};
}
/* Welches Blatt offen ist, steht als Klasse an <html>: daran hängen die Farben hinter der Statusleiste.
   Vorher suchte das CSS selbst danach (:has), dann prüfte das Handy bei jeder kleinen Änderung die ganze Seite */
var OFFEN={mehr:['f-blatt','f-mehr'],tblatt:['f-blatt'],pblatt:['f-blatt'],pschnitt:['f-schnitt'],thblatt:['f-tief'],modal:['f-modal']},offenL=[];
function merkeOffen(el,an){
  var k=OFFEN[el.id]||(el.classList.contains('modal')?OFFEN.modal:null);if(!k)return;
  offenL=offenL.filter(function(x){return x[0]!==el&&x[0].isConnected});if(an)offenL.push([el,k]);
  ['f-blatt','f-mehr','f-schnitt','f-tief','f-modal'].forEach(function(c){R.classList.toggle(c,offenL.some(function(x){return x[1].indexOf(c)>=0}))});
}
/* Zurück-Taste und Wischen vom Rand schließen das oberste Fenster statt das Spiel zu verlassen.
   Im Verlauf liegt dafür ein einziger Eintrag auf Vorrat. Er bleibt nach dem Schließen liegen, sonst liefe das Herausnehmen mit einem Seitenwechsel um die Wette. */
var offenZ=[],vorrat=false;try{vorrat=!!(history.state&&history.state.fenster)}catch(e){}
function lernt(){return !!(window.Lernen&&Lernen.verlauf&&Lernen.verlauf())}
function zRein(w,o){
  if(!w.zu||w.art==='blende'||o&&o.haupt||offenZ.indexOf(w)>=0)return;offenZ.push(w);
  if(window.CloseWatcher)try{w.cw=new CloseWatcher();w.cw.onclose=function(){w.cw=null;if(offenZ.indexOf(w)>=0)w.zu()}}catch(e){w.cw=null}
  if(!vorrat)setTimeout(zEintrag,250);
}
function zEintrag(){if(vorrat||!offenZ.length)return;if(lernt()){setTimeout(zEintrag,400);return}try{history.pushState({fenster:1},'');vorrat=true}catch(e){}}
function zRaus(w){var i=offenZ.indexOf(w),c=w.cw;if(i>=0)offenZ.splice(i,1);if(c){w.cw=null;c.onclose=null;c.destroy()}}
window.addEventListener('popstate',function(e){
  if(e.state&&e.state.fenster){vorrat=true;return}
  if(!vorrat||lernt())return;vorrat=false;
  var w=offenZ[offenZ.length-1];if(w){w.zu();if(offenZ.length)setTimeout(zEintrag,250)}else if(!window.NAH)history.back();
});
function auf(el,art,o){
  merkeOffen(el,true);
  var w=hole(el,art,o);zRein(w,o);el.classList.remove('geht');if(w.ziel===1&&(w.p===1||w.f))return w;
  if(!w.f)messen(w);w.weg=null;
  bewege(w,1,art==='blatt'?.42:art==='blende'?.32:art==='menue'?.32:.38,art==='menue'||art==='blatt'?.9:1);
  if(w.sch&&art==='blatt')hinten(true);
  return w;
}
function zu(el,fertig){
  merkeOffen(el,false);
  var w=W.get(el);if(!w){if(fertig)fertig();return}
  zRaus(w);if(el.classList.contains('geht'))return;
  function ende(){el.classList.remove('geht');if(fertig)fertig()}
  el.classList.add('geht');
  if(w.art==='blatt'&&!RM){
    /* Der Inhalt kann seit dem Öffnen gewachsen sein (Freundesliste): Weg bis unter den Rand jetzt neu messen */
    hinten(false);var s=stand(w),y=(1-s[0])*w.H,neu=Math.max(80,innerHeight-(w.innen.getBoundingClientRect().top-y)+40),p=1-y/neu,v=s[1]*w.H/neu;
    w.an.forEach(function(a){a.onfinish=null});w.H=neu;w.f=function(){return[p,v]};if(!w.an.length)w.an=[{currentTime:0,cancel:function(){}}];
    bewege(w,0,.5,1,ende,.3);
  }else bewege(w,0,.28,1,ende);
}
/* Fenster, das danach ganz verschwindet */
function weg(el){if(el&&!el.classList.contains('geht'))zu(el,function(){W.delete(el);el.remove()})}
/* Fenster, die bisher nur per Klasse sichtbar wurden: Klasse beobachten und die Bewegung dazu machen */
function binde(el,klasse,art,o){
  o=o||{};var b=o.an||el,war=b.classList.contains(klasse);
  new MutationObserver(function(){
    var ist=b.classList.contains(klasse);if(ist===war)return;war=ist;
    if(ist){el.style.display='';auf(el,art,o)}
    else{el.style.display=o.zeig||'flex';zu(el,function(){el.style.display=''})}
  }).observe(b,{attributes:true,attributeFilter:['class']});
}
/* Fenster steht sofort da, ohne hereinzufahren (zurück aus einem Spiel) */
function offen(el,klasse,art,o){
  merkeOffen(el,true);
  el.classList.remove('geht');el.classList.add(klasse);el.style.display='';
  var w=hole(el,art,o);zRein(w,o);stopp(w);loese(w);messen(w);w.weg=null;w.ziel=1;setze(w,1);if(art==='blatt')hinten(true);
}
/* Die Startseite tritt einen Schritt zurück, solange ein Blatt davor liegt */
var rueck=null;
function hinten(ja){
  var a=document.querySelector('#app');if(!a||!document.querySelector('#app .fan')||RM)return;
  if(ja===(rueck==='da'))return;rueck=ja?'da':'';a.style.transition='scale .6s var(--feder),opacity .4s';a.style.scale=ja?'.95':'';if(!ja)setTimeout(function(){if(!rueck)window.dispatchEvent(new Event('resize'))},650);
}
/* ---------- Blatt mit dem Finger ziehen ---------- */
function ziehbar(w){
  var el=w.innen,s=null;
  function rollt(e){for(var x=e.target;x&&x!==el;x=x.parentElement)if(/auto|scroll/.test(getComputedStyle(x).overflowY)&&(e.pointerType==='touch'||x.scrollHeight>x.clientHeight+2))return true;return el.scrollHeight>el.clientHeight+2&&el.scrollTop>0}
  el.style.touchAction='pan-x';el.addEventListener('dragstart',function(e){e.preventDefault()});
  el.addEventListener('pointerdown',function(e){
    if(e.button||s||!w.zu||w.el.classList.contains('geht')||e.target.closest('input')||rollt(e))return;
    s={id:e.pointerId,x:e.clientX,y:e.clientY,an:false,l:[]};
  });
  el.addEventListener('pointermove',function(e){
    if(!s||e.pointerId!==s.id)return;
    var dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.an){
      if(Math.abs(dy)<9&&Math.abs(dx)<9)return;if(Math.abs(dx)>Math.abs(dy)){s=null;return}
      s.an=true;s.y=e.clientY;s.p=stand(w)[0];dy=0;los(true);try{el.setPointerCapture(e.pointerId)}catch(x){}
    }
    zieh(e.timeStamp,e.clientY);
  });
  function zieh(t,y){
    s.l.push([t,y]);if(s.l.length>12)s.l.shift();
    var p=s.p-(y-s.y)/w.H,m;if(p>1){m=(p-1)*w.H;p=1+m*.55*90/(90+.55*m)/w.H}
    setze(w,p);
  }
  /* Liste schon ganz oben und der Finger zieht weiter runter: nicht ins Leere federn, das Blatt geht mit */
  var t=null;
  function liste(x){for(;x&&x!==el;x=x.parentElement)if(/auto|scroll/.test(getComputedStyle(x).overflowY))return x;return null}
  el.addEventListener('touchstart',function(e){
    var f=e.touches[0],l=e.touches.length===1&&!s&&w.zu&&!w.el.classList.contains('geht')&&liste(e.target);
    t=l&&l.scrollTop<=0?{x:f.clientX,y:f.clientY,l:l}:null;
  },{passive:true});
  el.addEventListener('touchmove',function(e){
    if(!t)return;var f=e.touches[0],dx=f.clientX-t.x,dy=f.clientY-t.y;
    if(!s){
      if(dy<=0||Math.abs(dx)>dy||t.l.scrollTop>0){if(Math.abs(dx)>3||Math.abs(dy)>3)t=null;return}
      e.preventDefault();if(dy<9)return;
      s={id:'finger',y:f.clientY,an:true,l:[],p:stand(w)[0]};los(true);
    }else if(s.id!=='finger')return;
    e.preventDefault();zieh(e.timeStamp,f.clientY);
  },{passive:false});
  function fingerWeg(e){if(s&&s.id==='finger')ende({pointerId:'finger',type:e.type==='touchend'?'pointerup':'pointercancel',timeStamp:e.timeStamp});t=null}
  el.addEventListener('touchend',fingerWeg);el.addEventListener('touchcancel',fingerWeg);
  function ende(e){
    if(!s||e.pointerId!==s.id)return;var q=s;s=null;if(!q.an)return;
    var v=tempo(q.l,e.timeStamp)[0];
    w.v=-v/w.H;
    /* der Klick nach dem Ziehen zählt nicht */
    var stumm=function(x){x.stopPropagation();x.preventDefault()};window.addEventListener('click',stumm,true);setTimeout(function(){window.removeEventListener('click',stumm,true)},60);
    if(e.type==='pointerup'&&w.p*w.H-v*.5<w.H*.6)w.zu();else bewege(w,1,.38,.86);
  }
  el.addEventListener('pointerup',ende);el.addEventListener('pointercancel',ende);
}
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var l=[].filter.call(document.querySelectorAll('.wgriff'),function(g){var h=g.parentElement.parentElement;return h.offsetWidth&&!h.classList.contains('geht')}),g=l[l.length-1],w=g&&W.get(g.parentElement.parentElement);if(w&&w.zu)w.zu()});
/* ---------- Blatt von unten hochziehen ----------
   Irgendwo auf der Seite nach oben wischen: das Blatt hängt sofort am Finger. o.auf öffnet es richtig, o.folge(p) meldet, wie weit es ist. */
function hochziehen(quelle,el,klasse,o){
  var s=null,w=null;
  function folge(p){if(o.folge)o.folge(klemme(p,0,1))}
  quelle.addEventListener('pointerdown',function(e){
    if(e.button||s||RM||el.classList.contains(klasse)||e.target.closest('input,.c'))return;
    s={id:e.pointerId,x:e.clientX,y:e.clientY,an:false,l:[]};
  });
  quelle.addEventListener('pointermove',function(e){
    if(!s||e.pointerId!==s.id)return;
    var dx=e.clientX-s.x,dy=e.clientY-s.y,p,m;
    if(!s.an){
      /* fährt das Blatt gerade zu, lässt es sich in beide Richtungen wieder fangen */
      var faengt=el.classList.contains('geht')&&W.get(el);
      if(Math.abs(dy)<9&&Math.abs(dx)<9)return;if(dy>0&&!faengt||Math.abs(dx)>Math.abs(dy)){s=null;return}
      s.an=true;s.y=e.clientY;s.p=faengt?stand(faengt)[0]:0;dy=0;los(true);try{quelle.setPointerCapture(e.pointerId)}catch(x){}
      w=hole(el,'blatt',o);el.style.display='flex';el.classList.remove('geht');if(!faengt)messen(w);
    }
    s.l.push([e.timeStamp,e.clientY]);if(s.l.length>12)s.l.shift();
    p=Math.max(0,s.p-dy/w.H);if(p>1){m=(p-1)*w.H;p=1+m*.55*90/(90+.55*m)/w.H}
    setze(w,p);folge(p);
  });
  function ende(e){
    if(!s||e.pointerId!==s.id)return;var q=s;s=null;if(!q.an)return;
    var v=-tempo(q.l,e.timeStamp)[0];
    w.v=v/w.H;
    var stumm=function(x){x.stopPropagation();x.preventDefault()};window.addEventListener('click',stumm,true);setTimeout(function(){window.removeEventListener('click',stumm,true)},60);
    if(e.type==='pointerup'&&v>-250&&w.p*w.H+v*.5>Math.min(130,w.H*.22))o.auf();else{folge(0);bewege(w,0,.4,1,function(){el.style.display=''})}
  }
  quelle.addEventListener('pointerup',ende);quelle.addEventListener('pointercancel',ende);
}
/* ---------- Inhalt wächst oder schrumpft weich ---------- */
function wachse(el,f){
  if(!el||!el.animate||RM){f();return}
  var a=el.offsetHeight;if(el._w)el._w.cancel();f();var b=el.offsetHeight;if(Math.abs(a-b)<2)return;
  var k=el._w=el.animate([{height:a+'px',overflow:'hidden'},{height:b+'px',overflow:'hidden'}],{duration:520,easing:kurve()});
  k.onfinish=k.oncancel=function(){if(el._w===k)el._w=null};
}
function blende(el,o){if(el&&el.animate)el.animate([{opacity:0,translate:RM?'none':'0 '+((o&&o.y)||8)+'px'},{opacity:1,translate:'none'}],{duration:450,delay:(o&&o.d)||0,easing:kurve(),fill:'backwards'})}

/* Element geht weich raus und ist dann weg */
function fort(el,ms){if(!el||!el.isConnected)return;if(!el.animate){el.remove();return}el.classList.add('geht');var a=el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{duration:ms||220,easing:'ease-out',fill:'both'});a.onfinish=function(){el.remove()}}
/* Knopf, dessen Wort sich ändert: Breite gleitet mit */
function breite(el,von){if(RM||!el||!el.animate||!von)return;var w=el.offsetWidth;if(Math.abs(w-von)<2)return;el.animate([{width:von+'px'},{width:w+'px'}],{duration:450,easing:kurve()})}
/* Knopfreihe umbauen: wer bleibt, gleitet an den neuen Platz, wer geht, blendet aus, wer kommt, blendet ein */
function umbau(box,f){
  function da(){return[].filter.call(box.children,function(k){return !k.classList.contains('geht')&&k.offsetWidth})}
  if(!box.animate){f();return}
  var b=box.getBoundingClientRect(),alt=da().map(function(k){return{k:k,r:k.getBoundingClientRect(),o:getComputedStyle(k).opacity}});f();var neu=da();
  alt.forEach(function(a){
    if(neu.indexOf(a.k)>=0){var r=a.k.getBoundingClientRect(),dx=a.r.left+a.r.width/2-r.left-r.width/2;if(!RM&&Math.abs(dx)>1)a.k.animate([{translate:dx+'px 0'},{translate:'none'}],{duration:480,easing:kurve()});return}
    var g=a.k.cloneNode(true);g.removeAttribute('id');g.classList.remove('weg','puls','druck');g.classList.add('geht');
    g.style.cssText+=';position:absolute;margin:0;left:'+(a.r.left-b.left)+'px;top:'+(a.r.top-b.top)+'px;width:'+a.r.width+'px;height:'+a.r.height+'px';box.appendChild(g);
    g.animate([{opacity:a.o,scale:1},{opacity:0,scale:RM?1:.94}],{duration:240,easing:'ease-out',fill:'both'}).onfinish=function(){g.remove()};
  });
  neu.forEach(function(k,i){if(!alt.some(function(a){return a.k===k}))k.animate([{opacity:0,translate:RM?'none':'0 12px'},{opacity:getComputedStyle(k).opacity,translate:'none'}],{duration:520,delay:i*25,easing:kurve(),fill:'backwards'})});
}
/* Ganzer Bildschirminhalt wechselt (Lobby zu Tisch): das Alte blendet als Abzug aus, das Neue ein */
function szene(app,f){
  var voll=app.children.length&&app.animate,g;
  if(voll){
    var r=app.getBoundingClientRect(),v=[].map.call(app.querySelectorAll('input'),function(i){return i.value});g=app.cloneNode(true);g.removeAttribute('id');g.querySelectorAll('[id]').forEach(function(x){x.dataset.war=x.id;x.removeAttribute('id')});g.querySelectorAll('input').forEach(function(x,i){x.value=v[i]});
    g.className='wgeist geht';g.setAttribute('aria-hidden','true');g.style.cssText='position:fixed;z-index:40;display:flex;flex-direction:column;padding:8px;margin:0;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
  }
  f();if(!voll)return;
  document.body.appendChild(g);g.animate([{opacity:1,scale:1},{opacity:0,scale:RM?1:.965}],{duration:300,easing:'ease-out',fill:'both'}).onfinish=function(){g.remove()};
  [].forEach.call(app.children,function(k){if(k.tagName!=='CANVAS')k.animate([{opacity:0},{opacity:getComputedStyle(k).opacity}],{duration:420,delay:60,easing:'ease-out',fill:'backwards'})});
}

/* ---------- Seitenwechsel ---------- */
var VT='onpageswap' in window&&'onpagereveal' in window&&!RM,geht=false;
if(!VT)R.classList.add('w-alt');
var vorher='';try{vorher=sessionStorage.getItem('w_von')||''}catch(e){}
function datei(u){try{return new URL(u,location.href).pathname.split('/').pop()||'index.html'}catch(e){return''}}
function start(n){return n==='index.html'}
/* Zurück zur Startseite, von der man kam: der Browser hat sie meist noch fertig im Speicher, dann steht sie sofort da.
   Der Eintrag muss direkt vor diesem Spiel liegen, eigene Einträge für Fenster zählen nicht. */
function heim(url){
  try{
    var n=window.navigation;if(!n||!n.traverseTo||datei(url)!=='index.html'||/[?#]/.test(url))return false;
    var l=n.entries(),i=n.currentEntry.index,hier=datei(location.href);
    while(i>=0&&datei(l[i].url)===hier)i--;
    if(i<0||datei(l[i].url)!=='index.html'||/[?#]/.test(l[i].url))return false;
    var r=n.traverseTo(l[i].key),weg=function(){if(!document.hidden)location.href=url};
    r.committed.catch(weg);r.finished.catch(function(){});return true;
  }catch(e){return false}
}
function gehe(url){
  if(geht)return;geht=true;setTimeout(function(){geht=false},1500);
  /* im Rahmen ohne Verlauf, sonst führt Zurückwischen aus der Runde */
  function hin(){if(window.NAH)location.replace(url);else if(!heim(url))location.href=url}
  if(VT){hin();return}
  R.classList.add('w-raus');setTimeout(hin,150);
}
/* Jedes Spiel merkt sich selbst, damit die Startseite danach wieder das Spielmenü zeigt statt des Titelbilds */
var ausSpiel='';try{var hierD=datei(location.href);if(start(hierD)){ausSpiel=sessionStorage.getItem('aus_spiel')||'';sessionStorage.removeItem('aus_spiel')}else if(hierD!=='nah.html')sessionStorage.setItem('aus_spiel',hierD)}catch(e){}
/* Kachel eines Spiels auf der Startseite. Ist das Menü offen, liegt sie dort. Liegt sie nur im Menü und ist zu, dann ist der Pfeil gemeint. */
function kachel(g){
  var a=document.querySelector('#mehr.auf .gi:not([hidden]) a[href^="'+g+'"]');if(a)return a;
  a=document.querySelector('#app>a[href^="'+g+'"]');if(a)return a;
  a=document.querySelector('#mehr a[href^="'+g+'"]');if(!a)return null;
  return document.querySelector('#mehr.auf')?a:document.getElementById('plus');
}
/* Wo die Kachel liegt, gerechnet für eine Seite, die auf ihre Breite schrumpft */
function platz(k){var r=k.getBoundingClientRect(),s=Math.max(.05,r.width/innerWidth);return[r.left.toFixed(1)+'px',r.top.toFixed(1)+'px',s.toFixed(4),(r.height/s).toFixed(1)+'px',((k.id==='plus'?22:20)/s).toFixed(1)+'px']}
/* Als fertige Keyframes statt als Variablen an <html>: eine geänderte Variable dort ließe die ganze Seite neu rechnen */
function setzePlatz(l,vor){
  var k='{transform:translate('+l[0]+','+l[1]+') scale('+l[2]+')}',g='{transform:none}',e='{clip-path:inset(0 0 calc(100% - '+l[3]+') 0 round '+l[4]+')}',v='{clip-path:inset(0 0 0 0 round 0px)}';
  var s=document.getElementById('wplatz')||document.createElement('style');s.id='wplatz';s.textContent=vor?'@keyframes wgross{from'+k+'to'+g+'}@keyframes wauf{from'+e+'to'+v+'}':'@keyframes wklein{from'+g+'to'+k+'}@keyframes wzu{from'+v+'to'+e+'}';document.head.appendChild(s);
}
/* Läuft gerade ein Seitenwechsel, warten eigene Auftritte (Anleitung, Austeilen), bis er fertig ist. Sonst rechnet beides gleichzeitig und es ruckelt. */
var warten=null,innen=false;
if(VT){
  try{innen=!!sessionStorage.getItem('w_von')}catch(e){}
  if(!start(datei(location.href)))R.style.viewTransitionName='spiel';
  if(innen){
    warten=[];setTimeout(frei,1500);
    /* Das erste Bild kommt erst, wenn die Seite ganz gebaut ist: den Anker gibt es nicht, also wartet der Browser bis zum Ende des Dokuments */
    if(document.readyState==='loading'&&!document.body)document.write('<link rel="expect" href="#w-ende" blocking="render">');
  }
}
function frei(){var l=warten;warten=null;if(l)l.forEach(function(f){f()})}
function bereit(f){if(warten)warten.push(f);else f()}
if(ausSpiel){R.classList.add('w-menue');setTimeout(function(){R.classList.remove('w-menue')},3000)}
window.addEventListener('pageswap',function(e){
  if(!e.viewTransition)return;var hier=datei(location.href),nach=e.activation&&e.activation.entry?datei(e.activation.entry.url):'';
  try{sessionStorage.setItem('w_von',hier);var k=start(hier)&&kachel(nach);if(k)sessionStorage.setItem('w_platz',JSON.stringify(platz(k)));else sessionStorage.removeItem('w_platz')}catch(x){}
});
/* Sind sichtbare Bilder der neuen Seite noch nicht geladen oder entpackt, hält der Übergang auf seinem ersten Bild an, bis sie da sind, höchstens 300 ms */
function erstBilder(vt){
  var l=[].filter.call(document.images,function(i){if(!i.getAttribute('src'))return false;var r=i.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight});
  if(!l.length||!l[0].decode||!document.getAnimations)return;
  var a=[],da=false;
  function weiter(){if(da)return;da=true;a.forEach(function(x){x.play()})}
  Promise.all(l.map(function(i){return i.decode().catch(function(){})})).then(function(){requestAnimationFrame(function(){requestAnimationFrame(weiter)})});
  vt.ready.then(function(){if(da)return;a=document.getAnimations().filter(function(x){return x.effect&&/view-transition/.test(x.effect.pseudoElement||'')});a.forEach(function(x){x.pause()});setTimeout(weiter,300)},weiter);
}
window.addEventListener('pagereveal',function(e){
  var hier=datei(location.href),von='',pl=null;try{von=sessionStorage.getItem('w_von')||'';sessionStorage.removeItem('w_von');pl=JSON.parse(sessionStorage.getItem('w_platz')||'null');sessionStorage.removeItem('w_platz')}catch(x){}
  if(!e.viewTransition||!von){frei();return}
  R.classList.add('w-da');
  if(start(hier)&&!start(von)){
    /* ältere Browser können hier zu früh dran sein: dann lieber gar kein Übergang als einer aus dem falschen Bild */
    if(R.classList.contains('w-menue')){e.viewTransition.skipTransition();frei();return}
    var k=kachel(von);if(k){setzePlatz(platz(k),false);R.classList.add('w-zurueck')}
  }else if(start(von)&&pl){setzePlatz(pl,true);R.classList.add('w-hin')}
  erstBilder(e.viewTransition);
  function klar(){R.classList.remove('w-zurueck','w-hin');frei()}e.viewTransition.finished.then(klar,klar);
});
window.addEventListener('pageshow',function(e){geht=false;R.classList.remove('w-raus');if(e.persisted)document.querySelectorAll('.druck').forEach(function(x){x.classList.remove('druck')})});
/* einfache Links zwischen den Seiten */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a.pill');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;e.preventDefault();gehe(a.href);
});
return{werfe:werfe,fange:fange,tempo:tempo,gummi:gummi,rahmen:rahmen,bereit:bereit,wechselt:function(){return!!warten},feder:feder,auf:auf,offen:offen,ausSpiel:ausSpiel,zu:zu,weg:weg,binde:binde,hochziehen:hochziehen,wachse:wachse,blende:blende,fort:fort,breite:breite,umbau:umbau,szene:szene,kurve:kurve,gehe:gehe,takt:takt,uhr:uhr,get spar(){return spar},zurueck:!!ausSpiel,RM:RM};
})();
