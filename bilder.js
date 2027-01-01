/* Bilderrätsel: Zahlen am Rand sagen, wie viele Felder am Stück gefüllt sind */
var Bilder=(function(){
function reihe(z){var l=[],n=0;z.forEach(function(v){if(v===1)n++;else if(n){l.push(n);n=0}});if(n)l.push(n);return l.length?l:[0]}
/* alle Lagen einer Zeile, die zum Bekannten passen (0 offen, 1 voll, 2 leer): was in allen gleich ist, steht fest */
function folgere(h,z){
  var n=z.length,vor=new Array(n).fill(0),l=new Array(n).fill(0),voll=new Array(n).fill(0),geht=0;h=h[0]?h:[];
  (function setz(k,p){
    if(k===h.length){for(var i=p;i<n;i++)if(z[i]===1)return;geht++;for(i=0;i<n;i++)voll[i]+=l[i];return}
    var rest=h.slice(k).reduce(function(a,b){return a+b+1},-1);
    for(var s=p;s+rest<=n;s++){
      if(s>p&&z[s-1]===1)break;var ok=true;for(i=s;i<s+h[k];i++)if(z[i]===2){ok=false;break}if(!ok||z[s+h[k]]===1)continue;
      for(i=s;i<s+h[k];i++)l[i]=1;setz(k+1,s+h[k]+1);for(i=s;i<s+h[k];i++)l[i]=0}
  })(0,0);
  return geht?voll.map(function(v,i){return z[i]||(v===geht?1:v===0?2:0)}):null;
}
function zeilen(b,n){var l=[];for(var i=0;i<n;i++)l.push(b.slice(i*n,i*n+n));return l}
function spalten(b,n){var l=[];for(var i=0;i<n;i++){l.push([]);for(var j=0;j<n;j++)l[i].push(b[j*n+i])}return l}
/* geht das Bild Zeile für Zeile ohne Raten auf? stand = was schon bekannt ist, gibt den Endstand zurück */
function loese(H,V,n,stand){
  var b=stand?stand.slice():new Array(n*n).fill(0),tat=true;
  while(tat){tat=false;for(var i=0;i<n;i++){var z=folgere(H[i],b.slice(i*n,i*n+n));if(!z)return null;for(var j=0;j<n;j++)if(z[j]!==b[i*n+j]){b[i*n+j]=z[j];tat=true}
    var s=[];for(j=0;j<n;j++)s.push(b[j*n+i]);z=folgere(V[i],s);if(!z)return null;for(j=0;j<n;j++)if(z[j]!==s[j]){b[j*n+i]=z[j];tat=true}}}
  return b;
}
function ausText(t){return t.replace(/\|/g,'').split('').map(function(c){return c==='#'?1:0})}
function loesbar(l,n){var b=loese(zeilen(l,n).map(reihe),spalten(l,n).map(reihe),n);return!!b&&b.indexOf(0)<0}
/* Zufallsmuster, gespiegelt, damit es nach etwas aussieht */
function muster(n,z){
  for(;;){var l=new Array(n*n).fill(0),h=Math.ceil(n/2),i,j;for(i=0;i<n;i++)for(j=0;j<h;j++){var nah=(i?l[(i-1)*n+j]:0)+(j?l[i*n+j-1]:0);l[i*n+j]=l[i*n+n-1-j]=z()<.42+nah*.16?1:0}
    var voll=l.reduce(function(a,b){return a+b},0)/l.length;if(voll>.45&&voll<.72&&loesbar(l,n))return l}
}
return{reihe:reihe,folgere:folgere,zeilen:zeilen,spalten:spalten,loese:loese,ausText:ausText,loesbar:loesbar,muster:muster};
})();
if(typeof module!=='undefined')module.exports=Bilder;else(function(){
var R=Raetsel,S,A,N,K=[],kreuz=false,H,V;
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rt-bilder .rfeld{container-type:size}.bbrett{--k:min((100cqw - 20px)/(var(--n) + var(--r)),(100cqh - 20px)/(var(--n) + var(--r)),58px);display:grid;grid-template-columns:calc(var(--k)*var(--r)) repeat(var(--n),var(--k));grid-template-rows:calc(var(--k)*var(--r)) repeat(var(--n),var(--k));padding:8px;border-radius:18px;background:linear-gradient(150deg,#9a6338,#5b3017 55%,#7c4a26);box-shadow:0 16px 40px #0008,inset 0 1px #ffd9a866,inset 0 -2px 3px #0006;touch-action:none}'+
'.bbrett .h{display:flex;align-items:center;justify-content:flex-end;gap:calc(var(--k)*.16);padding-right:calc(var(--k)*.16);font:750 min(calc(var(--k)*.46),21px)/1 -apple-system,system-ui,sans-serif;color:#ffeccb;font-variant-numeric:tabular-nums;border-radius:6px 0 0 6px}.bbrett .v{flex-direction:column;padding:0 0 calc(var(--k)*.12);gap:calc(var(--k)*.05);border-radius:6px 6px 0 0}'+
'.bbrett .h.fertig{opacity:.38}.bbrett .h.an{background:#ffffff24}'+
'.bbrett button{padding:0;margin:0;border-radius:0;background:#fbf3e1;box-shadow:inset 0 0 0 .5px #cdb78f;touch-action:none;position:relative}.bbrett button.r{box-shadow:inset 0 0 0 .5px #cdb78f,inset -1.5px 0 #7b5a34}.bbrett button.u{box-shadow:inset 0 0 0 .5px #cdb78f,inset 0 -1.5px #7b5a34}.bbrett button.r.u{box-shadow:inset 0 0 0 .5px #cdb78f,inset -1.5px -1.5px #7b5a34}'+
'.bbrett button i{position:absolute;inset:7%;border-radius:18%;transform:scale(0);background:linear-gradient(145deg,#3a4a70,#1b2540);box-shadow:inset 0 1px #fff4,0 1px 2px #0005;transition:transform .14s var(--schwung,ease-out)}.bbrett button.v1 i{transform:none}'+
'.bbrett button.v2::after{content:"";position:absolute;inset:29%;background:linear-gradient(45deg,transparent 42%,#a98a5c 42% 58%,transparent 58%),linear-gradient(-45deg,transparent 42%,#a98a5c 42% 58%,transparent 58%)}.bbrett button.fal{background:#f4b5ab}'+
'.bbrett.auf button{box-shadow:none}.bbrett.auf button.v2::after{opacity:0}.bbrett.auf button i{inset:-.5px;border-radius:0;background:var(--f);box-shadow:none;transition:background .5s,inset .4s,border-radius .4s}.bbrett.auf .h{opacity:0;transition:opacity .4s}'+
'</style>');
R.los({id:'bilder',name:'Bilderrätsel',satz:'Die Zahlen verraten, welche Felder voll sind. Am Ende erscheint ein Bild.',tagStufe:'gross',
  stufen:[['klein','Klein','5 × 5'],['gross','Groß','10 × 10'],['muster','Muster','unendlich viele']],
  neu:function(o){
    if(o.stufe==='muster')return{n:10,l:Bilder.muster(10,o.z),name:'',f:['#137f86','#a11f5c','#3a4bb0','#c0632a','#1f7a3d'][Math.floor(o.z()*5)],b:new Array(100).fill(0),h:[],t:0};
    var L=o.stufe==='klein'?BILDER_KLEIN:BILDER_GROSS,n=o.stufe==='klein'?5:10,i;
    if(o.tag)i=((R.nummer()*7%L.length)+L.length)%L.length;
    else{var war=R.lies('war_'+o.stufe,[]),frei=L.map(function(x,i){return i}).filter(function(i){return war.indexOf(i)<0});if(!frei.length){war=[];frei=L.map(function(x,i){return i})}i=frei[Math.floor(o.z()*frei.length)];if(R.A&&!R.A.vor){war.push(i);R.schreib('war_'+o.stufe,war)}}
    return{n:n,l:Bilder.ausText(L[i][2]),name:L[i][0],f:L[i][1],b:new Array(n*n).fill(0),h:[],t:0,nr:i}},bau:bau});
function bau(s,a){
  S=s;A=a;N=S.n;K=[];kreuz=false;
  if(!A.vor&&!A.tag&&S.nr!==undefined){var war=R.lies('war_'+A.stufe,[]);if(war.indexOf(S.nr)<0){war.push(S.nr);R.schreib('war_'+A.stufe,war)}}
  H=Bilder.zeilen(S.l,N).map(Bilder.reihe);V=Bilder.spalten(S.l,N).map(Bilder.reihe);
  var b=document.createElement('div');b.className='bbrett';b.style.setProperty('--n',N);b.style.setProperty('--f',S.f);
  var lang=Math.max.apply(null,H.concat(V).map(function(x){return x.length}));b.style.setProperty('--r',Math.max(1.1,lang*.56+.25));
  var h='<div></div>'+V.map(function(v,i){return'<div class="h v" data-v="'+i+'">'+v.map(function(x){return'<span>'+x+'</span>'}).join('')+'</div>'}).join('');
  for(var i=0;i<N;i++){h+='<div class="h" data-h="'+i+'">'+H[i].map(function(x){return'<span>'+x+'</span>'}).join('')+'</div>';for(var j=0;j<N;j++)h+='<button data-i="'+(i*N+j)+'" class="'+(N>5&&j===4?'r ':'')+(N>5&&i===4?'u':'')+'"><i></i></button>'}
  b.innerHTML=h;R.feld.innerHTML='';R.feld.appendChild(b);K=[].slice.call(b.querySelectorAll('button'));
  R.leiste.innerHTML='<div class="kn"><button data-k="z"><svg viewBox="0 0 24 24"><path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 010 11H9"/></svg>Zurück</button><button data-k="v"><svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>Füllen</button><button data-k="x"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>Leer</button><button data-k="t"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0012 3Z"/></svg>Tipp</button></div>';
  R.leiste.onclick=function(e){var k=e.target.closest('button');if(!k||A.fertig||A.vor)return;k=k.dataset.k;if(k==='z')zurueck();else if(k==='t')tipp();else{kreuz=k==='x';knoepfe()}};
  /* malen: der erste Strich legt fest, was passiert, und bleibt in seiner Zeile oder Spalte */
  var z=null;
  b.onpointerdown=function(e){var k=e.target.closest('button');if(!k||A.fertig||A.vor||z)return;e.preventDefault();R.an();var i=+k.dataset.i,w=kreuz?2:1;z={von:i,wert:S.b[i]===w?0:w,alt:S.b[i],ach:0,war:[],id:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch(x){}mal(i)};
  b.onpointermove=function(e){if(!z||e.pointerId!==z.id)return;var el=document.elementFromPoint(e.clientX,e.clientY);el=el&&el.closest('.bbrett button');if(!el)return;var i=+el.dataset.i,dx=i%N-z.von%N,dy=(i/N|0)-(z.von/N|0);
    if(!dx&&!dy)return;if(!z.ach)z.ach=Math.abs(dx)>=Math.abs(dy)?1:2;
    var n=z.ach===1?dx:dy,s=Math.sign(n);for(var q=1;q<=Math.abs(n);q++)mal(z.von+q*s*(z.ach===1?1:N))};
  b.onpointerup=b.onpointercancel=function(){if(!z)return;var war=z.war;z=null;if(war.length){S.h.push(war);if(S.h.length>200)S.h.shift();R.sichern();pruefe()}};
  function mal(i){if(z.war.some(function(w){return w[0]===i})||S.b[i]!==z.alt&&i!==z.von)return;z.war.push([i,S.b[i]]);S.b[i]=z.wert;feld(i);raender(i);Ton.spiel(z.wert===1?'stempel':'tick',{laut:.6})}
  for(i=0;i<N*N;i++)feld(i);for(i=0;i<N;i++)raender(i*N+i);knoepfe();R.info([]);
}
function feld(i){var k=K[i];k.classList.toggle('v1',S.b[i]===1);k.classList.toggle('v2',S.b[i]===2);k.classList.remove('fal');k.setAttribute('aria-label','Zeile '+((i/N|0)+1)+', Spalte '+(i%N+1)+': '+['offen','voll','leer'][S.b[i]])}
function raender(i){var z=i/N|0,s=i%N,q=R.feld;q.querySelector('[data-h="'+z+'"]').classList.toggle('fertig',Bilder.reihe(S.b.slice(z*N,z*N+N)).join()===H[z].join());
  q.querySelector('[data-v="'+s+'"]').classList.toggle('fertig',Bilder.reihe(Bilder.spalten(S.b,N)[s]).join()===V[s].join())}
function knoepfe(){R.leiste.querySelector('[data-k=v]').classList.toggle('an',!kreuz);R.leiste.querySelector('[data-k=x]').classList.toggle('an',kreuz)}
function zurueck(){var w=S.h.pop();if(!w)return;w.forEach(function(x){S.b[x[0]]=x[1];feld(x[0]);raender(x[0])});R.sichern()}
/* erst Fehler zeigen, sonst eine Zeile, aus der sich gerade etwas ablesen lässt */
function tipp(){
  R.an();S.t++;var f=-1;S.b.forEach(function(v,i){if(f<0&&(v===1&&!S.l[i]||v===2&&S.l[i]))f=i});
  if(f>=0){K[f].classList.add('fal');R.bewege(K[f],[{transform:'none'},{transform:'scale(1.25)'},{transform:'none'}],400);R.sage('Dieses Feld stimmt nicht',true);return}
  for(var i=0;i<N;i++)for(var a=0;a<2;a++){var z=a?Bilder.spalten(S.b,N)[i]:S.b.slice(i*N,i*N+N),n=Bilder.folgere(a?V[i]:H[i],z);
    for(var j=0;j<N;j++)if(n[j]!==z[j]&&n[j]===1){var p=a?j*N+i:i*N+j,e=R.feld.querySelector('[data-'+(a?'v':'h')+'="'+i+'"]');S.h.push([[p,S.b[p]]]);S.b[p]=1;feld(p);raender(p);e.classList.add('an');setTimeout(function(){e.classList.remove('an')},1800);
      R.bewege(K[p],[{transform:'none'},{transform:'scale(1.3)'},{transform:'none'}],420);R.sage('Schau dir diese '+(a?'Spalte':'Zeile')+' an');R.sichern();pruefe();return}}
}
function pruefe(){
  for(var i=0;i<N*N;i++)if((S.b[i]===1)!==(S.l[i]===1))return;
  var b=R.feld.querySelector('.bbrett');b.classList.add('auf');K.forEach(function(k,i){if(S.l[i])R.bewege(k,[{transform:'none'},{transform:'scale(1.15)'},{transform:'none'}],380,{delay:(i%N+(i/N|0))*40})});R.jubel();
  R.ende({sieg:true,titel:S.name?S.name+'!':'Fertig!',text:S.name?'Das Bild ist komplett.':'Ein schönes Muster.',werte:[['Tipps',S.t]],punkte:{klein:40,gross:130,muster:130}[A.stufe],warte:1900});
}
})();
