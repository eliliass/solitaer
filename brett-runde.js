/* Gemeinsamer Aufbau der Brettspiele. Vor party.js laden.
   NAME-regeln.js meldet REGELN (nur Logik), NAME.html meldet BRETT (nur Anzeige). Alles andere steht hier:
   Plätze, Reihenfolge, Bots, Spielstand, Weitergeben an einem Handy, Ende. Beschreibung: BRETT.md */
var BR_FARBEN=['#f3c545','#ff7a8a','#37b9b4','#a98bff'],BR_BOTS=['Karim','Yara','Sami','Nour','Lina','Omar'],BR=null;
var BR_ROBOTER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 8V4.5M9 13v1M15 13v1"/><circle cx="12" cy="3.6" r="1" fill="currentColor"/></svg>';
document.body.classList.add("brettseite");
function brMensch(id){return !!id&&id!=='bot'}
/* ---------- Schnittstelle für party.js ---------- */
function neu(cfg,ids,alt){
  cfg=cfg||{};alt=alt||{};
  var n=Math.min(REGELN.max,Math.max(REGELN.min,cfg.plaetze||ids.length+(cfg.bots||0))),sitz=[],i;
  for(i=0;i<n;i++)sitz.push(ids[i]||'bot');
  /* Revanche: Seiten tauschen. Wird eine noch unberührte Partie neu aufgestellt, bleibt es beim Tausch */
  var tausch=n===2&&!!alt.sitz&&(alt.phase==='ende'?alt.sitz.join()===sitz.join():!!alt.tausch);if(tausch)sitz.reverse();
  return{n:(alt.n||0)+1,runde:(alt.runde||0)+1,gid:Math.random().toString(36).slice(2,10),phase:'spiel',sitz:sitz,
    stufe:cfg.stufe||2,S:REGELN.start(n,cfg),z:0,mz:0,tausch:tausch,letzt:null,erg:null,dabei:sitz.filter(brMensch),ende:0};
}
function brZug(G,zug){
  var s=REGELN.dran(G.S);
  if(!REGELN.tue(G.S,zug))return false;
  G.z++;G.letzt={s:s,zug:zug};G.ende=0;
  var e=REGELN.ende(G.S);if(e){G.phase='ende';G.erg=e}
  return true;
}
function act(G,id,a){
  if(G.phase==='ende'||a.t!=='zug'||a.z!==G.z||G.sitz[REGELN.dran(G.S)]!==id)return false;
  if(!brZug(G,a.zug))return false;G.mz++;return true;
}
function pruefe(G,da,spieler){
  var neues=false;
  if(G.phase==='ende')return false;
  G.sitz.forEach(function(id,s){if(brMensch(id)&&spieler.indexOf(id)<0){G.sitz[s]='bot';neues=true}});
  spieler.forEach(function(id){
    if(G.sitz.indexOf(id)>=0||da.indexOf(id)<0||id.indexOf('~')>=0)return;
    var s=G.sitz.indexOf('bot');if(s>=0){G.sitz[s]=id;neues=true}
  });
  G.dabei=G.sitz.filter(brMensch);
  var id=G.sitz[REGELN.dran(G.S)],auto=id==='bot'||da.indexOf(id)<0;
  if(!auto&&G.ende){G.ende=0;neues=true}
  else if(auto&&!G.ende){G.ende=Date.now()+(BRETT.tempo||600);neues=true}
  return neues;
}
function zeit(G){
  if(G.phase==='ende')return;G.ende=0;
  var zug=brKopf.hol(G)||REGELN.bot(G.S,G.stufe,90);
  if(!zug||!brZug(G,zug)){var l=REGELN.zuege(G.S);if(l.length)brZug(G,l[Math.floor(Math.random()*l.length)])}
}
/* Der Computergegner denkt in einem eigenen Faden, schon während seiner Pause. Geht das nicht, rechnet zeit() wie früher selbst. */
var brKopf=(function(){
  var faden,auf=null,erg=null,ruf=null,uhr=null;
  function id(G){return G.gid+'-'+G.z}
  function fertig(){clearTimeout(uhr);var f=ruf;ruf=null;if(f)f()}
  function aus(){if(faden)faden.terminate();faden=null;auf=null;fertig()}
  function start(){
    if(faden!==undefined)return;faden=null;
    try{
      var d=[].map.call(document.querySelectorAll('script[src*="-regeln.js"],script[src*="-worte.js"]'),function(s){return s.getAttribute('src')});
      d.sort(function(a,b){return /-worte/.test(b)-/-worte/.test(a)});
      if(location.protocol==='file:'||!window.Worker||!d.length)return;
      faden=new Worker('bot-arbeiter.js?v=2',{name:d.join(',')});
      faden.onmessage=function(e){if(e.data.id!==auf)return;auf=null;erg=e.data;fertig()};
      faden.onerror=function(e){if(e.preventDefault)e.preventDefault();aus()};
    }catch(x){faden=null}
  }
  return{
    /* Auftrag geben, sobald feststeht, dass der Computer dran ist */
    denk:function(G){
      if(G.phase==='ende')return;start();var i=id(G);if(!faden||auf===i||erg&&erg.id===i)return;
      auf=i;erg=null;faden.postMessage({id:i,S:G.S,stufe:G.stufe});
    },
    /* Zeit ist um, der Zug aber noch nicht da: gleich noch einmal rufen, höchstens 3 s warten */
    warte:function(G,f){if(!faden||auf!==id(G))return false;ruf=f;clearTimeout(uhr);uhr=setTimeout(aus,3000);return true},
    hol:function(G){var e=erg;erg=null;return e&&e.id===id(G)?e.zug:null}
  };
})();
/* ---------- Anzeige ---------- */
function brName(G,s){var id=G.sitz[s];if(id!=='bot')return nameVon(id);/* erst die Menschen, dann die Computer: so behält ein Gegner seinen Namen, auch wenn die Plätze tauschen */var h=0,k=0;G.sitz.forEach(function(x,i){if(x&&x!=='bot')h++;if(x==='bot'&&i<s)k++});return BR_BOTS[(h+k)%6]}
function brLokale(G){return G.sitz.filter(function(i){return brMensch(i)&&hier(i)})}
function brOptionen(){
  var o=Zahl.stand(BRETT.pre,SPIEL.sitze).opt;
  return (BRETT.optionen||[]).map(function(x){var jetzt=o[x.k]!==undefined?o[x.k]:x.werte[0][0];
    return '<label>'+x.label+'</label><div class="chips">'+x.werte.map(function(w){return '<button data-k="'+x.k+'" data-v="'+w[0]+'" class="'+(w[0]===jetzt?'on':'')+'">'+w[1]+'</button>'}).join('')+'</div>'}).join('')+
    '<ul class="regeln">'+BRETT.regeln.map(function(r){return '<li>'+r+'</li>'}).join('')+'</ul>';
}
function brLeute(G){
  var box=BR.wurzel.querySelector('.br-leute'),d=REGELN.dran(G.S),farben=BRETT.farben||BR_FARBEN;
  var sig=G.sitz.map(function(id,s){return brName(G,s)+(id==='bot'?'':gesicht(id).length)}).join();
  if(box.dataset.sig!==sig){box.dataset.sig=sig;box.className='br-leute n'+G.sitz.length;
    box.innerHTML=G.sitz.map(function(id,s){var bot=id==='bot';return '<div class="br-wer" style="--t:'+farben[s]+'"><span class="br-av">'+(bot?Gesicht.svg(brName(G,s)):gesicht(id))+'</span><span><b>'+brName(G,s)+'</b><small></small></span></div>'}).join('')}
  [].forEach.call(box.children,function(e,s){e.classList.toggle('dran',s===d&&G.phase!=='ende');Gesicht.laune(e,G.phase!=='ende'||!G.erg||G.erg.sieger<0?'':G.erg.sieger===s?'f':'s');text(e.querySelector('small'),BRETT.info?String(BRETT.info(G.S,s)):'')});
}
function brSage(G,ctx){
  var t=BRETT.text?BRETT.text(ctx):'';
  if(!t&&G.phase!=='ende'){var id=G.sitz[ctx.dran];t=id===me&&brName(G,ctx.dran)==='Du'?'Du bist dran':brName(G,ctx.dran)+' ist dran'}
  var p=BR.wurzel.querySelector('.br-info');if(p.textContent!==t)p.textContent=t;
}
function brKnoepfe(ctx){
  var fuss=BR.wurzel.querySelector('.br-fuss'),l=ctx.ende||!BRETT.knoepfe?[]:BRETT.knoepfe(ctx)||[];
  var sig=JSON.stringify(l);if(fuss.dataset.sig===sig)return;fuss.dataset.sig=sig;fuss.innerHTML='';
  l.forEach(function(b){var k=document.createElement('button');k.textContent=b.t;k.className=b.kl||'';k.disabled=!!b.aus;
    k.onclick=function(){if(b.tun)b.tun();else ctx.zug(b.zug)};fuss.appendChild(k)});
}
/* Weitergeben: Geheimes erst zeigen, wenn der Richtige das Handy hat */
function brDecke(G,wem){
  var d=BR.wurzel.querySelector('.br-decke');
  if(wem<0){if(d)d.remove();return}
  if(d)return;d=document.createElement('div');d.className='br-decke';
  var m=BRETT.meldung?BRETT.meldung(G.S):'';
  d.innerHTML=(m?'<p>'+m+'</p>':'')+'<h2>Gib das Handy an '+brName(G,wem)+'</h2><button class="go">Ich bin '+brName(G,wem)+'</button>';
  d.querySelector('button').onclick=function(){BR.offen=wem;d.remove();if(view&&view.G)SPIEL.stand(view.G,view)};
  BR.wurzel.appendChild(d);
}
function brSchluss(G){
  if(BR.wurzel.querySelector('.br-ende'))return;
  var e=G.erg,w=e.sieger,ich=w>=0&&G.sitz[w]===ICH&&brLokale(G).length<2,d=document.createElement('div');d.className='br-ende';
  d.innerHTML='<div><h2>'+(G.sitz.length===1?'Fertig':w<0?'Unentschieden':ich?'Du hast gewonnen!':brName(G,w)+' gewinnt')+'</h2>'+(e.text?'<p>'+e.text+'</p>':'')+
    (e.punkte?'<div class="rang">'+e.punkte.map(function(p,s){return{p:p,s:s}}).sort(function(a,b){return b.p-a.p}).map(function(x){return '<div class="'+(x.s===w?'s1':'')+'"><span>'+brName(G,x.s)+'</span><b>'+x.p+'</b></div>'}).join('')+'</div>':'')+
    '<div class="br-knopf"><button class="br-zu">Brett ansehen</button><button class="go br-nochmal">Noch eine Runde</button></div></div>';
  BR.wurzel.appendChild(d);
  /* Casino-Chips: nur wer selbst mitgespielt hat, und erst nach ein paar Zügen */
  if(window.Kasse&&G.z>=8&&brLokale(G).length)Kasse.partie(ich,G.gid);
  spring(d.firstChild,[{opacity:0,scale:.9},{opacity:1,scale:1}],520);
  d.querySelector('.br-zu').onclick=function(){d.classList.add('klein')};
  d.querySelector('.br-nochmal').onclick=function(){var b=this;b.disabled=true;setTimeout(function(){b.disabled=false},2500);tu({t:'nochmal'})};
  if(!BR.spaet){Ton.spiel(ich?'sieg':'schade',{nach:.2});if(ich)feiern()}
}
/* Schlag: der Angreifer kommt an, es kracht, die Figur wird weggeschleudert und landet beim Schläger.
   e: geschlagene Figur (HTML oder SVG). o: nach (ms bis zum Treffer), von (Element des Angreifers vor dem Zug), farben (Splitter),
   ziel (Element, wo sie landet), brett (wackelt), gross (wertvolle Figur), an (wenn sie gelandet ist) */
