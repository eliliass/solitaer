/* Baut die festen Level der Rätsel und schreibt sie nach <spiel>-level.js. Aufruf: node werkzeug/level-bau.js kisten
   Je Spiel 300 Level, nach Schwierigkeit geordnet, und 100 Extras für die Rätsel des Tages. Alles wird durchgelöst, wo es
   verlangt ist auch auf Eindeutigkeit geprüft. Die Zufallssaat ist fest. */
var fs=require('fs'),path=require('path'),W=path.join(__dirname,'..'),spiel=process.argv[2],s=12345+(spiel.charCodeAt(0)*977);
function z(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
function zz(n){return Math.floor(z()*n)}function misch(l){for(var i=l.length-1;i>0;i--){var j=zz(i+1),t=l[i];l[i]=l[j];l[j]=t}return l}
var X=require(path.join(W,spiel+'.js')),war={};
/* stufen: [[Anzahl, Bauplan], ...] je Abschnitt nach Schwere sortiert; der letzte Eintrag füllt die Tagesrätsel */
function bau(stufen,mache){var l=[];stufen.forEach(function(st){var a=[],v=0;while(a.length<st[0]){if(++v>4e5)throw Error('zu viele Versuche '+JSON.stringify(st));var r=mache(st[1]);if(!r||war[r.t])continue;war[r.t]=1;a.push(r)}a.sort(function(p,q){return p.s-q.s});l=l.concat(a);process.stderr.write(spiel+' '+l.length+' (Schwere '+a[0].s.toFixed(1)+' bis '+a[a.length-1].s.toFixed(1)+')\n')});return l}
var M={
kisten:function(){
  function mache(o){
    var b=o[1],h=o[2],k=o[0],N=b*h,w=new Array(N).fill(1),i;
    /* Raum aus zufälligen Rechtecken und ein paar Pfeilern */
    for(var q=0;q<o[4];q++){var rw=2+zz(3),rh=2+zz(3),x=1+zz(b-1-rw),y=1+zz(h-1-rh);if(x<1||y<1)continue;for(var v=y;v<y+rh&&v<h-1;v++)for(var u=x;u<x+rw&&u<b-1;u++)w[v*b+u]=0}
    for(q=0;q<zz(4);q++)w[(1+zz(h-2))*b+1+zz(b-2)]=1;
    var fl=[];w.forEach(function(c,i){if(!c)fl.push(i)});if(fl.length<k*3+5||fl.length>o[5])return null;
    var p={b:b,h:h,w:w,ziel:[],k:[],s:0},e=X.wege(p,fl[zz(fl.length)],[]);fl=fl.filter(function(i){return e[i]!==undefined});if(fl.length<k*3+5)return null;w.forEach(function(c,i){if(e[i]===undefined)w[i]=1});
    p.ziel=misch(fl.slice()).slice(0,k).sort(function(a,b){return a-b});
    /* rückwärts ziehen, Schicht für Schicht, die letzte Schicht ist am weitesten weg. Felder und Kisten als Bitmasken */
    var nr={},F=fl.length,D=[1,-1,b,-b],nb=[];if(F>31)return null;fl.forEach(function(c,i){nr[c]=i});for(i=0;i<F;i++)for(var d=0;d<4;d++){var ne=nr[fl[i]+D[d]];nb.push(ne===undefined?-1:ne)}
    function flut(s0,km){var m=1<<s0,neu=m;while(neu){var j=31-Math.clz32(neu);neu&=~(1<<j);for(var d=0;d<4;d++){var n=nb[j*4+d];if(n<0)continue;var t=1<<n;if(!(m&t)&&!(km&t)){m|=t;neu|=t}}}return m}
    var da=new Set(),schicht=[],zm=0;p.ziel.forEach(function(c){zm|=1<<nr[c]});
    function rein(s0,km,l){var r=flut(s0,km),m=31-Math.clz32(r&-r),key=(km>>>0)*32+m;if(da.has(key))return;da.add(key);l.push(km,r)}
    for(i=0;i<F;i++)if(!(zm>>i&1))rein(i,zm,schicht);var tiefe=0,letzte=schicht;
    while(schicht.length){if(da.size>400000||tiefe>o[6])return null;letzte=schicht;var neu=[];for(q=0;q<schicht.length;q+=2){var km=schicht[q],re=schicht[q+1];for(i=0;i<F;i++)if(km>>i&1)for(d=0;d<4;d++){var n1=nb[i*4+d];if(n1<0||!(re>>n1&1))continue;var n2=nb[n1*4+d];if(n2<0||km>>n2&1)continue;rein(n2,km&~(1<<i)|1<<n1,neu)}}schicht=neu;if(neu.length)tiefe++}
    if(tiefe<o[3]||tiefe>o[6])return null;
    var wa=zz(letzte.length/2)*2,a={k:[]},r=[];if(letzte[wa]&zm&&z()<.7)return null;for(i=0;i<F;i++){if(letzte[wa]>>i&1)a.k.push(fl[i]);if(letzte[wa+1]>>i&1)r.push(fl[i])}p.s=r[zz(r.length)];
    /* Rand abschneiden */
    var x0=b,x1=0,y0=h,y1=0;fl.forEach(function(i){var x=i%b,y=Math.floor(i/b);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
    function text(dreh){var R=[];for(var y=y0-1;y<=y1+1;y++){var t='';for(var x=x0-1;x<=x1+1;x++){var i=y*b+x,g=p.ziel.indexOf(i)>=0,c=a.k.indexOf(i)>=0;t+=w[i]?'#':c?g?'*':'$':i===p.s?g?'+':'@':g?'.':' '}R.push(t)}if(dreh){var Q=[];for(x=0;x<R[0].length;x++)Q.push(R.map(function(r){return r[x]}).join(''));R=Q}return R.join('/')}
    var t=text(x1-x0>y1-y0),pp=X.lies(t),l=X.loese(pp,pp.s,pp.k,150000);if(!l)return null;
    /* wechselt man oft die Kiste, ist es kniffliger als lange Wege */
    var wechsel=0,wo=-1;l.forEach(function(m){if(m[0]!==wo)wechsel++;wo=m[0]+m[1]});return{t:t,s:tiefe+wechsel*3}}
  /* Kisten, Breite, Höhe, kleinste Zahl Schübe, Räume, größte Fläche, größte Zahl Schübe */
  return bau([[6,[1,6,6,3,2,14,9]],[24,[2,7,7,6,3,18,18]],[40,[2,7,8,12,4,24,40]],[60,[3,8,8,14,4,24,45]],[60,[3,8,8,22,5,27,80]],[60,[4,8,9,24,5,27,90]],[50,[4,8,9,28,5,28,150]],[100,[3,8,8,18,5,26,60]]],mache)},
parken:function(){
  function wuerfel(o){
    var f=new Array(36).fill('.'),A=[];function setz(q,l,r,a){var c=[];for(var j=0;j<l;j++)c.push(q?r*6+a+j:(a+j)*6+r);if(c.some(function(i){return f[i]!=='.'}))return;var n=String.fromCharCode(65+A.length);c.forEach(function(i){f[i]=n});A.push([q,l,r,a])}
    setz(true,2,2,zz(4));for(var v=0;v<60&&A.length<o[1];v++){var q=z()<.45,l=z()<.3?3:2,r=zz(6);if(q&&r===2)continue;setz(q,l,r,zz(7-l))}
    /* Zustand als eine Zahl zur Basis 5, das geht viel schneller als Listen */
    var p=X.lies(f.join('')),n=p.length,P5=p.map(function(a,i){return Math.pow(5,i)}),feld=new Uint8Array(36),pos=new Uint8Array(n),q0=[0],i=0,war=new Map(),k;
    p.forEach(function(a,i){q0[0]+=a.o*P5[i]});war.set(q0[0],-1);
    function folge(key,fn){feld.fill(0);var r=key,i,j,a,st;for(i=0;i<n;i++){pos[i]=r%5;r=Math.floor(r/5);a=p[i];st=a.q?1:6;for(j=0;j<a.l;j++)feld[(a.q?a.r*6:a.r)+(pos[i]+j)*st]=1}
      for(i=0;i<n;i++){a=p[i];st=a.q?1:6;var b0=a.q?a.r*6:a.r;for(j=pos[i]-1;j>=0&&!feld[b0+j*st];j--)fn(key+(j-pos[i])*P5[i]);for(j=pos[i]+1;j+a.l<=6&&!feld[b0+(j+a.l-1)*st];j++)fn(key+(j-pos[i])*P5[i])}}
    while(i<q0.length){if(q0.length>(o[0]>14?9000:40000))return null;folge(q0[i++],function(k){if(!war.has(k)){war.set(k,-1);q0.push(k)}})}
    
    var l=q0.filter(function(x){return x%5===4});if(!l.length)return null;l.forEach(function(x){war.set(x,0)});i=0;while(i<l.length){var da=war.get(l[i]);folge(l[i++],function(k){if(war.get(k)<0){war.set(k,da+1);l.push(k)}})}
    var e=l[l.length-1],t=war.get(e);var eo=p.map(function(a,i){return Math.floor(e/P5[i])%5}),g=X.feld(p,eo);return{t:g.map(function(k){return k<0?'.':String.fromCharCode(65+k)}).join(''),s:t}}
  function mache(o){var r=wuerfel(o);return!r||r.s<o[0]||r.s>o[2]?null:r}
  return bau([[10,[3,6,5]],[25,[5,8,8]],[35,[8,10,12]],[50,[12,11,16]],[60,[16,12,20]],[60,[20,13,25]],[60,[25,13,60]],[100,[10,11,18]]],mache)},
tore:function(){
  /* o = [Breite, Höhe, Blöcke von, bis, Farben, Umräumzüge von, bis, Chance Pfeilblock, Chance Eis, Füllung] */
  var S='orul',gross=[9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28];
  function form(){var r=z();return r<.06?0:r<.3?1+zz(2):r<.42?3+zz(2):r<.55?5:r<.8?6+zz(4):r<.97?gross[zz(gross.length)]:29+zz(2)}
  function wuerfel(o){
    var b=o[0],h=o[1],p={b:b,h:h,T:[],B:[]},g=new Int8Array(b*h).fill(-1),n=o[2]+zz(o[3]-o[2]+1),v,nf=Math.min(n,o[4]),far=misch([0,1,2,3,4,5,6,7]).slice(0,nf),voll=0;
    for(v=0;v<400&&p.B.length<n;v++){var k=form(),F=X.FORM[k],x=zz(b-F.b+1),y=zz(h-F.h+1);if(F.b>b-1||F.h>h-1||!X.passt(p,g,F,x,y))continue;F.c.forEach(function(c){g[(y+c[1])*b+x+c[0]]=p.B.length});voll+=F.c.length;
      p.B.push({form:k,F:F,x:x,y:y,f:far[p.B.length%nf],r:z()<o[7]?(z()<.5?'h':'v'):'',eis:0})}
    if(p.B.length<n||voll/(b*h)<o[9])return null;
    /* ein Tor je Farbe, gerade so breit wie nötig oder etwas breiter */
    var rand={};
    for(var i=0;i<nf;i++){var mein=p.B.filter(function(q){return q.f===far[i]}),ok=false;
      for(v=0;v<40&&!ok;v++){var s=S[zz(4)],q=s==='l'||s==='r',L=q?h:b,br=Math.max.apply(0,mein.map(function(m){return q?m.F.h:m.F.b}))+(z()<.25?1:0),a=zz(Math.max(1,L-br+1));if(br>L||br>4)continue;if(mein.some(function(m){return m.r&&(m.r==='h')!==q}))continue;
        ok=true;for(var j=a;j<a+br;j++)if(rand[s+j])ok=false;if(ok){for(j=a;j<a+br;j++)rand[s+j]=1;p.T.push({s:s,a:a,l:br,f:far[i]})}}
      if(!ok)return null}
    p.B.forEach(function(q){if(!q.r&&z()<o[8])q.eis=1+zz(Math.min(8,Math.max(1,Math.floor(n*.6))))});
    /* nur Pfeile, die auch wirklich etwas bedeuten, und höchstens die Hälfte im Eis */
    if(p.B.filter(function(q){return q.eis}).length>n/2)return null;
    return p}
  function mache(o){var p=wuerfel(o);if(!p)return null;var st=X.start(p),l=X.loese(p,st,o[10]||500);if(!l||l.um<o[5]||l.um>o[6])return null;
    return{t:X.text(p),s:l.um*3+l.z+l.tief*2+p.B.filter(function(q){return q.eis||q.r}).length}}
  return bau([[8,[4,4,2,3,3,0,1,0,0,.3]],[22,[5,5,4,5,4,1,2,0,0,.45]],[30,[5,6,5,7,5,2,4,0,0,.55]],[60,[6,6,7,9,6,3,5,.12,0,.6]],[60,[6,7,8,10,7,4,7,.16,.08,.62]],[60,[6,7,9,11,7,6,10,.2,.12,.64]],[60,[7,7,10,13,8,7,20,.2,.14,.66]],[100,[6,6,7,10,6,4,7,.15,.1,.6]]],mache)},
eisweg:function(){
  function mache(o){
    var b=o[1],h=o[2],N=b*h,best=null;
    function pr(f){var p=X.lies(f.join('').replace(new RegExp('.{'+b+'}','g'),'$&/').slice(0,-1));var l=X.loese(p,p.s,0);return l?l.length:0}
    var f=new Array(N).fill('.'),fr=misch(f.map(function(c,i){return i})),n=Math.round(N*(.12+z()*.08)),i;for(i=0;i<n;i++)f[fr[i]]='#';f[fr[n]]='S';f[fr[n+1]]='G';for(i=0;i<o[3];i++)f[fr[n+2+i]]='f';for(i=0;i<o[4];i++)f[fr[n+12+i]]='o';
    var soll=o[0]+zz(o[5]-o[0]+1),w=pr(f);for(i=0;i<450;i++){var g=f.slice(),a=zz(N),c=zz(N),t=g[a];if(z()<.5){g[a]=g[c];g[c]=t}else if(t==='.')g[a]='#';else if(t==='#')g[a]='.';else continue;if(g.filter(function(x){return x==='#'}).length>N*.24)continue;var v=pr(g);if(v&&v>=w){w=v;f=g}if(w>=soll)break}
    if(w<o[0]||w>o[5])return null;return{t:f.join('').replace(new RegExp('.{'+b+'}','g'),'$&/').slice(0,-1),s:w}}
  /* kürzeste Lösung, Breite, Höhe, Fische, Schnee, längste Lösung */
  return bau([[8,[3,5,6,0,0,4]],[22,[5,6,7,0,0,8]],[35,[6,7,8,1,0,10]],[45,[9,8,9,1,1,13]],[60,[12,8,10,2,2,16]],[65,[16,9,11,2,3,20]],[65,[20,9,12,3,3,40]],[100,[9,8,9,1,1,14]]],mache)},
koenigin:function(){
  function mache(n){
    for(;;){var q=misch(Array.from({length:n},function(a,i){return i}));if(q.every(function(c,i){return!i||Math.abs(c-q[i-1])>1}))break}
    var f=new Array(n*n).fill(-1),rand=[];q.forEach(function(c,r){f[r*n+c]=r});
    function nb(i){var l=[];if(i%n)l.push(i-1);if(i%n<n-1)l.push(i+1);if(i>=n)l.push(i-n);if(i<n*n-n)l.push(i+n);return l}
    var gew=q.map(function(){return .25+z()*z()*3});while(f.indexOf(-1)>=0){var i=zz(n*n);if(f[i]<0)continue;if(z()>gew[f[i]])continue;var m=nb(i).filter(function(j){return f[j]<0});if(m.length)f[m[zz(m.length)]]=f[i]}
    function ganz(c){var l=[];f.forEach(function(v,i){if(v===c)l.push(i)});if(!l.length)return false;var s=[l[0]],da={};da[l[0]]=1;var k=1;while(s.length)nb(s.pop()).forEach(function(j){if(f[j]===c&&!da[j]){da[j]=1;k++;s.push(j)}});return k===l.length}
    for(var v=0;v<260;v++){var l=X.loesungen(n,f,3);if(l.length===1){var nr={},k=0,t=f.map(function(c){if(nr[c]===undefined)nr[c]=k++;return nr[c].toString(36)}).join('');return{t:t+'|'+q.map(function(c){return c.toString(36)}).join(''),s:n*100+Math.log(l.k)*10}}
      var a=l.filter(function(x){return x.join()!==q.join()})[0];if(!a)return null;var zellen=misch(a.map(function(c,r){return r*n+c}).filter(function(i){return q[Math.floor(i/n)]!==i%n})),ok=false;
      for(var y=0;y<zellen.length&&!ok;y++){var c=zellen[y],alt=f[c],nn=misch(nb(c).filter(function(j){return f[j]!==alt}));for(var u=0;u<nn.length&&!ok;u++){f[c]=f[nn[u]];if(ganz(alt))ok=true;else f[c]=alt}}if(!ok)return null}
    return null}
  return bau([[10,5],[30,6],[60,7],[75,8],[75,9],[50,10],[100,8]],mache)},
sonne:function(){
  function mache(o){
    var n=o[0],g=X.zaehle(n,new Array(n*n).fill(0),[],1,z)[0];if(!g)return null;var zei=[],m=o[1]+zz(3),da={};while(zei.length<m){var i=zz(n*n),r=z()<.5;if(r&&i%n===n-1||!r&&i>=n*n-n||da[i+'r'+r])continue;da[i+'r'+r]=1;var j=r?i+1:i+n;zei.push([i,j,g[i]===g[j]])}
    var v=g.slice();misch(g.map(function(x,i){return i})).forEach(function(i){var a=v[i];v[i]=0;var l=X.zaehle(n,v,zei,2);if(l.length!==1||l.k>o[2])v[i]=a});
    var l=X.zaehle(n,v,zei,2);return{t:g.join('')+'|'+v.join('')+'|'+zei.map(function(s){return s[0]+(s[1]===s[0]+1?'r':'u')+(s[2]?'=':'x')}).join(','),s:n*100+l.k*8-v.filter(Boolean).length*2}}
  /* Größe, Zeichen, wie viel Vorausdenken erlaubt ist */
  return bau([[10,[4,2,1]],[50,[6,5,1]],[60,[6,4,5]],[60,[8,8,3]],[60,[8,6,15]],[60,[10,10,15]],[100,[8,8,3]]],mache)},
bruecken:function(){
  function mache(o){
    var b=o[1],h=o[2],f=new Array(b*h).fill(0),I=[],E=[],a={x:zz(b),y:zz(h),n:0};I.push(a);f[a.y*b+a.x]=a;
    for(var v=0;v<900&&I.length<o[0];v++){var i=I[zz(I.length)],d=[[1,0],[-1,0],[0,1],[0,-1]][zz(4)],w=2+zz(o[3]),x=i.x+d[0]*w,y=i.y+d[1]*w;if(x<0||y<0||x>=b||y>=h)continue;var ok=!f[y*b+x];for(var k=1;k<w;k++)if(f[(i.y+d[1]*k)*b+i.x+d[0]*k])ok=false;
      /* Nachbarfelder frei lassen, sonst kleben Inseln aneinander */if([[1,0],[-1,0],[0,1],[0,-1]].some(function(e){var u=x+e[0],t=y+e[1];return u>=0&&t>=0&&u<b&&t<h&&f[t*b+u]&&f[t*b+u].n!==undefined}))ok=false;
      if(!ok)continue;var j={x:x,y:y,n:0},m=z()<.45?2:1;I.push(j);f[y*b+x]=j;for(k=1;k<w;k++)f[(i.y+d[1]*k)*b+i.x+d[0]*k]=1;i.n+=m;j.n+=m}
    if(I.length<o[0])return null;
    /* ein paar Ringe schließen */
    I.forEach(function(i){[[1,0],[0,1]].forEach(function(d){if(z()>.5)return;for(var k=1;;k++){var x=i.x+d[0]*k,y=i.y+d[1]*k;if(x>=b||y>=h)return;var c=f[y*b+x];if(c===1)return;if(c){if(k<2)return;var m=z()<.4?2:1;i.n+=m;c.n+=m;for(var q=1;q<k;q++)f[(i.y+d[1]*q)*b+i.x+d[0]*q]=1;return}}})});
    if(I.some(function(i){return i.n>8||!i.n}))return null;var R=[];for(var y=0;y<h;y++){var t='';for(var x=0;x<b;x++){var c=f[y*b+x];t+=c&&c.n?c.n:'.'}R.push(t)}
    while(/^\.+$/.test(R[0]))R.shift();while(/^\.+$/.test(R[R.length-1]))R.pop();while(R.every(function(r){return r[0]==='.'}))R=R.map(function(r){return r.slice(1)});while(R.every(function(r){return r[r.length-1]==='.'}))R=R.map(function(r){return r.slice(0,-1)});
    t=R.join('/');var l=X.loese(X.lies(t),2);return l.length===1&&l.k<2900?{t:t,s:o[0]*10+Math.log(l.k)*12}:null}
  return bau([[8,[5,5,5,2]],[22,[8,6,7,3]],[40,[11,7,8,3]],[50,[15,7,9,3]],[60,[20,8,10,3]],[60,[25,9,11,3]],[60,[31,9,12,3]],[100,[18,8,10,3]]],mache)},
zelte:function(){
  function mache(o){
    var b=o[0],h=o[1],f=new Array(b*h).fill('.'),p={b:b,h:h,f:f},n=0;misch(f.map(function(c,i){return i})).forEach(function(i){if(n>=o[2]||f[i]!=='.')return;var x=i%b,y=Math.floor(i/b);for(var u=-1;u<2;u++)for(var v=-1;v<2;v++)if(x+u>=0&&y+v>=0&&x+u<b&&y+v<h&&f[(y+v)*b+x+u]==='z')return;var m=X.neben(p,i).filter(function(j){return f[j]==='.'});if(!m.length)return;f[i]='z';f[m[zz(m.length)]]='T';n++});
    if(n<o[2])return null;var t=f.join('').replace(new RegExp('.{'+b+'}','g'),'$&/').slice(0,-1),l=X.zaehle(X.lies(t),2);return l.length===1&&l.k<190000?{t:t,s:b*h+Math.log(l.k)*8}:null}
  return bau([[8,[5,5,5]],[22,[6,6,7]],[40,[7,7,9]],[50,[8,8,12]],[60,[8,10,16]],[60,[9,11,20]],[60,[10,12,24]],[100,[8,9,14]]],mache)},
rechnen:function(){
  function mache(o){
    var n=o[0],r=misch(Array.from({length:n},function(a,i){return i})),c=misch(r.slice()),q=misch(r.slice()),l=[],i;for(i=0;i<n*n;i++)l.push(q[(r[Math.floor(i/n)]+c[i%n])%n]+1);
    /* Zyklen vertauschen, damit es nicht nach Muster aussieht */
    for(var v=0;v<30;v++){var a=zz(n),b=zz(n);if(a===b)continue;var s0=zz(n),x=s0,weg=[];do{weg.push(x);var w=l[b*n+x];x=-1;for(var k=0;k<n;k++)if(l[a*n+k]===w)x=k}while(x!==s0);if(weg.length<n)weg.forEach(function(x){var t=l[a*n+x];l[a*n+x]=l[b*n+x];l[b*n+x]=t})}
    var f=new Array(n*n).fill(-1),K=[];misch(f.map(function(c,i){return i})).forEach(function(i){if(f[i]>=0)return;var g=z(),m=g<o[2]?1:g<.6?2:g<.9?3:4,w=[i];f[i]=K.length;while(w.length<m){var nb=[];w.forEach(function(j){if(j%n)nb.push(j-1);if(j%n<n-1)nb.push(j+1);if(j>=n)nb.push(j-n);if(j<n*n-n)nb.push(j+n)});nb=nb.filter(function(j){return f[j]<0});if(!nb.length)break;var j=nb[zz(nb.length)];f[j]=K.length;w.push(j)}K.push(w.sort(function(a,b){return a-b}))});
    if(K.length>35||K.filter(function(w){return w.length===1}).length>o[1])return null;
    var A=K.map(function(w){var v=w.map(function(i){return l[i]}),O=w.length===1?['']:w.length===2?(Math.max(v[0],v[1])%Math.min(v[0],v[1])?['+','-','-','*']:['+','-',':',':','*']):['+','+','*'],op=O[zz(O.length)];if(o[3]&&op)op='+';return X.wert(op,v)+op});
    var t=l.join('')+'|'+f.map(function(c){return c.toString(36)}).join('')+'|'+A.join(','),e=X.zaehle(X.lies(t),2);return e.length===1&&e.k<15000?{t:t,s:n*100+Math.log(e.k)*15}:null}
  /* Größe, höchstens so viele geschenkte Felder, Anteil, nur plus */
  return bau([[8,[3,3,.2,1]],[32,[4,3,.12,0]],[70,[5,3,.07,0]],[90,[6,3,.05,0]],[100,[7,4,.05,0]],[100,[5,3,.07,0]]],mache)},
flaechen:function(){
  function mache(o){
    var b=o[0],h=o[1],f=new Array(b*h).fill(-1),Q=[],i;while((i=f.indexOf(-1))>=0){var x=i%b,y=Math.floor(i/b),l=[];for(var w=1;w<=Math.min(o[2],b-x);w++){if(f[i+w-1]>=0)break;for(var k=1;k<=Math.min(o[2],h-y);k++){if(w*k>1&&w*k<=o[3])l.push([x,y,w,k],[x,y,w,k].concat(0).slice(0,4))}}if(!l.length)return null;
      var r=l[zz(l.length)];if(r[2]===1||r[3]===1)r=l[zz(l.length)];for(var v=r[1];v<r[1]+r[3];v++)for(var u=r[0];u<r[0]+r[2];u++)f[v*b+u]=Q.length;Q.push(r)}
    var g=new Array(b*h).fill('.');Q.forEach(function(r){g[(r[1]+zz(r[3]))*b+r[0]+zz(r[2])]=(r[2]*r[3]).toString(36)});var t=g.join('').replace(new RegExp('.{'+b+'}','g'),'$&/').slice(0,-1),p=X.lies(t),l=X.loese(p,2);if(l.length!==1)return null;
    return{t:t,s:b*h+X.moeglich(p).reduce(function(a,m){return a+Math.log(m.length)},0)*2+Math.log(l.k)*6}}
  return bau([[8,[4,5,3,6]],[22,[5,6,4,9]],[40,[6,7,4,12]],[50,[7,8,5,12]],[60,[8,9,5,15]],[60,[8,11,6,16]],[60,[9,12,6,20]],[100,[7,9,5,15]]],mache)},
faeden:function(){
  function mache(o){
    var b=o[0],h=o[1],N=b*h;function nb(i){var l=[];if(i%b)l.push(i-1);if(i%b<b-1)l.push(i+1);if(i>=b)l.push(i-b);if(i<N-b)l.push(i+b);return l}
    var w=pfad(b,h,nb,N*6),f=new Array(N).fill(-1),W=[],akt=null;
    /* den langen Weg zerschneiden, sobald ein Faden sich selbst berühren würde */
    w.forEach(function(i){var n=akt?nb(i).filter(function(j){return f[j]===W.length-1}).length:9;if(n>1||akt&&akt.length>=o[3]){akt=[];W.push(akt)}f[i]=W.length-1;akt.push(i)});
    for(var v=0;v<300;v++){var los=false;for(var a=0;a<W.length;a++)for(var c=0;c<W.length;c++){if(a===c||!W[a].length||!W[c].length)continue;[[0,0],[0,1],[1,0],[1,1]].forEach(function(q){if(!W[a].length||!W[c].length)return;var A=q[0]?W[a].slice().reverse():W[a],C=q[1]?W[c].slice().reverse():W[c];if(A.length+C.length>o[3])return;if(nb(A[A.length-1]).indexOf(C[0])<0)return;var k=0;A.forEach(function(i){nb(i).forEach(function(j){if(C.indexOf(j)>=0)k++})});if(k!==1)return;W[a]=A.concat(C);W[c]=[];los=true})}if(!los)break}
    W=W.filter(function(x){return x.length});if(W.length>o[2]||W.length<o[2]-2||W.some(function(x){return x.length<3}))return null;
    W=misch(W);W.forEach(function(x,c){x.forEach(function(i){f[i]=c})});
    var kurz=W.filter(function(x){return x.length<4}).length,um=W.reduce(function(s,x){var d=Math.abs(x[0]%b-x[x.length-1]%b)+Math.abs(Math.floor(x[0]/b)-Math.floor(x[x.length-1]/b))+1;return s+x.length-d},0);if(kurz>o[2]/3)return null;
    return{t:f.map(function(c){return String.fromCharCode(97+c)}).join('').replace(new RegExp('.{'+b+'}','g'),'$&/').slice(0,-1),s:N+um}}
  /* Breite, Höhe, höchstens Farben, längster Faden */
  return bau([[8,[5,5,5,11]],[32,[5,6,6,14]],[40,[6,7,7,16]],[40,[7,8,8,18]],[60,[8,9,10,20]],[60,[8,10,11,22]],[60,[9,11,12,26]],[100,[7,9,9,18]]],mache)},
strich:function(){
  function mache(o){
    var b=o[0],h=o[1],N=b*h;function nb(i){var l=[];if(i%b)l.push(i-1);if(i%b<b-1)l.push(i+1);if(i>=b)l.push(i-b);if(i<N-b)l.push(i+b);return l}
    var w=pfad(b,h,nb,N*8),st=[0,N-1],wand={},i;for(i=1;i<o[2]-1;i++)st.push(Math.max(1,Math.min(N-2,Math.round(i*(N-1)/(o[2]-1)+(z()-.5)*4))));
    function text(){st=st.filter(function(x,i){return st.indexOf(x)===i}).sort(function(p,q){return p-q});return b+','+h+','+w[0]+'|'+w.slice(1).map(function(c,i){var d=c-w[i];return d===1?'r':d===-1?'l':d===b?'u':'o'}).join('')+'|'+st.join()+'|'+Object.keys(wand).join()}
    for(var v=0;v<40;v++){var t=text(),l=X.loese(X.lies(t),2,60000);if(l&&l.length===1){var wz=Object.keys(wand).length;if(st.length>o[3]||wz>o[4])return null;return{t:t,s:N*2-st.length*2+wz}}
      var a=l&&l.filter(function(x){return x.join()!==w.join()})[0];if(!a){st.push(1+zz(N-2));continue}
      /* ein anderer Weg geht auch: dort eine Wand hinstellen, wo nur er langgeht, oder eine Zahl mehr */
      var K={};for(i=1;i<N;i++){K[w[i]+'-'+w[i-1]]=1;K[w[i-1]+'-'+w[i]]=1}var fr=[];for(i=1;i<N;i++)if(!K[a[i]+'-'+a[i-1]])fr.push([Math.min(a[i],a[i-1]),Math.max(a[i],a[i-1])]);
      if(z()<o[5]&&fr.length){var q=fr[zz(fr.length)];wand[q[0]+(q[1]===q[0]+1?'r':'u')]=1}else{for(i=0;i<N&&a[i]===w[i];)i++;st.push(Math.min(N-2,i+zz(3)))}}
    return null}
  /* Breite, Höhe, Zahlen am Anfang, höchstens Zahlen, höchstens Wände, Anteil Wände */
  return bau([[10,[4,4,4,7,3,.3]],[30,[5,5,5,9,5,.3]],[50,[5,6,5,10,7,.4]],[60,[6,6,6,11,8,.5]],[60,[6,7,6,12,10,.55]],[50,[7,7,7,14,12,.55]],[40,[7,8,7,16,14,.55]],[100,[6,7,6,13,9,.5]]],mache)},
hoelzer:function(){
  function mache(o){
    var art=misch(o[0].slice())[0],g=o[1],a=zz(g)+(g>10&&z()<.8?10:0),b=zz(g>10?g:10),pl=z()<.5,c=pl?a+b:a-b;if(c<0||c>99||a>99)return null;var r=a+(pl?'+':'-')+b+'='+c;if(r.length>8)return null;
    var m=X.maske(r),P=X.plaetze(r),voll=misch(P.filter(function(p){return m[p[0]]>>p[1]&1})),leer=misch(P.filter(function(p){return!(m[p[0]]>>p[1]&1)})),n=+art[1],i;if(leer.length<2)return null;
    /* rückwärts: aus der richtigen Rechnung eine falsche machen */
    for(i=0;i<(art[0]==='w'?0:n);i++)m[voll[i][0]]^=1<<voll[i][1];for(i=0;i<(art[0]==='d'?0:n);i++)m[leer[i][0]]^=1<<leer[i][1];
    var t=X.text(r,m);if(!t||X.stimmt(t,X.maske(t))||t.split(/[+=-]/).some(function(x){return x.length>1&&x[0]==='0'}))return null;
    var l=X.loesungen(t,art);if(!l.length||l.length>o[2])return null;
    /* was mit zweien gehen soll, darf nicht schon mit einem gehen */if(n===2&&X.loesungen(t,'u1').length)return null;
    return{t:art+'|'+t,s:(n===2?100:0)+t.length*6+(4-l.length)*4+z()*8}}
  return bau([[30,[['u1','u1','w1','d1'],10,4]],[40,[['u1','u1','u1','w1','d1'],10,3]],[60,[['u1','u1','u1','w1','d1'],30,2]],[50,[['u1'],90,1]],[40,[['u2'],10,3]],[40,[['u2','u2','u2','u1'],30,2]],[40,[['u2'],90,1]],[100,[['u1'],60,1]]],mache)},
zielzahl:function(){
  function mache(o){
    var n=o[0],l=[],i;for(i=0;i<n;i++)l.push(z()<o[3]?[10,15,20,25,50,75,100][zz(7)]:1+zz(z()<.3?12:9));
    var a=l.slice(),k=0;while(a.length>1){misch(a);var x=Math.max(a[0],a[1]),y=Math.min(a[0],a[1]),O=['+','-','*','*',':',':'],v=X.rechne(x,O[zz(6)],y);if(v<=0||v>2000)return null;a=[v].concat(a.slice(2))}
    var t=a[0];if(t<o[1]||t>o[2]||l.indexOf(t)>=0)return null;
    /* so wenige Schritte wie möglich: erst wenn es kürzer nicht geht, zählt es */
    var w=X.loese(l,t,n-1);if(!w||w.length<n-1-(n>5?1:0))return null;
    var s=w.length*30+Math.log(t)*6;w.forEach(function(q){if(q[1]===':')s+=14;if(q[1]==='-')s+=5});return{t:l.sort(function(p,q){return p-q}).join()+'>'+t,s:s}}
  /* Anzahl Zahlen, kleinstes Ziel, größtes Ziel, Anteil großer Zahlen */
  return bau([[30,[3,5,60,0]],[70,[4,10,120,.05]],[60,[4,40,400,.2]],[70,[5,30,300,.1]],[40,[5,100,999,.2]],[30,[6,100,999,.15]],[100,[4,20,200,.1]]],mache)}
};
/* zufälliger Weg durch alle Felder: Schlange, die an den Enden immer wieder umgehängt wird */
function pfad(b,h,nb,k){var w=[],i,y;for(y=0;y<h;y++)for(i=0;i<b;i++)w.push(y*b+(y%2?b-1-i:i));for(i=0;i<k;i++){if(z()<.5)w.reverse();var e=w[w.length-1],m=nb(e).filter(function(j){return j!==w[w.length-2]}),j=w.indexOf(m[zz(m.length)]);w=w.slice(0,j+1).concat(w.slice(j+1).reverse())}return w}
/* Mit "reise" als zweitem Wort kommen Level 301 bis 1000 dazu: sieben Reisen zu je 100, jede von mittel bis sehr schwer.
   Die ersten 400 Zeilen bleiben dabei, wie sie sind, sonst stimmt der Fortschritt der Spieler nicht mehr. Aufruf: node werkzeug/level-bau.js kisten reise */
if(process.argv[3]==='reise'){
  var alt=require(path.join(W,spiel+'-level.js')).slice(0,400);alt.forEach(function(t){war[t]=1});s+=777777;var bauRoh=bau;
  bau=function(st,mache){var l=st.slice(0,-1),aus=[[],[],[],[],[],[],[]],q=[0,0,175,175,175,105,70];
    /* die letzten fünf Baupläne (mittel bis Meister), sortiert, dann reihum auf die Reisen verteilt */
    bauRoh(l.slice(-5).map(function(x,i){return[q[i+2],x[1]]}),mache).forEach(function(r,i){aus[i%7].push(r)});return[].concat.apply([],aus)};
  var L=M[spiel]();if(L.length!==700)throw Error(spiel+': '+L.length);schreib(alt.concat(L.map(function(x){return x.t})));
}else{var L=M[spiel]();if(L.length!==400)throw Error(spiel+': '+L.length);schreib(L.map(function(x){return x.t}))}
function schreib(l){fs.writeFileSync(path.join(W,spiel+'-level.js'),'/* '+spiel+': 300 Level, 100 Tagesrätsel'+(l.length>400?', dann Level 301 bis 1000':'')+', gebaut mit werkzeug/level-bau.js */\nvar LEVEL=`\n'+l.join('\n')+'\n`.trim().split("\\n");if(typeof module!=="undefined")module.exports=LEVEL;\n')}
