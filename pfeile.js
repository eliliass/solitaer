/* Pfeilflucht: jeder Pfeil fliegt geradeaus raus, wenn nichts im Weg ist. Rückwärts gelegt, darum geht jedes Level auf */
var Pfeile=(function(){
var D=[[1,0],[0,1],[-1,0],[0,-1]];
function groesse(n){return!n?[9,11]:n<=5?[4,5]:n<=15?[5,6]:n<=35?[6,8]:n<=60?[7,9]:n<=100?[8,10]:n<=150?[9,12]:n<=200?[10,13]:n<=250?[11,14]:[12,16]}
function neu(n,z){var g=groesse(n),b=g[0],h=g[1],f=new Array(b*h).fill(-1),P=[],lang=n?Math.min(9,3+Math.floor(n/25)):7;
  function bahn(i,d){var x=i%b+D[d][0],y=Math.floor(i/b)+D[d][1],l=[];while(x>=0&&y>=0&&x<b&&y<h){l.push(y*b+x);x+=D[d][0];y+=D[d][1]}return l}
  function leg(i,l0){var ds=[0,1,2,3];for(var k=3;k>0;k--){var j=Math.floor(z()*(k+1)),t=ds[k];ds[k]=ds[j];ds[j]=t}
    for(k=0;k<4;k++){var d=ds[k],r=bahn(i,d);if(r.some(function(c){return f[c]>=0}))continue;var w=[i],x=i%b-D[d][0],y=Math.floor(i/b)-D[d][1],L=l0+Math.floor(z()*(lang-l0+1)),ri=d;if(x<0||y<0||x>=b||y>=h||f[y*b+x]>=0)continue;w.push(y*b+x);
      while(w.length<L){var a=w[w.length-1],m=D.map(function(e,q){return[a%b+e[0],Math.floor(a/b)+e[1],q]}).filter(function(e){var c=e[1]*b+e[0];return e[0]>=0&&e[1]>=0&&e[0]<b&&e[1]<h&&f[c]<0&&w.indexOf(c)<0&&r.indexOf(c)<0});if(!m.length)break;
        /* lieber geradeaus, damit es ordentlich aussieht */var ge=m.filter(function(e){return e[2]===(ri+2)%4})[0],e=ge&&z()<.62?ge:m[Math.floor(z()*m.length)];ri=(e[2]+2)%4;w.push(e[1]*b+e[0])}
      w.forEach(function(c){f[c]=P.length});P.push({w:w.reverse(),d:d});return true}
    return false}
  var mx=(b-1)/2,my=(h-1)/2,o=f.map(function(v,i){return[i,Math.abs(i%b-mx)/b+Math.abs(Math.floor(i/b)-my)/h+z()*.35]}).sort(function(p,q){return p[1]-q[1]});
  [3,2].forEach(function(l0){o.forEach(function(q){if(f[q[0]]<0)leg(q[0],Math.min(l0,lang))})});
  return{b:b,h:h,P:P}}
/* erster Pfeil im Weg von k, oder -1. Gibt auch die freie Strecke zurück */
function frei(p,da,k){var f={},a=p.P[k],i=a.w[a.w.length-1],x=i%p.b,y=Math.floor(i/p.b),n=0;p.P.forEach(function(q,j){if(da[j])q.w.forEach(function(c){f[c]=j})});for(;;){x+=D[a.d][0];y+=D[a.d][1];if(x<0||y<0||x>=p.b||y>=p.h)return[-1,n];var c=f[y*p.b+x];if(c!==undefined)return[c,n];n++}}
return{D:D,neu:neu,frei:frei,groesse:groesse};
})();
if(typeof module!=='undefined')module.exports=Pfeile;else(function(){
var R=Raetsel,G=R.G,X=Pfeile,Z=20,PF=[],D=X.D;
var F=['#3a4a7a','#c4293f','#1f7a55','#8a4bd0','#c2660f','#137f86'];
document.head.insertAdjacentHTML('beforeend','<style>.pf{transition:opacity .25s}.pf.weg{opacity:0;pointer-events:none}.pf .li,.pf .ko{transition:stroke .2s,fill .2s}.pf.rot .li{stroke:#e0303f}.pf.rot .ko{fill:#e0303f}.pherz{display:inline-flex;gap:3px;vertical-align:-4px}.pherz svg{width:19px;height:19px;fill:#ff5a6c}.pherz svg.leer{fill:#ffffff2e}</style>');
function m(i){return[i%G.p.b*Z+18,Math.floor(i/G.p.b)*Z+18]}
function weg(a,mehr){var e=m(a.w[a.w.length-1]);return'M'+a.w.map(function(i){return m(i).join(' ')}).join('L')+(mehr?'L'+(e[0]+D[a.d][0]*mehr)+' '+(e[1]+D[a.d][1]*mehr):'')}
function kopf(a,d){var e=m(a.w[a.w.length-1]);return'translate('+(e[0]+D[a.d][0]*d)+'px,'+(e[1]+D[a.d][1]*d)+'px) rotate('+a.d*90+'deg)'}
/* Pfeil rutscht seine eigene Bahn entlang */
function rutsch(k,weite,ms,zur){var a=G.p.P[k],g=PF[k],L=(a.w.length-1)*Z;if(R.RM)return;[].forEach.call(g.querySelectorAll('.li'),function(l){l.setAttribute('d',weg(a,weite+Z));l.style.strokeDasharray=L+' 9999';var an=l.animate(zur?[{strokeDashoffset:0},{strokeDashoffset:-weite},{strokeDashoffset:0}]:[{strokeDashoffset:0},{strokeDashoffset:-weite}],{duration:ms,easing:zur?'ease-in-out':'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});an.onfinish=function(){if(zur){an.cancel();l.style.strokeDasharray='';l.setAttribute('d',weg(a))}}});
  g.querySelector('.kw').animate(zur?[{transform:kopf(a,0)},{transform:kopf(a,weite)},{transform:kopf(a,0)}]:[{transform:kopf(a,0)},{transform:kopf(a,weite)}],{duration:ms,easing:zur?'ease-in-out':'cubic-bezier(.5,0,.9,.6)',fill:zur?'none':'forwards'})}
function zeichne(k){var a=G.p.P[k],c=F[k%F.length];PF[k].innerHTML='<path class="tr" d="'+weg(a)+'" fill="none" stroke="#fff" stroke-opacity="0" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path class="li" d="'+weg(a)+'" fill="none" stroke="'+c+'" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><g class="kw" style="transform:'+kopf(a,0)+'"><path class="ko" d="M-3.500 -7.500L8.500 0L-3.500 7.500Z" fill="'+c+'" stroke="'+c+'" stroke-width="2" stroke-linejoin="round"/></g>'}
function los(k){var p=G.p,st=G.st,f=X.frei(p,st.da,k);
  if(f[0]<0){Ton.spiel('zisch',{laut:.35});var a=p.P[k];rutsch(k,(f[1]+1)*Z+a.w.length*Z,260+a.w.length*25+f[1]*14);var ge=PF[k];ge.raus=true;setTimeout(function(){if(ge.raus){ge.raus=false;ge.classList.add('weg')}},240+a.w.length*25+f[1]*14);G.zug(function(s){s.da[k]=0});return}
  Ton.spiel('schade',{laut:.5});R.brumm(40);rutsch(k,f[1]*Z+5,260,true);var g=PF[k],h=PF[f[0]];g.classList.add('rot');R.bewege(h,[{transform:'none'},{transform:'translate('+D[p.P[k].d][0]*3+'px,'+D[p.P[k].d][1]*3+'px)'},{transform:'none'}],200,{delay:110});setTimeout(function(){g.classList.remove('rot')},650);
  st.h--;G.S.z++;G.knoepfe();G.sicher();if(!st.h)G.aus('Keine Herzen mehr','Schau vor dem Antippen, ob die Bahn bis zum Rand frei ist.')}
R.level({id:'pfeile',name:'Pfeilflucht',satz:'Tippe die Pfeile in der richtigen Reihenfolge an. Jeder braucht freie Bahn bis zum Rand.',
  neu:function(n,z){return X.neu(R.schwer(n),z,n)},groesse:function(n){return X.neu(R.schwer(n),R.saat('pfeile'+n),n).P.length+' Pfeile'},start:function(p){return{da:p.P.map(function(){return 1}),h:3}},ohneZurueck:true,
  neustart:function(){PF.forEach(function(g,k){g.raus=false;zeichne(k)})},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z;G.svg(B+16,H+18,3);var h=G.rahmen(8,8,B,H),i;for(i=0;i<p.b*p.h;i++)h+='<circle cx="'+(i%p.b*Z+18)+'" cy="'+(Math.floor(i/p.b)*Z+18)+'" r="1.300" fill="#c9b08a"/>';G.fest.innerHTML=h;
    PF=p.P.map(function(){return G.el('')});PF.forEach(function(g,k){zeichne(k)});
    G.finger({hoch:function(x,y,t){if(!t)return;var b=-1,w=12;p.P.forEach(function(a,k){if(!G.st.da[k])return;a.w.forEach(function(i){var q=m(i),d=Math.max(Math.abs(q[0]-x),Math.abs(q[1]-y));if(d<w){w=d;b=k}})});if(b>=0)los(b)}})},
  male:function(st){PF.forEach(function(g,k){var w=!st.da[k];g.setAttribute('class','pf'+(w&&!(g.raus&&!R.RM)?' weg':''))})},
  fertig:function(p,st){return st.da.every(function(v){return!v})},
  info:function(st,p){var h='';for(var i=0;i<3;i++)h+='<svg class="'+(i<st.h?'':'leer')+'" viewBox="0 0 100 100"><path d="M50 94C20 68 4 50 4 31C4 16 16 6 29 6C39 6 47 12 50 21C53 12 61 6 71 6C84 6 96 16 96 31C96 50 80 68 50 94Z"/></svg>';return[['Pfeile',st.da.filter(Boolean).length],['','<i class="pherz">'+h+'</i>']]},werte:function(st){return[['Herzen übrig',st.h]]},
  tipp:function(p,st){for(var k=0;k<st.da.length;k++)if(st.da[k]&&X.frei(p,st.da,k)[0]<0){R.sage('Dieser hat freie Bahn');var g=PF[k];G.busy=true;R.bewege(g,[{opacity:1},{opacity:.2},{opacity:1},{opacity:.2},{opacity:1}],700);setTimeout(function(){if(G.p!==p)return;G.busy=false;if(G.darf())los(k)},700);return}}
});
})();
