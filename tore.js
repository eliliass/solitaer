/* Farbtore: bunte Blöcke verschieben und durch das Tor ihrer Farbe hinausschieben. Reine Logik zuerst, die läuft auch in Node.
   Level als Text 'bh|Tore|Blöcke'. Tor = Seite (o r u l), Anfang, Länge, Farbe. Block = Form, x, y, Farbe, Zusatz:
   . frei, h nur waagerecht, v nur senkrecht, 1 bis 9 eingefroren, bis so viele Blöcke draußen sind */
var Tore=(function(){
var ROH=['1','11','1/1','111','1/1/1','11/11','10/11','01/11','11/10','11/01','100/111','001/111','111/100','111/001','10/10/11','01/01/11','11/10/10','11/01/01','010/111','111/010','10/11/10','01/11/01','111/111','11/11/11','111/101','101/111','11/10/11','11/01/11','010/111/010','1111','1/1/1/1'],NAME='abcdefghijklmnopqrstuvwxyzABCDEFG';
var FORM=ROH.map(function(t){var z=t.split('/'),c=[];z.forEach(function(r,y){r.split('').forEach(function(k,x){if(k==='1')c.push([x,y])})});return{c:c,b:z[0].length,h:z.length}});
function lies(t){var q=t.split('|'),T=[],B=[],i;
  for(i=0;i<q[1].length;i+=4)T.push({s:q[1][i],a:+q[1][i+1],l:+q[1][i+2],f:+q[1][i+3]});
  for(i=0;i<q[2].length;i+=5){var e=q[2][i+4];B.push({form:NAME.indexOf(q[2][i]),x:+q[2][i+1],y:+q[2][i+2],f:+q[2][i+3],r:e==='h'||e==='v'?e:'',eis:+e||0})}
  B.forEach(function(b){b.F=FORM[b.form]});return{b:+q[0][0],h:+q[0][1],T:T,B:B}}
function text(p){return p.b+''+p.h+'|'+p.T.map(function(t){return t.s+t.a+t.l+t.f}).join('')+'|'+p.B.map(function(b){return NAME[b.form]+b.x+b.y+b.f+(b.r||b.eis||'.')}).join('')}
/* st = je Block seine Stelle y*b+x oder -1, wenn er draußen ist */
function start(p){return p.B.map(function(b){return b.y*p.b+b.x})}
function weg(st){var n=0;st.forEach(function(s){if(s<0)n++});return n}
function gitter(p,st,ohne){var g=new Int8Array(p.b*p.h).fill(-1);st.forEach(function(s,k){if(s<0||k===ohne)return;p.B[k].F.c.forEach(function(c){g[s+c[1]*p.b+c[0]]=k})});return g}
function passt(p,g,F,x,y){if(x<0||y<0||x+F.b>p.b||y+F.h>p.h)return false;for(var i=0;i<F.c.length;i++)if(g[(y+F.c[i][1])*p.b+x+F.c[i][0]]>=0)return false;return true}
/* Tor, durch das Block k an der Stelle x,y hinausdarf. g ohne den Block selbst */
function tor(p,g,k,x,y){
  var b=p.B[k],F=b.F;
  for(var i=0;i<p.T.length;i++){var t=p.T[i];if(t.f!==b.f)continue;var q=t.s==='l'||t.s==='r';if(b.r&&(b.r==='h')!==q)continue;
    if(t.s==='l'?x!==0:t.s==='r'?x+F.b!==p.b:t.s==='o'?y!==0:y+F.h!==p.h)continue;
    if(q?(y<t.a||y+F.h>t.a+t.l):(x<t.a||x+F.b>t.a+t.l))continue;
    var ok=true;F.c.forEach(function(c){var cx=x+c[0],cy=y+c[1];while(cx>=0&&cy>=0&&cx<p.b&&cy<p.h){if(g[cy*p.b+cx]>=0)ok=false;if(t.s==='l')cx--;else if(t.s==='r')cx++;else if(t.s==='o')cy--;else cy++}});
    if(ok)return t}
  return null;
}
/* alle Stellen, die Block k durch Schieben erreicht */
function stellen(p,g,k,s){
  var F=p.B[k].F,r=p.B[k].r,l=[s],da={},i=0;da[s]=1;
  while(i<l.length){var c=l[i++],x=c%p.b,y=(c-x)/p.b;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){if(r==='h'&&d[1]||r==='v'&&d[0])return;var n=(y+d[1])*p.b+x+d[0];if(x+d[0]<0||x+d[0]>=p.b||da[n])return;if(passt(p,g,F,x+d[0],y+d[1])){da[n]=1;l.push(n)}})}
  return l;
}
function raus(p,st,k){/* kann Block k jetzt hinaus? */var g=gitter(p,st,k),l=stellen(p,g,k,st[k]);for(var i=0;i<l.length;i++){var x=l[i]%p.b,t=tor(p,g,k,x,(l[i]-x)/p.b);if(t)return[k,l[i],t]}return null}
/* Ein Block draußen macht nur Platz. Deshalb darf man immer sofort hinausschieben, was geht, und sucht nur bis zum nächsten.
   Ergebnis: Liste [Block, Stelle, Tor oder null] bis der nächste Block draußen ist */
