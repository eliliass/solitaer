/* Roulette als echte Simulation: eine Kugel mit Schwerkraft, Fliehkraft, Reibung und Stößen in einem gekippten Kessel,
   dessen Scheibe sich gegen sie dreht. Hier wird nur gerechnet, gezeichnet wird in roulette.html.

   Maße: 1 Einheit = 2,4 mm, Zeit in Sekunden, Winkel in rad im Uhrzeigersinn. r = Abstand der Kugelmitte zur Achse, z = ihre Höhe.
   Fairness: Alle 37 Fächer sind gleich gebaut. Dreht man die Scheibe vor dem Wurf um ein Fach weiter, läuft exakt derselbe Wurf
   ab und die Kugel landet ein Fach weiter. Wird die Startstellung der Scheibe gleichmäßig ausgelost, ist darum jede Zahl
   exakt gleich wahrscheinlich, egal wie geworfen wird. */
var RoPhysik=(function(){
var R=6.8,G=Math.PI*2/37,TAU=Math.PI*2,g=4087,BAHN=184,NEIG=.27,RING=.24,RAUTE=164;
/* Kessel im Schnitt: Bahn und Hang stehen fest, ab 151 nach innen dreht sich alles */
function boden(r){return r>151?(r-151)*NEIG:r>119?-1-(151-r)*RING:r>88?-18.5+Math.abs(r-102)*.07:-13+(88-r)*.42}
function hang(r){return r>151?NEIG:r>119?RING:r>102?.07:r>88?-.07:-.42}
function steg(r){return boden(Math.max(88.01,Math.min(119,r)))+4.5}
var NACH=20;/* so langsam läuft die Scheibe aus */
function scheibe(w,t){return w*NACH*(1-Math.exp(-t/NACH))}

/* o: wurf (Startgeschwindigkeit, rad/s), dreh (der Scheibe), seite 1 oder -1, winkel (Start der Kugel), z() Zufall für die Reibung */
function rechne(o){
  var dt=1/1500,s=o.seite,th=o.winkel||0,r=BAHN,z=boden(r)+R,vr=0,vt=o.wurf*s*r,vz=0,t=0,w0=-s*o.dreh,a=.36*(.9+.2*o.z()),b=.03*(.9+.2*o.z()),
    F=[],E=[],k=0,fall=0,rein=0,ruhe=0,letzt={},wechsel=-1,vor=null;
  function merk(art,st){if(st<22||t-(letzt[art]||-1)<.03)return;letzt[art]=t;E.push({t:t,a:art,s:st})}
  /* Stoß gegen etwas, das sich mit vu (quer) bewegt. n zeigt von dort zur Kugel */
  function stoss(nr,nt,nz,tief,e,mu,vu,art){
    var ut=vt-vu,vn=vr*nr+ut*nt+vz*nz;r+=nr*tief;th+=nt*tief/r;z+=nz*tief;if(vn>=0)return;
    var rollt=vn>-28;if(rollt)e=0;var j=-(1+e)*vn,tr=vr-vn*nr,tt=ut-vn*nt,tz=vz-vn*nz,q=Math.sqrt(tr*tr+tt*tt+tz*tz),m=q&&!rollt?Math.min(mu*j/q,2/7):0;
    vr+=j*nr-tr*m;vt+=j*nt-tt*m;vz+=j*nz-tz*m;if(e)merk(art,-vn);
  }
  for(;t<26;t+=dt){
    var w=w0*Math.exp(-t/NACH),rot=scheibe(w0,t),vu=r<151?w*r:0;
    if(k++%12===0){F.push(th,r,z,rot);if(r<119){var fa=Math.round((th-rot)/G);if(fa!==vor){wechsel++;vor=fa}}}
    /* Fliehkraft und Drehimpuls in Polarkoordinaten, dazu Schwerkraft */
    var cr=vt*vt/r,ct=-vr*vt/r;vr+=cr*dt;vt+=ct*dt;vz-=g*dt;
    r+=vr*dt;th+=vt/r*dt;z+=vz*dt;
    /* Außenwand: Hier läuft die Kugel, solange sie schnell genug ist. Reibung und Luft bremsen sie. */
    if(r>=BAHN){if(vr>0)vr=vr>40?-.3*vr:0;r=BAHN;var om=Math.abs(vt/r),br=(a+b*om*om)*r*dt;vt-=Math.sign(vt)*Math.min(Math.abs(vt),br)}
    else if(!fall&&r<BAHN-7)fall=t;
    /* Rauten am Hang */
    if(r>145&&r<BAHN-.5){
      var grad=th/TAU*8-.5,i=Math.round(grad),d=(grad-i)*TAU/8,x=r*Math.sin(d),y=r*Math.cos(d)-RAUTE;i=((i%2)+2)%2;
      if(Math.abs(x)<17&&Math.abs(y)<17){
        var A=i?9:4.5,B=i?4.5:9,best=1e9,px=0,py=0;
        for(var q=0;q<4;q++){var x1=q===0?A:q===2?-A:0,y1=q===1?B:q===3?-B:0,x2=q===3?A:q===1?-A:0,y2=q===0?B:q===2?-B:0,dx=x2-x1,dy=y2-y1,u=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy))),ex=x1+u*dx,ey=y1+u*dy,l=(x-ex)*(x-ex)+(y-ey)*(y-ey);if(l<best){best=l;px=ex;py=ey}}
        var oben=boden(r)+3,zz=z>oben?z-oben:0,D=Math.sqrt(best+zz*zz);
        if(D<R&&D>1e-6){var n1=(y-py)/D,n2=(x-px)/D,n3=zz/D+.6,L=Math.sqrt(n1*n1+n2*n2+n3*n3);stoss(n1/L,n2/L,n3/L,R-D,.7,.06,0,'raute')}
      }
    }
    /* Boden: Hang, Zahlenkranz, Fach oder Mittelkegel */
    vu=r<151?w*r:0;var h=boden(r),n=hang(r),L2=Math.sqrt(1+n*n);
    if(z-R<h&&!(r>88&&r<119&&z-R<h-6)){
      stoss(-n/L2,0,1/L2,(h+R-z)/L2,r>151?.3:.68,.2,vu,'boden');
      var ut=vt-vu,sp=Math.sqrt(ut*ut+vr*vr),ro=r>151?50:r>119?140:r>88?170:120;if(sp>.01){var f=Math.min(1,ro*dt/sp);vt-=ut*f;if(r<119)vr-=vr*f*.6}
    }
    if(r<126&&r>80){
      /* Kante außen und Wand innen am Fach */
      if(z<boden(119.01)+R&&r>119-R&&r<119+1){var k1=boden(119.01),dz=Math.max(0,z-k1),dr=r-119,dd=Math.sqrt(dr*dr+dz*dz)||1;if(dd<R)stoss(Math.min(dr,-.01)/dd,0,dz/dd,R-dd,.4,.15,vu,'boden')}
      if(r<88+R&&r>=88){var d3=Math.max(0,z+13),d4=Math.sqrt((r-88)*(r-88)+d3*d3)||1;if(d4<R)stoss((r-88)/d4,0,d3/d4,R-d4,.4,.15,vu,'boden')}
      /* Stege zwischen den Fächern: nächster Punkt der Oberkante oder der Seite */
      var ph=(th-rot)/G-.5,i0=Math.floor(ph);
      for(i=i0;i<=i0+1;i++){
        var da=(ph-i)*G,tq=r*da,rc=Math.max(88,Math.min(119,r)),zt=steg(rc),e3=z>zt?z-zt:0,e1=r-rc,DD=Math.sqrt(tq*tq+e1*e1+e3*e3);
        if(DD<R+.5&&DD>1e-6)stoss(e1/DD,tq/DD,e3/DD,R+.5-DD,.75,.04,vu,'steg');
      }
      if(!rein&&r<119)rein=t;
    }
    /* liegt still im Fach */
    vu=w*r;if(r>88&&r<119&&z<boden(r)+R+1&&Math.abs(vt-vu)<16&&Math.abs(vr)<10&&Math.abs(vz)<22){ruhe+=dt;if(ruhe>.22)break}else ruhe=0;
  }
  var fach=((Math.round((th-rot)/G)%37)+37)%37;F.push(th,r,z,rot);
  return{f:new Float32Array(F),hz:125,T:t,fall:fall,rein:rein,fach:fach,wechsel:wechsel,lage:(th-rot)-Math.round((th-rot)/G)*G,rEnde:r,w0:w0,e:E,ok:t<25&&rein>0};
}
/* Würfe, die zu lang oder zu kurz dauern, werden neu geworfen. Das hängt nicht von der Zahl ab und bleibt darum fair. */
function wurf(o){for(var i=0;i<60;i++){var q={wurf:o.wurf*(.97+.06*o.z()),dreh:1.7+.6*o.z(),seite:o.seite,winkel:o.winkel||0,z:o.z},e=rechne(q);if(e.ok&&e.T<(o.max||15)&&e.T-e.rein>(o.streu||1)&&e.wechsel>2)break}return e}
return{rechne:rechne,wurf:wurf,boden:boden,steg:steg,scheibe:scheibe,R:R,G:G,BAHN:BAHN,RAUTE:RAUTE,NACH:NACH};
})();
if(typeof module!=='undefined')module.exports=RoPhysik;
