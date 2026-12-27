/* Team: einmal einladen, dann gehen alle mit dem Teamleiter ins Spiel. Läuft auf allen Seiten. */
(function(){
var SB='https://vunklfxqbhqsrdhwxoam.supabase.co',KEY='sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y';
var LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
var SPIELE={'tarneb.html':{name:'Tarneb',pre:'t41_'},'luegner.html':{name:'Lügner',pre:'lue_'},'solitaer.html':{name:'Solitär'}};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function json(k){try{return JSON.parse(ls(k)||'null')}catch(e){return null}}
function rnd(n){var a='abcdefghjkmnpqrstuvwxyz23456789',s='',i;for(i=0;i<n;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function code(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12)}
function clean(s){return String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}
var page=location.pathname.split('/').pop()||'index.html',start=page==='index.html';
var me=ls('tar_id')||rnd(10);ls('tar_id',me);
var team=json('team'),frisch=false,ZAHL=/^\d{4}$/;
if(team&&!ZAHL.test(team.code)){team=null;ls('team',null);ls('team_pick',null);ls('team_seen',null)}
function save(){ls('team',team?JSON.stringify(team):null)}
/* Einladungslink ?team=CODE */
var qs=new URLSearchParams(location.search),inv=code(qs.get('team'));
if(ZAHL.test(inv)){if(!team||team.code!==inv){team={code:inv,lead:false,j:Date.now()};save();frisch=true}history.replaceState(null,'',location.pathname)}

var ch=null,client=null,live=false,leute={},born=Date.now(),geht=false;
function ich(){return{id:me,n:clean(ls('sol_nick'))||'Spieler',lead:team.lead,j:team.j,at:page,pick:team.lead?json('team_pick'):null,ts:born}}
function track(){if(live&&team)ch.track(ich())}
function liste(){
  var a=Object.keys(leute).filter(function(k){return k!==me}).map(function(k){return leute[k].d});
  if(team)a.push(ich());
  return a.sort(function(x,y){return (y.lead-x.lead)||(x.j-y.j)}).slice(0,4);
}
function chef(){return liste().filter(function(p){return p.lead})[0]}
function sync(){
  if(!ch)return;var st=ch.presenceState(),da={};
  Object.keys(st).forEach(function(k){var m=st[k].slice().sort(function(a,b){return b.ts-a.ts})[0];if(m){da[k]=1;leute[k]={d:m,weg:0}}});
  /* beim Seitenwechsel ist jemand kurz weg: erst nach ein paar Sekunden austragen */
  Object.keys(leute).forEach(function(k){if(!da[k]&&!leute[k].weg){leute[k].weg=1;setTimeout(function(){if(leute[k]&&leute[k].weg){delete leute[k];zeigen()}},6000)}});
  zeigen();folgen();
}
function folgen(){
  if(!team||team.lead||geht)return;var c=chef();if(!c||!c.pick)return;
  var g=c.pick.game,s=SPIELE[g];if(!s||c.at!==g||String(c.pick.t)===ls('team_seen'))return;
  ls('team_seen',String(c.pick.t));
  /* schon am richtigen Tisch (außer die Runde wurde dort beendet) */
  if(page===g&&code(new URLSearchParams(location.search).get('raum'))===team.code&&!window.gone)return;
  geht=true;toast(clean(c.n)+' startet '+s.name);
  setTimeout(function(){location.href=g+'?raum='+team.code},900);
}
function verbinden(){
  if(!team||ch)return;
  if(!window.supabase){var t=document.createElement('script');t.src=LIB;t.onload=verbinden;document.head.appendChild(t);return}
  client=client||window.supabase.createClient(SB,KEY,{auth:{persistSession:false}});
  ch=client.channel('team-'+team.code,{config:{presence:{key:me},broadcast:{self:false}}});
  ch.on('presence',{event:'sync'},sync);
  ch.on('broadcast',{event:'ende'},function(){if(team&&!team.lead){raus();toast('Das Team wurde aufgelöst')}});
  ch.subscribe(function(s){live=s==='SUBSCRIBED';if(live)track()});
}
function raus(){
  team=null;save();ls('team_pick',null);ls('team_seen',null);leute={};live=false;
  if(ch){client.removeChannel(ch);ch=null}
  zu();zeigen();
}
function verlassen(){
  if(team&&team.lead&&live){ch.send({type:'broadcast',event:'ende',payload:{}});setTimeout(raus,250)}else raus();
}
document.addEventListener('visibilitychange',function(){if(!document.hidden)track()});

/* ---------- Anzeige ---------- */
document.head.insertAdjacentHTML('beforeend','<style>'+
'#team{position:relative;z-index:4;display:flex;gap:10px;flex:none;animation:up .7s cubic-bezier(.2,1.2,.4,1) .4s both;transition:opacity .2s}.aus #team{opacity:0;animation:none}'+
'#team button{width:38px;height:38px;border-radius:50%;border:0;padding:0;font:700 16px -apple-system,system-ui,sans-serif;background:#2a0a12;color:#37b9b4;box-shadow:inset 0 0 0 1.5px currentColor;cursor:pointer;transition:scale .15s}'+
'#team button:active{scale:.9}#team button.ich{color:#f3c545}#team button.frei{background:linear-gradient(#fff8,#fff8) center/13px 1.5px no-repeat,linear-gradient(#fff8,#fff8) center/1.5px 13px no-repeat;box-shadow:none;border:1.5px dashed #fff4}'+
'#tblatt{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;background:#0008;padding:12px 12px calc(env(safe-area-inset-bottom) + 12px);color:#fff;font-family:-apple-system,system-ui,sans-serif}'+
'#tblatt>div{width:min(350px,100%);background:#24070f;border-radius:24px;padding:18px 16px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;display:flex;flex-direction:column;gap:9px;text-align:center}'+
'#tblatt input,#tblatt button{font:600 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;border-radius:12px;background:#fff1;padding:12px;width:100%;margin:0;text-align:center}'+
'#tblatt input{user-select:text;-webkit-user-select:text;min-width:0}#tblatt .gold{background:linear-gradient(#ffdc74,#e5b02a);color:#2a1a00}#tblatt small{opacity:.65;font-size:12px}#tblatt .row2{display:flex;gap:8px}#tblatt .row2 button{width:auto;flex:none}'+
'#ttoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 56px);transform:translateX(-50%);z-index:30;background:#24070ff2;color:#fff;font:600 14px -apple-system,system-ui,sans-serif;padding:10px 16px;border-radius:14px;box-shadow:0 8px 24px #0008,inset 0 0 0 1px #f3c54566;white-space:nowrap}'+
'</style>');
function toast(t){var o=document.getElementById('ttoast');if(o)o.remove();var e=document.createElement('div');e.id='ttoast';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},2600)}
var leiste=null,unter=null;
function zeigen(){
  if(!leiste)return;var a=team?liste():[],i,html='';
  for(i=0;i<4;i++){var p=a[i];
    if(p){var n=clean(p.n)||'Spieler';html+='<button class="'+(p.id===me?'ich':'')+'" aria-label="'+n+'">'+n[0].toUpperCase()+'</button>'}
    else if(!team&&i===0){var m=clean(ls('sol_nick'));html+='<button class="ich" aria-label="Du">'+(m?m[0].toUpperCase():'♠')+'</button>'}
    else html+='<button class="frei" aria-label="Freund einladen"></button>';
  }
  if(leiste.dataset.h!==html){leiste.dataset.h=html;leiste.innerHTML=html}
  var t='Was spielt ihr?';
  if(team&&!team.lead){var c=chef();t=c&&c.id!==me?clean(c.n)+' wählt das Spiel':'Warte auf den Teamleiter …'}
  else if(team&&a.length>1)t='Du wählst für alle';
  unter.textContent=t;
}
function zu(){var b=document.getElementById('tblatt');if(b)b.remove()}
function blatt(){
  zu();var b=document.createElement('div');b.id='tblatt';
  var namen=team?liste().map(function(p){return clean(p.n)+(p.lead?' (Leiter)':'')}).join(', '):'';
  b.innerHTML='<div><b>Dein Team</b>'+(namen?'<small>'+namen+'</small>':'')+
    '<input id="tname" maxlength="12" placeholder="Dein Name">'+
    (!team||team.lead?'<button class="gold" id="tlink">Link an Freunde</button>':'')+
    (team?'<small>Team-Code: '+team.code+'</small>':'')+
    (!team||!team.lead?'<div class="row2"><input id="tcode" maxlength="4" placeholder="Code eingeben" inputmode="numeric" pattern="[0-9]*"><button id="tjoin">Beitreten</button></div>':'')+
    (team?'<button id="traus">'+(team.lead?'Team auflösen':'Team verlassen')+'</button>':'')+'<button id="tzu">Fertig</button></div>';
  document.body.appendChild(b);
  function el(i){return b.querySelector('#'+i)}
  el('tname').value=clean(ls('sol_nick'));
  el('tname').oninput=function(){ls('sol_nick',clean(this.value)||null);track();zeigen()};
  el('tzu').onclick=zu;b.onclick=function(e){if(e.target===b)zu()};
  if(el('tlink'))el('tlink').onclick=function(){
    var k=this;if(!team){team={code:String(1000+Math.floor(Math.random()*9000)),lead:true,j:Date.now()};save();
      /* kurze Codes kommen wieder vor: alten Spielstand unter dieser Nummer wegräumen */
      ['t41_','lue_'].forEach(function(p){ls(p+'state_'+team.code,null);ls(p+'host_'+team.code,null)});ls('team_pick',null);verbinden();zeigen()}
    var url=location.origin+location.pathname+'?team='+team.code;
    if(navigator.share)navigator.share({title:'Komm in mein Team',url:url}).catch(function(){});
    else navigator.clipboard.writeText(url).then(function(){k.textContent='Link kopiert'},function(){prompt('Link kopieren:',url)});
  };
  if(el('tjoin'))el('tjoin').onclick=function(){
    var c=code(el('tcode').value);if(!ZAHL.test(c)){el('tcode').value='';el('tcode').placeholder='4 Ziffern';return}
    if(team)raus();zu();team={code:c,lead:false,j:Date.now()};save();verbinden();zeigen();
  };
  if(el('traus'))el('traus').onclick=verlassen;
}
if(start){
  unter=document.querySelector('#app p');leiste=document.createElement('div');leiste.id='team';unter.after(leiste);
  leiste.onclick=function(e){if(e.target.closest('button'))blatt()};
  /* Spielkachel: Ziel auf den Team-Tisch umbiegen, bevor die Startseite hinspringt */
  document.querySelectorAll('#app a').forEach(function(a){
    var g=a.getAttribute('href'),s=SPIELE[g];
    a.addEventListener('click',function(){
      a.setAttribute('href',g);if(!team||!s)return;var c=chef();
      if(team.lead){
        if(!s.pre&&liste().length<2)return;
        if(s.pre)ls(s.pre+'host_'+team.code,'1');
        ls('team_pick',JSON.stringify({game:g,t:Date.now()}));
      }else if(!c||c.id===me||c.at!==g)return;
      a.setAttribute('href',g+'?raum='+team.code);
    },true);
  });
  zeigen();
  /* die Leiste verschiebt alles: Kartenfächer und Stern neu ausrichten */
  window.dispatchEvent(new Event('resize'));
  if(frisch&&!clean(ls('sol_nick')))blatt();
}
verbinden();
})();
