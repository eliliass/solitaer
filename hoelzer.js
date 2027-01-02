/* Streichhölzer: Hölzer umlegen, bis die Rechnung stimmt. Zeile: Art|Rechnung. Art: u1 eins umlegen, u2 zwei umlegen, w1 eins wegnehmen, d1 eins dazulegen */
var Hoelzer=(function(){
/* Striche: 0 oben, 1 oben rechts, 2 unten rechts, 3 unten, 4 unten links, 5 oben links, 6 Mitte. Rechenzeichen: 0 quer, 1 senkrecht */
var Z=[63,6,91,79,102,109,125,7,127,111],W={};Z.forEach(function(m,i){W[m]=i});
function lies(t){var a=t.split('|');return{a:a[0],r:a[1],n:+a[0][1],v:maske(a[1])}}
function maske(r){return r.split('').map(function(c){return c==='+'?3:c==='-'?1:c==='='?-1:Z[+c]})}
function text(r,m){var s='';for(var i=0;i<m.length;i++){var c=r[i];if(c==='=')s+='=';else if(c==='+'||c==='-'){if(m[i]===3)s+='+';else if(m[i]===1)s+='-';else return null}else{if(W[m[i]]===undefined)return null;s+=W[m[i]]}}return s}
function stimmt(r,m){var s=text(r,m);if(!s)return false;var a=/^(\d+)([+-])(\d+)=(\d+)$/.exec(s);if(!a||[a[1],a[3],a[4]].some(function(x){return x.length>1&&x[0]==='0'}))return false;return(a[2]==='+'?+a[1]+ +a[3]:+a[1]-a[3])===+a[4]}
function plaetze(r){var l=[];r.split('').forEach(function(c,i){if(c==='=')return;for(var k=0;k<(c==='+'||c==='-'?2:7);k++)l.push([i,k])});return l}
/* alle Lösungen als [weg, hin] */
function loesungen(r,art,m0){var m=(m0||maske(r)).slice(),l=[],P=plaetze(r),voll=P.filter(function(p){return m[p[0]]>>p[1]&1}),leer=P.filter(function(p){return!(m[p[0]]>>p[1]&1)}),x=function(p){m[p[0]]^=1<<p[1]},n=+art[1],i,j,a,b;
  function pr(w,h){if(stimmt(r,m))l.push([w,h])}
  if(art[0]==='w')voll.forEach(function(p){x(p);pr([p],[]);x(p)});
  else if(art[0]==='d')leer.forEach(function(p){x(p);pr([],[p]);x(p)});
  else if(n===1)voll.forEach(function(p){x(p);leer.forEach(function(q){x(q);pr([p],[q]);x(q)});x(p)});
  else for(i=0;i<voll.length;i++)for(j=i+1;j<voll.length;j++){x(voll[i]);x(voll[j]);for(a=0;a<leer.length;a++)for(b=a+1;b<leer.length;b++){x(leer[a]);x(leer[b]);pr([voll[i],voll[j]],[leer[a],leer[b]]);x(leer[a]);x(leer[b])}x(voll[i]);x(voll[j])}
  return l}
return{lies:lies,maske:maske,text:text,stimmt:stimmt,loesungen:loesungen,plaetze:plaetze,Z:Z};
})();
if(typeof module!=='undefined')module.exports=Hoelzer;else(function(){
var R=Raetsel,G=R.G,X=Hoelzer,HO={},hand,BX=[];
/* Lage der Striche: Mitte x, y und Drehung. Ziffer 44 breit, 84 hoch */
var L=[[22,4,90],[42,23,0],[42,61,0],[22,80,90],[2,61,0],[2,23,0],[22,42,90]];
function lage(i,k){var c=G.p.r[i];if(c==='+'||c==='-')return[BX[i]+15,42,k?0:90];var l=L[k];return[BX[i]+l[0],l[1],l[2]]}
function holz(){return'<rect x="-3.500" y="-15" width="8" height="32" rx="2" fill="#0005" transform="translate(1 2)"/><rect x="-3" y="-14" width="6" height="31" rx="1.500" fill="#e8c58c"/><path d="M-1.500 -12V16" stroke="#fff" stroke-opacity=".55" stroke-width="1.300"/><path d="M1.800 -12V16" stroke="#a87b3d" stroke-opacity=".7" stroke-width="1"/><ellipse cy="-14" rx="4.300" ry="5.300" fill="#d3263a"/><ellipse cx="-1.300" cy="-15.500" rx="1.400" ry="2" fill="#ff9aa3"/>'}
document.head.insertAdjacentHTML('beforeend','<style>.hz{transition:opacity .2s}.hz .h0{transition:transform .3s var(--feder),opacity .2s}.hz.leer .h0{opacity:0;transform:translateY(-16px)}.hz .gb{opacity:0;transition:opacity .25s}.hz.leer .gb{opacity:.2}.hand .hz.leer .gb{opacity:.95}.hz.neu .h0 rect+rect{fill:#ffdf9e}.hauf{display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;font-size:17px;font-weight:700}.hauf span{opacity:.9}.hauf svg{width:24px;height:44px}.hauf i{font-style:normal;font-size:14px;opacity:.7;font-weight:600}</style>');
/* was vom Anfang abweicht: [weggenommen, dazugelegt] */
function diff(p,m){var w=0,d=0;p.v.forEach(function(a,i){if(a<0)return;for(var k=0;k<7;k++){var x=a>>k&1,y=m[i]>>k&1;if(x&&!y)w++;if(y&&!x)d++}});return[w,d]}
function auftrag(p){return{u1:'Leg ein Holz um',u2:'Leg zwei Hölzer um',w1:'Nimm ein Holz weg',d1:'Leg ein Holz dazu'}[p.a]}
function tippe(i,k){
  var p=G.p,st=G.st,da=st.m[i]>>k&1,urs=p.v[i]>>k&1,d=diff(p,st.m);
  if(da){if(p.a==='d1'&&urs){R.sage('Hier wird nur dazugelegt');return}if(p.a[0]==='u'&&st.h){R.sage('Leg erst das Holz in deiner Hand ab');return}
    if(urs&&d[0]>=p.n){R.sage(p.a==='w1'?'Nur ein Holz darf weg. Geh zurück':'Mehr Hölzer darfst du nicht bewegen. Geh zurück');HO[i+'_'+k].classList.add('wackel');var ho=HO[i+'_'+k];setTimeout(function(){ho.classList.remove('wackel')},340);return}
    G.zug(function(s){s.m[i]&=~(1<<k);if(p.a!=='w1')s.h++});Ton.spiel('tick',{laut:.6})}
  else{if(!st.h){if(p.a!=='w1'||urs)R.sage(p.a==='w1'?'Hier wird nur weggenommen':'Nimm erst ein Holz');return}
    G.zug(function(s){s.m[i]|=1<<k;s.h--});Ton.spiel('plopp',{laut:.5})}
  st=G.st;d=diff(p,st.m);if(!G.darf())return;if(!st.h&&(d[0]===p.n||d[1]===p.n)&&!X.stimmt(p.r,st.m)){var t=X.text(p.r,st.m);R.sage(t?'Das stimmt noch nicht':'Das ist keine richtige Zahl')}
}
R.level({id:'hoelzer',name:'Streichhölzer',satz:'Die Rechnung ist falsch. Beweg die Streichhölzer, bis sie stimmt.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){return{u1:'eins umlegen',u2:'zwei umlegen',w1:'eins wegnehmen',d1:'eins dazulegen'}[R.zeile(LEVEL,n).slice(0,2)]},
  start:function(p){return{m:p.v.slice(),h:p.a==='d1'?1:0}},
  bau:function(p){
    var x=0;BX=[];p.r.split('').forEach(function(c){BX.push(x);x+=c==='='?44:c==='+'||c==='-'?46:57});x-=13;
    G.svg(x+36,150,2.1);G.fest.innerHTML='<rect x="0" y="5" width="'+(x+36)+'" height="150" rx="16" fill="#0005"/><rect width="'+(x+36)+'" height="150" rx="16" fill="url(#gHolz)"/>'+[0,1,2,3,4].map(function(i){return'<path d="M6 '+(17+i*29)+'q'+x/4+' '+(i%2?8:-8)+' '+x/2+' 0t'+(x/2+24)+' 0" stroke="#4a2810" stroke-opacity=".3" stroke-width="1.600" fill="none"/>'}).join('')+'<rect x="8" y="8" width="'+(x+20)+'" height="134" rx="11" fill="#1d4a3c"/><rect x="8" y="8" width="'+(x+20)+'" height="134" rx="11" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/>';
    G.bew.innerHTML='';G.bew.setAttribute('transform','translate(18 33)');HO={};
    p.r.split('').forEach(function(c,i){if(c==='=')G.el('<g transform="translate('+(BX[i]+15)+' 34) rotate(90)">'+holz()+'</g><g transform="translate('+(BX[i]+15)+' 52) rotate(90)">'+holz()+'</g>')});
    X.plaetze(p.r).sort(function(a,b){return lage(b[0],b[1])[2]-lage(a[0],a[1])[2]}).forEach(function(q){var l=lage(q[0],q[1]),g=G.el('<g transform="translate('+l[0]+' '+l[1]+') rotate('+l[2]+')"><rect class="gb" x="-4" y="-16" width="8" height="33" rx="4" fill="none" stroke="#ffe9b8" stroke-width="1.500" stroke-dasharray="4 3"/><g class="h0">'+holz()+'</g></g>');g.dataset.q=q.join('_');HO[q.join('_')]=g});
    hand=G.pult;G.finger({hoch:function(x,y,t){if(!t)return;x-=18;y-=33;var b=null,w=19;X.plaetze(p.r).forEach(function(q){var l=lage(q[0],q[1]),a=Math.abs(x-l[0]),c=Math.abs(y-l[1]),d=l[2]?Math.hypot(Math.max(0,a-12),c):Math.hypot(a,Math.max(0,c-12));
      /* was gerade erlaubt ist, fängt den Finger etwas leichter */var da=G.st.m[q[0]]>>q[1]&1;if(!!da===!G.st.h)d-=3;if(d<w){w=d;b=q}});if(b)tippe(b[0],b[1])}})},
  male:function(st,p){for(var q in HO){var a=q.split('_'),da=st.m[a[0]]>>a[1]&1,u=p.v[a[0]]>>a[1]&1;HO[q].setAttribute('class','hz'+(da?'':' leer')+(da&&!u?' neu':''))}G.bew.classList.toggle('hand',st.h>0);
    hand.innerHTML='<div class="hauf"><span>'+(st.h?(p.a==='d1'?'Leg dieses Holz dazu':'In deiner Hand'):auftrag(p))+'</span>'+(st.h?new Array(st.h+1).join('<svg viewBox="-7 -22 14 42">'+holz()+'</svg>'):'')+'</div>'},
  fertig:function(p,st){return!st.h&&diff(p,st.m).some(function(v){return v>0})&&X.stimmt(p.r,st.m)},
  info:function(st,p){return[['Aufgabe',{u1:'1 umlegen',u2:'2 umlegen',w1:'1 weg',d1:'1 dazu'}[p.a]]]},werte:function(st,p){return[['Lösung',X.text(p.r,st.m).replace('-','−')]]},warte:1500,
  jubel:function(){var i=0;for(var q in HO)R.bewege(HO[q].querySelector('.h0'),[{transform:'none'},{transform:'translateY(-5px)'},{transform:'none'}],340,{delay:Math.min(600,i++*12)})},
  tipp:function(p,st){var l=X.loesungen(p.r,p.a)[0],v=p.v.slice(),q=null;
    /* erst aufräumen, was nicht zur Lösung passt */
    function soll(i,k){var s=v[i]>>k&1;l[0].forEach(function(w){if(w[0]===i&&w[1]===k)s=0});l[1].forEach(function(w){if(w[0]===i&&w[1]===k)s=1});return s}
    var falsch=X.plaetze(p.r).some(function(w){var ist=st.m[w[0]]>>w[1]&1,a=v[w[0]]>>w[1]&1;return ist!==a&&ist!==soll(w[0],w[1])});
    if(falsch){R.sage('Noch mal von vorn, dann zeige ich dir ein Holz');G.zug(function(s){s.m=p.v.slice();s.h=p.a==='d1'?1:0});return}
    if(!st.h)l[0].forEach(function(w){if(st.m[w[0]]>>w[1]&1)q=q||w});else l[1].forEach(function(w){if(!(st.m[w[0]]>>w[1]&1))q=q||w});
    if(!q)return;var g=HO[q.join('_')];R.sage(st.h?'Hier gehört es hin':'Dieses Holz ist es');R.bewege(g,[{opacity:1},{opacity:.15},{opacity:1},{opacity:.15},{opacity:1}],1100);if(st.h)R.bewege(g.querySelector('.gb'),[{strokeWidth:1.5},{strokeWidth:6},{strokeWidth:1.5},{strokeWidth:6},{strokeWidth:1.5}],1300)}
});
})();
