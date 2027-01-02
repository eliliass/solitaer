/* Kugelfall mit echter Physik: Schwerkraft, Stöße an runden Nägeln, Reibung und Drall.
   Ob es an jedem Nagel links oder rechts weitergeht, ist vorher fair ausgelost (KU.neu). Gerechnet wird Reihe für Reihe:
   Jeder Nagel ist ein wenig rau, und von mehreren Abprallern zählt der, der in die ausgeloste Lücke fällt.
   1 = Abstand zweier Nägel, e = Abstand zweier Reihen, y nach unten, Reihe r liegt auf y = r·e. */
var KugelPhysik=(function(){
var G=74,KR=.27,NR=.115,DT=1/360,OBEN=-1.9;
function kopie(s){return{x:s.x,y:s.y,vx:s.vx,vy:s.vy,o:s.o,w:s.w,t:s.t}}
/* von Reihe r-1 bis unter Reihe r fallen; gibt Bahn und Treffer zurück */
function stueck(s,r,e,R,fach){
  var b=[],tr=[],ende=r<R?r*e+.2:(R-1)*e+1.35,i,q,n=0;
  while(s.y<ende&&n++<700){
    s.vy+=G*DT;s.vx*=.9994;s.x+=s.vx*DT;s.y+=s.vy*DT;s.w+=s.o*DT;s.t+=DT;
    for(q=Math.max(0,r-1);q<=Math.min(R-1,r);q++){
      var dy=s.y-q*e;if(Math.abs(dy)>KR+NR)continue;
      i=Math.round(s.x+(q+2)/2);if(i<0||i>q+2)continue;
      var dx=s.x-(i-(q+2)/2),d=Math.hypot(dx,dy);if(d>=KR+NR||!d)continue;
      var nx=dx/d,ny=dy/d;s.x+=nx*(KR+NR-d);s.y+=ny*(KR+NR-d);
      var ra=(Math.random()-.5)*.55,c=Math.cos(ra),z=Math.sin(ra),mx=nx*c-ny*z,my=nx*z+ny*c,vn=s.vx*mx+s.vy*my;if(vn>=0){mx=nx;my=ny;vn=s.vx*mx+s.vy*my;if(vn>=0)continue}
      var st=vn<-2.4?.42+Math.random()*.16:.2,tx=-my,ty=mx,vt=s.vx*tx+s.vy*ty+s.o*KR,j=-vt*.22;
      s.vx+=-(1+st)*vn*mx+j*tx;s.vy+=-(1+st)*vn*my+j*ty;s.o+=j*2.5/KR*.5;
      if(-vn>1.5)tr.push({t:s.t,r:q,i:i,v:Math.min(1,-vn/11)});
    }
    /* unter der letzten Reihe: Trennwände der Fächer */
    if(r===R&&s.y>(R-1)*e+.22){var li=fach-(R+1)/2+KR+.05,re=li+1-2*KR-.1;if(s.x<li){s.x=li;if(s.vx<0){if(s.vx<-2)tr.push({t:s.t,r:-1,i:0,v:.3});s.vx*=-.4}}else if(s.x>re){s.x=re;if(s.vx>0){if(s.vx>2)tr.push({t:s.t,r:-1,i:0,v:.3});s.vx*=-.4}}}
    if(n%3===0)b.push([s.x,s.y,s.w,s.t]);
  }
  return n>=700?null:{s:s,b:b,tr:tr};
}
function einer(w,e){
  var R=w.length,an=[{x:(Math.random()-.5)*.16,y:OBEN,vx:(Math.random()-.5)*.3,vy:1,o:(Math.random()-.5)*6,w:Math.random()*6,t:0}],teil=[],r=0,ver=0,l=0;
  var summe=[0];w.forEach(function(x,i){summe[i+1]=summe[i]+x});
  while(r<=R){
    var ok=null;for(var v=0;v<24&&!ok;v++){
      var g=stueck(kopie(an[r]),r,e,R,summe[R]);if(!g)continue;
      var q=Math.min(r,R-1),lu=g.s.x+(q+2)/2,z=summe[q+1];if(lu>z+.12&&lu<z+.88)ok=g;
    }
    if(ok){teil[r]=ok;an[r+1]=ok.s;r++}else{if(++ver>150)return null;r=Math.max(0,r-1-(ver%3))}
  }
  var b=[],tr=[];teil.forEach(function(t){b=b.concat(t.b);tr=tr.concat(t.tr)});
  return{b:b,tr:tr,t:an[R+1].t,f:summe[R]};
}
/* mehrere Würfe rechnen und einen nehmen, der nicht ewig auf den Nägeln tanzt */
function wurf(w,e){var gut=null,t0=Date.now();for(var i=0;i<14;i++){var k=einer(w,e);if(k&&(!gut||k.t<gut.t))gut=k;if(gut&&(gut.t<3.3||Date.now()-t0>12))break}return gut||gerade(w,e)}
/* Notweg, falls gar keine Bahn passt: von Lücke zu Lücke */
function gerade(w,e){var x=0,t=0,b=[[0,OBEN,0,0]];w.forEach(function(r,i){b.push([x,i*e-KR-NR,i,t+=i?.16:.3]);x+=r-.5;b.push([x,(i+.5)*e,i+.5,t+=.08])});b.push([x,(w.length-1)*e+1.35,w.length,t+=.15]);return{b:b,tr:[],t:t,f:0}}
return{wurf:wurf,KR:KR,NR:NR,OBEN:OBEN};
})();
if(typeof module!=='undefined')module.exports=KugelPhysik;
