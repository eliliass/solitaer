/* Flächen: das Feld in Rechtecke teilen, jedes mit genau einer Zahl, die seine Größe nennt. Zeile: Reihen mit / getrennt, Zahl in Basis 36 */
var Flaechen=(function(){
function lies(t){var z=t.split('/'),b=z[0].length,h=z.length,Q=[];z.forEach(function(r,y){r.split('').forEach(function(c,x){if(c!=='.')Q.push({x:x,y:y,n:parseInt(c,36)})})});return{b:b,h:h,Q:Q}}
/* alle Rechtecke, die zu einer Zahl passen */
function moeglich(p){return p.Q.map(function(q,k){var l=[];for(var w=1;w<=Math.min(q.n,p.b);w++){if(q.n%w)continue;var h=q.n/w;if(h>p.h)continue;for(var x=Math.max(0,q.x-w+1);x<=Math.min(q.x,p.b-w);x++)for(var y=Math.max(0,q.y-h+1);y<=Math.min(q.y,p.h-h);y++)if(!p.Q.some(function(r,j){return j!==k&&r.x>=x&&r.x<x+w&&r.y>=y&&r.y<y+h}))l.push([x,y,w,h])}return l})}
function loese(p,max){var M=moeglich(p),f=new Array(p.b*p.h).fill(0),l=[],wer=[],k=0;
  function frei(r){for(var y=r[1];y<r[1]+r[3];y++)for(var x=r[0];x<r[0]+r[2];x++)if(f[y*p.b+x])return false;return true}
  function mal(r,v){for(var y=r[1];y<r[1]+r[3];y++)for(var x=r[0];x<r[0]+r[2];x++)f[y*p.b+x]=v}
  (function t(off){if(l.length>=max||++k>20000)return;if(!off.length){l.push(wer.slice());return}var b=-1,bl=null,deck=f.slice();for(var i=0;i<off.length;i++){var q=M[off[i]].filter(frei);if(!q.length)return;q.forEach(function(r){for(var y=r[1];y<r[1]+r[3];y++)for(var x=r[0];x<r[0]+r[2];x++)deck[y*p.b+x]=1});if(!bl||q.length<bl.length){bl=q;b=off[i]}}if(deck.indexOf(0)>=0)return;
    var rest=off.filter(function(c){return c!==b});bl.forEach(function(r){mal(r,1);wer[b]=r;t(rest);mal(r,0)})})(p.Q.map(function(q,i){return i}));l.k=k;return l}
return{lies:lies,moeglich:moeglich,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Flaechen;else(function(){
var R=Raetsel,G=R.G,X=Flaechen,Z=40,ebene,spur,von=null;
document.head.insertAdjacentHTML('beforeend','<style>.fl{animation:flda .28s var(--schwung) both;transform-box:fill-box;transform-origin:center}@keyframes flda{from{opacity:0;transform:scale(.85)}}@media(prefers-reduced-motion:reduce){.fl{animation:none}}</style>');
function zahl(p,r){var l=p.Q.filter(function(q){return q.x>=r[0]&&q.x<r[0]+r[2]&&q.y>=r[1]&&q.y<r[1]+r[3]});return l.length===1&&l[0].n===r[2]*r[3]?p.Q.indexOf(l[0]):-1}
function eck(a,x,y){return[Math.min(a[0],x),Math.min(a[1],y),Math.abs(a[0]-x)+1,Math.abs(a[1]-y)+1]}
function trifft(a,b){return a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3]}
function klemm(v,m){return Math.max(0,Math.min(m-1,Math.floor((v-8)/Z)))}
function leg(r){G.zug(function(s){s.r=s.r.filter(function(q){return!trifft(q,r)});s.r.push(r)})}
var letzt='';
R.level({id:'flaechen',name:'Flächen',satz:'Teil alles in Rechtecke auf. In jedem steht genau eine Zahl, und die nennt seine Größe.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){var p=X.lies(R.zeile(LEVEL,n));return p.b+' mal '+p.h},start:function(){return{r:[]}},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z,i;G.svg(B+16,H+18,1.6);var h=G.rahmen(8,8,B,H);for(i=1;i<p.b;i++)h+='<path d="M'+(8+i*Z)+' 8v'+H+'" stroke="#c9b08a" stroke-width=".9"/>';for(i=1;i<p.h;i++)h+='<path d="M8 '+(8+i*Z)+'h'+B+'" stroke="#c9b08a" stroke-width=".9"/>';G.fest.innerHTML=h;letzt='';
    ebene=G.el('');G.el(p.Q.map(function(q){return G.tx(28+q.x*Z,28.5+q.y*Z,q.n,q.n>9?17:20,'#22304f')}).join(''));spur=G.el('');
    G.finger({runter:function(x,y){if(x<0||y<0||x>B+16||y>H+16)return false;von=[klemm(x,p.b),klemm(y,p.h)]},
      zieh:function(x,y,weg){if(!von||!weg)return;var r=eck(von,klemm(x,p.b),klemm(y,p.h)),ok=zahl(p,r)>=0;spur.innerHTML='<rect x="'+(10+r[0]*Z)+'" y="'+(10+r[1]*Z)+'" width="'+(r[2]*Z-4)+'" height="'+(r[3]*Z-4)+'" rx="8" fill="'+(ok?'#27a457':'#f5bd1f')+'" fill-opacity=".3" stroke="'+(ok?'#1f8a4f':'#d9960f')+'" stroke-width="3"/><g transform="translate('+(8+(r[0]+r[2]/2)*Z)+' '+(r[1]?r[1]*Z-9:(r[1]+r[3])*Z+27)+')"><rect x="-19" y="-14" width="38" height="28" rx="14" fill="#24070f"/>'+G.tx(0,.5,r[2]*r[3],17,ok?'#8fe0b4':'#fff')+'</g>'},
      hoch:function(x,y,tipp){var a=von;von=null;spur.innerHTML='';if(!a)return;var u=klemm(x,p.b),v=klemm(y,p.h);if(tipp){var k=-1;G.st.r.forEach(function(r,i){if(trifft(r,[u,v,1,1]))k=i});if(k>=0){G.zug(function(s){s.r.splice(k,1)});Ton.spiel('tick',{laut:.4})}return}var r=eck(a,u,v);if(r[2]*r[3]<2)return;leg(r);Ton.spiel(zahl(p,r)>=0?'plopp':'tick',{laut:.5})}})},
  male:function(st,p){var h=st.r.map(function(r){var k=zahl(p,r),c=k<0?'#fff':R.ZART[k%R.ZART.length];return{k:r.join(),h:'<g class="fl" data-k="'+r.join()+'"><rect x="'+(9.5+r[0]*Z)+'" y="'+(9.5+r[1]*Z)+'" width="'+(r[2]*Z-3)+'" height="'+(r[3]*Z-3)+'" rx="7" fill="'+c+'"'+(k<0?' fill-opacity=".45" stroke="#c4293f" stroke-dasharray="6 5"':' stroke="#3a2415" stroke-opacity=".75"')+' stroke-width="2.400"/>'+(k<0?'':'<rect x="'+(12+r[0]*Z)+'" y="'+(12+r[1]*Z)+'" width="'+(r[2]*Z-8)+'" height="6" rx="3" fill="#fff" opacity=".4"/>')+'</g>'}});
    /* nur Neues zeichnen, damit Altes nicht nochmal hereinspringt */
    [].slice.call(ebene.children).forEach(function(g){if(!h.some(function(x){return x.k===g.dataset.k}))g.remove()});h.forEach(function(x){if(!ebene.querySelector('[data-k="'+x.k+'"]'))ebene.insertAdjacentHTML('beforeend',x.h)})},
  fertig:function(p,st){return st.r.length===p.Q.length&&st.r.every(function(r){return zahl(p,r)>=0})},
  info:function(st,p){return[['Zahlen',st.r.filter(function(r){return zahl(p,r)>=0}).length+'/'+p.Q.length]]},werte:function(){return[]},
  tipp:function(p,st){var l=X.loese(p,1)[0],M=X.moeglich(p),b=-1,w=1e9;var f=st.r.filter(function(r){var k=zahl(p,r);return k<0||l[k].join()!==r.join()})[0];if(f){R.sage('Dieses Rechteck stimmt nicht',true);G.zug(function(s){s.r=s.r.filter(function(r){return r.join()!==f.join()})});return}
    l.forEach(function(r,k){if(st.r.some(function(q){return q.join()===r.join()}))return;var n=M[k].filter(function(m){return!st.r.some(function(q){return trifft(q,m)})}).length;if(n<w){w=n;b=k}});if(b<0)return;R.sage(w===1?'Für die '+p.Q[b].n+' gibt es nur diesen Platz':'So liegt die '+p.Q[b].n);leg(l[b])}
});
})();
