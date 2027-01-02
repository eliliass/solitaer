/* Minenfeld: jedes Feld geht ohne Raten auf, das prüft der Löser vorher */
var Minenfeld=(function(){
var G={leicht:[8,11,12],mittel:[9,13,20],schwer:[11,16,32]};
function nachbarn(B,H){var l=[];for(var i=0;i<B*H;i++){var x=i%B,y=i/B|0,n=[];for(var a=-1;a<2;a++)for(var b=-1;b<2;b++)if((a||b)&&x+a>=0&&x+a<B&&y+b>=0&&y+b<H)n.push((y+b)*B+x+a);l.push(n)}return l}
/* deckt auf, was sicher ist, bis nichts mehr geht. true = ganzes Feld ohne Raten */
function loesbar(m,z,N,start,minen){
  var n=m.length,offen=new Array(n).fill(false),mine=new Array(n).fill(false),frei=0,rest=minen;
  function auf(i){var st=[i];while(st.length){var j=st.pop();if(offen[j])continue;offen[j]=true;frei++;if(!z[j])N[j].forEach(function(k){if(!offen[k])st.push(k)})}}
  function setz(i){if(!mine[i]){mine[i]=true;rest--}}
  auf(start);
  for(;;){
    if(frei===n-minen)return true;var tat=false,R=[],i,j,k;
    for(i=0;i<n;i++)if(offen[i]&&z[i]){var zu=[],c=z[i];N[i].forEach(function(k){if(mine[k])c--;else if(!offen[k])zu.push(k)});if(!zu.length)continue;
      if(c===0){zu.forEach(auf);tat=true}else if(c===zu.length){zu.forEach(setz);tat=true}else R.push([zu,c])}
    if(tat)continue;
    /* zwei Zahlen vergleichen: liegt die eine Gruppe ganz in der anderen, ist der Unterschied klar */
    for(i=0;i<R.length&&!tat;i++)for(j=0;j<R.length&&!tat;j++){if(i===j)continue;var a=R[i],b=R[j];if(Math.abs(a[0][0]-b[0][0])>90)continue;
      var nurB=b[0].filter(function(k){return a[0].indexOf(k)<0}),gem=b[0].length-nurB.length,nurA=a[0].length-gem;if(!gem||!nurB.length)continue;
      if(!nurA){if(b[1]===a[1]){nurB.forEach(auf);tat=true}else if(b[1]-a[1]===nurB.length){nurB.forEach(setz);tat=true}}
      else if(b[1]-a[1]===nurB.length){nurB.forEach(setz);a[0].forEach(function(k){if(b[0].indexOf(k)<0)auf(k)});tat=true}}
    if(tat)continue;
    var uebrig=[];for(i=0;i<n;i++)if(!offen[i]&&!mine[i])uebrig.push(i);
    if(rest===0){uebrig.forEach(auf);continue}
    return false;
  }
}
function erzeuge(stufe,zuf){
  var g=G[stufe]||G.mittel,B=g[0],H=g[1],n=B*H,N=nachbarn(B,H);
  for(var v=0;;v++){
    var M=Math.max(8,g[2]-Math.floor(v/400)),start=(2+Math.floor(zuf()*(H-4)))*B+2+Math.floor(zuf()*(B-4)),l=[],i,m=new Array(n).fill(false);
    for(i=0;i<n;i++)if(i!==start&&N[start].indexOf(i)<0)l.push(i);
    for(i=0;i<M;i++){var j=i+Math.floor(zuf()*(l.length-i)),t=l[i];l[i]=l[j];l[j]=t;m[l[i]]=true}
    var z=m.map(function(x,i){return x?-1:N[i].reduce(function(a,k){return a+(m[k]?1:0)},0)});
    if(loesbar(m,z,N,start,M))return{B:B,H:H,M:M,z:z,start:start};
  }
}
return{erzeuge:erzeuge,nachbarn:nachbarn,loesbar:loesbar};
})();
if(typeof module!=='undefined')module.exports=Minenfeld;else(function(){
var R=Raetsel,S,A,N,K=[],flagge=false;
var MINE='<svg viewBox="0 0 40 40"><g stroke="#17181d" stroke-width="3.400" stroke-linecap="round"><path d="M20 5V35M5 20H35M9.500 9.500l21 21M30.500 9.500l-21 21"/></g><circle cx="20" cy="20" r="10.500" fill="#17181d"/><circle cx="16.500" cy="16" r="3" fill="#fff" opacity=".8"/></svg>',
 FAHNE='<svg viewBox="0 0 40 40"><path d="M12 35H26" stroke="#4a2b16" stroke-width="4" stroke-linecap="round"/><path d="M17 34V6" stroke="#4a2b16" stroke-width="3.400" stroke-linecap="round"/><path d="M18 6C23 4 27 10 33 8V20C27 22 23 16 18 18Z" fill="#d11a2a"/><path d="M18 6C23 4 27 10 33 8V12C27 14 23 8 18 10Z" fill="#fff" opacity=".25"/></svg>';
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rt-minenfeld .rfeld{container-type:size}.mbrett{--k:min((100cqw - 18px)/var(--w),(100cqh - 18px)/var(--h),52px);display:grid;grid-template-columns:repeat(var(--w),var(--k));grid-auto-rows:var(--k);padding:8px;border-radius:18px;background:linear-gradient(150deg,#9a6338,#5b3017 55%,#7c4a26);box-shadow:0 16px 40px #0008,inset 0 1px #ffd9a866,inset 0 -2px 3px #0006;touch-action:none}'+
'.mbrett button{position:relative;padding:0;margin:0;border-radius:0;display:grid;place-items:center;font:800 calc(var(--k)*.58)/1 -apple-system,system-ui,sans-serif;background:#f6ead0;box-shadow:inset 0 0 0 .5px #cbb389;touch-action:none}.mbrett button.g{background:#efdfbd}'+
'.mbrett button.zu{background:#3a2012;box-shadow:none}.mbrett button.zu::before{content:"";position:absolute;inset:1px;border-radius:calc(var(--k)*.16);background:linear-gradient(160deg,#6cbd86,#479666);box-shadow:inset 0 1.5px #ffffff66,inset 0 -2.5px #0000002e}.mbrett button.zu.g::before{background:linear-gradient(160deg,#5fb07b,#3e8a5b)}.mbrett button.zu:active::before{transform:scale(.92)}'+
'.mbrett button svg{position:relative;width:80%;height:80%}.mbrett button.bumm{background:#e0483f}.mbrett button.irr::after{content:"";position:absolute;inset:16%;background:linear-gradient(45deg,transparent 44%,#17181d 44% 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#17181d 44% 56%,transparent 56%)}'+
'</style>');
var FARBE=['','#1f5fbf','#1f7a3d','#c4122a','#4b2a8f','#8a3a0c','#0b7480','#17181d','#6b6b6b'];
R.los({id:'minenfeld',name:'Minenfeld',satz:'Deck alles auf, nur nicht die Minen. Raten musst du nie.',tagStufe:'mittel',
  stufen:[['leicht','Leicht','12 Minen'],['mittel','Mittel','20 Minen'],['schwer','Schwer','32 Minen']],
  neu:function(o){var r=Minenfeld.erzeuge(o.stufe,o.z);r.o=new Array(r.z.length).fill(0);r.f=r.o.slice();N=Minenfeld.nachbarn(r.B,r.H);flut(r,r.start);return r},bau:bau});
/* gibt die neu offenen Felder in Wellen zurück */
function flut(S,i){var l=[],w=[i];while(w.length){var n=[];w.forEach(function(j){if(S.o[j]||S.f[j])return;S.o[j]=1;l.push(j);if(!S.z[j])N[j].forEach(function(k){if(!S.o[k])n.push(k)})});w=n}return l}
function bau(s,a){
  S=s;A=a;N=Minenfeld.nachbarn(S.B,S.H);flagge=false;K=[];
  var b=document.createElement('div');b.className='mbrett';b.style.setProperty('--w',S.B);b.style.setProperty('--h',S.H);
  for(var i=0;i<S.z.length;i++){var k=document.createElement('button');k.dataset.i=i;if((i%S.B+(i/S.B|0))%2)k.classList.add('g');b.appendChild(k);K.push(k)}
  R.feld.innerHTML='';R.feld.appendChild(b);
  R.leiste.innerHTML='<div class="kn"><button data-k="a"><svg viewBox="0 0 24 24"><path d="M9 11V5.500a1.800 1.800 0 013.600 0V11l5 1.200a2 2 0 011.500 2.300L18 20H10l-4.500-6a1.600 1.600 0 012.300-2.200L9 13"/></svg>Aufdecken</button><button data-k="f"><svg viewBox="0 0 24 24"><path d="M6 21V4M6 4c5-2 7 3 12 1v8c-5 2-7-3-12-1"/></svg>Fähnchen</button></div>';
  R.leiste.onclick=function(e){var k=e.target.closest('button');if(!k)return;flagge=k.dataset.k==='f';knoepfe()};
  var h=null;
  b.onpointerdown=function(e){var k=e.target.closest('button');if(!k||A.vor||A.fertig)return;h={i:+k.dataset.i,x:e.clientX,y:e.clientY,t:setTimeout(function(){if(h&&!S.o[h.i]){fahne(h.i);R.brumm(25);h=null}},330)}};
  b.onpointermove=function(e){if(h&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>14){clearTimeout(h.t);h=null}};
  b.onpointerup=function(){if(!h)return;clearTimeout(h.t);var i=h.i;h=null;if(S.o[i])ring(i);else if(flagge||S.f[i])fahne(i);else auf(i)};
  b.onpointercancel=function(){if(h)clearTimeout(h.t);h=null};b.oncontextmenu=function(e){e.preventDefault();var k=e.target.closest('button');if(h)clearTimeout(h.t);h=null;if(k&&e.pointerType==='mouse'&&!A.vor&&!A.fertig&&!S.o[+k.dataset.i])fahne(+k.dataset.i)};
  for(i=0;i<K.length;i++)feld(i);knoepfe();
}
function knoepfe(){R.leiste.querySelector('[data-k=a]').classList.toggle('an',!flagge);R.leiste.querySelector('[data-k=f]').classList.toggle('an',flagge);R.info([['Minen übrig',S.M-S.f.reduce(function(a,b){return a+b},0)]])}
function feld(i){var k=K[i],o=S.o[i];k.classList.toggle('zu',!o);k.style.color=o?FARBE[S.z[i]]||'':'';k.innerHTML=o?(S.z[i]>0?S.z[i]:''):S.f[i]?FAHNE:'';k.setAttribute('aria-label',o?S.z[i]>0?S.z[i]+' Minen daneben':'frei':S.f[i]?'Fähnchen':'verdeckt')}
function fahne(i){R.an();S.f[i]^=1;feld(i);Ton.spiel(S.f[i]?'stempel':'tick');if(S.f[i])R.bewege(K[i].firstChild,[{transform:'translateY(-14px) scale(1.3)',opacity:0},{transform:'none',opacity:1}],230);knoepfe();R.sichern()}
function auf(i){
  R.an();if(S.z[i]<0){bumm(i);return}
  var l=flut(S,i);l.forEach(function(j,n){feld(j);R.bewege(K[j],[{transform:'scale(.7)',opacity:.2},{transform:'none',opacity:1}],220,{delay:Math.min(400,n*7),fill:'backwards'})});
  Ton.spiel(l.length>5?'frei':'gib');knoepfe();R.sichern();
  if(S.o.reduce(function(a,b){return a+b},0)===S.z.length-S.M)geschafft();
}
/* offene Zahl, deren Fähnchen stimmen: der Rest drumherum geht auf */
function ring(i){if(!(S.z[i]>0))return;var f=N[i].filter(function(k){return S.f[k]}).length,zu=N[i].filter(function(k){return!S.o[k]&&!S.f[k]});
  if(f!==S.z[i]){zu.forEach(function(k){R.bewege(K[k],[{transform:'none'},{transform:'scale(.88)'},{transform:'none'}],200)});return}
  for(var j=0;j<zu.length&&!A.fertig;j++)if(!S.o[zu[j]])auf(zu[j])}
function bumm(i){
  Ton.spiel('knall');R.brumm([60,40,90]);
  R.bewege(K[i].parentNode,[{transform:'none'},{transform:'translate(-7px,4px)'},{transform:'translate(6px,-5px)'},{transform:'translate(-3px,2px)'},{transform:'none'}],380);
  S.z.forEach(function(z,j){if(z<0&&!S.f[j]){var d=j===i?0:120+Math.hypot(j%S.B-i%S.B,(j/S.B|0)-(i/S.B|0))*60;var kk=K[j];setTimeout(function(){if(kk!==K[j])return;K[j].classList.remove('zu');K[j].innerHTML=MINE;R.bewege(K[j].firstChild,[{transform:'scale(0)'},{transform:'scale(1.2)'},{transform:'none'}],260)},R.RM?0:d)}else if(z>=0&&S.f[j])K[j].classList.add('irr')});
  K[i].classList.add('bumm');var offen=S.o.reduce(function(a,b){return a+b},0);
  R.ende({sieg:false,titel:'Bumm!',text:'Das war eine Mine.',werte:[['Aufgedeckt',Math.round(offen/(S.z.length-S.M)*100)+' %']],warte:1500});
}
function geschafft(){S.z.forEach(function(z,j){if(z<0&&!S.f[j]){S.f[j]=1;feld(j)}});knoepfe();R.jubel();R.ende({sieg:true,titel:'Geräumt!',text:'Alle '+S.M+' Minen gefunden.',punkte:{leicht:70,mittel:130,schwer:220}[A.stufe],warte:1200})}
})();
