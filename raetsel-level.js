/* Rätsel mit Leveln: Levelwahl, Zurück, Von vorn, Tipp, Fortschritt und Zeichenhilfen. Baut auf raetsel.js auf.
   Ein Spiel ruft Raetsel.level({id,name,satz,neu(n,z),start(p),bau(p),male(st),fertig(p,st),tipp(p,st)}) auf.
   n = 1 bis 1000 (1 bis 300 nach Stufen, danach sieben Reisen zu je 100), 0 = Rätsel des Tages, z = fester Zufall dazu. p bleibt gleich, st ist der Spielstand (reines JSON). */
(function(){
var R=Raetsel,O,S=null,A=null,ANZ=1000,KERN=300,REISE=100,TAGE=100,wunsch=0,BAND=['Leicht','Mittel','Knifflig','Schwer','Meister','Reise 1','Reise 2','Reise 3','Reise 4','Reise 5','Reise 6','Reise 7'];
var G=R.G={busy:false,ANZ:ANZ};
/* ---------- geschaffte Level, gespeichert als '1-23,25' ---------- */
function ok(){var o={};String(R.lies('ok','')).split(',').forEach(function(t){var p=t.split('-'),i=+p[0],e=+(p[1]||p[0]);if(i>0)for(;i<=e;i++)o[i]=1});return o}
function okMerk(n){var o=ok(),l=[],v=0,i;o[n]=1;for(i=1;i<=ANZ;i++)if(o[i]){if(v&&i===v+1)l[l.length-1][1]=i;else l.push([i,i]);v=i}R.schreib('ok',l.map(function(p){return p[0]===p[1]?p[0]:p.join('-')}).join(','))}
function anzahl(){return Object.keys(ok()).length}
/* Abschnitte: die Stufen 1 bis 300 hängen zusammen, jede Reise steht für sich und ist sofort offen */
function von(n){return n<=KERN?1:KERN+1+Math.floor((n-KERN-1)/REISE)*REISE}
function bis(n){return n<=KERN?KERN:von(n)+REISE-1}
function naechst(nach){
  var o=ok(),i,m=nach||+R.lies('letzt',0)||1;if(!(m>=1&&m<=ANZ))m=1;
  if(nach)for(i=nach+1;i<=bis(m);i++)if(!o[i]&&frei(i,o))return i;
  for(i=von(m);i<=bis(m);i++)if(!o[i])return i;
  for(i=1;i<=ANZ;i++)if(!o[i])return i;
  return(nach||0)%ANZ+1;
}
/* bis zu drei ungelöste darf man je Abschnitt überspringen */
function frei(n,o){var k=0,i;for(i=von(n);i<n;i++)if(!o[i]&&++k>3)return false;return true}
function band(n){return n<=KERN?Math.floor((n-1)/60):5+Math.floor((n-KERN-1)/REISE)}
function rand(k){return k<5?[k*60+1,k*60+60]:[KERN+1+(k-5)*REISE,KERN+(k-4)*REISE]}
/* so schwer wie Level ... : eine Reise geht von mittel bis Meister */
R.schwer=function(n){return n<=KERN?n:90+Math.floor((n-KERN-1)%REISE*2.12)};
function stark(n){return Math.floor((R.schwer(n)-1)/60)}
R.band=band;
/* Daten: Zeile 1 bis 300 sind die Level, dann 100 Tagesrätsel, dann die Level ab 301 */
R.zeile=function(l,n){if(n)return l[n<=KERN?n-1:n-1+TAGE];var t=R.nummer();return l[KERN+((t%TAGE)+TAGE)%TAGE]};

var I={z:'<path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 010 11H9"/>',n:'<path d="M19 12a7 7 0 11-2.200-5.100M19 4v4h-4"/>',t:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0012 3Z"/>'};
R.level=function(o){
  O=o;
  R.los({id:o.id,name:o.name,satz:o.satz,uhr:false,tagStufe:'tag',
    get stufen(){var n=naechst(),k=anzahl();return[['l','Level '+n,k>=ANZ?'Alle geschafft!':BAND[band(n)]+(o.groesse?', '+o.groesse(n):'')]]},
    titel:function(){return S&&S.n?'Level '+S.n:''},bestText:function(){return''},
    neu:function(q){var n=q.tag?0:wunsch||naechst();wunsch=0;if(n)R.schreib('letzt',n);var z=q.tag?q.z:R.saat(o.id+n),p=o.neu(n,z);return{n:n,p:p,st:o.start(p),h:[],z:0,t:0}},
    extra:function(){var k=anzahl();return'<button class="rlalle" data-x="level"><span><b>Alle Level</b><small>'+k+' von '+ANZ+' geschafft</small></span><i><u style="width:'+(k/ANZ*100).toFixed(1)+'%"></u></i></button>'},
    extraTipp:function(){setTimeout(wahlblatt,60)},bau:bau,mass:o.mass});
};
function bau(s,a){
  S=s;A=a;G.busy=false;R.feld.innerHTML='';
  var k=(O.ohneZurueck?[]:[['z','Zurück',I.z]]).concat(O.ohneVorn?[]:[['n','Von vorn',I.n]],O.knoepfe||[],O.tipp?[['t','Tipp',I.t]]:[]);
  R.leiste.innerHTML='<div class="rpult"></div><div class="kn">'+k.map(function(x){return'<button data-k="'+x[0]+'"><svg viewBox="0 0 24 24">'+x[2]+'</svg>'+x[1]+'</button>'}).join('')+'</div>';
  G.pult=R.leiste.querySelector('.rpult');
  R.leiste.querySelector('.kn').onclick=function(e){var b=e.target.closest('button');if(!b||!G.darf())return;b=b.dataset.k;
    if(b==='z')G.zurueck();else if(b==='n'){if(S.h.length){S.h=[];S.z=0;S.st=O.start(S.p);if(O.neustart)O.neustart();male();G.sicher()}}else if(b==='t'){S.t++;O.tipp(S.p,S.st)}else if(O.knopf)O.knopf(b)};
  O.bau(S.p,S.st);male();
}
function male(){O.male(S.st,S.p);knoepfe()}
G.male=male;
function knoepfe(){
  R.info(O.info?O.info(S.st,S.p,S):[['Züge',S.z]]);
  ['z','n'].forEach(function(k){var b=R.leiste.querySelector('.kn [data-k='+k+']');if(b)b.disabled=!S.h.length});
  (O.knoepfe||[]).forEach(function(x){if(x[3])R.leiste.querySelector('.kn [data-k='+x[0]+']').classList.toggle('an',!!x[3]())});
}
G.knoepfe=knoepfe;
G.darf=function(){return!!(S&&A&&!A.vor&&!A.fertig&&!G.busy)};
G.zurueck=function(){var h=S.h.pop();if(h===undefined)return;S.st=JSON.parse(h);S.z=Math.max(0,S.z-1);if(O.rueck)O.rueck();male();G.sicher()};
Object.defineProperty(G,'st',{get:function(){return S.st}});Object.defineProperty(G,'p',{get:function(){return S.p}});Object.defineProperty(G,'n',{get:function(){return S.n}});Object.defineProperty(G,'S',{get:function(){return S}});
G.merk=function(){S.h.push(JSON.stringify(S.st));if(S.h.length>200)S.h.shift();S.z++};
/* ein Zug: alten Stand merken, ändern, zeichnen, auf Sieg prüfen. gleich = gehört noch zum letzten Zug (Ziehen mit dem Finger) */
G.zug=function(f,gleich){if(!gleich)G.merk();f(S.st);G.nach()};
G.nach=function(){male();G.sicher();if(O.fertig(S.p,S.st))sieg()};
var sT=0;G.sicher=function(){clearTimeout(sT);sT=setTimeout(R.sichern,250)};
function sieg(){
  if(A.fertig)return;var n=S.n,neu=n&&!ok()[n];if(n)okMerk(n);R.jubel();if(O.jubel)O.jubel();
  var w=naechst(n),k=anzahl();
  R.ende({sieg:true,titel:n?'Level '+n+' geschafft!':'Tagesrätsel geschafft!',text:n?(k>=ANZ?'Du hast alle '+ANZ+' Level gelöst. Respekt!':n<KERN&&n%60===0?'Ab jetzt wird es ernst: '+BAND[band(n+1)]+'.':n>=KERN&&n===bis(n)?(n===KERN?'Die Stufen liegen hinter dir. Jetzt geht es auf Reisen.':BAND[band(n)]+' liegt hinter dir.'):k+' von '+ANZ+' geschafft'):'Morgen wartet das nächste.',
    werte:(O.werte?O.werte(S.st,S.p,S):[['Züge',S.z]]).concat(S.t?[['Tipps',S.t]]:[]),punkte:n?neu?50+stark(n)*15:15:110,warte:O.warte||1000,weiter:['Weiter mit Level '+w,function(){wunsch=w;R.neu('l')}]});
}
G.sieg=sieg;
/* verloren: gleiches Level nochmal */
G.aus=function(titel,text){var n=S.n,t=!n;R.ende({sieg:false,titel:titel,text:text,weiter:[t?'Level '+naechst()+' spielen':'Nochmal versuchen',function(){wunsch=n;R.neu('l')}]})};
G.nochmal=function(){wunsch=S.n;R.neu('l')};
/* ---------- Levelwahl ---------- */
function wahlblatt(){
  if(document.querySelector('#rblatt:not(.geht)'))return;
  var o=ok(),n=naechst(),b=document.createElement('div'),w=band(S&&S.n&&!A.vor?S.n:n);b.id='rblatt';
  function zahlen(){var h='',q=rand(w),i;for(i=q[0];i<=q[1];i++){var f=o[i]||frei(i,o);h+='<button data-l="'+i+'" class="'+(o[i]?'ok':'')+(i===n?' jetzt':'')+'"'+(f?'':' disabled')+' aria-label="Level '+i+(o[i]?', geschafft':f?'':', noch zu')+'">'+i+'</button>'}return h}
  function zahl(k){var s=0,q=rand(k),i;for(i=q[0];i<=q[1];i++)if(o[i])s++;return s}
  function knopf(k){var q=rand(k),v=zahl(k),g=q[1]-q[0]+1;return'<button data-b="'+k+'" aria-label="'+BAND[k]+', '+v+' von '+g+' geschafft"><b>'+(k<5?BAND[k]:k-4)+'</b><small>'+(k<5?v+'/'+g:v)+'</small></button>'}
  b.innerHTML='<div class="rbl rwahl" role="dialog" aria-label="Level wählen"><h2>Level wählen</h2><p>Hängst du fest, darfst du bis zu drei Level überspringen.</p><div class="rbd">'+[0,1,2,3,4].map(knopf).join('')+'</div><div class="rrs"><b>Reisen</b><small>je 100 Level, alle sofort offen</small></div><div class="rbd rbr">'+[5,6,7,8,9,10,11].map(knopf).join('')+'</div><div class="rgi"></div></div>';
  function zeig(){b.querySelector('.rgi').innerHTML=zahlen();b.querySelectorAll('.rbd button').forEach(function(k){k.classList.toggle('an',+k.dataset.b===w)})}
  zeig();document.body.appendChild(b);function zu(){if(window.Weich)Weich.weg(b);else b.remove()}
  function raus(){zu();if(document.querySelector('#app.vorab'))setTimeout(function(){R.blatt(false)},320)}
  b.onclick=function(e){if(e.target===b){raus();return}var k=e.target.closest('button');if(!k)return;if(k.dataset.b){w=+k.dataset.b;zeig();if(window.Weich)Weich.blende(b.querySelector('.rgi'),{y:8});return}if(k.dataset.l){wunsch=+k.dataset.l;zu();R.neu('l')}};
  var j=b.querySelector('.jetzt'),l=b.firstChild;if(j){var d=j.getBoundingClientRect().bottom-l.getBoundingClientRect().bottom;if(d>-20)l.scrollTop+=d+90}
  if(window.Weich)Weich.auf(b,'blatt',{zu:raus});
}
/* ---------- Zeichnen ---------- */
/* Fläche w x h. g = größte Breite einer Einheit in Pixeln */
G.svg=function(w,h,g){
  var d=document.createElement('div');d.className='rsvg';
  d.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" style="max-width:'+w*(g||1.6)+'px;max-height:'+h*(g||1.6)+'px"><defs><linearGradient id="gHolz" x2="0" y2="1"><stop stop-color="#a87242"/><stop offset=".5" stop-color="#8a5a33"/><stop offset="1" stop-color="#6b4122"/></linearGradient><linearGradient id="gPapier" x2="0" y2="1"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#f1e4c8"/></linearGradient><linearGradient id="gGlanz" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="gKugel" cx=".35" cy=".28" r=".8"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs><g class="fest"></g><g class="bew"></g></svg>';
  R.feld.appendChild(d);var s=G.s=d.firstChild;G.fest=s.querySelector('.fest');G.bew=s.querySelector('.bew');G.w=w;G.h=h;return s;
};
/* Holzrahmen mit Fläche darin, wie bei Sudoku und Minenfeld */
G.rahmen=function(x,y,w,h,f,r){r=r===undefined?5:r;return'<rect x="'+(x-r-1)+'" y="'+(y-r+4)+'" width="'+(w+2*r+2)+'" height="'+(h+2*r)+'" rx="'+(r+3)+'" fill="#0005"/><rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+(w+2*r)+'" height="'+(h+2*r)+'" rx="'+(r+2)+'" fill="url(#gHolz)"/><rect x="'+(x-r+.6)+'" y="'+(y-r+.6)+'" width="'+(w+2*r-1.2)+'" height="'+(h+2*r-1.2)+'" rx="'+(r+1.5)+'" fill="none" stroke="#ffffff38" stroke-width="1.100"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+(f||'url(#gPapier)')+'"/>'};
G.el=function(h,wo){var t=document.createElementNS('http://www.w3.org/2000/svg','g');t.innerHTML=h;(wo||G.bew).appendChild(t);return t};
G.pos=function(e){var m=G.s.getScreenCTM().inverse();return[e.clientX*m.a+m.e,e.clientY*m.d+m.f]};
/* Finger auf dem Feld: runter(x,y) gibt false zurück, wenn nichts zu greifen ist */
G.finger=function(o){
  var s=G.s,f=null;
  s.addEventListener('pointerdown',function(e){if(e.button||f||!G.darf())return;var p=G.pos(e);if(o.runter&&o.runter(p[0],p[1])===false)return;f={id:e.pointerId,x:e.clientX,y:e.clientY,weg:false};try{s.setPointerCapture(e.pointerId)}catch(x){}
    if(o.lang)f.t=setTimeout(function(){if(f&&!f.weg&&G.darf()){f.lang=true;R.brumm(15);o.lang(p[0],p[1])}},380)});
  s.addEventListener('pointermove',function(e){if(!f||e.pointerId!==f.id)return;if(Math.abs(e.clientX-f.x)+Math.abs(e.clientY-f.y)>9){f.weg=true;clearTimeout(f.t)}if(!o.zieh||f.lang||!G.darf())return;var l=e.getCoalescedEvents&&e.getCoalescedEvents()||[];if(!l.length)l=[e];l.forEach(function(c){if(!f||!G.darf())return;var p=G.pos(c);o.zieh(p[0],p[1],f.weg)})});
  function hoch(e){if(!f||e.pointerId!==f.id)return;var q=f;f=null;clearTimeout(q.t);if(q.lang)return;var p=G.pos(e);if(o.hoch)o.hoch(p[0],p[1],!q.weg&&e.type==='pointerup')}
  s.addEventListener('pointerup',hoch);s.addEventListener('pointercancel',hoch);
};
/* Wischen in vier Richtungen auf dem ganzen Feld, wer weiterzieht geht weiter. tipp(x,y) bei kurzem Antippen. Auch Pfeiltasten */
var taste=null;
G.wisch=function(fn,tipp,weite){
  var f=null,el=R.feld,W=weite||26;
  el.onpointerdown=function(e){if(!e.button&&!f)f={id:e.pointerId,x:e.clientX,y:e.clientY,n:0}};
  el.onpointermove=function(e){if(!f||e.pointerId!==f.id)return;var dx=e.clientX-f.x,dy=e.clientY-f.y,w=f.n?W*1.25:W*.8;if(Math.max(Math.abs(dx),Math.abs(dy))<w)return;if(f.n&&weite===undefined)return;f.n++;f.x=e.clientX;f.y=e.clientY;if(G.darf()){if(Math.abs(dx)>Math.abs(dy))fn(dx>0?1:-1,0);else fn(0,dy>0?1:-1)}};
  el.onpointerup=function(e){if(!f||e.pointerId!==f.id)return;var q=f;f=null;if(!q.n&&tipp&&G.darf()){var p=G.pos(e);tipp(p[0],p[1])}};el.onpointercancel=function(){f=null};
  if(taste)removeEventListener('keydown',taste);
  taste=function(e){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!G.darf()||document.getElementById('rblatt')||document.getElementById('lernen'))return;e.preventDefault();fn(d[0],d[1])};addEventListener('keydown',taste);
};
/* Zahlenknöpfe unten */
G.zahlen=function(l,fn,cls){G.pult.innerHTML='<div class="rzahl '+(cls||'')+'">'+l.map(function(x){return'<button data-v="'+(x.v===undefined?x:x.v)+'">'+(x.h||x)+'</button>'}).join('')+'</div>';G.pult.firstChild.onclick=function(e){var b=e.target.closest('button');if(b&&G.darf())fn(b.dataset.v)}};
G.tx=function(x,y,t,g,f,a){return'<text x="'+x+'" y="'+y+'" font-size="'+g+'" fill="'+(f||'#2a1a10')+'" text-anchor="middle" dominant-baseline="central" font-weight="750" '+(a||'')+'>'+t+'</text>'};
/* Farben, gut zu unterscheiden */
R.FARBEN=['#e0303f','#2f7be0','#f5bd1f','#27a457','#8f45d6','#f07a22','#16a6a8','#ec5aa5','#8a5a35','#7f8aa3','#9ccc2e','#24398f'];
R.ZART=['#f2a9a4','#a9c9f2','#f6dd8c','#a8d8ae','#d0b6ee','#f7c198','#9fdcd8','#f5b9d5','#d2b594','#c6ccd8','#d3e699','#9fa9de'];
document.head.insertAdjacentHTML('beforeend','<style>'+
'.rsvg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}.rsvg svg{width:100%;height:100%;touch-action:none;overflow:visible;font-family:-apple-system,system-ui,sans-serif;-webkit-user-select:none;user-select:none}.rsvg text{pointer-events:none}'+
'.rt .kn button{transition:opacity .3s,background-color .25s,scale .5s var(--feder)}.rt .kn button:disabled{opacity:.38}.rpult:not(:empty){margin-bottom:8px}'+
'.rzahl{display:flex;gap:6px;justify-content:center}.rzahl button{flex:1;max-width:74px;height:54px;padding:0;border-radius:13px;background:linear-gradient(#fffdf6,#efe2c6);color:#22304f;font-size:27px;font-weight:750;box-shadow:0 3px 0 #b9a27c,0 7px 14px #0005}.rzahl button.an{background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00)}.rzahl button.leer{opacity:.35}'+
'.rbl .rlalle{display:flex;flex-direction:column;gap:9px;text-align:left;padding:13px 16px}.rlalle span{display:flex;justify-content:space-between;align-items:baseline}.rlalle small{font-size:12.5px;opacity:.75;font-weight:600}.rlalle i{display:block;height:6px;border-radius:9px;background:#ffffff1f;overflow:hidden}.rlalle u{display:block;height:100%;border-radius:9px;background:var(--akzent,#f3c545)}'+
'.rwahl p{margin-bottom:12px}.rbd{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:10px}.rbd button{margin:0;padding:9px 0;border-radius:12px}.rbd b{display:block;font-size:min(13.5px,3.5vw);letter-spacing:-.02em}.rbd small{display:block;font-size:11px;opacity:.65;font-weight:600;margin-top:1px}.rbd .an{background:var(--akzent,#f3c545);color:var(--akzent-text,#2a1a00)}.rbr{grid-template-columns:repeat(7,1fr)}.rbr button{padding:6px 0}.rbr b{font-size:16px}.rrs{display:flex;align-items:baseline;gap:8px;margin:0 2px 6px;text-align:left}.rrs b{font-size:14px}.rrs small{font-size:12px;opacity:.6}'+
'.rgi{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.rgi button{margin:0;padding:0;height:42px;border-radius:12px;font-size:16px;font-variant-numeric:tabular-nums}.rgi button:disabled{opacity:.28}.rgi .ok{background:linear-gradient(#37b072,#23804f)}.rgi button[data-l="1000"]{font-size:14px}.rgi .jetzt{box-shadow:inset 0 0 0 2.5px var(--akzent,#f3c545)}'+
'.wackel{animation:wackel .32s}@keyframes wackel{25%{transform:translateX(-4px)}60%{transform:translateX(4px)}}'+
'</style>');
})();
