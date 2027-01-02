/* Blockpuzzle: drei Teile ins Feld legen, volle Reihen und Spalten verschwinden. Reine Logik zuerst, die läuft auch in Node */
var Block=(function(){
/* Formen als Zeilen, Zahl davor = wie oft sie kommen */
var ROH=[[2,'1'],[4,'11'],[4,'1/1'],[5,'111'],[5,'1/1/1'],[4,'1111'],[4,'1/1/1/1'],[2,'11111'],[2,'1/1/1/1/1'],[6,'11/11'],[3,'111/111'],[3,'11/11/11'],[3,'111/111/111'],
 [3,'10/11'],[3,'01/11'],[3,'11/10'],[3,'11/01'],[3,'100/100/111'],[3,'001/001/111'],[3,'111/100/100'],[3,'111/001/001'],[3,'100/111'],[3,'001/111'],[3,'111/100'],[3,'111/001'],[3,'10/10/11'],[3,'01/01/11'],[3,'11/10/10'],[3,'11/01/01'],
 [3,'010/111'],[3,'111/010'],[3,'10/11/10'],[3,'01/11/01'],[2,'110/011'],[2,'011/110'],[2,'10/11/01'],[2,'01/11/10'],[1,'10/01'],[1,'01/10']];
var FORM=ROH.map(function(r){var z=r[1].split('/'),c=[];z.forEach(function(t,y){t.split('').forEach(function(k,x){if(k==='1')c.push([x,y])})});return{c:c,b:z[0].length,h:z.length,w:r[0]}});
var SUMME=FORM.reduce(function(a,f){return a+f.w},0);
function passt(b,n,f,x,y){f=FORM[f];if(x<0||y<0||x+f.b>n||y+f.h>n)return false;return f.c.every(function(c){return!b[(y+c[1])*n+x+c[0]]})}
function irgendwo(b,n,f){for(var y=0;y<=n-FORM[f].h;y++)for(var x=0;x<=n-FORM[f].b;x++)if(passt(b,n,f,x,y))return[x,y];return null}
/* legt ein Teil: neues Feld, volle Reihen r und Spalten s */
function lege(b,n,f,x,y,farbe){
  b=b.slice();FORM[f].c.forEach(function(c){b[(y+c[1])*n+x+c[0]]=farbe});
  var r=[],s=[],i,j,v;for(i=0;i<n;i++){for(v=true,j=0;j<n;j++)if(!b[i*n+j])v=false;if(v)r.push(i);for(v=true,j=0;j<n;j++)if(!b[j*n+i])v=false;if(v)s.push(i)}
  var weg=[];r.forEach(function(i){for(j=0;j<n;j++)weg.push(i*n+j)});s.forEach(function(i){for(j=0;j<n;j++)if(weg.indexOf(j*n+i)<0)weg.push(j*n+i)});
  var voll=b.slice();weg.forEach(function(i){b[i]=0});return{b:b,voll:voll,r:r,s:s,weg:weg};
}
/* gehen alle drei in irgendeiner Reihenfolge? Erst die Plätze, die etwas räumen, dann ein paar andere */
function gehtAuf(b,n,l,budget){
  budget=budget||{n:220};if(!l.length)return true;
  for(var k=0;k<l.length;k++){if(l.indexOf(l[k])<k)continue;var rest=l.slice();rest.splice(k,1);var z=[];
    for(var y=0;y<=n-FORM[l[k]].h;y++)for(var x=0;x<=n-FORM[l[k]].b;x++)if(passt(b,n,l[k],x,y)){if(!rest.length)return true;var e=lege(b,n,l[k],x,y,1);z.push([e.weg.length,e.b])}
    z.sort(function(p,q){return q[0]-p[0]});for(var i=0;i<z.length&&i<8;i++){if(--budget.n<0)return false;if(gehtAuf(z[i][1],n,rest,budget))return true}}
  return false;
}
function ziehe(z){var w=z()*SUMME;for(var i=0;i<FORM.length;i++){w-=FORM[i].w;if(w<0)return i}return 0}
/* drei neue Teile. b = Feld: dann so, dass sie nacheinander hineinpassen (fair), sonst frei aus dem Zufall */
function drei(z,b,n){
  for(var v=0;v<40;v++){var l=[ziehe(z),ziehe(z),ziehe(z)];if(FORM[l[0]].c.length+FORM[l[1]].c.length+FORM[l[2]].c.length<7)continue;if(!b||gehtAuf(b,n,l))return l}
  /* fast voll: die kleinsten, die noch passen */
  var k=FORM.map(function(f,i){return i}).filter(function(i){return irgendwo(b,n,i)}).sort(function(p,q){return FORM[p].c.length-FORM[q].c.length});return k.length?[k[0],k[Math.min(1,k.length-1)],k[Math.min(2,k.length-1)]]:[0,1,2];
}
/* Punkte: je Kästchen 1, je Linie 10 und mit jeder Linie im selben Zug und jeder Serie mehr */
function punkte(f,linien,serie){return FORM[f].c.length+(linien?10*linien*linien+10*linien*Math.max(0,serie-1):0)}
return{FORM:FORM,passt:passt,irgendwo:irgendwo,lege:lege,drei:drei,gehtAuf:gehtAuf,punkte:punkte};
})();
if(typeof module!=='undefined')module.exports=Block;else(function(){
var R=Raetsel,S,A,N,brett,zellen=[],griff=null,ZIEL=1000;
/* hell, mitte, dunkel, Kante */
var F=[null,['#ff8a94','#ee3b4f','#a3142a'],['#ffc078','#f5821f','#a94d04'],['#ffe98a','#f5c11c','#a97a02'],['#8ff0a8','#2fb765','#0f6e38'],['#8be8f5','#1fa9c9','#076379'],['#8fb8ff','#2f6fe6','#123f9c'],['#d3a8ff','#8f4ae0','#521a9e']];
document.head.insertAdjacentHTML('beforeend','<style>'+
'.bbrett{--n:8;position:relative;width:min(100%,calc(100dvh - 330px),520px);aspect-ratio:1;border-radius:16px;padding:8px;background:linear-gradient(#0e1a3c,#0a1230);box-shadow:0 18px 40px #0008,0 0 0 3px #4a6ab8,0 0 0 4px #ffffff30,inset 0 4px 14px #000a;touch-action:none}'+
'.bbrett>div{position:relative;width:100%;height:100%;display:grid;grid-template:repeat(var(--n),1fr)/repeat(var(--n),1fr);gap:2px}'+
'.bbrett i,.bteil i{display:block;border-radius:15%;position:relative}.bbrett i{background:#1a2a58;box-shadow:inset 0 1px 3px #0009}'+
/* Stein mit vier Fasen: oben hell, unten dunkel, in der Mitte glatt */
'.bst{background:linear-gradient(var(--a),var(--a)) 0 0/0 0,conic-gradient(from 45deg,var(--m2) 90deg,var(--c) 0 180deg,var(--m) 0 270deg,var(--a) 0)!important;box-shadow:0 1px 2px #0007!important}.bst::after{content:"";position:absolute;inset:17%;border-radius:9%;background:linear-gradient(150deg,var(--h),var(--b) 70%)}'+
'.bbrett i.geist{background:var(--b)!important;opacity:.45;box-shadow:none}.bbrett i.lichte::before{content:"";position:absolute;inset:0;border-radius:15%;background:#fff;opacity:.5;z-index:1;animation:blicht .5s infinite alternate}@keyframes blicht{to{opacity:.16}}'+
'.bbrett i.grau{filter:grayscale(1) brightness(.62);transition:filter .2s}'+
'.bbank{display:grid;grid-template-columns:repeat(3,1fr);height:min(124px,18dvh);gap:8px;touch-action:none}.bplatz{display:grid;place-items:center;border-radius:18px;background:#0000004d;box-shadow:inset 0 1px #ffffff1c;touch-action:none}.bplatz.zu .bteil{opacity:.34;filter:saturate(.4)}'+
'.bteil{display:grid;gap:2px;--k:calc(min(124px,18dvh)/5.5);grid-auto-rows:var(--k);grid-auto-columns:var(--k);pointer-events:none}.bteil.flug{position:fixed;left:0;top:0;z-index:30;filter:drop-shadow(0 12px 10px #0008);will-change:transform}'+
'.bbrett>.bwort{width:auto;height:auto;display:block;position:absolute;left:50%;top:42%;z-index:6;translate:-50% -50%;text-align:center;font-weight:900;font-size:min(11vw,46px);letter-spacing:-.03em;white-space:nowrap;color:#fff;text-shadow:0 3px 0 #0006,0 0 26px var(--gl,#ffd766);pointer-events:none}.bbrett .bwort small{display:block;font-size:.5em;letter-spacing:0;color:var(--akzent,#f3c545)}'+
'.bfunk{position:absolute;z-index:5;width:16%;height:16%;border-radius:3px;pointer-events:none}'+
'.bziel{height:8px;border-radius:9px;background:#0006;overflow:hidden;margin:0 4px 10px}.bziel u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--akzent-b,#e5b02a),var(--akzent-a,#ffdc74));transform-origin:left;transition:transform .5s var(--feder)}'+
'@media(orientation:landscape) and (max-height:519px){#app.rt-block:not(.vorab){display:grid;max-width:820px;grid-template:"top top" 42px "feld info" 40px "feld leiste" minmax(0,1fr)/minmax(0,1fr) minmax(250px,46%);column-gap:16px}.rt-block .top{grid-area:top}.rt-block:not(.vorab) .rfeld{grid-area:feld;height:100%}.rt-block .rinfo{grid-area:info}.rt-block .rleiste{grid-area:leiste;align-self:center}.rt-block .bbrett{width:min(100%,calc(100dvh - 76px))}.rt-block .bbank{height:140px}.rt-block .bteil{--k:20px}}'+
'</style>');
R.los({id:'block',name:'Blockpuzzle',satz:'Leg die Teile so, dass volle Reihen und Spalten verschwinden.',uhr:false,
  stufen:[['8','8 × 8','das Original'],['10','10 × 10','mehr Platz'],['7','7 × 7','ganz eng']],tagStufe:'8',
  bestText:function(b){return'Rekord '+b.toLocaleString('de-DE')},
  neu:function(o){abschluss();var n=+o.stufe||8,b=new Array(n*n).fill(0),s={n:n,b:b,p:0,k:0,nr:0,l:0,mk:0,saat:o.tag?'block'+R.tag():''};teile(s);return s},bau:bau});
/* die nächsten drei. Im Tagesrätsel hängen sie nur vom Datum ab, damit alle dieselben bekommen */
function teile(s){s.nr++;var z=s.saat?R.saat(s.saat+'-'+s.nr):Math.random;var l=Block.drei(z,s.saat?null:s.b,s.n);s.t=l.map(function(f){return[f,1+Math.floor(z()*7)]})}
function farben(e,f){var c=F[f];e.style.setProperty('--h',c[0]);e.style.setProperty('--b',c[1]);e.style.setProperty('--c',c[2]);e.style.setProperty('--a',misch(c[0],.35,255));e.style.setProperty('--m',c[1]);e.style.setProperty('--m2',misch(c[1],.22,0))}
function misch(h,a,z){return'#'+[1,3,5].map(function(i){var v=parseInt(h.substr(i,2),16);return('0'+Math.round(v+(z-v)*a).toString(16)).slice(-2)}).join('')}
function bau(s,a){
  S=s;A=R.A;a=A;N=S.n;if(griff)griff.b.remove();griff=null;brett=document.createElement('div');brett.className='bbrett';brett.style.setProperty('--n',N);
  brett.innerHTML='<div>'+new Array(N*N+1).join('<i></i>')+'</div>';zellen=[].slice.call(brett.querySelectorAll('i'));R.feld.innerHTML='';R.feld.appendChild(brett);
  R.leiste.innerHTML=(a.tag?'<div class="bziel"><u></u></div>':'')+'<div class="bbank"><div class="bplatz"></div><div class="bplatz"></div><div class="bplatz"></div></div>';
  R.leiste.querySelectorAll('.bplatz').forEach(function(p,i){p.addEventListener('pointerdown',function(e){nimm(e,i,p)})});
  if(a.vor){/* hinter dem Startblatt liegt schon etwas */var z=R.saat('bild'+N);for(var i=0;i<N*N;i++)if(Math.floor(i/N)>N/2-1&&z()<.62)S.b[i]=1+Math.floor(z()*7)}
  male();bank(true);if(!a.vor)schluss();
}
function male(){S.b.forEach(function(f,i){var e=zellen[i];e.className=f?'bst':'';if(f)farben(e,f)});info()}
function info(){
  var tag=A.tag;R.info([['Punkte',S.p.toLocaleString('de-DE')],tag?['Ziel',ZIEL.toLocaleString('de-DE')]:['Rekord',Math.max(S.p,A.vor?0:R.lies('best_'+A.stufe,0)).toLocaleString('de-DE')]]);
  var u=R.leiste.querySelector('.bziel u');if(u)u.style.transform='scaleX('+Math.min(1,S.p/ZIEL)+')';
}
function teilBild(t,g){var f=Block.FORM[t[0]],d=document.createElement('div');d.className='bteil';if(g)d.style.setProperty('--k',g+'px');f.c.forEach(function(c){var i=document.createElement('i');i.className='bst';farben(i,t[1]);i.style.gridArea=(c[1]+1)+'/'+(c[0]+1);d.appendChild(i)});return d}
function bank(neu){
  R.leiste.querySelectorAll('.bplatz').forEach(function(p,i){var t=S.t[i];if(neu||!t)p.innerHTML='';if(!t)return;if(neu){var b=teilBild(t);p.appendChild(b);if(neu!==true)R.bewege(b,[{transform:'translateY(30px) scale(.4)',opacity:0},{transform:'none',opacity:1}],360,{delay:i*70,fill:'backwards'})}p.classList.toggle('zu',!Block.irgendwo(S.b,N,t[0]))});
}
/* ---------- Ziehen ---------- */
function nimm(e,i,p){
  if(griff||e.button||!S.t[i]||A.fertig||A.vor||S.aus)return;e.preventDefault();
  var r=zellen[0].getBoundingClientRect(),g=r.width,f=Block.FORM[S.t[i][0]],b=teilBild(S.t[i],g),klein=p.firstChild;b.classList.add('flug');document.body.appendChild(b);klein.style.visibility='hidden';
  griff={id:e.pointerId,i:i,b:b,g:g,f:f,klein:klein,hoch:e.pointerType==='mouse'?0:g*1.300+22,x0:e.clientX,y0:e.clientY,z:null,da:0,l:[]};
  try{p.setPointerCapture(e.pointerId)}catch(x){}Ton.spiel('tick');lauf(e);
  if(!R.RM)b.animate([{scale:.55},{scale:1}],{duration:130,easing:'ease-out'});
}
function lauf(e){
  var q=griff,w=q.g+2,bb=q.f.b*w-2,hh=q.f.h*w-2;
  /* das Teil schwebt über dem Finger und läuft etwas voraus, damit man mit dem Daumen überall hinkommt */
  var dx=(e.clientX-q.x0)*.18,dy=(e.clientY-q.y0)*.22,x=e.clientX-bb/2+dx,y=e.clientY-hh-q.hoch+Math.min(0,dy);
  if(e.pointerType==='mouse'){x=e.clientX-bb/2;y=e.clientY-hh/2}
  q.x=x;q.y=y;q.l.push([e.timeStamp,x,y]);if(q.l.length>12)q.l.shift();q.b.style.transform='translate('+x+'px,'+y+'px)';
  var r=zellen[0].getBoundingClientRect(),cx=(x-r.left)/w,cy=(y-r.top)/w,best=null,nah=.95;
  /* der nächste freie Platz in der Umgebung zählt, genau zielen muss keiner */
  for(var j=Math.floor(cy);j<=Math.floor(cy)+1;j++)for(var i=Math.floor(cx);i<=Math.floor(cx)+1;i++){var d=Math.hypot(i-cx,j-cy);if(d<nah&&Block.passt(S.b,N,S.t[q.i][0],i,j)){nah=d;best=[i,j]}}
  var k=best?best.join():'';if(k===q.da)return;q.da=k;q.z=best;geist();
}
function geist(){
  zellen.forEach(function(e,i){if(!S.b[i]){e.className='';e.style.removeProperty('--b')}else e.classList.remove('lichte')});
  if(!griff||!griff.z)return;var t=S.t[griff.i],e=Block.lege(S.b,N,t[0],griff.z[0],griff.z[1],t[1]);
  griff.f.c.forEach(function(c){var z=zellen[(griff.z[1]+c[1])*N+griff.z[0]+c[0]];z.className='geist';farben(z,t[1])});
  e.weg.forEach(function(i){zellen[i].classList.add('lichte')});if(e.weg.length)R.brumm(6);
}
window.addEventListener('pointermove',function(e){if(griff&&e.pointerId===griff.id)lauf(e)},{passive:true});
function los(e){
  if(!griff||e.pointerId!==griff.id)return;var q=griff;if(e.type==='pointerup')lauf(e);griff=null;zellen.forEach(function(z,i){z.classList.remove('lichte');if(!S.b[i])z.className=''});
  if(e.type!=='pointerup'||!q.z){var r=q.klein.getBoundingClientRect(),k=r.width/q.b.offsetWidth;q.b.style.transformOrigin='0 0';q.b.style.transform='translate('+r.left+'px,'+r.top+'px) scale('+k+')';Weich.werfe(q.b,[q.x,q.y],Weich.tempo(q.l,e.timeStamp),{z:[r.left,r.top],r:.3,bild:function(x,y,t){return 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) scale('+(k+(1-k)*t).toFixed(4)+')'},fertig:function(){q.b.remove();q.klein.style.visibility=''}});return}
  q.b.remove();setze(q.i,q.z[0],q.z[1]);
}
window.addEventListener('pointerup',los);window.addEventListener('pointercancel',los);
var WORTE=['','Gut!','Stark!','Super!','Wahnsinn!','Unglaublich!','Legendär!'];
function setze(i,x,y){
  var t=S.t[i],e=Block.lege(S.b,N,t[0],x,y,t[1]),l=e.r.length+e.s.length,vorher=S.b;S.k=l?S.k+1:0;S.mk=Math.max(S.mk,S.k);S.l+=l;var plus=Block.punkte(t[0],l,S.k);
  S.b=e.b;S.t[i]=null;S.p+=plus;var leer=l&&!S.b.some(Boolean);if(leer){S.p+=300;plus+=300}
  /* erst liegt das Teil, dann räumt es */
  e.voll.forEach(function(f,j){if(f&&!vorher[j]){zellen[j].className='bst';farben(zellen[j],f);R.bewege(zellen[j],[{transform:'scale(1.14)'},{transform:'none'}],180)}});
  if(l){raeume(e,x,y);Ton.spiel('ziel'+Math.min(9,S.k+l));if(l>1||S.k>2)Ton.spiel('stich',{nach:.08,laut:.6});R.brumm(l>1?[12,30,18]:14);wort(leer?'Alles leer!':WORTE[Math.min(6,l+Math.floor(S.k/3))],'+'+plus+(S.k>1?' · Serie '+S.k:''))}
  else Ton.spiel('plopp',{laut:.7});
  var alle=!S.t.some(Boolean);if(alle)teile(S);bank(alle?'neu':false);info();R.sichern();
  schluss();
}
/* Ist die Partie vorbei? Läuft nach jedem Teil und beim Laden, falls jemand genau im Schluss neu geladen hat */
function schluss(){
  if(A.fertig)return;
  if(A.tag&&S.p>=ZIEL){S.aus=true;R.jubel();gleich(600,function(){R.ende({sieg:true,titel:'Ziel erreicht!',text:'1.000 Punkte mit den Teilen von heute.',werte:werte(),punkte:160,warte:300})});return}
  if(!S.t.some(function(t){return t&&Block.irgendwo(S.b,N,t[0])}))aus();
}
/* wartet, solange ein Blatt offen ist, und gilt nur für dieselbe Partie */
function gleich(ms,f){var s=S;rest=f;setTimeout(function(){if(S!==s||A.fertig||rest!==f)return;if(document.getElementById('rblatt'))gleich(300,f);else{rest=null;f()}},ms)}
/* wer vor dem Ergebnis schon neu anfängt, bekommt die alte Partie trotzdem gewertet */
var rest=null;function abschluss(){var f=rest;rest=null;if(f&&A&&!A.vor&&!A.fertig)f()}
/* von der Stelle aus, an der das Teil liegt, platzen die Steine nach außen */
function raeume(e,x,y){
  e.weg.forEach(function(j){var z=zellen[j],d=(Math.abs(j%N-x)+Math.abs(Math.floor(j/N)-y))*22,f=F[e.voll[j]];if(S.b[j])return;
    if(R.RM){z.className='';return}
    z.animate([{transform:'none',filter:'brightness(1)'},{transform:'scale(1.12)',filter:'brightness(1.9)',offset:.35},{transform:'scale(0) rotate(40deg)',filter:'brightness(1.4)'}],{duration:300,delay:d,easing:'ease-in',fill:'backwards'}).onfinish=function(){if(!S.b[j]&&!z.classList.contains('geist'))z.className=''};
    for(var k=0;k<2;k++){var s=document.createElement('b'),w=Math.random()*6.283,r=40+Math.random()*60;s.className='bfunk';s.style.cssText='left:'+(j%N+.42)/N*100+'%;top:'+(Math.floor(j/N)+.42)/N*100+'%;width:'+100/N*.2+'%;height:'+100/N*.2+'%;background:'+f[k];brett.firstChild.appendChild(s);
      s.animate([{transform:'none',opacity:0},{opacity:1,offset:.15},{transform:'translate('+Math.cos(w)*r+'px,'+(Math.sin(w)*r+50)+'px) rotate(200deg) scale(.3)',opacity:0}],{duration:620,delay:d+110,easing:'cubic-bezier(.2,.7,.5,1)',fill:'backwards'}).onfinish=function(){this.remove()}.bind(s)}
  });
}
function wort(t,u){var w=document.createElement('div');w.className='bwort';w.innerHTML=t+'<small>'+u+'</small>';brett.querySelectorAll('.bwort').forEach(function(o){o.remove()});brett.appendChild(w);
  if(w.animate)w.animate(R.RM?[{opacity:1},{opacity:1,offset:.8},{opacity:0}]:[{transform:'scale(.3) rotate(-8deg)',opacity:0},{transform:'scale(1.1) rotate(-3deg)',opacity:1,offset:.18},{transform:'scale(1) rotate(-3deg)',opacity:1,offset:.7},{transform:'translateY(-40px) rotate(-3deg)',opacity:0}],{duration:1050,easing:'ease-out'}).onfinish=function(){w.remove()};else setTimeout(function(){w.remove()},900)}
function werte(){return[['Punkte',S.p.toLocaleString('de-DE')],['Linien',S.l],['Beste Serie',S.mk]]}
function aus(){
  S.aus=true;var alt=A.tag?0:R.lies('best_'+A.stufe,0),neu=!A.tag&&S.p>alt&&S.p>=100;R.sage('Kein Platz mehr');
  zellen.forEach(function(z,i){if(S.b[i])setTimeout(function(){z.classList.add('grau')},R.RM?0:(N-1-Math.floor(i/N))*70)});
  gleich(R.RM?500:N*70+500,function(){R.ende({sieg:neu,immer:true,wert:S.p,titel:neu?'Neuer Rekord!':'Kein Platz mehr',text:A.tag?'Dir fehlten noch '+(ZIEL-S.p).toLocaleString('de-DE')+' Punkte bis zum Ziel.':neu?'So weit warst du noch nie.':'Dein Rekord steht bei '+Math.max(alt,S.p).toLocaleString('de-DE')+'.',werte:werte(),punkte:Math.min(250,40+Math.round(S.p/20)),warte:200,weiter:A.tag?['Endlos spielen',function(){R.neu('8')}]:['Nochmal',function(){R.neu(A.stufe)}]})});
}
})();
