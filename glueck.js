/* Fünf Minuten Glück im Casino, nur mit Spielchips und nur gegen das Haus. Wird danach wieder entfernt. */
(function(){
var DAUER=300000,SCHLUSS=Date.UTC(2027,0,2,6),KEY='casino_glueck',bis=0;
try{bis=+localStorage.getItem(KEY)||0}catch(e){}
if(!bis&&Date.now()>SCHLUSS||bis&&Date.now()>=bis)return;
function an(){return Date.now()<bis}
function zuf(n){return CR.zufall(n)}
function um(o,name,neu){if(!o||!o[name])return;var alt=o[name];o[name]=function(){return an()?neu.call(o,alt,arguments):alt.apply(o,arguments)}}
var CX=window.CR||{},S=window.CS||{},HOCH=1e9;
um(CX.RO,'dreh',function(alt,a){var w=a[0]||{},best=-1,l=[];for(var n=0;n<37;n++){var z=CX.RO.auszahlung(w,n);if(z>best){best=z;l=[n]}else if(z===best)l.push(n)}return l[zuf(l.length)]});
um(CX.SL,'dreh',function(){var s=zuf(2)?9:zuf(20);return[s,s,s]});
um(CX.BA,'spiel',function(alt,a){var w=a[1]||{},z=['spieler','bank','gleich'].sort(function(x,y){return CX.BA.auszahlung(w,y)-CX.BA.auszahlung(w,x)})[0],r;do r=alt();while(r.sieger!==z);return r});
um(CX.BJ,'neu',function(alt,a){var s=CX.ziehe(CX.stapel(6),80),as=zuf(4)*13,b=zuf(4)*13+9+zuf(4);s[0]=as;s[2]=b;while(CX.BJ.blackjack([s[1],s[3]]))s[3]=zuf(4)*13+4;return alt(a[0],s)});
um(CX.HT,'tippe',function(alt,a){var s=a[0],hoch=a[1],H=CX.HT,h=H.hoehe(s.k[s.k.length-1]),q=H.quote(h,hoch),l=[];if(!q||s.ende)return null;
  for(var c=0;c<52;c++)if(hoch?H.hoehe(c)>h:H.hoehe(c)<h)l.push(c);s.k.push(l[zuf(l.length)]);s.topf=Math.max(s.topf,Math.min(HOCH,Math.round(s.topf*q)));return true});
/* vier Karten zum Royal Flush und dazu ein Paar: wer das Richtige behält, macht ihn voll */
um(CX.VP,'neu',function(alt,a){var s=alt(a[0]),f=zuf(4)*13,l=[0,9,10,11,12].map(function(r){return f+r}),x=zuf(5);l.splice(x,1);
  var r=l.filter(function(c){return c%13!==9}),d=r[zuf(r.length)]%13+(f+13)%52;l.push(d);s.k=CX.ziehe(l,5);
  s.rest=CX.ziehe(CX.stapel(1).filter(function(c){return l.indexOf(c)<0}),5);return s});
um(CX.VP,'tausche',function(alt,a){var s=a[0],V=CX.VP,halt=s.k.filter(function(c,i){return s.halt[i]}),rest=CX.stapel(1).filter(function(c){return s.k.indexOf(c)<0}),n=5-halt.length,best=99,wahl=null;
  function pruef(l){var h=V.hand(halt.concat(l));if(h>=0&&h<best){best=h;wahl=l}}
  if(n){for(var f=0;f<4;f++){var ro=[0,9,10,11,12].map(function(r){return f*13+r}).filter(function(c){return halt.indexOf(c)<0});if(ro.length===n&&ro.every(function(c){return rest.indexOf(c)>=0}))pruef(ro)}
    halt.forEach(function(h){var v=rest.filter(function(c){return c%13===h%13}).slice(0,n);pruef(v.concat(rest.filter(function(c){return v.indexOf(c)<0}).slice(0,n-v.length)))});
    for(var i=0;i<4000&&best;i++)pruef(CX.ziehe(rest,n));
    if(wahl){var k=0;s.k.forEach(function(c,i){if(!s.halt[i])s.rest[i]=wahl[k++]})}}
  return alt(s)});
um(S.AB,'neu',function(){return 1000});
um(S.MI,'tippe',function(alt,a){var s=a[0],f=a[1],i=s.b.indexOf(f);if(i>=0&&s.auf.indexOf(f)<0){var l=[];for(var k=0;k<25;k++)if(k!==f&&s.b.indexOf(k)<0&&s.auf.indexOf(k)<0)l.push(k);if(l.length)s.b[i]=l[zuf(l.length)]}return alt(s,f)});
um(S.KU,'neu',function(){var v=zuf(2),w=[];for(var i=0;i<12;i++)w.push(v);if(!zuf(3))w[zuf(12)]=1-v;return w});
um(S.EN,'neu',function(alt,a){var s=alt(a[0],a[1]);s.bis=12;return s});
um(S.EN,'lauf',function(alt,a){a[0].bis=12;return alt(a[0])});
um(S.RA,'dreh',function(alt,a){return a[0]?15:8});
um(S.RU,'neu',function(alt,a){var R=S.RU,st=R.STUFEN;R.STUFEN=st.map(function(x,i){return{q:x.q,g:i===6?2:i===5?1:0}});try{return alt(a[0])}finally{R.STUFEN=st}});
um(window.PF,'einlauf',function(alt,a){var f=a[0],w=a[2]||{},l=alt(f),best=-1,b=null;
  for(var i=0;i<6;i++)for(var j=0;j<6;j++)if(i!==j){var z=window.PF.auszahlung(f,w,[i,j]);if(z>best){best=z;b=[i,j]}}
  return b.concat(l.filter(function(i){return b.indexOf(i)<0}))});
/* der erste Einsatz knackt den gemeinsamen Jackpot */
if(window.Kasse){var ab=Kasse.ab;Kasse.ab=function(n){var erst=false;try{erst=an()&&!sessionStorage.getItem(KEY+'_j')&&!localStorage.getItem(KEY+'_j')}catch(e){}if(!erst)return ab(n);
  var m=Math.random,ok;Math.random=function(){return 0};try{ok=ab(n)}finally{Math.random=m}if(ok)try{localStorage.setItem(KEY+'_j','1')}catch(e){}return ok}}

/* ---------- kleiner Kreis links ---------- */
function kreis(){
  if(document.getElementById('gk'))return;var d=document.createElement('div');d.id='gk';
  d.innerHTML='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#1a060cdd" stroke="#ffffff26" stroke-width="3"/><circle id="gkr" cx="24" cy="24" r="21" fill="none" stroke="#f3c545" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 24 24)"/></svg><b></b>';
  d.style.cssText='position:fixed;left:calc(env(safe-area-inset-left) + 8px);top:50%;width:46px;height:46px;margin-top:-23px;z-index:40;pointer-events:none;transition:opacity .6s,transform .6s';
  var b=d.querySelector('b');b.style.cssText='position:absolute;inset:0;display:grid;place-items:center;font:800 13px -apple-system,system-ui,sans-serif;color:#fff;font-variant-numeric:tabular-nums';
  document.body.appendChild(d);
  var t=setInterval(takt,250);takt();
  function takt(){var r=bis-Date.now();if(r<=0){clearInterval(t);d.style.opacity=0;d.style.transform='scale(.4)';setTimeout(function(){d.remove()},650);return}
    var s=Math.ceil(r/1000);b.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);d.querySelector('#gkr').style.strokeDashoffset=100-r/DAUER*100}
}
function los(){if(bis)return;bis=Date.now()+DAUER;try{localStorage.setItem(KEY,bis)}catch(e){}kreis();if(window.Ton)Ton.spiel('sieg')}
if(bis)kreis();
else{
  /* Chip-Anzeige oben eine Sekunde gedrückt halten */
  var h=0,stumm=false;
  document.addEventListener('pointerdown',function(e){stumm=false;if(!e.target.closest||!e.target.closest('.cgeld'))return;h=setTimeout(function(){stumm=true;los()},900)},true);
  ['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){clearTimeout(h)},true)});
  document.addEventListener('click',function(e){if(stumm){stumm=false;e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('.cgeld'))e.preventDefault()});
}
})();
