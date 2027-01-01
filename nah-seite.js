/* Bedienung von nah.html: Runde eröffnen, mitmachen, Codes zeigen und scannen, der Rahmen mit den Spielen */
(function(){
function $(i){return document.getElementById(i)}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function json(k){try{return JSON.parse(ls(k)||'null')}catch(e){return null}}
function sauber(s){return String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}
function esc(s){return String(s).replace(/[<>&"]/g,'')}
var rahmen=$('rahmen'),seite=$('seite'),blick='start',rolle=null,code=null,laeuft=false;

function zeige(b){
  blick=b;[].forEach.call(seite.querySelectorAll('.blick'),function(s){s.hidden=s.id!=='b-'+b});seite.hidden=false;seite.scrollTop=0;
  $('zurueck').hidden=b==='text';$('zurueck').textContent=laeuft?'‹ Spiel':'‹ Zurück';
  var s=$('b-'+b);if(!Weich.RM)[].forEach.call(s.children,function(k,i){if(k.animate)k.animate([{opacity:0,translate:'0 16px'},{opacity:getComputedStyle(k).opacity,translate:'none'}],{duration:420,delay:i*25,easing:Weich.kurve(),fill:'backwards'})});
}
function zumSpiel(){kameraAus();seite.hidden=true}
function text(a,b,c,f){kameraAus();$('t1').textContent=a;$('t2').textContent=b;$('t3').textContent=c;$('t3').onclick=f;zeige('text')}

/* ---------- Kamera und Scannen ---------- */
var strom=null,video=null,leser=null,lauf=0;
function kamera(box,f){
  kameraAus();var nr=++lauf;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.RTCPeerConnection){text('Das geht hier nicht','Dieser Browser kann keine Kamera öffnen. Nimm Safari oder Chrome.','Zurück',heim);return Promise.reject()}
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}).then(function(s){
    if(nr!==lauf){s.getTracks().forEach(function(t){t.stop()});throw 0}
    strom=s;video=document.createElement('video');video.muted=true;video.autoplay=true;video.setAttribute('playsinline','');video.srcObject=s;box.textContent='';box.appendChild(video);
    var p=video.play();if(p)p.catch(function(){});
    var c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),G=480;c.width=c.height=G;
    leser=setInterval(function(){
      if(!video||video.readyState<2||document.hidden)return;
      var b=video.videoWidth,h=video.videoHeight,k=Math.min(b,h);if(!k)return;
      x.drawImage(video,(b-k)/2,(h-k)/2,k,k,0,0,G,G);
      var r=null;try{r=jsQR(x.getImageData(0,0,G,G).data,G,G,{inversionAttempts:'dontInvert'})}catch(e){}
      if(r&&r.data){var q=Nah.lies(r.data);if(q&&f(q)){box.classList.add('treffer');if(navigator.vibrate)navigator.vibrate(30);setTimeout(function(){box.classList.remove('treffer')},500)}}
    },140);
  },function(e){if(nr!==lauf)throw e;text('Die Kamera fehlt','Ohne Kamera können sich die Handys nicht finden. Erlaube sie in den Einstellungen deines Handys für diese App oder den Browser.','Nochmal versuchen',function(){rolle==='gast'?mitmachen():oeffnen()});throw e});
}
function kameraAus(){lauf++;clearInterval(leser);if(strom)strom.getTracks().forEach(function(t){t.stop()});strom=null;if(video)video.remove();video=null}
function male(box,t){
  var q=qrcode(0,'L');q.addData(t);q.make();var n=q.getModuleCount(),d='',i,j;
  for(i=0;i<n;i++)for(j=0;j<n;j++)if(q.isDark(i,j)){var b=1;while(j+b<n&&q.isDark(i,j+b))b++;d+='M'+j+' '+i+'h'+b+'v1h-'+b+'z';j+=b-1}
  box.innerHTML='<svg viewBox="-1 -1 '+(n+2)+' '+(n+2)+'" shape-rendering="crispEdges"><path fill="#111" d="'+d+'"/></svg>';box.dataset.text=t;
}
function hilfe(box,l){
  box.innerHTML='<b>Sie finden sich noch nicht.</b><ul><li>Sind beide im selben WLAN oder Hotspot?</li><li>Wer im WLAN des anderen ist: Flugmodus an, dann WLAN wieder an.</li><li>Lasst ein anderes Handy den Hotspot machen, am besten Android oder eins, das nicht mitspielt.</li><li>WLAN im Zug, Hotel oder in der Schule sperrt das oft.</li></ul><small>'+esc('Dieses Handy: '+(Nah.eigene(l).join(', ')||'keine Adresse')+' · Anderes: '+(Nah.fremde(l).join(', ')||'keine Adresse'))+'</small>';
  box.hidden=false;
}

/* ---------- Gastgeber ---------- */
var wartet=null,hilfT=null;
function raeume(alles){
  /* alte Spielstände unter diesem Code weg, sonst landet man in einer fremden Partie */
  try{Object.keys(localStorage).forEach(function(k){if(k.slice(-5)==='_'+code&&/_(state|host|online)_\d{4}$/.test(k))localStorage.removeItem(k)})}catch(e){}
  if(alles){ls('nah',null);ls('team',null);ls('team_pick',null);ls('team_seen',null)}
}
function oeffnen(){
  rolle='chef';
  if(!code){
    /* war die App kurz zu, geht dieselbe Runde weiter */
    var a=json('nah');if(a&&a.code&&Date.now()-a.t<3*36e5)code=a.code;
    else{code=String(1000+Math.floor(Math.random()*9000));raeume();ls('team_pick',null)}
    ls('team',JSON.stringify({code:code,lead:true,j:Date.now(),l:Date.now(),nah:1}));
  }
  ls('nah',JSON.stringify({code:code,t:Date.now()}));
  zeige('chef');leute();
  kamera($('k1'),gescannt).then(naechster,function(){});
}
function naechster(){
  wartet=null;clearTimeout(hilfT);$('h1').hidden=true;$('s2').textContent='Danach hältst du dein Handy über seinen Code.';
  if(Nah.voll()){$('qr1').textContent='';$('s2').textContent='Mehr als acht passen nicht an den Tisch.';return}
  return Nah.einladen(code).then(function(t){male($('qr1'),t)});
}
function gescannt(q){
  if(q.art!=='A'||wartet)return false;
  var l=Nah.annehmen(q);if(!l){$('s2').textContent='Das ist ein alter Code. Lass ihn deinen neuen scannen.';return false}
  wartet=l;$('s2').textContent='Verbinde mit '+l.name+' …';if(window.Ton)Ton.spiel('gut');
  clearTimeout(hilfT);hilfT=setTimeout(function(){
    if(wartet!==l||l.offen)return;hilfe($('h1'),l);$('s2').textContent='Klappt es nicht, scannt beide noch einmal.';
    wartet=null;Nah.einladen(code).then(function(t){if(!l.offen)male($('qr1'),t)});
  },14000);
  return true;
}
function leute(){
  var l=Nah.leute(),h;
  if(rolle==='chef'){h='<span><i>'+esc(ich()[0].toUpperCase())+'</i>'+esc(ich())+'</span>'+l.map(function(p){return'<span class="'+(p.da?'':'weg')+'"><i>'+esc((p.name||'?')[0].toUpperCase())+'</i>'+esc(p.name)+'</span>'}).join('');$('leute').innerHTML=h;
    var da=l.some(function(p){return p.da});$('los').disabled=!da&&!laeuft;$('los').textContent=laeuft?'Weiterspielen':'Los geht’s'}
  else $('leute2').innerHTML=l.map(function(p){return'<span><i>'+esc((p.name||'?')[0].toUpperCase())+'</i>'+esc(p.name)+'</span>'}).join('');
}
function ich(){return sauber(ls('sol_nick'))||'Spieler'}

/* ---------- Gast ---------- */
function mitmachen(){
  rolle='gast';zeige('scan');$('s3').textContent='';
  kamera($('k2'),function(q){
    if(q.art!=='O'){$('s3').textContent='Das ist der Code eines Mitspielers. Gesucht ist das Handy, das die Runde eröffnet hat.';return false}
    setTimeout(function(){antworte(q)},0);return true;
  }).catch(function(){});
}
function antworte(q){
  kameraAus();
  Nah.beitreten(q).then(function(l){
    code=/^\d{4}$/.test(q.code)?q.code:null;wartet=l;
    $('z1').textContent='Jetzt ist '+q.name+' dran';$('z2').textContent=q.name+' hält die Kamera über diesen Code. Dann geht es von selbst weiter.';
    male($('qr2'),l.text);$('h2').hidden=true;zeige('zeig');
    clearTimeout(hilfT);hilfT=setTimeout(function(){if(wartet===l&&!l.offen&&blick==='zeig')hilfe($('h2'),l)},40000);
  }).catch(function(){text('Das hat nicht geklappt','Scanne den Code noch einmal.','Nochmal',mitmachen)});
}

/* ---------- Rahmen ---------- */
function spieleZeigen(){
  if(!laeuft){laeuft=true;rahmen.hidden=false;rahmen.src='index.html'}
  zumSpiel();wach();
}
/* Manche Browser geben dem Rahmen den Rand für Kamera und Balken nicht weiter: dann rückt er selbst ein */
function rand(d,w){var e=d.createElement('div');e.style.cssText='position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';d.documentElement.appendChild(e);var s=w.getComputedStyle(e),r=[parseFloat(s.paddingTop)||0,parseFloat(s.paddingBottom)||0];e.remove();return r}
rahmen.addEventListener('load',function(){try{
  var a=rand(document,window),b=rand(rahmen.contentDocument,rahmen.contentWindow),o=b[0]?0:a[0],u=b[1]?0:a[1];
  rahmen.style.top=o+'px';rahmen.style.height='calc(100% - '+(o+u)+'px)';
}catch(e){}});
var wl=null;function wach(){if(document.hidden||!laeuft||!navigator.wakeLock||wl&&!wl.released)return;navigator.wakeLock.request('screen').then(function(w){wl=w},function(){})}
document.addEventListener('visibilitychange',wach);

/* ---------- Meldungen ---------- */
var meldT=null;
function melde(t,knopf,f){
  var m=$('meld'),b=m.querySelector('button');clearTimeout(meldT);m.querySelector('span').textContent=t;b.hidden=!knopf;b.textContent=knopf||'';b.onclick=function(){m.hidden=true;f()};
  m.hidden=false;if(m.animate&&!Weich.RM)m.animate([{translate:'0 -20px',opacity:0},{translate:'none',opacity:1}],{duration:360,easing:Weich.kurve()});
  if(!knopf)meldT=setTimeout(function(){m.hidden=true},2600);
}
Nah.an('da',function(l){
  clearTimeout(l.wegT);$('meld').hidden=true;
  if(rolle==='chef'){
    melde(l.name+' ist dabei');if(window.Ton)Ton.spiel('gut');leute();
    if(wartet===l||!wartet&&blick==='chef'&&!seite.hidden&&strom)naechster();
    return;
  }
  wartet=null;clearTimeout(hilfT);
  if(!laeuft){ls('team',JSON.stringify({code:code,lead:false,j:Date.now(),nah:1}));ls('team_pick',null);ls('team_seen',null);raeume()}
  spieleZeigen();melde('Verbunden mit '+l.name);
});
Nah.an('weg',function(l){
  leute();
  /* meist ist nur ein Handy gesperrt, dann kommt es von selbst wieder */
  l.wegT=setTimeout(function(){if(l.offen||l.zu)return;melde(l.name+' ist weg','Neu verbinden',function(){rolle==='chef'?oeffnen():mitmachen()})},rolle==='chef'?30000:12000);
});
Nah.an('leute',leute);
Nah.an('ende',function(l){raeume(true);rahmen.hidden=true;rahmen.src='about:blank';$('meld').hidden=true;text('Das war’s',l.name+' hat die Runde beendet.','Zu den Spielen',heim)});

/* ---------- Knöpfe ---------- */
function heim(){location.replace('index.html')}
function schluss(){kameraAus();Nah.beenden().then(function(){raeume(true);heim()})}
$('name').value=sauber(ls('sol_nick'));$('name').oninput=function(){ls('sol_nick',sauber(this.value)||null)};
$('auf').onclick=oeffnen;$('mit').onclick=mitmachen;$('los').onclick=spieleZeigen;$('ende').onclick=schluss;$('raus').onclick=schluss;$('weiter').onclick=zumSpiel;$('neu').onclick=mitmachen;
$('zurueck').onclick=function(){
  clearTimeout(hilfT);if(laeuft){zumSpiel();return}
  if(blick==='start'){heim();return}
  if(rolle==='chef'&&Nah.leute().length){schluss();return}
  kameraAus();if(rolle==='chef')raeume(true);code=null;zeige('start');
};
/* Aus dem Spiel heraus (team.js): wer ist da, noch jemanden dazuholen */
Nah.oeffnen=function(){$('meld').hidden=true;if(rolle==='chef')oeffnen();else{leute();zeige('gast')}};

/* ---------- Liegt alles auf dem Handy? ---------- */
var nachT=null;
function pruefe(){
  var c=navigator.serviceWorker&&navigator.serviceWorker.controller,b=$('bereit');
  if(!navigator.serviceWorker){b.textContent='';return}
  if(!c){b.textContent='Lade die Spiele auf dein Handy …';return}
  var k=new MessageChannel();k.port1.onmessage=function(e){
    var f=e.data.fehlt,n=e.data.alle;
    b.textContent=!f?'Alle Spiele liegen auf diesem Handy.':'Lade die Spiele auf dein Handy … '+Math.floor((n-f)/n*100)+' %. Dafür brauchst du einmal Internet.';
    clearTimeout(nachT);if(f&&blick==='start')nachT=setTimeout(pruefe,1500);
  };
  c.postMessage({t:'bereit'},[k.port2]);
}
if(navigator.serviceWorker){navigator.serviceWorker.register('sw.js').catch(function(){});navigator.serviceWorker.addEventListener('controllerchange',pruefe)}
pruefe();zeige('start');
})();
