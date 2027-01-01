/* Rechenkästchen: wie Sudoku ohne Blöcke, dafür mit Rechenaufgaben. Zeile: Lösung|Käfig je Feld|Aufgaben */
var Rechnen=(function(){
function lies(t){var a=t.split('|'),n=Math.round(Math.sqrt(a[0].length)),k=a[1].split('').map(function(c){return parseInt(c,36)}),A=a[2].split(',').map(function(s,i){return{o:/[-+*:]$/.test(s)?s.slice(-1):'',w:parseInt(s,10),f:[]}});k.forEach(function(c,i){A[c].f.push(i)});return{n:n,l:a[0].split('').map(Number),k:k,A:A}}
function wert(o,v){var a=v.slice().sort(function(x,y){return y-x});if(o==='+')return v.reduce(function(x,y){return x+y});if(o==='*')return v.reduce(function(x,y){return x*y});if(o==='-')return a[0]-a[1];if(o===':')return a[0]%a[1]?-1:a[0]/a[1];return v[0]}
/* alle Belegungen eines Käfigs */
function tupel(n,A){var l=[],v=[];(function t(i,s){if(i===A.f.length){if(wert(A.o,v)===A.w)l.push(v.slice());return}var x=A.f[i]%n,y=Math.floor(A.f[i]/n);for(var z=1;z<=n;z++){var s2=A.o==='+'?s+z:A.o==='*'?s*z:0;if(A.o&&(A.o==='+'||A.o==='*')&&s2>A.w)break;var ok=true;for(var j=0;j<i;j++)if(v[j]===z&&(A.f[j]%n===x||Math.floor(A.f[j]/n)===y)){ok=false;break}if(!ok)continue;v[i]=z;t(i+1,s2)}v.length=i})(0,A.o==='*'?1:0);return l}
function zaehle(p,max){var n=p.n,T=p.A.map(function(a){return tupel(n,a)}),R=new Array(n).fill(0),S=new Array(n).fill(0),l=[],k=0,g=new Array(n*n).fill(0);
  function passt(A,t){for(var i=0;i<t.length;i++){var f=A.f[i];if(R[Math.floor(f/n)]>>t[i]&1||S[f%n]>>t[i]&1)return false}return true}
  (function t(offen){if(l.length>=max||++k>20000)return;if(!offen.length){l.push(g.slice());return}var b=-1,bl=null;for(var i=0;i<offen.length;i++){var c=offen[i],q=T[c].filter(function(t){return passt(p.A[c],t)});if(!q.length)return;if(!bl||q.length<bl.length){bl=q;b=c;if(q.length===1)break}}
    var rest=offen.filter(function(c){return c!==b}),A=p.A[b];bl.forEach(function(v){v.forEach(function(z,i){var f=A.f[i];R[Math.floor(f/n)]|=1<<z;S[f%n]|=1<<z;g[f]=z});t(rest);v.forEach(function(z,i){var f=A.f[i];R[Math.floor(f/n)]&=~(1<<z);S[f%n]&=~(1<<z)})})})(p.A.map(function(a,i){return i}));l.k=k;return l}
return{lies:lies,wert:wert,zaehle:zaehle};
})();
if(typeof module!=='undefined')module.exports=Rechnen;else(function(){
var R=Raetsel,G=R.G,X=Rechnen,Z=40,F=[],wahl=-1,stift=false;
document.head.insertAdjacentHTML('beforeend','<style>.rf .gr{fill:transparent;transition:fill .15s}.rf.reihe .gr{fill:#f5bd1f1f}.rf.gleich .gr{fill:#f5bd1f55}.rf.wahl .gr{fill:#f5bd1fa8}.rf.falsch .za{fill:#d11a2a}.ak.rot text{fill:#d11a2a}.ak.gut text{fill:#1f8a4f}</style>');
function setz(v){if(wahl<0){R.sage('Tippe erst ein Feld an');return}G.zug(function(s){if(v===0){s.g[wahl]=0;s.m[wahl]=[]}else if(stift){if(s.g[wahl])return;var m=s.m[wahl],i=m.indexOf(v);if(i<0)m.push(v);else m.splice(i,1);m.sort()}else{s.g[wahl]=s.g[wahl]===v?0:v;s.m[wahl]=[];if(s.g[wahl])s.m.forEach(function(m,i){var n=G.p.n;if(i%n===wahl%n||Math.floor(i/n)===Math.floor(wahl/n)){var k=m.indexOf(v);if(k>=0)m.splice(k,1)}})}});Ton.spiel('tick',{laut:.5})}
R.level({id:'rechnen',name:'Rechenkästchen',satz:'Jede Zahl nur einmal pro Zeile und Spalte. Und jede Gruppe muss ihr Ergebnis treffen.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){var k=X.lies(R.zeile(LEVEL,n)).n;return k+' mal '+k},start:function(p){return{g:p.l.map(function(){return 0}),m:p.l.map(function(){return[]})}},
  knoepfe:[['m','Notizen','<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 013 3L8 18.500Z"/>',function(){return stift}],['l','Löschen','<path d="M9 5h11v14H9L3 12ZM12 9.500l5 5M17 9.500l-5 5"/>']],knopf:function(k){if(k==='m'){stift=!stift;G.knoepfe()}else setz(0)},ohneVorn:true,
  bau:function(p){
    var n=p.n,B=n*Z,i,d='';wahl=-1;G.svg(B+16,B+18,1.9);var h=G.rahmen(8,8,B,B);
    for(i=1;i<n;i++)h+='<path d="M'+(8+i*Z)+' 8v'+B+'M8 '+(8+i*Z)+'h'+B+'" stroke="#c9b08a" stroke-width=".9"/>';
    for(i=0;i<n*n;i++){var x=8+i%n*Z,y=8+Math.floor(i/n)*Z;if(i%n<n-1&&p.k[i]!==p.k[i+1])d+='M'+(x+Z)+' '+y+'v40';if(i<n*n-n&&p.k[i]!==p.k[i+n])d+='M'+x+' '+(y+Z)+'h40'}
    G.fest.innerHTML=h;
    F=p.l.map(function(c,i){var g=G.el('<rect class="gr" width="40" height="40"/><text class="za" x="20" y="24" font-size="22" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#22304f"></text><g class="no"></g>');g.setAttribute('transform','translate('+(8+i%n*Z)+' '+(8+Math.floor(i/n)*Z)+')');return g});
    G.el('<path d="'+d+'" stroke="#3a2415" stroke-width="2.600" stroke-linecap="round"/><rect x="8" y="8" width="'+B+'" height="'+B+'" fill="none" stroke="#3a2415" stroke-width="2.600" rx="1"/>');
    p.A.forEach(function(a){var i=a.f[0];a.g=G.el('<text x="'+(11+i%n*Z)+'" y="'+(19.5+Math.floor(i/n)*Z)+'" font-size="10.500" font-weight="750" fill="#5a3a1c">'+a.w+({'*':'×',':':':','-':'−','+':'+'}[a.o]||'')+'</text>')});
    G.zahlen(p.l.slice(0,n).map(function(x,i){return i+1}),function(v){setz(+v)});
    G.finger({runter:function(x,y){x=Math.floor((x-8)/Z);y=Math.floor((y-8)/Z);if(x<0||y<0||x>=n||y>=n)return false;wahl=y*n+x;G.male()}})},
  male:function(st,p){var n=p.n,w=wahl;F.forEach(function(g,i){var v=st.g[i],f=v&&st.g.some(function(u,j){return j!==i&&u===v&&(j%n===i%n||Math.floor(j/n)===Math.floor(i/n))});
      g.setAttribute('class','rf'+(i===w?' wahl':w>=0&&v&&v===st.g[w]?' gleich':w>=0&&(i%n===w%n||Math.floor(i/n)===Math.floor(w/n))?' reihe':'')+(f?' falsch':''));g.querySelector('.za').textContent=v||'';
      g.querySelector('.no').innerHTML=v?'':st.m[i].map(function(z){var k=z-1;return G.tx(9.5+k%4*7.2,22+Math.floor(k/4)*10,z,9,'#8a6a45')}).join('')});
    p.A.forEach(function(a){var v=a.f.map(function(i){return st.g[i]}),voll=v.every(Boolean);a.g.setAttribute('class','ak'+(voll?X.wert(a.o,v)===a.w?' gut':' rot':''))})},
  fertig:function(p,st){return st.g.every(function(v,i){return v===p.l[i]})},
  info:function(st){return[['Noch',st.g.filter(function(v){return!v}).length]]},werte:function(){return[]},
  tipp:function(p,st){var f=-1;st.g.forEach(function(v,i){if(v&&v!==p.l[i])f=i});if(f>=0){wahl=f;R.sage('Diese Zahl stimmt nicht',true);G.zug(function(s){s.g[f]=0});return}
    var b=-1,w=1e9;p.A.forEach(function(a){var o=a.f.filter(function(i){return!st.g[i]});if(o.length&&o.length*10+a.f.length<w){w=o.length*10+a.f.length;b=o[0]}});wahl=b;R.sage('Hier gehört die '+p.l[b]+' hin');G.zug(function(s){s.g[b]=p.l[b];s.m[b]=[]})}
});
})();
