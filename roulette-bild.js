/* Zeichnet den Roulettekessel schräg von oben auf ein Canvas. Maße wie in roulette-physik.js (1 = 2,4 mm), z zeigt nach oben.
   Was stillsteht, liegt fertig gemalt bereit, jedes Bild braucht nur ein paar Kopien und Linien. */
var RoBild=function(canvas,ZAHLEN,farbe){
var P=RoPhysik,G=P.G,KY=.82,KZ=Math.sqrt(1-.82*.82),X=canvas.getContext('2d'),m=null,B={},GOLD=['#fff3c4','#e2ae45','#8a5616'];
function blatt(w,h){var c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
function verlauf(c,x1,y1,x2,y2,f){var g=c.createLinearGradient(x1,y1,x2,y2);f.forEach(function(q,i){g.addColorStop(f.length>1?i/(f.length-1):0,q)});return g}
function oval(c,r,z){c.beginPath();c.ellipse(0,-z*KZ,r,r*KY,0,0,7)}
/* nur der sichtbare Rand einer Schicht: innen liegt ohnehin gleich die nächste drauf. Voll gemalt dauerte der Kessel auf alten Handys Sekunden */
function reif(c,r,z,b){oval(c,r,z);c.moveTo(r-b,-z*KZ);c.ellipse(0,-z*KZ,r-b,(r-b)*KY,0,0,7)}
function misch(a,b,t){return'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join()+')'}
/* ---------- Stillstehende Teile ---------- */
function fest(q){
  var c=blatt(440*q,390*q),x=c.getContext('2d'),r,i;x.setTransform(q,0,0,q,220*q,195*q);
  /* Schatten auf dem Tuch */
  var s=x.createRadialGradient(0,0,150,0,0,216);s.addColorStop(0,'rgba(0,0,0,.75)');s.addColorStop(.86,'rgba(0,0,0,.42)');s.addColorStop(1,'rgba(0,0,0,0)');
  x.save();x.translate(0,20);x.scale(1,KY);x.fillStyle=s;x.fillRect(-220,-225,440,450);x.restore();
  /* Außenwand */
  for(i=-12;i<=15;i+=1.2){reif(x,196+Math.sin((i+12)/27*3.1)*3,i,14);x.fillStyle=verlauf(x,-199,0,199,0,[misch([70,32,14],[30,12,5],.2),misch([128,66,32],[60,28,12],1-(i+12)/27),'#2a1107']);x.fill('evenodd')}
  oval(x,199,16);x.fillStyle=verlauf(x,-150,-150,150,150,['#d08a50','#a05a2c','#6b3517','#8a4a23']);x.fill();
  /* feine Maserung auf dem Rand */
  x.save();x.translate(0,-16*KZ);x.scale(1,KY);for(i=0;i<70;i++){x.beginPath();var a=i*.61803*6.283;x.arc(0,0,192.5+(i*7%13)/2,a,a+.35+(i%5)*.12);x.strokeStyle=i%2?'rgba(40,14,4,.16)':'rgba(255,210,160,.10)';x.lineWidth=.6;x.stroke()}x.restore();
  oval(x,198.6,16);x.strokeStyle=verlauf(x,-199,-120,199,120,GOLD);x.lineWidth=1.8;x.stroke();
  oval(x,191.6,16);x.strokeStyle=verlauf(x,-190,-120,190,120,['#7d4c12','#e9bf5e','#fff3c4']);x.lineWidth=1.6;x.stroke();
  /* Innen: Wand, Kugelbahn, Hang. Innen liegt das Licht unten rechts, weil die Fläche nach innen kippt */
  for(r=191;r>=151;r-=r>189?.5:1){
    var z=r>190?16-(191-r)*6:P.boden(r)+.4,t,h,d;
    if(r>190){h=[120,62,30];d=[38,15,6]}else if(r>177.5){t=1-Math.abs(r-184)/7;h=[96+70*t,46+44*t,22+26*t];d=[34,14,6]}else{t=(r-151)/26;h=[176-22*t,98-18*t,50-12*t];d=[78,36,16]}
    if(r>151)reif(x,r,z,9);else oval(x,r,z);x.fillStyle=verlauf(x,-120,-150,130,150,[misch(d,h,.05),misch(d,h,.42),misch(d,h,1)]);x.fill('evenodd');
  }
  [[177.5,'rgba(20,6,2,.75)',1.4],[176.4,'rgba(255,214,150,.38)',.8],[190,'rgba(10,3,1,.55)',1.2],[152.5,'rgba(20,6,2,.6)',1.6]].forEach(function(l){oval(x,l[0],P.boden(l[0]));x.strokeStyle=l[1];x.lineWidth=l[2];x.stroke()});
  /* spiegelnder Lack */
  x.save();x.translate(0,-9*KZ);x.scale(1,KY);[[184,8,.16,.5],[165,15,.07,.62]].forEach(function(l){[[3.9,l[3]],[.7,l[3]*.8]].forEach(function(w,k){for(var j=0;j<6;j++){x.beginPath();x.arc(0,0,l[0],w[0]-w[1]*(1-j/6),w[0]+w[1]*(1-j/6));x.strokeStyle='rgba(255,236,205,'+l[2]*(k?.5:.55)/2+')';x.lineWidth=l[1]*(1-j*.1);x.stroke()}})});x.restore();
  /* Rauten: kleine vergoldete Pyramiden */
  for(i=0;i<8;i++){
    var g=(i+.5)*Math.PI/4,L=i%2?4.5:9,W=i%2?9:4.5,zb=P.boden(P.RAUTE),e=[[0,L],[W,0],[0,-L],[-W,0]].map(function(p){return ort(g+p[0]/P.RAUTE,P.RAUTE+p[1],zb+p[1]*.27)}),sp=ort(g,P.RAUTE,zb+6);
    x.beginPath();e.forEach(function(p,k){x[k?'lineTo':'moveTo'](p[0]+1.8,p[1]+2.8)});x.closePath();x.fillStyle='rgba(0,0,0,.42)';x.fill();
    for(var k=0;k<4;k++){var a1=e[k],a2=e[(k+1)%4],nx=(a1[0]+a2[0])/2-sp[0],ny=(a1[1]+a2[1])/2-sp[1],li=(-nx*.6-ny*.8)/Math.sqrt(nx*nx+ny*ny+1)*.5+.5;x.beginPath();x.moveTo(a1[0],a1[1]);x.lineTo(a2[0],a2[1]);x.lineTo(sp[0],sp[1]);x.closePath();x.fillStyle=misch([150,92,22],[255,250,222],Math.min(1,li*1.15));x.fill();x.strokeStyle=x.fillStyle;x.lineWidth=.3;x.stroke()}
  }
  return c;
}
function ort(g,r,z){return[r*Math.sin(g),-r*Math.cos(g)*KY-z*KZ]}
/* ---------- Scheibe von oben, wird beim Zeichnen gekippt ---------- */
function keil(x,a,b,g,w){x.beginPath();x.arc(0,0,a,g-w-Math.PI/2,g+w-Math.PI/2);x.arc(0,0,b,g+w-Math.PI/2,g-w-Math.PI/2,true);x.closePath()}
var F={rot:['#8c1023','#e2394f'],schwarz:['#09090c','#35343f'],gruen:['#0a4f30','#27a86b']};
function strahl(x,a,b,f){var g=x.createRadialGradient(0,0,a,0,0,b);g.addColorStop(0,f[0]);g.addColorStop(1,f[1]);return g}
function ring(q){
  var c=blatt(306*q,306*q),x=c.getContext('2d');x.setTransform(q,0,0,q,153*q,153*q);
  ZAHLEN.forEach(function(n,i){keil(x,149,118.5,i*G,G/2+.002);x.fillStyle=strahl(x,112,150,F[farbe(n)]);x.fill()});
  x.strokeStyle='#e9c06a';x.lineWidth=1.3;x.beginPath();for(var i=0;i<37;i++){var g=(i+.5)*G-Math.PI/2;x.moveTo(Math.cos(g)*119,Math.sin(g)*119);x.lineTo(Math.cos(g)*149,Math.sin(g)*149)}x.stroke();
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='800 16px -apple-system,system-ui,sans-serif';
  ZAHLEN.forEach(function(n,i){x.save();x.rotate(i*G);x.translate(0,-134);x.scale(n>9?.9:1,1/KY*.96);/* Schatten als dunkle Kopien: ein weicher Schatten je Zahl kostete über eine Sekunde */x.fillStyle='rgba(0,0,0,.2)';[[0,1.2],[-.5,1],[.5,1],[0,1.7]].forEach(function(v){x.fillText(n,v[0],.6+v[1])});x.fillStyle='#fff';x.fillText(n,0,.6);x.restore()});
  x.lineWidth=2.6;x.strokeStyle=verlauf(x,-150,-150,150,150,GOLD);x.beginPath();x.arc(0,0,149.6,0,7);x.stroke();x.lineWidth=1.8;x.beginPath();x.arc(0,0,119,0,7);x.stroke();
  return c;
}
function faecher(q){
  var c=blatt(244*q,244*q),x=c.getContext('2d');x.setTransform(q,0,0,q,122*q,122*q);
  ZAHLEN.forEach(function(n,i){var f=F[farbe(n)];keil(x,120,84,i*G,G/2+.003);x.fillStyle=strahl(x,84,122,f);x.fill();
    /* jedes Fach ist eine Mulde: in der Mitte heller, an den Stegen dunkel */
    for(var k=0;k<5;k++){keil(x,120,84,i*G-G/2+k*G*.045,G*.0225);x.fillStyle='rgba(0,0,0,'+(.42-k*.08)+')';x.fill();keil(x,120,84,i*G+G/2-k*G*.045,G*.0225);x.fillStyle='rgba(0,0,0,'+(.3-k*.06)+')';x.fill()}});
  var g=x.createRadialGradient(0,0,84,0,0,121);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.3,'rgba(0,0,0,.05)');g.addColorStop(.72,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.beginPath();x.arc(0,0,121,0,7);x.arc(0,0,83,0,7,true);x.fill();
  return c;
}
function kugelbild(q,f){var n=Math.ceil(20*q),c=blatt(n,n),x=c.getContext('2d'),g=x.createRadialGradient(n*.37,n*.32,n*.02,n*.48,n*.47,n*.5);f.forEach(function(s){g.addColorStop(s[0],s[1])});x.fillStyle=g;x.beginPath();x.arc(n/2,n/2,n/2-1,0,7);x.fill();return c}
function turm(q){
  var c=blatt(70*q,110*q),x=c.getContext('2d'),i;x.setTransform(q,0,0,q,35*q,85*q);
  var R=[[24,0],[24,2],[21,4],[14,6],[10,10],[8.5,16],[8.5,24],[10,29],[13,31],[13,34],[9,37],[6,42],[5.5,48],[7,52],[7.500,55],[6,59],[3,61.500],[0,62]];
  for(i=0;i<R.length-1;i++){var a=R[i],b=R[i+1],n=Math.max(1,Math.ceil((b[1]-a[1])/.4)+2),k;for(k=0;k<=n;k++){var r=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(r<.2)continue;oval(x,r,z);x.fillStyle=verlauf(x,-r,-z*KZ-r*.3,r,-z*KZ+r*.5,b[0]<a[0]?['#f2cc74','#fff6d2','#dca53e','#8a5616','#5c360b']:['#a8701f','#f0c566','#b97c26','#6d420f','#3f2406']);x.fill()}}
  return c;
}
/* ---------- Größe ---------- o: w,h (CSS-Pixel), cx,cy Mitte, s Pixel je Einheit */
/* Beim Öffnen steht erst die Seite da, dann entsteht der Kessel Teil für Teil zwischen den Bildern. So hängt auch ein altes Handy nicht */
var bauNr=0,letztes=null;
/* Der stillstehende Kessel ist der größte Brocken und liegt fertig gemalt als Bild bei (erzeugt mit fest(3.4)). Fehlt das Bild, wird er wie früher gezeichnet */
var KES=new Image(),kesDa=false;KES.src='roulette-kessel.webp';var kesFertig=(KES.decode?KES.decode():Promise.reject()).then(function(){kesDa=true},function(){});
function kessel(q){return kesDa?KES:fest(q)}
function baue(q,nachher){
  var nr=++bauNr,N={q:q},T=[['fest',kessel],['ring',ring],['fach',faecher],['turm',turm],
    ['kugel',function(q){return kugelbild(q*1.3,[[0,'#ffffff'],[.35,'#fbf8ef'],[.72,'#d3ccba'],[1,'#7c7460']])}],['knauf',function(q){return kugelbild(q*1.3,[[0,'#fffbe6'],[.3,'#f3cf78'],[.7,'#b87c26'],[1,'#5c360b']])}]];
  if(!nachher){T.forEach(function(t){N[t[0]]=t[1](q)});B=N;return}
  canvas.style.opacity=0;
  function los(f){if(window.Weich&&Weich.bereit)Weich.bereit(f);else f()}
  kesFertig.then(function(){los(function(){requestAnimationFrame(eins)})});
  function eins(){setTimeout(function(){
    if(nr!==bauNr)return;var t=T.shift();
    if(t){N[t[0]]=t[1](q);/* ein Punkt daraus, dann malt der Browser das Teil gleich hier aus */X.setTransform(1,0,0,1,0,0);X.drawImage(N[t[0]],0,0,1,1,0,0,1,1);requestAnimationFrame(eins);return}
    B=N;if(letztes)male(letztes);canvas.style.transition='opacity .25s';canvas.style.opacity=1;
  },0)}
}
function mass(o){
  var d=Math.min(window.devicePixelRatio||1,3);while(o.w*o.h*d*d>(window.Weich&&Weich.spar?1.1e6:2.2e6))d*=.92;
  canvas.width=Math.round(o.w*d);canvas.height=Math.round(o.h*d);canvas.style.width=o.w+'px';canvas.style.height=o.h+'px';
  var q=Math.min(3.4,Math.max(1,o.s*d*1.75)),neu=!m;if(!m||Math.abs(q-B.q)>.04)baue(q,neu);
  m={w:o.w,h:o.h,cx:o.cx,cy:o.cy,s:o.s,d:d};
}
function kugel(x,y,r,b,a){X.globalAlpha=a;X.drawImage(b,x-r,y-r,2*r,2*r);X.globalAlpha=1}
/* ---------- Ein Bild ---------- o: rot, ball{th,r,z,a}, spur[{th,r,z}], zoom, fx, fy (worauf die Kamera schaut), setz[], treffer, puls */
function male(o){
  letztes=o;if(!m||!B.fest)return;var zoom=o.zoom||1,g=Math.min(1,(zoom-1)/.8),S=m.d*m.s*zoom,tx=(m.cx+(m.w/2-m.cx)*g)*m.d,ty=(m.cy+(m.h*.47-m.cy)*g)*m.d,ox=tx-(o.fx||0)*S,oy=ty-(o.fy||0)*S,rot=o.rot,i;
  X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,canvas.width,canvas.height);
  function gerade(){X.setTransform(S,0,0,S,ox,oy)}
  /* Ebene in Höhe z, um die Achse gedreht */
  function ebene(z,dreh){X.setTransform(S,0,0,S*KY,ox,oy-z*KZ*S);if(dreh)X.rotate(dreh)}
  X.imageSmoothingQuality='medium';
  gerade();X.drawImage(B.fest,-220,-195,440,390);
  /* Fächer liegen tief, davor die Außenkante im Dunkeln */
  oval(X,149.5,-5);X.fillStyle='#140805';X.fill();oval(X,119,-9);X.fillStyle=verlauf(X,-119,0,119,0,['#3b2408','#8a5f22','#2b1804']);X.fill();
  ebene(-18.5,rot);X.drawImage(B.fach,-122,-122,244,244);
  if(o.treffer!==undefined&&o.treffer!==null){keil(X,119,88,o.treffer*G,G/2);X.fillStyle='rgba(255,226,130,'+(.25+.3*o.puls)+')';X.fill()}
  /* Stege */
  gerade();var oben=new Path2D(),seite=new Path2D();
  for(i=0;i<37;i++){var w=rot+(i+.5)*G,a=ort(w,89,-12.5),b=ort(w,118.5,-12.5);oben.moveTo(a[0],a[1]);oben.lineTo(b[0],b[1]);a=ort(w,89,-16);b=ort(w,118.5,-16);seite.moveTo(a[0],a[1]);seite.lineTo(b[0],b[1])}
  X.lineWidth=3.6;X.strokeStyle='#4a2c0a';X.stroke(seite);X.lineWidth=1.9;X.strokeStyle='#e6b856';X.stroke(oben);X.lineWidth=.7;X.strokeStyle='#fff2c2';X.stroke(oben);
  /* Kugel im Fach: erst die Kugel, dann der Kranz davor */
  var k=o.ball,tief=k&&k.r<112&&k.z<-4;if(tief)wirf();
  ebene(-5,rot);X.drawImage(B.ring,-153,-153,306,306);
  /* Licht von oben links bleibt stehen, während sich die Scheibe dreht */
  gerade();X.beginPath();X.ellipse(0,5*KZ,150,150*KY,0,0,7);X.ellipse(0,5*KZ,119,119*KY,0,0,7,true);X.fillStyle=verlauf(X,-110,-110,110,110,['rgba(255,255,255,.24)','rgba(255,255,255,0)','rgba(0,0,0,.26)']);X.fill();
  /* deine Zahlen: goldener Bogen am Rand und ein Schimmer auf dem Feld */
  ebene(-4,rot);if(o.setz&&o.setz.length){
    X.beginPath();o.setz.forEach(function(n){var w=G/2-.008;X.moveTo(Math.sin(n*G-w)*120.5,-Math.cos(n*G-w)*120.5);X.arc(0,0,120.5,n*G-w-Math.PI/2,n*G+w-Math.PI/2);X.arc(0,0,148,n*G+w-Math.PI/2,n*G-w-Math.PI/2,true);X.closePath()});
    if(o.setz.length<7){X.fillStyle='rgba(255,214,90,.16)';X.fill()}X.strokeStyle='#ffdf70';X.lineWidth=1.8;X.stroke();
    X.beginPath();o.setz.forEach(function(n){X.moveTo(Math.sin((n-.4)*G)*149,-Math.cos((n-.4)*G)*149);X.arc(0,0,149,(n-.4)*G-Math.PI/2,(n+.4)*G-Math.PI/2)});
    if(o.setz.length<7){X.strokeStyle='rgba(255,205,70,.4)';X.lineWidth=10;X.stroke()}X.strokeStyle='#fff0a8';X.lineWidth=4.5;X.stroke()}
  if(o.treffer!==undefined&&o.treffer!==null){keil(X,148.5,119.5,o.treffer*G,G/2);X.fillStyle='rgba(255,232,150,'+.28*o.puls+')';X.fill();X.strokeStyle='#fff3c0';X.lineWidth=2+2*o.puls;X.stroke()}
  /* Mittelkegel: gestapelte Scheiben */
  gerade();for(i=-18;i<=-9;i+=1.5){oval(X,88,i);X.fillStyle=i>-10?'#f3cf78':i>-13?'#c08a34':'#7a4d14';X.fill()}
  /* Kegelmantel: 16 Holzkeile von der Spitze (unter dem Turm) zum Rand */
  gerade();var sp=ort(0,0,22),wd=function(i){return rot+i*Math.PI/8};
  for(i=0;i<16;i++){X.beginPath();X.moveTo(sp[0],sp[1]);X.ellipse(0,9*KZ,86,86*KY,0,wd(i)-Math.PI/2,wd(i+1)-Math.PI/2+.012);X.closePath();X.fillStyle=i%2?'#8a4a24':'#a35c2f';X.fill()}
  X.beginPath();for(i=0;i<16;i++){var kr=ort(wd(i),86,-9);X.moveTo(sp[0],sp[1]);X.lineTo(kr[0],kr[1])}X.strokeStyle='rgba(233,191,94,.5)';X.lineWidth=.7;X.stroke();
  gerade();oval(X,86,-9);X.fillStyle=verlauf(X,-70,-60,70,70,['rgba(255,222,176,.34)','rgba(60,20,4,.04)','rgba(18,4,0,.62)']);X.fill();
  oval(X,62,-.5);X.strokeStyle='rgba(233,191,94,.6)';X.lineWidth=1.1;X.stroke();
  /* Kreuz: Arme hinter dem Turm zuerst */
  var arme=[0,1,2,3].map(function(j){var w=rot+j*Math.PI/2+.4;return{w:w,y:-Math.cos(w)}}).sort(function(p,q){return p.y-q.y});
  function arm(p){var a=ort(p.w,7,38),b=ort(p.w,44,34),s=ort(p.w,44,10);X.beginPath();X.ellipse(s[0]+3,s[1]+2,7,5,0,0,7);X.fillStyle='rgba(20,4,0,.16)';X.fill();X.lineCap='round';X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.lineWidth=5;X.strokeStyle='#6d420f';X.stroke();X.lineWidth=3.2;X.strokeStyle='#e2ae45';X.stroke();X.beginPath();X.moveTo(a[0]-.5,a[1]-1);X.lineTo(b[0]-.5,b[1]-1);X.lineWidth=1;X.strokeStyle='#fff3c4';X.stroke();X.lineCap='butt';kugel(b[0],b[1],6.2,B.knauf,1)}
  arm(arme[0]);arm(arme[1]);X.drawImage(B.turm,-35,-85-10*KZ,70,110);arm(arme[2]);arm(arme[3]);
  if(k&&!tief)wirf();
  /* Beim Heranzoomen weich in den Tisch auslaufen */
  var gr=Math.min(1,(zoom-1)*3.5);if(gr>.02){X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='destination-out';var W=canvas.width,H=canvas.height,v=Math.min(W,H)*.13;
    [[0,0,0,v,0,0,W,v],[0,H,0,H-v,0,H-v,W,v],[0,0,v*.6,0,0,0,v*.6,H],[W,0,W-v*.6,0,W-v*.6,0,v*.6,H]].forEach(function(l){X.fillStyle=verlauf(X,l[0],l[1],l[2],l[3],['rgba(0,0,0,'+gr+')','rgba(0,0,0,0)']);X.fillRect(l[4],l[5],l[6],l[7])});X.globalCompositeOperation='source-over'}
  function wirf(){
    gerade();var b=P.boden(k.r),h=Math.max(0,k.z-P.R-b),s=ort(k.th,k.r,b),al=k.a===undefined?1:k.a;
    X.beginPath();X.ellipse(s[0]+2+h*.35,s[1]+1.5+h*.3,7+h*.05,5.4+h*.04,0,0,7);X.fillStyle='rgba(0,0,0,'+al*.5/(1+h*.035)+')';X.fill();
    (o.spur||[]).forEach(function(q,i,l){var p=ort(q.th,q.r,q.z);kugel(p[0],p[1],P.R*(1-.25*(i+1)/l.length),B.kugel,al*.3*(1-i/l.length))});
    var p=ort(k.th,k.r,k.z);kugel(p[0],p[1],P.R*(1+Math.max(0,k.z)*.0035),B.kugel,al);
  }
}
return{mass:mass,male:male,ort:ort,HOCH:352};
};
