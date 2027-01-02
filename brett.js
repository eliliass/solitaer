/* Gemeinsamer Spieltisch für Mau-Mau, Schwimmen und Basra.
   Ein Spiel sagt nur, welche Karte wo liegen soll (SPIEL.karten). Woher sie kommt und wie sie fliegt, regelt der Tisch. */
var FARBE=['#f3c545','#37b9b4','#ff7a8a','#a98bff'],BUNT=[GOLD,TEAL,'#ff6f7d','#fff7e6','#a98bff'],LINKS=[0,.45,0,-.45];
function key(c){return c.s+'-'+c.r}
function vonKey(k){var a=k.split('-');return{s:+a[0],r:+a[1]}}
function relZu(p,mine){return (p-mine+4)%4}
function kname(c){return NAMES[c.s]+' '+(EIN[c.r]||c.r)}
function buildTable(){
  app.className='';
  app.innerHTML='<div class="top"><a class="pill" href="index.html" aria-label="Alle Spiele">‹</a><div class="pill badge"></div><span class="luft"></span>'+Zahl.frage()+leaveBtn()+'</div><div class="table"><div class="light"></div>'+
    '<svg class="star" viewBox="-100 -100 200 200" fill="none" stroke="#ffe2a8" stroke-width="1.6"><rect x="-62" y="-62" width="124" height="124"/><rect x="-62" y="-62" width="124" height="124" transform="rotate(45)"/><circle r="96"/><circle r="47"/></svg>'+
    [0,1,2,3].map(function(r){return '<div class="seat r'+r+'"><div class="av"><span></span><div class="dots"><i></i><i></i><i></i></div><div class="siege"></div></div><div><b>&nbsp;</b><small>&nbsp;</small></div><div class="bub"></div></div>'}).join('')+
    '</div><div class="room"></div><div id="layer"></div><canvas id="fx"></canvas><div id="ui"></div><div class="akt"></div>';
  T={timers:[],hand:{},k:{},wahl:{},deal:null,busy:false,fresh:true,panel:'',sent:0,ev:0,akt:''};
  T.S=Stage($('#layer'),$('#fx'));T.seats=[0,1,2,3].map(function(r){return $('.r'+r)});
  on('leave',leave);measure();
  $('#layer').addEventListener('pointerdown',function(e){
    var el=e.target.closest('.c');if(!el||!T||T.busy||T.sent)return;
    for(var k in T.k)if(T.k[k].el===el){e.preventDefault();SPIEL.tipp(k,T.k[k]);return}
  });
}
function measure(){
  var W=app.clientWidth,Hh=app.clientHeight,cw=Math.min(122,(W-20)/5.85,Hh*.112),ch=cw*1.42,R=document.documentElement.style;
  R.setProperty('--cw',cw.toFixed(1)+'px');R.setProperty('--ch',ch.toFixed(1)+'px');
  T.mass=W+'x'+Hh;T.cw=cw;T.ch=ch;T.W=W;$('.room').style.height=(ch*1.72+66)+'px';T.S.size();
  var a=app.getBoundingClientRect(),top=$('.table').getBoundingClientRect().top-a.top,up=T.seats[2].offsetTop+T.seats[2].offsetHeight;
  T.top=top;T.cx=W/2;T.cy=top+(up+T.seats[0].offsetTop)/2-8;T.handY=Hh-14-ch*.5;T.oben=top+up;T.unten=top+T.seats[0].offsetTop;
  [1,3].forEach(function(r){T.seats[r].style.top=(T.cy-top-38)+'px'});
  $('.star').style.left='50%';$('.star').style.top=(T.cy-top)+'px';$('.akt').style.top=(Hh-ch*1.72-68)+'px';
  T.pos=T.seats.map(function(e){var r=e.querySelector('.av').getBoundingClientRect();return{x:r.left-a.left+r.width/2,y:r.top-a.top+r.height/2}});
}
/* Platz in der eigenen Hand, bei vielen Karten in mehreren Reihen. g = Größe */
function platzHand(i,n,g){
  g=g||1;var cw=T.cw*g,ch=T.ch*g,R=n<=7?1:n<=16?2:n<=30?3:4,per=Math.ceil(n/R),row=Math.floor(i/per),cnt=row===R-1?n-per*(R-1):per,j=i-row*per;
  var pitch=Math.min(cw*(n<=4?1.04:.8),(T.W-24-cw)/Math.max(1,per-1)),u=cnt>1?(j/(cnt-1)*2-1)*Math.min(1,cnt/7):0,off=[0,.2,.5,.34,.23][R]*ch;
  return{x:T.cx+(j-(cnt-1)/2)*pitch,y:T.handY-T.ch*(g-1)*.5-(R===1?off:(R-1-row)*off)+u*u*6-5,r:u*4,s:g,f:0,z:200+row*20+j,kl:'hand'};
}
/* ---- Soll-Zustand herstellen: jede Karte fliegt von da, wo sie herkommt ---- */
function ordne(Z){
  var S=T.S,k,c,z,neu=0;
  for(k in Z){
    z=Z[k];c=T.k[k];var frisch=!c;
    if(frisch){var a=SPIEL.her(k)||{x:T.cx,y:T.cy,f:180};c=T.k[k]=S.add(k[0]==='d'?'':CARD_FACES[k.replace('-','_')],{x:a.x,y:a.y,s:a.s||.5,f:a.f===undefined?180:a.f,r:a.r||0,o:a.o===undefined?1:a.o});
      if(k[0]!=='d'){c.el.setAttribute('role','button');c.el.setAttribute('aria-label',kname(vonKey(k)))}}
    var kl='c'+(z.kl?' '+z.kl:'');if(c.el.className!==kl)c.el.className=kl;
    var o=z.o===undefined?1:z.o,h=z.h||0;
    if(frisch||c.t.x!==z.x||c.t.y!==z.y||c.t.r!==z.r||c.t.s!==z.s||c.t.f!==z.f||c.t.o!==o||c.t.h!==h||c.z!==z.z)
      S.to(c,{x:z.x,y:z.y,r:z.r,s:z.s,f:z.f,o:o,h:h},{R:z.R||(frisch?.46:.36),z:.84,wait:T.fresh?0:(z.wait||0)+(frisch?neu++*.05:0),v:frisch&&!T.fresh?{h:520}:null,zi:z.z});
  }
  for(k in T.k)if(!Z[k]){c=T.k[k];delete T.k[k];weg(c,T.fresh?null:SPIEL.hin(k))}
}
function weg(c,p){
  var S=T.S;c.el.className='c';if(!p){S.kill(c);return}
  S.to(c,{x:p.x,y:p.y,s:p.s||.3,r:p.r||0,f:p.f===undefined?180:p.f,h:0},{R:p.R||.52,z:1,wait:p.wait||0});
  later(((p.wait||0)+(p.R||.52)*.78)*1000,function(){S.to(c,{o:0},{R:.2,z:1});later(200,function(){S.kill(c)})});
}
/* n verdeckte Karten fliegen von a nach b */
function schick(n,a,b){for(var i=0;i<n;i++)(function(i){var c=T.S.add('',{x:a.x,y:a.y,s:a.s||1,f:180});T.S.z(c,150);T.S.to(c,{x:b.x,y:b.y,s:.34,r:30-i*14},{R:.46,z:1,wait:i*.09,v:{h:360}});later(i*90+360,function(){T.S.to(c,{o:0},{R:.16,z:1});later(170,function(){T.S.kill(c)})})})(i)}
/* ---- Mischen und reihum geben ---- */
function geben(G,mine){
  var S=T.S,hand=G.hands[mine],all=[],i;S.clear();T.k={};T.wahl={};T.busy=true;closePanel();
  var x=T.cx,y=T.cy,plaetze=[1,2,3,0].filter(function(r){return G.hands[(mine+r)%4].length}),je=Math.max.apply(null,G.hands.map(function(h){return h.length})),n=je*plaetze.length+3;
  for(i=0;i<n;i++){var c=S.add('',{x:x,y:y-60,s:.9,f:180,o:0});c.i=i;S.z(c,100+i);all.push(c);S.to(c,{y:y-i*.4,o:1},{R:.35,z:.9})}
  [0,1].forEach(function(k){
    later(240+k*310,function(){all.forEach(function(c){var l=c.i%2?1:-1;S.to(c,{x:x+l*T.cw*.62,r:l*9},{R:.24,z:.8})})});
    later(400+k*310,function(){all.forEach(function(c){S.to(c,{x:x,r:0},{R:.2,z:.85,wait:c.i*.004})})});
  });
  later(880,function(){
    var w=0,m=0;
    for(var g=0;g<je;g++)plaetze.forEach(function(r){
      var c=all.pop(),t=w++*.062;if(!r)Ton.spiel('gib',{nach:t+.08,laut:.6});
      if(r===0){var h=hand[m],q=platzHand(m,hand.length,SPIEL.gross),k=key(h);m++;c.fa.innerHTML=CARD_FACES[h.s+'_'+h.r];T.k[k]=c;c.el.setAttribute('role','button');c.el.setAttribute('aria-label',kname(h));
        S.to(c,{x:q.x,y:q.y,r:q.r,s:q.s,f:0},{R:.46,z:.8,wait:t,v:{h:650}});later(t*1000+80,function(){S.z(c,q.z)})}
      else{var p=T.pos[r];S.to(c,{x:p.x,y:p.y,s:.36,r:(r-2)*40+180},{R:.42,z:1,wait:t,v:{h:460}});later(t*1000+330,function(){S.to(c,{o:0},{R:.2,z:1});later(200,function(){S.kill(c)})})}
    });
    all.forEach(function(c,i){T.k['d'+i]=c});
    later(w*62+430,function(){T.busy=false;if(view&&view.G)render()});
  });
}
/* ---- Knöpfe über der Hand ---- */
function knoepfe(l){
  var sig=JSON.stringify(l.map(function(b){return[b.id,b.t,b.kl,b.aus]})),e=$('.akt');if(T.akt===sig)return;T.akt=sig;
  Weich.umbau(e,function(){
    var alt={},vor=null;e.querySelectorAll('button[id]').forEach(function(k){alt[k.id]=k});
    l.forEach(function(b){
      var k=alt[b.id];delete alt[b.id];if(!k){k=document.createElement('button');k.id=b.id}
      text(k,b.t);k.classList.remove('go');if(b.kl)k.classList.add(b.kl);k.disabled=!!b.aus;k.onclick=function(){if(T&&!T.busy&&!T.sent)b.f(k)};
      var soll=vor?vor.nextSibling:e.firstChild;if(soll!==k)e.insertBefore(k,soll);vor=k;
    });
    for(var i in alt)alt[i].remove();
  });
}
/* Zug abschicken. Kommt keine Antwort, wird der Tisch nach kurzer Zeit wieder frei. */
function tu(a){if(T.sent)return;var v=T.sent=view.G.v,t=T;T.wahl={};closePanel();knoepfe([]);setTimeout(function(){if(T===t&&T&&T.sent===v){T.sent=0;if(!gone)render()}},2500);doAct(a)}
function nein(c){T.S.to(c,{},{R:.3,z:.35,v:{r:170}})}
function sage(t){Weich.fort($('.says:not(.geht)'));var e=document.createElement('div');e.className='says';e.textContent=t;e.style.top=(T.cy-20)+'px';$('#ui').appendChild(e);spring(e,[{transform:'translateX(-50%) translateY(12px) scale(.9)',opacity:0},{transform:'translateX(-50%)',opacity:1}],520);later(1500,function(){Weich.fort(e,280)})}
/* großer Schriftzug mit Wucht */
function wucht(t,farbe){
  var e=document.createElement('div');e.className='wucht';e.textContent=t;e.style.top=(T.cy-T.ch*.2)+'px';e.style.color=farbe;$('#ui').appendChild(e);
  spring(e,[{transform:'scale(3) rotate(-14deg)',opacity:0,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:'scale(.95) rotate(-5deg)',opacity:1,offset:.28},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.8},{transform:'scale(1.1) rotate(-5deg)',opacity:0}],1250,{e:'linear',hold:900});
  later(200,function(){Ton.spiel('stempel',{laut:.7});kick(10);T.S.ring(T.cx,T.cy,40,T.W*.6,farbe,{lw:8,life:.7});T.S.sparks(T.cx,T.cy,46,farbe,760)});later(1300,function(){e.remove()});
}
function puls(rel,farbe){var p=T.pos[rel];T.S.ring(p.x,p.y,18,72,farbe,{lw:5});spring(T.seats[rel].querySelector('.av'),[{transform:'scale(1)'},{transform:'scale(1.16)',easing:'ease-in-out'},{transform:'scale(1)'}],560,{e:'ease-out',f:'none'})}
function feiern(){
  var S=T.S;for(var i=0;i<6;i++)later(200+i*420,function(){var x=T.W*(.12+Math.random()*.76),y=T.cy*(.4+Math.random()*.8),c=BUNT[Math.floor(Math.random()*5)];S.ring(x,y,5,90,c,{lw:4});S.sparks(x,y,34,c,560);S.confetti(x,y,18,BUNT,420)});
  later(200,function(){S.confetti(0,T.cy+140,60,BUNT,1150,true);S.confetti(T.W,T.cy+140,60,BUNT,1150,true)});
}
/* Tafel am Rundenende. o: titel, zeilen (HTML), knopf, sieg, ton, punkte, zaehlt */
function tafel(G,o){
  if(!openPanel('end'+G.round,'<h2>'+o.titel+'</h2>'+(o.unter?'<p>'+o.unter+'</p>':'')+'<div class="stand '+(o.kl||'')+'">'+o.zeilen.join('')+'</div><div class="row"><button class="go" id="next">'+o.knopf+'</button></div>'))return;
  if(o.ton)Ton.spiel(o.ton,{nach:.2});if(o.zaehlt)werten(G.gid&&G.gid+G.round,o.sieg?o.punkte:0,o.sieg);else rundeZaehlt(G.gid&&G.gid+'r'+G.round);
  on('next',function(){doAct({t:'next'})});if(o.sieg)feiern();else if(o.ton==='frei')rundensieg();
}
/* gewonnene Runde: ein kurzer Schauer, das große Feuerwerk bleibt dem Spielsieg */
function rundensieg(){[.5,.24,.76].forEach(function(f,i){later(180+i*190,function(){var x=T.W*f,y=T.cy*(i?.62:.46);T.S.ring(x,y,8,80,GOLD,{lw:4});T.S.sparks(x,y,24,GOLD,480);T.S.confetti(x,y,14,BUNT,360)})})}
/* Laune der Computergegner: am Rundenende und wenn jemand plötzlich viele Karten ziehen muss */
function launeVon(G,s){
  if(G.phase!=='end'||T.busy)return'';
  if(G.rang)return G.rang.indexOf(s)<2?'f':G.rang.indexOf(s)===3?'s':'';
  if(G.durak!==undefined&&G.durak!==null)return G.durak===s?'s':'f';
  if(G.verl&&G.verl.length)return G.verl.indexOf(s)>=0?'s':'f';
  var w=typeof G.winner==='number'?G.winner:typeof G.sieger==='number'?G.sieger:typeof G.aus==='number'?G.aus:G.res&&typeof G.res.sieg==='number'?G.res.sieg:null;
  return w===null?'':(SPIEL.teams?w%2===s%2:w===s)?'f':'s';
}
function launen(G,s,e){
  var n=G.hands&&G.hands[s]?G.hands[s].length:0,war=T.hz=T.hz||{};
  Gesicht.laune(e,launeVon(G,s));if(G.phase==='play'&&war['r'+s]===G.round&&war[s]&&n-war[s]>1)Gesicht.laune(e,'s',2600);war[s]=n;war['r'+s]=G.round;
}
function render(){
  if(gone)return;
  var v=view;
  if(!v||!v.G){if(document.activeElement&&document.activeElement.id==='nick')return;lobby(v);return}
  var G=v.G,mine=v.seats.indexOf(me),i;
  if(mine<0){tearDown();app.innerHTML='<div class="lobby">'+(live?'Kein Platz frei, alle vier sind besetzt.':'Verbinde …')+'</div>';return}
  if(!T)Weich.szene(app,buildTable);
  if(T.sent&&T.sent!==G.v)T.sent=0;
  wort(document.getElementById('leave'),armed?'Wirklich?':'Verlassen');
  if(T.deal!==G.round){var neu=SPIEL.frisch(G);T.deal=G.round;T.ev=G.id;if(neu)geben(G,mine)}
  for(i=0;i<4;i++){
    var s=(mine+i)%4,e=T.seats[i],bot=!v.seats[s],n=nameOf(v,s,mine),active=G.turn===s&&!T.busy&&G.phase==='play',f=SPIEL.sitz(G,s,mine);
    e.style.setProperty('--t',SPIEL.farbe(s));
    var av=e.querySelector('.av span'),bild=bot?null:bildVon(v,s),mark=bot?'bot'+n:bild||(i?n:nick)[0].toUpperCase();if(av.dataset.m!==mark){av.dataset.m=mark;if(bot)av.innerHTML=Gesicht.svg(n);else if(bild)av.innerHTML='<img src="'+bild+'" alt="">';else av.textContent=mark;if(!T.fresh)stups(e.querySelector('.av'),.8)}
    launen(G,s,e);var sm=e.querySelector('small');text(e.querySelector('b'),n+(v.away[s]?' (weg)':''));text(sm,i===0&&active&&f.dran?f.dran:f.t);sm.classList.toggle('knapp',!!f.knapp&&!T.busy);
    var si=e.querySelector('.siege');if(si.textContent!==f.marke){text(si,f.marke);if(!T.fresh)stups(si,1.25)}si.classList.toggle('on',!!f.marke);
    e.classList.toggle('turn',active);e.classList.toggle('think',active&&i>0);e.classList.toggle('raus',!!f.raus);
    var bub=e.querySelector('.bub'),said=T.busy?'':G.said[s]||'';if(said){if(bub.textContent!==said&&bub.classList.contains('on'))spring(bub,[{opacity:.2},{opacity:1}],200,{f:'none'});text(bub,said);bub.classList.toggle('no',said==='Ich schiebe');bub.classList.toggle('wut',/!$/.test(said))}
    bub.classList.toggle('on',!!said);
    if(active)$('.light').style.transform='translate('+(T.pos[i].x*.85+T.cx*.15-8)+'px,'+((T.pos[i].y*.8+T.cy*.2)-T.top)+'px)';
  }
  var ba=$('.badge'),bt=SPIEL.tafelText(G,mine);if(ba.innerHTML!==bt&&T.bt!==bt){T.bt=bt;ba.innerHTML=bt;if(!T.fresh)stups(ba,1.07)}
  if(!T.busy){
    var neuEv=T.ev!==G.id&&!T.fresh;T.ev=G.id;
    for(var q in T.wahl)if(!SPIEL.gueltig(G,mine,q))delete T.wahl[q];
    if(neuEv&&SPIEL.vorher)SPIEL.vorher(G,mine,v);
    ordne(SPIEL.karten(G,mine));
    if(neuEv)SPIEL.nachher(G,mine,v);
    if(G.phase==='end')SPIEL.ende(v,G,mine);else if(T.panel.indexOf('end')===0)closePanel();
  }
  var dran=!T.busy&&!T.sent&&G.phase==='play'&&G.turn===mine;
  /* nebenbei: was man auch tun darf, wenn jemand anders dran ist */
  knoepfe(dran?SPIEL.knoepfe(G,mine):SPIEL.nebenbei&&!T.busy&&!T.sent&&G.phase==='play'?SPIEL.nebenbei(G,mine):[]);
  T.fresh=false;
}
window.addEventListener('resize',function(){if(!T)return;measure();if(T.busy||!view.G)return;if(T.pan)T.pan.style.top=T.cy+'px';ordne(SPIEL.karten(view.G,view.seats.indexOf(me)))});
/* Computer und abwesende Spieler: gemeinsames Muster für plan() */
function botDran(G){var id=H.seats[G.turn];return !(id&&present(id))}
function botZug(G,ms){botT=setTimeout(function(){act(G,G.turn,botAct(G,G.turn));publish()},ms)}
los();
