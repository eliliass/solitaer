/* Konto: Name + PIN, Punkte landen im Profil. */
var Konto=(function(){
var SB='https://vunklfxqbhqsrdhwxoam.supabase.co/rest/v1/rpc/',KEY='sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y';
function json(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function set(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function rpc(f,body){return fetch(SB+f,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).then(function(r){if(!r.ok)throw 0;return r.json()})}
var ich=json('konto'),neu=function(){},laeuft=false;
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

/* ---------- Profil auf dem Startbildschirm ---------- */
function zahl(n){return Number(n||0).toLocaleString('de-DE')}
function profil(){
  document.head.insertAdjacentHTML('beforeend','<style>'+
  '#pknopf{position:fixed;z-index:6;top:var(--kopf);right:14px;border:0;border-radius:14px;background:#0005;color:#fff;font:600 13px -apple-system,system-ui,sans-serif;padding:8px 12px}#pknopf b{color:#ffd566}'+
  '#pknopf{display:flex;align-items:center;gap:6px}#pknopf i{width:22px;height:22px;margin:-3px 0 -3px -5px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-style:normal}#pblatt img,#pknopf img{width:100%;height:100%;object-fit:cover;display:block}'+
  '#pblatt{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;--sch:#0008;padding:12px 12px calc(env(safe-area-inset-bottom) + 12px);color:#fff;font-family:-apple-system,system-ui,sans-serif}'+
  '#pblatt>div{position:relative;width:min(390px,100%);max-height:100%;box-sizing:border-box;background:#24070f;border-radius:28px;padding:26px 14px 14px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;overflow:hidden;display:flex;flex-direction:column}'+
  '#pblatt .ps{display:flex;flex-direction:column;gap:12px;min-height:0}#pblatt .ps[hidden]{display:none}'+
  '#pblatt button{font:600 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;margin:0;padding:0;background:none;text-align:inherit}'+
  '#pblatt .pkopf{display:flex;align-items:center;gap:14px;padding:0 4px;flex:none}#pblatt .foto{position:relative;width:76px;height:76px;flex:none;border-radius:50%}#pblatt .foto>span{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:#3a0f1b;color:#ffd566;font-size:32px;font-weight:700}#pblatt .foto>svg{position:absolute;right:-2px;bottom:-2px;width:27px;height:27px;padding:6px;box-sizing:border-box;border-radius:50%;background:#fffaf0;color:#24070f;box-shadow:0 0 0 3px #24070f}'+
  '#pblatt svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}'+
  '#pblatt .wer{flex:1;min-width:0}#pblatt .wer b{display:block;font-size:25px;font-weight:800;letter-spacing:-.02em;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pblatt .wer span{display:block;margin-top:3px;font-size:16px;font-weight:600;color:#ffd566;font-variant-numeric:tabular-nums}'+
  '#pblatt .rundk{width:40px;height:40px;flex:none;border-radius:50%;background:#fff1;display:grid;place-items:center}#pblatt .rundk svg{width:20px;height:20px}'+
  '#pblatt .werte{display:grid;grid-template-columns:repeat(3,1fr);background:#fff1;border-radius:18px;padding:12px 0;text-align:center;flex:none}#pblatt .werte div+div{box-shadow:-1px 0 #ffffff1a}#pblatt .werte b{display:block;font-size:21px;font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums}#pblatt .werte span{font-size:12.5px;opacity:.65}'+
  '#pblatt .titel{display:flex;justify-content:space-between;align-items:baseline;padding:4px 8px 0;margin-bottom:-4px;font-size:17px;font-weight:700;flex:none}#pblatt .titel span{font-size:13.5px;font-weight:600;opacity:.65}'+
  '#pblatt .gruppe{background:#fff1;border-radius:18px;overflow:hidden;flex:none}#pblatt .liste{flex:0 1 auto;min-height:104px;display:flex;flex-direction:column}#pblatt ol{list-style:none;margin:0;padding:0;overflow:auto;flex:0 1 auto;min-height:0;max-height:272px;overscroll-behavior:contain}'+
  '#pblatt li,#pblatt .zeile{position:relative;display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;min-height:52px;padding:7px 14px;text-align:left;font-size:16px;font-weight:600}#pblatt .gruppe>*+.zeile::before,#pblatt li+li::before,#pblatt ol:not(:empty)+*::before{content:"";position:absolute;left:14px;right:0;top:0;height:1px;background:#ffffff14}'+
  '#pblatt li .pl{width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;opacity:.6;font-variant-numeric:tabular-nums}#pblatt li .m1,#pblatt li .m2,#pblatt li .m3{opacity:1;color:#24070f;background:linear-gradient(#ffdc74,#e5b02a)}#pblatt li .m2{background:linear-gradient(#eef1f4,#b4bdc6)}#pblatt li .m3{background:linear-gradient(#e9b182,#b87542)}'+
  '#pblatt .mini{width:36px;height:36px;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-size:15px;font-weight:700}#pblatt li .na{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pblatt li .pu{font-variant-numeric:tabular-nums;font-weight:600;opacity:.8}#pblatt li.ich{background:#ffd5661c}#pblatt li.ich .na,#pblatt li.ich .pu{color:#ffd566;opacity:1}'+
  '#pblatt li:not(.ich){cursor:pointer}#pblatt li .ra{color:#fff;background:#d5364a;border-radius:11px;padding:8px 13px;font-size:14px}'+
  '#pblatt .plusk{color:#ffd566}#pblatt .plusk i{width:24px;height:24px;flex:none;display:grid;place-items:center}#pblatt .plusk svg{width:19px;height:19px;stroke-width:2.4}#pblatt .zeile.dazu{padding:6px 6px 6px 14px;gap:8px}#pblatt .zeile[hidden]{display:none}'+
  '#pblatt input[type=text],#pblatt input[type=password]{flex:1;min-width:0;width:100%;box-sizing:border-box;font:500 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;background:none;padding:0;margin:0;outline:none;user-select:text;-webkit-user-select:text}#pblatt input::placeholder{color:#ffffff73}#pblatt label.zeile span{width:52px;opacity:.65;font-weight:500}'+
  '#pblatt .gold{background:linear-gradient(#ffdc74,#e5b02a);color:#2a1a00;border-radius:14px;padding:15px;text-align:center;flex:none}#pblatt .zeile .gold{padding:11px 15px;border-radius:12px;font-size:15px}#pblatt .gold:disabled{opacity:.5}'+
  '#pblatt .hinw{margin:-4px 8px 0;font-size:13px;line-height:1.35;opacity:.7;flex:none}#pblatt .hinw:empty{display:none}#pblatt .sub{margin:-6px 8px 2px;font-size:14.5px;line-height:1.35;opacity:.7;text-align:center;flex:none}#pblatt h3{flex:1;margin:0;font-size:21px;letter-spacing:-.02em;text-align:center}#pblatt .rot{color:#ff7d8b}#pblatt .zeile svg.pf{width:16px;height:16px;margin-left:auto;opacity:.4}'+
  '#pblatt .schalter{margin-left:auto;position:relative;width:51px;height:31px;border-radius:16px;background:#ffffff2b;transition:background-color .3s;flex:none}#pblatt .schalter::after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 6px #0006;transition:transform .45s var(--feder)}#pblatt [aria-checked=true] .schalter{background:#34c06d}#pblatt [aria-checked=true] .schalter::after{transform:translateX(20px)}'+
  '#pblatt .wahlk{position:relative;display:grid;grid-template-columns:1fr 1fr;background:#0004;border-radius:14px;padding:3px;flex:none}#pblatt .wahlk u{position:absolute;left:3px;top:3px;bottom:3px;width:calc(50% - 3px);border-radius:11px;background:#ffffff26;transition:transform .5s var(--feder)}#pblatt .wahlk.r1 u{transform:translateX(100%)}#pblatt .wahlk button{position:relative;padding:10px;text-align:center;opacity:.6}#pblatt .wahlk [aria-selected=true]{opacity:1}'+
  '@media(min-width:700px) and (min-height:900px){#pblatt{align-items:center}#pblatt>div{width:500px;padding:32px 22px 22px}#pblatt .foto{width:96px;height:96px}#pblatt .wer b{font-size:32px}#pblatt .wer span{font-size:19px}#pblatt .werte b{font-size:26px}#pblatt .werte span{font-size:15px}#pblatt li,#pblatt .zeile{font-size:18px;min-height:60px}#pblatt ol{max-height:420px}}'+
  '#pschnitt{position:fixed;inset:0;z-index:25;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#14040afa;color:#fff;font:600 16px -apple-system,system-ui,sans-serif;text-align:center;padding:16px}#pschnitt canvas{border-radius:50%;box-shadow:0 0 0 2px #f3c545,0 16px 40px #000a;touch-action:none;cursor:grab;background:#000}#pschnitt input{width:min(300px,100%);accent-color:#f3c545}#pschnitt small{opacity:.65;font-weight:400;font-size:12px}#pschnitt div{display:flex;gap:10px;width:min(300px,100%)}#pschnitt button{flex:1;border:0;border-radius:12px;padding:13px;font:600 16px -apple-system,system-ui,sans-serif;background:#fff1;color:#fff}#pschnitt button.gold{background:linear-gradient(#ffdc74,#e5b02a);color:#2a1a00}'+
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
      '<div class="gruppe"><button class="zeile" id="ppush" role="switch" aria-checked="false">Einladungen melden<span class="schalter"></span></button><button class="zeile" id="pab">Abmelden'+PFEIL+'</button></div><p class="hinw" id="pph"></p><div class="gruppe"><button class="zeile rot" id="pweg">Konto löschen</button></div></section></div>';
  }
  function anmeldeHtml(){
    return '<div><section class="ps"><h3>Dein Profil</h3><p class="sub">Sammle Punkte und lade Freunde direkt ein.</p><div class="wahlk" id="pwahl" role="tablist"><u></u><button role="tab" aria-selected="true" data-n="0">Anmelden</button><button role="tab" aria-selected="false" data-n="1">Neues Konto</button></div>'+
      '<div class="gruppe"><label class="zeile"><span>Name</span><input type="text" id="pname" maxlength="12" autocomplete="username" autocapitalize="off" autocorrect="off" enterkeyhint="next"></label><label class="zeile"><span>PIN</span><input id="ppin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="4 bis 6 Ziffern"></label></div><p class="hinw" id="pf"></p><button class="gold" id="pin">Anmelden</button></section></div>';
  }
  k.onclick=function(){
    zu();var b=document.createElement('div');b.id='pblatt';b.innerHTML=ich?profilHtml():anmeldeHtml();
    document.body.appendChild(b);var innen=b.firstElementChild;Weich.auf(b,'blatt',{zu:zu});
    function el(i){return b.querySelector('#'+i)}
    function hin(i,t){if(el(i).textContent!==t)Weich.wachse(innen,function(){el(i).textContent=t})}
    function pf(t){hin('pf',t)}
    b.addEventListener('click',function(e){if(e.target===b)zu()});
    if(!ich){
      var neuesKonto=false;
      el('pwahl').onclick=function(e){var t=e.target.closest('button');if(!t)return;neuesKonto=t.dataset.n==='1';this.classList.toggle('r1',neuesKonto);this.querySelectorAll('button').forEach(function(q){q.setAttribute('aria-selected',String(q===t))});el('pin').textContent=neuesKonto?'Konto erstellen':'Anmelden';pf(neuesKonto?'Merk dir deine PIN, damit kommst du auf jedem Gerät rein.':'')};
      el('pname').onkeydown=function(e){if(e.key==='Enter')el('ppin').focus()};el('ppin').onkeydown=function(e){if(e.key==='Enter')el('pin').onclick()};
      el('pin').onclick=function(){
        var kn=el('pin');if(kn.disabled)return;kn.disabled=true;pf('Moment …');
        rpc('spiel_konto',{p_name:el('pname').value,p_pin:el('ppin').value,p_neu:neuesKonto}).then(function(r){
          kn.disabled=false;if(r.fehler){pf(r.fehler);return}
          ich=r;set('konto',r);try{localStorage.setItem('sol_nick',r.name)}catch(e){}
          neu();zu();senden();bildHolen();
        }).catch(function(){kn.disabled=false;pf('Keine Verbindung')});
      };
      return;
    }
    /* zwei Seiten im selben Blatt: Profil und Einstellungen */
    function seite(z){
      Weich.wachse(innen,function(){el('ps1').hidden=z;el('ps2').hidden=!z});
      [].forEach.call(el(z?'ps2':'ps1').children,function(q,i){if(q.animate&&!Weich.RM)q.animate([{opacity:0,translate:(z?22:-22)+'px 0'},{opacity:getComputedStyle(q).opacity,translate:'none'}],{duration:480,delay:i*22,easing:Weich.kurve(),fill:'backwards'})});
    }
    el('pmehr').onclick=function(){seite(true)};el('pback').onclick=function(){seite(false)};
    el('pn').textContent=ich.name;var foto=el('pfoto').firstElementChild;rund(foto,ich.name,ich.bild);set('konto_foto',null);
    function rang(freund,weg){
      var wer=ich;if(freund&&!weg)pf('Moment …');
      rpc('spiel_freunde',{p_name:wer.name,p_token:wer.token,p_freund:freund||null,p_weg:!!weg}).then(function(r){
        if(r.fehler){pf(r.fehler);return}
        pf(r.liste.length<2?'Noch keine Freunde dabei. Füge jemanden mit seinem Namen hinzu.':'');
        if(freund&&!weg){el('pfr').value='';formular(false)}
        var o=el('prang'),erst=!o.children.length;Weich.wachse(innen,function(){
          o.textContent='';
          r.liste.forEach(function(x,i){
            var li=document.createElement('li'),p=document.createElement('span'),m=document.createElement('span'),n=document.createElement('span'),q=document.createElement('span');
            if(x.ich){li.className='ich';el('pplatz').textContent=r.liste.length>1?'Du bist Platz '+(i+1):''}
            p.className='pl'+(i<3&&r.liste.length>1?' m'+(i+1):'');p.textContent=i+1;m.className='mini';rund(m,x.name,x.bild);n.className='na';n.textContent=x.name;q.className='pu';q.textContent=zahl(x.punkte);
            [p,m,n,q].forEach(function(t){li.appendChild(t)});
            /* Freund antippen: Entfernen erscheint kurz an der Stelle der Punkte */
            if(!x.ich){li.dataset.druck='';li.onclick=function(e){
              if(e.target.closest('.ra')){rang(x.name,true);return}if(li.querySelector('.ra'))return;
              var w=document.createElement('button');w.className='ra';w.textContent='Entfernen';w.setAttribute('aria-label',x.name+' entfernen');q.replaceWith(w);Weich.blende(w,{y:0});
              setTimeout(function(){if(w.isConnected){w.replaceWith(q);Weich.blende(q,{y:0})}},3500);
            }}
            o.appendChild(li);if(erst)Weich.blende(li,{d:i*30});
          });
        });
      }).catch(function(){pf('Keine Verbindung')});
    }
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
    function raus(){pushAus();ich=null;set('konto',null);set('konto_offen',null);neu();zu();sagAllen()}
    el('pab').onclick=raus;
    el('pweg').onclick=function(){
      var k=this;if(!k.dataset.j){k.dataset.j=1;k.textContent='Wirklich? Alle Punkte sind dann weg';setTimeout(function(){delete k.dataset.j;k.textContent='Konto löschen'},4000);return}
      k.disabled=true;rpc('spiel_loeschen',{p_name:ich.name,p_token:ich.token}).then(function(r){if(r.fehler){k.disabled=false;k.textContent=r.fehler;return}raus()}).catch(function(){k.disabled=false;k.textContent='Keine Verbindung'});
    };
  };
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
return{buchen:buchen};
})();
