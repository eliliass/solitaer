/* Konto: Name + PIN, Punkte landen im Profil. */
var Konto=(function(){
var SB='https://vunklfxqbhqsrdhwxoam.supabase.co/rest/v1/rpc/',KEY='sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y';
function json(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function set(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function rpc(f,body){return fetch(SB+f,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).then(function(r){if(!r.ok)throw 0;return r.json()})}
var ich=json('konto'),neu=function(){},laeuft=false,zeigeName=null,oeffneProfil=null;
/* Der Server schickt beim Punktestand kein Bild mit: das vorhandene behalten. */
function merke(r){if(ich&&ich.name===r.name&&r.bild===undefined)r.bild=ich.bild;ich=r;set('konto',r)}
function bildOk(s){return typeof s==='string'&&s.length<=40000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)}
function rund(el,name,bild){
  el.textContent='';
  if(bildOk(bild)){var i=document.createElement('img');i.src=bild;i.alt='';el.appendChild(i)}else el.textContent=String(name||'?')[0].toUpperCase();
}
/* Foto im Kreis verschieben und zoomen, dann so klein rechnen, dass es überall mitgeschickt werden kann */
function zuschneiden(datei,fertig){
  var url=URL.createObjectURL(datei),img=new Image();
  function frei(){URL.revokeObjectURL(url)}
  img.onerror=function(){frei();fertig(null)};
  img.onload=function(){
    var F=Math.min(300,innerWidth-64,innerHeight-230),d=Math.min(3,window.devicePixelRatio||1);
    var b=document.createElement('div');b.id='pschnitt';
    b.innerHTML='<b>Bild ausrichten</b><canvas></canvas><input type="range" min="1" max="5" step="0.01" value="1" aria-label="Zoom"><small>Mit dem Finger verschieben, mit zwei Fingern zoomen</small><div><button class="nein">Abbrechen</button><button class="gold">Speichern</button></div>';
    document.body.appendChild(b);Weich.auf(b,'blende');
    var c=b.querySelector('canvas'),g=c.getContext('2d'),regler=b.querySelector('input');
    c.width=c.height=Math.round(F*d);c.style.width=c.style.height=F+'px';
    /* z = Zoom, x/y = Mitte des Ausschnitts in Bildpunkten */
    var kurz=Math.min(img.width,img.height),z=1,x=img.width/2,y=img.height/2;
    function seite(){return kurz/z}
    function zeichnen(){
      var k=seite();x=Math.max(k/2,Math.min(img.width-k/2,x));y=Math.max(k/2,Math.min(img.height-k/2,y));
      g.clearRect(0,0,c.width,c.height);g.drawImage(img,x-k/2,y-k/2,k,k,0,0,c.width,c.height);
    }
    function zoom(n){z=Math.max(1,Math.min(5,n));regler.value=z;zeichnen()}
    var finger={};
    function lage(){var a=Object.keys(finger).map(function(i){return finger[i]});if(!a.length)return null;var p=a[0],q=a[1]||a[0];return{x:(p.x+q.x)/2,y:(p.y+q.y)/2,w:Math.hypot(p.x-q.x,p.y-q.y)}}
    c.onpointerdown=function(e){c.setPointerCapture(e.pointerId);finger[e.pointerId]={x:e.clientX,y:e.clientY}};
    c.onpointermove=function(e){
      if(!finger[e.pointerId])return;var v=lage();finger[e.pointerId]={x:e.clientX,y:e.clientY};var n=lage();
      var m=seite()/F;x-=(n.x-v.x)*m;y-=(n.y-v.y)*m;
      if(v.w>0&&n.w>0)zoom(z*n.w/v.w);else zeichnen();
    };
    c.onpointerup=c.onpointercancel=function(e){delete finger[e.pointerId]};
    c.onwheel=function(e){e.preventDefault();zoom(z*Math.exp(-e.deltaY/300))};
    regler.oninput=function(){zoom(+this.value)};
    function zu(){Weich.weg(b);frei()}
    b.querySelector('.nein').onclick=function(){zu();fertig(undefined)};
    b.querySelector('.gold').onclick=function(){
      var a=document.createElement('canvas'),h=a.getContext('2d'),px=384,q=.86,s='',k=seite();
      do{a.width=a.height=px;h.imageSmoothingQuality='high';h.drawImage(img,x-k/2,y-k/2,k,k,0,0,px,px);s=a.toDataURL('image/jpeg',q);
        if(q>.62)q-=.08;else px-=32}while(s.length>39000&&px>96);
      zu();fertig(bildOk(s)?s:null);
    };
    zeichnen();
  };
  img.src=url;
}
function sagAllen(){window.dispatchEvent(new Event('konto'))}
/* Was noch nicht hochgeladen ist, bleibt liegen, bis wieder Netz da ist. */
function offen(){return json('konto_offen')||{p:0,n:0,s:0}}
function senden(){
  var o=offen();if(!ich||laeuft||!(o.p||o.n||o.s))return;laeuft=true;
  var wer=ich.name;
  rpc('spiel_punkte',{p_name:wer,p_token:ich.token,p_punkte:o.p,p_spiele:o.n,p_siege:o.s}).then(function(r){
    laeuft=false;if(r.fehler||!ich||ich.name!==wer)return;
    var j=offen();set('konto_offen',{p:Math.max(0,j.p-o.p),n:Math.max(0,j.n-o.n),s:Math.max(0,j.s-o.s)});
    merke(r);neu();senden();
  }).catch(function(){laeuft=false});
}
function buchen(punkte,spiele,siege){
  var o=offen();set('konto_offen',{p:o.p+(punkte|0),n:o.n+(spiele|0),s:o.s+(siege|0)});senden();
}
window.addEventListener('online',senden);setTimeout(senden,500);

/* ---------- Aussehen gehört zum Konto ----------
   Farben liegen lokal (thema.js) und auf dem Server. Was hier noch nicht hochgeladen ist, gewinnt; sonst gewinnt der Server. */
var STD_THEMA='{"tisch":"wein","rueck":"petrol","muster":"gitter","akzent":"gold"}',vomServer=false,warte=0;
function uebernimm(w){if(!window.Thema)return;vomServer=true;try{Thema.setze(w)}finally{vomServer=false}}
function hochladen(){
  clearTimeout(warte);warte=0;
  if(!ich||!window.Thema||json('thema_offen')!==ich.name)return;
  var wer=ich.name,w=Thema.wahl();
  rpc('spiel_aussehen',{p_name:wer,p_token:ich.token,p_aussehen:w}).then(function(r){
    if(!r.fehler&&ich&&ich.name===wer&&JSON.stringify(w)===JSON.stringify(Thema.wahl()))set('thema_offen',null);
  }).catch(function(){});
}
function abgleich(){
  if(!ich||!window.Thema)return;
  if(json('thema_offen')===ich.name){hochladen();return}
  var wer=ich.name;
  rpc('spiel_aussehen',{p_name:wer,p_token:ich.token}).then(function(r){
    if(r.fehler||!ich||ich.name!==wer||json('thema_offen')===wer)return;
    if(r.aussehen)uebernimm(r.aussehen);
    else if(JSON.stringify(Thema.wahl())!==STD_THEMA){set('thema_offen',wer);hochladen()}
  }).catch(function(){});
}
window.addEventListener('thema',function(){if(vomServer||!ich)return;set('thema_offen',ich.name);clearTimeout(warte);warte=setTimeout(hochladen,700)});
window.addEventListener('pagehide',function(){if(warte)hochladen()});
window.addEventListener('online',abgleich);
document.addEventListener('visibilitychange',function(){if(!document.hidden)abgleich()});
setTimeout(abgleich,300);

/* ---------- Startspiele, Rekorde und Einstellungen gehören zum Konto ----------
   Der Schatten merkt, was zuletzt auf dem Server stand. Was davon abweicht, wurde hier geändert und geht hoch. Hat inzwischen
   ein anderes Gerät geschrieben, wird erst zusammengeführt: Rekorde behalten den besseren Wert, sonst gilt die Änderung von hier.
   Geholt wird nur auf der Startseite, die Spiele lesen ihre Werte beim Öffnen. */
var MIT=/^(startspiele|sol_v2|rom_sort|konk_sort|skt_tipp|spd_wahl|gip_rekord|wrt_best|paa_best_\w+|auf_\w+|casino_(chip|ku_art|mi_m|ab_auto|en_w)|rt_\w+_(best_\w+|serie|tag|stufe|ok))$/;
var mitLaeuft=false,mitUhr=0,START=!!document.querySelector('#app .fan');
function roh(k){try{return localStorage.getItem(k)}catch(e){return null}}
function mitLokal(){var o={},i,k;try{for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(MIT.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
function mitSchatten(){var s=json('mit_stand');return s&&s.d?s:{wer:'',ver:0,d:{}}}
function besser(k,hier,dort,erst){
  if(hier===null||hier===undefined)return erst?dort:hier;if(dort===null||dort===undefined)return erst&&dort===null?dort:hier;
  try{
    var a=JSON.parse(hier),b=JSON.parse(dort);
    if(k==='sol_v2'){
      var n=(+a.t||0)>=(+b.t||0)?a:b,x=a.stats||{},y=b.stats||{},s={};
      ['games','wins','bestScore','bank'].forEach(function(f){s[f]=Math.max(+x[f]||0,+y[f]||0)});s.bestSecs=Math.min(+x.bestSecs||1e9,+y.bestSecs||1e9);if(s.bestSecs===1e9)s.bestSecs=0;
      n.stats=Object.assign({},n.stats,s);return JSON.stringify(n);
    }
    if(/_(serie|tag)$/.test(k))return String(a.t)>String(b.t)||a.t===b.t&&(a.n||0)>=(b.n||0)?hier:dort;
    if(/^(gip_rekord|wrt_best)$|^rt_2048_best|^rt_\w+_stufe$/.test(k))return +a>=+b?hier:dort;
    /* geschaffte Level ('1-23,25') beider Geräte zusammen */
    if(/^rt_\w+_ok$/.test(k)){var m={},l=[],v=0;[a,b].forEach(function(x){String(x).split(',').forEach(function(t){var p=t.split('-'),i=+p[0],e=+(p[1]||p[0]);if(i>0)for(;i<=e&&i<2000;i++)m[i]=1})});Object.keys(m).map(Number).forEach(function(n){if(n===v+1&&l.length)l[l.length-1][1]=n;else l.push([n,n]);v=n});return JSON.stringify(l.map(function(p){return p[0]===p[1]?p[0]:p.join('-')}).join(','))}
    if(/^paa_best_|^rt_\w+_best_/.test(k))return +a<=+b?hier:dort;
  }catch(e){}
  return erst?dort:hier;
}
function mit(versuch){
  clearTimeout(mitUhr);mitUhr=0;if(!ich||mitLaeuft)return;var wer=ich.name,S=mitSchatten(),L;
  if(S.wer!==wer){
    /* vorher war hier ein anderes Konto angemeldet: dessen Sachen gehören nicht in dieses */
    if(S.wer)Object.keys(mitLokal()).forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
    S={wer:wer,ver:0,d:{},erst:true};set('mit_stand',S);if(S.wer)sagMit();
  }
  L=mitLokal();var ziel=Object.assign({},S.d),anders=false;
  Object.keys(S.d).forEach(function(k){if(!(k in L)&&S.d[k]!==null){ziel[k]=null;anders=true}});
  Object.keys(L).forEach(function(k){if(S.d[k]!==L[k]){ziel[k]=L[k];anders=true}});
  if(!START&&!anders)return;
  mitLaeuft=true;
  rpc('spiel_einst',{p_name:wer,p_token:ich.token,p_ver:S.erst?-1:S.ver,p_d:anders&&!S.erst?ziel:null}).then(function(r){
    mitLaeuft=false;if(r.fehler||!ich||ich.name!==wer)return;
    if(r.ok){set('mit_stand',{wer:wer,ver:r.ver,d:ziel});return}
    if(!r.d)return;
    if(!START)return;
    var jetzt=mitLokal(),neu=[];
    Object.keys(Object.assign({},r.d,jetzt)).forEach(function(k){
      if(!MIT.test(k))return;var h=k in jetzt?jetzt[k]:null,da=k in r.d,d=da?r.d[k]:null,b=k in S.d?S.d[k]:null;
      if(h===d||!da&&b===null)return;
      var z=!S.erst&&h===b?d:besser(k,h,d,S.erst);if(z===h)return;
      try{if(z===null||z===undefined)localStorage.removeItem(k);else localStorage.setItem(k,z);neu.push(k)}catch(e){}
    });
    set('mit_stand',{wer:wer,ver:r.ver,d:r.d});if(neu.length)sagMit();
    if((versuch||0)<4)mit((versuch||0)+1);
  }).catch(function(){mitLaeuft=false});
}
function sagMit(){try{window.dispatchEvent(new Event('mit'))}catch(e){}}
function mitBald(){clearTimeout(mitUhr);mitUhr=setTimeout(mit,500)}
window.addEventListener('einst',mitBald);window.addEventListener('online',function(){mit()});
window.addEventListener('pageshow',function(e){if(e.persisted)mit()});window.addEventListener('pagehide',function(){mit()});
document.addEventListener('visibilitychange',function(){mit()});
if(START)setTimeout(mit,350);

/* ---------- Benachrichtigungen bei Einladungen ---------- */
var FN='https://vunklfxqbhqsrdhwxoam.supabase.co/functions/v1/spiel-push';
var kannPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
var iphone=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var sw=null,vapid=null;
function bytes(s){s=atob((s+'==='.slice((s.length+3)%4)).replace(/-/g,'+').replace(/_/g,'/'));var a=new Uint8Array(s.length),i;for(i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function vorbereiten(){
  if(!kannPush)return Promise.resolve(null);
  if(!vapid)fetch(FN,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"aktion":"schluessel"}'}).then(function(r){return r.json()}).then(function(r){vapid=r.key||null}).catch(function(){});
  return sw=sw||navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).catch(function(){sw=null;return null});
}
function abo(){return vorbereiten().then(function(r){return r?r.pushManager.getSubscription():null})}
function melden(a){return rpc('spiel_push_an',{p_name:ich.name,p_token:ich.token,p_sub:a.toJSON()}).then(function(r){if(r.fehler)throw r.fehler})}
function pushAus(){
  var wer=ich;
  return abo().then(function(a){
    if(!a)return;
    if(wer)rpc('spiel_push_aus',{p_name:wer.name,p_token:wer.token,p_endpoint:a.endpoint}).catch(function(){});
    return a.unsubscribe();
  }).catch(function(){});
}
function pushKnopf(k,hinweis){
  if(!kannPush){
    k.hidden=true;
    if(iphone&&!navigator.standalone)hinweis.textContent='Für Benachrichtigungen: Teilen → „Zum Home-Bildschirm“, dann dort anmelden.';
    return;
  }
  var an=false;
  function zeig(){k.setAttribute('aria-checked',String(an))}
  zeig();abo().then(function(a){an=!!a&&Notification.permission==='granted';zeig()});
  k.onclick=function(){
    if(an){an=false;zeig();pushAus();hinweis.textContent='';return}
    if(!vapid){vorbereiten();hinweis.textContent='Moment, gleich nochmal tippen';return}
    /* Das iPhone fragt nur, wenn die Frage direkt aus dem Tippen kommt */
    Notification.requestPermission().then(function(p){
      if(p!=='granted'){hinweis.textContent='Erlaube Benachrichtigungen in den iPhone-Einstellungen.';return}
      return vorbereiten().then(function(r){return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(vapid)})})
        .then(melden).then(function(){an=true;zeig();hinweis.textContent='Du wirst jetzt benachrichtigt.'});
    }).catch(function(){hinweis.textContent='Das hat nicht geklappt'});
  };
}

/* ---------- Waagerecht wischen ----------
   Erst nach ein paar Punkten steht fest, ob es waagerecht ist. Senkrecht bleibt dem Rollen und dem Blatt. */
function wisch(el,o){
  var s=null;
  el.addEventListener('pointerdown',function(e){if(e.button||s||e.target.closest('input'))return;s={id:e.pointerId,x:e.clientX,y:e.clientY,an:false,l:[]};if(o.greif)o.greif()});
  el.addEventListener('pointermove',function(e){
    if(!s||e.pointerId!==s.id)return;var dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.an){
      if(Math.abs(dx)<9&&Math.abs(dy)<9)return;
      if(Math.abs(dx)<=Math.abs(dy)||(o.darf&&!o.darf(dx))){ab();return}
      s.an=true;s.x=e.clientX;dx=0;el.classList.remove('druck');try{el.setPointerCapture(e.pointerId)}catch(x){}
      o.start();
    }
    s.l.push([e.timeStamp,e.clientX]);if(s.l.length>12)s.l.shift();s.dx=dx;o.zieh(dx);
  });
  function ab(){s=null;if(o.lass)o.lass()}
  function ende(e){
    if(!s||e.pointerId!==s.id)return;var q=s;if(!q.an){s=null;if(o.lass)o.lass();return}s=null;
    var l=q.l.filter(function(x){return e.timeStamp-x[0]<90}),a=l[0],b=l[l.length-1],v=a&&b&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0])*1000:0;
    stumm();o.ende(q.dx||0,v,e.type==='pointercancel');
  }
  el.addEventListener('pointerup',ende);el.addEventListener('pointercancel',ende);
}
/* der Klick, der zu einer Wischgeste gehört, zählt nicht */
function stumm(){var f=function(x){x.stopPropagation();x.preventDefault()};window.addEventListener('click',f,true);setTimeout(function(){window.removeEventListener('click',f,true)},60)}
/* Feder von a nach z mit dem Tempo des Fingers, jederzeit wieder greifbar */
function federn(a,z,v,setze,fertig){
  var id=0,t0=performance.now(),f=Weich.feder(a,z,v,.34,1),x=a;
  if(Weich.RM){setze(z);if(fertig)fertig();return{stopp:function(){return z}}}
  function lauf(t){var s=Math.max(0,(t-t0)/1000),r=f(s);x=r[0];if(s>.05&&Math.abs(x-z)<.5&&Math.abs(r[1])<12){setze(z);x=z;if(fertig)fertig();return}setze(x);id=requestAnimationFrame(lauf)}
  id=requestAnimationFrame(lauf);
  return{stopp:function(){cancelAnimationFrame(id);return x}};
}
/* ---------- Freundeszeile wie in iOS: nach links wischen zeigt „Entfernen“, ganz durchziehen entfernt ---------- */
var AUF=88,offen_=null;
function zeile(li,zi,knopf,o){
  var x=0,x0=0,lauf=null;
  function setze(n){x=n;zi.style.transform=n?'translateX('+n+'px)':'';knopf.style.width=Math.max(0,-n)+'px';knopf.style.visibility=n<0?'visible':'hidden'}
  function halt(){if(lauf){x=lauf.stopp();lauf=null}}
  function nach(z,v,f){halt();lauf=federn(x,z,v||0,setze,f)}
  var z={li:li,zu:function(){if(offen_===z)offen_=null;nach(0)},istAuf:function(){return x<0},weg:false};
  function voll(){return li.offsetWidth*.6}
  function loesche(v){if(z.weg)return;z.weg=true;offen_=null;nach(-li.offsetWidth,v,function(){o.weg()})}
  knopf.addEventListener('click',function(e){e.stopPropagation();loesche(0)});
  wisch(li,{
    darf:function(dx){return !z.weg&&(dx<0||x<0)},
    greif:function(){halt();x0=x},
    start:function(){x0=x;if(offen_&&offen_!==z)offen_.zu()},
    zieh:function(dx){var n=x0+dx;if(n>0)n=n*60/(60+n*2);setze(Math.max(-li.offsetWidth,n));li.classList.toggle('voll',n<-voll())},
    ende:function(dx,v,abbruch){
      li.classList.remove('voll');
      if(!abbruch&&x<-voll()){loesche(v);return}
      if(!abbruch&&x+v*.15<-AUF/2){offen_=z;nach(-AUF,v)}else{if(offen_===z)offen_=null;nach(0,v)}
    },
    /* angefasst und doch nicht gewischt: dahin, wo die Zeile hingehört */
    lass:function(){if(x&&x!==-AUF&&!z.weg)nach(offen_===z?-AUF:0)}
  });
  return z;
}
/* Antippen woanders schließt die offene Zeile, und nur das */
document.addEventListener('pointerdown',function(e){if(offen_&&!offen_.li.contains(e.target)){var war=offen_.li.isConnected&&offen_.istAuf();offen_.zu();if(war)stumm_einmal()}},true);
function stumm_einmal(){
  function f(x){x.stopPropagation();x.preventDefault();ab()}function ab(){window.removeEventListener('click',f,true)}
  window.addEventListener('click',f,true);['pointerup','pointercancel'].forEach(function(n){window.addEventListener(n,function(){setTimeout(ab,80)},{once:true,capture:true})});
}

/* ---------- Profil auf dem Startbildschirm ---------- */
function zahl(n){return Number(n||0).toLocaleString('de-DE')}
function profil(){
  document.head.insertAdjacentHTML('beforeend','<style>'+
  '#pknopf{position:fixed;z-index:6;top:var(--kopf);right:14px;border:0;border-radius:14px;background:#0005;color:#fff;font:600 13px -apple-system,system-ui,sans-serif;padding:8px 12px}#pknopf b{color:var(--akzent-hell,#ffd566)}'+
  '#pknopf{display:flex;align-items:center;gap:6px}#pknopf i{width:22px;height:22px;margin:-3px 0 -3px -5px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-style:normal}#pblatt img,#pknopf img{width:100%;height:100%;object-fit:cover;display:block;-webkit-user-drag:none}'+
  '#pblatt{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;--sch:#0008;padding:12px 12px calc(env(safe-area-inset-bottom) + 12px);color:#fff;font-family:-apple-system,system-ui,sans-serif}'+
  '#pblatt>div{position:relative;width:min(390px,100%);max-height:100%;box-sizing:border-box;background:var(--blatt,#24070f);border-radius:28px;padding:26px 14px 14px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;overflow:hidden;display:flex;flex-direction:column}'+
  '#pblatt .ps{display:flex;flex-direction:column;gap:12px;min-height:0}#pblatt .ps[hidden]{display:none}'+
  '#pblatt button{font:600 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;margin:0;padding:0;background:none;text-align:inherit}'+
  '#pblatt .pkopf{display:flex;align-items:center;gap:14px;padding:0 4px;flex:none}#pblatt .foto{position:relative;width:76px;height:76px;flex:none;border-radius:50%}#pblatt .foto>span{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:var(--tisch-tief,#3a0f1b);color:var(--akzent-hell,#ffd566);font-size:32px;font-weight:700}#pblatt .foto>svg{position:absolute;right:-2px;bottom:-2px;width:27px;height:27px;padding:6px;box-sizing:border-box;border-radius:50%;background:#fffaf0;color:var(--blatt,#24070f);box-shadow:0 0 0 3px var(--blatt,#24070f)}'+
  '#pblatt svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}'+
  '#pblatt .wer{flex:1;min-width:0}#pblatt .wer b{display:block;font-size:25px;font-weight:800;letter-spacing:-.02em;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pblatt .wer span{display:block;margin-top:3px;font-size:16px;font-weight:600;color:var(--akzent-hell,#ffd566);font-variant-numeric:tabular-nums}'+
  '#pblatt .rundk{width:40px;height:40px;flex:none;border-radius:50%;background:#fff1;display:grid;place-items:center}#pblatt .rundk svg{width:20px;height:20px}'+
  '#pblatt .werte{display:grid;grid-template-columns:repeat(3,1fr);background:#fff1;border-radius:18px;padding:12px 0;text-align:center;flex:none}#pblatt .werte div+div{box-shadow:-1px 0 #ffffff1a}#pblatt .werte b{display:block;font-size:21px;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}#pblatt .werte span{font-size:12.5px;opacity:.65}'+
  '#pblatt .titel{display:flex;justify-content:space-between;align-items:baseline;padding:4px 8px 0;margin-bottom:-4px;font-size:17px;font-weight:700;flex:none}#pblatt .titel span{font-size:13.5px;font-weight:600;opacity:.65}'+
  '#pblatt .gruppe{background:#fff1;border-radius:18px;overflow:hidden;flex:none}#pblatt .liste{flex:0 1 auto;min-height:104px;display:flex;flex-direction:column}#pblatt ol{list-style:none;margin:0;padding:0;overflow:auto;flex:0 1 auto;min-height:0;max-height:272px;overscroll-behavior:contain}'+
  '#pblatt li,#pblatt .zeile{position:relative;display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;min-height:52px;padding:7px 14px;text-align:left;font-size:16px;font-weight:600}#pblatt .gruppe>*+.zeile::before,#pblatt li+li::before,#pblatt ol:not(:empty)+*::before{content:"";position:absolute;left:14px;right:0;top:0;height:1px;background:#ffffff14}'+
  '#pblatt li .pl{width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;opacity:.6;font-variant-numeric:tabular-nums}#pblatt li .m1,#pblatt li .m2,#pblatt li .m3{opacity:1;color:var(--blatt,#24070f);background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a))}#pblatt li .m2{background:linear-gradient(#eef1f4,#b4bdc6)}#pblatt li .m3{background:linear-gradient(#e9b182,#b87542)}'+
  '#pblatt .mini{width:36px;height:36px;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-size:15px;font-weight:700}#pblatt li .na{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pblatt li .pu{font-variant-numeric:tabular-nums;font-weight:600;opacity:.8}#pblatt li.ich{background:color-mix(in srgb,var(--akzent-hell,#ffd566) 11%,transparent)}#pblatt li.ich .na,#pblatt li.ich .pu{color:var(--akzent-hell,#ffd566);opacity:1}'+
  '#pblatt li{display:block;padding:0;overflow:hidden;touch-action:pan-y}#pblatt li+li::before{z-index:2}#pblatt li .zi{display:flex;align-items:center;gap:11px;min-height:52px;padding:7px 14px;box-sizing:border-box;position:relative}#pblatt li:not(.ich){cursor:pointer}#pblatt li.ich{background:none}#pblatt li.ich .zi{background:color-mix(in srgb,var(--akzent-hell,#ffd566) 11%,transparent)}'+
  '#pblatt li.druck{scale:1!important}#pblatt li.druck .zi{background:#ffffff14}#pblatt li{-webkit-touch-callout:none}'+
  '#pblatt ol.fest li{touch-action:none}#pblatt li .ra{position:absolute;top:0;bottom:0;right:0;width:0;visibility:hidden;overflow:hidden;background:#ff453a;color:#fff;border-radius:0;font-size:15px;scale:1!important}#pblatt li .ra span{position:absolute;left:0;top:50%;translate:0 -50%;width:88px;text-align:center;white-space:nowrap}#pblatt li.voll .ra{background:#ff5e54}'+
  '#pblatt li .ppf{width:14px;height:14px;opacity:.35;flex:none}'+
  '#pblatt #ps2,#pblatt #ps3{touch-action:pan-y}#pblatt #ps3{overflow:auto;overscroll-behavior:contain}'+
  '#pblatt .gross{width:112px;height:112px;margin:2px auto 0;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#ffffff14;color:var(--akzent-hell,#ffd566);font-size:44px;font-weight:700}'+
  '#pblatt .gname{text-align:center;flex:none}#pblatt .gname b{display:block;font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1.15;overflow-wrap:anywhere}#pblatt .gname span{display:block;margin-top:3px;font-size:14.5px;font-weight:500;opacity:.65}'+
  '#pblatt .vgl .zeile span{margin-left:auto;font-weight:500;opacity:.7;font-variant-numeric:tabular-nums}#pblatt .zeile.mitte{justify-content:center}'+

  '#pblatt .plusk{color:var(--akzent-hell,#ffd566)}#pblatt .plusk i{width:24px;height:24px;flex:none;display:grid;place-items:center}#pblatt .plusk svg{width:19px;height:19px;stroke-width:2.4}#pblatt .zeile.dazu{padding:6px 6px 6px 14px;gap:8px}#pblatt .zeile[hidden]{display:none}'+
  '#pblatt input[type=text],#pblatt input[type=password]{flex:1;min-width:0;width:100%;box-sizing:border-box;font:500 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;background:none;padding:0;margin:0;outline:none;user-select:text;-webkit-user-select:text}#pblatt input::placeholder{color:#ffffff73}#pblatt label.zeile span{width:52px;opacity:.65;font-weight:500}'+
  '#pblatt .gold{background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00);border-radius:14px;padding:15px;text-align:center;flex:none}#pblatt .zeile .gold{padding:11px 15px;border-radius:12px;font-size:15px}#pblatt .gold:disabled{opacity:.5}'+
  '#pblatt .hinw{margin:-4px 8px 0;font-size:13px;line-height:1.35;opacity:.7;flex:none}#pblatt .hinw:empty{display:none}#pblatt .sub{margin:-6px 8px 2px;font-size:14.5px;line-height:1.35;opacity:.7;text-align:center;flex:none}#pblatt h3{flex:1;margin:0;font-size:21px;letter-spacing:-.02em;text-align:center}#pblatt .rot{color:#ff7d8b}#pblatt .zeile svg.pf{width:16px;height:16px;margin-left:auto;opacity:.4}'+
  '#pblatt .schalter{margin-left:auto;position:relative;width:51px;height:31px;border-radius:16px;background:#ffffff2b;transition:background-color .3s;flex:none}#pblatt .schalter::after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 6px #0006;transition:transform .45s var(--feder)}#pblatt [aria-checked=true] .schalter{background:#34c06d}#pblatt [aria-checked=true] .schalter::after{transform:translateX(20px)}'+
  '#pblatt .wahlk{position:relative;display:grid;grid-template-columns:1fr 1fr;background:#0004;border-radius:14px;padding:3px;flex:none}#pblatt .wahlk u{position:absolute;left:3px;top:3px;bottom:3px;width:calc(50% - 3px);border-radius:11px;background:#ffffff26;transition:transform .5s var(--feder)}#pblatt .wahlk.r1 u{transform:translateX(100%)}#pblatt .wahlk button{position:relative;padding:10px;text-align:center;opacity:.6}#pblatt .wahlk [aria-selected=true]{opacity:1}'+
  '@media(min-width:700px) and (min-height:900px){#pblatt{align-items:center}#pblatt>div{width:500px;padding:32px 22px 22px}#pblatt .foto{width:96px;height:96px}#pblatt .wer b{font-size:32px}#pblatt .wer span{font-size:19px}#pblatt .werte b{font-size:26px}#pblatt .werte span{font-size:15px}#pblatt li,#pblatt .zeile{font-size:18px;min-height:60px}#pblatt ol{max-height:420px}}'+
  '#pschnitt{position:fixed;inset:0;z-index:25;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:color-mix(in srgb,var(--blatt-tief,#14040a) 98%,transparent);color:#fff;font:600 16px -apple-system,system-ui,sans-serif;text-align:center;padding:16px}#pschnitt canvas{border-radius:50%;box-shadow:0 0 0 2px var(--akzent,#f3c545),0 16px 40px #000a;touch-action:none;cursor:grab;background:#000}#pschnitt input{width:min(300px,100%);accent-color:var(--akzent,#f3c545)}#pschnitt small{opacity:.65;font-weight:400;font-size:12px}#pschnitt div{display:flex;gap:10px;width:min(300px,100%)}#pschnitt button{flex:1;border:0;border-radius:12px;padding:13px;font:600 16px -apple-system,system-ui,sans-serif;background:#fff1;color:#fff}#pschnitt button.gold{background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00)}'+
  '</style>');
  var k=document.createElement('button');k.id='pknopf';document.body.appendChild(k);
  neu=function(){
    if(!ich){k.textContent='Anmelden';return}
    k.textContent='';var i=document.createElement('i');rund(i,ich.name,ich.bild);k.appendChild(i);
    k.appendChild(document.createTextNode(ich.name+' · '));var b=document.createElement('b');b.textContent=zahl(ich.punkte)+' P';k.appendChild(b);
  };
  neu();
  function zu(){Weich.weg(document.querySelector('#pblatt:not(.geht)'))}
  var KAMERA='<svg viewBox="0 0 24 24"><path d="M4 8.5h3.5L9 6h6l1.5 2.5H20V19H4z"/><circle cx="12" cy="13.2" r="3.2"/></svg>',PFEIL='<svg class="pf" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    RAD='<svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';
  function profilHtml(){
    var n=+ich.spiele||0,s=+ich.siege||0;
    return '<div><section class="ps" id="ps1"><div class="pkopf"><button class="foto" id="pfoto" aria-label="Profilbild ändern"><span></span>'+KAMERA+'</button><div class="wer"><b id="pn"></b><span>'+zahl(ich.punkte)+(+ich.punkte===1?' Punkt':' Punkte')+'</span></div><button class="rundk" id="pmehr" aria-label="Einstellungen">'+RAD+'</button></div><input type="file" id="pdatei" accept="image/*" hidden><p class="hinw" id="pfh"></p>'+
      '<div class="werte"><div><b>'+zahl(n)+'</b><span>'+(n===1?'Spiel':'Spiele')+'</span></div><div><b>'+zahl(s)+'</b><span>'+(s===1?'Sieg':'Siege')+'</span></div><div><b>'+(n?Math.min(100,Math.round(s/n*100))+' %':'–')+'</b><span>gewonnen</span></div></div>'+
      '<div class="titel">Rangliste<span id="pplatz"></span></div><div class="gruppe liste"><ol id="prang"></ol><button class="zeile plusk" id="pdazu"><i><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></i>Freund hinzufügen</button><div class="zeile dazu" id="pform" hidden><input type="text" id="pfr" maxlength="12" placeholder="Name vom Freund" autocapitalize="off" autocorrect="off" enterkeyhint="done"><button class="gold" id="pplus">Hinzufügen</button></div></div><p class="hinw" id="pf"></p></section>'+
      '<section class="ps" id="ps2" hidden><div class="pkopf"><button class="rundk" id="pback" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h3>Einstellungen</h3><span style="width:40px"></span></div>'+
      '<div class="gruppe"><button class="zeile" id="pthema">Aussehen<span id="pthn" style="margin-left:auto;font-weight:500;opacity:.6;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>'+PFEIL+'</button>'+startZeile()+'</div>'+
      '<div class="gruppe"><button class="zeile" id="ppush" role="switch" aria-checked="false">Einladungen melden<span class="schalter"></span></button><button class="zeile" id="pab">Abmelden'+PFEIL+'</button></div><p class="hinw" id="pph"></p><div class="gruppe"><button class="zeile rot" id="pweg">Konto löschen</button></div></section>'+
      '<section class="ps" id="ps3" hidden><div class="pkopf"><button class="rundk" id="pback2" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h3>Profil</h3><span style="width:40px"></span></div>'+
      '<div class="gross" id="fbild"></div><div class="gname"><b id="fname"></b><span id="fplatz"></span></div><div class="werte" id="fwerte"></div>'+
      '<div class="titel">Du im Vergleich</div><div class="gruppe vgl" id="fvgl"></div>'+
      '<button class="gold" id="fein">Ins Team einladen</button><div class="gruppe"><button class="zeile rot mitte" id="fweg">Freund entfernen</button></div><p class="hinw" id="fh"></p></section></div>';
  }
  /* Startspiele aussuchen (startwahl.js), auch ohne Konto erreichbar */
  function startZeile(){return window.Startwahl?'<button class="zeile" id="pstart">Startspiele<span style="margin-left:auto;font-weight:500;opacity:.6;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" class="pstn">'+Startwahl.namen()+'</span>'+PFEIL+'</button>':''}
  function anmeldeHtml(){
    return '<div><section class="ps"><h3>Dein Profil</h3><p class="sub">Sammle Punkte und lade Freunde direkt ein.</p><div class="wahlk" id="pwahl" role="tablist"><u></u><button role="tab" aria-selected="true" data-n="0">Anmelden</button><button role="tab" aria-selected="false" data-n="1">Neues Konto</button></div>'+
      '<div class="gruppe"><label class="zeile"><span>Name</span><input type="text" id="pname" maxlength="12" autocomplete="username" autocapitalize="off" autocorrect="off" enterkeyhint="next"></label><label class="zeile"><span>PIN</span><input id="ppin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="4 bis 6 Ziffern"></label></div><p class="hinw" id="pf"></p><button class="gold" id="pin">Anmelden</button>'+'<div class="titel">Einstellungen</div><div class="gruppe"><button class="zeile" id="athema">Aussehen'+PFEIL+'</button>'+startZeile()+'</div>'+'</section></div>';
  }
  k.onclick=function(){
    zu();var b=document.createElement('div');b.id='pblatt';b.innerHTML=ich?profilHtml():anmeldeHtml();
    document.body.appendChild(b);var innen=b.firstElementChild;Weich.auf(b,'blatt',{zu:zu});
    function el(i){return b.querySelector('#'+i)}
    function hin(i,t){if(el(i).textContent!==t)Weich.wachse(innen,function(){el(i).textContent=t})}
    function pf(t){hin('pf',t)}
    b.addEventListener('click',function(e){if(e.target===b)zu()});
    if(el('athema'))el('athema').onclick=function(){zu();if(window.Thema)Thema.oeffne()};
    if(el('pstart'))el('pstart').onclick=function(){zu();Startwahl.oeffne()};
    if(!ich){
      var neuesKonto=false;
      el('pwahl').onclick=function(e){var t=e.target.closest('button');if(!t)return;neuesKonto=t.dataset.n==='1';this.classList.toggle('r1',neuesKonto);this.querySelectorAll('button').forEach(function(q){q.setAttribute('aria-selected',String(q===t))});el('pin').textContent=neuesKonto?'Konto erstellen':'Anmelden';pf(neuesKonto?'Merk dir deine PIN, damit kommst du auf jedem Gerät rein.':'')};
      el('pname').onkeydown=function(e){if(e.key==='Enter')el('ppin').focus()};el('ppin').onkeydown=function(e){if(e.key==='Enter')el('pin').onclick()};
      el('pin').onclick=function(){
        var kn=el('pin');if(kn.disabled)return;kn.disabled=true;pf('Moment …');
        rpc('spiel_konto',{p_name:el('pname').value,p_pin:el('ppin').value,p_neu:neuesKonto}).then(function(r){
          kn.disabled=false;if(r.fehler){pf(r.fehler);return}
          ich=r;set('konto',r);try{localStorage.setItem('sol_nick',r.name)}catch(e){}
          neu();zu();senden();bildHolen();abgleich();if(window.Kasse)Kasse.abgleich();mit();
        }).catch(function(){kn.disabled=false;pf('Keine Verbindung')});
      };
      return;
    }
    /* drei Seiten im selben Blatt: Profil, Einstellungen, Profil eines Freundes. Weiter kommt von rechts, zurück von links. */
    var jetzt=1;
    function seite(n){
      if(n===jetzt)return;var vor=n>jetzt;jetzt=n;if(offen_)offen_.zu();
      Weich.wachse(innen,function(){[1,2,3].forEach(function(i){var q=el('ps'+i);q.hidden=i!==n;q.style.transform='';q.style.opacity=''})});
      [].forEach.call(el('ps'+n).children,function(q,i){if(q.animate&&!Weich.RM)q.animate([{opacity:0,translate:(vor?22:-22)+'px 0'},{opacity:getComputedStyle(q).opacity,translate:'none'}],{duration:480,delay:i*22,easing:Weich.kurve(),fill:'backwards'})});
    }
    el('pmehr').onclick=function(){themaName();seite(2)};el('pback').onclick=el('pback2').onclick=function(){seite(1)};
    /* nach rechts wischen geht zurück, die Seite hängt dabei am Finger */
    [el('ps2'),el('ps3')].forEach(function(q){
      var lauf=null,x=0;function setze(n){x=n;q.style.transform=n?'translateX('+n+'px)':'';q.style.opacity=n?String(Math.max(0,1-n/q.offsetWidth)):''}
      wisch(q,{darf:function(dx){return dx>0},start:function(){if(lauf)lauf.stopp()},zieh:function(dx){setze(Math.max(0,dx))},
        ende:function(dx,v,abbruch){if(!abbruch&&x+v*.2>q.offsetWidth*.4)seite(1);else lauf=federn(x,0,v,setze)}});
    });
    function themaName(){el('pthn').textContent=window.Thema?Thema.name():''}
    el('pthema').onclick=function(){if(window.Thema)Thema.oeffne()};
    window.addEventListener('thema',function nach(){if(!b.isConnected){window.removeEventListener('thema',nach);return}themaName()});
    el('pn').textContent=ich.name;var foto=el('pfoto').firstElementChild;rund(foto,ich.name,ich.bild);set('konto_foto',null);
    var daten=[],gezeigt=null;
    /* kurze Liste: nichts zu rollen, dann lässt sich auch an einer Zeile das Blatt wegziehen */
    if(window.ResizeObserver)new ResizeObserver(function(){var o=el('prang');o.classList.toggle('fest',o.scrollHeight<=o.clientHeight+2)}).observe(el('prang'));
    function liste_(neu){
      var o=el('prang'),erst=!o.children.length;daten=neu;offen_=null;
      Weich.wachse(innen,function(){
        o.textContent='';el('pplatz').textContent='';
        neu.forEach(function(x,i){
          var li=document.createElement('li'),z=document.createElement('div'),p=document.createElement('span'),m=document.createElement('span'),n=document.createElement('span'),q=document.createElement('span');
          z.className='zi';if(x.ich){li.className='ich';el('pplatz').textContent=neu.length>1?'Du bist Platz '+(i+1):''}
          p.className='pl'+(i<3&&neu.length>1?' m'+(i+1):'');p.textContent=i+1;m.className='mini';rund(m,x.name,x.bild);n.className='na';n.textContent=x.name;q.className='pu';q.textContent=zahl(x.punkte);
          [p,m,n,q].forEach(function(t){z.appendChild(t)});li.appendChild(z);
          if(!x.ich){
            z.insertAdjacentHTML('beforeend',PFEIL.replace('class="pf"','class="ppf"'));
            var w=document.createElement('button');w.className='ra';w.tabIndex=-1;w.setAttribute('aria-label',x.name+' entfernen');w.innerHTML='<span>Entfernen</span>';w.style.visibility='hidden';li.appendChild(w);
            li.dataset.druck='';li.tabIndex=0;
            var zl=zeile(li,z,w,{weg:function(){entferne(x,li)}});
            li.onclick=function(e){if(e.target.closest('.ra')||zl.weg)return;if(zl.istAuf()){zl.zu();return}freund(x.name)};
            li.onkeydown=function(e){if(e.key==='Enter')freund(x.name)};
          }
          o.appendChild(li);if(erst)Weich.blende(li,{d:i*30});
        });
      });
    }
    function rang(freundName,weg){
      var wer=ich;if(freundName&&!weg)pf('Moment …');
      return rpc('spiel_freunde',{p_name:wer.name,p_token:wer.token,p_freund:freundName||null,p_weg:!!weg}).then(function(r){
        if(!b.isConnected)return r;
        if(r.fehler){pf(r.fehler);return r}
        pf(r.liste.length<2?'Noch keine Freunde dabei. Füge jemanden mit seinem Namen hinzu.':'Zum Entfernen nach links wischen.');
        if(freundName&&!weg){el('pfr').value='';formular(false)}
        liste_(r.liste);
        var ziel=zeigeName;zeigeName=null;if(ziel)freund(ziel);
        return r;
      }).catch(function(){pf('Keine Verbindung');return null});
    }
    /* Zeile klappt zu, erst dann geht es an den Server. Klappt das nicht, kommt sie zurück. */
    function entferne(x,li){
      var alt=daten;
      function senden_(){rang(x.name,true).then(function(r){if(!r||r.fehler){liste_(alt);pf((r&&r.fehler)||'Keine Verbindung, '+x.name+' ist noch dein Freund.')}})}
      if(!li||!li.animate||Weich.RM){senden_();return}
      li.animate([{height:li.offsetHeight+'px'},{height:'0px'}],{duration:320,easing:Weich.kurve(),fill:'forwards'}).onfinish=function(){li.hidden=true;senden_()};
    }
    /* ---- Profil eines Freundes ---- */
    function freund(name){
      var i,x=null,mich=null;for(i=0;i<daten.length;i++){if(daten[i].ich)mich=daten[i];else if(daten[i].name===name){x=daten[i];var platz=i+1}}
      if(!x)return;gezeigt=x;
      rund(el('fbild'),x.name,x.bild);el('fname').textContent=x.name;el('fplatz').textContent='Platz '+platz+' von '+daten.length+' unter deinen Freunden';
      var werte=[[zahl(x.punkte),+x.punkte===1?'Punkt':'Punkte']];
      if(x.spiele!=null)werte.push([zahl(x.spiele),+x.spiele===1?'Spiel':'Spiele']);
      if(x.siege!=null)werte.push([zahl(x.siege),+x.siege===1?'Sieg':'Siege']);
      if(x.spiele!=null)werte.push([+x.spiele?Math.min(100,Math.round(x.siege/x.spiele*100))+' %':'–','gewonnen']);
      var w=el('fwerte');w.textContent='';w.style.gridTemplateColumns='repeat('+werte.length+',1fr)';
      werte.forEach(function(a){var d=document.createElement('div'),g=document.createElement('b'),s=document.createElement('span');g.textContent=a[0];s.textContent=a[1];d.appendChild(g);d.appendChild(s);w.appendChild(d)});
      var v=el('fvgl');v.textContent='';
      function reihe(titel,text){var d=document.createElement('div'),s=document.createElement('span');d.className='zeile';d.textContent=titel;s.textContent=text;d.appendChild(s);v.appendChild(d)}
      if(mich){
        var u=mich.punkte-x.punkte;reihe('Punkte',u===0?'Gleichstand':u>0?'Du liegst '+zahl(u)+' vorn':x.name+' liegt '+zahl(-u)+' vorn');
        if(x.siege!=null&&mich.siege!=null)reihe('Siege',zahl(mich.siege)+' zu '+zahl(x.siege));
      }
      el('fein').textContent='Ins Team einladen';el('fein').disabled=false;el('fein').hidden=!window.Team;
      var k=el('fweg');delete k.dataset.j;k.textContent='Freund entfernen';el('fh').textContent='';
      seite(3);
    }
    el('fein').onclick=function(){
      var k=this,x=gezeigt;k.disabled=true;
      Team.einlade(x.name).then(function(a){k.textContent=a.fehler||'Eingeladen'}).catch(function(){k.textContent='Keine Verbindung'}).then(function(){setTimeout(function(){k.disabled=false;k.textContent='Ins Team einladen'},4000)});
    };
    el('fweg').onclick=function(){
      var k=this,x=gezeigt;
      if(!k.dataset.j){k.dataset.j=1;k.textContent='Wirklich entfernen?';el('fh').textContent='Ihr verschwindet dann gegenseitig aus der Liste.';setTimeout(function(){if(gezeigt===x){delete k.dataset.j;k.textContent='Freund entfernen'}},4000);return}
      delete k.dataset.j;seite(1);
      var li=[].filter.call(el('prang').children,function(l){var n=l.querySelector('.na');return n&&n.textContent===x.name})[0];entferne(x,li);
    };
    function formular(auf){Weich.wachse(innen,function(){el('pdazu').hidden=auf;el('pform').hidden=!auf});if(auf)el('pfr').focus();else el('pfr').blur()}
    el('pdazu').onclick=function(){formular(true)};
    function dazu(){var n=el('pfr').value.trim();if(n)rang(n);else formular(false)}
    el('pplus').onclick=dazu;el('pfr').onkeydown=function(e){if(e.key==='Enter')dazu()};
    /* Aufs Bild tippen: neues Foto aussuchen, zuschneiden, fertig */
    el('pfoto').onclick=function(){el('pdatei').click()};
    el('pdatei').onchange=function(){
      var d=this.files[0];this.value='';if(!d)return;
      zuschneiden(d,function(s){
        if(s===undefined)return;if(!s){hin('pfh','Das Bild geht nicht');return}
        hin('pfh','Moment …');var wer=ich;
        rpc('spiel_bild',{p_name:wer.name,p_token:wer.token,p_bild:s}).then(function(r){
          if(r.fehler){hin('pfh',r.fehler);return}
          if(!ich||ich.name!==wer.name)return;
          ich.bild=s;set('konto',ich);neu();rund(foto,ich.name,s);hin('pfh','');rang();sagAllen();
        }).catch(function(){hin('pfh','Keine Verbindung')});
      });
    };
    pushKnopf(el('ppush'),el('pph'));rang();
    function raus(weg){if(!weg){if(window.Kasse)Kasse.abgleich();mit()}hochladen();pushAus();set('thema_offen',null);uebernimm(JSON.parse(STD_THEMA));ich=null;set('konto',null);set('konto_offen',null);if(weg){set('mit_stand',null);if(window.Kasse)Kasse.behalte()}neu();zu();sagAllen()}
    el('pab').onclick=function(){raus()};
    el('pweg').onclick=function(){
      var k=this;if(!k.dataset.j){k.dataset.j=1;k.textContent='Wirklich? Alle Punkte sind dann weg';setTimeout(function(){delete k.dataset.j;k.textContent='Konto löschen'},4000);return}
      k.disabled=true;rpc('spiel_loeschen',{p_name:ich.name,p_token:ich.token}).then(function(r){if(r.fehler){k.disabled=false;k.textContent=r.fehler;return}raus(true)}).catch(function(){k.disabled=false;k.textContent='Keine Verbindung'});
    };
  };
  oeffneProfil=function(name){if(!ich)return;zeigeName=name;k.onclick()};
  if(ich&&kannPush&&Notification.permission==='granted')abo().then(function(a){if(a&&ich)return melden(a)}).catch(function(){});
  /* aktuellen Stand holen */
  function bildHolen(){
    var wer=ich;if(!wer)return;
    rpc('spiel_freunde',{p_name:wer.name,p_token:wer.token,p_freund:null,p_weg:false}).then(function(r){
      if(!ich||ich.name!==wer.name||!r.liste)return;
      r.liste.forEach(function(x){if(x.ich){ich.bild=x.bild||null;set('konto',ich);neu();sagAllen()}});
    }).catch(function(){});
  }
  if(ich)rpc('spiel_punkte',{p_name:ich.name,p_token:ich.token,p_punkte:0,p_spiele:0,p_siege:0}).then(function(r){if(!r.fehler){merke(r);neu();bildHolen()}}).catch(function(){});
}
if(document.querySelector('#app .fan'))profil();
return{buchen:buchen,zeige:function(n){if(oeffneProfil)oeffneProfil(n)}};
})();
