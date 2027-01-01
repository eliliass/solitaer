/* Zusammen spielen ohne Internet: die Handys verbinden sich direkt (WebRTC im selben WLAN oder Hotspot).
   nah.html hält die Verbindungen und zeigt die normalen Seiten in einem Rahmen. Dort ersetzt Nah.fuer(window)
   die Online-Verbindung (supabase.js) mit denselben Aufrufen: channel, on, subscribe, send, track, presenceState.
   Stern: das Handy, das die Runde eröffnet, reicht alles an die anderen weiter.
   Zum Kennenlernen scannt jeder einmal den QR-Code des anderen, einen Server gibt es nicht. */
var Nah=(function(){
var MARKE='SPA1',PULS=2000,TOT=9000,STUECK=12000,MAX=7;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function rnd(n){var a='abcdefghjkmnpqrstuvwxyz23456789',s='',i;for(i=0;i<n;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
var ich=ls('tar_id')||rnd(10);ls('tar_id',ich);
var chef=false,links={},hoerer={};
function melde(was,a,b){if(hoerer[was])hoerer[was](a,b)}

/* ---------- QR-Inhalt: nur das Nötigste aus dem SDP ---------- */
function packe(pc){
  var s=pc.localDescription.sdp;
  function z(n){var m=s.match(new RegExp('^a='+n+':(.*)$','m'));return m?m[1].trim():''}
  var fp=z('fingerprint').replace(/^sha-256 /i,'').split(':').map(function(h){return String.fromCharCode(parseInt(h,16))}).join('');
  var v4=[],v6=[];
  (s.match(/^a=candidate:.*$/gm)||[]).forEach(function(l){
    var t=l.split(' ');if(t[2].toLowerCase()!=='udp'||t[7]!=='host')return;
    (t[4].indexOf(':')>=0?v6:v4).push(t[4]+' '+t[5]);
  });
  return[z('ice-ufrag'),z('ice-pwd'),btoa(fp),z('mid')||'0',v4.slice(0,4).concat(v6.slice(0,2)).join(',')];
}
/* mit: Adressen gleich mitgeben. Ohne fängt die Gegenseite noch nicht an zu suchen (Ersatzverbindung) */
function entpacke(typ,a){
  var fp=atob(a[2]).split('').map(function(c){return('0'+c.charCodeAt(0).toString(16)).slice(-2).toUpperCase()}).join(':');
  return{type:typ,sdp:['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE '+a[3],'m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',
    'a=ice-ufrag:'+a[0],'a=ice-pwd:'+a[1],'a=fingerprint:sha-256 '+fp,'a=setup:'+(typ==='offer'?'actpass':'active'),'a=mid:'+a[3],'a=sctp-port:5000','a=max-message-size:262144',''].join('\r\n')};
}
function adressen(t){return String(t||'').split(',').filter(Boolean).map(function(x){return x.split(' ')})}
/* Adressen der Gegenseite, dazu eine Vermutung: Macht ein iPhone den Hotspot, nennt Safari dort dessen Hotspot-Adresse nicht.
   Der Hotspot ist aber immer die .1 im eigenen Netz. Falsche Vermutungen schaden nicht, sie antworten nur nie. */
function ziele(l){
  var da={},r=[];function dazu(ip,port){if(!port||ip==='0.0.0.0'||da[ip+port])return;da[ip+port]=1;r.push([ip,port])}
  var andere=adressen(l.fern[4]);andere.forEach(function(a){dazu(a[0],a[1])});
  adressen(packe(l.pc)[4]).forEach(function(m){
    var n=/^((?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\..*)\.(\d+)$/.exec(m[0]);
    if(n&&n[2]!=='1')andere.forEach(function(a){if(a[0].indexOf(':')<0)dazu(n[1]+'.1',a[1])});
  });
  return r;
}
/* Anklopfen, bis es steht: der andere hat vielleicht noch gar nicht gescannt oder ist gerade erst aufgewacht */
function klopfe(l){
  clearInterval(l.klopf);
  function einmal(){
    if(l.offen||l.zu){clearInterval(l.klopf);return}
    ziele(l).forEach(function(z,i){
      var c='candidate:'+(i+1)+' 1 udp '+(2113937151-i)+' '+z[0]+' '+z[1]+' typ host';
      l.pc.addIceCandidate({candidate:c,sdpMid:l.fern[3],sdpMLineIndex:0}).catch(function(){});
    });
  }
  einmal();l.klopf=setInterval(einmal,2500);
}
function neuerPc(){return new RTCPeerConnection({iceServers:[]})}
function gesammelt(pc){
  return new Promise(function(ok){
    if(pc.iceGatheringState==='complete')return ok();
    var t=setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',function(){if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}});
  });
}
function angebot(){
  var pc=neuerPc(),dc=pc.createDataChannel('s');
  return pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){return gesammelt(pc)}).then(function(){return{pc:pc,dc:dc,a:packe(pc)}});
}
function antwort(fern){
  var pc=neuerPc(),l={pc:pc,dc:null,fern:fern};
  pc.ondatachannel=function(e){l.dc=e.channel;if(l.fertig)l.fertig()};
  return pc.setRemoteDescription(entpacke('offer',fern)).then(function(){return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(function(){return gesammelt(pc)}).then(function(){l.a=packe(pc);return l});
}

/* ---------- Eine Verbindung ---------- */
function horche(l){
  var dc=l.dc,puffer='';
  function auf(){if(l.dc!==dc||l.offen||l.zu)return;l.offen=true;l.puls=Date.now();clearInterval(l.klopf);offen(l)}
  dc.onmessage=function(e){
    if(l.dc!==dc)return;l.puls=Date.now();if(!l.offen)auf();
    puffer+=e.data.slice(1);if(e.data[0]==='+')return;
    var m;try{m=JSON.parse(puffer)}catch(x){}puffer='';if(m)empfange(l,m);
  };
  dc.onopen=auf;dc.onclose=function(){if(l.dc===dc&&l.offen)abgerissen(l)};
  if(dc.readyState==='open')auf();
}
/* lange Nachrichten (Profilbilder) in Stücken, + heißt: es kommt noch was */
function schick(l,m){
  if(!l.offen||!l.dc||l.dc.readyState!=='open')return;var s=typeof m==='string'?m:JSON.stringify(m),i=0;
  try{do{var t=s.substr(i,STUECK);i+=STUECK;l.dc.send((i<s.length?'+':'.')+t)}while(i<s.length)}catch(e){}
}
function alle(m,ausser){var s=JSON.stringify(m);Object.keys(links).forEach(function(k){if(links[k]!==ausser)schick(links[k],s)})}
function schliesse(l){
  l.zu=true;l.offen=false;clearInterval(l.klopf);try{l.pc.close()}catch(e){}if(l.ersatz)try{l.ersatz.pc.close()}catch(e){}l.ersatz=null;
}
function offen(l){
  var alt=links[l.id];if(alt&&alt!==l)schliesse(alt);links[l.id]=l;l.weg=0;
  schick(l,{t:'hallo',id:ich,n:name()});
  if(chef){schick(l,{t:'alle',p:P});leuteSagen()}
  /* eigene Anwesenheit noch einmal nennen */
  kanaele.forEach(function(k){if(k.hier)schick(l,{t:'p',c:k.name,k:k.key,d:k.hier,v:ich})});
  if(chef)ersatzAnbieten(l);
  melde('da',l);kanaele.forEach(function(k){k.melde()});
}
/* Ersatz: eine zweite, fertig ausgehandelte Verbindung ohne Adressen. War ein Handy gesperrt, übernimmt sie ohne neues Scannen */
function ersatzAnbieten(l){
  if(l.ersatz){try{l.ersatz.pc.close()}catch(e){}l.ersatz=null}
  angebot().then(function(a){if(l.zu||!l.offen){a.pc.close();return}l.ersatz={pc:a.pc,dc:a.dc};schick(l,{t:'ersatz',o:a.a})}).catch(function(){});
}
function abgerissen(l){
  if(l.zu||!l.offen)return;l.offen=false;l.weg=Date.now();var e=l.ersatz;l.ersatz=null;
  try{l.pc.close()}catch(x){}
  if(chef)vergiss(l.id);
  if(e&&e.fern){l.pc=e.pc;l.dc=e.dc;l.fern=e.fern;l.fertig=function(){horche(l)};e.fertig=function(){l.dc=e.dc;l.fertig()};if(l.dc)horche(l);klopfe(l)}
  else if(e)try{e.pc.close()}catch(x){}
  melde('weg',l);if(chef)leuteSagen();
}
function empfange(l,m){
  if(m.t==='ping')return;
  if(m.t==='hallo'){l.name=sauber(m.n)||l.name;melde('leute');return}
  if(m.t==='ersatz'){
    if(m.o&&!chef)antwort(m.o).then(function(a){
      /* die Leitung dieser Ersatzverbindung kommt erst, wenn sie gebraucht wird */
      if(l.zu){a.pc.close();return}if(l.ersatz)try{l.ersatz.pc.close()}catch(e){}l.ersatz=a;schick(l,{t:'ersatz',a:a.a});
    }).catch(function(){});
    if(m.a&&chef&&l.ersatz){var e=l.ersatz;e.pc.setRemoteDescription(entpacke('answer',m.a)).then(function(){e.fern=m.a}).catch(function(){})}
    return;
  }
  if(m.t==='tschuess'){if(chef){schliesse(l);delete links[l.id];vergiss(l.id);melde('leute');leuteSagen()}return}
  if(m.t==='ende'){if(!chef){schliesse(l);links={};melde('ende',l)}return}
  if(m.t==='leute'){if(!chef){andere=m.l;melde('leute')}return}
  if(m.t==='alle'){if(!chef){P=m.p||{};kanaele.forEach(function(k){if(k.hier)merke(k.name,k.key,k.hier,ich)});kanaele.forEach(function(k){k.sync()})}return}
  if(m.t!=='m'&&m.t!=='p')return;
  if(chef)alle(m,l);
  if(m.t==='p')anwesend(m.c,m.k,m.d,chef?l.id:m.v);
  else kanaele.slice().forEach(function(k){if(k.name===m.c)k.kommt('broadcast',m.e,{type:'broadcast',event:m.e,payload:m.p})});
}
/* Puls: kommt neun Sekunden nichts, ist die Leitung tot. War dieses Handy selbst eingeschlafen, erst neu hinhören */
var takt=Date.now();
setInterval(function(){
  var j=Date.now(),schlief=j-takt>PULS*2.5;takt=j;
  Object.keys(links).forEach(function(k){var l=links[k];if(!l.offen)return;if(schlief)l.puls=Math.max(l.puls,j-TOT+PULS*2);schick(l,{t:'ping'});if(j-l.puls>TOT)abgerissen(l)});
},PULS);

/* ---------- Ersatz für supabase.js ---------- */
var P={},kanaele=[],andere=[];
function merke(c,k,d,v){var t=P[c]=P[c]||{},neu=!t[k];if(d)t[k]={d:d,v:v};else delete t[k];return neu&&!!d}
function anwesend(c,k,d,v){var neu=merke(c,k,d,v);kanaele.slice().forEach(function(x){if(x.name!==c)return;x.sync();if(neu)x.kommt('presence','join',{key:k})})}
/* alles streichen, was ein Handy angemeldet hatte */
function vergiss(id){Object.keys(P).forEach(function(c){Object.keys(P[c]).forEach(function(k){if(P[c][k].v===id){alle({t:'p',c:c,k:k,d:null});anwesend(c,k,null)}})})}
function fuer(win){
  /* neue Seite im Rahmen: die Kanäle der alten sind weg */
  kanaele.slice().forEach(function(k){k.ende()});
  var lies=win.JSON.parse.bind(win.JSON);
  function kanal(n,o){
    var h=[],rueck=null,c=o&&o.config||{},k={name:n,key:c.presence&&c.presence.key||rnd(8),hier:null,da:false};
    k.kommt=function(typ,ev,m){if(!k.da)return;var s=JSON.stringify(m);h.slice().forEach(function(x){if(x[0]===typ&&x[1]===ev)try{x[2](lies(s))}catch(e){setTimeout(function(){throw e})}})};
    k.sync=function(){k.kommt('presence','sync',{})};
    k.melde=function(){if(k.da&&rueck)try{rueck('SUBSCRIBED')}catch(e){setTimeout(function(){throw e})}};
    k.ende=function(){k.da=false;kanaele=kanaele.filter(function(x){return x!==k});if(k.hier){k.hier=null;alle({t:'p',c:n,k:k.key,d:null});anwesend(n,k.key,null)}};
    k.ch={state:'joined',
      on:function(typ,f,cb){h.push([typ,f.event,cb]);return k.ch},
      subscribe:function(cb){rueck=cb;setTimeout(function(){if(kanaele.indexOf(k)<0)return;k.da=true;k.melde();if(P[n])k.sync()},0);return k.ch},
      send:function(m){if(k.da)alle({t:'m',c:n,e:m.event,p:m.payload});return Promise.resolve('ok')},
      track:function(d){k.hier=JSON.parse(JSON.stringify(d));alle({t:'p',c:n,k:k.key,d:k.hier,v:ich});anwesend(n,k.key,k.hier,ich);return Promise.resolve('ok')},
      presenceState:function(){var r={},t=P[n]||{};Object.keys(t).forEach(function(x){r[x]=[t[x].d]});return lies(JSON.stringify(r))},
      unsubscribe:function(){k.ende()}};
    kanaele.push(k);return k.ch;
  }
  win.addEventListener('pagehide',function(){kanaele.slice().forEach(function(k){k.ende()})});
  return{createClient:function(){return{channel:kanal,removeChannel:function(c){kanaele.slice().forEach(function(k){if(k.ch===c)k.ende()})}}}};
}

/* ---------- Kennenlernen ---------- */
function sauber(s){return String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}
function name(){return sauber(ls('sol_nick'))||'Spieler'}
var A=null;
/* Gastgeber: neuer Code für den Nächsten */
function einladen(code){
  chef=true;if(A){try{A.pc.close()}catch(e){}A=null}
  return angebot().then(function(a){A=a;return[MARKE,'O'].concat(a.a,[code,encodeURIComponent(name())]).join('|')});
}
function lies(text){
  var t=String(text).split('|');if(t[0]!==MARKE)return null;
  if(t[1]==='O'&&t.length===9)return{art:'O',a:t.slice(2,7),code:t[7],name:namen(t[8])};
  if(t[1]==='A'&&t.length===10)return{art:'A',zu:t[2],a:t.slice(3,8),id:t[8].replace(/[^a-z0-9]/gi,'').slice(0,20),name:namen(t[9])};
  return null;
}
function namen(s){try{return sauber(decodeURIComponent(s))||'Spieler'}catch(e){return'Spieler'}}
/* Gastgeber hat die Antwort gescannt. Gibt die Verbindung zurück, 'da' meldet, wenn sie steht */
function annehmen(q){
  if(!A||q.zu!==A.a[0])return null;
  if(Object.keys(links).length>=MAX&&!links[q.id])return null;
  var l={id:q.id,name:q.name,pc:A.pc,dc:A.dc,fern:q.a,offen:false};A=null;
  horche(l);l.pc.setRemoteDescription(entpacke('answer',q.a)).then(function(){klopfe(l)},function(){});
  return l;
}
/* Gast hat den Code des Gastgebers gescannt */
function beitreten(q){
  chef=false;
  return antwort(q.a).then(function(a){
    Object.keys(links).forEach(function(k){schliesse(links[k])});links={};
    var l={id:'chef',name:q.name,pc:a.pc,dc:a.dc,fern:q.a,offen:false};
    a.fertig=function(){l.dc=a.dc;horche(l)};if(a.dc)horche(l);klopfe(l);
    l.text=[MARKE,'A',q.a[0]].concat(a.a,[ich,encodeURIComponent(name())]).join('|');
    return l;
  });
}
function leuteSagen(){alle({t:'leute',l:[name()].concat(Object.keys(links).filter(function(k){return links[k].offen}).map(function(k){return links[k].name}))})}
function leute(){return chef?Object.keys(links).map(function(k){return{id:k,name:links[k].name,da:links[k].offen}}):andere.map(function(n){return{name:n,da:true}})}
function beenden(){alle({t:chef?'ende':'tschuess'});return new Promise(function(ok){setTimeout(function(){Object.keys(links).forEach(function(k){schliesse(links[k])});links={};ok()},300)})}
return{fuer:fuer,einladen:einladen,lies:lies,annehmen:annehmen,beitreten:beitreten,leute:leute,beenden:beenden,schliesse:schliesse,
  an:function(was,f){hoerer[was]=f},eigene:function(l){return adressen(packe(l.pc)[4]).map(function(a){return a[0]})},fremde:function(l){return adressen(l.fern[4]).map(function(a){return a[0]})},ich:ich,voll:function(){return Object.keys(links).length>=MAX}};
})();
