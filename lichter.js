/* Lichter aus: jeder Tipp schaltet die Lampe und ihre Nachbarn um. Jede Aufgabe entsteht aus Tipps und geht darum immer auf */
var Lichter=(function(){
/* Felder, die ein Tipp auf i umschaltet */
function um(p,i){var b=p.b,x=i%b,l=[i];if(x)l.push(i-1);if(x<b-1)l.push(i+1);if(i>=b)l.push(i-b);if(i<b*(p.h-1))l.push(i+b);return l.filter(function(j){return p.da[j]})}
var FORM=['111/111/111','1111/1111/1111','.111./11111/11111/11111/.111.','1111/1111/1111/1111','11.11/11111/.111./11111/11.11','..1../.111./11111/.111./..1..','11111/11111/11111/11111','11111/11111/11.11/11111/11111','11111/11111/11111/11111/11111','.1111./111111/11..11/11..11/111111/.1111.','11111/1...1/11111/1...1/11111','1.11.1/111111/.1111./111111/1.11.1','11111/11111/11111/11111/11111/11111','111111/111111/111111/111111/111111/111111'];
function form(n,z){if(!n)return FORM[8];if(n<=6)return FORM[0];if(n<=14)return FORM[1];var g=n<=40?[2,7]:n<=90?[3,9]:n<=160?[4,12]:n<=230?[7,13]:[8,14];return FORM[g[0]+Math.floor(z()*(g[1]-g[0]))]}
function neu(n,z){var t=form(n,z).split('/'),p={b:t[0].length,h:t.length,da:t.join('').split('').map(function(c){return c==='1'?1:0})},f=[],i,a;p.da.forEach(function(v,i){if(v)f.push(i)});var k=n?Math.min(Math.floor(f.length*.6),2+Math.floor(n/12)):8;
  for(;;){a=p.da.map(function(){return 0});var g=f.slice();for(i=0;i<k;i++)um(p,g.splice(Math.floor(z()*g.length),1)[0]).forEach(function(j){a[j]^=1});p.a=a;var l=loese(p,a);if(l.length>=Math.min(k,2)){p.best=l.length;return p}}}
/* kleinste Lösung: Gleichungen auflösen und freie Lampen durchprobieren */
function loese(p,a){var f=[],nr={},i,j;p.da.forEach(function(v,i){if(v){nr[i]=f.length;f.push(i)}});var n=f.length,M=f.map(function(i){var r=new Array(n+1).fill(0);um(p,i).forEach(function(j){r[nr[j]]=1});r[n]=a[i];return r}),pi=[],r=0,frei=[];
  for(var c=0;c<n;c++){var q=-1;for(i=r;i<n;i++)if(M[i][c]){q=i;break}if(q<0){frei.push(c);continue}var t=M[q];M[q]=M[r];M[r]=t;for(i=0;i<n;i++)if(i!==r&&M[i][c])for(j=c;j<=n;j++)M[i][j]^=M[r][j];pi.push(c);r++}
  for(i=r;i<n;i++)if(M[i][n])return null;
  var best=null,F=Math.min(frei.length,10);for(var m=0;m<1<<F;m++){var x=new Array(n).fill(0),s=0;for(i=0;i<F;i++)if(m>>i&1){x[frei[i]]=1;s++}for(i=0;i<r;i++){var v=M[i][n];for(j=0;j<F;j++)if(m>>j&1)v^=M[i][frei[j]];x[pi[i]]=v;s+=v}if(!best||s<best.s)best={s:s,x:x}}
  return f.filter(function(c,i){return best.x[i]})}
return{um:um,neu:neu,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Lichter;else(function(){
var R=Raetsel,G=R.G,X=Lichter,Z=48,F=[];
document.head.insertAdjacentHTML('beforeend','<style>.la .li{opacity:0;transition:opacity .22s}.la.an .li{opacity:1}.la{transition:transform .2s var(--schwung);transform-box:fill-box;transform-origin:center}.la.tip .ri{animation:lat .4s 4 alternate}@keyframes lat{to{opacity:1}}.la .ri{opacity:0}</style>');
function drueck(i){G.zug(function(s){X.um(G.p,i).forEach(function(j){s.a[j]^=1})});Ton.spiel(G.st.a[i]?'plopp':'tick',{laut:.6});R.bewege(F[i].firstChild,[{transform:'scale(.84)'},{transform:'none'}],260)}
R.level({id:'lichter',name:'Lichter aus',satz:'Jeder Tipp schaltet eine Lampe und ihre Nachbarn um. Mach alles dunkel.',
  neu:function(n,z){return X.neu(R.schwer(n),z,n)},groesse:function(n){var p=X.neu(R.schwer(n),R.saat('lichter'+n),n);return'geht in '+p.best+' Tipps'},start:function(p){return{a:p.a.slice()}},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z;G.svg(B+24,H+24,1.55);
    G.fest.innerHTML='<defs><radialGradient id="schein"><stop stop-color="#ffd766" stop-opacity=".75"/><stop offset=".55" stop-color="#ffb52e" stop-opacity=".28"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient><radialGradient id="birne" cx=".4" cy=".32" r=".75"><stop stop-color="#fffef0"/><stop offset=".45" stop-color="#ffe27a"/><stop offset="1" stop-color="#f2a51c"/></radialGradient><linearGradient id="aus" x2="0" y2="1"><stop stop-color="#454f68"/><stop offset="1" stop-color="#2b3347"/></linearGradient></defs><rect y="6" width="'+(B+24)+'" height="'+(H+24)+'" rx="22" fill="#0005"/><rect width="'+(B+24)+'" height="'+(H+24)+'" rx="22" fill="#171c2b"/><rect x="1" y="1" width="'+(B+22)+'" height="'+(H+22)+'" rx="21" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.500"/>';
    F=p.da.map(function(v,i){if(!v)return null;var g=G.el('<g><rect x="3" y="5" width="42" height="42" rx="12" fill="#0007"/><rect x="3" y="3" width="42" height="42" rx="12" fill="url(#aus)"/><rect x="4" y="4" width="40" height="40" rx="11" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.500"/><circle cx="24" cy="24" r="12" fill="#1a2030"/><circle cx="20" cy="20" r="3" fill="#fff" opacity=".13"/><g class="li"><circle cx="24" cy="24" r="37" fill="url(#schein)"/><rect x="3" y="3" width="42" height="42" rx="12" fill="url(#birne)"/><rect x="4" y="4" width="40" height="40" rx="11" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.500"/><ellipse cx="18" cy="13" rx="9" ry="4.500" fill="#fff" opacity=".6"/></g><rect class="ri" x="3" y="3" width="42" height="42" rx="12" fill="none" stroke="#7cf0c0" stroke-width="4"/></g>');g.setAttribute('transform','translate('+(12+i%p.b*Z)+' '+(12+Math.floor(i/p.b)*Z)+')');return g});
    G.finger({hoch:function(x,y,t){if(!t)return;x=Math.floor((x-12)/Z);y=Math.floor((y-12)/Z);if(x<0||y<0||x>=p.b||y>=p.h||!p.da[y*p.b+x])return;drueck(y*p.b+x)}})},
  male:function(st){F.forEach(function(g,i){if(g)g.firstChild.setAttribute('class','la'+(st.a[i]?' an':''))})},
  fertig:function(p,st){return st.a.every(function(v){return!v})},
  info:function(st,p,S){return[['Geht in',p.best],['Züge',S.z]]},werte:function(st,p,S){return[['Gebraucht',S.z],['Geht in',p.best]]},
  tipp:function(p,st){var l=X.loese(p,st.a);if(!l)return;R.sage('Noch '+l.length+(l.length>1?' Lampen antippen':' Lampe antippen'));var g=F[l[0]].firstChild;g.classList.add('tip');setTimeout(function(){g.classList.remove('tip')},1700)}
});
})();
