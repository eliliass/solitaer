/* Konto: Name + PIN, Punkte landen im Profil. */
var Konto=(function(){
var SB='https://vunklfxqbhqsrdhwxoam.supabase.co/rest/v1/rpc/',KEY='sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y';
function json(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function set(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function rpc(f,body){return fetch(SB+f,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).then(function(r){if(!r.ok)throw 0;return r.json()})}
var ich=json('konto'),neu=function(){},laeuft=false;
/* Was noch nicht hochgeladen ist, bleibt liegen, bis wieder Netz da ist. */
function offen(){return json('konto_offen')||{p:0,n:0,s:0}}
function senden(){
  var o=offen();if(!ich||laeuft||!(o.p||o.n||o.s))return;laeuft=true;
  var wer=ich.name;
  rpc('spiel_punkte',{p_name:wer,p_token:ich.token,p_punkte:o.p,p_spiele:o.n,p_siege:o.s}).then(function(r){
    laeuft=false;if(r.fehler||!ich||ich.name!==wer)return;
    var j=offen();set('konto_offen',{p:Math.max(0,j.p-o.p),n:Math.max(0,j.n-o.n),s:Math.max(0,j.s-o.s)});
    ich=r;set('konto',r);neu();senden();
  }).catch(function(){laeuft=false});
}
function buchen(punkte,spiele,siege){
  var o=offen();set('konto_offen',{p:o.p+(punkte|0),n:o.n+(spiele|0),s:o.s+(siege|0)});senden();
}
window.addEventListener('online',senden);setTimeout(senden,500);

/* ---------- Profil auf dem Startbildschirm ---------- */
function zahl(n){return Number(n||0).toLocaleString('de-DE')}
function profil(){
  document.head.insertAdjacentHTML('beforeend','<style>'+
  '#pknopf{position:fixed;z-index:6;top:calc(env(safe-area-inset-top) + 10px);right:14px;border:0;border-radius:14px;background:#0005;color:#fff;font:600 13px -apple-system,system-ui,sans-serif;padding:8px 12px}#pknopf b{color:#ffd566}.aus #pknopf{opacity:0}'+
  '#pblatt{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:#0009;padding:16px;color:#fff;font-family:-apple-system,system-ui,sans-serif}'+
  '#pblatt>div{width:min(330px,100%);background:#24070f;border-radius:24px;padding:18px 16px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;display:flex;flex-direction:column;gap:9px;text-align:center}'+
  '#pblatt input,#pblatt button{font:600 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;border-radius:12px;background:#fff1;padding:12px;width:100%;margin:0;text-align:center}#pblatt input{user-select:text;-webkit-user-select:text}'+
  '#pblatt .gold{background:linear-gradient(#ffdc74,#e5b02a);color:#2a1a00}#pblatt small{opacity:.7;font-size:12px}#pblatt .gross{font-size:54px;font-weight:800;color:#ffd566;line-height:1.1;font-variant-numeric:tabular-nums}</style>');
  var k=document.createElement('button');k.id='pknopf';document.body.appendChild(k);
  neu=function(){
    if(!ich){k.textContent='Anmelden';return}
    k.textContent=ich.name+' · ';var b=document.createElement('b');b.textContent=zahl(ich.punkte)+' P';k.appendChild(b);
  };
  neu();
  function zu(){var b=document.getElementById('pblatt');if(b)b.remove()}
  k.onclick=function(){
    zu();var b=document.createElement('div');b.id='pblatt';
    b.innerHTML=ich?'<div><b id="pn"></b><div class="gross">'+zahl(ich.punkte)+'</div><small>Punkte</small><small>'+zahl(ich.spiele)+' Spiele · '+zahl(ich.siege)+' Siege</small><button id="pzu">Fertig</button><button id="pab">Abmelden</button></div>'
      :'<div><b>Dein Profil</b><input id="pname" maxlength="12" placeholder="Name" autocomplete="username"><input id="ppin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="PIN (4 bis 6 Ziffern)"><small id="pf"></small><button class="gold" id="pin">Anmelden</button><button id="pneu">Neues Konto</button><button id="pzu">Später</button></div>';
    document.body.appendChild(b);
    function el(i){return b.querySelector('#'+i)}
    b.onclick=function(e){if(e.target===b)zu()};el('pzu').onclick=zu;
    if(ich){el('pn').textContent=ich.name;el('pab').onclick=function(){ich=null;set('konto',null);set('konto_offen',null);neu();zu()};return}
    function los(n){
      el('pf').textContent='Moment …';
      rpc('spiel_konto',{p_name:el('pname').value,p_pin:el('ppin').value,p_neu:n}).then(function(r){
        if(r.fehler){el('pf').textContent=r.fehler;return}
        ich=r;set('konto',r);try{localStorage.setItem('sol_nick',r.name)}catch(e){}
        neu();zu();senden();
      }).catch(function(){el('pf').textContent='Keine Verbindung'});
    }
    el('pin').onclick=function(){los(false)};el('pneu').onclick=function(){los(true)};
  };
  /* aktuellen Stand holen */
  if(ich)rpc('spiel_punkte',{p_name:ich.name,p_token:ich.token,p_punkte:0,p_spiele:0,p_siege:0}).then(function(r){if(!r.fehler){ich=r;set('konto',r);neu()}}).catch(function(){});
}
if(document.querySelector('#app .fan'))profil();
return{buchen:buchen};
})();
