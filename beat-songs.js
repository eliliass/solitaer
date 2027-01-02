/* Eingebaute Stücke für den Beat Tapper. Sie werden auf dem Handy ausgerechnet (kein Download) und gehören niemandem.
   BeatSongs.liste: Angaben samt fertigem Takt, BeatSongs.spiele(id, ctx) liefert den Ton als AudioBuffer. */
var BeatSongs=(function(){
/* Akkorde als Halbtöne über dem Grundton, Leiter für die Melodie */
var S=[
  {id:'e-nachtfahrt',name:'Nachtfahrt',bpm:104,grund:45,akk:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],leiter:[0,3,5,7,10],lead:'saw',saat:11,f:['#ff5f9e','#3b2a8f','#ffb35c'],bild:0},
  {id:'e-sprungfeder',name:'Sprungfeder',bpm:126,grund:48,akk:[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0]],leiter:[0,2,4,7,9],lead:'holz',saat:4,f:['#ffd35c','#e8522f','#fff0c9'],bild:1},
  {id:'e-basar',name:'Basar',bpm:112,grund:45,akk:[[0,4,7],[1,5,8],[0,4,7],[-2,1,5]],leiter:[0,1,4,5,7,8,10],lead:'oud',saat:23,f:['#35c7b0','#7a3b12','#ffcf70'],bild:2},
  {id:'e-elbwind',name:'Elbwind',bpm:88,grund:50,akk:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],leiter:[0,2,3,7,10],lead:'glas',saat:37,f:['#8fd0ff','#154a86','#e9f7ff'],bild:3}
];
function saat(h){return function(){h=(h+0x6D2B79F5)|0;var t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
var TAKTE=32,VOR=.5;
/* Aufbau: 0-3 Anfang, 4-11 Thema, 12-19 voll, 20-23 ruhig, 24-31 voll */
function teil(t){return t<4?0:t<12?1:t<20?2:t<24?3:2}
/* Melodie: ein Motiv aus zwei Takten, das wiederkommt und am Ende abbiegt */
function noten(s){
  var z=saat(s.saat*7919),M=[],k,r=[[0,3,6,8,10,12],[0,2,4,7,8,12,14],[0,3,4,8,11,12],[0,2,3,6,8,10,14]];
  for(k=0;k<3;k++){var l=[],p=2+Math.floor(z()*3);[0,1].forEach(function(h){r[Math.floor(z()*4)].forEach(function(q){p+=[-2,-1,-1,1,1,2][Math.floor(z()*6)];p=Math.max(0,Math.min(s.leiter.length*2-1,p));l.push([h*16+q,p])})});M.push(l)}
  var aus=[];for(var t=4;t<TAKTE;t+=2){if(teil(t)===3&&t<22)continue;var m=M[teil(t)===1?(t%8===6?1:0):(t%8===2?1:t%8===6?2:0)];m.forEach(function(n){var L=s.leiter.length;aus.push([t*16+n[0],s.grund+24+s.leiter[n[1]%L]+12*Math.floor(n[1]/L)])})}
  return aus;
}
S.forEach(function(s){
  s.sech=60/s.bpm/4;s.mel=noten(s);s.dauer=VOR+TAKTE*16*s.sech+1.6;
  var b=[],t=[],i;for(i=0;i<TAKTE*4;i++)b.push(+(VOR+i*4*s.sech).toFixed(4));
  var w={};s.mel.forEach(function(n){if(n[0]%4)w[n[0]]=n[0]%2?.9:1.6});
  for(i=32;i<TAKTE*16;i+=2)if(i%4&&!w[i])w[i]=.5;
  Object.keys(w).map(Number).sort(function(a,b){return a-b}).forEach(function(i){t.push([+(VOR+i*s.sech).toFixed(4),w[i]])});
  s.analyse={bpm:s.bpm,beats:b,toene:t};s.datum=100-s.saat;s.kuenstler='Spieleabend';s.cover=cover(s);
});
function cover(s){
  var f=s.f,h='<linearGradient id="a" x2="0" y2="1"><stop stop-color="'+f[1]+'"/><stop offset="1" stop-color="'+f[0]+'"/></linearGradient><rect width="200" height="200" fill="url(#a)"/>',i;
  if(s.bild===0){h+='<circle cx="100" cy="98" r="52" fill="'+f[2]+'"/>';for(i=0;i<5;i++)h+='<rect x="40" y="'+(98+i*11)+'" width="120" height="'+(2+i*1.400)+'" fill="'+f[0]+'"/>';h+='<path d="M0 150H200V200H0Z" fill="#1a1040"/>'+[0,1,2,3,4,5,6].map(function(i){return'<path d="M100 150L'+(i*66-98)+' 200" stroke="'+f[0]+'" stroke-width="2.500"/>'}).join('')+'<path d="M0 160H200M0 174H200M0 192H200" stroke="'+f[0]+'" stroke-width="2"/>'}
  if(s.bild===1){for(i=0;i<5;i++)h+='<ellipse cx="100" cy="'+(168-i*17)+'" rx="42" ry="13" fill="none" stroke="'+f[2]+'" stroke-width="9"/>';h+='<circle cx="100" cy="58" r="30" fill="'+f[1]+'"/><circle cx="90" cy="48" r="9" fill="#fff" opacity=".6"/>'}
  if(s.bild===2){for(i=0;i<4;i++)h+='<path d="M'+(i*50)+' 200V112Q'+(i*50)+' 84 '+(i*50+25)+' 66Q'+(i*50+50)+' 84 '+(i*50+50)+' 112V200Z" fill="'+(i%2?f[2]:'#fff6e0')+'" opacity=".92"/><path d="M'+(i*50+9)+' 200V118Q'+(i*50+9)+' 98 '+(i*50+25)+' 86Q'+(i*50+41)+' 98 '+(i*50+41)+' 118V200Z" fill="'+f[1]+'"/>';h+='<circle cx="150" cy="38" r="20" fill="'+f[2]+'"/><circle cx="159" cy="33" r="17" fill="#6b4a25"/>'}
  if(s.bild===3){for(i=0;i<5;i++)h+='<path d="M0 '+(104+i*22)+'q25 -18 50 0t50 0t50 0t50 0V200H0Z" fill="'+(i%2?f[1]:f[2])+'" opacity="'+(.35+i*.12)+'"/>';h+='<path d="M98 30V112H52Z" fill="#fff"/><path d="M106 48V112H140Z" fill="'+f[2]+'"/><path d="M44 118H150L134 138H60Z" fill="#7a3b1c"/>'}
  return'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">'+h+'</svg>');
}
function hz(n){return 440*Math.pow(2,(n-69)/12)}
/* ---------- Instrumente ----------
   Alles wird direkt als Zahlenreihe gerechnet. Gleiche Töne entstehen nur einmal, so dauert ein Stück auch auf dem Handy kaum eine Sekunde. */
function spiele(id,ctx){
  var s=S.filter(function(x){return x.id===id})[0],SR=32000,N=Math.ceil(s.dauer*SR),trocken=new Float32Array(N),weich=new Float32Array(N),hall=new Float32Array(N),lager={},z=saat(s.saat);
  /* ein Klang: fn(y, n) füllt das Feld */
  function klang(k,sek,fn){var q=lager[k];if(!q){q=lager[k]=new Float32Array(Math.ceil(sek*SR));fn(q,q.length)}return q}
  function dazu(ziel,q,t,v){var a=Math.round(t*SR),n=Math.min(q.length,N-a);for(var i=0;i<n;i++)ziel[a+i]+=q[i]*v}
  /* Sägezahn ohne Kratzen (geglätteter Sprung) */
  function saege(p,d){var v=2*p-1;if(p<d){p/=d;v-=p+p-p*p-1}else if(p>1-d){p=(p-1)/d;v-=p*p+p+p+1}return v}
  function rauschen(q,n,tief,hoch,ab){var x=0,y=0,l=0,kt=1-Math.exp(-6.283*tief/SR),kh=1-Math.exp(-6.283*hoch/SR),e=1,ke=Math.exp(-1/(ab*SR));for(var i=0;i<n;i++){x+=(z()*2-1-x)*kt;l+=(x-l)*kh;q[i]+=(x-l)*e;e*=ke}}
  function sinus(q,n,f,f2,tf,laut,ab){var ph=0;for(var i=0;i<n;i++){var t=i/SR;ph+=6.2832*(f2+(f-f2)*Math.exp(-t/tf))/SR;q[i]+=Math.sin(ph)*laut*Math.exp(-t/ab)*Math.min(1,i/40)}}
  function bumm(t,v){dazu(trocken,klang('bumm',.36,function(q,n){sinus(q,n,165,47,.032,1,.11);rauschen(q,Math.min(n,900),5000,900,.004)}),t,v)}
  function klatsch(t,v){dazu(trocken,klang('klatsch',.24,function(q,n){rauschen(q,n,5200,900,.055);sinus(q,n,230,180,.02,.5,.04)}),t,v)}
  function zischen(t,lang,v){dazu(trocken,klang('hut'+lang,lang?.14:.05,function(q,n){rauschen(q,n,14000,6000,lang?.04:.011)}),t,v*2.6)}
  function darbuka(t,tief,v){dazu(trocken,klang('dar'+tief,tief?.3:.1,function(q,n){if(tief)sinus(q,n,tief*1.7,tief,.018,1,.09);else{sinus(q,n,520,330,.01,.7,.022);rauschen(q,n,6000,1800,.014)}}),t,v)}
  function bass(t,f,d,v){dazu(weich,klang('bass'+f+'_'+d.toFixed(3),d+.02,function(q,n){var p=0,ps=0,y=0,w=0,dp=f/SR;for(var i=0;i<n;i++){var u=i/n;p+=dp;if(p>=1)p-=1;ps+=6.2832*(f>70?f/2:f)/SR;var k=1-Math.exp(-6.283*(170+900*Math.exp(-i/SR/.07))/SR);y+=(saege(p,dp)-y)*k;w+=(y-w)*k;q[i]=(w*.9+Math.sin(ps)*.7)*Math.min(1,i/150)*Math.pow(1-u,.7)}}),t,v)}
  function flaeche(t,nr,a,d,v){dazu(weich,klang('fl'+nr+'_'+d.toFixed(2),d+.1,function(q,n){var P=[],y=0,w=0,k=1-Math.exp(-6.283*(s.lead==='glas'?800:1300)/SR);a.forEach(function(x){[.996,1.004].forEach(function(c){P.push([z(),hz(x)*c/SR])})});for(var i=0;i<n;i++){var v=0;for(var j=0;j<P.length;j++){var o=P[j];o[0]+=o[1];if(o[0]>=1)o[0]-=1;v+=saege(o[0],o[1])}y+=(v-y)*k;w+=(y-w)*k;q[i]=w*Math.min(1,i/4200,(n-i)/3000)}}),t,v)}
  function zupf(t,n0,v){var f=hz(n0);dazu(weich,klang('zu'+n0,.24,function(q,n){var ph=0;for(var i=0;i<n;i++){ph+=f/SR;q[i]=(Math.abs((ph%1)*4-2)-1)*Math.exp(-i/SR/.05)*Math.min(1,i/60)}}),t,v)}
  function lead(t,n0,v){
    var f=hz(n0),q=klang('le'+n0,.8,function(q,n){var i,ph=0,p=0,p2=.3,y=0,w=0,d=f/SR;
      if(s.lead==='saw')for(i=0;i<n;i++){p+=d*.997;if(p>=1)p-=1;p2+=d*1.003;if(p2>=1)p2-=1;var k=1-Math.exp(-6.283*(700+3200*Math.exp(-i/SR/.14))/SR);y+=(saege(p,d)+saege(p2,d)-y)*k;w+=(y-w)*k;q[i]=w*.62*Math.min(1,i/250)*Math.exp(-i/SR/.2)}
      else if(s.lead==='holz')for(i=0;i<n;i++){ph+=6.2832*d;q[i]=(Math.sin(ph)*Math.exp(-i/SR/.13)+Math.sin(ph*3.93)*.3*Math.exp(-i/SR/.025)+Math.sin(ph*.5)*.18*Math.exp(-i/SR/.1))*Math.min(1,i/60)}
      else if(s.lead==='oud'){/* gezupfte Saite: Rauschen läuft im Kreis und wird dabei weicher */
        var L=Math.round(SR/(f/2)),r=new Float32Array(L),o=0;for(i=0;i<L;i++){y+=((z()*2-1)-y)*.5;r[i]=y}for(i=0;i<n;i++){var b=(o+1)%L;q[i]=r[o]*1.700*Math.min(1,i/30);r[o]=(r[o]*.52+r[b]*.48)*.9975;o=b}}
      else for(i=0;i<n;i++){ph+=6.2832*d;q[i]=(Math.sin(ph)*Math.exp(-i/SR/.28)+Math.sin(ph*2.01)*.28*Math.exp(-i/SR/.12)+Math.sin(ph*4.1)*.08*Math.exp(-i/SR/.04))*Math.min(1,i/120)}
      for(i=0;i<1600;i++)q[n-1-i]*=i/1600});
    dazu(weich,q,t,v);dazu(hall,q,t,v*.5);
  }
  function takt(t){
    var T=VOR+t*16*s.sech,te=teil(t),a=s.akk[t%4].map(function(n){return n+s.grund+12}),oud=s.lead==='oud',glas=s.lead==='glas',i;
    flaeche(T,t%4,a,16*s.sech,te===0?.035:.045);
    for(i=0;i<16;i++){
      var x=T+i*s.sech,voll=te===2;
      if(i%4===0){if(te!==3||i%8===0){var v=te===3?.5:.85;if(oud)darbuka(x,i%8===0?82:104,.75);if(!oud||voll)bumm(x,glas?v*.75:v)}else zischen(x,1,.14)}
      if(te&&te!==3&&i%8===4)klatsch(x,glas?.3:.55);
      if(oud&&te&&[3,6,10,11,14].indexOf(i)>=0)darbuka(x,i===10?100:0,.34);
      if(te&&te!==3&&i%2===0)zischen(x,i%4===2?1:0,i%4===2?.15:.08);else if(voll)zischen(x,0,.05);
      if(te===0?i%8===0:te===3?i===0:glas?[0,6,8,14].indexOf(i)>=0:i%4!==0||oud&&i%8===0)bass(x,hz(s.grund+s.akk[t%4][0]-(s.grund>46?12:0)+(i%8===6?12:0)),s.sech*(te===3?8:1.7),.42);
      if(te>=2&&i%2===0||te===0&&t>1&&i%4===2)zupf(x,a[(i/2+t)%3]+12,.1);
    }
    if(t%8===7)for(i=12;i<16;i++)klatsch(T+i*s.sech,.18+.07*(i-12));
  }
  function schluss(){
    s.mel.forEach(function(n){lead(VOR+n[0]*s.sech,n[1],.26)});
    var E=VOR+TAKTE*16*s.sech,i,t;bumm(E,.9);flaeche(E,9,s.akk[0].map(function(n){return n+s.grund+12}),1.2,.06);lead(E,s.grund+24,.3);
    /* alles außer der Trommel weicht nach jedem Schlag kurz aus */
    var v=4*s.sech*SR,ab=VOR*SR;for(i=0;i<N;i++){var u=i<ab?1:((i-ab)%v)/(v*.6);if(u<1)weich[i]*=.5+.5*u}
    var b=ctx.createBuffer(2,N,SR),L=b.getChannelData(0),R=b.getChannelData(1),D=Math.round(s.sech*3*SR),el=new Float32Array(D),er=new Float32Array(D),p=0,m=0,fl=0,fr=0;
    /* Echo wandert von links nach rechts */
    for(i=0;i<N;i++){var x=trocken[i]+weich[i],l=el[p],r=er[p];fl+=(l-fl)*.35;fr+=(r-fr)*.35;el[p]=hall[i]+fr*.42;er[p]=fl*.8;if(++p>=D)p=0;L[i]=Math.tanh((x+fl)*1.100);R[i]=Math.tanh((x+fr)*1.100);m=Math.max(m,Math.abs(L[i]),Math.abs(R[i]))}
    for(i=0;i<N;i++){L[i]*=.9/m;R[i]*=.9/m}return b;
  }
  /* in Häppchen, damit der Bildschirm nicht stehen bleibt */
  return new Promise(function(ok,nein){var t=0;(function weiter(){try{var bis=Math.min(TAKTE,t+4);while(t<bis)takt(t++);if(t<TAKTE)setTimeout(weiter,0);else ok(schluss())}catch(f){nein(f)}})()});
}
return{liste:S.map(function(s){return{id:s.id,name:s.name,dauer:s.dauer,datum:s.datum,kuenstler:s.kuenstler,cover:s.cover,analyse:s.analyse}}),spiele:spiele};
})();
