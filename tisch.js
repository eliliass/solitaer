document.body.insertAdjacentHTML('beforeend',CARD_DEFS);
var app=document.getElementById('app'),qs=new URLSearchParams(location.search);
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function rnd(n){var a='abcdefghjkmnpqrstuvwxyz23456789',s='',i;for(i=0;i<n;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
var room=(qs.get('raum')||'').replace(/[^a-z0-9]/g,'').slice(0,12);
if(!room){room=ls(SPIEL.pre+'room')||rnd(8);ls(SPIEL.pre+'room',room);ls(SPIEL.pre+'host_'+room,'1');history.replaceState(null,'','?raum='+room)}
var isHost=ls(SPIEL.pre+'host_'+room)==='1';
var me=ls('tar_id')||rnd(10);ls('tar_id',me);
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
function present(id){return id===me||Date.now()-(seen[id]||0)<20000}
function snapshot(){
  return{seats:H.seats,names:H.names,hat:hat(),cfg:H.cfg,G:H.G,away:H.seats.map(function(id){return !!id&&!present(id)})};
}
function publish(){
  if(!isHost)return;
  if(H.G)H.G.v++;
  ls(SPIEL.pre+'state_'+room,JSON.stringify(H));
  view=JSON.parse(JSON.stringify(snapshot()));send('view',view);render();schedule();
}
/* Computer und abwesende Spieler ziehen, der Tisch wird abgeräumt: das regelt jedes Spiel selbst */
function schedule(){
  clearTimeout(botT);if(H.G)SPIEL.plan(H.G);
}
function sit(id){
  if(H.seats.indexOf(id)>=0)return;
  var order=[2,1,3],i,s;
  for(i=0;i<3;i++){s=order[i];if(!H.seats[s]){H.seats[s]=id;return}}
  for(i=0;i<3;i++){s=order[i];if(!present(H.seats[s])){H.seats[s]=id;return}}
}
function hostAct(id,a){
  var p=H.seats.indexOf(id);if(p<0||!H.G||a.t==='clear')return;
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
    if(back||!known||neu)publish();
  });
  ch.on('broadcast',{event:'act'},function(m){if(isHost&&H.G&&(m.payload.v===H.G.v||m.payload.a.t==='doubt'))hostAct(String(m.payload.id),m.payload.a)});
  ch.on('broadcast',{event:'emo'},function(m){emoZeigen(String(m.payload.id),+m.payload.e)});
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
  setTimeout(function(){location.href='index.html'},350);
}
/* ---------- Anzeige ---------- */
/* Computer haben am Tisch einen Namen, das Robotergesicht zeigt, wer keiner ist */
var BOTS=['Karim','Yara','Sami','Nour'];
function nameOf(v,seat,mine){var id=v.seats[seat];if(!id)return v.G?BOTS[seat]:'Computer';if(seat===mine)return 'Du';return v.names[id]||'Spieler'}
function esc(s){return String(s).replace(/[<>&"]/g,'')}
function invite(b){
  onlineGehen();
  var url=location.origin+location.pathname+'?raum='+room;
  if(navigator.share){navigator.share({title:SPIEL.name,url:url}).catch(function(){});return}
  navigator.clipboard.writeText(url).then(function(){b.textContent='Link kopiert'},function(){prompt('Link kopieren:',url)});
}
function on(id,f){var e=document.getElementById(id);if(e)e.onclick=function(){f(e)}}
/* ---------- Gemeinsame Anzeige ---------- */
var lobbySeen=null;
var T=null,GOLD='#ffd566',TEAL='#5fe0da',ROBOT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V4.5M9 13v1M15 13v1"/><circle cx="12" cy="3.6" r="1" fill="currentColor"/></svg>';
var TONK='<button class="pill tonk" data-stumm></button>';
/* Wer neu am Tisch sitzt, wird kurz angekündigt */
function lobby(v){
  tearDown();
  var mine=v?v.seats.indexOf(me):-1,first=!lobbySeen,old=lobbySeen||{};lobbySeen={};
  var seats=v?'<div class="sitz">'+[0,1,2,3].map(function(s){var n=nameOf(v,s,mine),neu=old[s]&&old[s]!==n;lobbySeen[s]=n;
    return '<div class="'+(neu?'neu':'')+'" style="--t:'+SPIEL.farbe(s)+'"><small>'+(SPIEL.teams?'Team '+(s%2?'B':'A'):'Platz '+(s+1))+'</small>'+(bildVon(v,s)?'<img class="lbild" src="'+bildVon(v,s)+'" alt="">':'')+esc(n)+'</div>'}).join('')+'</div>':'';
  function opt(k,val,t){return '<button data-k="'+k+'" data-v="'+val+'" class="'+(String(v.cfg[k])===String(val)?'on':'')+'">'+t+'</button>'}
  app.className=first?'fresh':'';
  app.innerHTML='<div class="top"><a class="pill" href="index.html">‹ Spiele</a><span class="luft"></span>'+TONK+leaveBtn()+'</div><div class="lobby"><h1>'+SPIEL.name+'</h1><div>'+(!online?'':live?(v?'':'Warte auf den Gastgeber …'):'Verbinde …')+'</div>'+
    '<label>Dein Name</label><input id="nick" maxlength="12" value="'+esc(nick)+'">'+seats+
    (SPIEL.lobby?SPIEL.lobby(v,opt):'')+
    '<div class="row"><button id="inv">Link an Freund</button>'+(isHost?'<button class="go" id="start">Los geht’s</button>':'')+'</div>'+
    (isHost?'<p style="font-size:12px;opacity:.7">Lass diese Seite offen, du bist der Gastgeber. Freie Plätze übernimmt der Computer.</p>':'')+'</div>';
  Ton.malen();if(app.querySelector('.sitz .neu'))Ton.spiel('gut');
  document.getElementById('nick').onchange=function(){nick=clean(this.value)||'Spieler';ls('sol_nick',nick);if(isHost){H.names[me]=nick;publish()}else hello()};
  on('inv',invite);on('leave',leave);on('start',function(){H.G=newGame(H.cfg);H.G.gid=rnd(8);publish()});
  app.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k,x=b.dataset.v;H.cfg[k]=k==='target'?+x:x==='true';publish()}});
}
function isRed(s){return s===1||s===2}
function $(q){return app.querySelector(q)}
function later(ms,f){var t=T,id=setTimeout(function(){if(T===t&&T)f()},ms);T.timers.push(id);return id}
function tearDown(){if(!T)return;T.timers.forEach(clearTimeout);T.S.clear();T=null}
function wob(key){var h=0;for(var i=0;i<key.length;i++)h=(h*31+key.charCodeAt(i))|0;return ((h%1000)/1000)}
function spring(el,frames,ms,o){o=o||{};if(!el||!el.animate)return null;if(REDUCE)ms=Math.min(ms,o.hold||150);
  return el.animate(frames,{duration:ms,easing:o.e||'cubic-bezier(.25,1.25,.4,1)',delay:o.d||0,fill:o.f||'both'})}