function brSchlag(e,o){
  if(REDUCE||!e.animate||document.hidden){e.remove();if(o.an)o.an();return}
  var r=e.getBoundingClientRect(),v=o.von||{x:r.left+r.width/2,y:r.top+r.height},x=r.left+r.width/2,y=r.top+r.height/2,l=Math.hypot(x-v.x,y-v.y)||1,dx=(x-v.x)/l,dy=(y-v.y)/l,k=o.gross?1.35:1;
  setTimeout(function(){
    if(!e.isConnected){if(o.an)o.an();return}
    var d=document.createElement('div'),inn,i,g=r.width*(o.mass||1);d.className='br-schlag';d.style.cssText='left:'+x+'px;top:'+y+'px';
    if(e.ownerSVGElement){
      var b=e.getBBox(),t=e.cloneNode(true);t.removeAttribute('style');inn=document.createElementNS('http://www.w3.org/2000/svg','svg');
      inn.setAttribute('viewBox',b.x+' '+b.y+' '+b.width+' '+b.height);inn.appendChild(t);
    }else{inn=document.createElement('div');var c=e.cloneNode(true);c.style.cssText='position:absolute;inset:0;width:100%;height:100%;transform:none;transition:none';inn.appendChild(c)}
    inn.setAttribute('class','br-opfer');inn.style.cssText='width:'+r.width+'px;height:'+r.height+'px;left:'+-r.width/2+'px;top:'+-r.height/2+'px';
    e.remove();
    var ring=document.createElement('i');ring.className='br-knall';ring.style.cssText='width:'+g*1.1+'px;height:'+g*1.1+'px;margin:'+-g*.55+'px';d.appendChild(ring);
    ring.animate([{transform:'scale(.3)',opacity:1},{transform:'scale('+1.9*k+')',opacity:0}],{duration:430,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'});
    for(i=0;i<(o.gross?16:11);i++){
      var s=document.createElement('i'),w=Math.atan2(dy,dx)+(Math.random()-.5)*2.6,m=g*(.7+Math.random()*1.3)*k,q=g*(.07+Math.random()*.13);
      s.className='br-splitter';s.style.cssText='width:'+q+'px;height:'+q*1.3+'px;background:'+o.farben[i%o.farben.length];d.appendChild(s);
      s.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:'translate('+Math.cos(w)*m+'px,'+Math.sin(w)*m+'px) rotate('+(Math.random()*500-250)+'deg)',opacity:1,offset:.55,easing:'ease-in'},{transform:'translate('+Math.cos(w)*m*1.15+'px,'+(Math.sin(w)*m*1.15+g*.7)+'px) rotate('+(Math.random()*900-450)+'deg) scale(.4)',opacity:0}],{duration:520+Math.random()*260,easing:'cubic-bezier(.1,.7,.4,1)',fill:'both'});
    }
    d.appendChild(inn);document.body.appendChild(d);
    var z=o.ziel&&o.ziel.isConnected&&o.ziel.getBoundingClientRect(),zx=z?z.left+z.width/2-x:dx*g*4,zy=z?z.top+z.height/2-y:dy*g*4,dr=(dx||.5)>0?1:-1,kl=z?Math.min(.55,22/r.height):.3;
    inn.animate([
      {transform:'none'},
      {transform:'translate('+dx*g*.12+'px,'+dy*g*.12+'px) scale('+(1.18)+','+(.8)+')',offset:.07,easing:'cubic-bezier(.2,.6,.6,1)'},
      {transform:'translate('+dx*g*.95+'px,'+(dy*g*.55-g*.5)+'px) rotate('+dr*150+'deg) scale('+1.3*k+')',offset:.4,easing:'cubic-bezier(.45,0,.8,.6)'},
      {transform:'translate('+zx+'px,'+zy+'px) rotate('+dr*360+'deg) scale('+kl+')',opacity:z?1:0}],{duration:820,fill:'both'}).onfinish=function(){
        d.remove();if(o.an)o.an();
        if(z&&!o.an)o.ziel.animate([{scale:1},{scale:1.09},{scale:1}],{duration:260,easing:'ease-out'});
      };
    if(o.brett)o.brett.animate([{translate:'0 0'},{translate:dx*5*k+'px '+dy*5*k+'px'},{translate:-dx*3*k+'px '+-dy*3*k+'px'},{translate:dx*k+'px '+dy*k+'px'},{translate:'0 0'}],{duration:300,easing:'ease-out'});
    Ton.spiel('stempel',{laut:o.gross?.95:.75,hoch:o.gross?.85:1.05});
    if(navigator.vibrate)try{navigator.vibrate(o.gross?35:18)}catch(f){}
  },o.nach||0);
}
/* Angreifer hebt kurz ab, bevor er zuschlägt. innen: Kind der Figur, damit die Lage unberührt bleibt */
function brAnlauf(innen,ms){if(!REDUCE&&innen&&innen.animate)innen.animate([{scale:1},{scale:1.32,offset:.5,easing:'ease-in'},{scale:.94,offset:.86},{scale:1}],{duration:ms*1.35,easing:'ease-out'})}
function brMitte(e){var r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
/* Größe des Spielfelds als CSS-Variablen, damit Bretter ohne Nachmessen passen */
function brMasse(){
  if(!BR||!BR.feld.isConnected)return;
  var w=BR.feld.clientWidth,h=BR.feld.clientHeight;if(BR.feld._m===w+'/'+h)return;BR.feld._m=w+'/'+h;
  BR.feld.style.setProperty('--w',w+'px');BR.feld.style.setProperty('--h',h+'px');BR.feld.style.setProperty('--s',Math.min(w,h)+'px');
}
window.addEventListener('resize',brMasse);
/* das Feld wird kleiner, sobald Info- oder Knopfzeile dazukommen: dann neu messen, sonst ragt das Brett oben und unten raus */
var brWaechter=window.ResizeObserver?new ResizeObserver(function(){brMasse()}):null;
var SPIEL={kopf:brKopf,name:BRETT.name,kanal:BRETT.kanal,pre:BRETT.pre,min:1,ruhig:0,sofort:true,
  cfg:{bots:1,stufe:2,plaetze:2},
  sitze:{min:REGELN.min,max:REGELN.max,standard:REGELN.standard||2},
  optionen:brOptionen,
  lobby:function(){return '<ul class="regeln">'+BRETT.regeln.map(function(r){return '<li>'+r+'</li>'}).join('')+'</ul>'},
  dran:function(G){return G.phase==='ende'?null:G.sitz[REGELN.dran(G.S)]},
  frisch:function(G){return !G.z},
  koepfe:function(G){return G.sitz.filter(brMensch).length},
  badge:function(G){return 'Partie '+G.runde},
  bau:function(){return '<div class="br-spiel br-'+BRETT.kanal+'"><div class="br-leute"></div><div class="br-feld"></div><p class="br-info" aria-live="polite"></p><div class="fuss br-fuss"></div></div>'},
  nach:function(G){
    var w=$('.szene:not(.geht) .br-spiel');
    BR={wurzel:w,feld:w.querySelector('.br-feld'),offen:-1,neu:true,spaet:G.phase==='ende',sent:-1,uhr:null};
    BR.gid=G.gid;if(brWaechter){brWaechter.disconnect();brWaechter.observe(BR.feld)}brMasse();BRETT.bau(BR.feld,G.S);
  },
  stand:function(G,v){
    if(!BR||!BR.wurzel.isConnected)return;
    brMasse();
    /* neue Partie in derselben Ansicht (jemand kam dazu, andere Platzzahl): Brett frisch aufbauen */
    if(BR.gid!==G.gid){
      var alt0=BR.wurzel.querySelector('.br-ende');if(alt0)alt0.remove();clearTimeout(BR.uhr);
      BR={wurzel:BR.wurzel,feld:BR.feld,offen:-1,neu:true,spaet:false,sent:-1,uhr:null,gid:G.gid};BR.feld.innerHTML='';BRETT.bau(BR.feld,G.S);
    }
    var d=REGELN.dran(G.S),lok=brLokale(G),meiner=G.sitz.indexOf(me),erster=G.sitz.indexOf(ICH),darf=G.phase!=='ende'&&G.sitz[d]===me&&hier(me)&&BR.sent!==G.z;
    if(!isHost)darf=G.phase!=='ende'&&G.sitz[d]===ICH&&BR.sent!==G.z;
    var ich=erster>=0?erster:meiner,wem=-1;
    if(BRETT.geheim&&lok.length>1){
      if(G.phase==='ende'){ich=-1}
      else if(hier(G.sitz[d])){
        if(BR.offen===d)ich=d;
        else if(BR.offen>=0&&!BR.neu){
          /* erst kurz das Ergebnis des eigenen Zugs zeigen, dann abdecken */
          ich=BR.offen;darf=false;var alt=BR.offen;
          if(!BR.uhr)BR.uhr=setTimeout(function(){BR.uhr=null;if(BR.offen===alt){BR.offen=-1;BR.neu=true;if(view&&view.G)SPIEL.stand(view.G,view)}},1400);
        }else{ich=-1;darf=false;wem=d}
      }else{ich=-1}
    }
    var ctx={el:BR.feld,S:G.S,ich:ich,sicht:erster>=0?erster:0,dran:d,darf:darf,neu:BR.neu,ende:G.erg,letzt:G.letzt,z:G.z,
      farben:BRETT.farben||BR_FARBEN,
      name:function(s){return brName(G,s)},
      zug:function(zug){var g=view.G;if(!darf||BR.sent===g.z)return;var b=BR,z=g.z;b.sent=z;tu({t:'zug',zug:zug,z:z});setTimeout(function(){if(b.sent===z&&view&&view.G&&view.G.z===z){b.sent=-1;SPIEL.stand(view.G,view)}},1500)},
      neuZeichnen:function(){if(view&&view.G)SPIEL.stand(view.G,view)}};
    /* Monopoly-Runden und Poker-Hände: was fertig ist, wird beim Verlassen ausgezahlt */
    if(BRETT.runden&&window.Kasse&&lok.length&&G.phase!=='ende'){var fr=BRETT.runden(G.S);if(fr>0)Kasse.runde(G.gid+'r'+fr,25)}
    brLeute(G);BRETT.zeig(ctx);brSage(G,ctx);brKnoepfe(ctx);brDecke(G,wem);
    BR.neu=false;
    if(G.phase==='ende'&&!BR.fertig){BR.fertig=true;later(BR.spaet?0:(BRETT.endeNach||900),function(){brSchluss(view.G)})}
  }};
