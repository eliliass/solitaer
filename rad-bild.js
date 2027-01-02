/* Zeichnet das Glücksrad räumlich auf ein Canvas: schräg von vorn gesehen, mit Dicke, Stiften, federndem Zeiger und Lampen.
   Maße: 1 = Radius der Scheibe, h zeigt aus der Scheibe heraus. kam = {k: Kippung 0 (von vorn) bis 1 (flach), z: Zoom, y: Blickpunkt (−1 oben)} */
var RadBild=function(cv,seiten){
var X=cv.getContext('2d'),N=20,G=Math.PI/10,W=0,H=0,D=1,R=100,CY=0,B={},T=1100;
function blatt(w,h){var c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
function lin(c,x1,y1,x2,y2,f){var g=c.createLinearGradient(x1,y1,x2,y2);f.forEach(function(q,i){g.addColorStop(i/(f.length-1),q)});return g}
var GOLD=['#fff3c4','#e2ae45','#8a5616','#f0c860','#7a4a12'];
/* die bemalten Scheiben (SVG) einmal als Bild */
function lade(s,i){var b=new Image();b.onload=function(){var c=blatt(T,T);c.getContext('2d').drawImage(b,0,0,T,T);B['s'+i]=c;if(API.fertig)API.fertig()};b.src='data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+T+'" height="'+T+'" '))}
/* das goldene Gratisrad kommt nach, sobald die Seite steht */
seiten.forEach(function(s,i){if(i)setTimeout(function(){lade(s,i)},900);else lade(s,i)});
function licht(){ /* Glanz und Randschatten, bleiben im Raum stehen */
  var c=blatt(600,600),x=c.getContext('2d'),g=x.createRadialGradient(190,130,20,230,220,420);x.beginPath();x.arc(300,300,279,0,7);x.clip();
  g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.4,'rgba(255,255,255,.05)');g.addColorStop(.7,'rgba(0,0,0,.03)');g.addColorStop(1,'rgba(0,0,0,.34)');x.fillStyle=g;x.fillRect(0,0,600,600);
  x.globalAlpha=.1;x.fillStyle='#fff';x.beginPath();x.moveTo(60,0);x.lineTo(230,0);x.lineTo(20,420);x.lineTo(-60,420);x.fill();x.beginPath();x.moveTo(270,0);x.lineTo(310,0);x.lineTo(90,460);x.lineTo(60,450);x.fill();
  return c;
}
function nabe(){var c=blatt(300,300),x=c.getContext('2d');x.translate(150,150);
  x.fillStyle=lin(x,-140,-140,140,140,GOLD);x.beginPath();x.arc(0,0,148,0,7);x.fill();x.fillStyle='#4a2207';x.beginPath();x.arc(0,0,122,0,7);x.fill();
  var g=x.createRadialGradient(-35,-50,6,0,0,125);g.addColorStop(0,'#ff8e96');g.addColorStop(.45,'#cb1f3c');g.addColorStop(1,'#560616');x.fillStyle=g;x.beginPath();x.arc(0,0,117,0,7);x.fill();
  x.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5,r=i%2?38:86;x[i?'lineTo':'moveTo'](r*Math.sin(a),-r*Math.cos(a))}x.closePath();x.shadowColor='#0008';x.shadowBlur=10;x.shadowOffsetY=6;x.fillStyle=lin(x,-70,-80,70,80,GOLD);x.fill();x.shadowColor='transparent';x.strokeStyle='#6b3406';x.lineWidth=3;x.stroke();return c}
function birne(f,a){var c=blatt(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#fffdf0');g.addColorStop(.2,f);g.addColorStop(.32,f);g.addColorStop(.36,a?'rgba(255,190,70,.5)':'rgba(0,0,0,0)');g.addColorStop(1,'rgba(255,170,50,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c}
B.licht=licht();B.nabe=nabe();B.an=birne('#ffd869',1);B.aus=birne('#8a5a22',0);
function mass(w,h,r,cy){W=w;H=h;D=Math.min(window.Weich&&Weich.spar?1.25:2,window.devicePixelRatio||1);cv.width=w*D;cv.height=h*D;cv.style.width=w+'px';cv.style.height=h+'px';R=r;CY=cy}
function bild(z){
  var k=z.kam,S=Math.cos(k.k*1.05),C=Math.sin(k.k*1.05),Q=R*k.z,mx=W/2,my=CY-k.y*Q*S*(k.z-1)/Math.max(.001,k.z);
  X.setTransform(D,0,0,D,0,0);X.clearRect(0,0,W,H);
  function P(x,y,h){return[mx+x*Q,my+y*Q*S-h*Q*C]}
  function oval(r,h){X.beginPath();X.ellipse(mx,my-h*Q*C,r*Q,r*Q*S,0,0,7)}
  function flach(h,rot,f){X.save();X.translate(mx,my-h*Q*C);X.scale(Q,Q*S);if(rot)X.rotate(rot);f();X.restore()}
  var w=z.w*Math.PI/180,i,p,a,DICK=.2;
  /* Rahmen, Wand und Schatten ändern sich nur mit der Kamera: steht sie still, kommen sie fertig aus dem Vorrat */
  var wie=[k.k.toFixed(3),k.z.toFixed(3),k.y.toFixed(3),W,H,R,!!z.gold].join(),F=B.fest;
  if(F&&F.wie===wie){X.setTransform(1,0,0,1,0,0);X.drawImage(F,0,0);X.setTransform(D,0,0,D,0,0)}
  else{rahmen();if(B.letzt===wie){if(!F||F.width!==cv.width||F.height!==cv.height)F=B.fest=blatt(cv.width,cv.height);var fx=F.getContext('2d');fx.clearRect(0,0,F.width,F.height);fx.drawImage(cv,0,0);F.wie=wie}B.letzt=wie}
  function rahmen(){
  /* Lichtschein und Schatten auf dem Tisch */
  var g=X.createRadialGradient(mx,my,Q*.7,mx,my,Q*1.75);g.addColorStop(0,z.gold?'rgba(255,200,80,.4)':'rgba(255,190,120,.2)');g.addColorStop(1,'rgba(255,190,120,0)');X.fillStyle=g;X.fillRect(0,0,W,H);
  X.save();X.translate(mx,my+Q*(.1+.2*C));X.scale(1,S);g=X.createRadialGradient(0,0,Q*.95,0,0,Q*1.34);g.addColorStop(0,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.beginPath();X.arc(0,0,Q*1.34,0,7);X.fill();X.restore();
  /* Außenwand in Schichten */
  var st=Math.max(2,Math.round(DICK*Q*C/1.5));for(i=0;i<=st;i++){var h=-DICK+DICK*i/st;oval(1.165-.02*Math.sin(i/st*3.1),h);X.fillStyle=i<st*.14||i>st*.9?(B.g1||(B.g1=0),lin(X,mx-Q*1.16,0,mx+Q*1.16,0,['#6b3b0c','#ffe9a8','#c98d2c','#fff0bd','#7a4a12'])):lin(X,mx-Q*1.16,0,mx+Q*1.16,0,['#2f0410','#8f1b33','#d23a55','#7a1429','#26030c']);X.fill()}
  /* Oberseite des Rahmens */
  oval(1.165,0);X.fillStyle=lin(X,mx-Q,my-Q*S,mx+Q,my+Q*S,GOLD);X.fill();oval(1.13,0);X.fillStyle=lin(X,mx-Q,my-Q*S,mx+Q,my+Q*S,['#8a1830','#5b0f20','#3c0814','#6d1327']);X.fill();
  oval(1.035,0);X.fillStyle=lin(X,mx-Q,my-Q*S,mx+Q,my+Q*S,GOLD);X.fill();oval(1.008,0);X.fillStyle='#14060a';X.fill();
  }
  /* Scheibe, liegt etwas vertieft */
  var s=B[z.gold?'s1':'s0'];
  if(s){var v=Math.abs(z.v||0),n=v>420?2:1;for(i=0;i<n;i++){X.globalAlpha=i?1/(i+1):1;flach(-.015,w-i*v*.00014,function(){X.drawImage(s,-1.075,-1.075,2.15,2.15)})}X.globalAlpha=1}
  flach(-.015,0,function(){X.drawImage(B.licht,-1.075,-1.075,2.15,2.15)});
  /* leuchtendes Gewinnfeld */
  if(z.feld>=0&&z.glut>0){flach(-.01,0,function(){X.beginPath();X.moveTo(0,0);X.arc(0,0,.99,-Math.PI/2+z.ab-G/2,-Math.PI/2+z.ab+G/2);X.closePath();X.fillStyle='rgba(255,244,190,'+.42*z.glut+')';X.fill()})}
  /* Lampen */
  for(i=0;i<30;i++){a=i*Math.PI/15;p=P(1.083*Math.sin(a),-1.083*Math.cos(a),.01);var an=z.lauf?((i+Math.floor(z.t*9))%3===0):z.feier?(Math.floor(z.t*6)+i)%2===0:i%3!==1||Math.floor(z.t*1.2)%2===0,rr=Q*(an?.088:.06);X.drawImage(an?B.an:B.aus,p[0]-rr,p[1]-rr,rr*2,rr*2)}
  /* Stifte: hinten zuerst */
  var l=[];for(i=0;i<N;i++){a=w+(i+.5)*G;l.push([Math.sin(a)*.962,-Math.cos(a)*.962])}l.sort(function(a,b){return a[1]-b[1]});
  l.forEach(function(q){var u=P(q[0],q[1],0),o=P(q[0],q[1],.085),d=Q*.019;X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(u[0]+Q*.018,u[1]+Q*.018,d*1.3,d*1.1,0,0,7);X.fill();
    X.lineCap='round';X.lineWidth=d*2;X.strokeStyle='#7a4a12';X.beginPath();X.moveTo(u[0],u[1]);X.lineTo(o[0],o[1]);X.stroke();X.lineWidth=d*.8;X.strokeStyle='#ffe9a8';X.beginPath();X.moveTo(u[0]-d*.35,u[1]);X.lineTo(o[0]-d*.35,o[1]);X.stroke();
    X.fillStyle='#fff6d8';X.beginPath();X.ellipse(o[0],o[1],d*1.25,d*1.25*Math.max(.6,S),0,0,7);X.fill();X.strokeStyle='#8a5616';X.lineWidth=Math.max(.5,d*.2);X.stroke()});
  /* Nabe als Kuppel */
  oval(.245,-.01);X.fillStyle='rgba(0,0,0,.45)';X.fill();for(i=0;i<=8;i++){oval(.215,.1*i/8);X.fillStyle=lin(X,mx-Q*.2,0,mx+Q*.2,0,['#5a3308','#ffe9a8','#b97c22','#6b3b0c']);X.fill()}
  flach(.1,w,function(){X.drawImage(B.nabe,-.215,-.215,.43,.43)});
  X.fillStyle='rgba(255,255,255,.28)';p=P(-.06,-.09,.1);X.beginPath();X.ellipse(p[0],p[1],Q*.075,Q*.035*S,-.4,0,7);X.fill();
  /* Zeiger: sitzt am Rahmen, seine Spitze greift zwischen die Stifte */
  function zeiger(h,f){p=P(0,-1.1,h);X.save();X.translate(p[0],p[1]);X.scale(Q,Q*Math.max(.62,S));X.rotate(-z.bieg*.42);X.beginPath();X.moveTo(0,.235);X.lineTo(-.085,.02);X.arc(0,-.01,.09,2.8,.34);X.closePath();f();X.restore()}
  zeiger(0,function(){X.translate(.03,.03);X.fillStyle='rgba(0,0,0,.42)';X.fill()});
  for(i=0;i<5;i++)zeiger(.055+i*.012,function(){X.fillStyle='#7a4a12';X.fill()});
  zeiger(.12,function(){X.fillStyle=lin(X,-.09,0,.09,0,['#fff6cf','#f2c65a','#b87a22']);X.fill();X.strokeStyle='#6b3406';X.lineWidth=.008;X.stroke();var r=X.createRadialGradient(-.02,-.035,.004,0,-.01,.055);r.addColorStop(0,'#ffb0b6');r.addColorStop(.4,'#d4213f');r.addColorStop(1,'#6a0a1c');X.beginPath();X.arc(0,-.01,.052,0,7);X.fillStyle=r;X.fill();X.stroke()});
}
var API={mass:mass,bild:bild,fertig:null};return API;
};