function kick(px){spring($('.table'),[{transform:'none'},{transform:'translate('+px+'px,'+(-px*.6)+'px)'},{transform:'translate('+(-px*.7)+'px,'+(px*.5)+'px)'},{transform:'translate('+(px*.3)+'px,0)'},{transform:'none'}],320,{e:'linear',f:'none'})}
function closePanel(){var p=T.pan;T.panel='';if(!p)return;T.pan=null;p.style.pointerEvents='none';var a=spring(p,[{opacity:1,transform:'translate(-50%,-50%)'},{opacity:0,transform:'translate(-50%,-50%) scale(.86)'}],170,{e:'ease-in'});if(a)a.onfinish=function(){p.remove()};else p.remove()}
function openPanel(sig,html){
  if(T.panel===sig)return false;closePanel();T.panel=sig;var p=document.createElement('div');p.className='panel';p.innerHTML=html;p.style.top=T.cy+'px';$('#ui').appendChild(p);T.pan=p;
  spring(p,[{opacity:0,transform:'translate(-50%,-50%) translateY(50px) scale(.8)'},{opacity:1,transform:'translate(-50%,-50%)'}],420);
  p.querySelectorAll('button').forEach(function(b,i){spring(b,[{opacity:0,transform:'translateY(18px) scale(.6)'},{opacity:b.disabled?.3:1,transform:'none'}],380,{d:90+i*32,f:'backwards'})});return true;
}
function count(el,from,to){if(REDUCE||from===to){el.textContent=to;return}var t0=performance.now();(function f(n){var u=Math.min(1,(n-t0)/900),e=1-Math.pow(1-u,3);el.textContent=Math.round(from+(to-from)*e);if(u<1)requestAnimationFrame(f)})(t0)}
function text(e,t){if(e.textContent!==t)e.textContent=t}
function glyph(s){return '<svg class="su" viewBox="0 0 100 100"><use href="#s'+s+'"/></svg>'}
/* ---- Emojis: auf das eigene Bild tippen, alle am Tisch sehen es ---- */
var EMO=['😂','😎','😱','😡','👏','🫡'],emoZeit=0;
function emoZeigen(id,e){
  if(!T||!view||!EMO[e])return;var s=view.seats.indexOf(id),mine=view.seats.indexOf(me);if(s<0||mine<0)return;
  var sitz=T.seats[(s-mine+4)%4],av=sitz.querySelector('.av'),d=document.createElement('div');d.className='emo';d.textContent=EMO[e];av.appendChild(d);Ton.spiel('gut',{laut:.5,hoch:1.2});
  var a=spring(d,[{transform:'scale(0) rotate(-30deg)',opacity:0},{transform:'scale(1.25) rotate(8deg)',opacity:1,offset:.12},{transform:'scale(1)',opacity:1,offset:.2},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.5},{transform:'scale(1) rotate(5deg)',opacity:1,offset:.8},{transform:'scale(.5) translateY(-16px)',opacity:0}],2300,{hold:2000});
  if(a)a.onfinish=function(){d.remove()};else setTimeout(function(){d.remove()},2000);
}
function emoLeiste(){
  var alt=document.querySelector('.emos');if(alt){alt.remove();return}
  var l=document.createElement('div');l.className='emos';l.innerHTML=EMO.map(function(e,i){return '<button data-e="'+i+'">'+e+'</button>'}).join('');
  l.style.top=(T.pos[0].y-88)+'px';$('#ui').appendChild(l);spring(l,[{transform:'translateX(-50%) translateY(16px) scale(.7)',opacity:0},{transform:'translateX(-50%)',opacity:1}],320);
  l.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;l.remove();if(Date.now()-emoZeit<1200)return;emoZeit=Date.now();emoZeigen(me,+b.dataset.e);send('emo',{id:me,e:+b.dataset.e})};
}
document.addEventListener('click',function(e){
  if(T&&e.target.closest&&e.target.closest('.seat.r0')){Ton.spiel('tipp');emoLeiste();return}
  var l=document.querySelector('.emos');if(l&&!l.contains(e.target))l.remove();
});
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
    later(270+k*330,function(){Ton.spiel('mischen',{laut:.8,hoch:1.18})});
    later(430+k*330,function(){all.forEach(function(c){S.to(c,{x:x,r:0},{R:.2,z:.85,wait:c.i*.0035})});S.ring(x,y,20,90,'#ffe2a8',{al:.25,lw:2})});
  });
  later(960,function(){all.forEach(function(c){
    var w=c.i*.036;Ton.spiel('gib',{nach:w+.09,laut:c.own>=0?.9:.45,links:c.own>=0?0:(c.rel-2)*-.5});
    if(c.own>=0){var t=slot(c.own,13);S.to(c,{x:t.x,y:t.y,r:t.r,s:1,f:0},{R:.46,z:.8,wait:w,v:{h:700,r:160}});var key=list[c.own].s+'-'+list[c.own].r;T.hand[key]=c;c.key=key;
      later(w*1000+90,function(){S.z(c,t.z)})}
    else{var p=T.pos[c.rel];S.to(c,{x:p.x,y:p.y,s:.36,r:(c.rel-2)*40+360,o:1},{R:.42,z:1,wait:w,v:{h:500}});later(w*1000+330,function(){S.to(c,{o:0},{R:.2,z:1});later(200,function(){S.kill(c)})})}
  })});
  later(960+37*36+430,function(){var los=function(){T.busy=false;if(view&&view.G)render()};if(fertig)fertig(los);else los()});
}
/* Klingt genau dann, wenn man neu an der Reihe ist */
function dranTon(ja){if(ja&&!T.warDran&&!T.fresh)Ton.spiel('dran',{nach:.12});T.warDran=ja}
/* Sieg und Punkte zählen im Profil, aber jede Runde nur einmal (auch nach Neuladen) */
function werten(key,punkte,sieg){if(!key||ls('gebucht')===key)return;ls('gebucht',key);if(window.Konto)Konto.buchen(punkte,1,sieg?1:0)}
function find(el){for(var k in T.hand)if(T.hand[k].el===el)return T.hand[k]}
/* Das iPad meldet nach dem Wiederöffnen manchmal erst eine falsche Größe und sagt dann nicht Bescheid:
   dann lägen die Handkarten unter dem Bildschirm. Deshalb selbst nachmessen. */
function passt(){if(T&&!document.hidden&&T.mass!==app.clientWidth+'x'+app.clientHeight)window.dispatchEvent(new Event('resize'))}
['visibilitychange','pageshow','focus'].forEach(function(e){window.addEventListener(e,passt,true)});
document.addEventListener('visibilitychange',passt);setInterval(passt,400);
function los(){if(isHost)view=snapshot();render();verbinde();if(isHost)schedule()}
