/* Zielzahl: Zahlen verrechnen, bis das Ziel dasteht. Zeile: Zahlen mit , getrennt > Ziel */
var Zielzahl=(function(){
function lies(t){var a=t.split('>');return{z:a[0].split(',').map(Number),t:+a[1]}}
function rechne(a,o,b){return o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:b&&a%b===0?a/b:-1}
/* kürzester Weg als Liste [a, o, b], tiefe = erlaubte Schritte */
function loese(l,t,tiefe){for(var d=0;d<=tiefe;d++){var w=suche(l,t,d);if(w)return w}return null}
function suche(l,t,d){if(l.indexOf(t)>=0)return[];if(!d||l.length<2)return null;for(var i=0;i<l.length;i++)for(var j=i+1;j<l.length;j++){var a=Math.max(l[i],l[j]),b=Math.min(l[i],l[j]),r=l.filter(function(x,k){return k!==i&&k!==j}),O=['+','*','-',':'];for(var o=0;o<4;o++){if(b===1&&(o===1||o===3))continue;var v=rechne(a,O[o],b);if(v<=0||v===a||v===b)continue;if(d===1&&v!==t)continue;var w=suche(r.concat(v),t,d-1);if(w)return[[a,O[o],b]].concat(w)}}return null}
return{lies:lies,rechne:rechne,loese:loese};
})();
if(typeof module!=='undefined')module.exports=Zielzahl;else(function(){
var R=Raetsel,G=R.G,X=Zielzahl,box,OZ={'+':'+','-':'−','*':'×',':':':'};
var K=[['#ff7a86','#c4293f'],['#6fb0ff','#2461bd'],['#ffd75e','#d08f0a'],['#6cd895','#1c8044'],['#c08cff','#6d2fb3'],['#ffab66','#cf5a10']];
document.head.insertAdjacentHTML('beforeend','<style>'+
'.zb{width:min(100%,430px);display:flex;flex-direction:column;align-items:center;gap:min(4vh,30px)}.zt1{text-align:center;background:linear-gradient(#fffaf0,#efe0bf);color:#2a1a10;border-radius:26px;padding:12px 44px 16px;box-shadow:0 7px 0 #b08a56,0 18px 30px #0006;position:relative}.zt1 small{display:block;font-size:14px;font-weight:650;opacity:.65}.zt1 b{font-size:62px;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}'+
'.zk{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(100%,370px)}.zk.vier{grid-template-columns:repeat(2,1fr);width:min(100%,260px)}.zk button{position:relative;aspect-ratio:1.1;max-height:15vh;padding:0;width:100%;border-radius:24px;font-size:38px;font-weight:800;letter-spacing:-.03em;color:#fff;background:linear-gradient(var(--a),var(--b));box-shadow:0 6px 0 var(--d),0 14px 22px #0006,inset 0 2px #ffffff70;text-shadow:0 2px 3px #0004;transition:transform .2s var(--schwung),box-shadow .2s,opacity .25s,scale .5s var(--feder)}.zk button.lang{font-size:28px}.zk button.an{transform:translateY(-7px);box-shadow:0 0 0 4px #fff,0 18px 26px #0008}.zk button.weg{visibility:hidden}.zk button.ziel{--a:#8ff0b6!important;--b:#23804f!important}'+
'.rt.vorab .zb{gap:14px}@media(max-height:620px){.rt.vorab .zb{zoom:.66}}@media(max-height:480px){.zb{gap:8px;zoom:.62}.rt.vorab .zb{zoom:.55}}'+
'.zo{display:flex;gap:10px;justify-content:center;width:min(100%,370px)}.zo button{flex:1;height:60px;padding:0;border-radius:18px;font-size:34px;font-weight:600;background:#0005;color:#fff;box-shadow:inset 0 1px #ffffff2e}.zo button.an{background:var(--akzent,#f3c545);color:var(--akzent-text,#2a1a00)}'+
'</style>');
var wahl=-1,op='';
function tippe(i){var st=G.st;if(wahl===i){wahl=-1;op='';G.male();return}if(wahl<0||!op){wahl=i;G.male();Ton.spiel('tick',{laut:.5});return}
  var a=st.z[wahl],b=st.z[i],v=X.rechne(a,op,b);if(v<0||op===':'&&!b){R.sage(op==='-'?'Das wird kleiner als null. Andersrum?':'Das geht nicht glatt auf',true);var g=box.querySelectorAll('.zk button')[i];g.classList.add('wackel');setTimeout(function(){g.classList.remove('wackel')},340);op='';G.male();return}
  rechne(wahl,op,i,v)}
function rechne(a,o,b,v){var k=box.querySelectorAll('.zk button'),p=k[a].getBoundingClientRect(),q=k[b].getBoundingClientRect(),c=k[a].cloneNode(true);if(!R.RM){c.style.cssText+=';position:fixed;margin:0;left:'+p.left+'px;top:'+p.top+'px;width:'+p.width+'px;height:'+p.height+'px;z-index:20';k[a].parentNode.appendChild(c);var an=R.bewege(c,[{transform:'none',opacity:1},{transform:'translate('+(q.left-p.left)+'px,'+(q.top-p.top)+'px) scale(.8)',opacity:.3}],230);if(an)an.onfinish=function(){c.remove()};else c.remove()}
  wahl=b;op='';G.zug(function(s){s.z[a]=null;s.z[b]=v;s.r.push(1)});Ton.spiel('plopp',{laut:.6});R.bewege(box.querySelectorAll('.zk button')[b],[{transform:'scale(1.25)'},{transform:'none'}],330);
  var st=G.st;if(G.darf()&&st.z.filter(function(x){return x!==null}).length===1)R.sage('Knapp daneben. Geh zurück')}
R.level({id:'zielzahl',name:'Zielzahl',satz:'Rechne mit den Zahlen, bis das Ziel dasteht. Du musst nicht alle benutzen.',
  neu:function(n){return X.lies(R.zeile(LEVEL,n))},groesse:function(n){return X.lies(R.zeile(LEVEL,n)).z.length+' Zahlen'},start:function(p){return{z:p.z.slice(),r:[]}},
  rueck:function(){wahl=-1;op=''},neustart:function(){wahl=-1;op=''},
  bau:function(p){wahl=-1;op='';box=document.createElement('div');box.className='zb';R.feld.appendChild(box);
    box.innerHTML='<div class="zt1"><small>Ziel</small><b>'+p.t+'</b></div><div class="zk'+(p.z.length===4?' vier':'')+'">'+p.z.map(function(z,i){var k=K[i%6];return'<button style="--a:'+k[0]+';--b:'+k[1]+';--d:color-mix(in srgb,'+k[1]+',#000 35%)" data-i="'+i+'"></button>'}).join('')+'</div><div class="zo">'+['+','-','*',':'].map(function(o){return'<button data-o="'+o+'" aria-label="'+{'+':'plus','-':'minus','*':'mal',':':'geteilt'}[o]+'">'+OZ[o]+'</button>'}).join('')+'</div>';
    box.onclick=function(e){var b=e.target.closest('button');if(!b||!G.darf())return;if(b.dataset.i)tippe(+b.dataset.i);else if(wahl<0)R.sage('Tippe erst eine Zahl an');else{op=op===b.dataset.o?'':b.dataset.o;Ton.spiel('tick',{laut:.5});G.male()}}},
  male:function(st,p){box.querySelectorAll('.zk button').forEach(function(b,i){var v=st.z[i];b.textContent=v===null?'':v;b.className=(v===null?'weg':'')+(i===wahl&&v!==null?' an':'')+(v===p.t?' ziel':'')+(v>999?' lang':'')});box.querySelectorAll('.zo button').forEach(function(b){b.classList.toggle('an',b.dataset.o===op)})},
  fertig:function(p,st){return st.r.length>0&&st.z.indexOf(p.t)>=0},
  tipp:function(p,st){var l=st.z.filter(function(x){return x!==null}),w=X.loese(l,p.t,l.length-1);if(!w||!w.length){R.sage('Von hier klappt es nicht. Geh zurück',true);return}var s=w[0],a=st.z.indexOf(s[0]),b=st.z.findIndex(function(x,i){return x===s[2]&&i!==a});R.sage(s[0]+' '+OZ[s[1]]+' '+s[2]+' = '+X.rechne(s[0],s[1],s[2]));rechne(a,s[1],b,X.rechne(s[0],s[1],s[2]))}
});
})();
