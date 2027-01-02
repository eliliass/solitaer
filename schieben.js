/* Schiebebild: Kacheln in die Lücke schieben, bis Zahlen oder Bild stimmen. Die Bilder sind die gemalten Menükacheln */
var Schieben=(function(){
function groesse(n){return!n?[4,4]:n<=12?[3,3]:n<=40?[3,n%2?3:4]:n<=100?[4,4]:n<=160?[4,n%2?4:5]:n<=230?[5,5]:[n%2?5:6,n%3?5:6]}
function nach(b,h,l){var x=l%b,r=[];if(x)r.push(l-1);if(x<b-1)r.push(l+1);if(l>=b)r.push(l-b);if(l<b*(h-1))r.push(l+b);return r}
/* gemischt durch echte Züge, geht also immer auf. 0 ist die Lücke */
function neu(n,z){var g=groesse(n),b=g[0],h=g[1],N=b*h,a=[],i,l=N-1,vor=-1;for(i=1;i<N;i++)a.push(i);a.push(0);var k=n?Math.min(N*N*3,10+n*3+(n>12?N*4:0)):180;for(i=0;i<k||a.every(function(v,i){return v===(i+1)%N});i++){var q=nach(b,h,l).filter(function(x){return x!==vor}),j=q[Math.floor(z()*q.length)];a[l]=a[j];a[j]=0;vor=l;l=j}return{b:b,h:h,a:a,bild:n%2===0?1+Math.floor(z()*1e6):0}}
return{neu:neu,groesse:groesse};
})();
if(typeof module!=='undefined')module.exports=Schieben;else(function(){
var R=Raetsel,G=R.G,X=Schieben,Z=40,F=[],vorl;
/* Motive mit klarer Mitte */
var MOTIV=['monopoly','schach','muehle','kniffel','schiffe','tawla','domino','leitern','flickenland','kiezkampf','elbland','wolf','werbin','bombe','fakt','impostor','kritzel','pferde','abflug','entenmarsch','kugelfall','roulette','automat','gluecksrad','halma','rauswurf','poker','minenfeld','sudoku','zwei'];
document.head.insertAdjacentHTML('beforeend','<style>.sk{transition:transform .16s var(--feder)}.vorl{opacity:0;transition:opacity .2s;pointer-events:none}.vorl.an{opacity:1}</style>');
function bild(p){if(!p.bild||!window.MenueBilder||!MenueBilder.bild)return'';return MenueBilder.bild(MOTIV[p.bild%MOTIV.length]+'.html')}
function schieb(i){/* ganze Reihe bis zur Lücke */var p=G.p,a=G.st.a,l=a.indexOf(0),b=p.b;if(i===l)return false;var gl=i%b===l%b?b:Math.floor(i/b)===Math.floor(l/b)?1:0;if(!gl)return false;var d=i>l?gl:-gl;G.zug(function(s){for(var k=l;k!==i;k+=d)s.a[k]=s.a[k+d];s.a[i]=0});Ton.spiel('plopp',{laut:.4});return true}
R.level({id:'schieben',name:'Schiebebild',satz:'Schieb die Kacheln in die Lücke, bis alles an seinem Platz ist.',
  neu:function(n,z){return X.neu(R.schwer(n),z,n)},groesse:function(n){return X.groesse(R.schwer(n)).join(' mal ')+(R.schwer(n)%2?', Zahlen':', Bild')},start:function(p){return{a:p.a.slice()}},
  knoepfe:[['v','Vorlage','<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>']],knopf:function(){vorl.setAttribute('class','vorl an');G.busy=true;var v=vorl;setTimeout(function(){v.setAttribute('class','vorl');if(v===vorl)G.busy=false},1800)},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z,b=bild(p),s=Math.max(B/100,H/100),d='';G.svg(B+16,H+18,2.1);
    /* Bild so groß, dass es die Fläche deckt. Jede Kachel schneidet sich ihr Stück heraus */
    var q=b&&'<g transform="translate('+(B/2-80*s)+' '+(H/2-50*s)+') scale('+s+')">'+b+'</g>';
    for(var i=1;i<p.b*p.h;i++)d+='<clipPath id="sc'+i+'"><rect x="'+((i-1)%p.b*Z+1)+'" y="'+(Math.floor((i-1)/p.b)*Z+1)+'" width="38" height="38" rx="5.500"/></clipPath>';
    G.fest.innerHTML='<defs>'+d+(q?'<symbol id="smot" overflow="visible">'+q+'</symbol>':'')+'</defs>'+G.rahmen(8,8,B,H,'#2b190d');
    F=[null];for(i=1;i<p.b*p.h;i++){var x=(i-1)%p.b,y=Math.floor((i-1)/p.b),dk=(x+y)%2;F[i]=G.el('<rect x="1" y="3" width="38" height="38" rx="5.500" fill="#0007"/>'+(q?'<g transform="translate('+-x*Z+' '+-y*Z+')"><g clip-path="url(#sc'+i+')"><use href="#smot"/></g></g><rect x="1.600" y="1.600" width="36.800" height="36.800" rx="5" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.200"/><circle cx="8.500" cy="8.500" r="6" fill="#000a"/>'+G.tx(8.5,8.9,i,7.5,'#fff')
      :'<rect x="1" y="1" width="38" height="38" rx="5.500" fill="'+(dk?'url(#gPapier)':'#d8324a')+'"/><rect x="1" y="1" width="38" height="19" rx="5.500" fill="url(#gGlanz)" opacity=".6"/><rect x="1.600" y="1.600" width="36.800" height="36.800" rx="5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.200"/>'+G.tx(20,20.8,i,i>9?18:21,dk?'#2a1a10':'#fff')));F[i].setAttribute('class','sk')}
    vorl=G.el('<g transform="translate(8 8)">'+(q?'<clipPath id="scv"><rect width="'+B+'" height="'+H+'"/></clipPath><g clip-path="url(#scv)"><use href="#smot"/></g>':'<rect width="'+B+'" height="'+H+'" fill="#f7ecd3"/>'+p.a.map(function(v,i){return i===p.a.length-1?'':G.tx(i%p.b*Z+20,Math.floor(i/p.b)*Z+20,i+1,18)}).join(''))+'</g>');vorl.setAttribute('class','vorl');
    G.finger({hoch:function(x,y){},runter:function(x,y){x=Math.floor((x-8)/Z);y=Math.floor((y-8)/Z);if(x<0||y<0||x>=p.b||y>=p.h)return false;schieb(y*p.b+x);return false}})},
  male:function(st,p){st.a.forEach(function(v,i){if(v)F[v].style.transform='translate('+(8+i%p.b*Z)+'px,'+(8+Math.floor(i/p.b)*Z)+'px)'})},
  fertig:function(p,st){return st.a.every(function(v,i){return v===(i+1)%st.a.length})},
  info:function(st,p,S){return[['Richtig',st.a.filter(function(v,i){return v&&v===i+1}).length+'/'+(st.a.length-1)],['Züge',S.z]]}
});
})();
