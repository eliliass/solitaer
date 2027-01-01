/* Farbfäden: gleiche Punkte verbinden, ohne dass sich Fäden kreuzen, und jedes Feld füllen. Zeile: Reihen mit / getrennt, ein Buchstabe je Faden */
var Faeden=(function(){
function lies(t){var z=t.split('/'),b=z[0].length,h=z.length,f=z.join('').split('').map(function(c){return parseInt(c,36)-10}),n=Math.max.apply(null,f)+1,W=[];
  function nb(i){var l=[];if(i%b)l.push(i-1);if(i%b<b-1)l.push(i+1);if(i>=b)l.push(i-b);if(i<b*(h-1))l.push(i+b);return l}
  for(var c=0;c<n;c++){var s=-1;f.forEach(function(v,i){if(v===c&&s<0&&nb(i).filter(function(j){return f[j]===c}).length===1)s=i});var w=[s],vor=-1;for(;;){var k=nb(w[w.length-1]).filter(function(j){return f[j]===c&&j!==vor})[0];if(k===undefined)break;vor=w[w.length-1];w.push(k)}W.push(w)}
  return{b:b,h:h,n:n,W:W}}
return{lies:lies};
})();
if(typeof module!=='undefined')module.exports=Faeden;else(function(){
var R=Raetsel,G=R.G,X=Faeden,Z=40,WG=[],PU=[],FE=[],zieh=-1,neu=false;
function farbe(c){return R.FARBEN[c%12]}
function mitte(i){return[i%G.p.b*Z+28,Math.floor(i/G.p.b)*Z+28]}
document.head.insertAdjacentHTML('beforeend','<style>.fp{transition:transform .25s var(--schwung);transform-box:fill-box;transform-origin:center}.fp.zu{transform:scale(1.13)}.ff{transition:fill-opacity .25s}</style>');
function ende(c,i){var w=G.p.W[c];return i===w[0]||i===w[w.length-1]}
function komplett(c,st){var w=st[c];return w.length>1&&ende(c,w[0])&&ende(c,w[w.length-1])}
function aendere(f){G.zug(f,!neu);neu=false}
function hin(j){/* Faden zieh bis Feld j verlängern */
  var c=zieh,st=G.st,w=st[c],a=w[w.length-1],b=G.p.b;if(a===j)return true;
  var k=w.indexOf(j);if(k>=0){aendere(function(s){s[c].length=k+1});return true}
  if(w.length>1&&ende(c,a))return false;
  if(Math.abs(a%b-j%b)+Math.abs(Math.floor(a/b)-Math.floor(j/b))!==1)return false;
  for(var d=0;d<G.p.n;d++)if(d!==c&&ende(d,j))return false;
  aendere(function(s){for(var d=0;d<s.length;d++)if(d!==c){var q=s[d].indexOf(j);if(q>=0)s[d].length=q}s[c].push(j)});
  if(komplett(c,G.st)){Ton.spiel('plopp',{laut:.6});R.brumm(12)}else Ton.spiel('tick',{laut:.18});return true}
function feld(x,y){var a=Math.floor((x-8)/Z),b=Math.floor((y-8)/Z);return a<0||b<0||a>=G.p.b||b>=G.p.h?-1:b*G.p.b+a}
R.level({id:'faeden',name:'Farbfäden',satz:'Verbinde gleiche Punkte. Kein Faden kreuzt einen anderen und kein Feld bleibt leer.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){var p=X.lies(R.zeile(LEVEL,n));return p.b+' mal '+p.h+', '+p.n+' Farben'},start:function(p){return p.W.map(function(){return[]})},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z;zieh=-1;G.svg(B+16,H+18,1.7);var h=G.rahmen(8,8,B,H,'#241b2b'),i;for(i=0;i<p.b*p.h;i++)h+='<rect x="'+(9.5+i%p.b*Z)+'" y="'+(9.5+Math.floor(i/p.b)*Z)+'" width="37" height="37" rx="7" fill="#372b42"/>';G.fest.innerHTML=h;
    var e=G.el('');FE=[];for(i=0;i<p.b*p.h;i++){e.insertAdjacentHTML('beforeend','<rect class="ff" x="'+(9.5+i%p.b*Z)+'" y="'+(9.5+Math.floor(i/p.b)*Z)+'" width="37" height="37" rx="7" fill="#fff" fill-opacity="0"/>');FE.push(e.lastChild)}
    WG=p.W.map(function(w,c){return G.el('<path fill="none" stroke="#000" stroke-opacity=".3" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2)"/><path fill="none" stroke="'+farbe(c)+'" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2 -2.500)"/>')});
    PU=p.W.map(function(w,c){return G.el([w[0],w[w.length-1]].map(function(i){var m=mitte(i);return'<g class="fp"><circle cx="'+m[0]+'" cy="'+(m[1]+2)+'" r="13" fill="#0006"/><circle cx="'+m[0]+'" cy="'+m[1]+'" r="13" fill="'+farbe(c)+'"/><circle cx="'+m[0]+'" cy="'+m[1]+'" r="13" fill="url(#gKugel)"/></g>'}).join(''))});
    G.finger({runter:function(x,y){var i=feld(x,y);if(i<0)return false;zieh=-1;neu=true;for(var c=0;c<p.n;c++)if(ende(c,i)){zieh=c;if(G.st[c].length!==1||G.st[c][0]!==i)aendere(function(s){s[c]=[i]});return}
        for(c=0;c<p.n;c++){var k=G.st[c].indexOf(i);if(k>=0){zieh=c;if(k<G.st[c].length-1)aendere(function(s){s[c].length=k+1});return}}return false},
      zieh:function(x,y){if(zieh<0)return;var j=feld(x,y);if(j<0)return;var b=p.b;for(var m=0;m<30;m++){var w=G.st[zieh],a=w[w.length-1];if(a===j)return;if(w.indexOf(j)>=0){hin(j);return}var dx=j%b-a%b,dy=Math.floor(j/b)-Math.floor(a/b),n1=a+Math.sign(dx),n2=a+Math.sign(dy)*b;if(Math.abs(dx)>=Math.abs(dy)?!(hin(n1)||dy&&hin(n2)):!(hin(n2)||dx&&hin(n1)))return;if(zieh<0||!G.darf())return}},
      hoch:function(){zieh=-1;var st=G.st,leer=p.b*p.h-st.reduce(function(a,w){return a+w.length},0);if(leer&&st.every(function(w,c){return komplett(c,st)}))R.sage(leer===1?'Ein Feld ist noch leer':'Noch '+leer+' Felder sind leer')}})},
  male:function(st,p){var f={};st.forEach(function(w,c){var d=w.length>1?'M'+w.map(function(i){return mitte(i).join(' ')}).join('L'):'',l=WG[c].children;for(var k=0;k<3;k++)l[k].setAttribute('d',d);[].forEach.call(PU[c].children,function(g){g.classList.toggle('zu',komplett(c,st))});w.forEach(function(i){f[i]=c})});FE.forEach(function(r,i){if(f[i]===undefined)r.setAttribute('fill-opacity',0);else{r.setAttribute('fill',farbe(f[i]));r.setAttribute('fill-opacity',.3)}})},
  fertig:function(p,st){return st.every(function(w,c){return komplett(c,st)})&&st.reduce(function(a,w){return a+w.length},0)===p.b*p.h},
  info:function(st,p){return[['Fäden',st.filter(function(w,c){return komplett(c,st)}).length+'/'+p.n],['Gefüllt',Math.round(st.reduce(function(a,w){return a+w.length},0)/p.b/p.h*100)+' %']]},werte:function(){return[]},
  tipp:function(p,st){var b=-1;p.W.forEach(function(w,c){var q=st[c].join(),r=w.join(),u=w.slice().reverse().join();if(q!==r&&q!==u&&(b<0||w.length<p.W[b].length))b=c});if(b<0)return;R.sage('So läuft dieser Faden');G.zug(function(s){p.W[b].forEach(function(i){s.forEach(function(w,d){if(d!==b){var k=w.indexOf(i);if(k>=0)w.length=k}})});s[b]=p.W[b].slice()})}
});
})();
