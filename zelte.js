/* Zelte: zu jedem Baum gehört ein Zelt direkt daneben, Zelte berühren sich nie. T Baum, z Zelt der Lösung */
var Zelte=(function(){
function lies(t){var z=t.split('/'),b=z[0].length,h=z.length,f=z.join('').split(''),p={b:b,h:h,f:f.map(function(c){return c==='T'?1:0}),l:f.map(function(c){return c==='z'?1:0}),r:[],s:[]},i;for(i=0;i<h;i++)p.r.push(0);for(i=0;i<b;i++)p.s.push(0);p.l.forEach(function(v,i){if(v){p.r[Math.floor(i/b)]++;p.s[i%b]++}});return p}
function neben(p,i){var x=i%p.b,l=[];if(x)l.push(i-1);if(x<p.b-1)l.push(i+1);if(i>=p.b)l.push(i-p.b);if(i<p.b*(p.h-1))l.push(i+p.b);return l}
/* lässt sich jedem Baum genau ein Zelt zuordnen? */
function paare(p,z){var B=[],wem={};p.f.forEach(function(v,i){if(v)B.push(i)});function such(b,war){return neben(p,b).some(function(c){if(!z[c]||war[c])return false;war[c]=1;if(wem[c]===undefined||such(wem[c],war)){wem[c]=b;return true}return false})}return B.every(function(b){return such(b,{})})}
function zaehle(p,max){var l=[],z=new Array(p.b*p.h).fill(0),s=p.s.slice(),k=0,darf=p.f.map(function(v,i){return!v&&neben(p,i).some(function(j){return p.f[j]})}),rest=[];
  /* so viele Zelte kann eine Spalte ab Zeile y noch bekommen */
  for(var x=0;x<p.b;x++){rest[x]=[];var c=0;for(var y=p.h;y>=0;y--){rest[x][y]=c;if(y&&darf[(y-1)*p.b+x])c++}}
  (function t(y,x,r){if(l.length>=max||++k>200000)return;if(x>=p.b){if(r)return;for(var q=0;q<p.b;q++)if(s[q]>rest[q][y+1])return;if(y+1===p.h){if(paare(p,z))l.push(z.slice());return}t(y+1,0,p.r[y+1]);return}
    var i=y*p.b+x;if(r&&s[x]&&darf[i]&&!(x&&z[i-1])&&!(y&&(z[i-p.b]||x&&z[i-p.b-1]||x<p.b-1&&z[i-p.b+1]))){z[i]=1;s[x]--;t(y,x+1,r-1);z[i]=0;s[x]++}if(p.b-x-1>=r)t(y,x+1,r)})(0,0,p.r[0]);l.k=k;return l}
return{lies:lies,neben:neben,paare:paare,zaehle:zaehle};
})();
if(typeof module!=='undefined')module.exports=Zelte;else(function(){
var R=Raetsel,G=R.G,X=Zelte,Z=40,F=[],zieh=null,RA=[],O=30;
function baum(v){var c=[['#2f8f4e','#57b874'],['#3a9a3f','#7cc95f'],['#23805a','#4fb58a']][v%3];return'<ellipse cx="20" cy="34" rx="10" ry="3" fill="#0003"/><path d="M17.500 34L18.500 24H21.500L22.500 34Z" fill="#7a4a1e"/>'+(v%2?'<path d="M20 4L31 19H26.500L33 28.500H7L13.500 19H9Z" fill="'+c[0]+'" stroke="'+c[0]+'" stroke-width="1.500" stroke-linejoin="round"/><path d="M20 6L12.500 17H18ZM15 19.500L10 27H17Z" fill="'+c[1]+'"/>':'<circle cx="20" cy="15" r="11" fill="'+c[0]+'"/><circle cx="12.500" cy="20" r="7" fill="'+c[0]+'"/><circle cx="27.500" cy="20" r="7" fill="'+c[0]+'"/><circle cx="16.500" cy="11.500" r="5.500" fill="'+c[1]+'"/><circle cx="11.500" cy="18.500" r="3" fill="'+c[1]+'"/>')}
var ZELT='<g class="zt"><ellipse cx="20" cy="33.500" rx="15" ry="3" fill="#0004"/><path d="M20 6.500L36 33H4Z" fill="#f08a24" stroke="#f08a24" stroke-width="2" stroke-linejoin="round"/><path d="M20 6.500L4 33H13Z" fill="#ffb65c"/><path d="M20 15L27.500 33H12.500Z" fill="#5a2c0a"/><path d="M20 15L15 33H12.500Z" fill="#ffe0b0"/><path d="M17.500 3.500L20 7.500L22.500 3.500" stroke="#7a4516" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
document.head.insertAdjacentHTML('beforeend','<style>.zf .zt,.zf .gr{opacity:0;transform:scale(.4);transform-origin:20px 30px;transition:opacity .15s,transform .3s var(--schwung)}.zf.v2 .zt,.zf.v1 .gr{opacity:1;transform:none}.zf .rot{opacity:0;transition:opacity .2s}.zf.falsch .rot{opacity:1}.rz{transition:opacity .25s,fill .25s}.rz.ok{opacity:.38}.rz.zuviel{fill:#ff9aa0}</style>');
function feld(x,y){var p=G.p,a=Math.floor((x-O)/Z),b=Math.floor((y-O)/Z);return a<0||b<0||a>=p.b||b>=p.h?-1:b*p.b+a}
R.level({id:'zelte',name:'Zelte',satz:'Jeder Baum bekommt ein Zelt direkt daneben. Zelte berühren sich nie, auch nicht über Eck.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){var p=X.lies(R.zeile(LEVEL,n));return p.b+' mal '+p.h},start:function(p){return p.f.map(function(){return 0})},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z,i;G.svg(B+O+8,H+O+10,1.6);var h=G.rahmen(O,O,B,H,'#8cc873');for(i=0;i<p.b*p.h;i++){var x=O+i%p.b*Z,y=O+Math.floor(i/p.b)*Z;h+='<rect x="'+x+'" y="'+y+'" width="40" height="40" fill="'+((i%p.b+Math.floor(i/p.b))%2?'#a5d98a':'#b4e29a')+'"/>';if(!p.f[i]&&(i*11)%7<2)h+='<path d="M'+(x+12)+' '+(y+30)+'q-1 -5 -3 -6M'+(x+13)+' '+(y+30)+'q0 -5 2 -7" stroke="#7dbb63" stroke-width="1.800" fill="none" stroke-linecap="round"/>';if(p.f[i])h+='<g transform="translate('+x+' '+y+')">'+baum(i*7%6)+'</g>'}
    G.fest.innerHTML=h;RA=p.s.map(function(n,i){var g=G.el(G.tx(O+i*Z+20,12,n,18,'inherit'));return g}).concat(p.r.map(function(n,i){return G.el(G.tx(12,O+i*Z+20,n,18,'inherit'))}));
    F=p.f.map(function(t,i){var g=G.el('<rect class="rot" x="1.500" y="1.500" width="37" height="37" rx="5" fill="#d11a2a" opacity=".45"/><g class="gr"><rect x="3" y="3" width="34" height="34" rx="7" fill="#6fb257" opacity=".75"/><path d="M11 27q-1 -7 -4 -9M12 27q0 -9 3 -12M22 29q-1 -7 -3 -9M23 29q0 -8 3 -11M29 24q0 -5 2 -7" stroke="#3f7f31" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>'+ZELT);g.setAttribute('transform','translate('+(O+i%p.b*Z)+' '+(O+Math.floor(i/p.b)*Z)+')');return g});
    G.finger({runter:function(x,y){var i=feld(x,y);if(i<0)return false;zieh={i:i,an:false}},
      zieh:function(x,y,weg){if(!weg||!zieh)return;var i=feld(x,y);if(i<0)return;if(!zieh.an){if(i===zieh.i)return;zieh.an=true;zieh.v=G.st[zieh.i]===1?0:1;zieh.erst=true;setz(zieh.i)}setz(i)},
      hoch:function(x,y,t){var z=zieh;zieh=null;if(!z||z.an||!t||p.f[z.i])return;G.zug(function(s){s[z.i]=(s[z.i]+1)%3});Ton.spiel(G.st[z.i]===2?'plopp':'tick',{laut:.45})}});
    function setz(i){if(p.f[i]||G.st[i]===2||G.st[i]===zieh.v)return;G.zug(function(s){s[i]=zieh.v},!zieh.erst);zieh.erst=false}},
  male:function(st,p){var b=p.b;F.forEach(function(g,i){var s=false;if(st[i]===2){var x=i%b,y=Math.floor(i/b);for(var u=x-1;u<=x+1;u++)for(var v=y-1;v<=y+1;v++)if((u!==x||v!==y)&&u>=0&&v>=0&&u<b&&v<p.h&&st[v*b+u]===2)s=true;if(!X.neben(p,i).some(function(j){return p.f[j]}))s=true}g.setAttribute('class','zf v'+st[i]+(s?' falsch':''))});
    var zr=p.r.map(function(){return 0}),zs=p.s.map(function(){return 0});st.forEach(function(v,i){if(v===2){zr[Math.floor(i/b)]++;zs[i%b]++}});zs.concat(zr).forEach(function(v,i){var s=i<b?p.s[i]:p.r[i-b];RA[i].setAttribute('class','rz'+(v===s?' ok':v>s?' zuviel':''));RA[i].setAttribute('fill',v>s?'#ff9aa0':'#ffeccb')})},
  fertig:function(p,st){return st.every(function(v,i){return(v===2)===(p.l[i]===1)})},
  info:function(st,p){var n=p.f.reduce(function(a,b){return a+b},0);return[['Zelte',st.filter(function(v){return v===2}).length+'/'+n]]},werte:function(){return[]},
  tipp:function(p,st){var f=-1;st.forEach(function(v,i){if(v===2&&!p.l[i])f=i});if(f>=0){R.sage('Hier steht kein Zelt',true);G.zug(function(s){s[f]=1});return}st.forEach(function(v,i){if(v===1&&p.l[i])f=i});if(f>=0){R.sage('Hier ist keine Wiese, sondern ein Zelt',true);G.zug(function(s){s[f]=2});return}
    /* erst Wiese, wo nie ein Zelt stehen kann */
    var w=[];st.forEach(function(v,i){if(!v&&!p.f[i]&&!X.neben(p,i).some(function(j){return p.f[j]}))w.push(i)});if(w.length){R.sage('Hier steht kein Baum daneben, also Wiese');G.zug(function(s){w.forEach(function(i){s[i]=1})});return}
    var b=-1,c=9;p.l.forEach(function(v,i){if(!v||st[i]===2)return;var n=Math.min.apply(null,X.neben(p,i).filter(function(j){return p.f[j]}).map(function(j){return X.neben(p,j).filter(function(k){return!p.f[k]&&st[k]===0}).length}));if(n<c){c=n;b=i}});if(b<0)return;R.sage(c===1?'Für diesen Baum bleibt nur ein Platz':'Hier gehört ein Zelt hin');G.zug(function(s){s[b]=2})}
});
})();
