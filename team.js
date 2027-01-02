/* Team: einmal einladen, dann gehen alle mit dem Teamleiter ins Spiel. Läuft auf allen Seiten. */
(function(){
var SB='https://vunklfxqbhqsrdhwxoam.supabase.co',KEY='sb_publishable_jBqJFlmKtstGITYgK_JvTg_2dENA4-y';
var LIB='supabase.js?v=2121';
var SPIELE={'poker.html':{name:'Poker',pre:'pok_'},'speed.html':{name:'Speed',solo:true},'romme.html':{name:'Rommé',pre:'rom_'},'elbland.html':{name:'Elbland',pre:'elb_'},'kiezkampf.html':{name:'Kiezkampf',pre:'kie_'},'skat.html':{name:'Skat',pre:'skt_'},'durak.html':{name:'Durak',pre:'dur_'},'doko.html':{name:'Doppelkopf',pre:'dok_'},'flickenland.html':{name:'Flickenland',pre:'fli_'},'paare.html':{name:'Paare',pre:'paa_'},'wortwerk.html':{name:'Wortwerk',pre:'wrt_'},'bombe.html':{name:'Bombe',pre:'bom_'},'tarneb.html':{name:'Tarneb',pre:'t41_'},'luegner.html':{name:'Lügner',pre:'lue_'},'solitaer.html':{name:'Solitär'},'eins.html':{name:'Uno',pre:'eins_'},'maumau.html':{name:'Mau-Mau',pre:'mau_'},'schwimmen.html':{name:'Schwimmen',pre:'schw_'},'basra.html':{name:'Basra',pre:'bas_'},'gipfel.html':{name:'Gipfel',solo:true},'impostor.html':{name:'Impostor',pre:'imp_'},'fakt.html':{name:'Fake or Fakt',pre:'fof_'},'trix.html':{name:'Trix',pre:'trix_'},'konkan.html':{name:'Konkan',pre:'konk_'},'arsch.html':{name:'Arschloch',pre:'ars_'},'baloot.html':{name:'Baloot',pre:'blt_'},'stadt.html':{name:'Stadt Land Fluss',pre:'slf_'},'wolf.html':{name:'Werwölfe',pre:'wolf_'},'kritzel.html':{name:'Montagsmaler',pre:'kri_'},'eher.html':{name:'Wer würde eher?',pre:'eher_'},'umschreib.html':{name:'Tabu',pre:'drum_'},'funk.html':{name:'Codenames',pre:'funk_'},'welle.html':{name:'Wellenlänge',pre:'wl_'},'schaetz.html':{name:'Schätzduell',pre:'sz_'},'werbin.html':{name:'Wer bin ich?',pre:'wbi_'},'tawla.html':{name:'Tawla',pre:'taw_'},'rauswurf.html':{name:'Mensch ärgere dich nicht',pre:'raus_'},'domino.html':{name:'Domino',pre:'dom_'},'monopoly.html':{name:'Monopoly',pre:'mon_'},'schach.html':{name:'Schach',pre:'sch_'},'dame.html':{name:'Dame',pre:'dam_'},'muehle.html':{name:'Mühle',pre:'mue_'},'leitern.html':{name:'Schlangen und Leitern',pre:'leit_'},'halma.html':{name:'Halma',pre:'halm_'},'kniffel.html':{name:'Kniffel',pre:'kni_'},'vier.html':{name:'Vier gewinnt',pre:'vier_'},'schiffe.html':{name:'Schiffe versenken',pre:'schf_'},'reversi.html':{name:'Reversi',pre:'rev_'}};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function json(k){try{return JSON.parse(ls(k)||'null')}catch(e){return null}}
function rnd(n){var a='abcdefghjkmnpqrstuvwxyz23456789',s='',i;for(i=0;i<n;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function code(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12)}
function clean(s){return String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,12)}
var page=location.pathname.split('/').pop()||'index.html',start=page==='index.html';
var me=ls('tar_id')||rnd(10);ls('tar_id',me);
var team=json('team'),frisch=false,ZAHL=/^\d{4}$/;
if(team&&(!ZAHL.test(team.code)||!!team.nah!==!!window.NAH)){team=null;ls('team',null);ls('team_pick',null);ls('team_seen',null)}
function bildOk(s){return typeof s==='string'&&s.length<=40000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)}
function meinBild(){var k=json('konto');return k&&bildOk(k.bild)?k.bild:null}
function save(){ls('team',team?JSON.stringify(team):null)}
/* Einladungslink ?team=CODE */
var qs=new URLSearchParams(location.search),inv=code(qs.get('team'));
if(ZAHL.test(inv)){if(!team||team.code!==inv){team={code:inv,lead:false,j:Date.now()};save();frisch=true}history.replaceState(null,'',location.pathname)}

var ch=null,client=null,live=false,leute={},born=Date.now(),geht=false;
function ich(){return{id:me,n:clean(ls('sol_nick'))||'Spieler',lead:team.lead,l:seit(),j:team.j,at:page,pick:team.lead?json('team_pick'):null,ts:born,b:meinBild()}}
function seit(){return team.l||team.j}
function track(){if(live&&team)ch.track(ich())}
function liste(){
  var a=Object.keys(leute).filter(function(k){return k!==me}).map(function(k){return leute[k].d});
  if(team)a.push(ich());
  return a.sort(function(x,y){return (y.lead-x.lead)||(x.lead?(y.l||y.j)-(x.l||x.j):0)||(x.j-y.j)}).slice(0,8);
}
function chef(){return liste().filter(function(p){return p.lead})[0]}
function sync(){
  if(!ch)return;var st=ch.presenceState(),da={};
  Object.keys(st).forEach(function(k){var m=st[k].slice().sort(function(a,b){return b.ts-a.ts})[0];if(m){da[k]=1;leute[k]={d:m,weg:0}}});
  /* beim Seitenwechsel ist jemand kurz weg: erst nach ein paar Sekunden austragen */
  Object.keys(leute).forEach(function(k){if(!da[k]&&!leute[k].weg){leute[k].weg=1;setTimeout(function(){if(leute[k]&&leute[k].weg){delete leute[k];zeigen()}},10000)}});
  /* zwei Leiter: wer zuletzt übernommen hat, bleibt es */
  if(team&&team.lead&&Object.keys(da).some(function(k){var d=leute[k].d;return k!==me&&d.lead&&(d.l||d.j)>seit()})){team.lead=false;delete team.l;save();ls('team_pick',null);track()}
  da_seit=da_seit||Date.now();
  zeigen();folgen();
}
/* Ist wirklich kein Leiter da? Erst sagen, wenn die Liste vom Server angekommen ist */
var da_seit=0;
function verwaist(){return !!team&&!team.lead&&live&&!!da_seit&&!chef()}
/* Der alte Leiter ist weg: wer tippt, nimmt die anderen mit */
function uebernehmen(){team.lead=true;team.l=Date.now();save();ls('team_pick',null);zeigen()}
function folgen(){
  if(!team||team.lead||geht)return;var c=chef();if(!c||!c.pick)return;
  var g=c.pick.game,raum=code(c.pick.raum)||team.code;
  /* Spiel, das diese (ältere) Seite noch nicht kennt: trotzdem mitgehen */
  var s=SPIELE[g]||(/^[a-z]{2,20}\.html$/.test(g)&&g!=='index.html'?{name:clean(c.pick.name)||'ein neues Spiel'}:null);if(!s||c.at!==g||String(c.pick.t)===ls('team_seen'))return;
  ls('team_seen',String(c.pick.t));
  /* schon am richtigen Tisch (außer die Runde wurde dort beendet) */
  if(page===g&&code(new URLSearchParams(location.search).get('raum'))===raum&&!window.gone)return;
  /* Gastgeber ist der Leiter, auch wenn ich hier früher selbst einer war */
  if(c.pick.host&&s.pre){ls(s.pre+'host_'+raum,null);ls(s.pre+'state_'+raum,null)}
  geht=true;toast(clean(c.n)+' startet '+s.name);
  setTimeout(function(){Weich.gehe(g+'?raum='+raum)},600);
}
function verbinden(){
  if(!team||ch)return;
  if(!window.supabase){var t=document.createElement('script');t.src=LIB;t.onload=verbinden;t.onerror=function(){t.remove();setTimeout(verbinden,5000)};document.head.appendChild(t);return}
  client=client||window.supabase.createClient(SB,KEY,{auth:{persistSession:false}});
  ch=client.channel('team-'+team.code,{config:{presence:{key:me},broadcast:{self:false}}});
  ch.on('presence',{event:'sync'},sync);
  ch.on('broadcast',{event:'ende'},function(){if(team&&!team.lead){raus();toast('Das Team wurde aufgelöst')}});
  ch.subscribe(function(s){live=s==='SUBSCRIBED';if(live)track();else da_seit=0});
}
function trennen(){
  team=null;save();ls('team_pick',null);ls('team_seen',null);leute={};live=false;da_seit=0;
  if(ch){client.removeChannel(ch);ch=null}
}
function raus(){trennen();zu();zeigen()}
function verlassen(){
  if(team&&team.lead&&live){ch.send({type:'broadcast',event:'ende',payload:{}});setTimeout(raus,250)}else raus();
}
/* War die App im Hintergrund, kann die Verbindung tot sein: dann neu aufbauen */
document.addEventListener('visibilitychange',function(){
  if(document.hidden)return;track();
  setTimeout(function(){if(document.hidden||!team||!ch||geht||ch.state==='joined')return;live=false;da_seit=0;client.removeChannel(ch);ch=null;verbinden()},2500);
});

/* ---------- Freunde direkt einladen ---------- */
function rpc(f,body){return fetch(SB+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function wer(extra){var k=json('konto');if(!k)return null;extra.p_name=k.name;extra.p_token=k.token;return extra}
function gruenden(){
  if(team)return;team={code:String(1000+Math.floor(Math.random()*9000)),lead:true,j:Date.now()};save();
  /* kurze Codes kommen wieder vor: alten Spielstand unter dieser Nummer wegräumen */
  Object.keys(SPIELE).forEach(function(g){var p=SPIELE[g].pre;if(p){ls(p+'state_'+team.code,null);ls(p+'host_'+team.code,null)}});ls('team_pick',null);verbinden();zeigen();
}
/* Vor dem Einladen: Bin ich nur noch in einem Team ohne Leiter, fängt ein neues an.
   In einem Spiel gilt der Tisch, an dem ich gerade sitze: dorthin kommen alle, die annehmen. */
function tisch(){return !start&&window.SPIEL&&SPIELE[page]&&!SPIELE[page].solo&&typeof window.room==='string'?window.room:null}
function bereit(){
  return new Promise(function(ok){
    var bis=Date.now()+2500;
    (function warte(){if(team&&!team.lead&&!da_seit&&Date.now()<bis){setTimeout(warte,100);return}ok()})();
  }).then(function(){
    var r=tisch(),c=team&&!team.lead?chef():null;
    if(team&&!team.lead&&(!c||(r&&(c.at!==page||(code(c.pick&&c.pick.raum)||team.code)!==r))))trennen();
    gruenden();
    if(!r)return;
    if(window.onlineGehen)onlineGehen();
    if(!team.lead)return;
    var p=json('team_pick');if(p&&p.game===page&&(p.raum||team.code)===r)return;
    ls('team_pick',JSON.stringify({game:page,name:SPIELE[page].name,raum:r,host:!!window.isHost,t:Date.now()}));track();
  });
}
function beitreten(c){if(team&&team.code===c)return;if(team)raus();zu();team={code:c,lead:false,j:Date.now()};save();verbinden();zeigen()}
function freundeZeigen(box){
  var w=wer({});
  if(!w){box.innerHTML='<small>Melde dich oben rechts an, dann kannst du Freunde direkt einladen.</small>';return}
  box.innerHTML='<small>Lade Freunde …</small>';
  rpc('spiel_freunde',w).then(function(r){
    var f=(r.liste||[]).filter(function(x){return !x.ich});
    Weich.wachse(box.parentElement,function(){
    box.innerHTML=f.length?'':'<small>Füge Freunde oben rechts in deinem Profil hinzu.</small>';
    f.forEach(function(x,nr){
      var z=document.createElement('div');z.className='fz';var n=document.createElement('span');n.textContent=x.name;
      var p=document.createElement('i');if(bildOk(x.bild)){var im=document.createElement('img');im.src=x.bild;im.alt='';p.appendChild(im)}else p.textContent=x.name[0].toUpperCase();
      var k=document.createElement('button');k.className='gold';k.textContent='Einladen';
      k.onclick=function(){
        k.disabled=true;
        einlade(x.name).then(function(a){
          k.textContent=a.fehler?a.fehler:'Eingeladen';
          setTimeout(function(){k.disabled=false;k.textContent='Einladen'},5000);
        }).catch(function(){k.disabled=false;k.textContent='Keine Verbindung'});
      };
      /* Bild oder Name antippen: das Profil */
      p.onclick=n.onclick=function(){if(window.Konto&&Konto.zeige){zu();Konto.zeige(x.name)}};p.dataset.druck=n.dataset.druck='';
      z.appendChild(p);z.appendChild(n);z.appendChild(k);box.appendChild(z);Weich.blende(z,{d:nr*30});
    });});
  }).catch(function(){box.innerHTML='<small>Keine Verbindung</small>'});
}
function einlade(an){
  if(window.NAH)return Promise.resolve({fehler:'Ohne Internet'});
  return bereit().then(function(){return rpc('spiel_einladen',wer({p_an:an,p_code:team.code}))}).then(function(a){
    /* dem Freund auch eine Benachrichtigung schicken, falls seine App zu ist */
    var w=wer({});if(!a.fehler&&w)fetch(SB+'/functions/v1/spiel-push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({aktion:'senden',name:w.p_name,token:w.p_token,an:an}),keepalive:true}).catch(function(){});
    return a;
  });
}
window.Team={einlade:einlade,oeffnen:function(){blatt()}};
function postWeg(){var w=wer({p_weg:true});if(w)rpc('spiel_post',w).catch(function(){})}
function einladung(e){
  if(document.querySelector('#tein:not(.geht)'))return;
  var b=document.createElement('div');b.id='tein';var s=document.createElement('span');s.textContent=clean(e.von)+' lädt dich ein';
  var ja=document.createElement('button');ja.className='gold';ja.textContent='Annehmen';
  var nein=document.createElement('button');nein.textContent='Nein';
  function fertig(){ls('einl_t',String(e.t));Weich.weg(b);postWeg()}
  ja.onclick=function(){fertig();if(start)beitreten(e.code);else Weich.gehe('./?team='+e.code)};
  nein.onclick=fertig;
  b.appendChild(s);b.appendChild(ja);b.appendChild(nein);document.body.appendChild(b);Weich.auf(b,'oben');if(window.Ton)Ton.spiel('ruf');
  setTimeout(function(){Weich.weg(b)},60000);
}
function post(){
  var w=wer({});if(!w||document.hidden||window.NAH)return;
  rpc('spiel_post',w).then(function(e){
    if(e&&e.code&&ZAHL.test(e.code)&&String(e.t)!==ls('einl_t')&&!(team&&team.code===e.code))einladung(e);
  }).catch(function(){});
}
setInterval(post,6000);setTimeout(post,800);
document.addEventListener('visibilitychange',post);

/* ---------- Anzeige ---------- */
document.head.insertAdjacentHTML('beforeend','<style>'+
'#team{position:relative;z-index:4;display:flex;gap:10px;flex:none;animation:up .75s var(--feder) .34s both}'+
'#team.voll{gap:5px}'+
'#app>p.ohne{position:relative;z-index:4;opacity:1;background:#0005;border-radius:14px;padding:9px 14px;font-size:14px;font-weight:600;cursor:pointer}'+
'#team button{width:38px;height:38px;border-radius:50%;border:0;padding:0;font:700 16px -apple-system,system-ui,sans-serif;background:var(--blatt-hoch,#2a0a12);color:#37b9b4;box-shadow:inset 0 0 0 1.5px currentColor;cursor:pointer}'+
'#team button{overflow:hidden}#team button img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%;border:1.5px solid currentColor;box-sizing:border-box}#tblatt .fz i{width:30px;height:30px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#fff2;font-style:normal;flex:none}#tblatt .fz i img{width:100%;height:100%;object-fit:cover}#tblatt .fz span{flex:1}'+
'#team button.ich{color:var(--akzent,#f3c545)}#team button.frei{background:linear-gradient(#fff8,#fff8) center/13px 1.5px no-repeat,linear-gradient(#fff8,#fff8) center/1.5px 13px no-repeat;box-shadow:none;border:1.5px dashed #fff4}'+
'#tblatt{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;--sch:#0008;padding:12px 12px calc(env(safe-area-inset-bottom) + 12px);color:#fff;font-family:-apple-system,system-ui,sans-serif}'+
'#tblatt>div{width:min(350px,100%);background:var(--blatt,#24070f);border-radius:26px;padding:22px 16px 16px;box-shadow:0 24px 60px #000a,inset 0 1px #fff3;display:flex;flex-direction:column;gap:9px;text-align:center}'+
'#tblatt input,#tblatt button{font:600 16px -apple-system,system-ui,sans-serif;color:#fff;border:0;border-radius:12px;background:#fff1;padding:12px;width:100%;margin:0;text-align:center}'+
'#tblatt input{user-select:text;-webkit-user-select:text;min-width:0}#tblatt .gold{background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00)}#tblatt small{opacity:.65;font-size:12px}#tblatt .row2{display:flex;gap:8px}#tblatt .row2 button{width:auto;flex:none}#tblatt>div{max-height:100%;overflow:auto}'+
'#tfreunde{display:flex;flex-direction:column;gap:6px;max-height:190px;overflow:auto;flex:none}#tblatt .fz{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;text-align:left;padding-left:6px}#tblatt .fz button{width:auto;padding:9px 14px;font-size:14px}'+
'#tein{position:fixed;left:50%;top:calc(var(--kopf) + 34px);transform:translateX(-50%);z-index:31;display:flex;align-items:center;gap:8px;background:color-mix(in srgb,var(--blatt,#24070f) 97%,transparent);color:#fff;font:600 14px -apple-system,system-ui,sans-serif;padding:8px 8px 8px 14px;border-radius:16px;box-shadow:0 8px 24px #000a,inset 0 0 0 1px color-mix(in srgb,var(--akzent,#f3c545) 40%,transparent);white-space:nowrap}#tein button{font:700 14px -apple-system,system-ui,sans-serif;border:0;border-radius:11px;padding:9px 12px;background:#fff1;color:#fff;margin:0;width:auto}#tein button.gold{background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00)}'+
'@media(min-width:700px) and (min-height:900px){#team{gap:14px!important}#team button{width:54px!important;height:54px!important;font-size:22px!important}}'+
/* quer auf dem Handy ist kein Platz für Hand und Tisch */
'@media(orientation:landscape) and (max-height:480px) and (min-width:560px){body::after{content:"Dreh dein Handy hochkant";position:fixed;inset:0;z-index:5000;display:grid;place-items:center;background:var(--tisch-tief,#3e101b);color:#fff;font:700 21px -apple-system,system-ui,sans-serif}}'+
/* Als App bleibt auf dem iPhone unten ein Streifen: er bekommt immer die Farbe der Seite, auch wenn ein Fenster sie abdunkelt */
'html.app,html.app body{background-color:var(--hb,#49141f)!important;transition:background-color .35s}'+
'html.app:has(#mehr.auf,#tblatt:not(.geht),#pblatt:not(.geht)),html.app:has(#mehr.auf,#tblatt:not(.geht),#pblatt:not(.geht)) body{background-color:var(--blatt,#220911)!important}html.app:has(.modal.on),html.app:has(.modal.on) body{background-color:var(--blatt-tief,#1d080c)!important}html.app:has(#pschnitt:not(.geht)),html.app:has(#pschnitt:not(.geht)) body{background-color:var(--blatt-tief,#14040a)!important}'+
'#ttoast{position:fixed;left:50%;top:calc(var(--kopf) + 46px);transform:translateX(-50%);z-index:30;background:color-mix(in srgb,var(--blatt,#24070f) 95%,transparent);color:#fff;font:600 14px -apple-system,system-ui,sans-serif;padding:10px 16px;border-radius:14px;box-shadow:0 8px 24px #0008,inset 0 0 0 1px color-mix(in srgb,var(--akzent,#f3c545) 40%,transparent);white-space:nowrap}'+
'</style>');
/* Seiten auf dem Gerät behalten: öffnet sofort und Solitär geht auch ohne Netz */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
var warenDa=0;
function toast(t){Weich.weg(document.querySelector('#ttoast:not(.geht)'));var e=document.createElement('div');e.id='ttoast';e.textContent=t;document.body.appendChild(e);Weich.auf(e,'oben');setTimeout(function(){Weich.weg(e)},2600)}
var leiste=null,unter=null;
function zeigen(){
  if(!leiste)return;var a=team?liste():[],i,html='';
  /* erst melden, wenn die Liste vom Server da ist, sonst wäre man kurz scheinbar allein */
  if(window.lobbyZahl&&(!team||live&&da_seit))lobbyZahl(team?a.length:0);
  if(warenDa&&a.length>warenDa&&window.Ton)Ton.spiel('gut');warenDa=a.length;
  function innen(b,n){return bildOk(b)?'<img src="'+b+'" alt="">':n}
  var plaetze=Math.max(4,Math.min(8,a.length+1));leiste.classList.toggle('voll',plaetze>6);
  for(i=0;i<plaetze;i++){var p=a[i];
    if(p){var n=clean(p.n)||'Spieler';html+='<button class="'+(p.id===me?'ich':'')+'" aria-label="'+n+'">'+innen(p.b,n[0].toUpperCase())+'</button>'}
    else if(!team&&i===0){var m=clean(ls('sol_nick'));html+='<button class="ich" aria-label="Du">'+innen(meinBild(),m?m[0].toUpperCase():'♠')+'</button>'}
    else html+='<button class="frei" aria-label="Freund einladen"></button>';
  }
  if(leiste.dataset.h!==html){leiste.dataset.h=html;leiste.innerHTML=html}
  var t='Was spielt ihr?';
  if(team&&!team.lead){var c=chef();t=c&&c.id!==me?clean(c.n)+' wählt das Spiel':verwaist()?(a.length>1?'Tipp ein Spiel an, alle kommen mit':'Was spielt ihr?'):'Verbinde …'}
  else if(team&&a.length>1)t='Tipp ein Spiel an, alle kommen mit';
  /* ohne Netz der direkte Weg */
  var ab=!navigator.onLine&&!window.NAH;if(ab)t='Kein Internet? Spielt direkt zusammen ›';unter.onclick=ab?ohneNetz:null;unter.classList.toggle('ohne',ab);
  unter.textContent=t;
}
function zu(){Weich.weg(document.querySelector('#tblatt:not(.geht)'))}
/* Spielen ohne Internet: nah.html ersetzt diese Seite, damit Zurück nicht aus der Runde führt */
function ohneNetz(){location.replace('nah.html')}
function blatt(){
  if(window.NAH){NAH.oeffnen();return}
  var hier=!!tisch();zu();var b=document.createElement('div');b.id='tblatt';
  var namen=team?liste().map(function(p){return clean(p.n)+(p.lead?' (Leiter)':'')}).join(', '):'';
  b.innerHTML='<div><b>'+(hier?'Freunde einladen':'Dein Team')+'</b>'+(hier?'<small>Wer annimmt, landet direkt hier am Tisch.</small>':namen?'<small>'+namen+'</small>':'')+
    (hier?'':'<input id="tname" maxlength="12" placeholder="Dein Name">')+'<div id="tfreunde"></div>'+
    (hier||!team||team.lead?'<button class="'+(hier?'':'gold')+'" id="tlink">Link verschicken</button>':'')+
    (hier?'':'<button id="tnah">Ohne Internet spielen</button>')+
    (team?'<small>Team-Code: '+team.code+'</small>':'')+
    (!hier&&(!team||!team.lead)?'<div class="row2"><input id="tcode" maxlength="4" placeholder="Code eingeben" inputmode="numeric" pattern="[0-9]*"><button id="tjoin">Beitreten</button></div>':'')+
    (team&&!hier?'<button id="traus">'+(team.lead?'Team auflösen':'Team verlassen')+'</button>':'')+'</div>';
  document.body.appendChild(b);Weich.auf(b,'blatt',{zu:zu});
  function el(i){return b.querySelector('#'+i)}
  freundeZeigen(el('tfreunde'));
  if(el('tnah'))el('tnah').onclick=ohneNetz;
  if(el('tname'))el('tname').value=clean(ls('sol_nick'));
  if(el('tname'))el('tname').oninput=function(){ls('sol_nick',clean(this.value)||null);track();zeigen()};
  b.onclick=function(e){if(e.target===b)zu()};
  if(el('tlink'))el('tlink').onclick=function(){
    var k=this;
    /* im Spiel führt der Link direkt an den Tisch. Das Teilen-Fenster muss sofort beim Tippen aufgehen */
    if(hier){if(window.onlineGehen)onlineGehen()}else{if(verwaist())trennen();gruenden()}
    var url=hier?location.origin+location.pathname+'?raum='+tisch():location.origin+location.pathname+'?team='+team.code;
    if(navigator.share)navigator.share({title:'Komm in mein Team',url:url}).catch(function(){});
    else navigator.clipboard.writeText(url).then(function(){k.textContent='Link kopiert'},function(){prompt('Link kopieren:',url)});
  };
  if(el('tjoin'))el('tjoin').onclick=function(){
    var c=code(el('tcode').value);if(!ZAHL.test(c)){el('tcode').value='';el('tcode').placeholder='4 Ziffern';return}
    beitreten(c);
  };
  if(el('traus'))el('traus').onclick=verlassen;
}
if(start){
  unter=document.querySelector('#app p');leiste=document.createElement('div');leiste.id='team';unter.after(leiste);
  leiste.onclick=function(e){if(e.target.closest('button'))blatt()};
  /* Spielkachel: Ziel auf den Team-Tisch umbiegen, bevor die Startseite hinspringt */
  document.querySelectorAll('#app a,#mehr a').forEach(function(a){
    /* die drei Startkacheln können wechseln, ihr Spiel steht in data-spiel */
    var fest=a.getAttribute('href');
    a.addEventListener('click',function(){
      var g=a.dataset.spiel||fest,s=SPIELE[g];
      a.setAttribute('href',g);if(!team||!s||s.solo)return;if(verwaist())uebernehmen();var c=chef();
      if(team.lead){
        if(!s.pre&&liste().length<2)return;
        if(s.pre)ls(s.pre+'host_'+team.code,'1');
        ls('team_pick',JSON.stringify({game:g,name:s.name,host:!!s.pre,t:Date.now()}));
      }else if(!c||c.id===me||c.at!==g)return;
      a.setAttribute('href',g+'?raum='+(!team.lead&&c&&c.pick&&code(c.pick.raum)||team.code));
    },true);
  });
  zeigen();
  /* die Leiste verschiebt alles: Kartenfächer und Stern neu ausrichten */
  window.dispatchEvent(new Event('resize'));
  if(frisch&&!clean(ls('sol_nick')))blatt();
}
window.addEventListener('konto',function(){zeigen();track()});
window.addEventListener('online',zeigen);window.addEventListener('offline',zeigen);
verbinden();
})();
