/* Ein Strich: vom Start durch alle Zahlen der Reihe nach, jedes Feld genau einmal. Zeile: b,h,Start|Weg aus r l u o|Stellen der Zahlen|Wände */
var Strich=(function(){
function lies(t){var a=t.split('|'),k=a[0].split(',').map(Number),b=k[0],h=k[1],w=[k[2]],W={};a[1].split('').forEach(function(c){var i=w[w.length-1];w.push(i+{r:1,l:-1,u:b,o:-b}[c])});(a[3]?a[3].split(','):[]).forEach(function(s){var i=parseInt(s,10),j=/r/.test(s)?i+1:i+b;W[i+'-'+j]=1;W[j+'-'+i]=1});return{b:b,h:h,l:w,z:a[2].split(',').map(function(i){return w[+i]}),w:W}}
function nach(p,i){var x=i%p.b,l=[];if(x)l.push(i-1);if(x<p.b-1)l.push(i+1);if(i>=p.b)l.push(i-p.b);if(i<p.b*(p.h-1))l.push(i+p.b);return l.filter(function(j){return!p.w[i+'-'+j]})}
/* zählt Wege bis max, null wenn es zu lange dauert */
function loese(p,max,grenze){var N=p.b*p.h,nr=new Array(N).fill(0),war=new Array(N).fill(0),l=[],w=[p.z[0]],k=0,nb=[];p.z.forEach(function(i,n){nr[i]=n+1});for(var i=0;i<N;i++)nb.push(nach(p,i));war[p.z[0]]=1;var ziel=p.z[p.z.length-1];
  function geht(a){/* Rest hängt zusammen, höchstens ein Sackgassenfeld außer dem Ziel */var s=[a],da={},n=0;da[a]=1;while(s.length){var c=s.pop(),frei=0;nb[c].forEach(function(j){if(j===a)frei++;if(war[j])return;frei++;if(!da[j]){da[j]=1;s.push(j);n++}});if(c!==a&&frei<2&&c!==ziel)return false}return n===N-w.length}
  (function t(a,d){if(l.length>=max||k>grenze)return;k++;if(w.length===N){if(a===ziel)l.push(w.slice());return}if(!geht(a))return;for(var q=0;q<nb[a].length;q++){var j=nb[a][q];if(war[j]||nr[j]&&nr[j]!==d+1||j===ziel&&w.length<N-1)continue;war[j]=1;w.push(j);t(j,nr[j]||d);w.pop();war[j]=0}})(p.z[0],1);
  return k>grenze?null:l}
return{lies:lies,nach:nach,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Strich;else(function(){
var R=Raetsel,G=R.G,X=Strich,Z=40,LI,FE=[],ZA=[],kopf,an=false,neu=false;
function mitte(i){return[i%G.p.b*Z+28,Math.floor(i/G.p.b)*Z+28]}
document.head.insertAdjacentHTML('beforeend','<style>.sf{transition:fill-opacity .2s}.sz{transition:transform .25s var(--schwung);transform-box:fill-box;transform-origin:center}.sz circle{transition:fill .2s}.sz.an circle.in{fill:#fff}.sz.an text{fill:#a81f38}.sz.dran{animation:sz 1.1s ease-in-out infinite alternate}@keyframes sz{to{transform:scale(1.14)}}@media(prefers-reduced-motion:reduce){.sz.dran{animation:none}}</style>');
function feld(x,y){var a=Math.floor((x-8)/Z),b=Math.floor((y-8)/Z);return a<0||b<0||a>=G.p.b||b>=G.p.h?-1:b*G.p.b+a}
function aendere(f){G.zug(f,!neu);neu=false}
function dran(st,p){var n=0;st.forEach(function(i){if(i===p.z[n])n++});return n}
function hin(j){var p=G.p,st=G.st,a=st[st.length-1];if(a===j)return true;var k=st.indexOf(j);if(k>=0){aendere(function(s){s.length=k+1});return true}if(X.nach(p,a).indexOf(j)<0)return false;var z=p.z.indexOf(j);if(z>=0&&z!==dran(st,p))return false;
  aendere(function(s){s.push(j)});Ton.spiel(z>=0?'plopp':'tick',{laut:z>=0?.5:.15});return true}
R.level({id:'strich',name:'Ein Strich',satz:'Zieh einen einzigen Strich von Zahl zu Zahl, der durch jedes Feld genau einmal geht.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){var p=X.lies(R.zeile(LEVEL,n));return p.b+' mal '+p.h},start:function(p){return[p.z[0]]},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z,i;G.svg(B+16,H+18,1.75);var h='<defs><linearGradient id="stri" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+B+'" y2="'+H+'"><stop stop-color="#ff8a3d"/><stop offset=".5" stop-color="#e0303f"/><stop offset="1" stop-color="#a3318f"/></linearGradient></defs>'+G.rahmen(8,8,B,H);
    for(i=1;i<p.b;i++)h+='<path d="M'+(8+i*Z)+' 8v'+H+'" stroke="#c9b08a" stroke-width=".9"/>';for(i=1;i<p.h;i++)h+='<path d="M8 '+(8+i*Z)+'h'+B+'" stroke="#c9b08a" stroke-width=".9"/>';G.fest.innerHTML=h;
    var e=G.el('');FE=[];for(i=0;i<p.b*p.h;i++){e.insertAdjacentHTML('beforeend','<rect class="sf" x="'+(8+i%p.b*Z)+'" y="'+(8+Math.floor(i/p.b)*Z)+'" width="40" height="40" fill="#f07a5a" fill-opacity="0"/>');FE.push(e.lastChild)}
    LI=G.el('<path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2)"/><path fill="none" stroke="url(#stri)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(-3 -3)"/>');
    var d='';Object.keys(p.w).forEach(function(k){var a=k.split('-').map(Number);if(a[0]>a[1])return;var x=8+a[1]%p.b*Z,y=8+Math.floor(a[1]/p.b)*Z;d+=a[1]===a[0]+1?'M'+x+' '+(y+1)+'v38':'M'+(x+1)+' '+y+'h38'});G.el('<path d="'+d+'" stroke="#3a2415" stroke-width="6" stroke-linecap="round"/>');
    kopf=G.el('<circle r="5" fill="#fff"/>');
    ZA=p.z.map(function(i,n){var m=mitte(i),g=G.el('<g class="sz"><circle cx="'+m[0]+'" cy="'+(m[1]+1.5)+'" r="13.500" fill="#0004"/><circle class="in" cx="'+m[0]+'" cy="'+m[1]+'" r="13.500" fill="#26324a"/>'+G.tx(m[0],m[1]+.5,n+1,n>8?14:16,'#fff')+'</g>');return g.firstChild});
    G.finger({runter:function(x,y){var i=feld(x,y);if(i<0)return false;neu=true;var k=G.st.indexOf(i);if(k>=0){an=true;if(k<G.st.length-1)aendere(function(s){s.length=k+1})}else an=hin(i);if(!an)return false},
      zieh:function(x,y){if(!an)return;var j=feld(x,y),b=p.b;if(j<0)return;for(var m=0;m<20;m++){var a=G.st[G.st.length-1];if(a===j)return;if(G.st.indexOf(j)>=0){hin(j);return}var dx=j%b-a%b,dy=Math.floor(j/b)-Math.floor(a/b),n1=a+Math.sign(dx),n2=a+Math.sign(dy)*b;if(Math.abs(dx)>=Math.abs(dy)?!(hin(n1)||dy&&hin(n2)):!(hin(n2)||dx&&hin(n1)))return;if(!G.darf())return}},
      hoch:function(){an=false;if(G.st[G.st.length-1]===p.z[p.z.length-1]&&G.st.length<p.b*p.h)R.sage('Noch '+(p.b*p.h-G.st.length)+' Felder sind leer')}})},
  male:function(st,p){var d='M'+st.map(function(i){return mitte(i).join(' ')}).join('L')+(st.length<2?'h.01':''),f={};st.forEach(function(i){f[i]=1});[].forEach.call(LI.children,function(l){l.setAttribute('d',d)});FE.forEach(function(r,i){r.setAttribute('fill-opacity',f[i]?.28:0)});var n=dran(st,p);ZA.forEach(function(g,i){g.setAttribute('class','sz'+(f[p.z[i]]?' an':'')+(i===n?' dran':''))});var m=mitte(st[st.length-1]);kopf.setAttribute('transform','translate('+m[0]+' '+m[1]+')')},
  fertig:function(p,st){return st.length===p.b*p.h&&st[st.length-1]===p.z[p.z.length-1]},
  info:function(st,p){return[['Zahl',dran(st,p)+'/'+p.z.length],['Felder',st.length+'/'+p.b*p.h]]},werte:function(){return[]},
  tipp:function(p,st){var k=0;while(k<st.length&&st[k]===p.l[k])k++;if(k<st.length){R.sage('Bis hierhin war es richtig');G.zug(function(s){s.length=k});return}var e=Math.min(p.l.length,k+3);R.sage('So geht es weiter');G.zug(function(s){for(;k<e;k++)s.push(p.l[k])})}
});
})();
