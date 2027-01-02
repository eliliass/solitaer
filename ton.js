/* Alle Klänge der App. Sie werden einmal ausgerechnet (kein Download) und liegen dann fertig bereit,
   damit das Abspielen beim Kartenflug nichts kostet. Kein eigener Schalter: Der Ton spielt immer, auch wenn das
   Handy auf stumm steht (so gewünscht). Leiser geht es über die Lautstärke vom Handy. */
var Ton=(function(){
var SR=44100,BAU={},fertig={},ctx=null,raus=null,klar=null,zuletzt={};
/* alte Stumm-Einstellung aus der Zeit mit Knopf wegräumen */
try{localStorage.removeItem('ton_aus')}catch(e){}

/* ---------- Bausteine ---------- */
function Spur(sek){this.n=Math.ceil(sek*SR);this.a=new Float32Array(this.n)}
/* Rauschen mit weichem Anfang, gefiltert: Papier, Filz, Luft */
Spur.prototype.papier=function(t,laut,ab,tief,hoch,an){
  var i,s=Math.floor(t*SR),n=Math.min(this.n-s,Math.floor(ab*7*SR)),kt=1-Math.exp(-6.283*tief/SR),kh=1-Math.exp(-6.283*hoch/SR),x=0,y=0,l=0,m=0,e=1,ke=Math.exp(-1/(ab*SR));an=(an||.0008)*SR;
  for(i=0;i<n;i++){var r=Math.random()*2-1;x+=(r-x)*kt;y+=(x-y)*kt;l+=(y-l)*kh;m=y-l;if(i>=an)e*=ke;this.a[s+i]+=m*laut*(i<an?i/an:e)}
  return this;
};
/* Dumpfer Schlag: der Tisch unter der Karte */
Spur.prototype.schlag=function(t,laut,von,bis,ab){
  var s=Math.floor(t*SR),n=Math.min(this.n-s,Math.floor(ab*7*SR)),ph=0,i;
  for(i=0;i<n;i++){var e=Math.exp(-i/(ab*SR));ph+=6.283*(bis+(von-bis)*Math.exp(-i/(ab*.4*SR)))/SR;this.a[s+i]+=Math.sin(ph)*laut*e*Math.min(1,i/60)}
  return this;
};
/* Holzstab wie bei einem Marimbafon. Jeder Teilton ist ein ausklingender Schwinger (zwei Malnehmen pro Wert). */
function teil(a,s,n,f,laut,ab){
  n=Math.min(n,Math.floor(ab*7.5*SR));var w=6.2831853*f/SR,r=Math.exp(-1/(ab*SR)),c=2*r*Math.cos(w),q=r*r,y1=-laut*Math.sin(w)/r,y2=-laut*Math.sin(2*w)/q,i,y;
  for(i=0;i<n;i++){y=c*y1-q*y2;y2=y1;y1=y;a[s+i]+=i<90?y*i/90:y}
}
Spur.prototype.stab=function(t,f,laut,ab){
  var s=Math.floor(t*SR),n=this.n-s,a=this.a;
  teil(a,s,n,f,laut,ab);teil(a,s,n,f*3.93,laut*.22,ab*.22);teil(a,s,n,f*9.4,laut*.07,ab*.08);teil(a,s,n,f*.5,laut*.12,ab*.8);return this;
};
/* kleiner Raum */
Spur.prototype.raum=function(anteil){
  var a=this.a,n=this.n,nass=new Float32Array(n);
  [[1557,.78],[1617,.77],[1491,.76],[1422,.75]].forEach(function(c){
    var b=new Float32Array(c[0]),p=0,l=0;for(var i=0;i<n;i++){var v=b[p];l+=(v-l)*.42;b[p]=a[i]+l*c[1];nass[i]+=v*.25;if(++p>=c[0])p=0}});
  [[225,.5],[556,.5]].forEach(function(c){
    var b=new Float32Array(c[0]),p=0;for(var i=0;i<n;i++){var v=b[p],y=v-nass[i]*c[1];b[p]=nass[i]+v*c[1];nass[i]=y;if(++p>=c[0])p=0}});
  for(var i=0;i<n;i++)a[i]+=nass[i]*anteil;return this;
};
/* auf Lautstärke bringen und das Ende sauber ausblenden */
Spur.prototype.ende=function(laut){
  var a=this.a,m=0,i,f=Math.min(this.n,Math.floor(.012*SR));for(i=0;i<this.n;i++)m=Math.max(m,Math.abs(a[i]));
  if(m)for(i=0;i<this.n;i++)a[i]*=laut/m;for(i=0;i<f;i++)a[this.n-1-i]*=i/f;return a;
};
function karte(t,s,l){return s.papier(t,l,.011,5200,700).papier(t+.002,l*1.5,.022,900,120).schlag(t,l*.34,190,92,.026)}

/* ---------- Klänge ---------- */
BAU={
  karte:function(){return karte(0,new Spur(.26),1).ende(.42)},
  /* Herzschlag fürs Casino, die übrigen Casino-Klänge stehen in casino-ton.js */
  herz:function(){return new Spur(.55).schlag(0,1,95,46,.055).schlag(.17,.65,82,42,.05).ende(.6)},
  gut:function(){return new Spur(1.1).stab(0,523.25,.6,.14).stab(.06,659.25,.6,.16).stab(.12,783.99,.8,.24).raum(.35).ende(.3)},
  stich:function(){return new Spur(1.2).stab(0,392,.6,.16).stab(.055,587.33,.6,.18).stab(.11,783.99,.8,.28).raum(.4).ende(.3)},
  stempel:function(){return new Spur(.8).schlag(0,1,170,52,.085).schlag(0,.8,520,210,.03).papier(0,1.5,.018,3200,300).raum(.25).ende(.55)},
  schade:function(){return new Spur(1.6).stab(0,392,.6,.2).stab(.17,349.23,.6,.2).stab(.34,293.66,.7,.36).raum(.45).ende(.28)},
  sieg:function(){
    var s=new Spur(2.9);[392,523.25,659.25,783.99].forEach(function(f,i){s.stab(i*.1,f,.55,.22)});
    [523.25,659.25,783.99,1046.5].forEach(function(f){s.stab(.46,f,.42,.55)});s.stab(.62,1318.5,.24,.4).stab(.74,1567.98,.2,.5).schlag(.46,.5,130,65,.12);
    return s.raum(.5).ende(.4);
  },
  start:function(){return new Spur(1.2).stab(0,880,.7,.26).stab(0,659.25,.4,.2).raum(.35).ende(.34)},
  ruf:function(){return new Spur(1.8).stab(0,659.25,.6,.24).stab(.13,880,.6,.24).stab(.26,1108.73,.7,.42).raum(.45).ende(.34)},
  /* Casino */
  tick:function(){return new Spur(.05).papier(0,1,.0035,5200,1500).schlag(0,.5,900,500,.004).ende(.2)},
  muenze:function(){return new Spur(.9).stab(0,1567.98,.5,.07).stab(.045,2093,.6,.2).papier(0,.5,.004,6000,2500).raum(.3).ende(.22)},
  plopp:function(){return new Spur(.2).schlag(0,1,760,320,.022).ende(.24)},
  knall:function(){return new Spur(1.5).papier(0,2,.16,1500,40).papier(.01,1.4,.05,4200,300).schlag(0,1.5,130,34,.2).raum(.4).ende(.6)},
  zisch:function(){return new Spur(1.1).papier(0,1,.2,2600,300,.25).schlag(.05,.35,60,120,.3).ende(.3)},
  hupe:function(){var s=new Spur(.42),i;for(i=0;i<s.n;i++){var t=i/SR,h=t<.16||t>.2&&t<.36?1:0,e=Math.min(1,(t<.18?t:t-.2)*60);s.a[i]=h*Math.max(0,e)*(Math.sin(6.283*392*t)+Math.sin(6.283*494*t)*.8+Math.sin(6.283*784*t)*.3)*.4}return s.ende(.2)},
  rubbel:function(){return new Spur(.12).papier(0,1,.035,6500,2600,.2).papier(.03,.6,.02,3800,1500).ende(.16)},
  quak:function(){var s=new Spur(.34),i,ph=0;[[0,.13],[.16,.15]].forEach(function(q){for(i=0;i<q[1]*SR;i++){var u=i/(q[1]*SR),f=330-90*u;ph+=f/SR;var z=(ph%1)*2-1,fo=Math.sin(6.283*1150*i/SR)*.5+.6;s.a[Math.floor(q[0]*SR)+i]+=z*fo*Math.sin(3.1416*Math.min(1,u*1.02))*.6}});return s.ende(.26)},
  frei:function(){return new Spur(1.2).stab(0,587.33,.5,.14).stab(.05,783.99,.5,.16).stab(.1,1174.66,.6,.26).raum(.4).ende(.26)}
};
/* Treffer auf dem Zielstapel: jeder weitere klingt eine Stufe höher */
var LEITER=[392,440,523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5];
LEITER.forEach(function(f,i){BAU['ziel'+i]=function(){return new Spur(1).stab(0,f,.8,.17).stab(.012,f*1.5,.26,.12).papier(0,.7,.008,4800,700).raum(.3).ende(.3)}});

/* ---------- Abspielen ---------- */
/* der Ausgang entsteht schon vor dem ersten Tipp (stumm und schlafend), sonst kostet er beim Tippen gut ein Dutzend Bilder */
function bereite(){
  if(!ctx){
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    /* 'playback' klingt auf dem iPhone auch bei Stummschalter. Dafür hält das Handy andere Musik an, sobald hier etwas klingt */
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    try{ctx=new C()}catch(e){return null}
    raus=ctx.createGain();raus.gain.value=.62;/* die Höhen abrunden, sonst wird es auf Dauer spitz */var w=ctx.createBiquadFilter();w.type='lowpass';w.frequency.value=4200;w.Q.value=.4;var d=ctx.createDynamicsCompressor();d.threshold.value=-10;d.ratio.value=5;d.attack.value=.002;d.release.value=.12;raus.connect(w);w.connect(d);d.connect(ctx.destination);
    klar=ctx.createGain();klar.gain.value=.7;klar.connect(d);
  }
  return ctx;
}
function auf(){
  if(!bereite())return null;
  if(ctx.state!=='running'&&!document.hidden){try{var p=ctx.resume();if(p&&p.catch)p.catch(function(){})}catch(e){}}
  return ctx;
}
/* Die Klänge rechnet ton-arbeiter.js neben dem Spiel aus. Geht das nicht, wird wie früher hier gerechnet. */
var arbeiter=null,offen={},fertigRoh={},ohne=false;
function puffer(a,r){var b=ctx.createBuffer(1,a.length,r);b.getChannelData(0).set(a);return b}
function helfer(){
  if(arbeiter||ohne)return arbeiter;
  try{
    var d=[].map.call(document.querySelectorAll('script[src*="ton.js"]'),function(s){return s.getAttribute('src')}).filter(function(x){return/^(casino-)?ton\.js/.test(x)});
    arbeiter=new Worker('ton-arbeiter.js?v=3',{name:d.join(',')});
    arbeiter.onmessage=function(e){var n=e.data.n,f=offen[n]||[];delete offen[n];if(e.data.a)fertigRoh[n]=e.data;f.forEach(function(x){x()});weiter()};
    arbeiter.onerror=function(){ohne=true;arbeiter=null;var o=offen;offen={};Object.keys(o).forEach(function(n){o[n].forEach(function(x){x()})})};
  }catch(e){ohne=true;arbeiter=null}
  return arbeiter;
}
/* fertiger Klang oder nichts. dann(): wird gerufen, sobald er da ist */
function hole(n,dann){
  if(fertig[n])return fertig[n];if(!BAU[n])return null;
  if(fertigRoh[n]){if(!ctx)return null;var q=fertigRoh[n];delete fertigRoh[n];return fertig[n]=puffer(q.a,q.r)}
  if(helfer()){if(!offen[n]){offen[n]=[];arbeiter.postMessage(n)}if(dann)offen[n].push(dann);return null}
  return ctx?fertig[n]=puffer(BAU[n](),SR):null;
}
/* in ruhigen Momenten alles vorbereiten, damit beim ersten Mal nichts hakt */
var warte=null;
/* Zuerst kommt, was diese Seite beim letzten Mal gebraucht hat. Der Rest folgt einzeln mit Pausen, das schont schwache Handys */
var KENN='ton_'+(typeof location==='undefined'?'':(location.pathname.split('/').pop()||'index').replace('.html','')),kennt=[],eilig=0,restT=0;
try{kennt=JSON.parse(localStorage.getItem(KENN)||'[]')}catch(e){kennt=[]}
function merke(n){if(kennt.indexOf(n)>=0)return;kennt.push(n);try{localStorage.setItem(KENN,JSON.stringify(kennt))}catch(e){}}
function weiter(){
  if(eilig-->0){naechster();return}
  clearTimeout(restT);restT=setTimeout(naechster,350);
}
function naechster(){var n;while(warte&&(n=warte.shift()))if(!fertig[n]&&!fertigRoh[n]&&!offen[n]){hole(n);return}}
function vorbereiten(){
  if(warte)return;var vorn=kennt.filter(function(n){return BAU[n]});eilig=vorn.length;
  warte=vorn.concat(Object.keys(BAU).filter(function(n){return vorn.indexOf(n)<0}));if(helfer()){weiter();return}
  if(!ctx){warte=null;return}
  (function eins(){var n=warte.shift();if(!n)return;hole(n);setTimeout(eins,30)})();
}
/* Klänge gibt es nur an wenigen Stellen: Austeilen, eigene Karte auf dem Tisch, eigener Stich, große Momente,
   Rundenende und Einladung. Knöpfe, Mischen und die Züge der anderen bleiben still. */
/* Der Tonausgang schläft, wenn 20 Sekunden nichts zu hören war: er kostet sonst dauernd Akku */
var schlafT=0,schlaeft=false,klingt=0;
function muede(sek){clearTimeout(schlafT);schlafT=setTimeout(function(){if(klingt){muede();return}if(ctx&&ctx.state==='running'){schlaeft=true;try{ctx.suspend()}catch(e){}}},(sek||20)*1000)}
/* o.laut 0..1, o.hoch Tonhöhe, o.nach Sekunden später, o.links -1..1 */
function spiel(n,o){
  if(document.hidden)return;o=o||{};if(!auf())return;
  /* schlief der Ausgang oder ist der Klang noch nicht fertig, kommt er etwas später, aber nie viel zu spät */
  var da=Date.now();function spaeter(){if(Date.now()-da<350&&ctx.state==='running')spiel(n,o)}
  if(ctx.state!=='running'){if(schlaeft)try{ctx.resume().then(function(){schlaeft=false;spaeter()},function(){})}catch(e){}return}
  schlaeft=false;
  var jetzt=performance.now()+(o.nach||0)*1000;if(zuletzt[n]&&Math.abs(jetzt-zuletzt[n])<14)return;
  try{
    merke(n);var b=hole(n,spaeter);if(!b)return;zuletzt[n]=jetzt;muede(20+(o.nach||0)+b.duration);var q=ctx.createBufferSource(),g=ctx.createGain();q.buffer=b;
    q.playbackRate.value=(o.hoch||1)*(/^(karte|gib)$/.test(n)?.93+Math.random()*.14:1);
    g.gain.value=(o.laut===undefined?1:o.laut);q.connect(g);var ziel=BAU[n].hell?klar:raus;
    if(o.links&&ctx.createStereoPanner){var p=ctx.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,o.links));g.connect(p);p.connect(ziel)}else g.connect(ziel);
    q.start(ctx.currentTime+(o.nach||0));
  }catch(e){}
}
/* Klang in Schleife (drehende Walzen, rollende Kugel): tempo() ändert die Geschwindigkeit, stop() blendet aus */
function schleife(n,o){
  var da=Date.now(),q=null,g=null,weg=false,r0=0,l0;o=o||{};
  function los(){
    /* noch nicht wach oder noch nicht fertig gerechnet: gleich noch einmal */
    if(q||weg||document.hidden||Date.now()-da>1500||!auf())return;
    if(ctx.state!=='running'){setTimeout(los,60);return}
    try{
      merke(n);var b=hole(n,los);if(!b)return;q=ctx.createBufferSource();g=ctx.createGain();q.buffer=b;q.loop=true;q.playbackRate.value=r0||o.hoch||1;
      g.gain.value=l0!==undefined?l0:o.laut===undefined?1:o.laut;q.connect(g);g.connect(BAU[n].hell?klar:raus);q.start();klingt++;
    }catch(e){weg=true}
  }
  los();
  return{tempo:function(r,l){r0=r;if(l!==undefined)l0=l;if(weg||!q)return;q.playbackRate.value=r;if(l!==undefined)g.gain.value=l},
    stop:function(){if(weg)return;weg=true;if(!q)return;klingt--;muede();var t=ctx.currentTime;g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.12);q.stop(t+.14)}};
}
['pointerdown','pointerup','touchend','click','keydown'].forEach(function(e){window.addEventListener(e,function(){auf();muede();vorbereiten()},{capture:true,passive:true})});
if(window.Worker&&!window.importScripts)window.addEventListener('load',function(){setTimeout(function(){bereite();vorbereiten()},900)});
document.addEventListener('visibilitychange',function(){if(ctx&&document.hidden){try{ctx.suspend()}catch(e){}}else if(ctx)auf()});

return{spiel:spiel,schleife:schleife,Spur:Spur,auf:auf,BAU:BAU,LEITER:LEITER,SR:SR};
})();
