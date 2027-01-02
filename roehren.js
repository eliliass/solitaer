/* Farbröhren: gleiche Farben zusammengießen. Jede Aufgabe wird vorher durchgelöst */
var Roehren=(function(){
var HOCH=4;
function fertig(r){return r.every(function(x){return!x.length||x.length===HOCH&&x.every(function(f){return f===x[0]})})}
/* wie viele Schichten von a nach b fließen */
function geht(r,a,b){var x=r[a],y=r[b];if(a===b||!x.length||y.length>=HOCH)return 0;var f=x[x.length-1];if(y.length&&y[y.length-1]!==f)return 0;var n=0;while(n<x.length&&x[x.length-1-n]===f)n++;return Math.min(n,HOCH-y.length)}
function giess(r,a,b){var n=geht(r,a,b),i;for(i=0;i<n;i++)r[b].push(r[a].pop());return n}
/* Tiefensuche. Gibt den Weg zurück oder null */
function loese(r,grenze){
  var war={},n=0,weg=[];
  function key(r){return r.map(function(x){return x.join('.')}).sort().join('|')}
  function tief(r){
    if(fertig(r))return true;if(++n>grenze)return false;var k=key(r);if(war[k])return false;war[k]=1;
    var l=[],a,b,leer=false;
    for(a=0;a<r.length;a++){var x=r[a];if(!x.length)continue;var eins=x.every(function(f){return f===x[0]});if(eins&&x.length===HOCH)continue;leer=false;
      for(b=0;b<r.length;b++){var m=geht(r,a,b);if(!m)continue;if(!r[b].length){if(eins||leer)continue;leer=true}
        var oben=0;while(oben<x.length&&x[x.length-1-oben]===x[x.length-1])oben++;
        l.push([a,b,(r[b].length?10:0)+(oben===m?5:-5)+(oben===x.length?4:0)+r[b].length])}}
    l.sort(function(p,q){return q[2]-p[2]});
    for(var i=0;i<l.length;i++){var c=r.map(function(x){return x.slice()});giess(c,l[i][0],l[i][1]);weg.push([l[i][0],l[i][1]]);if(tief(c))return true;weg.pop();if(n>grenze)return false}
    return false;
  }
  return tief(r)?weg:null;
}
function farben(level){return level<3?3:level<6?4:level<11?5:level<18?6:level<28?7:level<42?8:level<60?9:10}
function erzeuge(F,z){
  for(;;){var l=[],i,r=[];for(i=0;i<F*HOCH;i++)l.push(i%F);for(i=l.length-1;i>0;i--){var j=Math.floor(z()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}
    for(i=0;i<F;i++)r.push(l.slice(i*HOCH,i*HOCH+HOCH));if(r.some(function(x){return x.every(function(f){return f===x[0]})}))continue;r.push([],[]);if(loese(r,6000))return r}
}
return{HOCH:HOCH,fertig:fertig,geht:geht,giess:giess,loese:loese,farben:farben,erzeuge:erzeuge};
})();
if(typeof module!=='undefined')module.exports=Roehren;else(function(){
var R=Raetsel,S,A,box,T=[],wahl=-1,busy=false,X=Roehren;
/* hell, Grund, dunkel */
var F=[['#ff8a8f','#e0303f','#9b1024'],['#8cc2ff','#2f7be0','#12408f'],['#ffe680','#f5bd1f','#b37a06'],['#8ce6a8','#27a457','#0d6231'],['#d9a6ff','#8f45d6','#561b94'],['#ffc18a','#f07a22','#a34607'],['#8ff0ec','#16a6a8','#076467'],['#ffb3da','#ec5aa5','#a31d66'],['#d8b594','#8a5a35','#50300f'],['#f3f5fb','#b9c1d3','#747e96']];
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rt-roehren .rfeld{container-type:size}.fbox{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;width:calc(var(--b)*(var(--s)*1.34 - .34) + 4px);column-gap:calc(var(--b)*.34);row-gap:calc(var(--b)*.62)}'+
'.fr{--h:calc(var(--b)*3.5);position:relative;width:var(--b);height:var(--h);padding:0;margin:0;background:none;border-radius:0;transition:transform .22s var(--schwung,ease-out)}.fr.hoch{transform:translateY(calc(var(--b)*-.3))}'+
'.fr .gl{position:absolute;inset:0;border-radius:calc(var(--b)*.12) calc(var(--b)*.12) calc(var(--b)*.48) calc(var(--b)*.48);background:linear-gradient(90deg,#ffffff38,#ffffff12 22%,#ffffff0a 70%,#ffffff2e);box-shadow:inset 0 0 0 2px #ffffff57,0 8px 16px #0005;overflow:hidden}'+
'.fr .gl::after{content:"";position:absolute;left:14%;top:5%;bottom:13%;width:11%;border-radius:99px;background:linear-gradient(#ffffffa8,#ffffff38)}'+
'.fr::before{content:"";position:absolute;left:-7%;right:-7%;top:-3%;height:5.5%;border-radius:99px;background:linear-gradient(#ffffffb0,#ffffff4d);z-index:2}'+
'.fr i{position:absolute;left:3px;right:3px;height:calc((var(--h) - var(--b)*.34)/4 + .6px);bottom:calc(3px + var(--y)*(var(--h) - var(--b)*.34)/4);background:linear-gradient(90deg,var(--c3),var(--c2) 28%,var(--c2) 66%,var(--c3));transform-origin:50% 100%}.fr i.oben::before{content:"";position:absolute;left:0;right:0;top:calc(var(--b)*-.07);height:calc(var(--b)*.15);border-radius:50%;background:linear-gradient(90deg,var(--c2),var(--c1),var(--c2))}'+
'.fr.voll::after{content:"";position:absolute;left:8%;right:8%;top:-7%;height:11%;border-radius:5px 5px 7px 7px;background:linear-gradient(90deg,#8d5f2e,#dba763 35%,#b98142 70%,#7a4d20);box-shadow:0 2px 4px #0006;z-index:3}'+
'.fr.ziel .gl{box-shadow:inset 0 0 0 2.5px var(--akzent,#f3c545),0 8px 16px #0005}'+
'.strahl{position:fixed;z-index:30;border-radius:99px;pointer-events:none;transform-origin:50% 0}'+
'</style>');
function level(){return+R.lies('stufe',1)||1}
R.los({id:'roehren',name:'Farbröhren',satz:'Gieß um, bis in jeder Röhre nur noch eine Farbe steckt.',uhr:false,tagStufe:'tag',
  get stufen(){return[['l','Level '+level(),X.farben(level())+' Farben']]},titel:function(a){return'Level '+(a&&a.S||S).nr},bestText:function(){return''},
  neu:function(o){if(o.tag)return{r:X.erzeuge(8,o.z),nr:0,h:[],plus:false};var n=level(),z=R.saat('roehren'+n);return{r:X.erzeuge(X.farben(n),z),nr:n,h:[],plus:false}},bau:bau});
function bau(s,a){
  S=s;A=a;wahl=-1;busy=false;box=document.createElement('div');box.className='fbox';R.feld.innerHTML='';R.feld.appendChild(box);
  box.onclick=function(e){var k=e.target.closest('.fr');if(k&&!busy&&!A.vor&&!A.fertig)tippe(T.indexOf(k))};
  R.leiste.innerHTML='<div class="kn"><button data-k="z"><svg viewBox="0 0 24 24"><path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 010 11H9"/></svg>Zurück</button><button data-k="n"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 11-2.200-5.100M19 4v4h-4"/></svg>Von vorn</button><button data-k="t"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0012 3Z"/></svg>Tipp</button><button data-k="p"><svg viewBox="0 0 24 24"><path d="M6 4v12a3.500 3.500 0 007 0V4M5 4h9M18 9v6M15 12h6"/></svg>Röhre dazu</button></div>';
  R.leiste.onclick=function(e){var k=e.target.closest('button');if(!k||busy||A.fertig||A.vor)return;k=k.dataset.k;if(k==='z')zurueck();else if(k==='n'){if(S.h.length){S.r=S.h[0];if(S.plus&&S.r.length<S.h[S.h.length-1].length)S.r.push([]);S.h=[];wahl=-1;male();R.sichern()}}else if(k==='t')tipp();else if(!S.plus){S.plus=true;S.h.push(kopie());S.r.push([]);male();R.sichern();R.bewege(T[T.length-1],[{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],380)}};
  male();
}
function kopie(){return S.r.map(function(x){return x.slice()})}
function mass(){
  var n=S.r.length,W=R.feld.clientWidth-12,H=R.feld.clientHeight-30,best=0,bs=n;
  for(var s=Math.ceil(n/3);s<=n;s++){var z=Math.ceil(n/s),b=Math.min(W/(s*1.34-.34),H/(z*4.12-.3),58);if(b>best+.5){best=b;bs=s}}
  box.style.setProperty('--b',best.toFixed(1)+'px');box.style.setProperty('--s',bs);
}
function voll(x){return x.length===X.HOCH&&x.every(function(f){return f===x[0]})}
function fuelle(i){var x=S.r[i],h='';x.forEach(function(f,y){var c=F[f];h+='<i class="'+(y===x.length-1?'oben':'')+'" style="--y:'+y+';--c1:'+c[0]+';--c2:'+c[1]+';--c3:'+c[2]+'"></i>'});T[i].querySelector('.gl').innerHTML=h;T[i].classList.toggle('voll',voll(x));
  T[i].setAttribute('aria-label','Röhre '+(i+1)+', '+(x.length?x.length+' Schichten':'leer'))}
function male(){
  box.innerHTML=S.r.map(function(){return'<button class="fr"><span class="gl"></span></button>'}).join('');T=[].slice.call(box.children);mass();S.r.forEach(function(x,i){fuelle(i)});knoepfe()}
function knoepfe(){R.info([['Züge',S.h.length]]);R.leiste.querySelector('[data-k=p]').disabled=S.plus;R.leiste.querySelector('[data-k=z]').disabled=!S.h.length;R.leiste.querySelector('[data-k=n]').disabled=!S.h.length;T.forEach(function(t,i){t.classList.toggle('hoch',i===wahl)})}
function tippe(i){
  if(wahl<0){if(!S.r[i].length||voll(S.r[i]))return;wahl=i;Ton.spiel('tick');knoepfe();return}
  if(wahl===i){wahl=-1;knoepfe();return}
  if(!X.geht(S.r,wahl,i)){var w=T[i];if(S.r[i].length&&!voll(S.r[i])){wahl=i;Ton.spiel('tick');knoepfe()}else{R.bewege(w,[{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],240);Ton.spiel("schade",{laut:.5})}return}
  giess(wahl,i);
}
/* Röhre fliegt hin, kippt, der Strahl fließt, dann zurück */
function giess(a,b){
  var wo=S;busy=true;wahl=-1;S.h.push(kopie());if(S.h.length>300)S.h.splice(1,1);var f=S.r[a][S.r[a].length-1],n=X.giess(S.r,a,b),von=T[a],nach=T[b];R.sichern();
  var p=von.getBoundingClientRect(),q=nach.getBoundingClientRect(),br=q.width,rechts=p.left<=q.left,dx=q.left-p.left+(rechts?-1:1)*br*.98,dy=q.top-p.top-br*1.15,w=rechts?58:-58;
  if(R.RM){fuelle(a);fuelle(b);zuende();return}
  T.forEach(function(t){t.classList.remove('hoch')});von.style.zIndex=20;
  var hin='translate('+dx+'px,'+dy+'px) rotate('+w+'deg)',an=von.animate([{transform:'translateY('+(-br*.3)+'px)'},{transform:'translate('+dx+'px,'+dy+'px) rotate('+w*.35+'deg)',offset:.62},{transform:hin}],{duration:360,easing:'ease-in-out',fill:'forwards'});
  setTimeout(function(){if(S!==wo)return;
    Ton.spiel('plopp',{laut:.6});var s=document.createElement('div');s.className='strahl';var x=q.left+q.width/2-3,y=q.top-br*.16;s.style.cssText='left:'+x+'px;top:'+y+'px;width:6px;height:'+(q.height*.98-(S.r[b].length-n)*q.height*.225)+'px;background:'+F[f][1];document.body.appendChild(s);
    R.bewege(s,[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],110);
    fuelle(a);fuelle(b);var l=nach.querySelectorAll('i');for(var i=l.length-n;i<l.length;i++)R.bewege(l[i],[{transform:'scaleY(0)'},{transform:'none'}],70+n*55,{delay:80,fill:'backwards',easing:'linear'});
    setTimeout(function(){s.remove();var z=von.animate([{transform:hin},{transform:'none'}],{duration:300,easing:'ease-in-out'});an.cancel();z.onfinish=function(){von.style.zIndex=''};zuende()},170+n*55);
  },340);
  function zuende(){if(S!==wo)return;busy=false;knoepfe();
    if(voll(S.r[b])){Ton.spiel('gut');R.brumm(15);R.bewege(nach,[{transform:'none'},{transform:'scale(1.1)'},{transform:'none'}],340)}
    if(X.fertig(S.r))sieg();else if(!kann())R.sage(S.plus?'Festgefahren. Geh ein paar Züge zurück':'Festgefahren. Zurück oder eine Röhre dazu?')}
}
function kann(){for(var a=0;a<S.r.length;a++)if(!voll(S.r[a]))for(var b=0;b<S.r.length;b++)if(X.geht(S.r,a,b)&&!(!S.r[b].length&&S.r[a].every(function(f){return f===S.r[a][0]})))return true;return false}
function zurueck(){var h=S.h.pop();if(!h)return;if(S.plus&&h.length<S.r.length)S.plus=false;S.r=h;wahl=-1;male();R.sichern()}
function tipp(){var w=X.loese(S.r,20000);if(!w){R.sage('Von hier geht es nicht auf. Geh zurück',true);return}wahl=-1;knoepfe();var a=w[0][0],b=w[0][1];T[b].classList.add('ziel');setTimeout(function(){T[b]&&T[b].classList.remove('ziel')},900);giess(a,b)}
function sieg(){
  var n=S.nr;if(!A.tag&&n>=level())R.schreib('stufe',n+1);R.jubel();T.forEach(function(t,i){R.bewege(t,[{transform:'none'},{transform:'translateY(-14px)'},{transform:'none'}],420,{delay:i*50})});
  R.ende({sieg:true,titel:A.tag?'Alles sortiert!':'Level '+n+' geschafft!',text:'',werte:[['Züge',S.h.length]],punkte:A.tag?130:50+X.farben(n)*8,weiter:A.tag?['Weiter mit Level '+level(),function(){R.neu('l')}]:['Level '+level(),function(){R.neu('l')}]});
}
window.addEventListener('resize',function(){if(box&&S)setTimeout(mass,80)});
})();
