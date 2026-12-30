/* Sternhalma, nur Logik. Stern mit 121 Feldern in Würfelkoordinaten (x+y+z=0).
   Ecken im Uhrzeigersinn ab unten: 0 (+z), 1 (-x), 2 (+y), 3 (-z), 4 (+x), 5 (-y). Gegenüber liegt (k+3)%6.
   Gewonnen hat, wessen Zielecke ganz besetzt ist und mindestens eine eigene Figur enthält:
   liegengebliebene fremde Figuren zählen also als gefüllt und können niemanden aussperren. */
var REGELN=(function(){
  var SITZE={2:[0,3],3:[0,2,4],4:[0,1,3,4]},ACHSE=[[2,1],[0,-1],[1,1],[2,-1],[0,1],[1,-1]];
  var RICHT=[[1,-1,0],[1,0,-1],[0,1,-1],[-1,1,0],[-1,0,1],[0,-1,1]],DECKEL=200;
  var F=[],idx={},x,y,z,i;
  for(z=-8;z<=8;z++)for(x=-8;x<=8;x++){
    y=-x-z;if(y<-8||y>8)continue;
    if((x>=-4&&y>=-4&&z>=-4)||(x<=4&&y<=4&&z<=4)){idx[x+','+y]=F.length;F.push([x,y,z])}
  }
  var N=F.length,NB=[],SP=[];
  function bei(c,r,m){var k=(F[c][0]+RICHT[r][0]*m)+','+(F[c][1]+RICHT[r][1]*m);return idx[k]===undefined?-1:idx[k]}
  for(i=0;i<N;i++){NB[i]=[];SP[i]=[];for(var r=0;r<6;r++){NB[i][r]=bei(i,r,1);SP[i][r]=bei(i,r,2)}}
  var DIST=[];
  for(i=0;i<N;i++){DIST[i]=[];for(var j=0;j<N;j++)DIST[i][j]=Math.max(Math.abs(F[i][0]-F[j][0]),Math.abs(F[i][1]-F[j][1]),Math.abs(F[i][2]-F[j][2]))}
  /* je Ecke: ihre 10 Felder (tiefstes zuerst) und wie weit jedes Feld noch von dort weg ist */
  var ECKE=[],IN=[],WERT=[],WEIT=[];
  ACHSE.forEach(function(a,k){
    var l=[],c,spitze=-1,o=[0,1,2].filter(function(q){return q!==a[0]});
    IN[k]=[];WERT[k]=[];WEIT[k]=[];
    for(c=0;c<N;c++){var v=F[c][a[0]]*a[1];IN[k][c]=v>4;if(v>4)l.push(c);if(v===8)spitze=c}
    l.sort(function(p,q){return DIST[p][spitze]-DIST[q][spitze]});
    ECKE[k]=l;
    for(c=0;c<N;c++){var d=DIST[c][spitze];WEIT[k][c]=d;WERT[k][c]=d+.035*d*d+.14*Math.abs(F[c][o[0]]-F[c][o[1]])}
  });

  function ziele(b,von){
    var raus=[],war=[],r,c,n,q;
    war[von]=1;
    for(r=0;r<6;r++){n=NB[von][r];if(n>=0&&b[n]<0){raus.push(n);war[n]=1}}
    /* Sprungketten: das Startfeld ist dabei frei */
    var p=b[von],stapel=[von];b[von]=-1;var gesprungen=[];gesprungen[von]=1;
    while(stapel.length){
      c=stapel.pop();
      for(r=0;r<6;r++){n=NB[c][r];q=SP[c][r];
        if(q<0||b[n]<0||b[q]>=0||gesprungen[q])continue;
        gesprungen[q]=1;stapel.push(q);if(!war[q]){war[q]=1;raus.push(q)}}
    }
    b[von]=p;return raus;
  }
  /* Weg fürs Bild: [von, ..., nach], kürzeste Sprungfolge. b = Brett vor oder nach dem Zug */
  function weg(brett,von,nach){
    if(DIST[von][nach]===1)return[von,nach];
    var b=brett.slice(),vor={},l=[von],i,r,c,q;b[von]=-1;b[nach]=-1;vor[von]=-1;
    for(i=0;i<l.length;i++){c=l[i];for(r=0;r<6;r++){q=SP[c][r];if(q<0||b[NB[c][r]]<0||b[q]>=0||vor[q]!==undefined)continue;vor[q]=c;l.push(q)}}
    if(vor[nach]===undefined)return[von,nach];
    var w=[nach];while(vor[w[0]]>=0)w.unshift(vor[w[0]]);return w;
  }
  function alle(b,p){
    var l=[],c,z,k;
    for(c=0;c<N;c++)if(b[c]===p){z=ziele(b,c);for(k=0;k<z.length;k++)l.push({von:c,nach:z[k]})}
    return l;
  }
  function kann(b,p){for(var c=0;c<N;c++)if(b[c]===p&&ziele(b,c).length)return true;return false}
  function zielEcke(S,p){return (S.ecke[p]+3)%6}
  function fertig(b,p,k){
    var l=ECKE[k],eigene=0,i;
    for(i=0;i<10;i++){if(b[l[i]]<0)return false;if(b[l[i]]===p)eigene++}
    return eigene>0;
  }
  function drin(S,p){var k=zielEcke(S,p),n=0;ECKE[k].forEach(function(c){if(S.b[c]===p)n++});return n}
  function rest(S,p){var w=WEIT[zielEcke(S,p)],s=0,c;for(c=0;c<N;c++)if(S.b[c]===p)s+=w[c];return s}
  function hash(b,d){var h=d+7,c;for(c=0;c<N;c++)if(b[c]>=0)h=(Math.imul(h,31)+c*5+b[c])|0;return h}

  function start(n){
    n=n>=2&&n<=4?n:2;
    var b=[],c,ecke=SITZE[n].slice();
    for(c=0;c<N;c++)b[c]=-1;
    ecke.forEach(function(k,p){ECKE[k].forEach(function(c){b[c]=p})});
    return{n:n,ecke:ecke,b:b,d:0,z:0,max:n*DECKEL,sieger:null,cap:false,h:[]};
  }
  function ende(S){
    if(S.sieger===null)return null;
    var w=S.sieger;
    if(!S.cap)return{sieger:w,text:'Die Zielecke ist voll.'};
    return{sieger:w,text:w<0?'Zuggrenze erreicht, beide liegen gleichauf.':'Zuggrenze erreicht: am weitesten vorn.'};
  }
  function zuege(S){return S.sieger===null?alle(S.b,S.d):[]}
  function nachGrenze(S){
    var best=1e9,w=-1,p,s;
    for(p=0;p<S.n;p++){s=rest(S,p)*100-drin(S,p);if(s<best){best=s;w=p}else if(s===best)w=-1}
    S.sieger=w;S.cap=true;
  }
  function tue(S,zug){
    if(!S||S.sieger!==null||!zug||typeof zug!=='object')return false;
    var a=zug.von,e=zug.nach;
    if(typeof a!=='number'||typeof e!=='number'||a%1||e%1||a<0||a>=N||e<0||e>=N||S.b[a]!==S.d||ziele(S.b,a).indexOf(e)<0)return false;
    var p=S.d,i,q;
    S.b[e]=p;S.b[a]=-1;S.z++;
    S.h.push(hash(S.b,p));if(S.h.length>40)S.h.shift();
    for(i=0;i<S.n;i++){q=(p+i)%S.n;if(fertig(S.b,q,zielEcke(S,q))){S.sieger=q;return true}}
    if(S.z>=S.max){nachGrenze(S);return true}
    /* wer nicht ziehen kann, wird übersprungen */
    for(i=1;i<=S.n;i++){q=(p+i)%S.n;if(kann(S.b,q)){S.d=q;return true}}
    nachGrenze(S);return true;
  }

  /* ---------- Bots ---------- */
  /* wie weit p noch weg ist, kleiner ist besser */
  function kosten(b,p,k){
    var w=WERT[k],s=0,aussen=[],c,i,j,m,d,l=ECKE[k];
    for(c=0;c<N;c++)if(b[c]===p){s+=w[c];if(!IN[k][c])aussen.push(c)}
    /* Figuren draußen zu den freien Plätzen führen (ohne Schwelle, sonst lohnt sich das Hineingehen nicht) */
    var nah=[],leer=0;
    for(i=0;i<10;i++){c=l[i];if(b[c]>=0)continue;leer++;m=16;for(j=0;j<aussen.length;j++){d=DIST[c][aussen[j]];if(d<m)m=d;if(nah[j]===undefined||d<nah[j])nah[j]=d}s+=.7*(aussen.length?m:0)}
    if(leer)for(j=0;j<aussen.length;j++)s+=1.6*nah[j];
    return s;
  }
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  function setze(b,z){b[z.nach]=b[z.von];b[z.von]=-1}
  function zurueck(b,z){b[z.von]=b[z.nach];b[z.nach]=-1}
  /* größter Gewinn, den ein Gegner mit einem Zug erreichen kann */
  function gegner(S,b,p){
    var max=0,q,k,l,i,vor,g;
    for(q=0;q<S.n;q++){if(q===p)continue;k=zielEcke(S,q);vor=kosten(b,q,k);l=alle(b,q);
      for(i=0;i<l.length;i++){setze(b,l[i]);g=vor-kosten(b,q,k);if(fertig(b,q,k))g+=60;zurueck(b,l[i]);if(g>max)max=g}}
    return max;
  }
  function bot(S,stufe,ms){
    var p=S.d,b=S.b.slice(),k=zielEcke(S,p),l=alle(b,p),i,j,z;
    if(!l.length)return null;
    var bis=Date.now()+(ms>0?ms:0)*.8;
    if(stufe<=1){
      if(Math.random()<.12)return zufall(l);
      var w=WERT[k],vor=l.filter(function(z){return w[z.nach]<w[z.von]-.5});
      if(vor.length)return zufall(vor);
      /* nichts geht mehr nach vorn: in Richtung der freien Plätze rücken */
      var jetzt=kosten(b,p,k),gut=l.filter(function(z){setze(b,z);var c=kosten(b,p,k);zurueck(b,z);return c<jetzt});
      return zufall(gut.length&&Math.random()<.75?gut:l);
    }
    var alt={};S.h.forEach(function(h){alt[h]=1});
    var erste=[];
    for(i=0;i<l.length;i++){
      z=l[i];setze(b,z);
      var c=kosten(b,p,k),sieg=fertig(b,p,k),wieder=alt[hash(b,p)]?6:0;
      zurueck(b,z);
      if(sieg)return z;
      erste.push({z:z,c:c,straf:wieder,w:c+wieder+Math.random()*(stufe===2?2.5:.15),tief:c});
    }
    erste.sort(function(a,c){return a.w-c.w});
    if(stufe===2)return erste[0].z;
    /* Vorausschau: die eigenen nächsten Züge (Strahlsuche), so entstehen lange Sprungleitern */
    var strahl=erste.slice(0,24).map(function(e){return{zz:[e.z],e:e,c:e.c}}),tiefe;
    for(tiefe=1;tiefe<4&&Date.now()<bis;tiefe++){
      var neu=[];
      for(i=0;i<strahl.length&&Date.now()<bis;i++){
        var s=strahl[i];for(j=0;j<s.zz.length;j++)setze(b,s.zz[j]);
        var f=alle(b,p),beste=[];
        for(j=0;j<f.length;j++){setze(b,f[j]);var v=kosten(b,p,k);if(fertig(b,p,k))v-=80;zurueck(b,f[j]);
          if(beste.length<6||v<beste[beste.length-1].c){beste.push({m:f[j],c:v});beste.sort(function(a,c){return a.c-c.c});if(beste.length>6)beste.pop()}}
        for(j=s.zz.length-1;j>=0;j--)zurueck(b,s.zz[j]);
        for(j=0;j<beste.length;j++)neu.push({zz:s.zz.concat(beste[j].m),e:s.e,c:beste[j].c});
      }
      if(i<strahl.length)break;
      neu.sort(function(a,c){return a.c-c.c});
      /* je Stellung des ersten Zugs den besten Ausblick merken */
      strahl.forEach(function(s){s.e.tief=1e9});
      neu.forEach(function(s){if(s.c<s.e.tief)s.e.tief=s.c});
      erste.forEach(function(e){if(e.tief>=1e9)e.tief=e.c});
      strahl=neu.slice(0,24);
    }
    var kand=erste.slice(0,24);
    kand.forEach(function(e){e.w=.45*e.c+.55*e.tief+e.straf+Math.random()*.1});
    kand.sort(function(a,c){return a.w-c.w});
    var bester=null,wert=1e9;
    for(i=0;i<kand.length&&i<8;i++){
      if(bester&&Date.now()>=bis)break;
      setze(b,kand[i].z);var g=kand[i].w+.2*gegner(S,b,p);zurueck(b,kand[i].z);
      if(g<wert){wert=g;bester=kand[i].z}
    }
    return bester||kand[0].z;
  }
  return{
    min:2,max:4,standard:2,
    start:start,dran:function(S){return S.d},zuege:zuege,tue:tue,ende:ende,bot:bot,
    /* Geometrie für die Anzeige */
    FELDER:F,ECKEN:ECKE,ziele:function(S,von){return ziele(S.b,von)},weg:weg,drin:drin,zielEcke:zielEcke
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
