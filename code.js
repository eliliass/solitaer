/* Code knacken: die geheime Farbreihe mit Nachdenken finden */
var Code=(function(){
/* Stufe: [Länge, Farben, Versuche, doppelte Farben erlaubt] */
function stufe(n){return!n?[4,6,8,true]:n<=10?[3,5,8,false]:n<=35?[4,6,10,false]:n<=60?[4,6,9,true]:n<=90?[4,7,9,true]:n<=120?[4,8,9,true]:n<=160?[5,7,10,false]:n<=200?[5,7,10,true]:n<=240?[5,8,10,true]:n<=270?[5,8,9,true]:[6,8,10,true]}
function neu(n,z){var s=stufe(n),c=[];while(c.length<s[0]){var f=Math.floor(z()*s[1]);if(!s[3]&&c.indexOf(f)>=0)continue;c.push(f)}return{l:s[0],f:s[1],v:s[2],dop:s[3],c:c}}
/* [richtige Stelle, nur Farbe] */
function werte(c,g){var a=0,b=0,z={},y={};c.forEach(function(f,i){if(f===g[i])a++;z[f]=(z[f]||0)+1;y[g[i]]=(y[g[i]]||0)+1});for(var f in z)b+=Math.min(z[f],y[f]||0);return[a,b-a]}
return{neu:neu,werte:werte,stufe:stufe};
})();
if(typeof module!=='undefined')module.exports=Code;else(function(){
var R=Raetsel,G=R.G,X=Code,box;
var F=['#e0303f','#2f7be0','#f5bd1f','#27a457','#8f45d6','#f07a22','#f4f1ea','#3b4052'],ZE=['<path d="M12 7.500l4.500 8h-9Z"/>','<rect x="8" y="8" width="8" height="8" rx="1"/>','<circle cx="12" cy="12" r="4.300"/>','<path d="M12 7l5 5-5 5-5-5Z"/>','<path d="M12 7l1.500 3.300 3.500.400-2.600 2.400.700 3.600-3.100-1.800-3.100 1.800.700-3.600L7 10.700l3.500-.400Z"/>','<path d="M8 8l8 8M16 8l-8 8" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>','<path d="M12 16.500C7.500 13 7 11.500 7 10a2.500 2.500 0 0 1 5-.700A2.500 2.500 0 0 1 17 10c0 1.500-.5 3-5 6.500Z"/>','<path d="M15 7.500a5 5 0 1 0 1.500 7.500A4.500 4.500 0 0 1 15 7.500Z"/>'];
function stift(f,x){return f===null||f===undefined||f<0?'<b class="cs leer" '+(x||'')+'></b>':'<b class="cs'+(f===6?' hell':'')+'" style="--c:'+F[f]+'" '+(x||'')+'><svg viewBox="0 0 24 24" fill="currentColor">'+ZE[f]+'</svg></b>'}
document.head.insertAdjacentHTML('beforeend','<style>'+
'.cb{width:min(100%,430px);height:100%;max-height:620px;display:flex;flex-direction:column;gap:clamp(3px,.8vh,7px);background:linear-gradient(#a87242,#6b4122);border-radius:20px;padding:11px;box-shadow:0 8px 22px #0006,inset 0 1px #ffffff55;box-sizing:border-box;container-type:size}'+
'.cz{flex:1;min-height:0;display:flex;align-items:center;gap:8px;background:#0000002e;border-radius:12px;padding:0 10px;box-shadow:inset 0 2px 5px #0005;--s:min(44px,calc((100cqh - 60px)/var(--v) - 8px),calc((100cqw - 130px)/var(--l)))}.cz.dran{background:#fff3;box-shadow:inset 0 0 0 2px var(--akzent,#f3c545)}.cz.spaeter{opacity:.55}'+
'.cz em{width:18px;font:700 13px system-ui;opacity:.6;text-align:center;font-style:normal}.cz .cr{flex:1;display:flex;justify-content:center;gap:calc(var(--s)*.14)}'+
'.cs{position:relative;display:grid;place-items:center;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle at 34% 28%,#ffffffb5,#fff0 42%),var(--c);box-shadow:0 2px 4px #0007,inset 0 -3px 6px #0005;color:#ffffffd9}.cs.hell{color:#6a6458}.cs svg{width:62%;height:62%}.cs.leer{background:#0005;box-shadow:inset 0 2px 5px #0008}.cs.zu::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:2px solid #8fe0b4}'+
'.ck{--p:min(11px,calc((100cqh - 60px)/var(--v)*.3));display:grid;grid-template-columns:repeat(var(--k,3),auto);gap:min(4px,calc(var(--p)*.35));width:44px;justify-content:center}.ck i{width:var(--p);height:var(--p);border-radius:50%;background:#0005;box-shadow:inset 0 1px 2px #0008}.ck .a{background:#35c478;box-shadow:0 0 6px #35c47899,inset 0 1px #fff9}.ck .b{background:#fff3d6;box-shadow:inset 0 0 0 2.500px #e0a526}'+
'.cp{display:flex;justify-content:center;gap:7px;--s:min(46px,calc((100vw - 90px)/8))}.cp button{background:none;padding:0;border-radius:50%}.cp button:disabled{opacity:.3}.cgo{width:100%;height:50px;border-radius:15px;margin-top:10px;font-size:17px;font-weight:800;color:var(--akzent-text,#2a1a00);background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a))}.cgo:disabled{opacity:.4}</style>');
function pr(){var st=G.st,p=G.p;if(st.c.indexOf(-1)>=0)return;G.st.v.push(st.c.slice());var w=X.werte(p.c,st.c);st.c=p.c.map(function(f,i){return st.f[i]?f:-1});Ton.spiel(w[0]===p.l?'sieg':w[0]?'gut':'plopp',{laut:.5});R.an();G.nach();
  var z=box.children[st.v.length-1];if(z)[].forEach.call(z.querySelectorAll('.ck i'),function(k,i){R.bewege(k,[{transform:'scale(0)'},{transform:'scale(1.3)'},{transform:'none'}],300,{delay:i*90,fill:'backwards'})});
  if(w[0]!==p.l&&st.v.length>=p.v)G.aus('Code nicht geknackt','Es war: <span class="cp" style="--s:38px;margin-top:10px">'+p.c.map(function(f){return stift(f)}).join('')+'</span>')}
R.level({id:'code',name:'Code knacken',satz:'Finde die geheime Farbreihe. Nach jedem Versuch weißt du ein bisschen mehr.',ohneZurueck:true,ohneVorn:true,
  neu:function(n,z){return X.neu(R.schwer(n),z,n)},groesse:function(n){var s=X.stufe(R.schwer(n));return s[0]+' Stellen, '+s[1]+' Farben'},start:function(p){return{v:[],c:p.c.map(function(){return-1}),f:{}}},
  bau:function(p){
    box=document.createElement('div');box.className='cb';box.style.setProperty('--v',p.v);box.style.setProperty('--l',p.l);box.style.setProperty('--k',p.l===4?2:3);R.feld.appendChild(box);
    box.onclick=function(e){var b=e.target.closest('[data-i]');if(!b||!G.darf())return;var i=+b.dataset.i;if(G.st.f[i])return;G.st.c[i]=-1;G.male();Ton.spiel('tick',{laut:.4})};
    G.pult.innerHTML='<div class="cp">'+F.slice(0,p.f).map(function(c,i){return'<button data-f="'+i+'" aria-label="Farbe '+(i+1)+'">'+stift(i)+'</button>'}).join('')+'</div><button class="cgo">Prüfen</button>';
    G.pult.onclick=function(e){var b=e.target.closest('button');if(!b||!G.darf())return;if(b.className.indexOf('cgo')>=0){pr();return}var i=G.st.c.indexOf(-1);if(i<0){R.sage('Alles voll. Tippe einen Platz zum Leeren an');return}G.st.c[i]=+b.dataset.f;G.male();G.sicher();Ton.spiel('plopp',{laut:.4})}},
  male:function(st,p){var h='';for(var i=0;i<p.v;i++){var v=st.v[i],d=i===st.v.length&&!G.S.fertig,w=v&&X.werte(p.c,v);h+='<div class="cz'+(d?' dran':v?'':' spaeter')+'"><em>'+(i+1)+'</em><div class="cr">'+(v||(d?st.c:p.c.map(function(){return-1}))).map(function(f,k){return stift(f,d?'data-i="'+k+'"':'').replace('class="cs','class="cs'+(d&&st.f[k]?' zu':''))}).join('')+'</div><div class="ck">'+p.c.map(function(x,k){return'<i class="'+(w?k<w[0]?'a':k<w[0]+w[1]?'b':'':'')+'"></i>'}).join('')+'</div></div>'}box.innerHTML=h;
    G.pult.querySelector('.cgo').disabled=st.c.indexOf(-1)>=0;if(!p.dop)G.pult.querySelectorAll('.cp button').forEach(function(b){b.disabled=st.c.indexOf(+b.dataset.f)>=0})},
  fertig:function(p,st){return st.v.length>0&&st.v[st.v.length-1].join()===p.c.join()},
  info:function(st,p){return[['Doppelt',p.dop?'ja':'nein'],['Versuch',Math.min(p.v,st.v.length+1)+'/'+p.v]]},werte:function(st){return[['Versuche',st.v.length]]},
  tipp:function(p,st){var l=[];p.c.forEach(function(f,i){if(!st.f[i])l.push(i)});if(l.length<2){R.sage('Mehr verrate ich nicht');return}var i=l[Math.floor(l.length/2)];st.f[i]=1;if(!p.dop)st.c=st.c.map(function(f,k){return k!==i&&f===p.c[i]?-1:f});st.c[i]=p.c[i];R.sage('Platz '+(i+1)+' kennst du jetzt');G.male();G.sicher()}
});
})();
