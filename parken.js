/* Ausparken: Autos verschieben, bis das rote rausfährt. Feld als 36 Zeichen, A ist das rote Auto */
var Parken=(function(){
function lies(t){var a={},l;for(var i=0;i<36;i++){var c=t[i];if(c==='.')continue;if(!a[c])a[c]={n:c,i:i,l:1};else{a[c].l++;a[c].q=i-a[c].i<6*(a[c].l-1)}}l=Object.keys(a).sort().map(function(c){var o=a[c];return{q:!!o.q,l:o.l,r:o.q?Math.floor(o.i/6):o.i%6,o:o.q?o.i%6:Math.floor(o.i/6)}});return l}
function feld(A,o){var f=new Array(36).fill(-1);A.forEach(function(a,k){for(var j=0;j<a.l;j++)f[a.q?a.r*6+o[k]+j:(o[k]+j)*6+a.r]=k});return f}
/* wie weit Auto k zurück und vor kann */
function platz(A,o,k,f){f=f||feld(A,o);var a=A[k],z=function(i){return f[a.q?a.r*6+i:i*6+a.r]},lo=o[k],hi=o[k];while(lo>0&&z(lo-1)<0)lo--;while(hi+a.l<6&&z(hi+a.l)<0)hi++;return[lo,hi]}
function folge(A,o){var f=feld(A,o),l=[];for(var k=0;k<A.length;k++){var p=platz(A,o,k,f);for(var i=p[0];i<=p[1];i++)if(i!==o[k]){var c=o.slice();c[k]=i;l.push([c,k,i])}}return l}
/* kürzeste Lösung als Liste [Auto, Platz] */
function loese(A,o,grenze){var war={},q=[{o:o,v:null}],i=0;war[o.join('')]=1;while(i<q.length){var z=q[i++];if(z.o[0]===4){var l=[];for(;z.v;z=z.v)l.push(z.m);return l.reverse()}if(i>(grenze||200000))return null;folge(A,z.o).forEach(function(n){var k=n[0].join('');if(war[k])return;war[k]=1;q.push({o:n[0],v:z,m:[n[1],n[2]]})})}return null}
return{lies:lies,feld:feld,platz:platz,folge:folge,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Parken;else(function(){
var R=Raetsel,G=R.G,P=Parken,Z=40,W=[],griff=null;
var F=[['#ff5a66','#d51f33','#8d0e1e'],['#7db4ff','#2f7be0','#184a96'],['#ffe07a','#eeb21c','#a87405'],['#7fe0a0','#27a457','#10683a'],['#cfa0ff','#8f45d6','#561b94'],['#ffb37a','#ee7c26','#a34607'],['#82ebe6','#16a6a8','#076467'],['#ffa9d4','#e0559a','#99205f'],['#f3f5fb','#b9c1d3','#737d94'],['#d6b18d','#8a5a35','#52320f'],['#d9ee7c','#93bb26','#587410'],['#98a6e8','#4054b8','#23317c'],['#c9ced9','#6c7689','#3b4354'],['#ff9f9f','#c25b5b','#7c2f2f'],['#b9f0cf','#4fb48a','#256a4d']];
/* Auto von oben, nach rechts zeigend. l = Länge in Feldern */
function auto(l,f,rot){var b=l*Z,c=F[f%F.length],lang=l>2;
  return'<rect x="4" y="8" width="'+(b-8)+'" height="30" rx="9" fill="#0006"/>'+[[9,3.5],[b-19,3.5],[9,33],[b-19,33]].map(function(p){return'<rect x="'+p[0]+'" y="'+p[1]+'" width="11" height="4" rx="1.500" fill="#14161c"/>'}).join('')+
  '<rect x="3" y="5" width="'+(b-6)+'" height="30" rx="'+(lang?6:10)+'" fill="'+c[1]+'"/><rect x="3" y="5" width="'+(b-6)+'" height="15" rx="'+(lang?6:10)+'" fill="'+c[0]+'" opacity=".55"/><rect x="3.700" y="5.700" width="'+(b-7.4)+'" height="28.600" rx="'+(lang?5.5:9.5)+'" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.200"/>'+
  (lang?'<rect x="8" y="9" width="'+(b-44)+'" height="22" rx="3" fill="#fff" opacity=".86"/><path d="'+[0,1,2,3].map(function(i){return'M'+(8+(b-44)/5*(i+1))+' 9V31'}).join('')+'" stroke="'+c[2]+'" stroke-opacity=".3" stroke-width="1.500"/><path d="M'+(b-27)+' 9q9 1 11 4v14q-2 3 -11 4Z" fill="#1d2738"/><path d="M'+(b-25)+' 11q6 .500 7.500 2.500v5z" fill="#fff" opacity=".35"/>'
   :'<path d="M'+(b-29)+' 9.500q8 1 10 4v13q-2 3 -10 4q2 -10.500 0 -21Z" fill="#1d2738"/><path d="M17 10.500q-5 1 -6 3.500v12q1 2.500 6 3.500q-1.500 -9.500 0 -19Z" fill="#1d2738"/><rect x="20" y="9.500" width="'+(b-52)+'" height="21" rx="4" fill="'+c[1]+'"/><rect x="20" y="9.500" width="'+(b-52)+'" height="9" rx="4" fill="#fff" opacity=".3"/><path d="M'+(b-27)+' 11.500q5 .800 6.500 2.500v4z" fill="#fff" opacity=".4"/>')+
  '<path d="M'+(b-5)+' 9.500v5M'+(b-5)+' 25.500v5" stroke="#fff6c9" stroke-width="3" stroke-linecap="round"/><path d="M5.500 10v4M5.500 26v4" stroke="#ff8f8f" stroke-width="2.400" stroke-linecap="round"/>'+(rot?'<path d="M'+(b/2-3)+' 13.500l2 4.300 4.700.500 -3.500 3.200 1 4.600 -4.200 -2.400 -4.200 2.400 1 -4.600 -3.500 -3.200 4.700 -.500Z" fill="#fff"/>':'')}
document.head.insertAdjacentHTML('beforeend','<style>.pa{transition:transform .2s var(--feder)}.pa.zieh{transition:none}.pa.raus{transition:transform .8s cubic-bezier(.5,0,.8,.5)}.pa .ti{opacity:0}.pa.tip .ti{animation:tip .6s 3 alternate}@keyframes tip{to{opacity:1}}</style>');
function stell(k,o){var a=G.p[k];W[k].style.transform='translate('+(a.q?o:a.r)*Z+'px,'+(a.q?a.r:o)*Z+'px)'}
function fahr(k,o){G.zug(function(s){s[k]=o});Ton.spiel('plopp',{laut:.4})}
R.level({id:'parken',name:'Ausparken',satz:'Das rote Auto will raus. Schieb die anderen aus dem Weg.',
  neu:function(n){return P.lies(R.zeile(LEVEL,n))},start:function(p){return p.map(function(a){return a.o})},
  bau:function(p){
    G.svg(292,262,1.5);var h='<g transform="translate(14 11)"><rect x="-10" y="-6" width="260" height="260" rx="16" fill="#0006"/><rect x="-10" y="-10" width="260" height="260" rx="16" fill="#aeb4c0"/><rect x="-10" y="-10" width="260" height="260" rx="16" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.500"/><rect width="240" height="240" rx="6" fill="#3d4352"/><path d="M236 80H272V120H236Z" fill="#3d4352"/><path d="M250 80H272M250 120H272" stroke="#aeb4c0" stroke-width="5"/>';
    for(var i=0;i<36;i++)h+='<rect x="'+(i%6*Z+2)+'" y="'+(Math.floor(i/6)*Z+2)+'" width="36" height="36" rx="5" fill="#474e5f"/>';
    h+='<path d="M246 92l8 8 -8 8M256 92l8 8 -8 8" fill="none" stroke="#ffd766" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>';G.fest.innerHTML=h;G.bew.setAttribute('transform','translate(14 11)');
    var f=1;W=p.map(function(a,k){var b=a.l*Z,g=G.el('<g'+(a.q?'':' transform="translate(40 0) rotate(90)"')+'>'+auto(a.l,k?f++:0,!k)+'<rect class="ti" x="2" y="3" width="'+(b-4)+'" height="34" rx="10" fill="none" stroke="#ffe27a" stroke-width="3.500"/></g>');g.setAttribute('class','pa');return g});
    G.finger({runter:function(x,y){x-=14;y-=11;var c=Math.floor(x/Z),r=Math.floor(y/Z);if(c<0||r<0||c>5||r>5)return false;var k=P.feld(p,G.st)[r*6+c];if(k<0)return false;griff={k:k,x:x,y:y,o:G.st[k],pl:P.platz(p,G.st,k),n:G.st[k]};W[k].classList.add('zieh')},
      zieh:function(x,y){if(!griff)return;var a=p[griff.k],d=(a.q?x-14-griff.x:y-11-griff.y)/Z;var w=griff.o+d;griff.n=Math.max(griff.pl[0],Math.min(griff.pl[1],w));stell(griff.k,griff.n+Weich.gummi(w-griff.n,.12))},
      hoch:function(){if(!griff)return;var g=griff,n=Math.round(g.n);griff=null;W[g.k].classList.remove('zieh');if(n!==g.o)fahr(g.k,n);else stell(g.k,g.o)}})},
  male:function(st){st.forEach(function(o,k){W[k].classList.remove('raus');stell(k,o)})},
  fertig:function(p,st){return st[0]===4},jubel:function(){setTimeout(function(){W[0].classList.add('raus');W[0].style.transform='translate('+11*Z+'px,'+2*Z+'px)';Ton.spiel('zisch',{laut:.5})},160)},
  tipp:function(p,st){var l=P.loese(p,st);if(!l)return;R.sage(l.length===1?'Gleich ist es draußen':'Noch '+l.length+' Züge bis raus');W[l[0][0]].classList.add('tip');G.busy=true;setTimeout(function(){if(G.p!==p)return;G.busy=false;W[l[0][0]].classList.remove('tip');if(G.darf())fahr(l[0][0],l[0][1])},500)}
});
})();
