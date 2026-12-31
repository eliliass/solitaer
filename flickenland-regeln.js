/* Flickenland: nur die Regeln. Plättchen legen, Gebiete mit Fähnchen beanspruchen, abgeschlossene Gebiete werten.
   Kanten: W Wald, S See, A Acker, B Bahn. Richtungen 0 Nord, 1 Ost, 2 Süd, 3 West; Drehung r dreht im Uhrzeigersinn. */
var REGELN=(function(){
  /* Eigener Satz aus 80 Plättchen: je "Kanten Teile...:Anzahl". Teil = Art + verbundene Kanten, + = Reh bzw. Boot, M = Windmühle */
  var SATZ='AAAW W3:3,AAAS S3:2,AAAB B3:2,AAWW W2+ W3:1,AAWW W23:2,AAWS W2+ S3:1,AAWS W2 S3+:1,AAWB W2 B3:2,AASW W3+ S2:1,AASW W3 S2:1,AASS S2 S3+:1,AASB S2 B3:1,AABW W3 B2:2,AABS S3 B2:1,AABB B2 B3:1,AWAW W13+:1,ASAW W3 S1:1,ASAW W3 S1+:1,ABAW W3 B1:1,ABAW W3+ B1:1,AWWW W123:3,AWWS W1+ W2 S3:1,AWWS W12 S3:1,AWWB W12 B3:1,AWSW W13+ S2:1,AWSW W13 S2+:1,AWSS W1 S23:1,AWSB W1 S2 B3:1,AWBW W13+ B2:1,AWBW W13 B2:1,AWBS W1 S3 B2:1,AWBB W1 B23:1,ABAS S3+ B1:1,ASWW W23+ S1:1,ASWS W2 S13:1,ASWB W2 S1 B3:1,ASSW W3 S1+ S2:1,ASSB S12 B3:1,ASBW W3+ S1 B2:1,ASBS S1+ S3 B2:1,ASBB S1 B23:1,ABAB B13:1,ABWW W23 B1:1,ABWW W2 W3 B1:1,ABWS W2+ S3 B1:1,ABWB W2 B13:1,ABSW W3 S2+ B1:1,ABSS S2 S3 B1:1,ABSB S2 B13:1,ABBW W3 B1 B2:1,ABBS S3+ B12:1,WWWW W0+ W1 W2 W3:1,SWWW W123+ S0:1,BWWW W1 W2 W3 B0:1,SSWW W2+ W3 S0 S1:1,BWWS W1 W2 S3+ B0:1,BSWW W2+ W3 S1 B0:1,BBWW W23 B01:1,BWSW W13 S2 B0:1,BBWS W2+ S3 B01:1,BWBW W1 W3 B0 B2:1,BSBW W3 S1+ B02:1,BBSW W3+ S2 B01:1,AAAA M:4,AAAW W3 M:1,AAAS S3 M:1,AAWW W23 M:1,AAWS W2 S3 M:1';
  var START='WBSB W0 B13 S2';
  function typ(text,n){
    var a=text.split(' '),t={p:a[0],n:n,s:[]};
    a.slice(1).forEach(function(x){
      if(x==='M'){t.s.push({a:'M',k:[],plus:0});return}
      var plus=x.slice(-1)==='+'?1:0;if(plus)x=x.slice(0,-1);
      t.s.push({a:x[0],k:x.slice(1).split('').map(Number),plus:plus});
    });
    return t;
  }
  var TYPEN=SATZ.split(',').map(function(e){var i=e.lastIndexOf(':');return typ(e.slice(0,i),+e.slice(i+1))});
  var STARTTYP=TYPEN.length;TYPEN.push(typ(START,0));
  var DX=[0,1,0,-1],DY=[-1,0,1,0],UM=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
  var FAHNEN=6,MUEHLE_VOLL=10;
  /* Kante eines Plättchens in Weltrichtung d */
  function kante(k,r,d){return TYPEN[k].p[(d-r+4)%4]}
  function karte(S){var m={},i;for(i=0;i<S.t.length;i++)m[S.t[i][0]+','+S.t[i][1]]=i;return m}
  function passtIn(S,m,k,x,y,r){
    if(m[x+','+y]!==undefined)return false;
    var d,n,nachbar=false;
    for(d=0;d<4;d++){
      n=m[(x+DX[d])+','+(y+DY[d])];if(n===undefined)continue;nachbar=true;
      var t=S.t[n];if(kante(t[2],t[3],(d+2)%4)!==kante(k,r,d))return false;
    }
    return nachbar;
  }
  function passt(S,x,y,r,k){return passtIn(S,karte(S),k===undefined?S.cur:k,x,y,r)}
  /* freie Plätze rund um die Karte */
  function rand_(S,m){
    var seen={},l=[];m=m||karte(S);
    S.t.forEach(function(t){for(var d=0;d<4;d++){var x=t[0]+DX[d],y=t[1]+DY[d],key=x+','+y;if(m[key]===undefined&&!seen[key]){seen[key]=1;l.push([x,y])}}});
    return l;
  }
  /* Drehungen ohne Doppelte (gleiches Bild, gleiche Teile) */
  var drehCache={};
  function drehungen(k){
    if(drehCache[k])return drehCache[k];
    var seen={},l=[];
    for(var r=0;r<4;r++){
      var sig=[0,1,2,3].map(function(d){return kante(k,r,d)}).join('')+'|'+TYPEN[k].s.map(function(s){return s.a+s.k.map(function(e){return (e+r)%4}).sort().join('')+s.plus}).sort().join(' ');
      if(!seen[sig]){seen[sig]=1;l.push(r)}
    }
    return drehCache[k]=l;
  }
  function legbar(S,k){
    var m=karte(S),f=rand_(S,m),i,r;
    for(i=0;i<f.length;i++)for(r=0;r<4;r++)if(passtIn(S,m,k,f[i][0],f[i][1],r))return true;
    return false;
  }
  /* Teil des Plättchens i, das in Weltrichtung d eine Kante hat */
  function teilAn(t,d){var e=(d-t[3]+4)%4,s=TYPEN[t[2]].s;for(var j=0;j<s.length;j++)if(s[j].k.indexOf(e)>=0)return j;return -1}
  /* zusammenhängendes Gebiet ab (Plättchen i, Teil j) */
  function gebiet(S,i,j,m){
    m=m||karte(S);
    var s=TYPEN[S.t[i][2]].s[j],g={a:s.a,zellen:[],offen:{},nOffen:0,groesse:0,plus:0,enden:0,um:0},seen={},plaettchen={},stapel=[[i,j]];
    if(s.a==='M'){
      g.zellen=[[i,j]];g.groesse=1;
      UM.forEach(function(u){var key=(S.t[i][0]+u[0])+','+(S.t[i][1]+u[1]);if(m[key]!==undefined)g.um++;else{g.offen[key]=1;g.nOffen++}});
      g.zu=g.um===8;return g;
    }
    seen[i*8+j]=1;
    while(stapel.length){
      var c=stapel.pop(),t=S.t[c[0]],teil=TYPEN[t[2]].s[c[1]];
      g.zellen.push(c);if(!plaettchen[c[0]]){plaettchen[c[0]]=1;g.groesse++}
      g.plus+=teil.plus;if(teil.a==='B'&&teil.k.length===1)g.enden++;
      for(var e=0;e<teil.k.length;e++){
        var d=(teil.k[e]+t[3])%4,x=t[0]+DX[d],y=t[1]+DY[d],key=x+','+y,n=m[key];
        if(n===undefined){if(!g.offen[key]){g.offen[key]=1;g.nOffen++}continue}
        var nj=teilAn(S.t[n],(d+2)%4);
        if(nj>=0&&!seen[n*8+nj]){seen[n*8+nj]=1;stapel.push([n,nj])}
      }
    }
    g.zu=g.nOffen===0;return g;
  }
  function wertZu(g,groesse){
    var n=groesse===undefined?g.groesse:groesse;
    return g.a==='W'?2*n+3*g.plus:g.a==='S'?3*n+2*g.plus:g.a==='B'?n+2*g.enden:MUEHLE_VOLL;
  }
  function wertOffen(g){return g.a==='W'||g.a==='S'?g.groesse+g.plus:g.a==='B'?g.groesse:g.um}
  /* Fähnchen eines Gebiets: [Plättchen, Teil, Spieler] */
  function fahnenIn(S,g){
    var z={};g.zellen.forEach(function(c){z[c[0]*8+c[1]]=1});
    return S.f.filter(function(f){return z[f[0]*8+f[1]]});
  }
  function mehrheit(n,fahnen){
    var c=[],max=0,i,l=[];for(i=0;i<n;i++)c.push(0);
    fahnen.forEach(function(f){c[f[2]]++;if(c[f[2]]>max)max=c[f[2]]});
    for(i=0;i<n;i++)if(max&&c[i]===max)l.push(i);
    return l;
  }
  /* ein Gebiet werten: Punkte gutschreiben, Fähnchen zurück */
  function werte(S,g,punkte){
    var fl=fahnenIn(S,g),an=mehrheit(S.n,fl);
    var e={art:g.a,zellen:g.zellen,punkte:punkte,an:an,fahnen:fl};
    an.forEach(function(p){S.pts[p]+=punkte;S.stat[p][g.a]+=punkte});
    fl.forEach(function(f){S.f.splice(S.f.indexOf(f),1);S.vorrat[f[2]]++});
    return e;
  }
  /* nach dem Legen von Plättchen i: alles, was jetzt fertig ist */
  function fertige(S,i){
    var m=karte(S),t=S.t[i],seen={},l=[];
    TYPEN[t[2]].s.forEach(function(s,j){
      if(s.a==='M'||seen[i*8+j])return;
      var g=gebiet(S,i,j,m);g.zellen.forEach(function(c){seen[c[0]*8+c[1]]=1});
      if(g.zu)l.push(g);
    });
    /* Mühlen ringsum, auch die eigene */
    for(var x=-1;x<=1;x++)for(var y=-1;y<=1;y++){
      var n=m[(t[0]+x)+','+(t[1]+y)];if(n===undefined)continue;
      TYPEN[S.t[n][2]].s.forEach(function(s,j){if(s.a==='M'){var g=gebiet(S,n,j,m);if(g.zu)l.push(g)}});
    }
    return l;
  }
  function ziehe(S){
    while(S.rest>0){
      var sum=0,k;for(k=0;k<S.pool.length;k++)sum+=S.pool[k];
      if(!sum)break;
      var z=Math.floor(Math.random()*sum);
      for(k=0;z>=S.pool[k];k++)z-=S.pool[k];
      S.pool[k]--;
      if(legbar(S,k)){S.cur=k;S.rest--;return true}
      S.ev.push(['weg',k]);
    }
    S.cur=-1;return false;
  }
  function schluss(S){
    S.ende=true;var m=karte(S),l=[],seen={};
    S.f.slice().forEach(function(f){
      if(seen[f[0]*8+f[1]])return;
      var g=gebiet(S,f[0],f[1],m);g.zellen.forEach(function(c){seen[c[0]*8+c[1]]=1});l.push(g);
    });
    l.sort(function(a,b){return 'BWSM'.indexOf(a.a)-'BWSM'.indexOf(b.a)||wertOffen(a)-wertOffen(b)});
    S.schluss=l.map(function(g){return werte(S,g,wertOffen(g))});
  }
  function start(n,cfg){
    var i,S={n:n,kurz:!!(cfg&&cfg.kurz),t:[[0,0,STARTTYP,0]],f:[],pool:TYPEN.map(function(t){return t.n}),cur:-1,rest:0,turn:0,
      pts:[],vorrat:[],stat:[],ev:[],z:0,ende:false,schluss:null};
    S.rest=S.gesamt=S.kurz?36:60;
    for(i=0;i<n;i++){S.pts.push(0);S.vorrat.push(FAHNEN);S.stat.push({W:0,S:0,B:0,M:0})}
    ziehe(S);return S;
  }
  /* welche Teile dürften nach diesem Legen ein Fähnchen bekommen? */
  function freieTeile(S,x,y,r){
    if(S.ende||S.vorrat[S.turn]<1)return[];
    var i=S.t.length,l=[],m;
    S.t.push([x,y,S.cur,r]);m=karte(S);
    TYPEN[S.cur].s.forEach(function(s,j){if(!fahnenIn(S,gebiet(S,i,j,m)).length)l.push(j)});
    S.t.pop();return l;
  }
  function zuege(S){
    var l=[];if(S.ende)return l;
    var m=karte(S);
    rand_(S,m).forEach(function(p){
      drehungen(S.cur).forEach(function(r){
        if(!passtIn(S,m,S.cur,p[0],p[1],r))return;
        l.push({t:'leg',x:p[0],y:p[1],r:r,f:-1});
        freieTeile(S,p[0],p[1],r).forEach(function(j){l.push({t:'leg',x:p[0],y:p[1],r:r,f:j})});
      });
    });
    return l;
  }
  function ganz(v){return typeof v==='number'&&v===Math.floor(v)&&v>-1000&&v<1000}
  function tue(S,z){
    if(S.ende||!z||z.t!=='leg'||!ganz(z.x)||!ganz(z.y)||!ganz(z.r)||!ganz(z.f)||z.r<0||z.r>3||z.f<-1)return false;
    if(!passt(S,z.x,z.y,z.r))return false;
    if(z.f>=0&&freieTeile(S,z.x,z.y,z.r).indexOf(z.f)<0)return false;
    var p=S.turn,i=S.t.length;
    S.ev=[];S.t.push([z.x,z.y,S.cur,z.r]);S.ev.push(['leg',p,i]);
    if(z.f>=0){S.f.push([i,z.f,p]);S.vorrat[p]--;S.ev.push(['fahne',p,i,z.f])}
    fertige(S,i).forEach(function(g){
      var e=werte(S,g,wertZu(g));S.ev.push(['wert',e]);
    });
    S.z++;S.turn=(p+1)%S.n;
    if(!ziehe(S)){S.turn=p;schluss(S)}
    return true;
  }
  function ende(S){
    if(!S.ende)return null;
    var max=Math.max.apply(null,S.pts),l=[];S.pts.forEach(function(v,i){if(v===max)l.push(i)});
    return{sieger:l.length===1?l[0]:-1,punkte:S.pts.slice()};
  }
  /* ---------- Computer ---------- */
  /* Anteil der restlichen Plättchen, die auf einen freien Platz passen */
  function passQuote(S,m,key,memo){
    var a=key.split(','),x=+a[0],y=+a[1],d,n,soll=[],sig='';
    for(d=0;d<4;d++){n=m[(x+DX[d])+','+(y+DY[d])];soll[d]=n===undefined?'':kante(S.t[n][2],S.t[n][3],(d+2)%4);sig+=soll[d]||'.'}
    if(memo[sig]!==undefined)return memo[sig];
    var sum=0,gut=0,k,r;
    for(k=0;k<S.pool.length;k++){
      if(!S.pool[k])continue;sum+=S.pool[k];
      for(r=0;r<4;r++){
        for(d=0;d<4;d++)if(soll[d]&&kante(k,r,d)!==soll[d])break;
        if(d===4){gut+=S.pool[k];break}
      }
    }
    return memo[sig]=sum?gut/sum:0;
  }
  /* erwarteter Wert eines Gebiets am Ende */
  function erwartet(S,g,m,memo,zuegeRest){
    if(g.zu)return wertZu(g);
    var p=1,key;
    if(g.a==='M'){
      var fehlt=8-g.um,w=Math.min(.93,.45+zuegeRest/50);
      p=zuegeRest?Math.pow(w,fehlt):0;
      return p*MUEHLE_VOLL+(1-p)*(g.um+Math.min(fehlt,zuegeRest*.12));
    }
    for(key in g.offen){
      var q=passQuote(S,m,key,memo);
      p*=q?(1-Math.pow(1-q,zuegeRest*.45))*.86:0;
      if(!p)break;
    }
    var voll=wertZu(g,g.groesse+g.nOffen*.8)+(g.a==='B'?2*Math.max(0,2-g.enden):0);
    return p*voll+(1-p)*(wertOffen(g)+(zuegeRest>8?g.nOffen*.25:0));
  }
  function fahnenWert(n,rest){
    var w=4*Math.min(1,rest/22),s=0,k;
    for(k=0;k<n;k++)s+=w*(1.25-k*.2);
    return s;
  }
  /* Bewertung der Lage aus Sicht von p: eigene Punkte und Aussichten gegen die besten anderen */
  function lage(S,p,memo,nurIch){
    var m=karte(S),v=[],seen={},i;
    var rest=S.rest/S.n;
    for(i=0;i<S.n;i++)v.push(S.pts[i]+fahnenWert(S.vorrat[i],S.rest));
    S.f.forEach(function(f){
      if(seen[f[0]*8+f[1]])return;
      var g=gebiet(S,f[0],f[1],m),z={};
      g.zellen.forEach(function(c){seen[c[0]*8+c[1]]=1;z[c[0]*8+c[1]]=1});
      var an=mehrheit(S.n,S.f.filter(function(x){return z[x[0]*8+x[1]]})),wert=erwartet(S,g,m,memo,S.rest);
      an.forEach(function(a){v[a]+=wert*(an.length>1?.85:1)});
    });
    if(nurIch)return v[p];
    var best=-1e9;for(i=0;i<S.n;i++)if(i!==p&&v[i]>best)best=v[i];
    return v[p]-best;
  }
  /* Zug auf einer Kopie ausführen, ohne zu ziehen */
  function probe(S,z){
    var p=S.turn,T={n:S.n,t:S.t.concat([[z.x,z.y,S.cur,z.r]]),f:S.f.slice(),pool:S.pool,pts:S.pts.slice(),vorrat:S.vorrat.slice(),stat:S.stat.map(function(){return{W:0,S:0,B:0,M:0}}),rest:S.rest,turn:p,ev:[]};
    var i=T.t.length-1;
    if(z.f>=0){T.f.push([i,z.f,p]);T.vorrat[p]--}
    fertige(T,i).forEach(function(g){werte(T,g,wertZu(g))});
    return T;
  }
  function bot(S,stufe,ms){
    var l=zuege(S);if(!l.length)return null;
    var p=S.turn,i,t0=Date.now();
    if(stufe<=1&&Math.random()<.65){
      var ohne=l.filter(function(z){return z.f<0}),z=ohne[Math.floor(Math.random()*ohne.length)];
      if(Math.random()<.4){var mit=l.filter(function(a){return a.f>=0&&a.x===z.x&&a.y===z.y&&a.r===z.r});if(mit.length)z=mit[Math.floor(Math.random()*mit.length)]}
      return z;
    }
    /* mischen, damit bei Zeitnot keine Ecke der Karte bevorzugt wird */
    for(i=l.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),h=l[i];l[i]=l[j];l[j]=h}
    var memo={},best=null,bv=-1e9,grenze=t0+(ms||90)*.92;
    for(i=0;i<l.length;i++){
      if(best&&Date.now()>grenze)break;
      var T=probe(S,l[i]),w=lage(T,p,memo,stufe<3)+(stufe<3?Math.random()*5:Math.random()*.05);
      if(w>bv){bv=w;best=l[i]}
    }
    return best;
  }
  return{min:2,max:4,standard:2,start:start,dran:function(S){return S.turn},zuege:zuege,tue:tue,ende:ende,bot:bot,
    TYPEN:TYPEN,DX:DX,DY:DY,FAHNEN:FAHNEN,MUEHLE_VOLL:MUEHLE_VOLL,kante:kante,passt:passt,karte:karte,freiePlaetze:rand_,drehungen:drehungen,freieTeile:freieTeile,gebiet:gebiet,fahnenIn:fahnenIn};
})();
if(typeof module!=='undefined')module.exports=REGELN;
