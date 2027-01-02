/* Gemeinsame Grundlage der Partyspiele: Verbindung für bis zu 8 Leute, Vorraum, Szenenwechsel.
   Das Spiel meldet sich mit SPIEL an: name, kanal, pre, min, cfg, lobby(v,opt), bau(G,v), stand(G,v), nach(G,v), badge(G). Regeln: neu, act, pruefe, zeit. */
var app=document.getElementById('app'),qs=new URLSearchParams(location.search),MAX=8;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function rnd(n){var a='abcdefghjkmnpqrstuvwxyz23456789',s='',i;for(i=0;i<n;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
var room=(qs.get('raum')||'').replace(/[^a-z0-9]/g,'').slice(0,12);
if(!room){room=ls(SPIEL.pre+'room')||rnd(8);ls(SPIEL.pre+'room',room);ls(SPIEL.pre+'host_'+room,'1');history.replaceState(null,'','?raum='+room)}
var isHost=ls(SPIEL.pre+'host_'+room)==='1',ICH=ls('tar_id')||rnd(10),me=ICH;ls('tar_id',ICH);
/* Mehrere an einem Handy: die weiteren heißen ICH~2, ICH~3 ... */
function hier(id){return id===ICH||isHost&&String(id).indexOf(ICH+'~')===0}
var online=SPIEL.min>1||!isHost||/^\d{4}$/.test(room)||ls(SPIEL.pre+'online_'+room)==='1';
function onlineGehen(){if(online)return;online=true;ls(SPIEL.pre+'online_'+room,'1');verbinde();render()}
function clean(s){return String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}
function esc(s){return String(s).replace(/[<>&"]/g,'')}
var nick=clean(ls('sol_nick'))||'Spieler';
function bildOk(s){return typeof s==='string'&&s.length<=40000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)}
var meinBild=(function(){try{var k=JSON.parse(ls('konto')||'null');return k&&bildOk(k.bild)?k.bild:null}catch(e){return null}})();
var BILDER={},H={spieler:[me],namen:{},bilder:{},cfg:JSON.parse(JSON.stringify(SPIEL.cfg)),G:null,ack:{},v:0},seen={},view=null,live=false,ch=null,uhrT=null,gone=false;
if(isHost){try{var s0=JSON.parse(ls(SPIEL.pre+'state_'+room)||'null');if(s0&&s0.spieler){H=s0;for(var c0 in SPIEL.cfg)if(H.cfg[c0]===undefined)H.cfg[c0]=SPIEL.cfg[c0]}}catch(e){}H.namen[me]=nick==='Spieler'&&(H.spieler||[]).some(function(i){return i.indexOf(me+'~')===0})?'Spieler 1':nick;BILDER=H.bilder=H.bilder||{};BILDER[me]=meinBild;H.spieler.forEach(function(i){seen[i]=Date.now()-12000})}
function hat(){var o={},k;for(k in BILDER)if(BILDER[k])o[k]=BILDER[k].length;return o}
function send(ev,p){if(live)ch.send({type:'broadcast',event:ev,payload:p})}
function present(id){return hier(id)||Date.now()-(seen[id]||0)<20000}
function aktiv(){return H.spieler.filter(present)}
function snapshot(){var w={};H.spieler.forEach(function(i){if(!present(i))w[i]=1});return{v:H.v,spieler:H.spieler,namen:H.namen,hat:hat(),cfg:H.cfg,G:H.G,weg:w,ack:H.ack,rest:H.G&&H.G.ende?Math.max(0,H.G.ende-Date.now()):0}}
function publish(){
  if(!isHost)return;H.v++;
  if(H.G)while(pruefe(H.G,aktiv(),H.spieler));
  ls(SPIEL.pre+'state_'+room,JSON.stringify(H));
  nimm(JSON.parse(JSON.stringify(snapshot())));send('view',view);plan();
}
var planNr=0;
function plan(){
  clearTimeout(uhrT);var G=H.G;var nr=++planNr;if(!isHost||!G||!G.ende)return;var n=G.n,K=SPIEL.kopf;
  if(K)K.denk(G);
  function um(){if(nr===planNr&&H.G===G&&G.n===n&&!gone){if(K&&K.warte(G,um))return;zeit(G);publish()}}
  uhrT=setTimeout(um,Math.max(50,G.ende-Date.now()));
}
/* neuer Stand vom Gastgeber (oder von mir selbst) */
var frist=0,fristN=null;
function nimm(n){
  var alt=view&&JSON.stringify([view.spieler,view.namen,view.hat,view.cfg,view.G,view.weg]),neu=JSON.stringify([n.spieler,n.namen,n.hat,n.cfg,n.G,n.weg]);
  view=n;var k=n.G?n.G.runde+'-'+n.G.n:null;if(k!==fristN){fristN=k;frist=n.rest?Date.now()+n.rest:0}
  if(alt!==neu)render();
}
function start(){
  if(SPIEL.sofort)aufstellen();else{if(aktiv().length<SPIEL.min)return;H.spieler=H.spieler.filter(present)}
  H.G=neu(H.cfg,H.spieler.slice(),H.alt);publish();
}
/* ---------- Brettspiele: ohne Vorraum, die Zahl kommt aus der gemerkten Wahl ---------- */
function fern(){return H.spieler.filter(function(i){return !hier(i)&&present(i)})}
function aufstellen(){
  var andere=fern(),w=Zahl.stand(SPIEL.pre,SPIEL.sitze),leute=[ICH],k;
  H.wahl=JSON.stringify(w);
  H.namen[ICH]=nick;
  var lobby=/^\d{4}$/.test(room)&&Zahl.wahl().lobby>1;
  var schon=(H.spieler||[]).filter(function(i){return String(i).indexOf(ICH+'~')===0}).length;
  var lokal=andere.length||lobby?Math.min(schon,w.menschen-1,SPIEL.sitze.max-1-andere.length):w.menschen-1;
  for(k=2;k<=lokal+1;k++){leute.push(ICH+'~'+k);H.namen[ICH+'~'+k]='Spieler '+k}
  if(leute.length>1&&nick==='Spieler')H.namen[ICH]='Spieler 1';
  H.spieler=leute.concat(andere);
  var m=H.spieler.length;
  H.cfg.stufe=w.stufe;H.cfg.bots=Zahl.klemme(w.bots,Math.max(0,SPIEL.sitze.min-m),Math.max(0,SPIEL.sitze.max-m));
  H.cfg.plaetze=Math.min(SPIEL.sitze.max,m+H.cfg.bots);
  for(k in w.opt)H.cfg[k]=w.opt[k];
}
function zugBlatt(){
  var b=document.querySelector('#tblatt:not(.geht) .zinhalt');if(!b||!view)return;
  var o={pre:SPIEL.pre,sitze:SPIEL.sitze,fern:isHost?fern().length:view.spieler.length-1,extra:SPIEL.optionen?SPIEL.optionen(view):''};
  b.innerHTML=(isHost?Zahl.blattHtml(o):'<small>Der Gastgeber stellt auf.</small>'+(o.extra||''))+
    (isHost?'<small>Gilt ab der nächsten Partie.</small><button class="go" data-neu="1">Neue Partie jetzt</button>':'')+'<button data-ein="1">Freunde einladen</button>';
  Zahl.blattBinde(b,o,zugBlatt);
  b.querySelectorAll('[data-k]').forEach(function(e){e.disabled=!isHost;e.onclick=function(){
    var x=e.dataset.v,n={},w=Zahl.stand(SPIEL.pre,SPIEL.sitze);n[e.dataset.k]=x==='true'?true:x==='false'?false:/^\d+$/.test(x)?+x:x;
    for(var k in w.opt)if(n[k]===undefined)n[k]=w.opt[k];
    Zahl.merke(SPIEL.pre,{opt:n,menschen:w.menschen,bots:w.bots});
    e.parentNode.querySelectorAll('[data-k]').forEach(function(a){a.classList.toggle('on',a===e)});
  }});
  var neuB=b.querySelector('[data-neu]'),ein=b.querySelector('[data-ein]');
  if(neuB)neuB.onclick=function(){Weich.weg(document.getElementById('tblatt'));H.alt=H.G||H.alt;H.G=null;start()};
  ein.onclick=function(){Weich.weg(document.getElementById('tblatt'));einladen(ein)};
}
function aufstellBlatt(){blatt(SPIEL.name,'<div class="zinhalt" style="display:contents"></div>');zugBlatt()}
function hostAct(id,a){
  if(H.spieler.indexOf(id)<0)return;var G=H.G,chef=hier(id);
  if(a.k){if(H.ack[id]===a.k)return;H.ack[id]=a.k}
  if(a.t==='nochmal'){if(G&&G.phase==='ende'&&a.n===G.n){H.alt=G;start()}else publish();return}
  if(a.t==='vorraum'){if(chef){if(SPIEL.sofort)aufstellBlatt();else{H.alt=G||H.alt;H.G=null;publish()}}return}
  if(!G)return;
  /* a.n = für welchen Schritt der Tipp gemeint war: zu spät Angekommenes zählt nicht */
  if(a.n===G.n)act(G,id,a,chef);publish();
}
/* Der Gastgeber bestätigt jede Aktion. Bleibt das aus (Funkloch), wird sie noch einmal geschickt */
var zaehl=0,neuest={};
function tu(a){
  if(!view||!view.G)return;a.n=view.G.n;a.k=rnd(6)+(++zaehl);if(isHost){hostAct(me,a);return}
  neuest[a.t]=a.k;var mal=0;(function los(){if(gone||neuest[a.t]!==a.k||mal++>6||(view&&view.ack&&view.ack[me]===a.k)||!view||!view.G||view.G.n!==a.n)return;send('act',{id:me,a:a});setTimeout(los,1300)})();
}
function hello(){
  var p={id:me,n:nick},h=view&&view.hat,k;
  if(meinBild&&(!h||h[me]!==meinBild.length))p.b=meinBild;
  for(k in h)if(!BILDER[k]||BILDER[k].length!==h[k])p.fehlt=1;
  send('hello',p);
}
var laedt=false,versuch=0;
function verbinde(){
  if(!online||ch)return;
  if(!window.supabase){
    if(laedt)return;laedt=true;var t=document.createElement('script');t.src='supabase.js?v=2121';
    t.onload=function(){laedt=false;verbinde()};t.onerror=function(){laedt=false;t.remove();setTimeout(verbinde,Math.min(15000,1500*++versuch))};document.head.appendChild(t);return;
  }
  ch=window.supabase.createClient('https://vunklfxqbhqsrdhwxoam.supabase.co','sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y',{auth:{persistSession:false}}).channel(SPIEL.kanal+'-'+room,{config:{broadcast:{self:false}}});
  ch.on('broadcast',{event:'hello'},function(m){
    if(!isHost)return;var p=m.payload,id=String(p.id).slice(0,20),war=present(id)&&H.spieler.indexOf(id)>=0,n=clean(p.n)||'Spieler',anders=H.namen[id]!==n,neuB=bildOk(p.b)&&BILDER[id]!==p.b;
    if(H.spieler.indexOf(id)<0){if(H.spieler.length>=MAX){var raus=H.spieler.filter(function(i){return !present(i)&&(!H.G||!H.G.dabei||H.G.dabei.indexOf(i)<0)})[0];if(!raus)return;H.spieler.splice(H.spieler.indexOf(raus),1)}H.spieler.push(id)}
    seen[id]=Date.now();H.namen[id]=n;if(neuB)BILDER[id]=p.b;
    if(neuB||p.fehlt)send('bilder',BILDER);
    /* noch nichts gezogen: die Partie wird mit allen neu aufgestellt, in der Reihenfolge des Beitritts */
    if(!war&&SPIEL.sofort&&H.G&&SPIEL.frisch(H.G)){H.G=null;start();return}
    /* der Gastgeber hat schon losgelegt, aber für den Neuen ist kein Platz frei: in den ersten Zügen noch einmal mit allen aufstellen */
    var sz=H.G&&(H.G.sitz||H.G.sitze);
    if(!war&&SPIEL.sofort&&sz&&sz.indexOf(id)<0&&sz.indexOf('bot')<0&&sz.indexOf(null)<0&&sz.length<SPIEL.sitze.max&&H.G.z<=2*SPIEL.sitze.max){H.G=null;start();return}
    if(!war||anders||neuB)publish();
  });
  ch.on('broadcast',{event:'act'},function(m){if(isHost&&m.payload.a){seen[m.payload.id]=Date.now();hostAct(String(m.payload.id),m.payload.a)}});
  ch.on('broadcast',{event:'leave'},function(m){
    if(!isHost)return;var id=String(m.payload.id),p=H.spieler.indexOf(id);if(p<0||id===me)return;
    H.spieler.splice(p,1);delete BILDER[id];delete seen[id];publish();
  });
  ch.on('broadcast',{event:'closed'},function(){
    if(isHost)return;gone=true;T=null;app.innerHTML='<div class="lobby">Der Gastgeber hat die Runde beendet.<div class="row"><a class="pill" href="index.html">Zu den Spielen</a></div></div>';
  });
  ch.on('broadcast',{event:'bilder'},function(m){if(isHost)return;var k,p=m.payload;for(k in p)if(bildOk(p[k]))BILDER[k]=p[k];malKoepfe()});
  ch.on('broadcast',{event:'view'},function(m){if(!isHost&&!gone)nimm(m.payload)});
  ch.subscribe(function(st){live=st==='SUBSCRIBED';if(live){if(isHost)publish();else hello()}if(!view||!view.G)render()});
  setInterval(function(){
    if(gone)return;if(!isHost){hello();return}
    var s=snapshot();if(JSON.stringify(s.weg)!==JSON.stringify(view&&view.weg)){publish();return}
    send('view',s);
  },2500);
}
/* Bildschirm anlassen, sonst ist man beim Reden plötzlich weg */
var wach=null;
function wachBleiben(){if(document.hidden||!navigator.wakeLock||(wach&&!wach.released))return;navigator.wakeLock.request('screen').then(function(w){wach=w},function(){})}
document.addEventListener('visibilitychange',function(){if(!document.hidden){wachBleiben();if(!isHost)hello();else if(view)publish()}});document.addEventListener('pointerup',wachBleiben);
/* ---------- Verlassen ---------- */
var armed=false,armT=null;
function forget(k){try{localStorage.removeItem(k)}catch(e){}}
function leaveBtn(){return '<button class="pill" id="leave">'+(armed?'Wirklich?':'Verlassen')+'</button>'}
function leave(){
  var b=document.getElementById('leave');
  if(!armed){armed=true;wort(b,'Wirklich?');armT=setTimeout(function(){armed=false;b=document.getElementById('leave');if(b)wort(b,'Verlassen')},3000);return}
  clearTimeout(armT);clearTimeout(uhrT);gone=true;
  if(isHost){send('closed',{});['room','state_'+room,'host_'+room,'online_'+room].forEach(function(k){forget(SPIEL.pre+k)})}else send('leave',{id:me});
  setTimeout(function(){Weich.gehe('index.html')},120);
}
/* Freundesliste aus team.js, zur Not der Link */
function einladen(b){if(window.Team)Team.oeffnen();else invite(b)}
function invite(b){
  onlineGehen();var url=location.origin+location.pathname+'?raum='+room;
  if(navigator.share){navigator.share({title:SPIEL.name,url:url}).catch(function(){});return}
  navigator.clipboard.writeText(url).then(function(){b.textContent='Link kopiert'},function(){prompt('Link kopieren:',url)});
}
/* ---------- Kleinkram für die Anzeige ---------- */
var FARBEN=['#f3c545','#37b9b4','#ff7a8a','#a98bff','#7ff0a8','#ffa35c','#6db8ff','#f59be0'],T=null,HAKEN='<svg viewBox="0 0 24 24"><path d="M5 13L10 18L19 7"/></svg>';
function $(q){return app.querySelector(q)}
function on(id,f){var e=document.getElementById(id);if(e)e.onclick=function(){f(e)}}
function text(e,t){if(e&&e.textContent!==t)e.textContent=t}
function wort(e,t){if(e&&e.textContent!==t){var w=e.offsetWidth;e.textContent=t;Weich.breite(e,w)}}
function nameVon(id){return id===me&&!(view.spieler||[]).some(function(i){return i.indexOf(ICH+'~')===0})?'Du':esc(view.namen[id]||'Spieler')}
function farbe(id){var i=view.spieler.indexOf(id);return FARBEN[(i<0?7:i)%8]}
function gesicht(id){return bildOk(BILDER[id])?'<img src="'+BILDER[id]+'" alt="">':esc((id===ICH?nick:view.namen[id]||'?')[0].toUpperCase())}
/* o: tag, kl, unter, extra */
function kopf(id,o){o=o||{};var t=o.tag||'div';return '<'+t+' class="kopf '+(o.kl||'')+'" data-id="'+id+'" style="--t:'+farbe(id)+'"><div class="av" data-g="'+id+'">'+gesicht(id)+'</div><div class="ok">'+HAKEN+'</div>'+(o.extra||'')+'<b>'+nameVon(id)+'</b>'+(o.unter?'<small>'+o.unter+'</small>':'')+'</'+t+'>'}
function koepfe(l,o){return '<div class="koepfe">'+l.map(function(i){return kopf(i,typeof o==='function'?o(i):o)}).join('')+'</div>'}
function malKoepfe(){if(view)app.querySelectorAll('[data-g]').forEach(function(e){var h=gesicht(e.dataset.g);if(e.innerHTML!==h)e.innerHTML=h})}
function haken(f){app.querySelectorAll('.szene:not(.geht) .kopf[data-id]').forEach(function(e){e.classList.toggle('fertig',!!f(e.dataset.id));e.classList.toggle('weg',!!view.weg[e.dataset.id])})}
function spring(el,frames,ms,o){o=o||{};if(!el||!el.animate)return null;if(REDUCE)ms=Math.min(ms,o.hold||150);return el.animate(frames,{duration:ms,easing:o.e||Weich.kurve(),delay:o.d||0,fill:o.f||'both'})}
function kick(px){var w='ease-in-out';spring($('.buehne'),[{transform:'none',easing:'ease-out'},{transform:'translate('+px+'px,'+(-px*.6)+'px)',easing:w},{transform:'translate('+(-px*.6)+'px,'+(px*.4)+'px)',easing:w},{transform:'translate('+(px*.25)+'px,0)',easing:w},{transform:'none'}],420,{e:'linear',f:'none'})}
function mitte(el){var a=app.getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-a.left+r.width/2,y:r.top-a.top+r.height/2}}
/* nur ausführen, solange dieselbe Szene zu sehen ist */
function later(ms,f){var k=T&&T.key,id=setTimeout(function(){if(T&&T.key===k&&!gone)f()},ms);if(T)T.timers.push(id)}
function feiern(){
  var S=T.S,W=app.clientWidth,Hh=app.clientHeight,C=['#f3c545','#5fe0da','#ff6f7d','#fff7e6','#a98bff'];
  S.confetti(0,Hh*.6,60,C,1150,true);S.confetti(W,Hh*.6,60,C,1150,true);
  for(var i=0;i<4;i++)later(200+i*420,function(){var x=W*(.15+Math.random()*.7),y=Hh*(.15+Math.random()*.4);S.ring(x,y,5,90,GOLD2,{lw:4});S.sparks(x,y,30,GOLD2,560)});
}
var GOLD2=window.Thema?Thema.hell:'#ffd566';
function stempel(el,t,f){
  if(!el)return;el.textContent=t;el.style.color=f;
  spring(el,[{transform:'scale(2.8) rotate(-12deg)',opacity:0,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:'scale(.95) rotate(-3deg)',opacity:1,offset:.6},{transform:'scale(1) rotate(-3deg)',opacity:1}],520,{e:'linear'});
  later(300,function(){Ton.spiel('stempel',{laut:.7});kick(6);var m=mitte(el);T.S.ring(m.x,m.y,30,app.clientWidth*.55,f,{lw:7,life:.7});T.S.sparks(m.x,m.y,40,f,700)});
}
/* Rangliste. plus = Punkte aus dieser Runde */
function rang(punkte,plus,sieger){
  var l=view.spieler.filter(function(i){return punkte[i]!==undefined}).sort(function(a,b){return punkte[b]-punkte[a]});
  return '<div class="rang">'+l.map(function(i){var p=plus&&plus[i];return '<div class="'+(sieger&&punkte[i]===punkte[l[0]]&&punkte[i]>0?'s1':'')+'" style="--t:'+farbe(i)+'"><i data-g="'+i+'">'+gesicht(i)+'</i><span>'+nameVon(i)+'</span>'+(p?'<em class="'+(p<0?'minus':'')+'">'+(p>0?'+':'−')+Math.abs(p)+'</em>':'')+'<b>'+punkte[i]+'</b></div>'}).join('')+'</div>';
}
/* fertige Runde einer längeren Partie, wird beim Verlassen ausgezahlt (kasse.js) */
function rundeZaehlt(key){if(isHost&&H.spieler.some(function(i){return i.indexOf(ICH+'~')===0}))return;if(key&&window.Kasse)Kasse.runde(key)}
function werten(key,punkte,sieg){/* mehrere an einem Handy: nichts buchen */if(isHost&&H.spieler.some(function(i){return i.indexOf(ICH+'~')===0}))return;if(!key||ls('gebucht')===key)return;ls('gebucht',key);if(window.Konto)Konto.buchen(punkte,1,sieg?1:0)}
/* Fenster von unten */
function blatt(titel,html){
  var b=document.createElement('div');b.id='tblatt';b.innerHTML='<div><h3>'+titel+'</h3>'+html+'</div>';document.body.appendChild(b);
  function zu(){Weich.weg(b)}b.onclick=function(e){if(e.target===b)zu()};Weich.auf(b,'blatt',{zu:zu});b.zu=zu;return b;
}
/* Karte halten zum Ansehen, loslassen dreht sie zurück */
function halten(el,f){
  if(!el)return;function auf(e){if(e.type==='keydown'&&e.key!==' '&&e.key!=='Enter')return;e.preventDefault();if(e.pointerId!==undefined)try{el.setPointerCapture(e.pointerId)}catch(x){}if(!el.classList.contains('auf')){el.classList.add('auf');Ton.spiel('karte',{laut:.5})}if(f)f()}
  function zu(){el.classList.remove('auf')}
  el.addEventListener('pointerdown',auf);el.addEventListener('keydown',auf);['pointerup','pointercancel','keyup','blur','contextmenu'].forEach(function(n){el.addEventListener(n,function(e){if(n==='contextmenu')e.preventDefault();else zu()})});
}
/* ---------- Vorraum ---------- */
var warDa=null,lobbyAlt='';
function opt(k,val,t){return '<button data-k="'+k+'" data-v="'+val+'" class="'+(String(view.cfg[k])===String(val)?'on':'')+'">'+t+'</button>'}
function lobbyBauen(){
  if(T){T.timers.forEach(clearTimeout);T.S.clear();T=null}
  var v=view,roll=$('.lobby')?$('.lobby').scrollTop:0,war={},da=v?v.spieler:[],fehlt=Math.max(0,SPIEL.min-da.filter(function(i){return !v.weg[i]}).length),neuer=false;
  app.querySelectorAll('[data-k]').forEach(function(b){war[b.dataset.k+b.dataset.v]=b.classList.contains('on')});
  var auf=SPIEL.sofort&&isHost&&v,o=auf?{pre:SPIEL.pre,sitze:SPIEL.sitze,fern:fern().length,extra:SPIEL.optionen?SPIEL.optionen(v):''}:null;
  var leute='';if(auf){leute=Zahl.sitzHtml(aufSitze())+Zahl.blattHtml(o)}else if(v){leute='<div class="leute">'+da.map(function(i){var n=warDa&&warDa.indexOf(i)<0;if(n)neuer=true;return kopf(i,{kl:(n?'neu ':'')+(v.weg[i]?'weg':'')})}).join('');for(var f=0;f<Math.max(fehlt,da.length<MAX?1:0);f++)leute+='<button class="kopf frei" aria-label="Freund einladen"><div class="av">+</div><b>Einladen</b></button>';leute+='</div>'}
  var html='<div class="top"><a class="pill" href="index.html">‹ Spiele</a><span class="luft"></span>'+leaveBtn()+'</div><div class="lobby"><h1>'+SPIEL.name+'</h1><div>'+(!online?'':live?(v?'':'Warte auf den Gastgeber …'):'Verbinde …')+'</div>'+
    leute+(v&&!auf?'<div class="zwahl">'+SPIEL.lobby(v,isHost)+'</div>':'')+
    '<div class="row"><button id="inv">Freunde einladen</button>'+(isHost?'<button class="go" id="start"'+(fehlt?' disabled':'')+'>Los geht’s</button>':'')+'</div>'+
    '<p style="font-size:12px;opacity:.7">'+(fehlt?'Es '+(fehlt===1?'fehlt noch einer':'fehlen noch '+fehlt)+'. ':'')+(isHost?'Du bist Gastgeber, lass die Seite offen.':v?nameVon(v.spieler[0])+' startet das Spiel.':'')+'</p></div>';
  /* nur eine Einstellung gewechselt: den Knopf umfärben statt den ganzen Vorraum neu zu bauen */
  var muster=/data-k="[^"]*" data-v="[^"]*" class="(on)?"/g,wahl=html.match(muster)||[],rest=html.replace(muster,'#'),kn=app.querySelectorAll('[data-k]');
  if(rest===lobbyAlt&&$('.lobby')&&kn.length===wahl.length){[].forEach.call(kn,function(b,i){b.classList.toggle('on',/"on"$/.test(wahl[i]))});return}
  lobbyAlt=rest;app.className=warDa?'':'fresh';if(v)warDa=da.slice();
  app.innerHTML=html;
  $('.lobby').scrollTop=roll;Zahl.regelnKnopf($('.lobby'),SPIEL.name);
  if(auf){Zahl.blattBinde($('.lobby'),o,lobbyBauen);app.querySelectorAll('[data-ein]').forEach(function(b){b.onclick=function(){einladen(document.getElementById('inv'))}})}
  app.querySelectorAll('[data-k]').forEach(function(b){var w=war[b.dataset.k+b.dataset.v],j=b.classList.contains('on');if(w!==undefined&&w!==j){b.classList.toggle('on',w);void b.offsetWidth;b.classList.toggle('on',j)}
    b.onclick=function(){var x=b.dataset.v;x=x==='true'?true:x==='false'?false:/^\d+$/.test(x)?+x:x;
      if(auf){var w=Zahl.stand(SPIEL.pre,SPIEL.sitze),n={},k;for(k in w.opt)n[k]=w.opt[k];n[b.dataset.k]=x;Zahl.merke(SPIEL.pre,{opt:n,menschen:w.menschen,bots:w.bots});lobbyBauen();return}
      H.cfg[b.dataset.k]=x;publish()}});
  if(neuer)Ton.spiel('gut');
  on('inv',einladen);app.querySelectorAll('.leute .frei').forEach(function(b){b.onclick=function(){einladen(document.getElementById('inv'))}});on('leave',leave);on('start',function(){document.activeElement&&document.activeElement.blur();start()});
}
/* wer gleich am Brett sitzt: Menschen an diesem Handy, Eingeladene, sonst Computer */
function aufSitze(){
  var w=Zahl.stand(SPIEL.pre,SPIEL.sitze),andere=fern(),lokal=andere.length?1:w.menschen,m=lokal+andere.length,l=[],i;
  var bots=Zahl.klemme(w.bots,Math.max(0,SPIEL.sitze.min-m),Math.max(0,SPIEL.sitze.max-m)),n=Math.min(SPIEL.sitze.max,m+bots);
  var namen=['Karim','Yara','Sami','Nour','Lina','Omar'];
  for(i=0;i<lokal;i++)l.push({name:i?'Spieler '+(i+1):lokal>1&&nick==='Spieler'?'Spieler 1':nick==='Spieler'?'Du':nick,bild:i?'':bildOk(BILDER[ICH])?BILDER[ICH]:'',farbe:FARBEN[l.length]});
  andere.forEach(function(id){l.push({name:view.namen[id]||'Spieler',bild:bildOk(BILDER[id])?BILDER[id]:'',farbe:FARBEN[l.length]})});
  while(l.length<n)l.push({name:namen[l.length%6],bot:true,farbe:FARBEN[l.length]});
  return l;
}
/* ---------- Spielfläche ---------- */
function flaeche(){
  app.className='';
  app.innerHTML='<div class="top"><a class="pill" href="index.html" aria-label="Alle Spiele">‹</a><div class="pill badge"></div><span class="luft"></span>'+(SPIEL.sofort?'<button class="pill zknopf" id="zahl" aria-label="Mitspieler">'+Zahl.SYMBOL+'<span></span></button>':'')+Zahl.frage()+leaveBtn()+'</div><div class="buehne"></div><div id="layer"></div><canvas id="fx"></canvas>';
  T={timers:[],key:null};T.S=Stage($('#layer'),$('#fx'));on('leave',leave);on('zahl',aufstellBlatt);
}
function wechsel(html){
  var b=$('.buehne'),alt=b.querySelector('.szene:not(.geht)'),n=document.createElement('div');n.className='szene';n.innerHTML=html;
  T.timers.forEach(clearTimeout);T.timers=[];
  if(alt){alt.classList.add('geht');alt.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});var a=spring(alt,[{opacity:1,scale:1},{opacity:0,scale:REDUCE?1:.96}],220,{e:'ease-out'});if(a)a.onfinish=function(){alt.remove()};else alt.remove()}
  /* erst alles lesen, dann bewegen: abwechselnd müsste das Handy die Seite für jedes Teil neu ausrechnen */
  b.appendChild(n);var hell=[].map.call(n.children,function(k){return getComputedStyle(k).opacity});[].forEach.call(n.children,function(k,i){k.animate&&k.animate([{opacity:0,translate:REDUCE?'none':'0 22px'},{opacity:hell[i],translate:'none'}],{duration:620,delay:(alt?90:0)+i*45,easing:Weich.kurve(),fill:'backwards'})});
}
function render(){
  if(gone)return;var v=view,G=v&&v.G;
  if(SPIEL.sofort&&isHost){
    if(!G){me=ICH}
    /* wer an diesem Handy dran ist, ist "ich" */
    var d=G&&SPIEL.dran&&SPIEL.dran(G);me=d&&hier(d)?d:ICH;
  }
  if(!G){if(document.activeElement&&document.activeElement.id==='nick'&&$('.lobby'))return;if(T)Weich.szene(app,lobbyBauen);else lobbyBauen();return}
  if(v.spieler.indexOf(me)<0){T=null;app.innerHTML='<div class="lobby">'+(live?'Diese Runde ist voll, acht Leute sind schon da.':'Verbinde …')+'<div class="row"><a class="pill" href="index.html">Zu den Spielen</a></div></div>';return}
  document.querySelectorAll('#tblatt:not(.geht)').forEach(function(b){if(b.dataset.n&&b.dataset.n!==String(G.n))Weich.weg(b)});
  if(!T||!$('.buehne'))Weich.szene(app,flaeche);
  var key=G.runde+'-'+G.n;
  if(T.key!==key){var erst=T.key===null;T.key=key;wechsel(SPIEL.bau(G,v));if(SPIEL.nach)SPIEL.nach(G,v,erst&&v.rest<(SPIEL.ruhig||0))}
  SPIEL.stand(G,v);if(SPIEL.sofort&&$('#zahl span')){text($('#zahl span'),String(SPIEL.koepfe?SPIEL.koepfe(G):v.spieler.length));if(SPIEL.nachStand)SPIEL.nachStand(G,v)}uhr();
}
/* Ablaufende Zeit: nur Strecken und Blenden, das macht der Grafikchip allein. Eine wandernde Farbe müsste bei jedem Bild neu gemalt werden */
function zeitleiste(u,anteil,ms,rot){
  var o={duration:Math.max(1,ms),fill:'both'};u.animate([{transform:'scaleX('+anteil+')'},{transform:'scaleX(0)'}],o);
  if(rot){var r=document.createElement('b');u.appendChild(r);r.animate([{opacity:1-anteil},{opacity:1}],o)}
}
function uhr(){if(!T||!view||!view.G)return;var b=$('.badge');if(b){var r=frist?Math.max(0,Math.ceil((frist-Date.now())/1000)):0;text(b,SPIEL.badge(view.G,r));b.classList.toggle('eng',!!(frist&&SPIEL.zeigUhr&&SPIEL.zeigUhr(view.G)&&r<=10))}}
setInterval(uhr,250);
window.addEventListener('resize',function(){if(T)T.S.size()});
function los(){if(isHost){H.spieler.indexOf(ICH)<0&&H.spieler.unshift(ICH);
  /* eine fertige oder noch unberührte Partie wird frisch aufgestellt, alles andere läuft weiter */
  if(SPIEL.sofort&&H.G&&(H.G.phase==='ende'||SPIEL.frisch(H.G))){H.alt=H.G;H.G=null}view=JSON.parse(JSON.stringify(snapshot()));if(H.G&&H.G.ende)frist=H.G.ende,fristN=H.G.runde+'-'+H.G.n}render();verbinde();if(isHost){if(H.G&&SPIEL.sofort)publish();else plan()}}
