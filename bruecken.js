/* Brücken: Inseln mit ein oder zwei Brücken verbinden, bis jede Zahl stimmt und alles zusammenhängt. Zeile: Reihen mit / getrennt */
var Bruecken=(function(){
function lies(t){var z=t.split('/'),b=z[0].length,h=z.length,I=[],o={},E=[];z.forEach(function(r,y){r.split('').forEach(function(c,x){if(c!=='.'){o[y*b+x]=I.length;I.push({x:x,y:y,n:+c,e:[]})}})});
  I.forEach(function(a,i){for(var x=a.x+1;x<b;x++){var j=o[a.y*b+x];if(j!==undefined){E.push({a:i,b:j,q:true});break}}for(var y=a.y+1;y<h;y++){j=o[y*b+a.x];if(j!==undefined){E.push({a:i,b:j,q:false});break}}});
  E.forEach(function(e,k){e.k=[];I[e.a].e.push(k);I[e.b].e.push(k)});
  E.forEach(function(e,k){if(!e.q)return;E.forEach(function(f,m){if(f.q)return;var A=I[e.a],B=I[e.b],C=I[f.a],D=I[f.b];if(C.x>A.x&&C.x<B.x&&C.y<A.y&&D.y>A.y){e.k.push(m);f.k.push(k)}})});
  return{b:b,h:h,I:I,E:E}}
function eins(p,v){/* hängt alles über v>0 zusammen? */var s=[0],w={0:1},n=1;while(s.length){var i=s.pop();p.I[i].e.forEach(function(k){if(!v[k])return;var e=p.E[k],j=e.a===i?e.b:e.a;if(!w[j]){w[j]=1;n++;s.push(j)}})}return n===p.I.length}
function loese(p,max){
  var l=[],kn=0;
  function folge(lo,hi){var los=true;while(los){los=false;
    for(var i=0;i<p.I.length;i++){var t=p.I[i],a=0,b=0,j,k;for(j=0;j<t.e.length;j++){a+=lo[t.e[j]];b+=hi[t.e[j]]}if(a>t.n||b<t.n)return false;
      for(j=0;j<t.e.length;j++){k=t.e[j];var x=Math.max(lo[k],t.n-(b-hi[k])),y=Math.min(hi[k],t.n-(a-lo[k]));if(x>y)return false;if(x>lo[k]||y<hi[k]){a+=x-lo[k];b-=hi[k]-y;lo[k]=x;hi[k]=y;los=true}}}
    for(k=0;k<p.E.length;k++)if(lo[k])for(j=0;j<p.E[k].k.length;j++){var m=p.E[k].k[j];if(lo[m])return false;if(hi[m]){hi[m]=0;los=true}}}
    if(!eins(p,hi))return false;
    /* fertige Gruppe ohne Anschluss an den Rest */
    for(i=0;i<p.I.length;i++){var s=[i],w={},n=1,offen=false;w[i]=1;while(s.length&&!offen){var c=s.pop();p.I[c].e.forEach(function(k){if(hi[k]>lo[k])offen=true;if(lo[k]){var e=p.E[k],j=e.a===c?e.b:e.a;if(!w[j]){w[j]=1;n++;s.push(j)}}})}if(!offen&&n<p.I.length)return false;if(i>3)break}
    return true}
  (function t(lo,hi){if(l.length>=max||++kn>3000)return;if(!folge(lo,hi))return;var k=-1;for(var i=0;i<lo.length;i++)if(lo[i]<hi[i]&&(k<0||hi[i]-lo[i]<hi[k]-lo[k]))k=i;if(k<0){if(eins(p,lo))l.push(lo);return}for(var v=hi[k];v>=lo[k];v--){var a=lo.slice(),b=hi.slice();a[k]=b[k]=v;t(a,b)}})(p.E.map(function(){return 0}),p.E.map(function(e){return Math.min(2,p.I[e.a].n,p.I[e.b].n)}));
  l.k=kn;return l}
return{lies:lies,loese:loese,eins:eins};
})();
if(typeof module!=='undefined')module.exports=Bruecken;else(function(){
var R=Raetsel,G=R.G,X=Bruecken,Z=40,BR=[],IN=[],von=-1,spur;
document.head.insertAdjacentHTML('beforeend','<style>.br g{opacity:0;transition:opacity .18s}.br.v1 .b1,.br.v2 .b2{opacity:1}.br.tip{animation:brt .5s 3 alternate}@keyframes brt{to{opacity:.35}}.in .zu{opacity:0;transition:opacity .25s}.in.voll .zu{opacity:1}.in .vi{opacity:0}.in.viel .vi{opacity:1}.in.an circle.ri{stroke:#ffe27a;stroke-width:4}</style>');
function steg(x1,y1,x2,y2){var q=y1===y2,l=q?x2-x1:y2-y1,h='<rect x="0" y="-3.500" width="'+l+'" height="9" fill="#0b3a5c" opacity=".35"/><rect x="0" y="-4" width="'+l+'" height="8" rx="1.500" fill="#c98d52"/>';for(var i=5;i<l;i+=7)h+='<path d="M'+i+' -4v8" stroke="#8a5426" stroke-width="1.300"/>';return'<g style="opacity:1" transform="translate('+x1+' '+y1+')'+(q?'':' rotate(90)')+'">'+h+'<path d="M0 -4H'+l+'M0 4H'+l+'" stroke="#7a4516" stroke-width="1.600"/></g>'}
function nah(x,y,r){var b=-1,w=r||27;G.p.I.forEach(function(i,k){var d=Math.hypot(i.x*Z+30-x,i.y*Z+30-y);if(d<w){w=d;b=k}});return b}
function dreh(k,setz){var p=G.p,st=G.st;if(!st[k]&&p.E[k].k.some(function(m){return st[m]})){R.sage('Brücken dürfen sich nicht kreuzen');Ton.spiel('schade',{laut:.3});return}G.zug(function(s){s[k]=setz===undefined?(s[k]+1)%3:setz});Ton.spiel('plopp',{laut:.45})}
function kante(a,x,y){/* Nachbar in Richtung des Fingers */var p=G.p,I=p.I[a],dx=x-(I.x*Z+30),dy=y-(I.y*Z+30),q=Math.abs(dx)>Math.abs(dy),b=-1;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return-1;I.e.forEach(function(k){var e=p.E[k],j=p.I[e.a===a?e.b:e.a];if(e.q===q&&(q?(j.x-I.x)*dx:(j.y-I.y)*dy)>0)b=k});return b}
R.level({id:'bruecken',name:'Brücken',satz:'Verbinde alle Inseln. Die Zahl sagt, wie viele Brücken dort ankommen.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){return X.lies(R.zeile(LEVEL,n)).I.length+' Inseln'},start:function(p){return p.E.map(function(){return 0})},
  bau:function(p){
    var W=p.b*Z+20,H=p.h*Z+20;G.svg(W,H,1.5);var h='<defs><linearGradient id="meer" x2="0" y2="1"><stop stop-color="#3aa7c9"/><stop offset="1" stop-color="#1b6f9c"/></linearGradient><radialGradient id="sand" cx=".4" cy=".3" r=".8"><stop stop-color="#fff3d1"/><stop offset=".7" stop-color="#f3d99b"/><stop offset="1" stop-color="#d9b56a"/></radialGradient></defs><rect y="5" width="'+W+'" height="'+H+'" rx="18" fill="#0005"/><rect width="'+W+'" height="'+H+'" rx="18" fill="url(#meer)"/><rect x="1" y="1" width="'+(W-2)+'" height="'+(H-2)+'" rx="17" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.500"/>';
    for(var y=0;y<p.h;y++)for(var x=0;x<p.b;x++)if((x*5+y*3)%4===0)h+='<path d="M'+(x*Z+20)+' '+(y*Z+34)+'q4 -4 8 0t8 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>';
    G.fest.innerHTML=h;
    BR=p.E.map(function(e){var a=p.I[e.a],b=p.I[e.b],x1=a.x*Z+30,y1=a.y*Z+30,x2=b.x*Z+30,y2=b.y*Z+30;return G.el('<g class="b1">'+steg(x1,y1,x2,y2)+'</g><g class="b2">'+(e.q?steg(x1,y1-6,x2,y2-6)+steg(x1,y1+6,x2,y2+6):steg(x1-6,y1,x2-6,y2)+steg(x1+6,y1,x2+6,y2))+'</g>')});
    spur=G.el('');
    IN=p.I.map(function(i){var x=i.x*Z+30,y=i.y*Z+30,g=G.el('<ellipse cx="'+x+'" cy="'+(y+3)+'" rx="18" ry="17" fill="#0b3a5c" opacity=".4"/><circle cx="'+x+'" cy="'+y+'" r="17.500" fill="#9fe0e8" opacity=".55"/><circle class="ri" cx="'+x+'" cy="'+y+'" r="15" fill="url(#sand)" stroke="#fffdf2" stroke-width="1.500"/><circle class="zu" cx="'+x+'" cy="'+y+'" r="15" fill="#4fb477" stroke="#e5ffe9" stroke-width="1.500"/><circle class="vi" cx="'+x+'" cy="'+y+'" r="15" fill="#e0505c" stroke="#ffe3e3" stroke-width="1.500"/>'+G.tx(x,y+.5,i.n,18,'#3a2415'));return g});
    G.finger({runter:function(x,y){von=nah(x,y);if(von>=0)IN[von].classList.add('an')},
      zieh:function(x,y){if(von<0)return;var k=kante(von,x,y),I=p.I[von];if(k<0){spur.innerHTML='';return}var e=p.E[k],j=p.I[e.a===von?e.b:e.a];spur.innerHTML='<path d="M'+(I.x*Z+30)+' '+(I.y*Z+30)+'L'+(j.x*Z+30)+' '+(j.y*Z+30)+'" stroke="#ffe27a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9" opacity=".95"/>'},
      hoch:function(x,y,tipp){spur.innerHTML='';var v=von;von=-1;if(v>=0){IN[v].classList.remove('an');var k=kante(v,x,y);if(k>=0){dreh(k);return}if(!tipp)return;/* nur ein Nachbar: antippen reicht */if(p.I[v].e.length===1)dreh(p.I[v].e[0]);return}
        if(!tipp)return;var b=-1,w=15;p.E.forEach(function(e,i){var a=p.I[e.a],c=p.I[e.b],d=e.q?(x>a.x*Z+30&&x<c.x*Z+30?Math.abs(y-a.y*Z-30):99):(y>a.y*Z+30&&y<c.y*Z+30?Math.abs(x-a.x*Z-30):99);if(G.st[i])d-=8;if(d<w){w=d;b=i}});if(b>=0)dreh(b)}})},
  male:function(st,p){BR.forEach(function(g,k){g.setAttribute('class','br v'+st[k])});p.I.forEach(function(i,k){var s=i.e.reduce(function(a,e){return a+st[e]},0);IN[k].setAttribute('class','in'+(s===i.n?' voll':s>i.n?' viel':''))})},
  fertig:function(p,st){var gut=p.I.every(function(i){return i.e.reduce(function(a,e){return a+st[e]},0)===i.n});if(!gut)return false;if(X.eins(p,st))return true;R.sage('Alle Zahlen stimmen, aber es hängt noch nicht alles zusammen');return false},
  info:function(st,p){return[['Inseln',p.I.filter(function(i){return i.e.reduce(function(a,e){return a+st[e]},0)===i.n}).length+'/'+p.I.length]]},werte:function(){return[]},
  tipp:function(p,st){var l=X.loese(p,1)[0],b=-1,w=9;st.forEach(function(v,k){if(v>l[k])b=k});if(b>=0){R.sage(l[b]?'Hier ist es nur eine Brücke':'Diese Brücke gehört weg',true);dreh(b,l[b]);return}
    l.forEach(function(v,k){if(v<=st[k])return;var e=p.E[k],f=Math.min(p.I[e.a].e.length,p.I[e.b].e.length);if(f<w){w=f;b=k}});if(b<0)return;R.sage(l[b]===2?'Hier gehören zwei Brücken hin':'Hier gehört eine Brücke hin');
    /* was dort kreuzt, kann nur falsch sein und ist oben schon weg */dreh(b,l[b]);var g=BR[b];g.classList.add('tip');setTimeout(function(){g.classList.remove('tip')},1500)}
});
})();
