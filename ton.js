/* Alle Klänge der App. Sie werden einmal ausgerechnet (kein Download) und liegen dann fertig bereit,
   damit das Abspielen beim Kartenflug nichts kostet. Ein Schalter gilt für alle Spiele. */
var Ton=(function(){
var SR=44100,BAU={},fertig={},ctx=null,aus=false,raus=null,zuletzt={};
try{aus=localStorage.getItem('ton_aus')==='1'}catch(e){}

/* ---------- Bausteine ---------- */
function Spur(sek){this.n=Math.ceil(sek*SR);this.a=new Float32Array(this.n)}
/* Rauschen mit weichem Anfang, gefiltert: Papier, Filz, Luft */
Spur.prototype.papier=function(t,laut,ab,tief,hoch,an){
  var i,s=Math.floor(t*SR),n=Math.min(this.n-s,Math.floor(ab*7*SR)),kt=1-Math.exp(-6.283*tief/SR),kh=1-Math.exp(-6.283*hoch/SR),x=0,y=0,l=0,m=0,e=1,ke=Math.exp(-1/(ab*SR));an=(an||.0008)*SR;
  for(i=0;i<n;i++){var r=Math.random()*2-1;x+=(r-x)*kt;y+=(x-y)*kt;l+=(y-l)*kh;m=y-l;if(i>=an)e*=ke;this.a[s+i]+=m*laut*(i<an?i/an:e)}
  return this;
};
/* Luftzug: schwillt an und ab, die Farbe wandert */
Spur.prototype.zug=function(t,dauer,laut,von,bis){
  var s=Math.floor(t*SR),n=Math.min(this.n-s,Math.floor(dauer*SR)),x=0,y=0,l=0,i;
  for(i=0;i<n;i++){var u=i/n,f=von*Math.pow(bis/von,u),k=1-Math.exp(-6.283*f/SR),r=Math.random()*2-1;x+=(r-x)*k;y+=(x-y)*k;l+=(y-l)*k*.35;this.a[s+i]+=(y-l)*laut*Math.pow(Math.sin(3.1416*Math.pow(u,.7)),2)}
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
  tipp:function(){return new Spur(.16).stab(0,740,.5,.028).papier(0,.5,.004,4200,900).ende(.2)},
  nimm:function(){return new Spur(.12).papier(0,1,.009,6000,1500).papier(.018,.5,.012,3800,900).ende(.17)},
  karte:function(){return karte(0,new Spur(.26),1).ende(.42)},
  gib:function(){return new Spur(.1).papier(0,1,.008,5600,900).papier(.001,.8,.012,1000,200).ende(.2)},
  dreh:function(){return new Spur(.2).zug(0,.07,1.4,1800,4200).papier(.05,1,.008,5400,1100).schlag(.052,.14,210,120,.014).ende(.26)},
  schub:function(){return new Spur(.42).zug(0,.36,1,900,3000).papier(.3,.28,.016,2600,400).ende(.2)},
  mischen:function(){
    var s=new Spur(.62),t=0,i;for(i=0;i<30;i++){s.papier(t,.45+.5*Math.sin(i/30*3.14),.0045,6200,1500);t+=.021-.011*Math.sin(i/30*3.14)}
    return karte(t+.045,s,.9).ende(.3);
  },
  nein:function(){return new Spur(.4).stab(0,196,.8,.06).stab(.085,174.6,.8,.08).ende(.24)},
  dran:function(){return new Spur(1).stab(0,523.25,.7,.13).stab(.1,783.99,.8,.2).raum(.35).ende(.26)},
  gut:function(){return new Spur(1.1).stab(0,523.25,.6,.14).stab(.06,659.25,.6,.16).stab(.12,783.99,.8,.24).raum(.35).ende(.3)},
  stich:function(){return new Spur(1.2).stab(0,392,.6,.16).stab(.055,587.33,.6,.18).stab(.11,783.99,.8,.28).raum(.4).ende(.3)},
  weg:function(){return new Spur(.9).stab(0,392,.6,.12).stab(.09,293.66,.7,.18).raum(.3).ende(.24)},
  trumpf:function(){return new Spur(1.5).schlag(0,1,150,48,.13).schlag(0,.6,460,190,.035).papier(0,1.2,.024,3400,300).stab(.02,293.66,.32,.3).stab(.02,440,.3,.3).stab(.05,880,.2,.32).raum(.4).ende(.5)},
  alarm:function(){return new Spur(1).schlag(0,1,120,55,.1).stab(0,220,.4,.14).stab(.0,233.08,.4,.14).stab(.13,220,.4,.2).stab(.13,233.08,.4,.2).raum(.3).ende(.42)},
  wahr:function(){return new Spur(.6).stab(0,783.99,.7,.1).stab(.05,1046.5,.6,.14).raum(.25).ende(.24)},
  luege:function(){return new Spur(.6).stab(0,277.18,.8,.11).stab(0,293.66,.6,.11).stab(.09,207.65,.8,.16).schlag(0,.4,300,120,.04).raum(.2).ende(.34)},
  stempel:function(){return new Spur(.8).schlag(0,1,170,52,.085).schlag(0,.8,520,210,.03).papier(0,1.5,.018,3200,300).raum(.25).ende(.55)},
  schade:function(){return new Spur(1.6).stab(0,392,.6,.2).stab(.17,349.23,.6,.2).stab(.34,293.66,.7,.36).raum(.45).ende(.28)},
  sieg:function(){
    var s=new Spur(2.9);[392,523.25,659.25,783.99].forEach(function(f,i){s.stab(i*.1,f,.55,.22)});
    [523.25,659.25,783.99,1046.5].forEach(function(f){s.stab(.46,f,.42,.55)});s.stab(.62,1318.5,.24,.4).stab(.74,1567.98,.2,.5).schlag(.46,.5,130,65,.12);
    return s.raum(.5).ende(.4);
  },
  zahl:function(){return new Spur(.5).stab(0,440,.8,.09).raum(.2).ende(.3)},
  start:function(){return new Spur(1.2).stab(0,880,.7,.26).stab(0,659.25,.4,.2).raum(.35).ende(.34)},
  ruf:function(){return new Spur(1.8).stab(0,659.25,.6,.24).stab(.13,880,.6,.24).stab(.26,1108.73,.7,.42).raum(.45).ende(.34)},
  frei:function(){return new Spur(1.2).stab(0,587.33,.5,.14).stab(.05,783.99,.5,.16).stab(.1,1174.66,.6,.26).raum(.4).ende(.26)}
};
/* Treffer auf dem Zielstapel: jeder weitere klingt eine Stufe höher */
var LEITER=[392,440,523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5];
LEITER.forEach(function(f,i){BAU['ziel'+i]=function(){return new Spur(1).stab(0,f,.8,.17).stab(.012,f*1.5,.26,.12).papier(0,.7,.008,4800,700).raum(.3).ende(.3)}});

/* ---------- Abspielen ---------- */
function auf(){
  if(!ctx){
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    /* laufende Musik auf dem Handy nicht anhalten */
    try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
    try{ctx=new C()}catch(e){return null}
    raus=ctx.createGain();raus.gain.value=.9;var d=ctx.createDynamicsCompressor();d.threshold.value=-10;d.ratio.value=5;d.attack.value=.002;d.release.value=.12;raus.connect(d);d.connect(ctx.destination);
  }
  if(ctx.state!=='running'&&!document.hidden){try{var p=ctx.resume();if(p&&p.catch)p.catch(function(){})}catch(e){}}
  return ctx;
}
function hole(n){
  if(!fertig[n]&&BAU[n]&&ctx){var a=BAU[n](),b=ctx.createBuffer(1,a.length,SR);b.getChannelData(0).set(a);fertig[n]=b}
  return fertig[n];
}
/* in ruhigen Momenten alles vorbereiten, damit beim ersten Mal nichts hakt */
var warte=null;
function vorbereiten(){
  if(warte||!ctx)return;warte=Object.keys(BAU);
  (function eins(){var n=warte.shift();if(!n)return;hole(n);setTimeout(eins,30)})();
}
/* o.laut 0..1, o.hoch Tonhöhe, o.nach Sekunden später, o.links -1..1 */
function spiel(n,o){
  if(aus||document.hidden)return;o=o||{};if(!auf()||ctx.state!=='running')return;
  var jetzt=performance.now()+(o.nach||0)*1000;if(zuletzt[n]&&Math.abs(jetzt-zuletzt[n])<14)return;zuletzt[n]=jetzt;
  try{
    var b=hole(n);if(!b)return;var q=ctx.createBufferSource(),g=ctx.createGain();q.buffer=b;
    q.playbackRate.value=(o.hoch||1)*(/^(karte|gib|nimm|dreh|schub)$/.test(n)?.93+Math.random()*.14:1);
    g.gain.value=(o.laut===undefined?1:o.laut);q.connect(g);
    if(o.links&&ctx.createStereoPanner){var p=ctx.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,o.links));g.connect(p);p.connect(raus)}else g.connect(raus);
    q.start(ctx.currentTime+(o.nach||0));
  }catch(e){}
}
['pointerdown','pointerup','touchend','click','keydown'].forEach(function(e){window.addEventListener(e,function(){if(!aus){auf();vorbereiten()}},{capture:true,passive:true})});
document.addEventListener('visibilitychange',function(){if(ctx&&document.hidden){try{ctx.suspend()}catch(e){}}else if(ctx&&!aus)auf()});
/* Jeder Knopf klickt leise. Knöpfe mit eigenem Klang tragen data-stumm. */
document.addEventListener('click',function(e){var k=e.target.closest&&e.target.closest('button,a,[role=button].kn');if(k&&!k.disabled&&!k.closest('[data-stumm]'))spiel('tipp')},true);

