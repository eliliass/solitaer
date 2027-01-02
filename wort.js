/* Wort des Tages: fünf Buchstaben, sechs Versuche */
var Wort=(function(){
/* 2 = richtiger Platz, 1 = kommt woanders vor, 0 = kommt nicht (mehr) vor */
function werte(tipp,ziel){var r=[0,0,0,0,0],z=ziel.split(''),i;for(i=0;i<5;i++)if(tipp[i]===z[i]){r[i]=2;z[i]=''}for(i=0;i<5;i++)if(!r[i]){var k=z.indexOf(tipp[i]);if(k>=0){r[i]=1;z[k]=''}}return r}
return{werte:werte};
})();
if(typeof module!=='undefined')module.exports=Wort;else(function(){
var R=Raetsel,S,A,Z=[],akt='',busy=false,erl=null,T={};
function gibt(w){if(!erl){erl={};var x='',re=/(\d)([^\d]*)/g,m;while(m=re.exec(WORT_ERLAUBT)){x=x.slice(0,+m[1])+m[2];erl[x]=1}WORT_LOESUNG.forEach(function(w){erl[w]=1})}return!!erl[w]}
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rt-wort .rfeld{container-type:size}.wbrett{--k:min((100cqw - 24px)/5,(100cqh - 30px)/6,70px);display:grid;gap:6px}.wz{display:grid;grid-template-columns:repeat(5,var(--k));gap:6px}'+
'.wz span{width:var(--k);height:var(--k);border-radius:calc(var(--k)*.17);display:grid;place-items:center;font:800 calc(var(--k)*.56)/1 -apple-system,system-ui,sans-serif;background:#ffffff1f;box-shadow:inset 0 2px 5px #0004,inset 0 0 0 1.5px #ffffff52;color:#22304f;text-transform:uppercase}'+
'.wz span.da,.wz span.f0,.wz span.f1,.wz span.f2{background:linear-gradient(#fffaf0,#ead9b8);box-shadow:0 3px 0 #a98f63,0 5px 10px #0005,inset 0 1px #fff}'+
'.wz span.f0{background:#6c5a5c;color:#fffc;box-shadow:0 3px 0 #43363a,0 5px 10px #0004}.wz span.f1{background:linear-gradient(#ffd766,#eeb02c);color:#3d2200;box-shadow:0 3px 0 #a36c0b,0 5px 10px #0005}.wz span.f2{background:linear-gradient(#3fbd7d,#21935a);color:#fff;box-shadow:0 3px 0 #0f5c35,0 5px 10px #0005}'+
'.wt{display:grid;gap:6px}.wt div{display:flex;gap:4px;justify-content:center}.wt button{flex:1 1 0;min-width:0;max-width:52px;height:min(54px,7.4dvh);padding:0;border-radius:9px;font-size:18px;font-weight:700;text-transform:uppercase;background:linear-gradient(#fffaf0,#eadcc0);color:#22304f;box-shadow:0 2.5px 0 #a98f63}.wt button:active{transform:translateY(2px)}'+
'.wt button.breit{flex:1.65 1 0;max-width:86px;font-size:13px;text-transform:none;background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00);box-shadow:0 2.5px 0 #8d6512}.wt button svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.wt button.f0{background:#55464a;color:#fff8;box-shadow:none}.wt button.f1{background:linear-gradient(#ffd766,#eeb02c);color:#3d2200;box-shadow:0 2.5px 0 #a36c0b}.wt button.f2{background:linear-gradient(#3fbd7d,#21935a);color:#fff;box-shadow:0 2.5px 0 #0f5c35}'+
'</style>');
var M=function(w){return w.charAt(0).toUpperCase()+w.slice(1)};
R.los({id:'wort',name:'Wort des Tages',satz:'Finde das Wort mit fünf Buchstaben. Du hast sechs Versuche.',uhr:false,wenigerBesser:true,
  stufen:[['frei','Freies Spiel','beliebig oft']],bestText:function(b){return'Rekord: '+(b===1?'1 Versuch':b+' Versuche')},
  neu:function(o){var l=WORT_LOESUNG,n=l.length,w=o.tag?l[((R.nummer()%n)+n)%n]:l[Math.floor(o.z()*n)];return{w:w,t:[]}},bau:bau});
function bau(s,a){
  S=s;A=a;akt='';busy=false;Z=[];var b=document.createElement('div');b.className='wbrett';
  for(var i=0;i<6;i++){var z=document.createElement('div');z.className='wz';z.innerHTML='<span></span><span></span><span></span><span></span><span></span>';b.appendChild(z);Z.push(z.children)}
  R.feld.innerHTML='';R.feld.appendChild(b);
  R.leiste.innerHTML='<div class="wt">'+['qwertzuiopü','asdfghjklöä','>yxcvbnm<'].map(function(r){return'<div>'+r.split('').map(function(c){return c==='>'?'<button class="breit" data-c="ok">Prüfen</button>':c==='<'?'<button class="breit" data-c="weg" aria-label="Löschen"><svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7ZM12 9.500l5 5M17 9.500l-5 5"/></svg></button>':'<button data-c="'+c+'">'+c+'</button>'}).join('')+'</div>'}).join('')+'</div>';
  T={};R.leiste.querySelectorAll('button').forEach(function(k){T[k.dataset.c]=k});
  R.leiste.onclick=function(e){var k=e.target.closest('button');if(k)druck(k.dataset.c)};
  S.t.forEach(function(w,i){faerbe(i,w,true)});info();
  /* beim letzten Wort weggewischt: das Ergebnis jetzt nachholen */
  var wo=S;if(S.t.length&&(S.t.length===6||S.t[S.t.length-1]===S.w)){busy=true;setTimeout(function(){if(S===wo&&!A.fertig)schluss()},500)}
}
function info(){R.info([['Versuch',Math.min(6,S.t.length+1)+' von 6']])}
function schreib(){var z=Z[S.t.length];if(!z)return;for(var i=0;i<5;i++){z[i].textContent=akt[i]||'';z[i].className=akt[i]?'da':''}}
function faerbe(i,w,sofort){
  var wo=S;
  var f=Wort.werte(w,S.w),z=Z[i];
  function eins(j){z[j].textContent=w[j];z[j].className='f'+f[j];z[j].setAttribute('aria-label',w[j].toUpperCase()+[', kommt nicht vor',', falscher Platz',', richtig'][f[j]])}
  function tasten(){for(var j=0;j<5;j++){var k=T[w[j]],a=+(k.dataset.f||-1);if(f[j]>a){k.dataset.f=f[j];k.className='f'+f[j]}}}
  if(sofort||R.RM){for(var j=0;j<5;j++)eins(j);tasten();return 0}
  for(j=0;j<5;j++)(function(j){R.bewege(z[j],[{transform:'rotateX(0)'},{transform:'rotateX(90deg)'},{transform:'rotateX(0)'}],460,{delay:j*230,easing:'ease-in-out'});setTimeout(function(){eins(j);Ton.spiel(f[j]===2?'gut':f[j]?'stempel':'tick')},j*230+230)})(j);
  setTimeout(function(){if(S===wo)tasten()},1450);return 1500;
}
function druck(c){
  if(busy||!S||A.fertig||A.vor)return;
  if(c==='weg'){akt=akt.slice(0,-1);schreib();return}
  if(c==='ok'){pruefe();return}
  if(akt.length>4)return;akt+=c;schreib();Ton.spiel('tick');R.bewege(Z[S.t.length][akt.length-1],[{transform:'scale(.8)'},{transform:'scale(1.08)'},{transform:'none'}],170);
}
function wackel(t){R.sage(t,true);R.brumm(40);Ton.spiel('schade');R.bewege(Z[S.t.length][0].parentNode,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'none'}],330)}
function pruefe(){
  if(akt.length<5){wackel('Da fehlen noch Buchstaben');return}
  if(!gibt(akt)){wackel('Dieses Wort kenne ich nicht');return}
  if(S.t.indexOf(akt)>=0){wackel('Das hattest du schon');return}
  var w=akt,i=S.t.length;S.t.push(w);akt='';busy=true;R.sichern();var ms=faerbe(i,w);
  var wo=S;setTimeout(function(){if(S===wo)schluss()},ms);
}
function schluss(){
  busy=false;var i=S.t.length-1,w=S.t[i];
    if(w===S.w){for(var j=0;j<5;j++)R.bewege(Z[i][j],[{transform:'none'},{transform:'translateY(-18px)'},{transform:'none'}],420,{delay:j*80});R.jubel();R.ende({sieg:true,wert:i+1,titel:['Unfassbar!','Genial!','Stark!','Gut gemacht!','Geschafft!','Puh, knapp!'][i],text:'Gesucht war „'+M(S.w)+'“.',werte:[['Versuche',(i+1)+' von 6']],punkte:[250,200,160,130,100,80][i],warte:1200})}
    else if(S.t.length===6)R.ende({sieg:false,titel:'Leider nicht',text:'Gesucht war „'+M(S.w)+'“.',warte:700});else info();
}
document.addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.altKey||document.getElementById('rblatt')||document.getElementById('lernen'))return;var c=e.key.toLowerCase();if(c==='enter'){e.preventDefault();druck('ok')}else if(c==='backspace')druck('weg');else if(/^[a-zäöü]$/.test(c))druck(c)});
})();
