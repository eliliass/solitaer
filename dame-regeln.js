/* Deutsche Dame auf 8×8. Platz 0 = Hell (unten, beginnt), Platz 1 = Dunkel (oben).
   Feld = Reihe*8+Spalte, gespielt wird auf (Reihe+Spalte) ungerade.
   S.b: 0 leer, 1 heller Stein, 2 helle Dame, -1 dunkler Stein, -2 dunkle Dame.
   Jeder Teilsprung ist ein eigener Zug: S.kette = Feld des Springers, S.weg = schon geschlagene
   Steine, die bis zum Zugende liegen bleiben (sie versperren und zählen nicht zweimal). */
var REGELN=(function(){
  var REMIS=60,MAXZ=400,TOT=9;          /* 60 Halbzüge = 30 Züge je Seite */
  var VOR=[[0,1],[2,3]];
  var STRAHL=(function(){
    var a=[],i,d,r,c,l,dr=[-1,-1,1,1],dc=[-1,1,-1,1];
    for(i=0;i<64;i++){a.push([]);for(d=0;d<4;d++){l=[];r=(i>>3)+dr[d];c=(i&7)+dc[d];while(r>=0&&r<8&&c>=0&&c<8){l.push(r*8+c);r+=dr[d];c+=dc[d]}a[i].push(l)}}
    return a;
  })();
  function zielReihe(sq,s){return s>0?sq<8:sq>=56}
  /* Teilsprünge der Figur auf v: [[Ziel,geschlagen],...]. s = +1 Hell, -1 Dunkel */
  function spruenge(b,v,s,aus){
    var f=b[v],d,k,l,m,x;
    if(f===2*s){
      for(d=0;d<4;d++){
        l=STRAHL[v][d];
        for(k=0;k<l.length&&b[l[k]]===0;k++);
        if(k>=l.length)continue;
        m=l[k];x=b[m];
        if(x===TOT||x*s>0)continue;
        for(k++;k<l.length&&b[l[k]]===0;k++)aus.push([l[k],m]);
      }
    }else if(f===s){
      for(d=0;d<2;d++){
        l=STRAHL[v][VOR[s>0?0:1][d]];
        if(l.length<2)continue;
        x=b[l[0]];
        if(x!==TOT&&x*s<0&&b[l[1]]===0)aus.push([l[1],l[0]]);
      }
    }
    return aus;
  }
  function schritte(b,v,s,aus){
    var f=b[v],d,k,l;
    if(f===2*s){for(d=0;d<4;d++){l=STRAHL[v][d];for(k=0;k<l.length&&b[l[k]]===0;k++)aus.push({v:v,n:l[k]})}}
    else for(d=0;d<2;d++){l=STRAHL[v][VOR[s>0?0:1][d]];if(l.length&&b[l[0]]===0)aus.push({v:v,n:l[0]})}
    return aus;
  }
  function seite(p){return p?-1:1}
  function brettMitToten(S){var b=S.b.slice(),i;for(i=0;i<S.weg.length;i++)b[S.weg[i]]=TOT;return b}

  function start(){
    var b=[],i,r;
    for(i=0;i<64;i++){r=i>>3;b.push((r+(i&7))%2===0?0:r<3?-1:r>4?1:0)}
    return{b:b,dran:0,kette:-1,weg:[],ruhe:0,n:0,e:null};
  }
  function dran(S){return S.dran}
  function zuege(S){
    if(S.e)return[];
    var s=seite(S.dran),b=brettMitToten(S),l=[],i,j,sp;
    for(i=0;i<64;i++){
      if(S.kette>=0&&i!==S.kette)continue;
      if(b[i]!==s&&b[i]!==2*s)continue;
      sp=spruenge(b,i,s,[]);for(j=0;j<sp.length;j++)l.push({v:i,n:sp[j][0],x:sp[j][1]});
    }
    if(l.length||S.kette>=0)return l;
    for(i=0;i<64;i++)if(b[i]===s||b[i]===2*s)schritte(b,i,s,l);
    return l;
  }
  function tue(S,zug){
    if(!S||S.e||!zug||typeof zug!=='object')return false;
    var l=zuege(S),z=null,i;
    for(i=0;i<l.length;i++)if(l[i].v===zug.v&&l[i].n===zug.n){z=l[i];break}
    if(!z)return false;
    var s=seite(S.dran),f=S.b[z.v],stein=f===s,schlag=z.x!==undefined,dame=stein&&zielReihe(z.n,s);
    S.b[z.v]=0;S.b[z.n]=dame?2*s:f;
    if(schlag){
      S.weg.push(z.x);
      /* geht es weiter? Umwandlung beendet den Zug */
      if(!dame&&spruenge(brettMitToten(S),z.n,s,[]).length){S.kette=z.n;return true}
    }
    var geschlagen=S.weg.length>0;
    for(i=0;i<S.weg.length;i++)S.b[S.weg[i]]=0;
    S.weg=[];S.kette=-1;S.n++;
    S.ruhe=geschlagen||stein?0:S.ruhe+1;
    var wer=S.dran;S.dran=1-wer;
    if(!zuege(S).length)S.e={sieger:wer,text:S.b.some(function(x){return x*s<0})?'Kein Zug mehr möglich.':'Alle Steine geschlagen.'};
    else if(S.ruhe>=REMIS)S.e={sieger:-1,text:'30 Züge ohne Schlag und ohne Steinzug.'};
    else if(S.n>=MAXZ)S.e={sieger:-1,text:'Die Partie ist zu lang geworden.'};
    return true;
  }
  function ende(S){return S.e}

  /* ---------- Bot: Alpha-Beta über ganze Züge (ein Mehrfachsprung ist ein Knoten) ---------- */
  var B=new Int8Array(64),ZEIT=0,KNOTEN=0,STOP={},MATT=100000;
  var ZA=[],ZB=[],TG=1<<16,tKA=new Int32Array(TG),tKB=new Int32Array(TG),tW=new Int32Array(TG),tT=new Int8Array(TG),tF=new Int8Array(TG),tZ=new Int32Array(TG);
  (function(){
    var x=123456789,i;
    function z(){x^=x<<13;x^=x>>>17;x^=x<<5;return x|0}
    for(i=0;i<64*5+32;i++){ZA.push(z());ZB.push(z())}
  })();
  /* ganze Züge: {p:[Start,...,Ziel], x:[geschlagene], u:Umwandlung, k:Kennung} */
  function ganze(s,nur){
    var l=[],i,sp=[];
    function weiter(v,pfad,weg){
      var t=spruenge(B,v,s,[]),j,n,m,alt,f,u,p,x;
      for(j=0;j<t.length;j++){
        n=t[j][0];m=t[j][1];alt=B[m];f=B[v];u=f===s&&zielReihe(n,s);
        B[v]=0;B[m]=TOT;B[n]=u?2*s:f;
        p=pfad.concat(n);x=weg.concat(m);
        if(u||!spruenge(B,n,s,sp=[]).length)l.push({p:p,x:x,u:u,k:p[0]|p[1]<<6|n<<12|x.length<<18});
        else weiter(n,p,x);
        B[n]=0;B[m]=alt;B[v]=f;
      }
    }
    if(nur>=0){weiter(nur,[nur],[]);return l}
    for(i=0;i<64;i++)if(B[i]===s||B[i]===2*s)weiter(i,[i],[]);
    if(l.length)return l;
    var q=[];
    for(i=0;i<64;i++)if(B[i]===s||B[i]===2*s)schritte(B,i,s,q);
    for(i=0;i<q.length;i++){var v=q[i].v,n=q[i].n;l.push({p:[v,n],x:[],u:B[v]===s&&zielReihe(n,s),k:v|n<<6|n<<12})}
    return l;
  }
  function mach(z,s){
    var v=z.p[0],n=z.p[z.p.length-1],f=B[v],i,alt=[f];
    for(i=0;i<z.x.length;i++){alt.push(B[z.x[i]]);B[z.x[i]]=0}
    B[v]=0;B[n]=z.u?2*s:f;return alt;
  }
  function zurueck(z,alt){
    var v=z.p[0],n=z.p[z.p.length-1],i;
    B[n]=0;for(i=0;i<z.x.length;i++)B[z.x[i]]=alt[i+1];B[v]=alt[0];
  }
  /* Bewertung aus Sicht von s */
  function wert(s,ruhe){
    var i,f,r,c,w=0,a=0,b=0,da=0,db=0,v;
    for(i=0;i<64;i++){
      f=B[i];if(!f)continue;r=i>>3;c=i&7;
      if(f===1||f===-1){
        var vor=f>0?7-r:r;
        v=100+vor*vor*1.2+(vor===0&&(c===1||c===3||c===5||c===6)?9:0)+(c>=2&&c<=5&&r>=2&&r<=5?5:0)+(c===0||c===7?3:0);
      }else{
        v=330+(r+c===7?22:0)+(c>=1&&c<=6&&r>=1&&r<=6?6:0);
        if(f>0)da++;else db++;
      }
      if(f>0){w+=v;a++}else{w-=v;b++}
    }
    /* wer vorn liegt, tauscht gern und rückt mit den Damen an */
    if(a+b)w+=(a-b)*(60/(a+b));
    if(da+db&&a+b<=8&&w){
      var sg=w>0?1:-1,d=0,j;
      for(i=0;i<64;i++)if(B[i]===2*sg)for(j=0;j<64;j++)if(B[j]*sg<0)d+=Math.max(Math.abs((i>>3)-(j>>3)),Math.abs((i&7)-(j&7)));
      w-=sg*d*2;
    }
    w=w*s+4;
    return ruhe>20?Math.round(w*(100-ruhe)/80):Math.round(w);
  }
  function suche(s,tiefe,alpha,beta,ply,ruhe){
    if((++KNOTEN&127)===0&&Date.now()>=ZEIT)throw STOP;
    if(ruhe>=REMIS)return 0;
    var ka=ZA[320+(s>0?0:1)]^ZA[322+(ruhe>>3)],kb=ZB[320+(s>0?0:1)]^ZB[322+(ruhe>>3)],i,f;
    for(i=0;i<64;i++){f=B[i];if(f){ka^=ZA[i*5+f+2];kb^=ZB[i*5+f+2]}}
    var h=ka&(TG-1),erst=-1;
    if(tKA[h]===ka&&tKB[h]===kb){
      erst=tZ[h];
      if(tT[h]>=tiefe){var tw=tW[h];if(tw>MATT-1000)tw-=ply;else if(tw<-MATT+1000)tw+=ply;
        if(tF[h]===0||(tF[h]===1&&tw>=beta)||(tF[h]===2&&tw<=alpha))return tw}
    }
    var l=ganze(s,-1);
    if(!l.length)return -MATT+ply;
    var schlag=l[0].x.length>0;
    /* Schlagzwang: erst werten, wenn es ruhig ist */
    if(tiefe<=0&&(!schlag||ply>40))return wert(s,ruhe);
    ordne(l,erst);
    var best=-MATT*2,bz=l[0].k,a0=alpha,z,alt,w,stein;
    for(i=0;i<l.length;i++){
      z=l[i];stein=B[z.p[0]]===s;alt=mach(z,s);
      w=-suche(-s,tiefe-(l.length===1&&ply<30?0:1),-beta,-alpha,ply+1,schlag||stein?0:ruhe+1);
      zurueck(z,alt);
      if(w>best){best=w;bz=z.k;if(w>alpha){alpha=w;if(alpha>=beta)break}}
    }
    var sp=best;if(sp>MATT-1000)sp+=ply;else if(sp<-MATT+1000)sp-=ply;
    tKA[h]=ka;tKB[h]=kb;tW[h]=sp;tT[h]=Math.max(-1,Math.min(120,tiefe));tF[h]=best<=a0?2:best>=beta?1:0;tZ[h]=bz;
    return best;
  }
  function ordne(l,erst){
    var i,z;
    for(i=0;i<l.length;i++){z=l[i];z.o=z.k===erst?1e6:z.x.length*100+(z.u?80:0)+(z.p[z.p.length-1]>>3>1&&z.p[z.p.length-1]>>3<6?2:0)}
    l.sort(function(a,b){return b.o-a.o});
  }
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  function bot(S,stufe,ms){
    var l=zuege(S);
    if(l.length<2)return l.length?{v:l[0].v,n:l[0].n}:null;
    function aus(z){return{v:z.v,n:z.n}}
    if(stufe<=1&&Math.random()<.9)return aus(zufall(l));
    var s=seite(S.dran),i,jetzt=Date.now();
    var bb=brettMitToten(S);for(i=0;i<64;i++)B[i]=bb[i];
    /* mitten in der Kette bleiben die geschlagenen Steine Hindernis und gehören zum Zug */
    var wurzel=ganze(s,S.kette);
    for(i=0;i<S.weg.length;i++)B[S.weg[i]]=S.b[S.weg[i]];
    if(S.weg.length)for(i=0;i<wurzel.length;i++)wurzel[i].x=wurzel[i].x.concat(S.weg);
    for(i=wurzel.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=wurzel[i];wurzel[i]=wurzel[j];wurzel[j]=t}
    var max=stufe>=3?60:stufe===2?3:1,rest=Math.max(5,Math.min(ms||90,90)-18);
    ZEIT=jetzt+rest;KNOTEN=0;tT.fill(-2);tKA.fill(0);tKB.fill(0);
    var sicher=B.slice(),beste=wurzel[0],d;
    if(stufe===2&&Math.random()<.12)return aus(zufall(l));
    try{
      for(d=1;d<=max&&wurzel.length>1;d++){
        var alpha=-MATT*2,hier=null,w,z,alt,stein;
        for(i=0;i<wurzel.length;i++){
          z=wurzel[i];stein=B[z.p[0]]===s;alt=mach(z,s);
          w=-suche(-s,d-1,-MATT*2,-alpha,1,z.x.length||stein?0:S.ruhe+1);
          zurueck(z,alt);
          if(w>alpha){alpha=w;hier=z;if(i)beste=z}
        }
        beste=hier;
        wurzel.splice(wurzel.indexOf(hier),1);wurzel.unshift(hier);
        if(alpha>MATT-100||alpha<-MATT+100)break;
        if(Date.now()-jetzt>rest*.6)break;
      }
    }catch(e){if(e!==STOP)throw e;B.set(sicher)}
    return{v:beste.p[0],n:beste.p[1]};
  }
  return{min:2,max:2,standard:2,start:start,dran:dran,zuege:zuege,tue:tue,ende:ende,bot:bot};
})();
if(typeof module!=='undefined')module.exports=REGELN;
