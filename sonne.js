/* Sonne und Mond: nie drei gleiche nebeneinander, in jeder Zeile und Spalte gleich viele. Zeile: Lösung|Vorgaben|Zeichen */
var Sonne=(function(){
/* Zeichen: [a,b,gleich]. Ausfüllen, soweit es sich ergibt. false = Widerspruch */
function folge(n,g,zei){
  var los=true,h=n/2;function setz(i,v){if(g[i]===v)return true;if(g[i])return false;g[i]=v;los=true;return true}
  while(los){los=false;
    for(var q=0;q<2;q++)for(var r=0;r<n;r++){var z=[0,0,0],i,id=function(c){return q?c*n+r:r*n+c};for(i=0;i<n;i++)z[g[id(i)]]++;if(z[1]>h||z[2]>h)return false;
      if(z[0]&&(z[1]===h||z[2]===h))for(i=0;i<n;i++)if(!g[id(i)]&&!setz(id(i),z[1]===h?2:1))return false;
      for(i=0;i<n-2;i++){var a=g[id(i)],b=g[id(i+1)],c=g[id(i+2)];if(a&&a===b&&a===c)return false;if(a&&a===b&&!c)setz(id(i+2),3-a);if(b&&b===c&&!a)setz(id(i),3-b);if(a&&a===c&&!b)setz(id(i+1),3-a)}}
    for(i=0;i<zei.length;i++){var s=zei[i],x=g[s[0]],y=g[s[1]];if(x&&!setz(s[1],s[2]?x:3-x)||y&&!setz(s[0],s[2]?y:3-y))return false}}
  return true;
}
function zaehle(n,g,zei,max,z){var l=[],k=0;(function t(g){k++;if(l.length>=max||k>4000)return;if(!folge(n,g,zei))return;var i=-1,j;if(z){var o=[];for(j=0;j<g.length;j++)if(!g[j])o.push(j);i=o.length?o[Math.floor(z()*o.length)]:-1}else i=g.indexOf(0);if(i<0){l.push(g);return}var e=z&&z()<.5?2:1;[e,3-e].forEach(function(v){var c=g.slice();c[i]=v;t(c)})})(g.slice());l.k=k;return l}
function lies(t){var a=t.split('|'),n=Math.round(Math.sqrt(a[0].length));return{n:n,l:a[0].split('').map(Number),g:a[1].split('').map(Number),z:a[2]?a[2].split(',').map(function(s){var i=parseInt(s,10),r=/r/.test(s);return[i,r?i+1:i+n,/=/.test(s)]}):[]}}
return{folge:folge,zaehle:zaehle,lies:lies};
})();
if(typeof module!=='undefined')module.exports=Sonne;else(function(){
var R=Raetsel,G=R.G,X=Sonne,Z=40,F=[],ZE=[];
var S1='<g class="s1"><path d="'+[0,1,2,3,4,5,6,7].map(function(i){var a=i*Math.PI/4,c=Math.cos,s=Math.sin;return'M'+(20+15.5*c(a)).toFixed(1)+' '+(20+15.5*s(a)).toFixed(1)+'L'+(20+10*c(a-.32)).toFixed(1)+' '+(20+10*s(a-.32)).toFixed(1)+'L'+(20+10*c(a+.32)).toFixed(1)+' '+(20+10*s(a+.32)).toFixed(1)+'Z'}).join('')+'" fill="#f09a1a" stroke="#f09a1a" stroke-width="1.500" stroke-linejoin="round"/><circle cx="20" cy="20" r="9.500" fill="#ffc933"/><circle cx="17.500" cy="17" r="4" fill="#fff" opacity=".45"/></g>',
S2='<g class="s2"><path d="M25.500 7.500A13.500 13.500 0 1 0 32.500 25.500A11 11 0 0 1 25.500 7.500Z" fill="#3f63c9"/><path d="M13 13A10.500 10.500 0 0 0 13.500 27" fill="none" stroke="#a9bef7" stroke-width="2.400" stroke-linecap="round"/><circle cx="17" cy="25.500" r="1.600" fill="#2a479c"/><circle cx="21.500" cy="29.500" r="1.100" fill="#2a479c"/></g>';
document.head.insertAdjacentHTML('beforeend','<style>.so .s1,.so .s2{opacity:0;transform:scale(.3) rotate(-60deg);transform-origin:20px 20px;transition:opacity .15s,transform .35s var(--schwung)}.so.v1 .s1,.so.v2 .s2{opacity:1;transform:none}.so .rot,.ze .rot{opacity:0;transition:opacity .2s}.so.falsch .rot,.ze.falsch .rot{opacity:1}</style>');
function streit(p,g){var n=p.n,b={},z={};for(var q=0;q<2;q++)for(var r=0;r<n;r++){var a=[0,[],[]],l=[];for(var i=0;i<n;i++){var j=q?i*n+r:r*n+i;l.push(j);if(g[j])a[g[j]].push(j)}[1,2].forEach(function(v){if(a[v].length>n/2)a[v].forEach(function(j){b[j]=1})});for(i=0;i<n-2;i++)if(g[l[i]]&&g[l[i]]===g[l[i+1]]&&g[l[i]]===g[l[i+2]])b[l[i]]=b[l[i+1]]=b[l[i+2]]=1}p.z.forEach(function(s,k){if(g[s[0]]&&g[s[1]]&&(g[s[0]]===g[s[1]])!==s[2])z[k]=1});return{b:b,z:z}}
function grund(p,g,i){/* warum gehört dort das Zeichen hin? */
  var n=p.n,v=p.l[i],x=i%n,y=Math.floor(i/n),a=function(u,w){return u<0||w<0||u>=n||w>=n?0:g[w*n+u]},o=3-v;
  for(var q=0;q<2;q++){var d=q?[0,1]:[1,0],f=function(k){return a(x+d[0]*k,y+d[1]*k)};if(f(-1)===o&&f(-2)===o||f(1)===o&&f(2)===o||f(-1)===o&&f(1)===o)return'Sonst wären es drei gleiche nebeneinander'}
  for(q=0;q<p.z.length;q++){var s=p.z[q];if(s[0]===i&&g[s[1]]||s[1]===i&&g[s[0]])return'Das Zeichen dazwischen verrät es'}
  for(q=0;q<2;q++){var c=0;for(var k=0;k<n;k++)if((q?a(x,k):a(k,y))===o)c++;if(c===n/2)return'In der '+(q?'Spalte':'Zeile')+' sind schon alle '+(o===1?'Sonnen':'Monde')}
  return'';
}
R.level({id:'sonne',name:'Sonne und Mond',satz:'Nie drei gleiche nebeneinander und in jeder Reihe gleich viele Sonnen wie Monde.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){var k=X.lies(R.zeile(LEVEL,n)).n;return k+' mal '+k},start:function(p){return p.g.slice()},
  bau:function(p){
    var n=p.n,B=n*Z;G.svg(B+16,B+18,1.7);var h=G.rahmen(8,8,B,B),i;for(i=0;i<n*n;i++){var x=8+i%n*Z,y=8+Math.floor(i/n)*Z;if(p.g[i])h+='<rect x="'+x+'" y="'+y+'" width="40" height="40" fill="#e3d2ab"/>'}
    for(i=1;i<n;i++)h+='<path d="M'+(8+i*Z)+' 8v'+B+'M8 '+(8+i*Z)+'h'+B+'" stroke="#b99b6b" stroke-opacity=".7"/>';G.fest.innerHTML=h;
    F=p.g.map(function(c,i){var g=G.el('<rect class="rot" x="1.500" y="1.500" width="37" height="37" rx="5" fill="#d11a2a" opacity=".3"/>'+S1+S2);g.setAttribute('transform','translate('+(8+i%n*Z)+' '+(8+Math.floor(i/n)*Z)+')');return g});
    ZE=p.z.map(function(s){var r=s[1]===s[0]+1,x=8+s[0]%n*Z+(r?40:20),y=8+Math.floor(s[0]/n)*Z+(r?20:40),g=G.el('<circle cx="'+x+'" cy="'+y+'" r="7.500" fill="#fffaf0" stroke="#8a5a33" stroke-width="1.300"/><circle class="rot" cx="'+x+'" cy="'+y+'" r="7.500" fill="#ef8b94"/><path d="'+(s[2]?'M'+(x-3.5)+' '+(y-2)+'h7M'+(x-3.5)+' '+(y+2)+'h7':'M'+(x-2.8)+' '+(y-2.8)+'l5.600 5.600M'+(x+2.8)+' '+(y-2.8)+'l-5.600 5.600')+'" stroke="#3a2415" stroke-width="2" stroke-linecap="round"/>');return g});
    G.finger({hoch:function(x,y,t){if(!t)return;x=Math.floor((x-8)/Z);y=Math.floor((y-8)/Z);if(x<0||y<0||x>=n||y>=n)return;var i=y*n+x;if(p.g[i]){Ton.spiel('tick',{laut:.3});return}G.zug(function(s){s[i]=(s[i]+1)%3});Ton.spiel('plopp',{laut:.4})}})},
  male:function(st,p){var s=streit(p,st);F.forEach(function(g,i){g.setAttribute('class','so v'+st[i]+(s.b[i]?' falsch':''))});ZE.forEach(function(g,k){g.setAttribute('class','ze'+(s.z[k]?' falsch':''))})},
  fertig:function(p,st){return st.every(function(v,i){return v===p.l[i]})},
  info:function(st,p){return[['Noch',st.filter(function(v){return!v}).length]]},werte:function(){return[]},
  jubel:function(){F.forEach(function(g,i){R.bewege(g,[{opacity:1},{opacity:.35},{opacity:1}],420,{delay:(i%G.p.n+Math.floor(i/G.p.n))*40})})},
  tipp:function(p,st){var f=-1,b=-1,t='';st.forEach(function(v,i){if(v&&v!==p.l[i])f=i});if(f>=0){R.sage('Hier stimmt etwas nicht',true);G.zug(function(s){s[f]=0});return}
    for(var i=0;i<st.length;i++)if(!st[i]){var g=grund(p,st,i);if(g){b=i;t=g;break}if(b<0)b=i}
    R.sage(t||'Hier gehört '+(p.l[b]===1?'eine Sonne':'ein Mond')+' hin');G.zug(function(s){s[b]=p.l[b]});R.bewege(F[b].querySelector(p.l[b]===1?'.s1':'.s2'),[{transform:'scale(1.7)'},{transform:'none'}],500)}
});
})();
