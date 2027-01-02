/* Kistenschieber: alle Kisten auf die Ziele schieben. Level kommen aus kisten-level.js, rückwärts vom Ziel aus gebaut */
var Kisten=(function(){
function lies(t){var z=t.split('/'),b=Math.max.apply(null,z.map(function(r){return r.length})),h=z.length,w=[],ziel=[],k=[],s=0;z.forEach(function(r,y){for(var x=0;x<b;x++){var c=r[x]||'#',i=y*b+x;w[i]=c==='#'?1:0;if('.*+'.indexOf(c)>=0)ziel.push(i);if('$*'.indexOf(c)>=0)k.push(i);if('@+'.indexOf(c)>=0)s=i}});return{b:b,h:h,w:w,ziel:ziel,k:k,s:s}}
/* Felder, die der Schieber erreicht, mit Vorgänger */
function wege(p,s,k){var v={},q=[s],i=0,d=[1,-1,p.b,-p.b];v[s]=-1;var voll={};k.forEach(function(x){voll[x]=1});while(i<q.length){var a=q[i++];d.forEach(function(e){var n=a+e;if(p.w[n]||voll[n]||v[n]!==undefined)return;v[n]=a;q.push(n)})}return v}
/* wie viele Schübe eine Kiste allein bis zum nächsten Ziel braucht */
function weiten(p){var w={},q=p.ziel.slice(),i=0,d=[1,-1,p.b,-p.b];q.forEach(function(x){w[x]=0});while(i<q.length){var a=q[i++];d.forEach(function(e){var n=a+e;if(p.w[n]||p.w[n+e]||n+e<0||p.w[n+e]===undefined||w[n]!==undefined)return;w[n]=w[a]+1;q.push(n)})}return w}
function kleinst(v){var m=1e9;for(var x in v)if(+x<m)m=+x;return m}
/* sucht den Weg zum Ziel: Liste aus [Kiste, Richtung] oder null */
function loese(p,s,k,grenze){
  var W=weiten(p),d=[1,-1,p.b,-p.b],topf=[],war={},n=0,ziel={};p.ziel.forEach(function(x){ziel[x]=1});
  function h(k){var s=0;for(var i=0;i<k.length;i++){if(W[k[i]]===undefined)return-1;s+=W[k[i]]}return s}
  function rein(z){(topf[z.f]=topf[z.f]||[]).push(z)}
  var h0=h(k);if(h0<0)return null;rein({s:s,k:k.slice().sort(function(a,b){return a-b}),f:h0*2,g:0,v:null});
  for(var f=0;f<topf.length;f++)while(topf[f]&&topf[f].length){
    var z=topf[f].pop();if(z.k.every(function(x){return ziel[x]})){var l=[];for(;z.v;z=z.v)l.push(z.m);return l.reverse()}
    var v=wege(p,z.s,z.k),key=kleinst(v)+':'+z.k.join();if(war[key])continue;war[key]=1;if(++n>grenze)return null;
    for(var i=0;i<z.k.length;i++)for(var j=0;j<4;j++){var a=z.k[i],e=d[j],t=a+e;if(v[a-e]===undefined||p.w[t]||z.k.indexOf(t)>=0||W[t]===undefined)continue;
      var k2=z.k.slice();k2[i]=t;k2.sort(function(x,y){return x-y});
      /* vier im Block und nicht alle am Ziel: festgefahren */
      if(!ziel[t]&&block(p,t,k2))continue;
      var hh=h(k2);rein({s:a,k:k2,g:z.g+1,f:Math.max(f,z.g+1+hh*2),v:z,m:[a,e]})}
  }
  return null;
}
function block(p,t,k){var b=p.b;return[[1,b],[-1,b],[1,-b],[-1,-b]].some(function(q){return[q[0],q[1],q[0]+q[1]].every(function(e){return p.w[t+e]||k.indexOf(t+e)>=0})})}
return{lies:lies,wege:wege,weiten:weiten,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Kisten;else(function(){
var R=Raetsel,G=R.G,K=Kisten,Z=40,KI=[],mann,blick=1;
function kiste(){return'<rect x="4" y="6" width="32" height="32" rx="4" fill="#0005"/><rect class="kr" x="4" y="4" width="32" height="32" rx="4" fill="url(#kHolz)"/><path d="M9 9H31V31H9Z" fill="#0000001c"/><path d="M10 30L30 10" stroke="#7a4516" stroke-width="6.500"/><path d="M10 30L30 10" stroke="#d99a55" stroke-width="4.500"/><path d="M4 11.500H36M4 28.500H36" stroke="#7a4516" stroke-width="1" opacity=".55"/><rect x="4.700" y="4.700" width="30.600" height="30.600" rx="3.500" fill="none" stroke="#ffe0ae" stroke-opacity=".7" stroke-width="1.200"/>'+[[8,8],[32,8],[8,32],[32,32]].map(function(p){return'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.300" fill="#5a300c"/>'}).join('')+'<g class="ja"><circle cx="20" cy="20" r="9.500" fill="#23804f" stroke="#fff" stroke-width="2"/><path d="M15.500 20.500l3.200 3.200 6-7" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></g>'}
function figur(){return'<ellipse cx="20" cy="35" rx="11" ry="3.500" fill="#0004"/><g class="mk"><path d="M9 34C9 23 14 21 20 21S31 23 31 34Z" fill="#2f7be0"/><path d="M15 21.500L16.500 34H23.500L25 21.500" fill="#f5bd1f"/><circle cx="20" cy="14.500" r="8.500" fill="#f2c39b"/><path d="M11 13.500A9 9 0 0 1 29 13.500Z" fill="#f5bd1f"/><rect x="9.500" y="12" width="21" height="3" rx="1.500" fill="#d99c10"/><g class="au"><circle cx="17" cy="17.500" r="1.400" fill="#2a1a10"/><circle cx="23" cy="17.500" r="1.400" fill="#2a1a10"/></g></g>'}
document.head.insertAdjacentHTML('beforeend','<style>.rt-kisten .kz{transition:transform .13s linear}.kz .ja{opacity:0;transform:scale(.3);transform-origin:20px 20px;transition:opacity .2s,transform .35s var(--feder)}.kz.da .ja{opacity:1;transform:none}.rt-kisten .au{transition:transform .15s var(--feder)}</style>');
function ort(i){return'translate('+i%G.p.b*Z+'px,'+Math.floor(i/G.p.b)*Z+'px)'}
var lauf=null;
function schritt(dx,dy){
  var p=G.p,st=G.st,e=dx+dy*p.b,n=st.s+e,i=st.k.indexOf(n);blick=dx||blick;mann.querySelector('.au').style.transform='translate('+dx*3+'px,'+dy*2+'px)';
  if(p.w[n])return false;
  if(i>=0){var t=n+e;if(p.w[t]||st.k.indexOf(t)>=0){Ton.spiel('tick',{laut:.4});return false}G.zug(function(s){s.k[i]=t;s.s=n});Ton.spiel(p.ziel.indexOf(t)>=0?'gut':'plopp',{laut:.5});return true}
  /* Laufen allein zählt nicht als Zug */
  st.s=n;G.male();G.sicher();return true;
}
function geh(l,dann){clearInterval(lauf);if(!l.length){if(dann)dann();return}var p=G.p;lauf=setInterval(function(){if(G.p!==p){clearInterval(lauf);return}var d=l.shift();if(!d||!G.darf()){clearInterval(lauf);if(!d&&dann)dann();return}G.st.s=d;G.male();if(!l.length){clearInterval(lauf);G.sicher();if(dann)dann()}},70)}
function weg(v,z){var l=[];for(var a=z;v[a]!==-1;a=v[a])l.push(a);return l.reverse()}
R.level({id:'kisten',name:'Kistenschieber',satz:'Schieb jede Kiste auf ein Ziel. Ziehen geht nicht, also denk voraus.',
  neu:function(n){return K.lies(R.zeile(LEVEL,n))},start:function(p){return{s:p.s,k:p.k.slice()}},
  groesse:function(n){var k=K.lies(R.zeile(LEVEL,n)).k.length;return k===1?'eine Kiste':k+' Kisten'},
  bau:function(p){
    G.svg(p.b*Z,p.h*Z,1.55);var h='<defs><linearGradient id="kHolz" x2="0" y2="1"><stop stop-color="#e0a45f"/><stop offset="1" stop-color="#b0712f"/></linearGradient><linearGradient id="kWand" x2="0" y2="1"><stop stop-color="#8d94a8"/><stop offset="1" stop-color="#5d6478"/></linearGradient></defs>',v=K.wege(p,p.s,[]);
    for(var i=0;i<p.b*p.h;i++){var x=i%p.b*Z,y=Math.floor(i/p.b)*Z;
      if(v[i]!==undefined)h+='<rect x="'+(x-.3)+'" y="'+(y-.3)+'" width="40.600" height="40.600" fill="'+((i%p.b+Math.floor(i/p.b))%2?'#efe0bf':'#f7ecd3')+'"/>';}
    for(i=0;i<p.b*p.h;i++){x=i%p.b*Z;y=Math.floor(i/p.b)*Z;if(!p.w[i])continue;
      var nah=[-1,1,-p.b,p.b,-p.b-1,-p.b+1,p.b-1,p.b+1].some(function(e){var j=i+e;return v[j]!==undefined&&Math.abs(j%p.b-i%p.b)<2});if(!nah)continue;
      h+='<rect x="'+(x+.5)+'" y="'+(y+1)+'" width="39" height="42" rx="6" fill="#343a4a"/><rect x="'+(x+.5)+'" y="'+(y-1)+'" width="39" height="38" rx="6" fill="url(#kWand)"/><path d="M'+(x+5)+' '+(y+1.5)+'H'+(x+35)+'" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/><path d="M'+(x+4)+' '+(y+18)+'H'+(x+36)+'M'+(x+20)+' '+(y+4)+'V'+(y+18)+'M'+(x+12)+' '+(y+18)+'V'+(y+34)+'M'+(x+28)+' '+(y+18)+'V'+(y+34)+'" stroke="#3b4256" stroke-opacity=".45" stroke-width="1.500"/>'}
    p.ziel.forEach(function(i){var x=i%p.b*Z+20,y=Math.floor(i/p.b)*Z+20;h+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="#d8324a" opacity=".16"/><circle cx="'+x+'" cy="'+y+'" r="11.500" fill="none" stroke="#d8324a" stroke-width="3" stroke-dasharray="6 3.030"/><circle cx="'+x+'" cy="'+y+'" r="4.500" fill="#d8324a"/>'});
    G.fest.innerHTML=h;KI=p.k.map(function(){var g=G.el(kiste());g.setAttribute('class','kz');return g});mann=G.el(figur());mann.setAttribute('class','kz');
    G.wisch(function(dx,dy){clearInterval(lauf);schritt(dx,dy)},function(x,y){
      x=Math.floor(x/Z);y=Math.floor(y/Z);if(x<0||y<0||x>=p.b||y>=p.h)return;var z=y*p.b+x,st=G.st,e=z-st.s;
      if(st.k.indexOf(z)>=0){var dx=x-st.s%p.b,dy=y-Math.floor(st.s/p.b);if(Math.abs(dx)+Math.abs(dy)===1)schritt(dx,dy);else R.sage('Stell dich neben die Kiste und wisch');return}
      var v=K.wege(p,st.s,st.k);if(v[z]!==undefined)geh(weg(v,z))},30)},
  rueck:function(){clearInterval(lauf)},neustart:function(){clearInterval(lauf)},
  male:function(st,p){KI.forEach(function(g,i){g.style.transform=ort(st.k[i]);g.classList.toggle('da',p.ziel.indexOf(st.k[i])>=0)});mann.style.transform=ort(st.s)},
  fertig:function(p,st){return st.k.every(function(x){return p.ziel.indexOf(x)>=0})},
  info:function(st,p,S){return[['Kisten',st.k.filter(function(x){return p.ziel.indexOf(x)>=0}).length+'/'+st.k.length],['Schübe',S.z]]},werte:function(st,p,S){return[['Schübe',S.z]]},
  tipp:function(p,st){clearInterval(lauf);R.sage('Ich denke nach …');setTimeout(function(){if(G.p!==p||!G.darf())return;var l=K.loese(p,st.s,st.k,500000);if(!l){R.sage('Von hier geht es nicht mehr auf. Geh zurück',true);return}var m=l[0];R.sage('So geht es weiter');geh(weg(K.wege(p,st.s,st.k),m[0]-m[1]),function(){var e=m[1];schritt(Math.abs(e)===1?e:0,Math.abs(e)===1?0:e/p.b)})},60)}
});
})();
