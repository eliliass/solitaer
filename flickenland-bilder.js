/* Flickenland: alle Zeichnungen. Jedes Plättchen wird mit seinem Platz auf der Karte gemalt: Wiese, Bäume und Wellen
   hängen an Kartenkoordinaten, darum laufen Nachbarn ohne Naht ineinander. Licht immer von links oben. */
/* Diese Datei läuft auch als eigener Faden: dort wird gemalt, damit beim Legen kein Bild ausfällt */
if(typeof document==='undefined'&&typeof importScripts==='function')importScripts('flickenland-regeln.js'+(/[?&]r=([^&]*)/.exec(location.search)||['',''])[1]);
var FLIBILD=(function(){
  var allein=typeof document==='undefined',HIER=allein?'':document.currentScript&&document.currentScript.getAttribute('src');
  var R=REGELN,N=256,RAND=.15,G=104,SCHRITT=(1+2*RAND)/G;
  function hash(x,y,s){var h=(x*374761393+y*668265263+(s||0)*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
  function wert(x,y,s){
    var i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
    var p=hash(i,j,s),q=hash(i+1,j,s),r=hash(i,j+1,s),t=hash(i+1,j+1,s);
    return p+(q-p)*a+(r-p+(p-q+t-r)*a)*b;
  }
  function leinwand(w,h){if(allein)return new OffscreenCanvas(w,h||w);var c=document.createElement('canvas');c.width=w;c.height=h||w;return c}
  /* Punkt aus der Nord-Lage auf die Kante d drehen */
  function dreh(d,u,v){return d===0?[u,v]:d===1?[1-v,u]:d===2?[1-u,1-v]:[v,1-u]}
  function bez(l,a,b,c,d){for(var i=1;i<=12;i++){var t=i/12,s=1-t;l.push([s*s*s*a[0]+3*s*s*t*b[0]+3*s*t*t*c[0]+t*t*t*d[0],s*s*s*a[1]+3*s*s*t*b[1]+3*s*t*t*c[1]+t*t*t*d[1]])}}
  /* Umriss eines Waldes oder Sees, der die Kanten kanten (Weltrichtungen) berührt */
  function umriss(art,kanten){
    var a=art==='W'?.13:.19,H=art==='W'?[0,.1,.3,.52,.42]:[0,.17,.3,.55,.42],l=[],i,k=kanten.slice().sort();
    for(i=0;i<k.length;i++){
      var e=k[i],n=k[(i+1)%k.length],luecke=(n-e+4)%4||4;
      l.push(dreh(e,a,-.35),dreh(e,1-a,-.35));
      var P=dreh(e,1-a,0),Q=dreh(n,a,0);l.push(P);
      if(luecke===2){
        /* gegenüber: mit Taille in der Mitte */
        var w=art==='W'?.09:.06,M=dreh(e,1-a-w,.5);
        bez(l,P,dreh(e,1-a,.2),dreh(e,1-a-w,.3),M);bez(l,M,dreh(e,1-a-w,.7),dreh(e,1-a,.8),Q);
      }else{var h=H[luecke];bez(l,P,dreh(e,1-a,h),dreh(n,a,h),Q)}
    }
    return l;
  }
  /* vorzeichenbehafteter Abstand zum Umriss auf einem Raster, innen negativ */
  function feld(polys,wx,wy){
    var F=new Float32Array((G+1)*(G+1)),i,j,p,k;
    for(j=0;j<=G;j++)for(i=0;i<=G;i++){
      var u=-RAND+i*SCHRITT,v=-RAND+j*SCHRITT,best=1;
      for(p=0;p<polys.length;p++){
        var l=polys[p],d=1e9,innen=false,n=l.length,a=l[n-1];
        for(k=0;k<n;k++){
          var b=l[k],ex=b[0]-a[0],ey=b[1]-a[1],px=u-a[0],py=v-a[1],ee=ex*ex+ey*ey,t=ee?Math.max(0,Math.min(1,(px*ex+py*ey)/ee)):0,qx=px-ex*t,qy=py-ey*t,q=qx*qx+qy*qy;
          if(q<d)d=q;
          if((a[1]>v)!==(b[1]>v)&&u<a[0]+ex*(v-a[1])/ey)innen=!innen;
          a=b;
        }
        d=Math.sqrt(d);if(innen)d=-d;if(d<best)best=d;
      }
      /* Ufer und Waldrand leicht ausgefranst, an den Plättchenkanten aber genau */
      var rand=Math.max(0,Math.min(1,Math.min(u,v,1-u,1-v)/.14));
      F[j*(G+1)+i]=best+rand*((wert((wx+u)*9,(wy+v)*9,5)-.5)*.07+(wert((wx+u)*23,(wy+v)*23,6)-.5)*.022);
    }
    return F;
  }
  function lies(F,u,v){
    var x=(u+RAND)/SCHRITT,y=(v+RAND)/SCHRITT;x=x<0?0:x>G-.001?G-.001:x;y=y<0?0:y>G-.001?G-.001:y;
    var i=x|0,j=y|0,a=x-i,b=y-j,o=j*(G+1)+i,p=F[o]+(F[o+1]-F[o])*a,q=F[o+G+1]+(F[o+G+2]-F[o+G+1])*a;
    return p+(q-p)*b;
  }
  /* ---------- Gleise ---------- */
  function teile(typ,rot){return R.TYPEN[typ].s.map(function(s){return{a:s.a,plus:s.plus,k:s.k.map(function(e){return(e+rot)%4})}})}
  function bahnhofOrt(T){
    var bahn=T.filter(function(s){return s.a==='B'}),einzel=bahn.filter(function(s){return s.k.length===1});
    if(!einzel.length)return null;
    if(einzel.length>1||bahn.length>einzel.length)return[.5,.5];
    var mitte=T.some(function(s){return(s.a==='W'||s.a==='S')&&s.k.length>1&&s.k.length+1>=3});
    var gegen=T.some(function(s){return(s.a==='W'||s.a==='S')&&s.k.length===2&&(s.k[0]+s.k[1])%2===0});
    return dreh(einzel[0].k[0],.5,mitte||gegen?.27:.44);
  }
  function gleisWege(T){
    var ort=bahnhofOrt(T);
    return T.map(function(s){
      if(s.a!=='B')return null;
      var l=[],i,a=s.k[0],b=s.k[1],P=dreh(a,.5,0);
      if(s.k.length===1){for(i=0;i<=24;i++){var t=i/24,c=dreh(a,.5,.22);l.push([(1-t)*(1-t)*P[0]+2*t*(1-t)*c[0]+t*t*ort[0],(1-t)*(1-t)*P[1]+2*t*(1-t)*c[1]+t*t*ort[1]])}}
      else{var Q=dreh(b,.5,0),c1=dreh(a,.5,.28),c2=dreh(b,.5,.28);l.push(P);bez(l,P,c1,c2,Q);if((b-a+4)%2){l=[P];for(i=1;i<=24;i++){var w=i/24*Math.PI/2,ecke=ecke_(a,b),x0=P[0]-ecke[0],y0=P[1]-ecke[1],x1=Q[0]-ecke[0],y1=Q[1]-ecke[1];l.push([ecke[0]+x0*Math.cos(w)+x1*Math.sin(w),ecke[1]+y0*Math.cos(w)+y1*Math.sin(w)])}}}
      return l;
    });
  }
  function ecke_(a,b){var A=dreh(a,.5,0),B=dreh(b,.5,0);return[A[0]+B[0]-.5,A[1]+B[1]-.5]}
  /* gleichmäßige Punkte entlang eines Weges: erster nach start, dann alle abstand */
  function entlang(l,start,abstand){
    var out=[],rest=start,i;
    for(i=1;i<l.length;i++){
      var a=l[i-1],b=l[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),s=rest;if(!len)continue;
      while(s<=len){out.push([a[0]+dx*s/len,a[1]+dy*s/len,dx/len,dy/len]);s+=abstand}
      rest=s-len;
    }
    return out;
  }
  function abstandWeg(wege,u,v){
    var d=9;wege.forEach(function(l){if(l)for(var i=0;i<l.length;i++){var q=Math.hypot(l[i][0]-u,l[i][1]-v);if(q<d)d=q}});return d;
  }
  function linie(x,l,versatz){
    x.beginPath();
    for(var i=0;i<l.length;i++){
      var a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,o=versatz||0;
      x[i?'lineTo':'moveTo']((l[i][0]-dy/n*o)*N,(l[i][1]+dx/n*o)*N);
    }
  }
  function oval(x,u,v,rx,ry,f,w){x.fillStyle=f;x.beginPath();x.ellipse(u*N,v*N,rx*N,ry*N,w||0,0,7);x.fill()}
  function vieleck(x,f,p){x.fillStyle=f;x.beginPath();for(var i=0;i<p.length;i++)x[i?'lineTo':'moveTo'](p[i][0]*N,p[i][1]*N);x.closePath();x.fill()}
  function verlauf(x,u0,v0,u1,v1,stops){var g=x.createLinearGradient(u0*N,v0*N,u1*N,v1*N);stops.forEach(function(s,i){g.addColorStop(i/(stops.length-1),s)});return g}
  function rahmen(x,f,u,v,w,h,r){x.fillStyle=f;x.beginPath();if(x.roundRect)x.roundRect(u*N,v*N,w*N,h*N,r*N);else x.rect(u*N,v*N,w*N,h*N);x.fill()}
  /* ---------- Bäume als fertige Bildchen ---------- */
  var BAUM=null;
  function baeume(){
    if(BAUM)return BAUM;
    var farben=[['#8cc45a','#3f7d33','#1f4a24'],['#a5c94f','#55822c','#2b4a1c'],['#6fae62','#2e6b3c','#173d29'],['#4f9457','#245a38','#0f3224'],['#77a94a','#346a2c','#1a3d1c']];
    return BAUM=farben.map(function(f,n){
      var c=leinwand(64),x=c.getContext('2d'),g;
      x.fillStyle='rgba(10,30,12,.42)';x.beginPath();x.ellipse(37,41,21,15,.5,0,7);x.fill();
      if(n>=2&&n<4){
        /* Tanne: drei Kränze */
        [[27,25],[24,19],[19,13]].forEach(function(s,i){
          var cx=30-i*1.5,cy=31-i*4;x.beginPath();
          for(var k=0;k<16;k++){var w=k/16*Math.PI*2,r=(k%2?.66:1)*s[0]*.8;x[k?'lineTo':'moveTo'](cx+Math.cos(w)*r,cy+Math.sin(w)*r*.92)}
          x.closePath();g=x.createRadialGradient(cx-7,cy-8,1,cx,cy,s[0]*.9);g.addColorStop(0,i===2?f[0]:f[1]);g.addColorStop(1,f[2]);x.fillStyle=g;x.fill();
        });
      }else{
        [[22,32,13],[38,30,14],[31,39,13],[29,22,14],[31,30,16]].forEach(function(k){
          g=x.createRadialGradient(k[0]-k[2]*.45,k[1]-k[2]*.5,1,k[0],k[1],k[2]);g.addColorStop(0,f[0]);g.addColorStop(.55,f[1]);g.addColorStop(1,f[2]);
          x.fillStyle=g;x.beginPath();x.arc(k[0],k[1],k[2],0,7);x.fill();
        });
        x.fillStyle='rgba(235,255,190,.35)';[[24,19],[31,17],[19,27],[34,24]].forEach(function(p){x.beginPath();x.arc(p[0],p[1],1.8,0,7);x.fill()});
      }
      return c;
    });
  }
  function busch(x,u,v,s,n){x.drawImage(baeume()[n],(u-s/2)*N,(v-s/2)*N,s*N,s*N)}
  /* ---------- Boden ---------- */
  function wiese(x,wx,wy){
    var d=x.createImageData(N,N),p=d.data,i,j,o=0;
    for(j=0;j<N;j++)for(i=0;i<N;i++,o+=4){
      var X=wx+i/N,Y=wy+j/N,a=wert(X*3.1,Y*3.1,1),b=wert(X*11,Y*11,2),k=hash(Math.round(X*N),Math.round(Y*N),3);
      var t=(a-.5)*1.3+(b-.5)*.7,g=(k-.5)*16+(k>.985?22:0);
      p[o]=112+t*44+g;p[o+1]=150+t*34+g;p[o+2]=66+t*12+g*.5;p[o+3]=255;
    }
    x.putImageData(d,0,0);
    /* Blumentupfer */
    var S=.09,gx,gy;
    for(gy=Math.floor(wy/S);gy<=(wy+1)/S;gy++)for(gx=Math.floor(wx/S);gx<=(wx+1)/S;gx++){
      var h=hash(gx,gy,9);if(h>.3)continue;
      var u=(gx+hash(gx,gy,10))*S-wx,v=(gy+hash(gx,gy,11))*S-wy;
      oval(x,u,v,.0065,.0065,h<.08?'#f6efd0':h<.14?'#f2c94e':h<.18?'#e58a9c':'rgba(70,108,40,.55)');
    }
  }
  var ACKER=[['#dfb84e','#f6dc85','#a67c28'],['#b07c4a','#cf9d66','#70472a'],['#cdc557','#ece589','#8a8a2e'],['#93ae44','#bbd26b','#5c7a28'],['#d89b45','#f0c270','#96602a']];
  /* Acker an Kante d: ein Flicken mit Furchen, die senkrecht zur Kante laufen */
  function acker(x,d,wx,wy){
    var mx=Math.round((wx+.5+R.DX[d]*.5)*2),my=Math.round((wy+.5+R.DY[d]*.5)*2),n=Math.floor(hash(mx,my,21)*ACKER.length),f=ACKER[n];
    var P=function(u,v){return dreh(d,u,v)},z=function(i){return hash(wx*4+d,wy,70+i)};
    /* jeder Flicken ist anders zugeschnitten */
    var a=[.53+z(0)*.2,.3+z(1)*.14],b=[.27+z(2)*.2,.3+z(3)*.14],form=[P(.06,0),P(.94,0),P(.8+z(4)*.13,.13+z(5)*.07),P(a[0],a[1]),P(b[0],b[1]),P(.07+z(6)*.13,.13+z(7)*.07)];
    function pfad(){x.beginPath();form.forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0]*N,p[1]*N)});x.closePath()}
    x.save();x.shadowColor='rgba(30,40,10,.5)';x.shadowBlur=N*.022;x.shadowOffsetX=N*.009;x.shadowOffsetY=N*.013;vieleck(x,f[0],form);x.restore();
    x.save();pfad();x.clip();
    for(var k=-7;k<=7;k++){
      var u=.5+k*.069,A=P(u,-.02),B=P(u,.5);
      x.lineCap='butt';x.lineWidth=N*.027;x.strokeStyle=f[2];x.globalAlpha=.45;x.beginPath();x.moveTo(A[0]*N,A[1]*N);x.lineTo(B[0]*N,B[1]*N);x.stroke();
      A=P(u-.017,-.02);B=P(u-.017,.5);x.lineWidth=N*.011;x.strokeStyle=f[1];x.globalAlpha=.85;x.beginPath();x.moveTo(A[0]*N,A[1]*N);x.lineTo(B[0]*N,B[1]*N);x.stroke();
      if(n===2||n===3)for(var v=.03;v<.45;v+=.05){var q=P(u,v+(k&1)*.02);oval(x,q[0],q[1],.012,.012,n===2?'#f3dc4a':'#587d22')}
    }
    /* Licht fällt von links oben auf den Flicken */
    x.globalAlpha=1;x.fillStyle=verlauf(x,0,0,1,1,['rgba(255,248,210,.22)','rgba(255,248,210,0)','rgba(60,35,0,.2)']);x.fillRect(0,0,N,N);
    x.restore();
    /* Naht: helle Stiche knapp innerhalb der inneren Ränder */
    x.save();pfad();x.clip();x.strokeStyle='rgba(255,246,214,.75)';x.lineWidth=N*.009;x.lineCap='round';x.setLineDash([N*.022,N*.022]);
    x.beginPath();var c=P(.5,.14);form.slice(1).concat([form[0]]).forEach(function(p,i){x[i?'lineTo':'moveTo']((p[0]+(c[0]-p[0])*.11)*N,(p[1]+(c[1]-p[1])*.11)*N)});x.stroke();x.restore();
    var h=hash(mx,my,22),i;
    if(h<.24){var q=P(.34+h,.15);heu(x,q[0],q[1])}
    else if(z(8)<.4)for(i=0;i<4;i++){var t=(i+.5)/4,q2=P(b[0]+(a[0]-b[0])*t,b[1]+(a[1]-b[1])*t+.015);busch(x,q2[0],q2[1],.085,[0,1,4][i%3])}
  }
  function heu(x,u,v){
    oval(x,u+.02,v+.028,.055,.03,'rgba(40,30,0,.35)');
    var g=x.createRadialGradient((u-.02)*N,(v-.02)*N,1,u*N,v*N,.055*N);g.addColorStop(0,'#ffeaa0');g.addColorStop(1,'#b98b2c');oval(x,u,v,.047,.042,g);
    x.strokeStyle='rgba(120,80,20,.6)';x.lineWidth=N*.006;x.beginPath();x.arc(u*N,v*N,.022*N,.4,5.2);x.stroke();
  }
  /* ---------- Wald und Wasser Bildpunkt für Bildpunkt ---------- */
  function gelaende(x,W,S,wx,wy){
    var d=x.getImageData(0,0,N,N),p=d.data,i,j,o=0;
    function misch(r,g,b,a){p[o]+=(r-p[o])*a;p[o+1]+=(g-p[o+1])*a;p[o+2]+=(b-p[o+2])*a}
    for(j=0;j<N;j++)for(i=0;i<N;i++,o+=4){
      var u=(i+.5)/N,v=(j+.5)/N,X=wx+u,Y=wy+v,a;
      if(W){
        a=lies(W,u,v);
        if(a<.045){
          var n=wert(X*17,Y*17,31),t=a<0?1:1-a/.045;
          if(lies(W,u-.03,v-.035)<0&&a>0)misch(20,42,18,.5);
          misch(46+n*34,86+n*36,38+n*16,t*t*.97);
        }
      }
      if(S){
        a=lies(S,u,v);
        if(a<.06){
          if(a>.034)misch(70,98,42,(.06-a)/.026*.7);
          else if(a>0){var k=hash(Math.round(X*N),Math.round(Y*N),32)*22;misch(208+k,188+k,134+k,a>.026?(.034-a)/.008:1)}
          else{
            var tief=Math.min(1,-a/.2),w=Math.sin((Y*14+wert(X*5,Y*5,33)*5)*3.1416),r=112-92*tief,g=196-110*tief,b=200-64*tief;
            w=w>.86?(w-.86)*130:0;
            p[o]=r+w;p[o+1]=g+w;p[o+2]=b+w;
            if(lies(S,u-.028,v-.036)>0)misch(8,34,52,.5);
            if(a>-.013)misch(225,246,238,.75*(1+a/.013*.5));
            else if(lies(S,u+.026,v+.032)>.004)misch(190,235,232,.35);
          }
        }
      }
    }
    x.putImageData(d,0,0);
  }
  function wellen(x,S,wx,wy){
    var T=.17,gx,gy;x.lineCap='round';
    for(gy=Math.floor(wy/T);gy<=(wy+1)/T;gy++)for(gx=Math.floor(wx/T);gx<=(wx+1)/T;gx++){
      var u=(gx+hash(gx,gy,41)*.8)*T-wx,v=(gy+hash(gx,gy,42)*.8)*T-wy;if(lies(S,u,v)>-.075)continue;
      x.strokeStyle='rgba(235,252,255,.6)';x.lineWidth=N*.008;x.beginPath();x.arc(u*N,(v+.03)*N,.042*N,-2.1,-1.05);x.stroke();
      oval(x,u+.045,v+.028,.005,.005,'rgba(255,255,255,.8)');
    }
  }
  function wald(x,W,wege,frei,wx,wy){
    var T=.108,gx,gy,l=[],b=baeume();
    for(gy=Math.floor((wy-.12)/T);gy<=(wy+1.12)/T;gy++)for(gx=Math.floor((wx-.12)/T);gx<=(wx+1.12)/T;gx++){
      var u=(gx+hash(gx,gy,51)*.75+(gy&1)*.5)*T-wx,v=(gy+hash(gx,gy,52)*.75)*T-wy;
      if(u<-.13||u>1.13||v<-.13||v>1.13||lies(W,u,v)>-.028)continue;
      if(abstandWeg(wege,u,v)<.115)continue;
      if(frei.some(function(f){return Math.hypot(f[0]-u,(f[1]-v)*1.25)<f[2]}))continue;
      var tanne=wert((wx+u)*2.3,(wy+v)*2.3,53)>.53,h=hash(gx,gy,54);
      l.push([u,v,tanne?2+(h<.5?0:1):[0,1,4][Math.floor(h*3)],.125+hash(gx,gy,55)*.085]);
    }
    l.sort(function(a,c){return a[1]-c[1]});
    l.forEach(function(t){busch(x,t[0],t[1],t[3],t[2])});
  }
  /* ---------- Gleise, Bahnhof, Mühle, Reh, Boot ---------- */
  function gleis(x,l,S){
    x.lineCap='butt';x.lineJoin='round';
    var nass=S?l.filter(function(p){return lies(S,p[0],p[1])<.035}):[],bruecke=nass.length>1;
    if(bruecke){
      x.strokeStyle='rgba(6,24,40,.4)';x.lineWidth=N*.17;x.save();x.translate(N*.025,N*.035);linie(x,nass);x.stroke();x.restore();
    }
    x.strokeStyle='rgba(40,30,15,.4)';x.lineWidth=N*.142;linie(x,l);x.stroke();
    x.strokeStyle='#a39578';x.lineWidth=N*.122;x.stroke();x.strokeStyle='#bbae90';x.lineWidth=N*.09;x.stroke();
    if(bruecke){
      x.strokeStyle='#8a5a30';x.lineWidth=N*.17;linie(x,nass);x.stroke();x.strokeStyle='#b98a52';x.lineWidth=N*.14;x.stroke();
    }
    entlang(l,.0137,.0548).forEach(function(p){
      x.save();x.translate(p[0]*N,p[1]*N);x.rotate(Math.atan2(p[3],p[2]));
      x.fillStyle='rgba(30,18,8,.45)';x.fillRect(-N*.011,-N*.048+N*.006,N*.027,N*.104);
      x.fillStyle='#6b4527';x.fillRect(-N*.013,-N*.052,N*.026,N*.104);
      x.fillStyle='#96683d';x.fillRect(-N*.013,-N*.052,N*.009,N*.104);x.restore();
    });
    [-.03,.03].forEach(function(o){
      x.strokeStyle='rgba(20,14,10,.55)';x.lineWidth=N*.02;x.save();x.translate(N*.004,N*.007);linie(x,l,o);x.stroke();x.restore();
      x.strokeStyle='#59616b';x.lineWidth=N*.017;linie(x,l,o);x.stroke();x.strokeStyle='#e8edf2';x.lineWidth=N*.006;x.stroke();
    });
    if(bruecke)[-.083,.083].forEach(function(o){
      x.lineWidth=N*.018;x.strokeStyle='#5a3318';linie(x,nass,o);x.stroke();x.lineWidth=N*.007;x.strokeStyle='#e3b77e';x.stroke();
      nass.forEach(function(p,i){if(i%3)return;var a=nass[Math.max(0,i-1)],b=nass[Math.min(nass.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;oval(x,p[0]-dy/n*o,p[1]+dx/n*o,.014,.014,'#4a2a12')});
    });
  }
  function bahnhof(x,u,v){
    x.save();x.shadowColor='rgba(20,15,0,.5)';x.shadowBlur=N*.03;x.shadowOffsetX=N*.015;x.shadowOffsetY=N*.022;
    rahmen(x,'#c9bc9c',u-.18,v-.11,.36,.25,.025);x.restore();
    rahmen(x,'#ded3b6',u-.168,v-.1,.336,.228,.02);
    rahmen(x,'rgba(60,35,10,.35)',u-.115,v+.085,.27,.028,.008);
    rahmen(x,verlauf(x,u-.13,v,u+.13,v,['#fff3d4','#e6c98e']),u-.13,v-.015,.26,.11,.006);
    var i;for(i=0;i<4;i++){var X=u-.108+i*.062;if(i===1)continue;rahmen(x,'#4a6e8a',X,v+.018,.034,.042,.008);rahmen(x,'#cfe8f5',X+.004,v+.021,.012,.018,.002)}
    rahmen(x,'#6b3a1c',u-.046,v+.022,.038,.073,.012);
    /* Dach in zwei Flächen */
    vieleck(x,verlauf(x,u,v-.11,u,v-.01,['#ee7b58','#c4452f']),[[u-.155,v-.005],[u-.11,v-.085],[u+.11,v-.085],[u+.155,v-.005]]);
    vieleck(x,'#8c2c22',[[u-.155,v-.005],[u+.155,v-.005],[u+.15,v+.012],[u-.15,v+.012]]);
    x.strokeStyle='rgba(90,20,10,.4)';x.lineWidth=N*.004;for(i=1;i<4;i++){x.beginPath();x.moveTo((u-.11-i*.011)*N,(v-.085+i*.02)*N);x.lineTo((u+.11+i*.011)*N,(v-.085+i*.02)*N);x.stroke()}
    x.strokeStyle='#ffc2a0';x.lineWidth=N*.008;x.beginPath();x.moveTo((u-.11)*N,(v-.085)*N);x.lineTo((u+.11)*N,(v-.085)*N);x.stroke();
    vieleck(x,'#fff0cc',[[u-.042,v-.05],[u,v-.115],[u+.042,v-.05]]);
    oval(x,u,v-.066,.026,.026,'#7a2a1c');oval(x,u,v-.066,.019,.019,'#fffdf4');
    x.strokeStyle='#2a1a10';x.lineWidth=N*.005;x.beginPath();x.moveTo(u*N,(v-.081)*N);x.lineTo(u*N,(v-.066)*N);x.lineTo((u+.01)*N,(v-.062)*N);x.stroke();
  }
  function muehle(x,u,v){
    var i;
    oval(x,u,v+.04,.235,.2,'#b99f6d');oval(x,u,v+.03,.215,.18,'#cdb684');
    oval(x,u+.075,v+.11,.13,.065,'rgba(40,25,0,.4)',.35);
    vieleck(x,verlauf(x,u-.1,v,u+.1,v,['#fffaf0','#e9dcc0','#a8957a']),[[u-.105,v+.14],[u-.068,v-.09],[u+.068,v-.09],[u+.105,v+.14]]);
    x.strokeStyle='rgba(120,90,60,.3)';x.lineWidth=N*.004;for(i=0;i<4;i++){x.beginPath();x.moveTo((u-.098+i*.008)*N,(v+.1-i*.045)*N);x.lineTo((u+.098-i*.008)*N,(v+.1-i*.045)*N);x.stroke()}
    oval(x,u,v+.14,.105,.02,'#8b7558');
    rahmen(x,'#5d3419',u-.028,v+.075,.056,.075,.026);rahmen(x,'#8c5830',u-.02,v+.083,.018,.06,.008);
    oval(x,u+.015,v+.015,.02,.024,'#4a6e8a');oval(x,u+.01,v+.008,.007,.009,'#cfe8f5');
    vieleck(x,verlauf(x,u-.09,v-.1,u+.09,v-.08,['#d8573c','#a3332a','#6e1f1c']),[[u-.092,v-.082],[u,v-.19],[u+.092,v-.082],[u,v-.062]]);
  }
  function fluegel(){
    var c=leinwand(160),x=c.getContext('2d');x.translate(80,80);
    for(var k=0;k<4;k++){
      x.save();x.rotate(k*Math.PI/2+.35);
      x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=4;x.shadowOffsetX=4;x.shadowOffsetY=5;
      x.fillStyle='#fdf6e2';x.fillRect(3,-70,19,56);x.shadowColor='transparent';
      x.fillStyle='rgba(150,110,70,.25)';x.fillRect(13,-70,9,56);
      x.strokeStyle='#7b4b26';x.lineWidth=1.6;for(var i=0;i<6;i++){x.beginPath();x.moveTo(3,-70+i*11);x.lineTo(22,-70+i*11);x.stroke()}
      x.strokeRect(3,-70,19,56);x.fillStyle='#8a5530';x.fillRect(-2.5,-74,6,74);x.restore();
    }
    x.fillStyle='#4a2c16';x.beginPath();x.arc(0,0,8,0,7);x.fill();x.fillStyle='#f3c545';x.beginPath();x.arc(-1.5,-1.5,4,0,7);x.fill();
    return c;
  }
  function reh(x,u,v){
    x.save();x.translate(u*N,v*N);x.scale(N/256*1.12,N/256*1.12);
    function e(cx,cy,rx,ry,f,w){x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,w||0,0,7);x.fill()}
    e(0,4,36,27,'rgba(143,178,80,.95)');e(-3,1,27,19,'rgba(168,200,96,.8)');
    e(4,16,21,6,'rgba(30,40,0,.35)');
    x.strokeStyle='#6e4322';x.lineWidth=3.4;x.lineCap='round';[[-8,6],[-3,8],[8,8],[13,6]].forEach(function(p){x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]-1,p[1]+10);x.stroke()});
    var g=x.createLinearGradient(0,-10,0,12);g.addColorStop(0,'#e0a05c');g.addColorStop(1,'#9c5f2e');
    e(2,3,16,9.5,g);e(15,1,4,5,'#fbeed8');
    x.strokeStyle='#bd7d42';x.lineWidth=8;x.beginPath();x.moveTo(-9,1);x.lineTo(-15,-9);x.stroke();
    e(-17,-11,7.5,5.5,g,-.3);e(-23,-9,2,1.8,'#2a1608');e(-17,-13,1.4,1.4,'#1c0e04');e(-10,-16,3,6,'#c98a4c',.7);
    x.strokeStyle='#5b3a1e';x.lineWidth=2;x.beginPath();x.moveTo(-15,-15);x.lineTo(-17,-27);x.lineTo(-22,-30);x.moveTo(-16,-22);x.lineTo(-10,-28);x.stroke();
    [[2,-1],[7,1],[4,3]].forEach(function(p){e(p[0],p[1],1.4,1.4,'rgba(255,240,215,.85)')});
    x.restore();
  }
  function boot(x,u,v){
    x.save();x.translate(u*N,v*N);x.scale(N/256*1.15,N/256*1.15);
    x.strokeStyle='rgba(225,248,255,.6)';x.lineWidth=2.4;x.lineCap='round';[[-33,13,-20,16],[20,16,34,12],[-14,23,12,23]].forEach(function(l){x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke()});
    x.fillStyle='rgba(5,30,50,.4)';x.beginPath();x.ellipse(5,16,27,7,0,0,7);x.fill();
    var g=x.createLinearGradient(0,0,0,16);g.addColorStop(0,'#c5703a');g.addColorStop(1,'#70361a');
    x.fillStyle=g;x.beginPath();x.moveTo(-27,2);x.lineTo(27,2);x.quadraticCurveTo(21,17,5,17);x.lineTo(-8,17);x.quadraticCurveTo(-20,15,-27,2);x.fill();
    x.fillStyle='#f0c58a';x.fillRect(-27,0,54,4);
    x.strokeStyle='#5a3318';x.lineWidth=3;x.beginPath();x.moveTo(-1,0);x.lineTo(-1,-34);x.stroke();
    g=x.createLinearGradient(-2,0,24,0);g.addColorStop(0,'#fffef8');g.addColorStop(1,'#d9cfb8');
    x.fillStyle=g;x.beginPath();x.moveTo(1,-34);x.quadraticCurveTo(24,-20,23,-5);x.lineTo(1,-5);x.fill();
    x.fillStyle='#e8584a';x.beginPath();x.moveTo(-3,-31);x.quadraticCurveTo(-18,-16,-20,-6);x.lineTo(-3,-6);x.fill();
    x.restore();
  }
  /* ---------- Aufbau eines Plättchens: Formen und Anker ---------- */
  var FORM={},formZahl=0;
  function formen(typ,rot,wx,wy){
    var key=typ+'.'+rot+'.'+wx+'.'+wy;if(FORM[key])return FORM[key];
    if(++formZahl>260){FORM={};formZahl=1}
    var T=teile(typ,rot),W=T.filter(function(s){return s.a==='W'}),S=T.filter(function(s){return s.a==='S'});
    var f={T:T,wege:gleisWege(T),ort:bahnhofOrt(T),einzel:T.map(function(s){return s.a==='W'||s.a==='S'?feld([umriss(s.a,s.k)],wx,wy):null})};
    function vereint(art){
      var l=null;T.forEach(function(s,i){if(s.a!==art)return;var e=f.einzel[i];if(!l)l=e;else{var n=new Float32Array(l.length);for(var k=0;k<l.length;k++)n[k]=Math.min(l[k],e[k]);l=n}});return l;
    }
    f.W=vereint('W');f.S=vereint('S');
    /* Anker: dort sitzen Fähnchen, Reh und Boot */
    var anker=T.map(function(s,i){
      if(s.a==='M')return[.72,.66];
      if(s.a==='B'){var l=f.wege[i];return l[Math.round((l.length-1)*(s.k.length===1?.28:.5))].slice()}
      var best=0,p=[.5,.5],u,v;
      for(v=.14;v<=.861;v+=.03)for(u=.14;u<=.861;u+=.03){
        var d=-lies(f.einzel[i],u,v)-Math.hypot(u-.5,v-.5)*.02;
        d-=Math.max(0,.15-abstandWeg(f.wege,u,v))*.8;
        if(f.ort)d-=Math.max(0,.24-Math.hypot(u-f.ort[0],v-f.ort[1]))*.8;
        if(s.a==='W'&&f.S)d-=Math.max(0,-lies(f.S,u,v))*2;
        if(d>best){best=d;p=[u,v]}
      }
      return p;
    });
    /* nicht übereinander */
    for(var n=0;n<12;n++)for(var i=0;i<anker.length;i++)for(var j=i+1;j<anker.length;j++){
      var a=anker[i],b=anker[j],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
      if(d<.3){var s=(.3-d)/2/(d||1);if(!d){dx=.1;dy=.05}a[0]-=dx*s;a[1]-=dy*s;b[0]+=dx*s;b[1]+=dy*s;[a,b].forEach(function(q){q[0]=Math.max(.13,Math.min(.87,q[0]));q[1]=Math.max(.13,Math.min(.87,q[1]))})}
    }
    f.anker=anker;return FORM[key]=f;
  }
  var roh=null,rx=null;
  /* das ganze Plättchen auf die Leinwand c malen */
  function male(c,typ,rot,wx,wy){
    var b=FERTIG[typ+'.'+rot+'.'+wx+'.'+wy];if(b){c.width=c.height=N;c.getContext('2d').drawImage(b,0,0);return}
    malRoh(typ,rot,wx,wy);c.width=c.height=N;c.getContext('2d').drawImage(roh,0,0);
  }
  function malRoh(typ,rot,wx,wy){
    if(!roh){roh=leinwand(N);rx=roh.getContext('2d',{willReadFrequently:true})}
    var x=rx,f=formen(typ,rot,wx,wy),T=f.T,d,i;
    x.clearRect(0,0,N,N);
    wiese(x,wx,wy);
    var kanten=R.TYPEN[typ].p;
    for(d=0;d<4;d++)if(kanten[(d-rot+4)%4]==='A')acker(x,d,wx,wy);
    var muehlen=T.some(function(s){return s.a==='M'}),mitte=muehlen||f.ort||T.some(function(s){return s.k.length>1});
    if(!mitte){
      var h=hash(wx,wy,61);
      if(h<.3){busch(x,.46,.46,.17,0);busch(x,.57,.52,.14,1);busch(x,.47,.57,.12,4)}else if(h<.5){heu(x,.45,.47);heu(x,.57,.54)}else if(h<.75)schafe(x,.5,.5);else obst(x,.5,.5)
    }
    gelaende(x,f.W,f.S,wx,wy);
    if(f.S){wellen(x,f.S,wx,wy);ufer(x,f.S,f.wege,wx,wy)}
    var frei=[];
    T.forEach(function(s,i){if(s.a==='W'&&s.plus)frei.push([f.anker[i][0],f.anker[i][1],.165])});
    if(f.ort)frei.push([f.ort[0],f.ort[1],.24]);if(muehlen)frei.push([.5,.52,.27]);
    f.wege.forEach(function(l){if(l)gleis(x,l,f.S)});
    if(f.W)wald(x,f.W,f.wege,frei,wx,wy);
    T.forEach(function(s,i){var p=f.anker[i];if(s.plus){if(s.a==='W')reh(x,p[0],p[1]);else boot(x,p[0],p[1])}});
    if(f.ort)bahnhof(x,f.ort[0],f.ort[1]);
    if(muehlen)muehle(x,.5,.5);
    return f;
  }
  /* ---------- Malen im eigenen Faden ---------- */
  var FERTIG={},reihe=[],arbeiter=null,offen={},ohne=false;
  function helfer(){
    if(arbeiter||ohne)return arbeiter;
    try{
      if(allein||!window.OffscreenCanvas||!HIER)throw 0;
      var g=document.querySelector('script[src^="flickenland-regeln.js"]'),v=g?g.getAttribute('src').split('.js')[1]:'';
      arbeiter=new Worker(HIER+(HIER.indexOf('?')<0?'?':'&')+'r='+v);
      arbeiter.onmessage=function(e){
        var d=e.data,k=d.k,f=offen[k]||[];delete offen[k];
        if(d.b){if(!FORM[k]){if(++formZahl>260){FORM={};formZahl=1}FORM[k]=d.f}FERTIG[k]=d.b;reihe.push(k);if(reihe.length>12){var w=reihe.shift();if(FERTIG[w]){FERTIG[w].close();delete FERTIG[w]}}}
        f.forEach(function(x){x()});
      };
      arbeiter.onerror=function(){ohne=true;arbeiter=null;var o=offen;offen={};Object.keys(o).forEach(function(k){o[k].forEach(function(x){x()})})};
    }catch(e){ohne=true;arbeiter=null}
    return arbeiter;
  }
  /* liegt Plättchen a = [typ, rot, x, y] fertig da? */
  function da(a){return !!FERTIG[a.join('.')]}
  /* Plättchen malen lassen, dann() sobald es mit male() sofort da ist. Ohne eigenen Faden sofort */
  function hol(a,dann){var k=a.join('.');if(FERTIG[k]||!helfer()){dann();return}if(offen[k])offen[k].push(dann);else{offen[k]=[dann];arbeiter.postMessage(a)}}
  if(allein)onmessage=function(e){var a=e.data,f=malRoh(a[0],a[1],a[2],a[3]),c=leinwand(N);c.getContext('2d').drawImage(roh,0,0);var b=c.transferToImageBitmap();postMessage({k:a.join('.'),f:f,b:b},[b])};
  function schafe(x,u,v){
    [[-.07,-.035,1],[.055,-.01,-1],[-.02,.06,1]].forEach(function(p){
      var X=u+p[0],Y=v+p[1],r=p[2];
      oval(x,X+.012,Y+.025,.042,.018,'rgba(20,35,0,.4)');
      x.strokeStyle='#2c2420';x.lineWidth=N*.009;[-.02,.018].forEach(function(o){x.beginPath();x.moveTo((X+o)*N,(Y+.012)*N);x.lineTo((X+o)*N,(Y+.035)*N);x.stroke()});
      [[0,0,.034],[-.022,.004,.022],[.022,.004,.022],[-.01,-.016,.022],[.012,-.015,.022]].forEach(function(k){oval(x,X+k[0],Y+k[1],k[2],k[2]*.86,'#e9e2d2')});
      [[-.008,-.012,.022],[-.022,-.004,.013]].forEach(function(k){oval(x,X+k[0],Y+k[1],k[2],k[2]*.8,'#fffdf6')});
      oval(x,X+r*.042,Y-.008,.018,.015,'#3a2e28');oval(x,X+r*.032,Y-.022,.007,.01,'#3a2e28',r*.6);
    });
  }
  function obst(x,u,v){
    for(var i=0;i<4;i++){
      var X=u+(i%2?.065:-.065),Y=v+(i<2?-.06:.06);busch(x,X,Y,.11,i%2);
      [[-.018,-.012],[.012,-.022],[.008,.008]].forEach(function(p){oval(x,X+p[0],Y+p[1],.0085,.0085,'#e0402f');oval(x,X+p[0]-.003,Y+p[1]-.003,.003,.003,'#ffd0c0')});
    }
  }
  /* Schilf und Seerosen am Ufer */
  function ufer(x,S,wege,wx,wy){
    var T=.085,gx,gy;x.lineCap='round';
    for(gy=Math.floor(wy/T);gy<=(wy+1)/T;gy++)for(gx=Math.floor(wx/T);gx<=(wx+1)/T;gx++){
      var h=hash(gx,gy,81),u=(gx+hash(gx,gy,82))*T-wx,v=(gy+hash(gx,gy,83))*T-wy,d=lies(S,u,v);
      if(abstandWeg(wege,u,v)<.1||u<.03||u>.97||v<.03||v>.97)continue;
      if(d>-.022&&d<.012&&h<.5){
        [[-.016,-.05,'#5d7d2a'],[0,-.068,'#86a63c'],[.015,-.046,'#6c8f30']].forEach(function(s){
          x.strokeStyle=s[2];x.lineWidth=N*.009;x.beginPath();x.moveTo(u*N,v*N);x.quadraticCurveTo((u+s[0]*.3)*N,(v+s[1]*.6)*N,(u+s[0])*N,(v+s[1])*N);x.stroke()});
        if(h<.25)oval(x,u,v-.064,.0065,.017,'#7a4520');
      }else if(d<-.03&&d>-.06&&h<.18){
        oval(x,u+.006,v+.008,.022,.015,'rgba(5,35,45,.35)');
        x.fillStyle='#62a648';x.beginPath();x.moveTo(u*N,v*N);x.arc(u*N,v*N,.022*N,.5,5.9);x.fill();
        if(h<.07)oval(x,u+.004,v-.006,.009,.009,'#ffc3d4');
      }
    }
  }
  /* goldener Schein über einem Teil eines Plättchens */
  function schein(typ,rot,wx,wy,j){
    var f=formen(typ,rot,wx,wy),c=leinwand(128),x=c.getContext('2d'),s=f.T[j],M=128;
    if(s.a==='W'||s.a==='S'){
      var F=f.einzel[j],d=x.createImageData(M,M),p=d.data,i,k,o=0;
      for(k=0;k<M;k++)for(i=0;i<M;i++,o+=4){
        var a=lies(F,(i+.5)/M,(k+.5)/M),al=a<-.06?105:a<-.028?210:a<.035?255:a<.1?(.1-a)/.065*220:0;
        p[o]=255;p[o+1]=a>-.028&&a<.035?244:208;p[o+2]=a>-.028&&a<.035?170:70;p[o+3]=al;
      }
      x.putImageData(d,0,0);
    }else if(s.a==='B'){
      x.scale(M/N,M/N);x.lineCap='butt';x.lineJoin='round';
      [['rgba(255,200,60,.4)',.21],['rgba(255,214,90,.75)',.14],['rgba(255,244,190,.95)',.05]].forEach(function(st){x.strokeStyle=st[0];x.lineWidth=N*st[1];linie(x,f.wege[j]);x.stroke()});
    }else{
      var g=x.createRadialGradient(64,64,16,64,64,62);g.addColorStop(0,'rgba(255,236,150,0)');g.addColorStop(.3,'rgba(255,236,150,.3)');g.addColorStop(.62,'rgba(255,214,80,.9)');g.addColorStop(.78,'rgba(255,206,70,.5)');g.addColorStop(1,'rgba(255,206,70,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
    }
    return c;
  }
  /* ---------- Fähnchen: jede Farbe mit eigener Tuchform ---------- */
  var TUCH=['M11 5C18 2 22 9 32 8L20 14.5 11 21Z','M11 5C18 2 24 8 33 6L27 13 33 20C24 19 18 24 11 21Z','M11 5C18 2 23 9 33 6V20C23 23 18 17 11 21Z','M11 5C19 1 33 4 33 13S19 24 11 21Z'];
  function dunkel(h,f){return'#'+[1,3,5].map(function(i){return('0'+Math.round(parseInt(h.substr(i,2),16)*f).toString(16)).slice(-2)}).join('')}
  function fahne(s,f){
    return '<svg viewBox="0 0 36 44" aria-hidden="true"><ellipse cx="14" cy="40" rx="11" ry="3.6" fill="#000" opacity=".38"/><ellipse cx="11" cy="39" rx="7.5" ry="3.4" fill="'+dunkel(f,.62)+'" stroke="#1d0d05" stroke-width="1.4"/><ellipse cx="10" cy="37.6" rx="5.5" ry="2" fill="'+f+'"/>'+
      '<path d="M10.5 38V3" stroke="#2a1505" stroke-width="5" stroke-linecap="round"/><path d="M10 37V3" stroke="#d9a45c" stroke-width="2.2" stroke-linecap="round"/>'+
      '<g class="fli-tuch"><path d="'+TUCH[s]+'" fill="'+f+'" stroke="#1d0d05" stroke-width="2" stroke-linejoin="round"/><path d="M12 6.500C18 4.500 22 10 29 9L27 11C21 12 17 7 12 9Z" fill="#fff" opacity=".55"/><path d="M12 19C17 16 21 17 26 15L22 18C18 20 15 19 12 20Z" fill="#000" opacity=".25"/></g>'+
      '<circle cx="10.5" cy="3.4" r="3" fill="#ffd86a" stroke="#1d0d05" stroke-width="1.2"/></svg>';
  }
  return{male:male,hol:hol,da:da,faden:function(){return !!helfer()},formen:formen,schein:schein,fluegel:fluegel,fahne:fahne,dreh:dreh};
})();