/* ---------- Schalter ---------- */
var AN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z" fill="currentColor"/><path class="w" d="M16 9a4.4 4.4 0 010 6M18.6 6.4a8 8 0 010 11.2"/></svg>';
var AUS=AN.replace(/<path class="w"[^>]*>/,'<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>');
function malen(){document.querySelectorAll('.tonk').forEach(function(k){k.innerHTML=aus?AUS:AN;k.setAttribute('aria-label',aus?'Ton einschalten':'Ton ausschalten');k.setAttribute('aria-pressed',String(!aus))})}
function stelle(a){aus=!!a;try{localStorage.setItem('ton_aus',aus?'1':'0')}catch(e){}malen();window.dispatchEvent(new Event('ton'));if(!aus){auf();vorbereiten();setTimeout(function(){spiel('gut',{laut:.7})},60)}}
document.addEventListener('click',function(e){var k=e.target.closest&&e.target.closest('.tonk');if(k)stelle(!aus)});
document.head.insertAdjacentHTML('beforeend','<style>.tonk{display:grid;place-items:center}.tonk svg{width:19px;height:19px;display:block}</style>');
return{spiel:spiel,malen:malen,stelle:stelle,aus:function(){return aus},auf:auf,BAU:BAU,LEITER:LEITER,SR:SR};
})();
