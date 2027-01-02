/* Gemeinsamer Rahmen der Rätsel: Kopfzeile, Startblatt, Rätsel des Tages mit Serie, Uhr, Speichern, Ende.
   Ein Rätsel ruft Raetsel.los({id,name,satz,stufen,uhr,neu,bau,ende}) auf und zeichnet nur sein eigenes Feld. */
var Raetsel=(function(){
var R={},O=null,A=null,feld,leiste,info,uhrT=0;
var RM=window.Weich&&Weich.RM;R.RM=RM;
function lies(k,v){try{var x=JSON.parse(localStorage.getItem('rt_'+O.id+'_'+k));return x===null||x===undefined?v:x}catch(e){return v}}
function schreib(k,v){try{if(v===null)localStorage.removeItem('rt_'+O.id+'_'+k);else localStorage.setItem('rt_'+O.id+'_'+k,JSON.stringify(v))}catch(e){}}
R.lies=lies;R.schreib=schreib;
/* Zufall aus einer Zahl: am selben Tag bekommen alle dasselbe Rätsel */
function saat(text){var h=2166136261,i;for(i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}
  return function(){h=(h+0x6D2B79F5)|0;var t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
R.saat=saat;
R.misch=function(l,z){for(var i=l.length-1;i>0;i--){var j=Math.floor((z||Math.random)()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l};
function tag(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
R.tag=tag;
/* laufender Tag seit dem 1.1.2027, damit Listen der Reihe nach drankommen */
R.nummer=function(){var d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2027,0,1))/864e5)};
function serie(){var s=lies('serie',{n:0,t:''}),g=new Date();g.setDate(g.getDate()-1);return s.t===tag()||s.t===tag(g)?s.n:0}
function zeit(s){var m=Math.floor(s/60);return m+':'+('0'+Math.floor(s%60)).slice(-2)}
R.zeit=zeit;
function $(q){return document.querySelector(q)}
var FLAMME='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2c1 4-4 6-4 10 0 1 .5 2 1.300 2.500C10 12.500 12 11 12.500 9c2 1.500 4 4 4 7 1-.8 1.700-2.200 1.700-3.800C20.500 15 20 22 12 22S3.500 15.500 6 11.500C8 8.500 12.500 7 13 2Z"/></svg>';
var STERN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l3 6.700 7.200.7-5.400 4.900 1.600 7.200L12 17.700 5.600 21.500l1.600-7.200L1.800 9.400 9 8.700Z"/></svg>';
R.los=function(o){
  O=o;var app=document.getElementById('app');if(window.RaetselWelt)RaetselWelt.setze(o.id);app.className='rt rt-'+o.id;
  app.innerHTML='<div class="top"><a class="pill" href="index.html" aria-label="Alle Spiele">‹ Spiele</a><h1>'+o.name+'</h1><button class="pill rneu">Neu</button><button class="pill rfrage" aria-label="So geht’s">?</button></div><div class="rinfo"></div><div class="rfeld"></div><div class="rleiste"></div>';
  feld=R.feld=$('.rfeld');leiste=R.leiste=$('.rleiste');info=$('.rinfo');
  $('.rneu').onclick=function(){blatt(true)};$('.rfrage').onclick=R.hilfe;
  var a=lies('spiel',null);
  if(a&&a.S&&!a.fertig&&(!a.tag||a.tag===tag())){A=a;bau()}else{blatt(false);vorschau()}
  window.addEventListener('pagehide',sichern);document.addEventListener('visibilitychange',function(){if(document.hidden)sichern();else ab()});
  var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(A&&A.vor)platz();if(A&&O.mass)O.mass()},60)});
  setInterval(function(){if(A&&!A.fertig&&!document.hidden&&!$('#rblatt')&&!document.querySelector('#lernen')&&O.uhr!==false&&A.an){A.zeit++;zeigInfo()}},1000);
  function ab(){uhrT=performance.now()}
  if(window.Lernen)Lernen.erst();
};
/* Über dem Startblatt liegt schon ein Rätsel: das Feld bekommt genau den Platz, den das Blatt frei lässt */
function platz(){
  var app=document.getElementById('app'),b=$('#rblatt.still .rbl'),h=b?b.offsetHeight:0;
  var quer=b&&innerWidth>innerHeight&&innerHeight<520;
  app.classList.toggle('vorab',!!b);app.style.paddingBottom=b&&!quer?h+26+'px':'';app.style.paddingRight=quer?b.offsetWidth+30+'px':'';
  feld.style.visibility=b&&!quer&&innerHeight-h<190?'hidden':'';
}
function vorschau(){platz();A={S:O.neu({stufe:O.stufen?O.stufen[0][0]:'',z:Math.random,tag:false}),zeit:0,vor:true};O.bau(A.S,{});feld.classList.add('vor')}
R.hilfe=function(){if(window.Lernen)Lernen.zeige()};
function sichern(){if(A&&!A.vor&&!A.fertig)schreib('spiel',A)}
R.sichern=sichern;
R.an=function(){if(A&&!A.an){A.an=true}};
Object.defineProperty(R,'A',{get:function(){return A}});
function neu(stufe,taeglich){
  var t=taeglich?tag():'',z=t?saat(O.id+t):Math.random;
  A={S:O.neu({stufe:stufe,z:z,tag:!!t}),stufe:stufe,tag:t,zeit:0,fertig:false,an:false,id:Math.random().toString(36).slice(2,10)};
  sichern();bau();
}
R.neu=neu;
function bau(){var app=document.getElementById('app');app.classList.remove('vorab');app.style.paddingBottom=app.style.paddingRight='';feld.style.visibility='';feld.classList.remove('vor');feld.innerHTML='';leiste.innerHTML='';zeigInfo();O.bau(A.S,A);if(window.Weich&&Weich.blende)Weich.blende(feld,{y:14})}
var werte=[];
R.info=function(l){werte=l;zeigInfo()};
function zeigInfo(){
  if(!A||A.vor){info.innerHTML='';return}
  var st=A.tag?'Rätsel des Tages':O.titel&&O.titel(A)||(O.stufen||[]).filter(function(s){return s[0]===A.stufe}).map(function(s){return s[1]})[0]||'';
  var h='<span>'+st+'</span>'+werte.map(function(w){return'<span>'+w[0]+' <b>'+w[1]+'</b></span>'}).join('')+(O.uhr===false?'':'<span class="ruhr"><b>'+zeit(A.zeit)+'</b></span>');
  if(info.dataset.h!==h){info.dataset.h=h;info.innerHTML=h}
}
/* ---------- Startblatt ---------- */
function blatt(zuGeht){
  if($('#rblatt:not(.geht)'))return;sichern();
  var fertig=lies('tag',{}),heute=fertig.t===tag(),n=serie(),b=document.createElement('div');b.id='rblatt';if(!zuGeht)b.className='still';
  b.innerHTML='<div class="rbl" role="dialog" aria-label="'+O.name+'"><h2>'+O.name+'</h2><p>'+O.satz+'</p>'+
    (O.ohneTag?'':'<button class="rtag'+(heute?' ok':'')+'"><i>'+(heute?'✓':new Date().getDate())+'</i><span><b>Rätsel des Tages</b><small>'+(heute?(fertig.g?'Geschafft'+(fertig.z?' in '+zeit(fertig.z):''):'Heute nicht geschafft')+', morgen kommt ein neues':'Heute für alle dasselbe')+'</small></span>'+(n?'<em aria-label="Serie: '+n+' Tage">'+FLAMME+n+'</em>':'')+'</button>')+
    (O.stufen?'<div class="rst">'+O.stufen.map(function(s){var be=lies('best_'+s[0],0);return'<button data-s="'+s[0]+'"><b>'+s[1]+'</b><small>'+(be?(O.uhr===false?O.bestText?O.bestText(be):be:'Bestzeit '+zeit(be)):s[2]||'')+'</small></button>'}).join('')+'</div>':'')+
    (O.extra?O.extra():'')+'<button class="rhilf">So geht’s</button></div>';
  document.body.appendChild(b);
  function zu(){if(window.Weich)Weich.weg(b);else b.remove()}
  b.onclick=function(e){
    var k=e.target.closest('button');if(e.target===b&&zuGeht){zu();return}if(!k)return;
    if(k.classList.contains('rhilf')){R.hilfe();return}
    if(k.classList.contains('rtag')){if(heute)return;zu();neu(O.tagStufe||(O.stufen&&O.stufen[Math.min(1,O.stufen.length-1)][0])||'',true);return}
    if(k.dataset.s!==undefined){zu();neu(k.dataset.s,false);return}
    if(k.dataset.x!==undefined){zu();O.extraTipp(k.dataset.x)}
  };
  if(window.Weich)Weich.auf(b,'blatt',{zu:zuGeht?zu:function(){Weich.gehe('index.html')},haupt:!zuGeht});
}
R.blatt=blatt;
/* ---------- Ende ---------- */
/* o: {sieg, titel, text, wert (für die Bestmarke ohne Uhr), punkte, warte, weiter:[Text, Funktion], immer: Bestmarke auch ohne Sieg} */
R.ende=function(o){
  if(!A||A.fertig)return;A.fertig=true;schreib('spiel',null);
  var best=false,s=0,a=A;
  if((o.sieg||o.immer)&&O.stufen&&!A.tag){var k='best_'+A.stufe,be=lies(k,0),w=O.uhr===false?o.wert||0:Math.max(1,A.zeit);if(w&&(!be||(O.uhr===false&&!O.wenigerBesser?w>be:w<be))){schreib(k,w);best=!!be}}
  if(A.tag){if(o.sieg){s=serie()+1;schreib('serie',{n:s,t:A.tag})}schreib('tag',{t:A.tag,g:!!o.sieg,z:O.uhr===false?0:A.zeit})}
  if(window.Konto)Konto.buchen(o.sieg?(o.punkte||100)+(A.tag?50:0):20,1,o.sieg?1:0);
  if(o.sieg)Ton.spiel('sieg');else Ton.spiel('schade');
  setTimeout(function zeig(){
    if(A!==a)return;/* schon „Neu“ getippt: das Ergebnis wartet, bis das Blatt wieder zu ist */if($('#rblatt:not(.geht)')){setTimeout(zeig,400);return}
    var b=document.createElement('div');b.id='rblatt';b.className='rende';
    b.innerHTML='<div class="rbl" role="dialog" aria-label="Ergebnis"><div class="rmed'+(o.sieg?'':' aus')+'">'+(o.bild||STERN)+'</div><h2>'+o.titel+'</h2><p>'+(o.text||'')+'</p><div class="rwerte">'+
      (O.uhr===false?'':'<span><small>Zeit</small><b>'+zeit(A.zeit)+'</b></span>')+(o.werte||[]).map(function(x){return'<span><small>'+x[0]+'</small><b>'+x[1]+'</b></span>'}).join('')+(s?'<span class="heiss"><small>Serie</small><b>'+FLAMME+s+'</b></span>':'')+'</div>'+(best?'<p class="rbest">Neue Bestmarke!</p>':'')+
      '<button class="go">'+(o.weiter?o.weiter[0]:'Nochmal')+'</button><button class="rzu">Ansehen</button><a class="rheim" href="index.html">Alle Spiele</a></div>';
    document.body.appendChild(b);
    function zu(){if(window.Weich)Weich.weg(b);else b.remove()}
    b.querySelector('.go').onclick=function(){zu();if(o.weiter)o.weiter[1]();else setTimeout(function(){blatt(true)},260)};b.querySelector('.rzu').onclick=zu;
    if(window.Weich)Weich.auf(b,'blatt',{zu:zu});
  },RM?200:o.warte===undefined?900:o.warte);
};
/* kleine Meldung über der Leiste */
var mT=0;
R.sage=function(t,schlecht){var m=$('.rsage');if(!m){m=document.createElement('div');m.className='rsage';m.setAttribute('role','status');document.getElementById('app').appendChild(m)}m.textContent=t;m.classList.toggle('rot',!!schlecht);m.classList.add('an');clearTimeout(mT);mT=setTimeout(function(){m.classList.remove('an')},1900)};
R.bewege=function(e,f,ms,o){if(RM||!e||!e.animate)return null;return e.animate(f,Object.assign({duration:ms,easing:'cubic-bezier(.27,.5,.1,1)'},o||{}))};
R.brumm=function(m){try{if(navigator.vibrate)navigator.vibrate(m)}catch(e){}};
/* fliegende Papierschnipsel in den Hausfarben */
R.jubel=function(){
  if(RM)return;var c=document.createElement('div');c.className='rjubel';for(var i=0;i<46;i++){var s=document.createElement('i');s.style.cssText='left:'+Math.random()*100+'%;background:'+['#f3c545','#fff4dd','#e8526a','#37b9b4','#9b7bff'][i%5]+';animation-delay:'+(Math.random()*.5).toFixed(2)+'s;--d:'+((Math.random()-.5)*160).toFixed(0)+'px;--r:'+(Math.random()*900-450).toFixed(0)+'deg';c.appendChild(s)}
  document.body.appendChild(c);setTimeout(function(){c.remove()},2900);
};
return R;
})();
