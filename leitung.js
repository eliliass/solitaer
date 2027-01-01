/* Wasserleitung: Rohre drehen, bis das Wasser überall ankommt. Jedes Feld ist eine Zahl aus Bits: 1 oben, 2 rechts, 4 unten, 8 links */
var Leitung=(function(){
var D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
function dreh(m){return(m<<1&15)|(m>>3)}
function groesse(n){return n?n<=8?[4,4]:n<=25?[4,5]:n<=60?[5,6]:n<=100?[6,7]:n<=150?[6,8]:n<=200?[7,9]:n<=250?[8,10]:[9,12]:[7,8]}
/* ein Netz ohne Kreise wächst vom Hahn aus. lang = eher lange Gänge als viele Abzweige */
function bau(b,h,z,lang){var n=b*h,m=new Array(n).fill(0),q=Math.floor(h/2)*b+Math.floor(b/2),l=[q],da={};da[q]=1;
  while(l.length){var k=z()<lang?l.length-1:Math.floor(z()*l.length),i=l[k],w=D.filter(function(d){var x=i%b+d[0],y=Math.floor(i/b)+d[1];return x>=0&&y>=0&&x<b&&y<h&&!da[y*b+x]}),g=0;for(var t=m[i];t;t>>=1)g+=t&1;
    if(!w.length||g>=3&&i!==q){l.splice(k,1);continue}var d=w[Math.floor(z()*w.length)],j=i+d[0]+d[1]*b;m[i]|=d[2];m[j]|=d[3];da[j]=1;l.push(j)}
  for(i=0;i<n;i++)if(!da[i])return bau(b,h,z,Math.max(0,lang-.15));
  return{m:m,q:q}}
function neu(n,z){var g=groesse(n),a=bau(g[0],g[1],z,.35+.5*z()),v=a.m.map(function(m){var k=Math.floor(z()*4);for(;k--;)m=dreh(m);return m});if(v.join()===a.m.join())v[0]=dreh(v[0]);return{b:g[0],h:g[1],l:a.m,v:v,q:a.q}}
/* welche Felder Wasser haben und ob irgendwo etwas offen ist */
function fluss(p,m){var nass={},l=[p.q],s=[[p.q,0]];nass[p.q]=0;for(var k=0;k<l.length;k++){var i=l[k];D.forEach(function(d){if(!(m[i]&d[2]))return;var x=i%p.b+d[0],y=Math.floor(i/p.b)+d[1],j=y*p.b+x;if(x<0||y<0||x>=p.b||y>=p.h||!(m[j]&d[3])||nass[j]!==undefined)return;nass[j]=nass[i]+1;l.push(j)})}return nass}
return{D:D,dreh:dreh,neu:neu,fluss:fluss,groesse:groesse};
})();
if(typeof module!=='undefined')module.exports=Leitung;else(function(){
var R=Raetsel,G=R.G,X=Leitung,Z=40,F=[],W=[];
function rohr(m,q){/* Rohr mit Öffnungen m, Mitte 20 20 */
  var r=[[1,'V-.5'],[2,'H40.500'],[4,'V40.500'],[8,'H-.5']].filter(function(x){return m&x[0]}),d=r.map(function(x){return'M20 20'+x[1]}).join(''),eck=r.length===2&&m!==5&&m!==10;
  if(eck)d={3:'M20 -.5V8Q20 20 32 20H40.500',6:'M40.500 20H32Q20 20 20 32V40.500',12:'M20 40.500V32Q20 20 8 20H-.5',9:'M-.5 20H8Q20 20 20 8V-.5'}[m];
  var s='<path d="'+d+'" fill="none" stroke="#39404f" stroke-width="17" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#aab3c4" stroke-width="14.500" stroke-linejoin="round"/><path class="wa" d="'+d+'" fill="none" stroke-width="9.500" stroke-linejoin="round"/>';
  r.forEach(function(x){s+={1:'<rect x="9.500" y="0" width="21" height="5" rx="1.500" fill="#7f8aa3" stroke="#39404f" stroke-width="1"/>',2:'<rect x="35" y="9.500" width="5" height="21" rx="1.500" fill="#7f8aa3" stroke="#39404f" stroke-width="1"/>',4:'<rect x="9.500" y="35" width="21" height="5" rx="1.500" fill="#7f8aa3" stroke="#39404f" stroke-width="1"/>',8:'<rect x="0" y="9.500" width="5" height="21" rx="1.500" fill="#7f8aa3" stroke="#39404f" stroke-width="1"/>'}[x[0]]});
  return s}
/* was mittig sitzt und sich nicht mitdreht: Hahn oder Blume */
function kern(m,q){if(q)return'<circle cx="20" cy="20" r="12.500" fill="#39404f"/><circle cx="20" cy="20" r="11" fill="#d8324a"/><path d="M20 11.500V28.500M11.500 20H28.500" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cx="20" cy="20" r="3.800" fill="#fff"/>';
  if([1,2,4,8].indexOf(m)<0)return'';return'<circle cx="20" cy="20" r="12" fill="#39404f"/><circle cx="20" cy="20" r="10.500" fill="#7a4a1e"/><g class="bl">'+[0,72,144,216,288].map(function(a){return'<ellipse cx="20" cy="13" rx="4.200" ry="5.500" fill="#ff8fb8" transform="rotate('+a+' 20 20)"/>'}).join('')+'<circle cx="20" cy="20" r="4" fill="#ffd23e"/></g><g class="kn0"><path d="M20 24V17M20 20q-4 0 -4.500 -3.500q4 0 4.500 3.500q4 0 4.500 -3.500q-4 0 -4.500 3.500" stroke="#7fbf5f" stroke-width="1.800" fill="#7fbf5f"/></g>'}
document.head.insertAdjacentHTML('beforeend','<style>.ro{transition:transform .22s var(--feder);transform-origin:20px 20px}.ro .wa{stroke:#2a303d;transition:stroke .3s}.lf.nass .wa{stroke:#35a9f0}.lf .bl{opacity:0;transform:scale(.2) rotate(-90deg);transform-origin:20px 20px;transition:opacity .2s,transform .5s var(--schwung)}.lf.nass .bl{opacity:1;transform:none}.lf .kn0{transition:opacity .2s}.lf.nass .kn0{opacity:0}.lf .bo{fill:#e9dfca;transition:fill .3s}.lf.nass .bo{fill:#cfe9c4}.lf .pin{opacity:0;transition:opacity .2s}.lf.fest1 .pin{opacity:1}</style>');
function dr(i){var st=G.st;if(st.f[i]){R.brumm(20);R.bewege(F[i],[{opacity:1},{opacity:.5},{opacity:1}],200);R.sage('Festgestellt. Halt das Rohr gedrückt zum Lösen');return}if(G.p.l[i]===15)return;W[i]++;G.zug(function(s){s.m[i]=X.dreh(s.m[i]);s.w[i]++});Ton.spiel('tick',{laut:.4})}
function feld(x,y){var a=Math.floor((x-8)/Z),b=Math.floor((y-8)/Z);return a<0||b<0||a>=G.p.b||b>=G.p.h?-1:b*G.p.b+a}
R.level({id:'leitung',name:'Wasserleitung',satz:'Dreh die Rohre, bis an jeder Blume Wasser ankommt.',
  neu:function(n,z){return X.neu(R.schwer(n),z,n)},groesse:function(n){return X.groesse(R.schwer(n)).join(' mal ')},start:function(p){return{m:p.v.slice(),w:p.v.map(function(){return 0}),f:{}}},
  bau:function(p,st){
    var B=p.b*Z,H=p.h*Z;G.svg(B+16,H+18,1.75);G.fest.innerHTML=G.rahmen(8,8,B,H,'#d8caa9');
    F=p.v.map(function(m,i){var g=G.el('<rect class="bo" x="1" y="1" width="38" height="38" rx="5"/><g class="ro">'+rohr(m)+'</g>'+kern(m,i===p.q)+'<g class="pin"><circle cx="33" cy="7" r="5" fill="#f5bd1f" stroke="#5a3a0c" stroke-width="1.300"/><path d="M31 7h4" stroke="#5a3a0c" stroke-width="1.600"/></g>');g.setAttribute('transform','translate('+(8+i%p.b*Z)+' '+(8+Math.floor(i/p.b)*Z)+')');return g});W=st.w?st.w.slice():[];
    G.finger({runter:function(x,y){if(feld(x,y)<0)return false},hoch:function(x,y,t){var i=feld(x,y);if(t&&i>=0)dr(i)},lang:function(x,y){var i=feld(x,y);if(i>=0)G.zug(function(s){if(s.f[i])delete s.f[i];else s.f[i]=1})}})},
  male:function(st,p){var n=X.fluss(p,st.m);F.forEach(function(g,i){g.children[1].style.transform='rotate('+st.w[i]*90+'deg)';g.setAttribute('class','lf'+(n[i]!==undefined?' nass':'')+(st.f[i]?' fest1':''))})},
  fertig:function(p,st){return Object.keys(X.fluss(p,st.m)).length===p.b*p.h},
  info:function(st,p,S){return[['Nass',Object.keys(X.fluss(p,st.m)).length+'/'+p.b*p.h],['Züge',S.z]]},
  jubel:function(){var n=X.fluss(G.p,G.st.m);F.forEach(function(g,i){R.bewege(g.querySelector('.bl'),[{transform:'none'},{transform:'scale(1.35) rotate(40deg)'},{transform:'none'}],600,{delay:n[i]*35})})},
  tipp:function(p,st){/* am nächsten am Hahn, was noch falsch steht */var b=-1,w=1e9;st.m.forEach(function(m,i){if(m===p.l[i])return;var d=Math.abs(i%p.b-p.q%p.b)+Math.abs(Math.floor(i/p.b)-Math.floor(p.q/p.b));if(d<w){w=d;b=i}});if(b<0)return;R.sage('Dieses Rohr sitzt jetzt richtig');G.zug(function(s){while(s.m[b]!==p.l[b]){s.m[b]=X.dreh(s.m[b]);s.w[b]++}s.f[b]=1})}
});
})();