function bisRaus(p,st,grenze){
  var w=weg(st),q=[{s:st,v:null}],war={},i=0,k,r;war[st.join()]=1;
  while(i<q.length){var z=q[i++];
    for(k=0;k<p.B.length;k++)if(z.s[k]>=0&&p.B[k].eis<=w&&(r=raus(p,z.s,k))){var l=[r];for(;z.v;z=z.v)l.push(z.m);return l.reverse()}
    if(q.length>(grenze||3000))return null;
    for(k=0;k<p.B.length;k++){if(z.s[k]<0||p.B[k].eis>w)continue;if(z.m&&z.m[0]===k)continue;
      stellen(p,gitter(p,z.s,k),k,z.s[k]).forEach(function(s){if(s===z.s[k])return;var n=z.s.slice();n[k]=s;var key=n.join();if(war[key])return;war[key]=1;q.push({s:n,v:z,m:[k,s,null]})})}}
  return null;
}
/* ganze Lösung: Zahl der Züge und wie viele davon nur Platz machen */
function loese(p,st,grenze){st=st.slice();var zuege=0,um=0,tief=0;while(weg(st)<p.B.length){var l=bisRaus(p,st,grenze);if(!l)return null;l.forEach(function(m){st[m[0]]=m[2]?-1:m[1]});zuege+=l.length;um+=l.length-1;tief=Math.max(tief,l.length-1)}return{z:zuege,um:um,tief:tief}}
return{FORM:FORM,lies:lies,text:text,start:start,weg:weg,gitter:gitter,passt:passt,tor:tor,stellen:stellen,raus:raus,bisRaus:bisRaus,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Tore;else(function(){
var R=Raetsel,G=R.G,P=Tore,Z=40,RA=17,W=[],TW=[],griff=null,lauf=0;
/* hell, mitte, dunkel, Tiefe */
var F=[['#ff8b95','#ec3549','#b51830','#7a0c20'],['#8dbcff','#2f7be8','#1a56b4','#0d3674'],['#ffe98d','#f6c21d','#c98f05','#865c00'],['#8cf0a6','#2bb561','#14833f','#085427'],['#d6adff','#9349e2','#662bab','#411673'],['#ffc384','#f5831f','#c05a06','#803800'],['#8eeef0','#17aebb','#0a7c88','#04515a'],['#ffb4dc','#ee5aa8','#b8317b','#7d1750']];
/* jede Farbe hat auch ein Zeichen, damit man sie nicht nur an der Farbe erkennt */
var ZEI=['<circle r="6.500"/>','<path d="M0 -8L7 6H-7Z"/>','<path d="M0 -8.500L2.500 -2.600 8.600 -2.300 3.900 1.700 5.400 7.700 0 4.300 -5.400 7.700 -3.900 1.700 -8.600 -2.300 -2.500 -2.600Z"/>','<path d="M0 -8L8 0 0 8 -8 0Z"/>','<path d="M-2.600 -7.500H2.600V-2.600H7.500V2.600H2.600V7.500H-2.600V2.600H-7.500V-2.600H-2.600Z"/>','<rect x="-6" y="-6" width="12" height="12" rx="2"/>','<path d="M0 -8C5 -2 7 1 7 3.500A7 6 0 0 1 -7 3.500C-7 1 -5 -2 0 -8Z"/>','<path d="M0 7.500C-10 0 -8 -7 -3.800 -7 -1.500 -7 0 -5 0 -3.500 0 -5 1.500 -7 3.800 -7 8 -7 10 0 0 7.500Z"/>'];
function zeichen(f,x,y,k,a){return'<g transform="translate('+x+' '+y+') scale('+k+')" '+(a||'')+'>'+ZEI[f]+'</g>'}
/* Umriss einer Form: Kanten ablaufen, um e einrücken, Ecken mit Radius r runden */
function umriss(FO,e,r){
  var da={},K={},i;FO.c.forEach(function(c){da[c]=1});
  FO.c.forEach(function(c){var x=c[0],y=c[1];if(!da[[x,y-1]])K[[x,y]]=[x+1,y];if(!da[[x+1,y]])K[[x+1,y]+'r']=[x+1,y+1];if(!da[[x,y+1]])K[[x+1,y+1]+'u']=[x,y+1];if(!da[[x-1,y]])K[[x,y+1]+'l']=[x,y]});
  /* Punkte verketten. Alle Formen hängen zusammen und haben keine Löcher */
  var l=[];for(var k in K)l.push([k.replace(/[a-z]/,'').split(',').map(Number),K[k]]);
  var w=[l.shift()];while(l.length){var z=w[w.length-1][1];for(i=0;i<l.length&&(l[i][0][0]!==z[0]||l[i][0][1]!==z[1]);)i++;w.push(l.splice(i,1)[0])}
  var V=[];w.forEach(function(s,i){var v=w[(i+w.length-1)%w.length],d1=[v[1][0]-v[0][0],v[1][1]-v[0][1]],d2=[s[1][0]-s[0][0],s[1][1]-s[0][1]];if(d1[0]===d2[0]&&d1[1]===d2[1])return;
    V.push([s[0][0]*Z+e*(-d1[1]-d2[1]),s[0][1]*Z+e*(d1[0]+d2[0]),d1,d2,d1[0]*d2[1]-d1[1]*d2[0]>0])});
  return'M'+V.map(function(v){var q=v[4]?r:r*.55;return(v[0]-v[2][0]*q).toFixed(1)+' '+(v[1]-v[2][1]*q).toFixed(1)+'Q'+v[0].toFixed(1)+' '+v[1].toFixed(1)+' '+(v[0]+v[3][0]*q).toFixed(1)+' '+(v[1]+v[3][1]*q).toFixed(1)}).join('L')+'Z';
}
function blockBild(b){
  var c=F[b.f],O=b.F,a=umriss(O,1.5,10),in1=umriss(O,5.5,7),h='';
  /* Schatten, Seite, Körper, Kante oben, vertiefte Fläche */
  h+='<path class="sch" d="'+a+'" transform="translate(0 7)" fill="#000" opacity=".3"/><path d="'+a+'" transform="translate(0 4)" fill="'+c[3]+'"/><path d="'+a+'" transform="translate(0 2)" fill="'+c[2]+'"/><path d="'+a+'" fill="url(#tb'+b.f+')"/><path d="'+a+'" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.300" transform="translate(0 .7)"/><path d="'+in1+'" fill="'+c[2]+'" opacity=".55"/><path d="'+in1+'" transform="translate(0 1.800)" fill="url(#ti'+b.f+')"/>';
  /* Zeichen auf dem Feld, das der Mitte am nächsten liegt */
  var m=O.c.slice().sort(function(p,q){function d(c){return Math.hypot(c[0]-(O.b-1)/2,c[1]-(O.h-1)/2)}return d(p)-d(q)})[0],x=(m[0]+.5)*Z,y=(m[1]+.5)*Z+1;
  if(O.c.length===O.b*O.h){x=O.b*Z/2;y=O.h*Z/2+1}
  if(b.r){/* Pfeile über die ganze Form */var q=b.r==='h',n=(q?O.b:O.h)*Z/2-10,cx=q?O.b*Z/2:x,cy=q?y:O.h*Z/2+1;
    if(O.c.length!==O.b*O.h){var gut=null,i;for(i=0;i<(q?O.h:O.b);i++)if(O.c.filter(function(c){return c[q?1:0]===i}).length===(q?O.b:O.h))gut=i;if(gut!==null){if(q)cy=(gut+.5)*Z+1;else cx=(gut+.5)*Z}}
    h+='<g transform="translate('+cx+' '+cy+')'+(q?'':' rotate(90)')+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M'+(-n)+' 0H'+n+'M'+(-n+7)+' -7L'+(-n)+' 0l7 7M'+(n-7)+' -7L'+n+' 0l-7 7" stroke="'+c[3]+'" stroke-opacity=".45" stroke-width="5" transform="translate('+(q?0:1.5)+' '+(q?1.500:0)+')"/><path d="M'+(-n)+' 0H'+n+'M'+(-n+7)+' -7L'+(-n)+' 0l7 7M'+(n-7)+' -7L'+n+' 0l-7 7" stroke="#fff" stroke-width="4.500"/></g>';
  }else h+=zeichen(b.f,x,y+1.5,1.150,'fill="'+c[3]+'" opacity=".4"')+zeichen(b.f,x,y,1.150,'fill="#fff" opacity=".95"');
  /* Glanz: je oberer Kante ein Strich und ein Punkt */
  for(var yy=0;yy<O.h;yy++)for(var xx=0;xx<O.b;xx++){var da=function(X,Y){return O.c.some(function(c){return c[0]===X&&c[1]===Y})},ob=function(X){return da(X,yy)&&!da(X,yy-1)};if(ob(xx)&&!ob(xx-1)){var e=xx;while(ob(e+1))e++;h+='<path d="M'+(xx*Z+12)+' '+(yy*Z+6.300)+'H'+((e+1)*Z-22)+'M'+((e+1)*Z-15)+' '+(yy*Z+6.300)+'h1.500" stroke="#fff" stroke-opacity=".7" stroke-width="2.800" stroke-linecap="round"/>'}}
  if(b.eis)h+='<g class="eis"><path d="'+a+'" fill="url(#teis)"/><path d="'+a+'" fill="none" stroke="#fff" stroke-width="2"/><path d="'+O.c.map(function(c){var X=c[0]*Z,Y=c[1]*Z;return'M'+(X+8)+' '+(Y+15)+'l8 -7M'+(X+9)+' '+(Y+25)+'l16 -15M'+(X+24)+' '+(Y+33)+'l8 -7'}).join('')+'" stroke="#fff" stroke-opacity=".8" stroke-width="1.800" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="12.500" fill="#0d3a66"/><circle cx="'+x+'" cy="'+y+'" r="12.500" fill="none" stroke="#fff" stroke-width="2"/><text class="ez" x="'+x+'" y="'+(y+.5)+'" font-size="17" font-weight="850" fill="#fff" text-anchor="middle" dominant-baseline="central">'+b.eis+'</text></g>';
  return h+'<path class="ti" d="'+umriss(O,0,11)+'" fill="none" stroke="#fff" stroke-width="3.500"/>';
}
function torBild(t,p){
  var c=F[t.f],q=t.s==='l'||t.s==='r',L=t.l*Z-4,B=p.b*Z,H=p.h*Z,x=q?0:t.a*Z+2,y=q?t.a*Z+2:0,T=RA+1,r='',n,i;
  /* in der Waagerechten gezeichnet, dann an die Seite gedreht: außen ist oben */
  r='<rect x="0" y="0" width="'+L+'" height="'+T+'" rx="5" fill="'+c[3]+'"/><rect x="0" y="0" width="'+L+'" height="'+(T-3)+'" rx="5" fill="url(#tt'+t.f+')"/><rect x=".8" y=".8" width="'+(L-1.6)+'" height="'+(T-4.6)+'" rx="4.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.200"/>';
  for(n=t.l,i=0;i<n;i++){var X=(i+.5)*Z-2;if(n===1||i%2===(n-1)%2/1&&n%2===1&&i!==(n-1)/2||n%2===0)r+='';r+=i===Math.floor((n-1)/2)&&n%2?zeichenAuf(t,X):'<path d="M'+(X-6)+' 10l6 -6 6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'}
  if(n%2===0)r+=zeichenAuf(t,n*Z/2-2);
  var tr=t.s==='o'?'translate('+x+' '+(-T)+')':t.s==='u'?'translate('+(x+L)+' '+(H+T)+') rotate(180)':t.s==='l'?'translate('+(-T)+' '+(y+L)+') rotate(-90)':'translate('+(B+T)+' '+y+') rotate(90)';
  return'<g class="tt" transform="'+tr+'"><g class="tw">'+r+'</g></g>';
}
function zeichenAuf(t,X){var d={o:0,u:180,l:90,r:-90}[t.s];return'<g transform="translate('+X+' 7.500) rotate('+d+')"><g fill="#fff">'+ZEI[t.f].replace('<','<')+'</g></g>'}
document.head.insertAdjacentHTML('beforeend','<style>.to{transition:transform .13s ease-out;cursor:grab}.to.zieh{transition:none}.to .in{transition:transform .22s var(--feder);transform-box:fill-box;transform-origin:center}.to.zieh .in{transform:translateY(-3px) scale(1.025)}.to .ti{opacity:0}.to.tip .ti{animation:tip .5s 3 alternate}@keyframes tip{to{opacity:1}}.to.fest .in{animation:wackel .3s}'+
'.tw{transition:transform .18s var(--feder)}.tt.auf .tw{transform:translateY(-4px)}.eis{transition:opacity .5s,transform .5s var(--feder);transform-box:fill-box;transform-origin:center}.eis.weg{opacity:0;transform:scale(1.25)}'+
'</style>');
function xy(s){var b=G.p.b,x=s%b;return[x,(s-x)/b]}
function stell(k,x,y){W[k].style.transform='translate('+(x*Z).toFixed(2)+'px,'+(y*Z).toFixed(2)+'px)'}
/* Ziehen: in kleinen Schritten Richtung Finger, an Wänden und Blöcken entlang. Knapp daneben rutscht der Block von selbst in die Lücke */
function frei(x,y){var q=griff,F=q.F,p=G.p,e=.02,c,i;for(i=0;i<F.c.length;i++){c=F.c[i];var x0=Math.floor(x+c[0]+e),x1=Math.ceil(x+c[0]-e),y0=Math.floor(y+c[1]+e),y1=Math.ceil(y+c[1]-e);for(var a=x0;a<=x1;a++)for(var b=y0;b<=y1;b++)if(a<0||b<0||a>=p.b||b>=p.h||q.g[b*p.b+a]>=0)return false}return true}
function gleit(zx,zy){
  var q=griff,S=.05,n=0,w=true;if(q.B.r==='h')zy=q.y;if(q.B.r==='v')zx=q.x;
  while(w&&n++<400){w=false;
    [0,1].forEach(function(a){var v=a?q.y:q.x,d=(a?zy:zx)-v;if(Math.abs(d)<S/2)return;var s=v+Math.sign(d)*Math.min(S,Math.abs(d)),rund=Math.round(a?q.x:q.y),o=a?q.x:q.y;
      if(a?frei(q.x,s):frei(s,q.y)){if(a)q.y=s;else q.x=s;w=true}
      else if(!q.B.r&&Math.abs(d)>.12&&Math.abs(rund-o)>.001&&Math.abs(rund-o)<.42&&(a?frei(rund,s):frei(s,rund))){/* in die Lücke rutschen */var t=o+Math.sign(rund-o)*Math.min(S*2,Math.abs(rund-o));if(a?frei(t,q.y):frei(q.x,t)){if(a)q.x=t;else q.y=t;w=true}}
    })}
}
function torHier(){var q=griff,x=Math.round(q.x),y=Math.round(q.y);if(Math.abs(q.x-x)+Math.abs(q.y-y)>.45)return null;return P.tor(G.p,q.g,q.k,x,y)}
function zugTor(t,zx,zy){var q=griff,x=Math.round(q.x),y=Math.round(q.y);return t.s==='l'?x-zx:t.s==='r'?zx-x:t.s==='o'?y-zy:zy-y}
function torAn(t){TW.forEach(function(e,i){e.classList.toggle('auf',G.p.T[i]===t)})}
function hinaus(k,x,y,t){
  var w=W[k],F=G.p.B[k].F,d={l:[-F.b-1,0],r:[F.b+1,0],o:[0,-F.h-1],u:[0,F.h+1]}[t.s],L=t.s==='l'||t.s==='r'?F.b:F.h;
  w.classList.remove('zieh');w.classList.add('raus');stell(k,x,y);torAn(t);Ton.spiel('zisch',{laut:.35});
  G.zug(function(s){s[k]=-1});
  Ton.spiel('ziel'+Math.min(9,P.weg(G.st)),{nach:.12});R.brumm(18);splitter(k,x,y,t);
  function fertig(){if(G.st&&G.st[k]<0)w.style.display='none';torAn(null)}
  if(R.RM||!w.animate)return fertig();
  w.animate([{transform:'translate('+x*Z+'px,'+y*Z+'px)'},{transform:'translate('+(x+d[0])*Z+'px,'+(y+d[1])*Z+'px)'}],{duration:190+L*80,easing:'cubic-bezier(.45,.1,.8,.6)',fill:'forwards'}).onfinish=function(){fertig();this.cancel()};
}
/* bunte Splitter draußen vor dem Tor */
function splitter(k,x,y,t){
  if(R.RM)return;var F0=G.p.B[k].F,c=F[G.p.B[k].f],q=t.s==='l'||t.s==='r',n=14,L=(q?F0.h:F0.b)*Z;
  for(var i=0;i<n;i++){var p=Math.random()*L,X=q?(t.s==='l'?-RA:G.p.b*Z+RA):x*Z+p,Y=q?y*Z+p:(t.s==='o'?-RA:G.p.h*Z+RA),o={l:[-1,0],r:[1,0],o:[0,-1],u:[0,1]}[t.s],w=14+Math.random()*26,s=(Math.random()-.5)*40,g=3+Math.random()*5,
    e=G.el('<rect x="'+(-g/2)+'" y="'+(-g/2)+'" width="'+g+'" height="'+g+'" rx="1.500" fill="'+c[i%3]+'"/>',G.funk);
    e.animate([{transform:'translate('+X+'px,'+Y+'px)',opacity:0},{opacity:1,offset:.2},{transform:'translate('+(X+o[0]*w+(q?0:s))+'px,'+(Y+o[1]*w+(q?s:0)+18)+'px) rotate('+(Math.random()*300)+'deg) scale(.4)',opacity:0}],{duration:520+Math.random()*260,delay:130+Math.random()*190,easing:'cubic-bezier(.2,.7,.5,1)',fill:'both'}).onfinish=function(){this.remove()}.bind(e)}
}
function eisStand(st,leise){var w=P.weg(st);G.p.B.forEach(function(b,k){if(!b.eis)return;var e=W[k].querySelector('.eis'),r=b.eis-w,weg=r<=0;if(weg&&!e.classList.contains('weg')&&!leise&&!R.RM){Ton.spiel('knall',{laut:.25})}e.classList.toggle('weg',weg);if(!weg)e.querySelector('.ez').textContent=r})}
function greif(x,y){
  var p=G.p,b=Math.floor(x/Z),h=Math.floor(y/Z),g=P.gitter(p,G.st),k=-1;
  if(b>=0&&h>=0&&b<p.b&&h<p.h)k=g[h*p.b+b];
  if(k<0){/* knapp daneben zählt auch */var best=14;G.st.forEach(function(s,i){if(s<0)return;var o=xy(s);p.B[i].F.c.forEach(function(c){var X=(o[0]+c[0])*Z,Y=(o[1]+c[1])*Z,d=Math.hypot(Math.max(X-x,0,x-X-Z),Math.max(Y-y,0,y-Y-Z));if(d<best){best=d;k=i}})})}
  if(k<0)return false;
  if(p.B[k].eis>P.weg(G.st)){var w=W[k];w.classList.remove('fest');w.getBBox();w.classList.add('fest');setTimeout(function(){w.classList.remove('fest')},320);R.brumm(20);Ton.spiel('tick');R.sage('Taut auf, wenn noch '+(p.B[k].eis-P.weg(G.st))+(p.B[k].eis-P.weg(G.st)===1?' Block draußen ist':' Blöcke draußen sind'));return false}
  var o=xy(G.st[k]);griff={k:k,B:p.B[k],F:p.B[k].F,g:P.gitter(p,G.st,k),x:o[0],y:o[1],ox:o[0],oy:o[1],fx:x,fy:y};W[k].classList.add('zieh');G.bew.appendChild(W[k]);Ton.spiel('tick',{laut:.6});
}
R.level({id:'tore',name:'Farbtore',satz:'Schieb jeden Block durch das Tor in seiner Farbe.',
  neu:function(n){return P.lies(R.zeile(LEVEL,n))},start:P.start,groesse:function(n){var l=R.zeile(LEVEL,n).split('|');return l[2].length/5+' Blöcke'},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z,M=RA+9;G.svg(B+2*M,H+2*M+4,p.b>6?1.35:1.5);griff=null;
    var d='<defs>'+F.map(function(c,i){return'<linearGradient id="tb'+i+'" x2=".25" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".45" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient><linearGradient id="ti'+i+'" x2="0" y2="1"><stop stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'" stop-opacity=".75"/></linearGradient><linearGradient id="tt'+i+'" x2="0" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".5" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient>'}).join('')+
      '<linearGradient id="teis" x2=".6" y2="1"><stop stop-color="#f4fcff" stop-opacity=".95"/><stop offset=".5" stop-color="#a9dcf7" stop-opacity=".82"/><stop offset="1" stop-color="#d9f3ff" stop-opacity=".92"/></linearGradient><linearGradient id="trand" x2="0" y2="1"><stop stop-color="#8d83b8"/><stop offset=".5" stop-color="#655b93"/><stop offset="1" stop-color="#463d70"/></linearGradient><clipPath id="tclip"><rect x="'+(-3)+'" y="'+(-3)+'" width="'+(B+6)+'" height="'+(H+6)+'"/></clipPath></defs>';
    var h=d+'<g transform="translate('+M+' '+M+')"><rect x="'+(-RA-5)+'" y="'+(-RA-1)+'" width="'+(B+2*RA+10)+'" height="'+(H+2*RA+10)+'" rx="17" fill="#0006"/><rect x="'+(-RA-5)+'" y="'+(-RA-5)+'" width="'+(B+2*RA+10)+'" height="'+(H+2*RA+10)+'" rx="17" fill="url(#trand)"/><rect x="'+(-RA-4)+'" y="'+(-RA-4)+'" width="'+(B+2*RA+8)+'" height="'+(H+2*RA+8)+'" rx="16" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.400"/><rect x="-3" y="-3" width="'+(B+6)+'" height="'+(H+6)+'" rx="5" fill="#1d1836"/>';
    for(var i=0;i<p.b*p.h;i++)h+='<rect x="'+(i%p.b*Z+1)+'" y="'+(Math.floor(i/p.b)*Z+1)+'" width="38" height="38" rx="6" fill="'+((i%p.b+Math.floor(i/p.b))%2?'#2b2450':'#302957')+'"/>';
    G.fest.innerHTML=h+'</g>';
    G.bew.setAttribute('transform','translate('+M+' '+M+')');
    /* Blöcke liegen unter den Toren, so verschwinden sie beim Hinausfahren darunter */
    var clip=document.createElementNS('http://www.w3.org/2000/svg','g');clip.setAttribute('clip-path','url(#tclip)');G.bew.appendChild(clip);var o2=G.bew;
    G.tore=G.el(p.T.map(function(t){return torBild(t,p)}).join(''),o2);TW=[].slice.call(G.tore.querySelectorAll('.tt'));G.funk=G.el('',o2);G.bew=clip;
    W=p.B.map(function(b){var g=G.el('<g class="in">'+blockBild(b)+'</g>',clip);g.setAttribute('class','to');return g});
    G.finger({runter:function(x,y){return greif(x-M,y-M)},
      zieh:function(x,y){var q=griff;if(!q)return;var zx=q.ox+(x-M-q.fx)/Z,zy=q.oy+(y-M-q.fy)/Z;q.zx=zx;q.zy=zy;gleit(zx,zy);var t=torHier();torAn(t);
        if(t&&zugTor(t,zx,zy)>.28){griff=null;hinaus(q.k,Math.round(q.x),Math.round(q.y),t);return}stell(q.k,q.x,q.y)},
      hoch:function(){var q=griff;if(!q)return;var t=torHier(),x=Math.round(q.x),y=Math.round(q.y);griff=null;W[q.k].classList.remove('zieh');
        /* wer direkt vor seinem Tor losgelassen wird, geht auch hinaus */
        if(t&&(x!==q.ox||y!==q.oy||q.zx===undefined))return hinaus(q.k,x,y,t);torAn(null);
        if(!P.passt(G.p,q.g,q.F,x,y)){x=q.ox;y=q.oy}stell(q.k,x,y);if(x!==q.ox||y!==q.oy){G.zug(function(s){s[q.k]=y*G.p.b+x});Ton.spiel('plopp',{laut:.35})}}});
    eisStand(P.start(p),true)},
  male:function(st){st.forEach(function(s,k){if(s<0){if(!W[k].classList.contains('raus'))W[k].style.display='none';return}W[k].style.display='';W[k].classList.remove('raus');var o=xy(s);stell(k,o[0],o[1])});eisStand(st)},
  info:function(st,p,S){return[['Blöcke',p.B.length-P.weg(st)],['Züge',S.z]]},
  fertig:function(p,st){return P.weg(st)===p.B.length},warte:1100,
  tipp:function(p,st){
    var l=P.bisRaus(p,st,15000);if(!l){R.sage('Geh ein paar Züge zurück, dann kann ich helfen');return}
    var m=l[0],k=m[0];W[k].classList.add('tip');R.sage(l.length===1?'Dieser Block kann jetzt raus':'Noch '+l.length+' Züge, dann ist der nächste draußen');G.busy=true;
    setTimeout(function(){if(G.p!==p)return;G.busy=false;W[k].classList.remove('tip');if(!G.darf())return;var o=xy(m[1]);if(m[2]){stell(k,o[0],o[1]);G.busy=true;setTimeout(function(){if(G.p!==p)return;G.busy=false;if(G.darf())hinaus(k,o[0],o[1],m[2])},150)}else{G.zug(function(s){s[k]=m[1]});Ton.spiel('plopp',{laut:.35})}},650)}
});
})();
