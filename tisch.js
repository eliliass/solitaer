document.body.insertAdjacentHTML('beforeend',CARD_DEFS);
var app=document.getElementById('app'),qs=new URLSearchParams(location.search);
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function rnd(n){var a='abcdefghjkmnpqrstuvwxyz23456789',s='',i;for(i=0;i<n;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
var room=(qs.get('raum')||'').replace(/[^a-z0-9]/g,'').slice(0,12);
if(!room){room=ls(SPIEL.pre+'room')||rnd(8);ls(SPIEL.pre+'room',room);ls(SPIEL.pre+'host_'+room,'1');history.replaceState(null,'','?raum='+room)}
var isHost=ls(SPIEL.pre+'host_'+room)==='1';
var ICH=ls('tar_id')||rnd(10),me=ICH;ls('tar_id',ICH);
/* Mehrere an einem Handy: die weiteren heißen ICH~2, ICH~3 ... */
function hier(id){return id===ICH||isHost&&String(id).indexOf(ICH+'~')===0}
function lokale(seats){return seats.filter(function(i){return i&&i.indexOf(ICH+'~')===0}).length}
/* Wer allein gegen Computer spielt, braucht keine Verbindung. Online geht es erst mit Einladung, Team oder Link. */
var online=!isHost||/^\d{4}$/.test(room)||ls(SPIEL.pre+'online_'+room)==='1';
function onlineGehen(){if(online)return;online=true;ls(SPIEL.pre+'online_'+room,'1');verbinde();if(!view||!view.G)render()}
function clean(s){return String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}
var nick=clean(ls('sol_nick'))||'Spieler';
/* Gemeinsamer Online-Tisch für alle Kartenspiele. Das Spiel meldet sich vorher mit SPIEL an (Name, Kanal, Tempo, Optionen). */
/* Host-Zustand: seats[i] = Spieler-ID oder null (Computer) */
function bildOk(s){return typeof s==='string'&&s.length<=40000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)}
var meinBild=(function(){try{var k=JSON.parse(ls('konto')||'null');return k&&bildOk(k.bild)?k.bild:null}catch(e){return null}})();
/* Bilder sind groß und ändern sich selten: sie gehen nur einzeln raus, nicht mit jedem Spielstand */
var BILDER={};
function bildVon(v,seat){var id=v.seats[seat],b=id&&BILDER[id];return bildOk(b)?b:null}
function hat(){var o={},k;for(k in BILDER)if(BILDER[k])o[k]=BILDER[k].length;return o}
var H={seats:[me,null,null,null],names:{},bilder:{},G:null,cfg:SPIEL.cfg||{}},seen={},view=null,live=false,ch=null,botT=null;
if(isHost){try{var s=JSON.parse(ls(SPIEL.pre+'state_'+room)||'null');if(s&&s.seats)H=s;if(H.seats.some(function(id){return id&&id!==me}))online=true}catch(e){}H.names[me]=nick;}
if(isHost){BILDER=H.bilder=H.bilder||{};BILDER[me]=meinBild}
function send(ev,p){if(live)ch.send({type:'broadcast',event:ev,payload:p})}
function present(id){return hier(id)||Date.now()-(seen[id]||0)<20000}
function snapshot(){
  return{seats:H.seats,ord:H.ord,names:H.names,hat:hat(),cfg:H.cfg,G:H.G,away:H.seats.map(function(id){return !!id&&!present(id)})};
}
function publish(){
  if(!isHost)return;
  if(H.G)H.G.v++;
  ls(SPIEL.pre+'state_'+room,JSON.stringify(H));
  var zug=SPIEL.sofort&&H.G&&H.G.phase==='play'?H.seats[H.G.turn]:null;
  me=zug&&hier(zug)?zug:H.G&&H.G.phase==='play'&&lokale(H.seats)?me:ICH;
  view=JSON.parse(JSON.stringify(snapshot()));send('view',view);render();decke();schedule();
}
/* ---------- Brettspiele: ohne Vorraum ---------- */
function fern(){return H.seats.filter(function(i){return i&&!hier(i)&&present(i)})}
function starte(){
  var andere=fern(),w=Zahl.stand(SPIEL.pre,SPIEL.sitze),platz=[2,1,3],k,nr=0,m;
  var schon=lokale(H.seats)?H.seats.filter(function(i){return String(i).indexOf(ICH+'~')===0}).length:0,lobby=/^\d{4}$/.test(room)&&Zahl.wahl().lobby>1;
  var lokal=andere.length||lobby?Math.min(schon,w.menschen-1,3-Math.min(3,andere.length)):w.menschen-1;
  H.wahl=JSON.stringify(w);H.seats=[ICH,null,null,null];H.names[ICH]=nick;offen=ICH;me=ICH;
  if(andere.length)andere.slice(0,3).forEach(function(id){H.seats[platz[nr++]]=id});
  for(k=2;k<=lokal+1;k++){H.seats[platz[nr++]]=ICH+'~'+k;H.names[ICH+'~'+k]='Spieler '+k}
  if(lokale(H.seats)&&nick==='Spieler')H.names[ICH]='Spieler 1';
  m=H.seats.filter(Boolean).length;
  H.cfg.n=Math.min(SPIEL.sitze.max,Math.max(SPIEL.sitze.min,m+w.bots));H.cfg.stufe=w.stufe;
  for(k in w.opt)H.cfg[k]=w.opt[k];
  H.G=newGame(H.cfg);H.G.gid=rnd(8);publish();
}
var offen=ICH;
function decke(){
  if(!SPIEL.sofort)return;
  var d=document.getElementById('decke'),noetig=H.G&&H.G.phase==='play'&&lokale(H.seats)&&hier(H.seats[H.G.turn])&&H.seats[H.G.turn]!==offen;
  if(!noetig){if(d)d.remove();return}
  var id=H.seats[H.G.turn],n=esc(H.names[id]||'Spieler');if(d&&d.dataset.id===id)return;if(d)d.remove();
  d=document.createElement('div');d.id='decke';d.dataset.id=id;
  d.style.cssText='position:fixed;inset:0;z-index:15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;background:var(--tisch,#581a28);padding:24px';
  d.innerHTML='<h2 style="margin:0">Gib das Handy an '+n+'</h2><button class="go">Ich bin '+n+'</button><a class="pill" href="index.html">‹ Spiele</a>';
  d.querySelector('button').onclick=function(){offen=id;d.remove()};document.body.appendChild(d);
}
function aufstellBlatt(){
  var b=document.createElement('div');b.id='tblatt';b.innerHTML='<div><h3>'+SPIEL.name+'</h3><div class="zinhalt" style="display:contents"></div></div>';document.body.appendChild(b);
  function zu(){Weich.weg(b)}b.onclick=function(e){if(e.target===b)zu()};
  var box=b.querySelector('.zinhalt');
  (function male(){
    var o={pre:SPIEL.pre,sitze:SPIEL.sitze,fern:isHost?fern().length:(view?view.seats.filter(Boolean).length-1:0),extra:SPIEL.optionen(view)};
    box.innerHTML=(isHost?Zahl.blattHtml(o)+'<small>Gilt ab der nächsten Partie.</small><button class="go" data-neu="1">Neue Partie jetzt</button>':'<small>Der Gastgeber stellt auf.</small>'+o.extra)+'<button data-ein="1">Freunde einladen</button>';
    Zahl.blattBinde(box,o,male);
    box.querySelectorAll('[data-k]').forEach(function(e){e.disabled=!isHost;e.onclick=function(){
      var x=e.dataset.v,n={},w=Zahl.stand(SPIEL.pre,SPIEL.sitze),k;n[e.dataset.k]=x==='true'?true:x==='false'?false:/^\d+$/.test(x)?+x:x;
      for(k in w.opt)if(n[k]===undefined)n[k]=w.opt[k];Zahl.merke(SPIEL.pre,{opt:n,menschen:w.menschen,bots:w.bots});
      e.parentNode.querySelectorAll('[data-k]').forEach(function(a){a.classList.toggle('on',a===e)});
    }});
    var neuB=box.querySelector('[data-neu]'),ein=box.querySelector('[data-ein]');
    if(neuB)neuB.onclick=function(){zu();starte()};
    ein.onclick=function(){zu();einladen(ein)};
  })();
  Weich.auf(b,'blatt',{zu:zu});
}
/* Computer und abwesende Spieler ziehen, der Tisch wird abgeräumt: das regelt jedes Spiel selbst */
function schedule(){
  clearTimeout(botT);if(H.G)SPIEL.plan(H.G);
}
function sit(id){
  if(H.seats.indexOf(id)>=0)return;
  var order=SPIEL.reihe||[2,1,3],i,s;
  for(i=0;i<3;i++){s=order[i];if(!H.seats[s]){H.seats[s]=id;return}}
  for(i=0;i<3;i++){s=order[i];if(!present(H.seats[s])){H.seats[s]=id;return}}
}
function hostAct(id,a){
  var p=H.seats.indexOf(id);if(p<0||!H.G||a.t==='clear')return;
  if(SPIEL.sofort&&a.t==='next'&&H.G.phase==='end'&&H.G.winner!==null){starte();return}
  /* neue Runde: auf Wunsch des Spiels rücken alle außer dem Gastgeber einen Platz weiter (ord = wer das ist: Farbe und Computername) */
  if(SPIEL.wechsel&&a.t==='next'&&H.G.phase==='end'){
    var nach=[0,2,3,1],ruecke=function(l){var n=[];l.forEach(function(x,i){n[nach[i]]=x});return n};
    H.seats=ruecke(H.seats);H.ord=ruecke(H.ord||[0,1,2,3]);H.G.wins=ruecke(H.G.wins);H.G.starter=nach[H.G.starter];p=H.seats.indexOf(id);
  }
  if(act(H.G,p,a))publish();
}
function doAct(a){if(isHost)hostAct(me,a);else send('act',{id:me,a:a,v:view.G.v})}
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
  ch=window.supabase.createClient('https://vunklfxqbhqsrdhwxoam.supabase.co','sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y',{auth:{persistSession:false}})
    .channel(SPIEL.kanal+'-'+room,{config:{broadcast:{self:false}}});
  ch.on('broadcast',{event:'hello'},function(m){
    if(!isHost)return;var p=m.payload,id=String(p.id),back=!present(id),known=H.names[id]===clean(p.n)&&H.seats.indexOf(id)>=0;
    seen[id]=Date.now();H.names[id]=clean(p.n)||'Spieler';var neu=bildOk(p.b)&&BILDER[id]!==p.b;if(neu)BILDER[id]=p.b;sit(id);
    if(neu||p.fehlt)send('bilder',BILDER);
    if(!known&&H.seats.indexOf(id)>=0&&SPIEL.sofort&&H.G&&SPIEL.frisch(H.G)){starte();return}
    if(back||!known||neu)publish();
  });
  ch.on('broadcast',{event:'act'},function(m){if(isHost&&H.G&&(m.payload.v===H.G.v||m.payload.a.t==='doubt'))hostAct(String(m.payload.id),m.payload.a)});
  ch.on('broadcast',{event:'leave'},function(m){
    if(!isHost)return;var id=String(m.payload.id),p=H.seats.indexOf(id);
    if(p>0){H.seats[p]=null;delete H.names[id];delete BILDER[id];delete seen[id];publish()}
  });
  ch.on('broadcast',{event:'closed'},function(){
    if(isHost)return;gone=true;tearDown();
    app.innerHTML='<div class="lobby">Der Gastgeber hat die Runde beendet.<div class="row"><a class="pill" href="index.html">Zu den Spielen</a></div></div>';
  });
  ch.on('broadcast',{event:'bilder'},function(m){
    if(isHost)return;var k,p=m.payload;for(k in p)if(bildOk(p[k]))BILDER[k]=p[k];if(view)render();
  });
  ch.on('broadcast',{event:'view'},function(m){
    if(isHost)return;var n=m.payload,same=JSON.stringify(n)===JSON.stringify(view);view=n;if(!same)render();
  });
  ch.subscribe(function(st){live=st==='SUBSCRIBED';if(live){if(isHost)publish();else hello()}render()});
  setInterval(function(){
    if(gone)return;
    if(!isHost){hello();return}
    if(H.G){var s=snapshot();if(JSON.stringify(s.away)!==JSON.stringify(view&&view.away)){publish();return}}
    view=snapshot();send('view',view);
  },2500);
}
/* ---------- Verlassen: zweimal tippen ---------- */
var armed=false,armT=null,gone=false;
function forget(k){try{localStorage.removeItem(k)}catch(e){}}
function leaveBtn(){return '<button class="pill" id="leave">'+(armed?'Wirklich?':'Verlassen')+'</button>'}
function leave(){
  if(!armed){armed=true;render();armT=setTimeout(function(){armed=false;render()},3000);return}
  clearTimeout(armT);clearTimeout(botT);gone=true;
  if(isHost){send('closed',{});forget(SPIEL.pre+'room');forget(SPIEL.pre+'state_'+room);forget(SPIEL.pre+'host_'+room);forget(SPIEL.pre+'online_'+room)}
  else send('leave',{id:me});
  setTimeout(function(){Weich.gehe('index.html')},120);
}
/* ---------- Anzeige ---------- */
/* Computer haben am Tisch einen Namen, das Robotergesicht zeigt, wer keiner ist */
var BOTS=['Karim','Yara','Sami','Nour'];
function nameOf(v,seat,mine){var id=v.seats[seat];if(!id&&v.G&&v.G.aktiv){var h=0,k=0;v.G.aktiv.forEach(function(p){if(v.seats[p])h++;else if(p<seat)k++});return BOTS[(h+k)%4]}if(!id)return BOTS[v.G&&v.ord?v.ord[seat]:seat];if(seat===mine&&!lokale(v.seats))return 'Du';return v.names[id]||'Spieler'}
function esc(s){return String(s).replace(/[<>&"]/g,'')}
/* Freundesliste aus team.js, zur Not der Link */
function einladen(b){if(window.Team)Team.oeffnen();else invite(b)}
function invite(b){
  onlineGehen();
  var url=location.origin+location.pathname+'?raum='+room;
  if(navigator.share){navigator.share({title:SPIEL.name,url:url}).catch(function(){});return}
  navigator.clipboard.writeText(url).then(function(){b.textContent='Link kopiert'},function(){prompt('Link kopieren:',url)});
}
function on(id,f){var e=document.getElementById(id);if(e)e.onclick=function(){f(e)}}
/* ---------- Gemeinsame Anzeige ---------- */
var lobbySeen=null;
var T=null,GOLD=window.Thema?Thema.hell:'#ffd566',TEAL='#5fe0da',ROBOT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V4.5M9 13v1M15 13v1"/><circle cx="12" cy="3.6" r="1" fill="currentColor"/></svg>';
/* Wer neu am Tisch sitzt, wird kurz angekündigt */
function lobby(v){
  if(T){Weich.szene(app,function(){lobbyBauen(v)});return}lobbyBauen(v);
}
function lobbyBauen(v){
  tearDown();
  var roll=$('.lobby')?$('.lobby').scrollTop:0,breit=$('#leave')?$('#leave').offsetWidth:0,war={};app.querySelectorAll('[data-k]').forEach(function(b){war[b.dataset.k+b.dataset.v]=b.classList.contains('on')});
  var mine=v?v.seats.indexOf(me):-1,first=!lobbySeen,old=lobbySeen||{};lobbySeen={};
  var auf=SPIEL.sofort&&isHost&&v,o=auf?{pre:SPIEL.pre,sitze:SPIEL.sitze,fern:fern().length,extra:SPIEL.optionen(v)}:null;
  var seats=v?'<div class="sitz">'+[0,1,2,3].map(function(s){var n=nameOf(v,s,mine),neu=old[s]&&old[s]!==n;lobbySeen[s]=n;
    return '<div class="'+(neu?'neu':'')+(v.seats[s]?'':' frei" role="button" aria-label="Freund einladen')+'" style="--t:'+SPIEL.farbe(s)+'"><small>'+(SPIEL.teams?'Team '+(s%2?'B':'A'):'Platz '+(s+1))+'</small>'+(bildVon(v,s)?'<img class="lbild" src="'+bildVon(v,s)+'" alt="">':'')+esc(n)+(v.seats[s]?'':'<em>+</em>')+'</div>'}).join('')+'</div>':'';
  function opt(k,val,t){return '<button data-k="'+k+'" data-v="'+val+'" class="'+(String(v.cfg[k])===String(val)?'on':'')+'">'+t+'</button>'}
  app.className=first?'fresh':'';
  app.innerHTML='<div class="top"><a class="pill" href="index.html">‹ Spiele</a><span class="luft"></span>'+leaveBtn()+'</div><div class="lobby"><h1>'+SPIEL.name+'</h1><div>'+(!online?'':live?(v?'':'Warte auf den Gastgeber …'):'Verbinde …')+'</div>'+
    (!v?'':Zahl.sitzHtml(auf?aufSitze():[0,1,2,3].map(function(s){var frei=!v.seats[s],n=nameOf(v,s,mine);return{name:n==='Du'&&nick!=='Spieler'?nick:n,bild:bildVon(v,s),bot:frei,farbe:SPIEL.farbe(s),unter:SPIEL.teams?'Team '+(s%2?'B':'A'):'',klasse:frei?'':'mensch'}})))+
    (auf?Zahl.blattHtml(o):SPIEL.lobby?'<div class="zwahl">'+SPIEL.lobby(v,opt)+'</div>':'')+
    '<div class="row"><button id="inv">Freunde einladen</button>'+(isHost?'<button class="go" id="start">Los geht’s</button>':'')+'</div>'+
    (isHost?'<p style="font-size:12px;opacity:.7">Du bist Gastgeber, lass die Seite offen.</p>':'')+'</div>';
  $('.lobby').scrollTop=roll;Weich.breite($('#leave'),breit);Zahl.regelnKnopf($('.lobby'),SPIEL.name);
  if(auf)Zahl.blattBinde($('.lobby'),o,function(){lobbyBauen(view)});
  app.querySelectorAll('[data-ein]').forEach(function(b){b.onclick=function(){einladen(document.getElementById('inv'))}});
  /* gewählte Option blendet um, statt umzuspringen */
  app.querySelectorAll('[data-k]').forEach(function(b){var w=war[b.dataset.k+b.dataset.v],j=b.classList.contains('on');if(w===undefined||w===j)return;b.classList.toggle('on',w);void b.offsetWidth;b.classList.toggle('on',j)});
  if(app.querySelector('.sitz .neu'))Ton.spiel('gut');
  on('inv',einladen);app.querySelectorAll('.sitz .frei').forEach(function(b){b.onclick=function(){einladen(document.getElementById('inv'))}});on('leave',leave);on('start',function(){if(SPIEL.sofort){starte();return}H.G=newGame(H.cfg);H.G.gid=rnd(8);publish()});
  app.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k,x=b.dataset.v;
    if(auf){var w=Zahl.stand(SPIEL.pre,SPIEL.sitze),n={},j;for(j in w.opt)n[j]=w.opt[j];n[k]=x==='true'?true:x==='false'?false:/^\d+$/.test(x)?+x:x;Zahl.merke(SPIEL.pre,{opt:n,menschen:w.menschen,bots:w.bots});lobbyBauen(view);return}
    H.cfg[k]=k==='target'?+x:x==='true';publish()}});
}
/* Tische ohne feste vier Plätze (Domino): wer gleich mitspielt */
function aufSitze(){
  var w=Zahl.stand(SPIEL.pre,SPIEL.sitze),andere=fern(),lokal=andere.length?1:w.menschen,m=lokal+andere.length,l=[],i;
  var n=Math.min(SPIEL.sitze.max,Math.max(SPIEL.sitze.min,m+w.bots));
  for(i=0;i<lokal;i++)l.push({name:i?'Spieler '+(i+1):nick==='Spieler'?(lokal>1?'Spieler 1':'Du'):nick,farbe:SPIEL.farbe(l.length)});
  andere.forEach(function(id){l.push({name:view.names[id]||'Spieler',farbe:SPIEL.farbe(l.length)})});
  while(l.length<n)l.push({name:BOTS[l.length%4],bot:true,farbe:SPIEL.farbe(l.length)});
  return l;
}
function isRed(s){return s===1||s===2}
function $(q){return app.querySelector(q)}
function later(ms,f){var t=T,id=setTimeout(function(){if(T===t&&T)f()},ms);T.timers.push(id);return id}
function tearDown(){if(!T)return;T.timers.forEach(clearTimeout);T.S.clear();T=null}
function wob(key){var h=0;for(var i=0;i<key.length;i++)h=(h*31+key.charCodeAt(i))|0;return ((h%1000)/1000)}
function spring(el,frames,ms,o){o=o||{};if(!el||!el.animate)return null;if(REDUCE)ms=Math.min(ms,o.hold||150);
  return el.animate(frames,{duration:ms,easing:o.e||Weich.kurve(),delay:o.d||0,fill:o.f||'both'})}
