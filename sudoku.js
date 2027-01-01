/* Sudoku: jedes Rätsel hat genau eine Lösung. Leicht und Mittel gehen ganz ohne Raten auf. */
var Sudoku=(function(){
var ALLE=511,ZEILE=[],SPALTE=[],BLOCK=[],i;
for(i=0;i<81;i++){ZEILE[i]=i/9|0;SPALTE[i]=i%9;BLOCK[i]=(i/27|0)*3+(i%9/3|0)}
function zahl(m){var n=0;while(m){m&=m-1;n++}return n}
function masken(b){var z=new Array(9).fill(0),s=z.slice(),k=z.slice(),i;for(i=0;i<81;i++)if(b[i]){var m=1<<(b[i]-1);z[ZEILE[i]]|=m;s[SPALTE[i]]|=m;k[BLOCK[i]]|=m}return[z,s,k]}
/* zählt Lösungen bis grenze, legt die erste in aus ab. Immer das Feld mit den wenigsten Möglichkeiten zuerst */
function loese(b,grenze,aus,zuf){
  var M=masken(b),z=M[0],s=M[1],k=M[2],n=0;b=b.slice();
  (function tief(){
    var best=-1,bm=0,bn=10,i,m,c;
    for(i=0;i<81;i++)if(!b[i]){m=ALLE&~(z[ZEILE[i]]|s[SPALTE[i]]|k[BLOCK[i]]);c=zahl(m);if(c<bn){bn=c;best=i;bm=m;if(c<2)break}}
    if(best<0){n++;if(aus&&n===1)for(i=0;i<81;i++)aus[i]=b[i];return n>=grenze}
    var l=[];for(i=0;i<9;i++)if(bm>>i&1)l.push(i);if(zuf)Raetsel_misch(l,zuf);
    for(i=0;i<l.length;i++){m=1<<l[i];z[ZEILE[best]]|=m;s[SPALTE[best]]|=m;k[BLOCK[best]]|=m;b[best]=l[i]+1;
      if(tief())return true;z[ZEILE[best]]&=~m;s[SPALTE[best]]&=~m;k[BLOCK[best]]&=~m;b[best]=0}
    return false;
  })();
  return n;
}
function Raetsel_misch(l,z){for(var i=l.length-1;i>0;i--){var j=Math.floor(z()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}
var HAEUSER=[];for(i=0;i<9;i++){HAEUSER.push([],[],[])}for(i=0;i<81;i++){HAEUSER[ZEILE[i]*3].push(i);HAEUSER[SPALTE[i]*3+1].push(i);HAEUSER[BLOCK[i]*3+2].push(i)}
/* nächster Zug ohne Raten: einzige Zahl im Feld (1) oder einziger Platz in Zeile, Spalte, Block (2) */
function schritt(b,nurEinfach){
  var M=masken(b),kand=[],i,d,h;
  for(i=0;i<81;i++)kand[i]=b[i]?0:ALLE&~(M[0][ZEILE[i]]|M[1][SPALTE[i]]|M[2][BLOCK[i]]);
  for(h=2;h<27;h+=3)for(d=0;d<9;d++){var p=ort(h,d);if(p>=0)return[p,d+1,2,h]}
  if(!nurEinfach)for(h=0;h<27;h++)if(h%3!==2)for(d=0;d<9;d++){p=ort(h,d);if(p>=0)return[p,d+1,2,h]}
  for(i=0;i<81;i++)if(kand[i]&&!(kand[i]&kand[i]-1))return[i,Math.log2(kand[i])+1,1,-1];
  return null;
  function ort(h,d){var n=0,p=-1;HAEUSER[h].forEach(function(f){if(kand[f]>>d&1){n++;p=f}});return n===1?p:-1}
}
function logisch(b,einfach){b=b.slice();var s;while(s=schritt(b,einfach))b[s[0]]=s[1];return b.indexOf(0)<0}
function erzeuge(stufe,z){
  var voll=[],leer=new Array(81).fill(0);loese(leer,1,voll,z);
  var ziel={leicht:42,mittel:33,schwer:26}[stufe]||33,b=voll.slice(),l=[],i,n=81;
  for(i=0;i<41;i++)l.push(i);Raetsel_misch(l,z);
  for(i=0;i<l.length&&n>ziel;i++){var a=l[i],c=80-a,x=b[a],y=b[c];b[a]=b[c]=0;
    var ok=stufe==='schwer'?loese(b,2)===1:logisch(b,stufe==='leicht');
    if(ok)n-=a===c?1:2;else{b[a]=x;b[c]=y}}
  return{l:voll,b:b};
}
return{loese:loese,erzeuge:erzeuge,schritt:schritt,logisch:logisch,ZEILE:ZEILE,SPALTE:SPALTE,BLOCK:BLOCK};
})();
if(typeof module!=='undefined')module.exports=Sudoku;else(function(){
var R=Raetsel,S,A,felder=[],wahl=-1,notiz=false,Z=Sudoku.ZEILE,P=Sudoku.SPALTE,B=Sudoku.BLOCK;
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rt-sudoku .rfeld{container-type:size}.sbrett{position:relative;width:min(100cqw,100cqh,560px);aspect-ratio:1;display:grid;grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(9,1fr);padding:1.7%;border-radius:18px;background:linear-gradient(150deg,#9a6338,#5b3017 55%,#7c4a26);box-shadow:0 16px 40px #0008,inset 0 1px #ffd9a866,inset 0 -2px 3px #0006}'+
'.sbrett button{position:relative;border-radius:0;padding:0;margin:0;background:#fbf3e1;color:#22304f;font:500 min(6.4cqw,6.4cqh,34px)/1 -apple-system,system-ui,sans-serif;display:grid;place-items:center;box-shadow:inset -.5px -.5px 0 .5px #c9b48f;font-variant-numeric:tabular-nums;transition:background .15s}'+
'.sbrett button.fest{color:#1b1210;font-weight:750}.sbrett button.r{margin-right:2px}.sbrett button.u{margin-bottom:2px}'+
'.sbrett button.nah{background:#f1e2c2}.sbrett button.gl{background:#f2cf7d}.sbrett button.w{background:#f3c545;box-shadow:inset 0 0 0 2.5px #8a4b0c}.sbrett button.fal{color:#c4122a;background:#f9d3cd}'+
'.sbrett .no{position:absolute;inset:6%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);font-size:min(2.65cqw,2.65cqh,14px);font-weight:650;color:#6b5636;place-items:center;line-height:1}.sbrett .no i{font-style:normal}.sbrett .no i.h{color:#fff;background:#8a4b0c;border-radius:4px;padding:1px 2px}'+
'.ziff{display:grid;grid-template-columns:repeat(9,1fr);gap:5px;margin-top:8px}.ziff button{padding:0;height:min(62px,8.5dvh);border-radius:13px;background:linear-gradient(#fffaf0,#eadcc0);color:#22304f;font-size:27px;font-weight:650;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;box-shadow:0 3px 0 #a98f63,0 6px 12px #0005}.ziff button:active{transform:translateY(2px)}.ziff button small{font-size:11px;font-weight:650;color:#7b6746}.ziff button.voll{opacity:.28}.ziff.n button{color:#8a4b0c}'+
'</style>');
R.los({id:'sudoku',name:'Sudoku',satz:'Jede Zahl von 1 bis 9 einmal pro Zeile, Spalte und Block.',tagStufe:'mittel',
  stufen:[['leicht','Leicht','zum Warmwerden'],['mittel','Mittel','ohne Raten'],['schwer','Schwer','zum Knobeln']],
  neu:function(o){var r=Sudoku.erzeuge(o.stufe,o.z);return{l:r.l,g:r.b,v:r.b.slice(),n:new Array(81).fill(0),h:[],f:0,t:0}},
  bau:bau});
function bau(s,a){
  S=s;A=a;wahl=-1;notiz=false;
  var b=document.createElement('div');b.className='sbrett';felder=[];
  for(var i=0;i<81;i++){var k=document.createElement('button');k.dataset.i=i;if(P[i]===2||P[i]===5)k.classList.add('r');if(Z[i]===2||Z[i]===5)k.classList.add('u');if(S.g[i])k.classList.add('fest');b.appendChild(k);felder.push(k)}
  b.onclick=function(e){var k=e.target.closest('button');if(!k)return;wahl=wahl===+k.dataset.i?-1:+k.dataset.i;male()};
  R.feld.innerHTML='';R.feld.appendChild(b);
  R.leiste.innerHTML='<div class="kn"><button data-k="z"><svg viewBox="0 0 24 24"><path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 010 11H9"/></svg>Zurück</button><button data-k="l"><svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7ZM12 9.500l5 5M17 9.500l-5 5"/></svg>Löschen</button><button data-k="n" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19Z"/></svg>Notizen</button><button data-k="t"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0012 3Z"/></svg>Tipp</button></div><div class="ziff">'+[1,2,3,4,5,6,7,8,9].map(function(n){return'<button data-n="'+n+'">'+n+'<small></small></button>'}).join('')+'</div>';
  R.leiste.onclick=function(e){var k=e.target.closest('button');if(!k||A.fertig||A.vor)return;if(k.dataset.n)setze(+k.dataset.n);else if(k.dataset.k==='z')zurueck();else if(k.dataset.k==='l')loesche();else if(k.dataset.k==='n'){notiz=!notiz;male()}else tipp()};
  male();
}
function merk(l){S.h.push(l.map(function(i){return[i,S.v[i],S.n[i]]}));if(S.h.length>150)S.h.shift()}
function setze(n){
  if(wahl<0){R.sage('Tipp erst ein leeres Feld an');return}
  if(S.g[wahl]||S.v[wahl]===S.l[wahl])return;R.an();
  if(notiz){if(S.v[wahl])return;merk([wahl]);S.n[wahl]^=1<<(n-1);Ton.spiel('tick');male();R.sichern();return}
  if(S.v[wahl]===n){merk([wahl]);S.v[wahl]=0;male();return}
  var nb=[wahl];for(var i=0;i<81;i++)if(i!==wahl&&S.n[i]>>(n-1)&1&&(Z[i]===Z[wahl]||P[i]===P[wahl]||B[i]===B[wahl]))nb.push(i);
  merk(nb);S.v[wahl]=n;S.n[wahl]=0;
  if(n===S.l[wahl]){nb.slice(1).forEach(function(i){S.n[i]&=~(1<<(n-1))});Ton.spiel('gib');male();hopp(wahl);fertigeHaeuser(wahl)}
  else{S.f++;Ton.spiel('schade');R.brumm(40);male();R.bewege(felder[wahl],[{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],260)}
  R.sichern();pruefe();
}
function hopp(i,v){R.bewege(felder[i],[{transform:'scale(1)'},{transform:'scale(1.18)',zIndex:2},{transform:'scale(1)'}],330,{delay:v||0})}
/* volle Zeile, Spalte oder Block: eine kleine Welle */
function fertigeHaeuser(w){[Z,P,B].forEach(function(H){var l=[];for(var i=0;i<81;i++)if(H[i]===H[w])l.push(i);if(l.every(function(i){return S.v[i]===S.l[i]})){Ton.spiel('gut');l.forEach(function(i,n){hopp(i,90+n*35)})}})}
function loesche(){if(wahl<0||S.g[wahl]||S.v[wahl]===S.l[wahl]||!S.v[wahl]&&!S.n[wahl])return;merk([wahl]);S.v[wahl]=0;S.n[wahl]=0;male();R.sichern()}
function zurueck(){var l=S.h.pop();if(!l)return;l.forEach(function(x){S.v[x[0]]=x[1];S.n[x[0]]=x[2]});wahl=l[0][0];male();R.sichern()}
var HAUS=['Zeile','Spalte','Block'];
function tipp(){
  R.an();var i,falsch=S.v.findIndex(function(v,i){return v&&v!==S.l[i]});
  if(falsch>=0){wahl=falsch;male();R.sage('Diese Zahl stimmt nicht',true);return}
  var s=Sudoku.schritt(S.v);if(!s){i=S.v.indexOf(0);if(i<0)return;s=[i,S.l[i],0]}
  wahl=s[0];S.t++;merk([wahl]);S.v[wahl]=s[1];S.n[wahl]=0;for(i=0;i<81;i++)if(Z[i]===Z[wahl]||P[i]===P[wahl]||B[i]===B[wahl])S.n[i]&=~(1<<(s[1]-1));
  male();hopp(wahl);fertigeHaeuser(wahl);R.sage(s[2]===2?'Die '+s[1]+' hat in diese'+['r Zeile','r Spalte','m Block'][s[3]%3]+' nur hier Platz':s[2]===1?'Hier passt nur noch die '+s[1]:'Hier gehört die '+s[1]+' hin');R.sichern();pruefe();
}
function pruefe(){for(var i=0;i<81;i++)if(S.v[i]!==S.l[i])return;wahl=-1;male();for(i=0;i<81;i++)hopp(i,(Z[i]+P[i])*45);R.jubel();
  R.ende({sieg:true,titel:'Gelöst!',text:S.f||S.t?'':'Ohne Fehler und ohne Tipp.',werte:[['Fehler',S.f],['Tipps',S.t]],punkte:{leicht:80,mittel:120,schwer:200}[A.stufe],warte:1300})}
function male(){
  var w=wahl,v=w<0?0:S.v[w],c=new Array(10).fill(0);
  for(var i=0;i<81;i++){var k=felder[i],x=S.v[i],f=x&&x!==S.l[i];if(x&&!f)c[x]++;
    k.classList.toggle('w',i===w);k.classList.toggle('gl',i!==w&&v>0&&x===v);k.classList.toggle('nah',w>=0&&i!==w&&(Z[i]===Z[w]||P[i]===P[w]||B[i]===B[w]));k.classList.toggle('fal',!!f);
    var t=x?String(x):S.n[i]?'n'+S.n[i]+'.'+v:'';if(k.dataset.t!==t){k.dataset.t=t;if(x)k.textContent=x;else if(S.n[i]){var h='<span class="no">';for(var n=1;n<10;n++){var da=S.n[i]>>(n-1)&1;h+='<i'+(da&&n===v?' class="h"':'')+'>'+(da?n:'')+'</i>'};k.innerHTML=h+'</span>'}else k.textContent=''}
    k.setAttribute('aria-label','Zeile '+(Z[i]+1)+', Spalte '+(P[i]+1)+': '+(x||'leer'))}
  R.leiste.querySelectorAll('.ziff button').forEach(function(k){var n=+k.dataset.n;k.querySelector('small').textContent=9-c[n]||'';k.classList.toggle('voll',c[n]===9)});
  R.leiste.querySelector('.ziff').classList.toggle('n',notiz);var nk=R.leiste.querySelector('[data-k=n]');nk.classList.toggle('an',notiz);nk.setAttribute('aria-pressed',notiz);
  R.info([['Fehler',S.f]]);
}
document.addEventListener('keydown',function(e){if(!S||A.vor||A.fertig||document.getElementById('rblatt'))return;if(e.key>='1'&&e.key<='9')setze(+e.key);else if(e.key==='Backspace')loesche();else{var d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];if(d){wahl=wahl<0?40:(wahl+d+81)%81;male()}}});
})();
