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
function zuschneiden(quelle,alt,fertig){
  var datei=typeof quelle!=='string',url=datei?URL.createObjectURL(quelle):quelle,img=new Image();
  function frei(){if(datei)URL.revokeObjectURL(url)}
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
      var o=document.createElement('canvas'),m=Math.min(1,900/Math.max(img.width,img.height));
      o.width=Math.round(img.width*m);o.height=Math.round(img.height*m);o.getContext('2d').drawImage(img,0,0,o.width,o.height);
      var merk={src:datei?o.toDataURL('image/jpeg',.85):quelle,x:x/img.width,y:y/img.height,z:z};
      zu();fertig(bildOk(s)?s:null,merk);
    };
    if(alt){x=alt.x*img.width;y=alt.y*img.height;zoom(alt.z)}else zeichnen();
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
  function zeig(){k.textContent=an?'Benachrichtigungen aus':'Benachrichtigungen an'}
  zeig();abo().then(function(a){an=!!a&&Notification.permission==='granted';zeig()});
  k.onclick=function(){
    if(an){pushAus().then(function(){an=false;zeig();hinweis.textContent=''});return}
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
  '#pknopf{position:fixed;z-index:6;top:calc(env(safe-area-inset-top) + 10px);right:14px;border:0;border-radius:14px;background:#0005;color:#fff;font:600 13px -apple-system,system-ui,sans-serif;padding:8px 12px}#pknopf b{color:#ffd566}'+
  '#pblatt{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;--sch:#0009;padding:16px;color:#fff;font-family:-apple-system,system-ui,sans-serif}'+
  '#pblatt>div{width:min(330px,100%);background:#24070f;border-radius:24px;padding:18px 16px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;display:flex;flex-direction:column;gap:9px;text-align:center}'+
  '#pknopf{display:flex;align-items:center;gap:6px}#pknopf i{width:22px;height:22px;margin:-3px 0 -3px -5px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-style:normal}#pblatt img,#pknopf img{width:100%;height:100%;object-fit:cover;display:block}'+
  '#pblatt .foto{width:84px;height:84px;padding:0;margin:0 auto;flex:none;border-radius:50%;overflow:hidden;font-size:34px;color:#f3c545;background:#2a0a12;box-shadow:inset 0 0 0 2px #f3c545}#pblatt .mini{width:28px;height:28px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-size:13px;font-weight:700;color:#fff}'+
  '#pwahl{display:flex;gap:8px;flex:none}#pwahl[hidden]{display:none}#pwahl button{font-size:14px}#pschnitt{position:fixed;inset:0;z-index:25;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#14040afa;color:#fff;font:600 16px -apple-system,system-ui,sans-serif;text-align:center;padding:16px}#pschnitt canvas{border-radius:50%;box-shadow:0 0 0 2px #f3c545,0 16px 40px #000a;touch-action:none;cursor:grab;background:#000}#pschnitt input{width:min(300px,100%);accent-color:#f3c545}#pschnitt small{opacity:.65;font-weight:400;font-size:12px}#pschnitt div{display:flex;gap:10px;width:min(300px,100%)}#pschnitt button{flex:1;border:0;border-radius:12px;padding:13px;font:600 16px -apple-system,system-ui,sans-serif;background:#fff1;color:#fff}#pschnitt button.gold{background:linear-gradient(#ffdc74,#e5b02a);color:#2a1a00}'+
  '#pblatt input,#pblatt button{font:600 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;border-radius:12px;background:#fff1;padding:12px;width:100%;margin:0;text-align:center}#pblatt input{user-select:text;-webkit-user-select:text}'+
  '#pblatt .gold{background:linear-gradient(#ffdc74,#e5b02a);color:#2a1a00}#pblatt small{opacity:.7;font-size:12px}#pblatt #pweg{background:none;font-size:13px;opacity:.6;padding:6px}#pblatt>div{max-height:100%;overflow:auto}#pblatt ol{list-style:none;margin:0;padding:0;max-height:240px;overflow:auto;flex:none}#pblatt li{display:grid;grid-template-columns:24px 28px 1fr auto 42px;align-items:center;gap:6px;padding:4px 4px 4px 8px;border-radius:10px;text-align:left;min-height:38px}#pblatt li.ich{background:#ffd5661f;color:#ffd566}#pblatt li span:nth-child(4){font-weight:700;font-variant-numeric:tabular-nums}#pblatt li button{padding:6px 0;background:none;opacity:.6}#pblatt .gross{font-size:54px;font-weight:800;color:#ffd566;line-height:1.1;font-variant-numeric:tabular-nums}</style>');
  var k=document.createElement('button');k.id='pknopf';document.body.appendChild(k);
  neu=function(){
    if(!ich){k.textContent='Anmelden';return}
    k.textContent='';var i=document.createElement('i');rund(i,ich.name,ich.bild);k.appendChild(i);
    k.appendChild(document.createTextNode(ich.name+' · '));var b=document.createElement('b');b.textContent=zahl(ich.punkte)+' P';k.appendChild(b);
  };
  neu();
  function zu(){Weich.weg(document.querySelector('#pblatt:not(.geht)'))}
  k.onclick=function(){
    zu();var b=document.createElement('div');b.id='pblatt';
    b.innerHTML=ich?'<div><button class="foto" id="pfoto" aria-label="Profilbild ändern"></button><input type="file" id="pdatei" accept="image/*" hidden><div id="pwahl" hidden><button id="pedit">Bild bearbeiten</button><button id="pneufoto">Neues Foto</button></div><small id="pfh">Zum Ändern auf das Bild tippen</small><b id="pn"></b><div class="gross">'+zahl(ich.punkte)+'</div><small>Punkte</small><small>'+zahl(ich.spiele)+' Spiele · '+zahl(ich.siege)+' Siege</small><b>Freunde-Rangliste</b><ol id="prang"></ol><input id="pfr" maxlength="12" placeholder="Name vom Freund" autocapitalize="off" autocorrect="off"><button id="pplus">Freund hinzufügen</button><small id="pf"></small><button id="ppush">Benachrichtigungen an</button><small id="pph"></small><button id="pzu">Fertig</button><button id="pab">Abmelden</button><button id="pweg">Konto löschen</button></div>'
      :'<div><b>Dein Profil</b><input id="pname" maxlength="12" placeholder="Name" autocomplete="username"><input id="ppin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="PIN (4 bis 6 Ziffern)"><small id="pf"></small><button class="gold" id="pin">Anmelden</button><button id="pneu">Neues Konto</button><button id="pzu">Später</button></div>';
    document.body.appendChild(b);Weich.auf(b,'mitte');
    function el(i){return b.querySelector('#'+i)}
    b.onclick=function(e){if(e.target===b)zu()};el('pzu').onclick=zu;
    function rang(freund,weg){
      var wer=ich;el('pf').textContent=freund?'Moment …':'';
      rpc('spiel_freunde',{p_name:wer.name,p_token:wer.token,p_freund:freund||null,p_weg:!!weg}).then(function(r){
        if(r.fehler){el('pf').textContent=r.fehler;return}
        el('pf').textContent=r.liste.length<2?'Noch keine Freunde. Gib oben den Namen ein.':'';
        if(freund)el('pfr').value='';
        var o=el('prang'),erst=!o.children.length;Weich.wachse(o.parentElement,function(){o.textContent='';
        r.liste.forEach(function(x,i){
          var li=document.createElement('li');if(x.ich)li.className='ich';
          [(i+1)+'.','',x.name,zahl(x.punkte)+' P'].forEach(function(t,j){var s=document.createElement('span');s.textContent=t;if(j===1){s.className='mini';rund(s,x.name,x.bild)}li.appendChild(s)});
          var w=document.createElement(x.ich?'span':'button');w.className='weg';
          if(!x.ich){w.textContent='✕';w.setAttribute('aria-label',x.name+' entfernen');w.onclick=function(){if(w.dataset.j){rang(x.name,true);return}w.dataset.j=1;w.textContent='Weg?';setTimeout(function(){delete w.dataset.j;w.textContent='✕'},3000)}}
          li.appendChild(w);o.appendChild(li);if(erst)Weich.blende(li,{d:i*30});
        });});
      }).catch(function(){el('pf').textContent='Keine Verbindung'});
    }
    if(ich){
      rund(el('pfoto'),ich.name,ich.bild);
      /* Das Original bleibt auf diesem Gerät, damit man den Ausschnitt später ändern kann */
      function original(){var o=json('konto_foto');return o&&o.name===ich.name&&o.bild===ich.bild?o:null}
      function schneiden(quelle,alt){
        zuschneiden(quelle,alt,function(s,merk){
          if(s===undefined)return;if(!s){el('pfh').textContent='Das Bild geht nicht';return}
          el('pfh').textContent='Moment …';var wer=ich;
          rpc('spiel_bild',{p_name:wer.name,p_token:wer.token,p_bild:s}).then(function(r){
            if(r.fehler){el('pfh').textContent=r.fehler;return}
            if(!ich||ich.name!==wer.name)return;
            ich.bild=s;set('konto',ich);merk.name=ich.name;merk.bild=s;set('konto_foto',merk);
            neu();rund(el('pfoto'),ich.name,s);el('pfh').textContent='Gespeichert';rang();sagAllen();
          }).catch(function(){el('pfh').textContent='Keine Verbindung'});
        });
      }
      function wahl(ja){var p=el('pwahl');if(p.hidden===!ja)return;Weich.wachse(p.parentElement,function(){p.hidden=!ja});if(ja)Weich.blende(p)}
      var kopie=new Image();
      kopie.onload=function(){if(kopie.naturalWidth<300&&el('pfh'))el('pfh').textContent='Altes, unscharfes Bild: tippe darauf und wähle es neu'};
      if(bildOk(ich.bild))kopie.src=ich.bild;
      el('pfoto').onclick=function(){
        if(!bildOk(ich.bild)||(!original()&&kopie.naturalWidth<300)){el('pdatei').click();return}
        wahl(el('pwahl').hidden);
      };
      el('pedit').onclick=function(){wahl(false);var o=original();if(o)schneiden(o.src,o);else schneiden(ich.bild)};
      el('pneufoto').onclick=function(){wahl(false);el('pdatei').click()};
      el('pdatei').onchange=function(){var d=this.files[0];this.value='';if(d)schneiden(d)};
    }
    if(ich){pushKnopf(el('ppush'),el('pph'));rang();el('pplus').onclick=function(){var n=el('pfr').value.trim();if(n)rang(n)};el('pn').textContent=ich.name;el('pweg').onclick=function(){
      var k=this;if(!k.dataset.j){k.dataset.j=1;k.textContent='Wirklich? Alle Punkte sind dann weg';setTimeout(function(){delete k.dataset.j;k.textContent='Konto löschen'},4000);return}
      k.disabled=true;rpc('spiel_loeschen',{p_name:ich.name,p_token:ich.token}).then(function(r){
        if(r.fehler){k.disabled=false;k.textContent=r.fehler;return}
        pushAus();ich=null;set('konto',null);set('konto_offen',null);set('konto_foto',null);neu();zu();sagAllen();
      }).catch(function(){k.disabled=false;k.textContent='Keine Verbindung'});
    };el('pab').onclick=function(){pushAus();ich=null;set('konto',null);set('konto_offen',null);set('konto_foto',null);neu();zu();sagAllen()};return}
    function los(n){
      el('pf').textContent='Moment …';
      rpc('spiel_konto',{p_name:el('pname').value,p_pin:el('ppin').value,p_neu:n}).then(function(r){
        if(r.fehler){el('pf').textContent=r.fehler;return}
        ich=r;set('konto',r);try{localStorage.setItem('sol_nick',r.name)}catch(e){}
        neu();zu();senden();bildHolen();
      }).catch(function(){el('pf').textContent='Keine Verbindung'});
    }
    el('pin').onclick=function(){los(false)};el('pneu').onclick=function(){los(true)};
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