function kick(px){px*=.55;var w='ease-in-out';spring($('.table'),[{transform:'none',easing:'ease-out'},{transform:'translate('+px+'px,'+(-px*.6)+'px)',easing:w},{transform:'translate('+(-px*.6)+'px,'+(px*.4)+'px)',easing:w},{transform:'translate('+(px*.25)+'px,0)',easing:w},{transform:'none'}],420,{e:'linear',f:'none'})}
function closePanel(){var p=T.pan;T.panel='';if(!p)return;T.pan=null;p.style.pointerEvents='none';var a=spring(p,[{opacity:1,transform:'translate(-50%,-50%)'},{opacity:0,transform:'translate(-50%,-50%) translateY(10px) scale(.92)'}],300);if(a)a.onfinish=function(){p.remove()};else p.remove()}
function openPanel(sig,html){
  if(T.panel===sig)return false;closePanel();T.panel=sig;var p=document.createElement('div');p.className='panel';p.innerHTML=html;p.style.top=T.cy+'px';$('#ui').appendChild(p);T.pan=p;
  spring(p,[{opacity:0,transform:'translate(-50%,-50%) translateY(26px) scale(.9)'},{opacity:1,transform:'translate(-50%,-50%)'}],600);
  p.querySelectorAll('button').forEach(function(b,i){spring(b,[{opacity:0,transform:'translateY(10px)'},{opacity:b.disabled?.3:1,transform:'none'}],520,{d:30+i*10,f:'backwards'})});return true;
}
function count(el,from,to){if(REDUCE||from===to){el.textContent=to;return}var t0=performance.now();(function f(n){var u=Math.min(1,(n-t0)/900),e=1-Math.pow(1-u,3);el.textContent=Math.round(from+(to-from)*e);if(u<1)requestAnimationFrame(f)})(t0)}
function text(e,t){if(e.textContent!==t)e.textContent=t}
function wort(e,t){if(e.textContent!==t){var w=e.offsetWidth;e.textContent=t;Weich.breite(e,w)}}
/* kleiner Stups, wenn sich etwas ändert */
function stups(e,s){spring(e,[{scale:s||1.12,opacity:.5},{scale:1,opacity:1}],520,{f:'none'})}
function glyph(s){return '<svg class="su" viewBox="0 0 100 100"><use href="#s'+s+'"/></svg>'}
/* ---- Austeilen: mischen, dann fliegen die Karten reihum ---- */
function deal(G,mine,fertig){
  var S=T.S,list=G.hands[mine],all=[],i;S.clear();T.hand={};T.trick={};T.busy=true;closePanel();
  var x=T.cx,y=T.cy;
  for(i=0;i<37;i++)all.push(null);
  var mineAt={},n=0;for(i=0;i<37&&n<13;i++)if(i%3===0||37-i<=13-n){mineAt[i]=n++}
  var g=0;
  for(i=36;i>=0;i--){
    var own=mineAt[i]!==undefined,c=S.add(own?CARD_FACES[list[mineAt[i]].s+'_'+list[mineAt[i]].r]:'',{x:x,y:y-60,s:.9,f:180,o:0,r:0});
    c.own=own?mineAt[i]:-1;c.rel=own?0:1+(g++%3);c.i=i;S.z(c,100-i);all[i]=c;
    S.to(c,{y:y-(36-i)*.35,o:1},{R:.35,z:.9});
  }
  [0,1].forEach(function(k){
    later(260+k*330,function(){all.forEach(function(c){var l=c.i%2?1:-1;S.to(c,{x:x+l*T.cw*.62,r:l*9},{R:.24,z:.8})})});
    later(430+k*330,function(){all.forEach(function(c){S.to(c,{x:x,r:0},{R:.2,z:.85,wait:c.i*.0035})});S.ring(x,y,20,90,'#ffe2a8',{al:.25,lw:2})});
  });
  later(960,function(){all.forEach(function(c){
    var w=c.i*.036;if(c.own>=0)Ton.spiel('gib',{nach:w+.09,laut:.6});
    if(c.own>=0){var t=slot(c.own,13);S.to(c,{x:t.x,y:t.y,r:t.r,s:1,f:0},{R:.46,z:.8,wait:w,v:{h:700,r:160}});var key=list[c.own].s+'-'+list[c.own].r;T.hand[key]=c;c.key=key;
      later(w*1000+90,function(){S.z(c,t.z)})}
    else{var p=T.pos[c.rel];S.to(c,{x:p.x,y:p.y,s:.36,r:(c.rel-2)*40+360,o:1},{R:.42,z:1,wait:w,v:{h:500}});later(w*1000+330,function(){S.to(c,{o:0},{R:.2,z:1});later(200,function(){S.kill(c)})})}
  })});
  later(960+37*36+430,function(){var los=function(){T.busy=false;if(view&&view.G)render()};if(fertig)fertig(los);else los()});
}
/* Sieg und Punkte zählen im Profil, aber jede Runde nur einmal (auch nach Neuladen) */
/* fertige Runde einer längeren Partie, wird beim Verlassen ausgezahlt (kasse.js) */
function rundeZaehlt(key){if(isHost&&lokale(H.seats))return;if(key&&window.Kasse)Kasse.runde(key)}
function werten(key,punkte,sieg){if(isHost&&lokale(H.seats))return;if(!key||ls('gebucht')===key)return;ls('gebucht',key);if(window.Konto)Konto.buchen(punkte,1,sieg?1:0)}
function find(el){for(var k in T.hand)if(T.hand[k].el===el)return T.hand[k]}
/* Das iPad meldet nach dem Wiederöffnen manchmal erst eine falsche Größe und sagt dann nicht Bescheid:
   dann lägen die Handkarten unter dem Bildschirm. Deshalb selbst nachmessen. */
var passtT=0,passtBis=0;
function passt(){if(T&&!document.hidden&&T.mass!==app.clientWidth+'x'+app.clientHeight)window.dispatchEvent(new Event('resize'))}
/* kurz nach dem Öffnen oft nachmessen, danach nur noch ab und zu: das kostet sonst dauernd Akku */
function passtOft(){passtBis=Date.now()+6000;clearTimeout(passtT);(function f(){passt();if(!document.hidden)passtT=setTimeout(f,Date.now()<passtBis?400:3000)})()}
['pageshow','focus'].forEach(function(e){window.addEventListener(e,passtOft,true)});
document.addEventListener('visibilitychange',passtOft);passtOft();
function los(){
  if(isHost&&SPIEL.sofort&&H.G&&(SPIEL.frisch(H.G)||H.G.phase==='end'&&H.G.winner!==null))H.G=null;
  if(isHost)view=snapshot();render();verbinde();if(isHost){if(SPIEL.sofort&&H.G)publish();else schedule()}}
