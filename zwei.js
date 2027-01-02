/* 2048: gleiche Zahlen zusammenschieben */
var Zwei=(function(){
/* schiebt das Feld (n x n) in Richtung r (0 links, 1 hoch, 2 rechts, 3 runter). wege: [von, nach, verschmilzt] */
function schieb(b,n,r){
  var neu=new Array(n*n).fill(0),wege=[],p=0,anders=false;
  for(var z=0;z<n;z++){var ziel=0,letzte=-1;
    for(var s=0;s<n;s++){var i=ort(z,s),v=b[i];if(!v)continue;var o;
      if(letzte>=0&&neu[letzte]===v){neu[letzte]=v*2;p+=v*2;wege.push([i,letzte,true]);if(i!==letzte)anders=true;letzte=-1}
      else{o=ort(z,ziel++);neu[o]=v;wege.push([i,o,false]);if(i!==o)anders=true;letzte=o}}}
  return{b:neu,wege:wege,p:p,anders:anders};
  function ort(z,s){return r===0?z*n+s:r===2?z*n+n-1-s:r===1?s*n+z:(n-1-s)*n+z}
}
function geht(b,n){for(var r=0;r<4;r++)if(schieb(b,n,r).anders)return true;return false}
function dazu(b){var l=[];b.forEach(function(v,i){if(!v)l.push(i)});if(!l.length)return-1;var i=l[Math.floor(Math.random()*l.length)];b[i]=Math.random()<.9?2:4;return i}
return{schieb:schieb,geht:geht,dazu:dazu};
})();
if(typeof module!=='undefined')module.exports=Zwei;else(function(){
var R=Raetsel,S,A,brett,ST=[],N;
var F={2:['#fbf3e1','#4a2b16'],4:['#f4e3bd','#4a2b16'],8:['#f5b862','#4a2205'],16:['#ef8f4b','#fff'],32:['#e2633f','#fff'],64:['#c4293f','#fff'],128:['#a11f5c','#fff'],256:['#6d2f95','#fff'],512:['#3a4bb0','#fff'],1024:['#137f86','#fff'],2048:['linear-gradient(145deg,#fff0a8,#f3c545 45%,#c98a17)','#4a2205']};
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rt-2048 .rfeld{container-type:size;touch-action:none}.zbrett{--g:calc(var(--b)*.026);position:relative;--b:min(100cqw,100cqh,520px);width:var(--b);height:var(--b);border-radius:22px;background:linear-gradient(150deg,#9a6338,#5b3017 55%,#7c4a26);box-shadow:0 16px 40px #0008,inset 0 1px #ffd9a866,inset 0 -2px 3px #0006;touch-action:none}'+
'.zbrett i,.zbrett b{--k:calc((var(--b) - var(--g)*(var(--n) + 1))/var(--n));position:absolute;left:var(--g);top:var(--g);width:var(--k);height:var(--k);border-radius:calc(var(--k)*.15)}'+
'.zbrett i{background:#3a1c0c99;box-shadow:inset 0 2px 5px #0008;transform:translate(calc(var(--x)*(var(--k) + var(--g))),calc(var(--y)*(var(--k) + var(--g))))}'+
'.zbrett b{transform:translate(calc(var(--x)*(var(--k) + var(--g))),calc(var(--y)*(var(--k) + var(--g))));transition:transform .13s ease-out}'+
'.zbrett b span{position:absolute;inset:0;border-radius:inherit;display:grid;place-items:center;font:800 calc(var(--k)*var(--s))/1 -apple-system,system-ui,sans-serif;letter-spacing:-.04em;box-shadow:0 3px 7px #0006,inset 0 1.5px #fff8,inset 0 -3px #0002}'+
'.zziel{display:flex;gap:5px;justify-content:center;margin-top:10px}.zziel span{flex:1;max-width:40px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:10px;font-weight:800;opacity:.22;letter-spacing:-.03em}.zziel span.da{opacity:1;box-shadow:0 2px 5px #0006}'+
'</style>');
R.los({id:'2048',name:'2048',satz:'Schieb gleiche Zahlen zusammen, bis die 2048 da ist.',uhr:false,ohneTag:true,
  stufen:[['4','4 × 4','das Original'],['5','5 × 5','mehr Platz'],['3','3 × 3','ganz eng']],
  bestText:function(b){return'Rekord '+b.toLocaleString('de-DE')},
  neu:function(o){var n=+o.stufe||4,b=new Array(n*n).fill(0);Zwei.dazu(b);Zwei.dazu(b);return{n:n,b:b,p:0,max:0,h:[],z:3,hat:false}},bau:bau});
function bau(s,a){
  S=s;A=a;N=S.n;brett=document.createElement('div');brett.className='zbrett';brett.style.setProperty('--n',N);
  for(var i=0;i<N*N;i++){var f=document.createElement('i');lage(f,i);brett.appendChild(f)}
  R.feld.innerHTML='';R.feld.appendChild(brett);
  R.leiste.innerHTML='<div class="zziel"></div><div class="kn" style="margin-top:10px"><button data-k="z"><svg viewBox="0 0 24 24"><path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 010 11H9"/></svg><span></span></button></div>';
  R.leiste.onclick=function(e){if(!e.target.closest('button')||A.fertig||A.vor)return;zurueck()};
  alles();
}
function lage(e,i){e.style.setProperty('--x',i%N);e.style.setProperty('--y',i/N|0)}
function kachel(i,v){var b=document.createElement('b'),s=document.createElement('span'),f=F[v]||['linear-gradient(145deg,#3b2a55,#120a20)','#f3c545'];s.textContent=v;s.style.background=f[0];s.style.color=f[1];s.style.setProperty('--s',v<100?.46:v<1000?.37:v<10000?.29:.24);b.appendChild(s);lage(b,i);brett.appendChild(b);return b}
function alles(){brett.querySelectorAll('b').forEach(function(b){b.remove()});ST=S.b.map(function(v,i){return v?kachel(i,v):null});zeig()}
function zeig(){
  var m=Math.max.apply(null,S.b);S.max=Math.max(S.max,m);R.info([['Punkte',S.p.toLocaleString('de-DE')],['Rekord',Math.max(S.p,A.vor?0:R.lies('best_'+A.stufe,0)).toLocaleString('de-DE')]]);
  var h='';for(var v=8;v<=2048;v*=2)h+='<span class="'+(S.max>=v?'da':'')+'" style="background:'+F[v][0]+';color:'+F[v][1]+'">'+v+'</span>';R.leiste.querySelector('.zziel').innerHTML=h;
  var k=R.leiste.querySelector('button');k.disabled=!S.z||!S.h.length;k.querySelector('span').textContent='Zug zurück, noch '+S.z+'-mal';
}
function zug(r){
  if(!S||A.vor||A.fertig)return;var e=Zwei.schieb(S.b,N,r);if(!e.anders){R.bewege(brett,[{transform:'none'},{transform:'translate('+[-5,0,5,0][r]+'px,'+[0,-5,0,5][r]+'px)'},{transform:'none'}],160);return}
  S.h.push([S.b,S.p]);if(S.h.length>3)S.h.shift();
  var neu=new Array(N*N).fill(null),weg=[];
  e.wege.forEach(function(w){var k=ST[w[0]];if(!k)return;lage(k,w[1]);if(w[2]){weg.push(k,neu[w[1]]);neu[w[1]]=k}else neu[w[1]]=k});
  S.b=e.b;S.p+=e.p;var d=Zwei.dazu(S.b),verschmolzen=e.wege.filter(function(w){return w[2]}).map(function(w){return w[1]});ST=neu;
  verschmolzen.forEach(function(i){var k=kachel(i,S.b[i]);ST[i]=k;k.style.visibility='hidden';setTimeout(function(){k.style.visibility='';R.bewege(k.firstChild,[{transform:'scale(.8)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],220)},R.RM?0:110)});
  setTimeout(function(){weg.forEach(function(k){if(k)k.remove()})},R.RM?0:120);
  if(d>=0){var nk=kachel(d,S.b[d]);ST[d]=nk;R.bewege(nk.firstChild,[{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1}],200,{delay:110,fill:'backwards'})}
  Ton.spiel(e.p?'gib':'tick');if(e.p>=128)R.brumm(12);zeig();R.sichern();
  if(!S.hat&&S.max>=2048){S.hat=true;R.jubel();Ton.spiel('sieg');R.sage('2048! Du darfst weiterspielen')}
  if(!Zwei.geht(S.b,N)){if(S.z&&S.h.length)R.sage('Nichts geht mehr. Ein Zug zurück?');else ende();if(S.z)fertigKnopf()}
}
function fertigKnopf(){var l=R.leiste.querySelector('.kn');if(l.querySelector('.zf'))return;var b=document.createElement('button');b.className='zf';b.textContent='Aufhören';b.onclick=function(e){e.stopPropagation();ende()};l.appendChild(b)}
function zurueck(){if(!S.z||!S.h.length)return;var h=S.h.pop();S.b=h[0];S.p=h[1];S.z--;var f=R.leiste.querySelector('.zf');if(f)f.remove();alles();R.sichern()}
function ende(){R.ende({sieg:S.hat,wert:S.p,immer:true,titel:S.hat?'2048 geschafft!':'Kein Zug mehr',text:S.hat?'Starke Leistung.':'Deine größte Kachel war die '+S.max+'.',werte:[['Punkte',S.p.toLocaleString('de-DE')],['Kachel',S.max]],punkte:300})}
var w=null;
R.feld.addEventListener('pointerdown',function(e){w=[e.clientX,e.clientY]});
R.feld.addEventListener('pointermove',function(e){if(!w)return;var x=e.clientX-w[0],y=e.clientY-w[1];if(Math.max(Math.abs(x),Math.abs(y))<26)return;w=null;zug(Math.abs(x)>Math.abs(y)?(x<0?0:2):(y<0?1:3))});
window.addEventListener('pointerup',function(){w=null});
document.addEventListener('keydown',function(e){var r={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3}[e.key];if(r!==undefined&&!document.getElementById('rblatt')){e.preventDefault();zug(r)}});
})();
