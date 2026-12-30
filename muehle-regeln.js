/* Mühle: nur die Regeln und der Bot. Beschreibung des Aufbaus: BRETT.md */
var REGELN=(function(){
  /* 24 Punkte, zeilenweise von oben nach unten, auf einem Raster 7 x 7 */
  var P=[[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]];
  var M=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],
         [0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]];
  var N=[],MM=[],NM=[],PM=[],i,j;
  for(i=0;i<24;i++){N.push([]);PM.push([]);NM.push(0)}
  M.forEach(function(m){
    var x=1<<m[0]|1<<m[1]|1<<m[2];MM.push(x);
    for(j=0;j<3;j++)PM[m[j]].push(x);
    for(j=0;j<2;j++){N[m[j]].push(m[j+1]);N[m[j+1]].push(m[j])}
  });
  for(i=0;i<24;i++)N[i].forEach(function(n){NM[i]|=1<<n});
  var VOLL=0xFFFFFF,REMIS=100,MAX=1500;

  function ganz(x){return typeof x==='number'&&x>=0&&x<24&&x===Math.floor(x)}
  function maske(b,f){var m=0,i;for(i=0;i<24;i++)if(b[i]===f)m|=1<<i;return m}
  function zahl(x){x-=x>>>1&0x55555555;x=(x&0x33333333)+(x>>>2&0x33333333);return((x+(x>>>4)&0x0F0F0F0F)*0x01010101)>>>24}
  function inMuehle(m,p){var l=PM[p];return (m&l[0])===l[0]||(m&l[1])===l[1]}
  /* schlagbar: Steine außerhalb von Mühlen, sonst alle */
  function beute(m){
    var frei=m,i;
    for(i=0;i<16;i++)if((m&MM[i])===MM[i])frei&=~MM[i];
    return frei||m;
  }
  function start(){
    var b=[],i;for(i=0;i<24;i++)b.push(-1);
    return{b:b,hand:[9,9],d:0,schlag:false,ruhig:0,hist:{},n:0,erg:null};
  }
  function dran(S){return S.d}
  function zuege(S){
    var l=[],i,k,d=S.d,b=S.b,m,x;
    if(S.erg)return l;
    if(S.schlag){x=beute(maske(b,1-d));for(i=0;i<24;i++)if(x>>i&1)l.push({t:'schlag',pos:i});return l}
    if(S.hand[d]>0){for(i=0;i<24;i++)if(b[i]<0)l.push({t:'setz',nach:i});return l}
    m=maske(b,d);
    var spring=zahl(m)===3;
    for(i=0;i<24;i++){
      if(b[i]!==d)continue;
      if(spring){for(k=0;k<24;k++)if(b[k]<0)l.push({t:'zieh',von:i,nach:k})}
      else for(k=0;k<N[i].length;k++)if(b[N[i][k]]<0)l.push({t:'zieh',von:i,nach:N[i][k]});
    }
    return l;
  }
  function kann(S,d){
    var m=maske(S.b,d),leer=VOLL&~(m|maske(S.b,1-d)),i;
    if(S.hand[d]>0||zahl(m)===3)return true;
    for(i=0;i<24;i++)if(m>>i&1&&NM[i]&leer)return true;
    return false;
  }
  function schluessel(S){var s='',i;for(i=0;i<24;i++)s+=S.b[i]<0?'.':S.b[i];return s+S.d}
  /* Zugrecht wechseln und prüfen, ob die Partie vorbei ist */
  function weiter(S){
    var alt=S.d,d=1-alt;S.d=d;
    if(S.hand[d]+zahl(maske(S.b,d))<3){S.erg={sieger:alt,text:'Nur noch zwei Steine.'};return}
    if(!kann(S,d)){S.erg={sieger:alt,text:'Alle Steine sind eingesperrt.'};return}
    if(S.hand[0]+S.hand[1]===0){
      var s=schluessel(S);S.hist[s]=(S.hist[s]||0)+1;
      if(S.hist[s]>=3){S.erg={sieger:-1,text:'Dreimal dieselbe Stellung.'};return}
      if(S.ruhig>=REMIS){S.erg={sieger:-1,text:'50 Züge ohne Schlagen.'};return}
    }
    if(S.n>=MAX)S.erg={sieger:-1,text:'Die Partie dauert zu lange.'};
  }
  function tue(S,z){
    if(!S||S.erg||!z||typeof z!=='object')return false;
    var d=S.d,b=S.b,p,von;
    if(S.schlag){
      p=z.pos;
      if(z.t!=='schlag'||!ganz(p)||!(beute(maske(b,1-d))>>p&1))return false;
      b[p]=-1;S.schlag=false;S.ruhig=0;S.hist={};S.n++;weiter(S);return true;
    }
    p=z.nach;
    if(!ganz(p)||b[p]!==-1)return false;
    if(S.hand[d]>0){
      if(z.t!=='setz')return false;
      b[p]=d;S.hand[d]--;
    }else{
      von=z.von;
      if(z.t!=='zieh'||!ganz(von)||b[von]!==d)return false;
      if(N[von].indexOf(p)<0&&zahl(maske(b,d))!==3)return false;
      b[von]=-1;b[p]=d;
      S.ruhig++;
    }
    S.n++;
    if(inMuehle(maske(b,d),p)&&maske(b,1-d)){S.schlag=true;return true}
    weiter(S);return true;
  }
  function ende(S){return S.erg?{sieger:S.erg.sieger,text:S.erg.text}:null}

  /* ---------- Bot: Alpha-Beta mit iterativer Vertiefung auf Bitmasken ----------
     Ein Zug im Suchbaum = setzen oder ziehen samt Schlagen: von | nach<<5 | geschlagen<<10 (24 = keins). */
  var SIEG=100000,TIEF=40,BREIT=640;
  var LISTE=[],WERT=[];for(i=0;i<=TIEF;i++){LISTE.push(new Int32Array(BREIT));WERT.push(new Int32Array(BREIT))}
  var TN=1<<16,tA=new Int32Array(TN),tB=new Int32Array(TN),tW=new Int32Array(TN),tZ=new Int32Array(TN),tT=new Int8Array(TN),tF=new Int8Array(TN);
  var knoten=0,schluss=0,ABBRUCH={},gesehen=null,pfadA=new Int32Array(TIEF+2),pfadB=new Int32Array(TIEF+2),killer=new Int32Array(TIEF+1);

  function erzeuge(a,b,ha,l){
    var leer=VOLL&~(a|b),n=0,von,ziel,t,bit,rest,opfer,v,q,x,o=-1,springt=!ha&&zahl(a)===3;
    if(ha){
      for(t=leer;t;t&=t-1){
        bit=t&-t;ziel=31-Math.clz32(bit);
        if(b&&inMuehle(a|bit,ziel)){if(o<0)o=beute(b);for(q=o;q;q&=q-1){x=31-Math.clz32(q&-q);l[n++]=24|ziel<<5|x<<10}}
        else l[n++]=24|ziel<<5|24<<10;
      }
    }else{
      for(v=a;v;v&=v-1){
        von=31-Math.clz32(v&-v);rest=springt?leer:NM[von]&leer;
        for(;rest;rest&=rest-1){
          bit=rest&-rest;ziel=31-Math.clz32(bit);
          if(b&&inMuehle(a&~(1<<von)|bit,ziel)){if(o<0)o=beute(b);for(q=o;q;q&=q-1){x=31-Math.clz32(q&-q);l[n++]=von|ziel<<5|x<<10}}
          else l[n++]=von|ziel<<5|24<<10;
        }
      }
    }
    return n;
  }
  function bewerte(a,b,ha,hb){
    var na=zahl(a),nb=zahl(b),w=(na+ha-nb-hb)*1000,leer=VOLL&~(a|b),i,x,y,m,zwei=0,zweiB=0,gab=0,gabB=0,offen=0,offenB=0;
    for(i=0;i<16;i++){
      m=MM[i];x=a&m;y=b&m;
      if(x===m)w+=45;else if(y===m)w-=45;
      else if(!y&&zahl(x)===2){zwei++;gab|=offen&x;offen|=x}
      else if(!x&&zahl(y)===2){zweiB++;gabB|=offenB&y;offenB|=y}
    }
    w+=zwei*60-zweiB*55+(gab?70:0)-(gabB?65:0);
    /* Beweglichkeit zählt nur, solange nicht gesprungen wird */
    var springtA=!ha&&na===3,springtB=!hb&&nb===3;
    for(x=a;x;x&=x-1){i=31-Math.clz32(x&-x);y=zahl(NM[i]&leer);if(!springtA){w+=y*9;if(!y)w-=30}if(ha)w+=N[i].length*4}
    for(x=b;x;x&=x-1){i=31-Math.clz32(x&-x);y=zahl(NM[i]&leer);if(!springtB){w-=y*9;if(!y)w+=30}if(hb)w-=N[i].length*4}
    return w;
  }
  /* a ist am Zug */
  function suche(a,b,ha,hb,tiefe,alpha,beta,ply,schwarz){
    if((++knoten&511)===0&&Date.now()>=schluss)throw ABBRUCH;
    if(zahl(a)+ha<3)return -SIEG+ply;
    var zugphase=!ha&&!hb,k;
    if(zugphase){
      /* Wiederholung auf dem Weg oder in der Partie: Remis */
      var w=schwarz?b:a,s=schwarz?a:b;
      for(k=ply-2;k>=0;k-=2)if(pfadA[k]===a&&pfadB[k]===b)return 0;
      if(gesehen[w+s*16777216+(schwarz?281474976710656:0)]>0&&ply>0)return 0;
    }
    pfadA[ply]=a|ha<<24;pfadB[ply]=b|hb<<24;
    if(tiefe<=0||ply>=TIEF){
      if(zugphase&&zahl(a)>3){var leer=VOLL&~(a|b),frei=0;for(k=a;k;k&=k-1)if(NM[31-Math.clz32(k&-k)]&leer){frei=1;break}if(!frei)return -SIEG+ply}
      return bewerte(a,b,ha,hb);
    }
    var ka=a|ha<<24,kb=b|hb<<24,h=(Math.imul(ka,-1640531535)^Math.imul(kb,97607203))>>>16,bester0=0,alpha0=alpha;
    if(tA[h]===ka&&tB[h]===kb){
      bester0=tZ[h];
      if(ply>0&&tT[h]>=tiefe){
        var tw=tW[h];if(tw>SIEG-200)tw-=ply;else if(tw<-SIEG+200)tw+=ply;
        if(tF[h]===0||tF[h]===1&&tw>=beta||tF[h]===2&&tw<=alpha)return tw;
      }
    }
    var l=LISTE[ply],r=WERT[ply],n=erzeuge(a,b,ha,l),i,j,z,best=-SIEG+ply,bz=0;
    if(!n)return best;
    for(i=0;i<n;i++){z=l[i];r[i]=z===bester0?1000000:((z>>10)!==24?10000:0)+(z===killer[ply]?5000:0)+N[z>>5&31].length*10+(b&(NM[z>>5&31])?3:0)}
    for(i=0;i<n;i++){
      var m=i;for(j=i+1;j<n;j++)if(r[j]>r[m])m=j;
      z=l[m];l[m]=l[i];r[m]=r[i];
      var von=z&31,nach=z>>5&31,weg=z>>10,a2=von<24?a&~(1<<von):a,ha2=von<24?ha:ha-1,b2=weg<24?b&~(1<<weg):b,v;
      a2|=1<<nach;
      v=-suche(b2,a2,hb,ha2,tiefe-(n===1?0:1),-beta,-alpha,ply+1,!schwarz);
      if(v>best){best=v;bz=z;if(v>alpha){alpha=v;if(v>=beta){killer[ply]=z;break}}}
    }
    var sp=best;if(sp>SIEG-200)sp+=ply;else if(sp<-SIEG+200)sp-=ply;
    tA[h]=ka;tB[h]=kb;tW[h]=sp;tZ[h]=bz;tT[h]=tiefe;tF[h]=best>=beta?1:best<=alpha0?2:0;
    return best;
  }
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  function schliesst(S,z){
    var m=maske(S.b,S.d);if(z.t==='zieh')m&=~(1<<z.von);
    return inMuehle(m|1<<z.nach,z.nach);
  }
  function bot(S,stufe,ms){
    var t0=Date.now(),l=zuege(S);
    if(l.length<2)return l[0]||null;
    if(stufe===1){
      /* Kinderstufe: fast alles Zufall, manchmal sieht sie eine eigene Mühle */
      if(!S.schlag&&Math.random()<.2){var g=l.filter(function(z){return schliesst(S,z)});if(g.length)return zufall(g)}
      return zufall(l);
    }
    var d=S.d,a=maske(S.b,d),b=maske(S.b,1-d),ha=S.hand[d],hb=S.hand[1-d],k,wurzel=[];
    /* mischen, damit gleich gute Züge nicht immer gleich ausfallen */
    l.forEach(function(z){
      var x=z.t==='schlag'?{z:z,a:a,b:b&~(1<<z.pos),ha:ha,w:0}:{z:z,a:(z.t==='zieh'?a&~(1<<z.von):a)|1<<z.nach,b:b,ha:z.t==='setz'?ha-1:ha,w:0};
      if(z.t!=='schlag'&&inMuehle(x.a,z.nach)&&b){
        /* Mühle: der Zug ist so gut wie der beste Stein, den er nimmt */
        x.beute=[];for(var q=beute(b);q;q&=q-1)x.beute.push(b&~(q&-q));
      }
      wurzel.splice(Math.floor(Math.random()*(wurzel.length+1)),0,x);
    });
    gesehen={};
    for(k in S.hist){
      var w=0,s=0,i;for(i=0;i<24;i++){if(k[i]==='0')w|=1<<i;else if(k[i]==='1')s|=1<<i}
      gesehen[w+s*16777216+(k[24]==='1'?281474976710656:0)]=S.hist[k];
    }
    tA.fill(0);tB.fill(0);killer.fill(0);knoten=0;
    var budget=Math.max(5,Math.min(ms||90,90));
    schluss=t0+Math.max(2,budget-12);
    var bestZug=wurzel[0].z,tiefe,max=stufe===2?2:TIEF-2,schwarz=d===0;/* Seite nach dem Zug */
    /* Stufe 2 irrt sich ab und zu */
    if(stufe===2&&Math.random()<.2)return zufall(l);
    try{
      for(tiefe=1;tiefe<=max;tiefe++){
        var alpha=-SIEG*2,best=null,n=0;
        for(;n<wurzel.length;n++){
          var x=wurzel[n],v,j;
          pfadA[0]=a|ha<<24;pfadB[0]=b|hb<<24;
          if(x.beute){
            v=-SIEG*2;
            for(j=0;j<x.beute.length;j++){
              var u=-suche(x.beute[j],x.a,hb,x.ha,tiefe-1,-SIEG*2,-Math.max(alpha,v),1,schwarz);
              if(u>v)v=u;
            }
          }else v=-suche(x.b,x.a,hb,x.ha,tiefe-1,-SIEG*2,-alpha,1,schwarz);
          x.w=v;
          if(v>alpha){alpha=v;best=x;bestZug=x.z}
        }
        /* bester Zug nach vorn für die nächste Tiefe */
        wurzel.splice(wurzel.indexOf(best),1);wurzel.unshift(best);
        if(alpha>SIEG-200||alpha<-SIEG+200||Date.now()-t0>budget*.6)break;
      }
    }catch(e){if(e!==ABBRUCH)throw e}
    return bestZug;
  }
  return{min:2,max:2,standard:2,start:start,dran:dran,zuege:zuege,tue:tue,ende:ende,bot:bot,
    punkte:P,muehlen:M,nachbarn:N};
})();
if(typeof module!=='undefined')module.exports=REGELN;
