/* Königinnen: eine je Zeile, Spalte und Farbe, und keine berührt die andere. Zeile: Farbfelder|Spalte je Zeile */
var Koenigin=(function(){
/* Lösungen zählen, bis max. Gibt die gefundenen zurück */
function loesungen(n,f,max){var l=[],s=[],k=0;(function t(r,sp,fa){k++;if(r===n){l.push(s.slice());return}for(var c=0;c<n&&l.length<max;c++){if(sp>>c&1||fa>>f[r*n+c]&1||r&&Math.abs(s[r-1]-c)<2)continue;s[r]=c;t(r+1,sp|1<<c,fa|1<<f[r*n+c])}})(0,0,0);l.k=k;return l}
function lies(t){var a=t.split('|'),n=Math.round(Math.sqrt(a[0].length));return{n:n,f:a[0].split('').map(function(c){return parseInt(c,36)}),l:a[1].split('').map(function(c){return parseInt(c,36)})}}
return{loesungen:loesungen,lies:lies};
})();
if(typeof module!=='undefined')module.exports=Koenigin;else(function(){
var R=Raetsel,G=R.G,K=Koenigin,Z=40,F=[],zieh=null;
var KR='<path d="M8 29L5.500 13L13 19L20 8.500L27 19L34.500 13L32 29Z" fill="#2a1a10" stroke="#2a1a10" stroke-width="2.500" stroke-linejoin="round"/><path d="M9.500 27.500L7.600 16L13.500 21L20 11.500L26.500 21L32.400 16L30.500 27.500Z" fill="#f5bd1f"/><path d="M9.500 27.500L8.600 22Q20 27 31.400 22L30.500 27.500Z" fill="#d9960f"/><circle cx="5.500" cy="12" r="2.600" fill="#2a1a10"/><circle cx="34.500" cy="12" r="2.600" fill="#2a1a10"/><circle cx="20" cy="7.500" r="2.900" fill="#2a1a10"/><circle cx="20" cy="7.500" r="1.500" fill="#e0303f"/><rect x="8" y="30" width="24" height="4" rx="2" fill="#2a1a10"/>';
document.head.insertAdjacentHTML('beforeend','<style>.kq .q,.kq .x{opacity:0;transform:scale(.3);transform-origin:20px 20px;transition:opacity .15s,transform .3s var(--schwung)}.kq.v2 .q,.kq.v1 .x{opacity:1;transform:none}.kq .rot{opacity:0;transition:opacity .2s}.kq.falsch .rot{opacity:1}</style>');
function streit(p,st){var q=[],b={},n=p.n;st.forEach(function(v,i){if(v===2)q.push(i)});q.forEach(function(a,i){q.slice(i+1).forEach(function(c){var x=a%n,y=Math.floor(a/n),u=c%n,v=Math.floor(c/n);if(x===u||y===v||p.f[a]===p.f[c]||Math.abs(x-u)<2&&Math.abs(y-v)<2)b[a]=b[c]=1})});return{b:b,q:q.length}}
function feld(x,y){var n=G.p.n,a=Math.floor((x-8)/Z),b=Math.floor((y-8)/Z);return a<0||b<0||a>=n||b>=n?-1:b*n+a}
R.level({id:'koenigin',name:'Königinnen',satz:'Eine Krone in jede Zeile, jede Spalte und jede Farbe. Und keine berührt eine andere.',
  neu:function(n){return K.lies(R.zeile(LEVEL,n))},groesse:function(n){var k=K.lies(R.zeile(LEVEL,n)).n;return k+' mal '+k},
  start:function(p){return p.f.map(function(){return 0})},
  bau:function(p){
    var n=p.n,B=n*Z;G.svg(B+16,B+18,1.75);var h=G.rahmen(8,8,B,B),i,x,y,d='';
    for(i=0;i<n*n;i++){x=8+i%n*Z;y=8+Math.floor(i/n)*Z;h+='<rect x="'+x+'" y="'+y+'" width="40.300" height="40.300" fill="'+R.ZART[p.f[i]]+'"/><path d="M'+(x+.5)+' '+(y+39.5)+'V'+(y+.5)+'H'+(x+39.5)+'" fill="none" stroke="#fff" stroke-opacity=".35"/>'}
    for(i=0;i<n*n;i++){x=8+i%n*Z;y=8+Math.floor(i/n)*Z;if(i%n<n-1){if(p.f[i]!==p.f[i+1])d+='M'+(x+Z)+' '+y+'v40';else h+='<path d="M'+(x+Z)+' '+y+'v40" stroke="#2a1a10" stroke-opacity=".16"/>'}if(i<n*n-n){if(p.f[i]!==p.f[i+n])d+='M'+x+' '+(y+Z)+'h40';else h+='<path d="M'+x+' '+(y+Z)+'h40" stroke="#2a1a10" stroke-opacity=".16"/>'}}
    G.fest.innerHTML=h+'<path d="'+d+'" stroke="#3a2415" stroke-width="2.600" stroke-linecap="round"/><rect x="8" y="8" width="'+B+'" height="'+B+'" fill="none" stroke="#3a2415" stroke-width="2.600" rx="1"/>';
    F=p.f.map(function(c,i){var g=G.el('<rect class="rot" x="2" y="2" width="36" height="36" rx="6" fill="#d11a2a" opacity=".55"/><path class="x" d="M14.500 14.500l11 11M25.500 14.500l-11 11" stroke="#3a2415" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><g class="q">'+KR+'</g>');g.setAttribute('transform','translate('+(8+i%n*Z)+' '+(8+Math.floor(i/n)*Z)+')');return g});
    G.finger({runter:function(x,y){var i=feld(x,y);if(i<0)return false;zieh={i:i,an:false}},
      zieh:function(x,y,weg){if(!weg||!zieh)return;var i=feld(x,y);if(i<0)return;var st=G.st;if(!zieh.an){if(i===zieh.i)return;zieh.an=true;zieh.v=st[zieh.i]===1?0:1;zieh.erst=true;setz(zieh.i)}setz(i)},
      hoch:function(x,y,tipp){var z=zieh;zieh=null;if(z&&!z.an&&tipp){G.zug(function(s){s[z.i]=(s[z.i]+1)%3});Ton.spiel(G.st[z.i]===2?'plopp':'tick',{laut:.5})}}});
    function setz(i){var s=G.st;if(s[i]===2||s[i]===zieh.v)return;G.zug(function(s){s[i]=zieh.v},!zieh.erst);zieh.erst=false}},
  male:function(st,p){var s=streit(p,st);F.forEach(function(g,i){g.setAttribute('class','kq v'+st[i]+(s.b[i]?' falsch':''))})},
  fertig:function(p,st){return st.every(function(v,i){return(v===2)===(p.l[Math.floor(i/p.n)]===i%p.n)})},
  info:function(st,p){return[['Kronen',st.filter(function(v){return v===2}).length+'/'+p.n]]},werte:function(){return[]},
  jubel:function(){F.forEach(function(g,i){if(G.st[i]===2)R.bewege(g.querySelector('.q'),[{transform:'none'},{transform:'scale(1.3) rotate(8deg)'},{transform:'none'}],500,{delay:Math.floor(i/G.p.n)*60})})},
  tipp:function(p,st){
    var n=p.n,f=-1;st.forEach(function(v,i){if(v===2&&p.l[Math.floor(i/n)]!==i%n)f=i});if(f>=0){R.sage('Diese Krone steht falsch',true);G.zug(function(s){s[f]=1});return}
    st.forEach(function(v,i){if(v===1&&p.l[Math.floor(i/n)]===i%n)f=i});if(f>=0){R.sage('Dieses Kreuz ist falsch',true);G.zug(function(s){s[f]=0});return}
    /* am leichtesten ist die Farbe mit den wenigsten offenen Feldern */
    var frei={},b=-1;st.forEach(function(v,i){var x=i%n,y=Math.floor(i/n);if(v===0&&!st.some(function(w,j){return w===2&&(j%n===x||Math.floor(j/n)===y||p.f[j]===p.f[i]||Math.abs(j%n-x)<2&&Math.abs(Math.floor(j/n)-y)<2)}))frei[p.f[i]]=(frei[p.f[i]]||0)+1});
    p.l.forEach(function(c,r){var i=r*n+c;if(st[i]!==2&&(b<0||frei[p.f[i]]<frei[p.f[b]]))b=i});
    R.sage(frei[p.f[b]]===1?'In dieser Farbe geht nur noch ein Feld':'Hier gehört eine Krone hin');G.zug(function(s){s[b]=2});R.bewege(F[b].querySelector('.q'),[{transform:'scale(1.7)'},{transform:'none'}],500)}
});
})();
