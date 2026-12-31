/* Elbland: eigenes Aufbau- und Handelsspiel an einem Fluss. Nur Logik, keine Anzeige.
   Rohstoffe: 0 Holz, 1 Ziegel, 2 Fisch, 3 Korn, 4 Eisen. Feldart 5 = Fluss. */
var REGELN=(function(){
  var NAMEN=['Holz','Ziegel','Fisch','Korn','Eisen'];
  var KOSTEN={weg:[1,0,0,1,0],faehre:[2,0,1,0,1],huette:[1,1,1,0,0],hof:[0,1,0,2,2],karte:[0,1,1,0,1]};
  /* Vorrat je Spieler */
  var MAXHUETTE=5,MAXHOF=4,MAXWEG=15,MAXFAEHRE=3,HORT=8,MAXZUG=420,MAXANGEBOT=3;
  var ZIELPUNKTE={kurz:8,normal:11};
  var KARTEN=[
    {n:'Deichwache',t:'Versetze das Hochwasser und nimm einem Nachbarn dort eine Karte.',z:10},
    {n:'Treidelkahn',t:'Der Kahn bringt dir zwei Rohstoffe deiner Wahl.',z:4},
    {n:'Marktschreier',t:'Nenne einen Rohstoff. Jede und jeder andere gibt dir davon eine Karte.',z:3},
    {n:'Zimmerleute',t:'Baue zwei Wege oder Fähren umsonst.',z:3},
    {n:'Chronik',t:'Ein Ruhmespunkt. Er zählt still für dich.',z:4}
  ];
  var ZIELE=[
    {id:'ufer',n:'Zwei Ufer',t:'Je zwei Bauten auf beiden Ufern',p:2},
    {id:'vielfalt',n:'Vielfalt',t:'Bauten an allen fünf Landschaften, drei Bauten',p:1},
    {id:'faehr',n:'Fährmeister',t:'Zwei eigene Fähren',p:2},
    {id:'bauer',n:'Großbauer',t:'Zwei eigene Höfe',p:1},
    {id:'deich',n:'Deichgraf',t:'Drei Deichwachen ausgespielt',p:2},
    {id:'elbe',n:'Am Strom',t:'Drei Bauten direkt an der Elbe',p:1},
    {id:'dorf',n:'Gründergeist',t:'Fünf Bauten gleichzeitig',p:1}
  ];

  /* ---------- Geometrie: sieben Reihen Sechsecke mit Spitze oben ---------- */
  var REIHEN=[3,4,5,4,5,4,3],R=100,W=R*Math.sqrt(3);
  var GEO=(function(){
    var F=[],E=[],K=[],ek={},kk={},r,i,j;
    for(r=0;r<REIHEN.length;r++)for(i=0;i<REIHEN[r];i++)F.push({r:r,x2:2*i-(REIHEN[r]-1),x:460+(i-(REIHEN[r]-1)/2)*W,y:120+r*150,e:[],k:[],nb:[]});
    F.forEach(function(f,fi){
      for(j=0;j<6;j++){
        var a=(-90+60*j)*Math.PI/180,x=f.x+R*Math.cos(a),y=f.y+R*Math.sin(a),s=Math.round(x/4)+'_'+Math.round(y/4);
        if(ek[s]===undefined){ek[s]=E.length;E.push({x:Math.round(x*10)/10,y:Math.round(y*10)/10,f:[],k:[],nb:[]})}
        f.e.push(ek[s]);E[ek[s]].f.push(fi);
      }
      for(j=0;j<6;j++){
        var u=f.e[j],v=f.e[(j+1)%6],t=Math.min(u,v)+'_'+Math.max(u,v);
        if(kk[t]===undefined){kk[t]=K.length;K.push({a:Math.min(u,v),b:Math.max(u,v),f:[]});E[u].k.push(kk[t]);E[v].k.push(kk[t]);E[u].nb.push(v);E[v].nb.push(u)}
        f.k.push(kk[t]);K[kk[t]].f.push(fi);
      }
    });
    F.forEach(function(f,fi){f.k.forEach(function(k){K[k].f.forEach(function(g){if(g!==fi)f.nb.push(g)})})});
    return{F:F,E:E,K:K};
  })();
  var NF=GEO.F.length,NE=GEO.E.length,NK=GEO.K.length;

  function zufall(n){return Math.floor(Math.random()*n)}
  function misch(a){for(var i=a.length-1;i>0;i--){var j=zufall(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
  function summe(a){var s=0,i;for(i=0;i<a.length;i++)s+=a[i];return s}
  function leer(){return[0,0,0,0,0]}
  function ganz(x,n){return typeof x==='number'&&x===Math.floor(x)&&x>=0&&x<n}
  function pips(z){return z?6-Math.abs(7-z):0}

  /* ---------- Landschaft würfeln ---------- */
  function fluss(){
    var weg,x,r,l,rechts,i,f,min,max;
    for(var v=0;v<200;v++){
      weg=[];x=[-2,0,2][zufall(3)];min=max=x;
      for(r=0;r<7;r++){
        if(r){var nx=x+(Math.random()<.5?-1:1);if(Math.abs(nx)>2)nx=x-(nx-x);x=nx}
        min=Math.min(min,x);max=Math.max(max,x);
        for(i=0;i<NF;i++)if(GEO.F[i].r===r&&GEO.F[i].x2===x){weg.push(i);break}
      }
      l=0;rechts=0;
      for(i=0;i<NF;i++){f=GEO.F[i];var q=GEO.F[weg[f.r]].x2;if(f.x2<q)l++;else if(f.x2>q)rechts++}
      if(l>=8&&rechts>=8&&max-min>=2)return weg;
    }
    return[1,5,9,13,18,22,26];
  }
  function land(){
    var weg=fluss(),felder=[],i,v,ok;
    for(i=0;i<NF;i++)felder.push({t:5,z:0});
    var arten=[0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,3,4,4,4],zahlen=[2,3,3,4,4,4,5,5,5,6,6,8,8,9,9,9,10,10,11,11,12];
    for(v=0;v<600;v++){
      misch(arten);misch(zahlen);var k=0;
      for(i=0;i<NF;i++){if(weg.indexOf(i)>=0)continue;felder[i].t=arten[k];felder[i].z=zahlen[k];k++}
      ok=true;var ufer=[{},{}];
      for(i=0;i<NF&&ok;i++){
        var f=felder[i];if(f.t===5)continue;
        ufer[GEO.F[i].x2<GEO.F[weg[GEO.F[i].r]].x2?0:1][f.t]=1;
        if(f.z===6||f.z===8)GEO.F[i].nb.forEach(function(j){var g=felder[j];if(g.z===6||g.z===8)ok=false});
        GEO.F[i].nb.forEach(function(j){if(felder[j].z===f.z)ok=false});
      }
      if(ok&&Object.keys(ufer[0]).length>=4&&Object.keys(ufer[1]).length>=4)break;
    }
    return{felder:felder,fluss:weg};
  }
  function landEcke(S,v){return GEO.E[v].f.some(function(f){return S.felder[f].t!==5})}
  function istFaehre(S,k){var f=GEO.K[k].f;return f.length===2&&S.felder[f[0]].t===5&&S.felder[f[1]].t===5}
  function wegGeht(S,k){return istFaehre(S,k)||GEO.K[k].f.some(function(f){return S.felder[f].t!==5})}
  /* 0 = westliches Ufer, 1 = östliches */
  function ufer(S,v){
    var f=GEO.E[v].f,i;for(i=0;i<f.length;i++)if(S.felder[f[i]].t!==5){var g=GEO.F[f[i]];return g.x2<GEO.F[S.fluss[g.r]].x2?0:1}
    return 0;
  }
  function amFluss(S,v){return GEO.E[v].f.some(function(f){return S.felder[f].t===5})}

  /* ---------- Partie ---------- */
  function start(n,cfg){
    n=Math.max(2,Math.min(4,n|0));cfg=cfg||{};
    var L=land(),kurz=cfg.kurz===true||cfg.kurz==='true',i,deck=[],folge=[];
    KARTEN.forEach(function(k,a){for(var j=0;j<k.z;j++)deck.push(a)});
    for(i=0;i<n;i++)folge.push(i);for(i=n-1;i>=0;i--)folge.push(i);
    var S={n:n,kurz:kurz,ziel:kurz?ZIELPUNKTE.kurz:ZIELPUNKTE.normal,felder:L.felder,fluss:L.fluss,
      ecke:[],hof:[],kante:[],res:[],karten:[],frisch:[],deck:misch(deck),wache:[],faehren:[],
      ziele:[],route:-1,rl:[],flut:-1,am:0,ph:'gruendung',folge:folge,fi:0,zuletzt:-1,
      w:[0,0],abwurf:[],ang:null,angn:0,gespielt:false,gratis:0,nach:'haupt',zug:0,ev:[],fertig:false,sieger:-1};
    for(i=0;i<NE;i++){S.ecke.push(-1);S.hof.push(0)}
    for(i=0;i<NK;i++)S.kante.push(-1);
    for(i=0;i<n;i++){S.res.push(leer());S.karten.push([0,0,0,0,0]);S.frisch.push([0,0,0,0,0]);S.wache.push(0);S.faehren.push(0);S.abwurf.push(0);S.rl.push(0)}
    var wahl=ZIELE.map(function(z,j){return j});misch(wahl);
    wahl.slice(0,3).forEach(function(j){S.ziele.push({z:j,wer:-1})});
    return S;
  }

  /* ---------- Abfragen ---------- */
  function zaehle(S,p){
    var h=0,o=0,w=0,v,k;
    for(v=0;v<NE;v++)if(S.ecke[v]===p){if(S.hof[v])o++;else h++}
    for(k=0;k<NK;k++)if(S.kante[k]===p&&!istFaehre(S,k))w++;
    return{huette:h,hof:o,weg:w,faehre:S.faehren[p]};
  }
  function punkte(S,p,alles){
    var P=0,v;
    for(v=0;v<NE;v++)if(S.ecke[v]===p)P+=S.hof[v]?2:1;
    if(S.route===p)P+=2;
    S.ziele.forEach(function(z){if(z.wer===p)P+=ZIELE[z.z].p});
    if(alles!==false)P+=S.karten[p][4];
    return P;
  }
  function kannZahlen(S,p,k){for(var i=0;i<5;i++)if(S.res[p][i]<k[i])return false;return true}
  function zahle(S,p,k){for(var i=0;i<5;i++)S.res[p][i]-=k[i]}
  function kurs(S,p){return S.faehren[p]>=2?2:S.faehren[p]?3:4}
  function frei(S,v){return S.ecke[v]<0&&landEcke(S,v)&&GEO.E[v].nb.every(function(u){return S.ecke[u]<0})}
  /* darf p an dieser Kante weiterbauen? Fremde Bauten unterbrechen den Weg */
  function anschluss(S,p,k){
    var K=GEO.K[k];
    return[K.a,K.b].some(function(v){
      if(S.ecke[v]===p)return true;if(S.ecke[v]>=0)return false;
      return GEO.E[v].k.some(function(j){return j!==k&&S.kante[j]===p});
    });
  }
  function wegOrte(S,p,faehre){
    var l=[],k,c=zaehle(S,p);
    for(k=0;k<NK;k++){
      if(S.kante[k]>=0||!wegGeht(S,k))continue;
      var f=istFaehre(S,k);if(faehre!==undefined&&f!==faehre)continue;
      if(f?c.faehre>=MAXFAEHRE:c.weg>=MAXWEG)continue;
      if(anschluss(S,p,k))l.push(k);
    }
    return l;
  }
  function huettenOrte(S,p){
    if(zaehle(S,p).huette>=MAXHUETTE)return[];
    var l=[],v;for(v=0;v<NE;v++)if(frei(S,v)&&GEO.E[v].k.some(function(k){return S.kante[k]===p}))l.push(v);
    return l;
  }
  function hofOrte(S,p){
    if(zaehle(S,p).hof>=MAXHOF)return[];
    var l=[],v;for(v=0;v<NE;v++)if(S.ecke[v]===p&&!S.hof[v])l.push(v);return l;
  }
  function flutZiele(S,p,f){
    var l=[];GEO.F[f].e.forEach(function(v){var q=S.ecke[v];if(q>=0&&q!==p&&summe(S.res[q])&&l.indexOf(q)<0)l.push(q)});return l;
  }
  /* längster zusammenhängender Weg von p (jede Strecke nur einmal) */
  function laenge(S,p){
    var best=0,benutzt={},mein=[],k;
    for(k=0;k<NK;k++)if(S.kante[k]===p)mein.push(k);
    if(!mein.length)return 0;
    var schritte=0;
    function geh(v,n){
      if(n>best)best=n;
      if(++schritte>4000||(n&&S.ecke[v]>=0&&S.ecke[v]!==p))return;
      GEO.E[v].k.forEach(function(j){
        if(S.kante[j]!==p||benutzt[j])return;benutzt[j]=1;geh(GEO.K[j].a===v?GEO.K[j].b:GEO.K[j].a,n+1);benutzt[j]=0;
      });
    }
    var seen={};mein.forEach(function(j){[GEO.K[j].a,GEO.K[j].b].forEach(function(v){if(!seen[v]){seen[v]=1;schritte=0;geh(v,0)}})});
    return best;
  }
  function routePruefen(S){
    var i,max=0;for(i=0;i<S.n;i++){S.rl[i]=laenge(S,i);if(S.rl[i]>max)max=S.rl[i]}
    var alt=S.route;
    if(max<5)S.route=-1;
    else if(alt<0||S.rl[alt]<max){
      var l=[];for(i=0;i<S.n;i++)if(S.rl[i]===max)l.push(i);
      S.route=l.length===1?l[0]:-1;
    }
    if(S.route>=0&&S.route!==alt)S.ev.push(['route',S.route,max]);
  }
  function erfuellt(S,p,id){
    var v,l=[];for(v=0;v<NE;v++)if(S.ecke[v]===p)l.push(v);
    if(id==='ufer'){var a=0;l.forEach(function(v){if(!ufer(S,v))a++});return a>=2&&l.length-a>=2}
    if(id==='vielfalt'){var t={};l.forEach(function(v){GEO.E[v].f.forEach(function(f){if(S.felder[f].t!==5)t[S.felder[f].t]=1})});return l.length>=3&&Object.keys(t).length===5}
    if(id==='faehr')return S.faehren[p]>=2;
    if(id==='bauer')return l.filter(function(v){return S.hof[v]}).length>=2;
    if(id==='deich')return S.wache[p]>=3;
    if(id==='elbe')return l.filter(function(v){return amFluss(S,v)}).length>=3;
    if(id==='dorf')return l.length>=5;
    return false;
  }
  function pruefeStand(S){
    routePruefen(S);
    if(S.ph==='gruendung')return;
    var p=S.am;
    S.ziele.forEach(function(z){if(z.wer<0&&erfuellt(S,p,ZIELE[z.z].id)){z.wer=p;S.ev.push(['ziel',p,z.z])}});
    if(!S.fertig&&punkte(S,p)>=S.ziel){S.fertig=true;S.sieger=p;S.ev.push(['sieg',p])}
  }

  /* ---------- Wer ist dran, was geht ---------- */
  function dran(S){
    if(S.ph==='gruendung')return S.folge[S.fi];
    if(S.ph==='abwurf')for(var i=0;i<S.n;i++){var p=(S.am+i)%S.n;if(S.abwurf[p]>0)return p}
    if(S.ph==='angebot')for(var j=1;j<S.n;j++){var q=(S.am+j)%S.n;if(S.ang.antw[q]===0)return q}
    return S.am;
  }
  function zuege(S){
    if(S.fertig)return[];
    var p=dran(S),l=[],i,j;
    if(S.ph==='gruendung'){
      if(S.zuletzt<0){for(i=0;i<NE;i++)if(frei(S,i))l.push({t:'huette',v:i})}
      else GEO.E[S.zuletzt].k.forEach(function(k){if(S.kante[k]<0&&wegGeht(S,k))l.push({t:'weg',k:k})});
      return l;
    }
    if(S.ph==='wurf')return[{t:'wurf'}];
    if(S.ph==='abwurf'){for(i=0;i<5;i++)if(S.res[p][i])l.push({t:'ab',r:i});return l}
    if(S.ph==='flut'){
      for(i=0;i<NF;i++){
        if(i===S.flut||S.felder[i].t===5)continue;
        var z=flutZiele(S,p,i);if(!z.length)l.push({t:'flut',f:i,von:-1});else z.forEach(function(q){l.push({t:'flut',f:i,von:q})});
      }
      return l;
    }
    if(S.ph==='angebot'){
      if(p===S.am){for(i=0;i<S.n;i++)if(S.ang.antw[i]===1)l.push({t:'waehle',mit:i});l.push({t:'waehle',mit:-1});return l}
      var will=S.ang.will;if(will.every(function(x,r){return S.res[p][r]>=x}))l.push({t:'ja'});
      l.push({t:'nein'});return l;
    }
    /* haupt */
    var gratis=S.gratis>0;
    if(gratis||kannZahlen(S,p,KOSTEN.weg))wegOrte(S,p,false).forEach(function(k){l.push({t:'weg',k:k})});
    if(gratis||kannZahlen(S,p,KOSTEN.faehre))wegOrte(S,p,true).forEach(function(k){l.push({t:'weg',k:k})});
    if(kannZahlen(S,p,KOSTEN.huette))huettenOrte(S,p).forEach(function(v){l.push({t:'huette',v:v})});
    if(kannZahlen(S,p,KOSTEN.hof))hofOrte(S,p).forEach(function(v){l.push({t:'hof',v:v})});
    if(S.deck.length&&kannZahlen(S,p,KOSTEN.karte))l.push({t:'karte'});
    if(!S.gespielt){
      var K=S.karten[p],F=S.frisch[p];
      if(K[0]-F[0]>0)l.push({t:'spiel',k:0});
      if(K[1]-F[1]>0)for(i=0;i<5;i++)for(j=i;j<5;j++)l.push({t:'spiel',k:1,r:i,r2:j});
      if(K[2]-F[2]>0)for(i=0;i<5;i++)l.push({t:'spiel',k:2,r:i});
      if(K[3]-F[3]>0&&wegOrte(S,p).length)l.push({t:'spiel',k:3});
    }
    var ku=kurs(S,p);
    for(i=0;i<5;i++)if(S.res[p][i]>=ku)for(j=0;j<5;j++)if(i!==j)l.push({t:'markt',gib:i,will:j});
    if(S.angn<MAXANGEBOT)for(i=0;i<5;i++)for(var n=1;n<=2;n++)if(S.res[p][i]>=n)for(j=0;j<5;j++)if(i!==j){var g=leer(),w=leer();g[i]=n;w[j]=1;l.push({t:'angebot',gib:g,will:w})}
    l.push({t:'ende'});
    return l;
  }

  function fuenf(a){return Array.isArray(a)&&a.length===5&&a.every(function(x){return ganz(x,40)})}

  function naechster(S){
    var i;S.am=(S.am+1)%S.n;S.ph='wurf';S.zug++;S.gespielt=false;S.gratis=0;S.angn=0;S.ang=null;
    for(i=0;i<S.n;i++)S.frisch[i]=[0,0,0,0,0];
    if(S.zug>=MAXZUG&&!S.fertig){
      var best=-1,wer=-1,gleich=false;
      for(i=0;i<S.n;i++){var P=punkte(S,i)*100+summe(S.res[i]);if(P>best){best=P;wer=i;gleich=false}else if(P===best)gleich=true}
      S.fertig=true;S.sieger=gleich?-1:wer;
    }
  }
  function handel(S,von,mit){
    var g=S.ang.gib,w=S.ang.will,i;
    for(i=0;i<5;i++){S.res[von][i]+=w[i]-g[i];S.res[mit][i]+=g[i]-w[i]}
    S.ev.push(['tausch',von,mit,g.slice(),w.slice()]);
  }
  function angebotWeiter(S){
    var i,offen=false,ja=[];
    for(i=0;i<S.n;i++){if(i===S.am)continue;if(S.ang.antw[i]===0)offen=true;else if(S.ang.antw[i]===1)ja.push(i)}
    if(offen)return;
    if(ja.length>1)return;/* der Anbieter sucht sich jemanden aus */
    if(ja.length)handel(S,S.am,ja[0]);else S.ev.push(['abgelehnt',S.am]);
    S.ang=null;S.ph='haupt';
  }

  function tue(S,z){
    if(!S||S.fertig||!z||typeof z!=='object')return false;
    var p=dran(S),t=z.t,i,ev=[];
    function fertig(){return true}
    function neu(){S.ev=ev}
    if(S.ph==='gruendung'){
      if(t==='huette'){
        if(S.zuletzt>=0||!ganz(z.v,NE)||!frei(S,z.v))return false;
        neu();S.ecke[z.v]=p;S.zuletzt=z.v;ev.push(['bau',p,'huette',z.v]);
        if(S.fi>=S.n){GEO.E[z.v].f.forEach(function(f){var r=S.felder[f].t;if(r!==5){S.res[p][r]++;ev.push(['ertrag',f,p,r,1])}})}
        return fertig();
      }
      if(t==='weg'){
        if(S.zuletzt<0||!ganz(z.k,NK)||S.kante[z.k]>=0||!wegGeht(S,z.k)||GEO.E[S.zuletzt].k.indexOf(z.k)<0)return false;
        neu();S.kante[z.k]=p;if(istFaehre(S,z.k))S.faehren[p]++;
        ev.push(['bau',p,istFaehre(S,z.k)?'faehre':'weg',z.k]);S.zuletzt=-1;S.fi++;
        if(S.fi>=S.folge.length){
          S.fi=S.folge.length-1;S.ph='wurf';S.am=0;S.zug=0;
          /* zu zweit bekommt, wer als Zweites zieht, eine Karte als Ausgleich */
          if(S.n===2){var wenig=0;for(i=1;i<5;i++)if(S.res[1][i]<S.res[1][wenig])wenig=i;S.res[1][wenig]++;ev.push(['ausgleich',1,wenig])}
        }
        return fertig();
      }
      return false;
    }
    if(S.ph==='wurf'){
      if(t!=='wurf')return false;
      neu();var a=1+zufall(6),b=1+zufall(6),s=a+b;S.w=[a,b];ev.push(['wurf',p,a,b]);
      if(s===7){
        var ab=false;for(i=0;i<S.n;i++){var n=summe(S.res[i]);S.abwurf[i]=n>HORT?Math.floor(n/2):0;if(S.abwurf[i])ab=true}
        S.nach='haupt';S.ph=ab?'abwurf':'flut';ev.push(['sieben',p]);
      }else{
        for(i=0;i<NF;i++){
          var f=S.felder[i];if(f.z!==s||f.t===5)continue;
          if(i===S.flut){ev.push(['nass',i]);continue}
          GEO.F[i].e.forEach(function(v){var q=S.ecke[v];if(q<0)return;var m=S.hof[v]?2:1;S.res[q][f.t]+=m;ev.push(['ertrag',i,q,f.t,m])});
        }
        S.ph='haupt';
      }
      pruefeStand(S);return true;
    }
    if(S.ph==='abwurf'){
      if(t!=='ab'||!ganz(z.r,5)||!S.res[p][z.r])return false;
      neu();S.res[p][z.r]--;S.abwurf[p]--;ev.push(['ab',p,z.r]);
      if(S.abwurf.every(function(x){return x<=0}))S.ph='flut';
      return true;
    }
    if(S.ph==='flut'){
      if(t!=='flut'||!ganz(z.f,NF)||z.f===S.flut||S.felder[z.f].t===5)return false;
      var ziele=flutZiele(S,p,z.f);
      if(ziele.length?ziele.indexOf(z.von)<0:z.von!==-1)return false;
      neu();S.flut=z.f;ev.push(['flut',p,z.f]);
      if(z.von>=0){
        var pool=[];S.res[z.von].forEach(function(n,r){while(n--)pool.push(r)});
        var r=pool[zufall(pool.length)];S.res[z.von][r]--;S.res[p][r]++;ev.push(['nimm',p,z.von,r]);
      }
      S.ph=S.nach;pruefeStand(S);return true;
    }
    if(S.ph==='angebot'){
      if(p===S.am){
        if(t!=='waehle'||(z.mit!==-1&&!(ganz(z.mit,S.n)&&S.ang.antw[z.mit]===1)))return false;
        neu();if(z.mit>=0)handel(S,p,z.mit);else ev.push(['zurueck',p]);
        S.ang=null;S.ph='haupt';pruefeStand(S);return true;
      }
      if(t==='ja'){if(!S.ang.will.every(function(x,r){return S.res[p][r]>=x}))return false}else if(t!=='nein')return false;
      neu();S.ang.antw[p]=t==='ja'?1:2;ev.push([t,p]);angebotWeiter(S);return true;
    }
    /* haupt */
    if(t==='ende'){neu();ev.push(['ende',p]);naechster(S);return true}
    if(t==='weg'){
      if(!ganz(z.k,NK)||S.kante[z.k]>=0||!wegGeht(S,z.k))return false;
      var fa=istFaehre(S,z.k),kost=fa?KOSTEN.faehre:KOSTEN.weg;
      if(wegOrte(S,p,fa).indexOf(z.k)<0||(!S.gratis&&!kannZahlen(S,p,kost)))return false;
      neu();if(S.gratis)S.gratis--;else zahle(S,p,kost);
      S.kante[z.k]=p;if(fa)S.faehren[p]++;ev.push(['bau',p,fa?'faehre':'weg',z.k]);pruefeStand(S);return true;
    }
    if(t==='huette'){
      if(!ganz(z.v,NE)||!kannZahlen(S,p,KOSTEN.huette)||huettenOrte(S,p).indexOf(z.v)<0)return false;
      neu();zahle(S,p,KOSTEN.huette);S.ecke[z.v]=p;ev.push(['bau',p,'huette',z.v]);pruefeStand(S);return true;
    }
    if(t==='hof'){
      if(!ganz(z.v,NE)||!kannZahlen(S,p,KOSTEN.hof)||hofOrte(S,p).indexOf(z.v)<0)return false;
      neu();zahle(S,p,KOSTEN.hof);S.hof[z.v]=1;ev.push(['bau',p,'hof',z.v]);pruefeStand(S);return true;
    }
    if(t==='karte'){
      if(!S.deck.length||!kannZahlen(S,p,KOSTEN.karte))return false;
      neu();zahle(S,p,KOSTEN.karte);var k=S.deck.pop();S.karten[p][k]++;S.frisch[p][k]++;ev.push(['karte',p,k]);pruefeStand(S);return true;
    }
    if(t==='spiel'){
      if(S.gespielt||!ganz(z.k,4)||S.karten[p][z.k]-S.frisch[p][z.k]<1)return false;
      if(z.k===1&&!(ganz(z.r,5)&&ganz(z.r2,5)))return false;
      if(z.k===2&&!ganz(z.r,5))return false;
      if(z.k===3&&!wegOrte(S,p).length)return false;
      neu();S.karten[p][z.k]--;S.gespielt=true;ev.push(['spiel',p,z.k,z.k===1?[z.r,z.r2]:z.k===2?z.r:0]);
      if(z.k===0){S.wache[p]++;S.ph='flut';S.nach='haupt'}
      else if(z.k===1){S.res[p][z.r]++;S.res[p][z.r2]++}
      else if(z.k===2){var bekam=[];for(i=0;i<S.n;i++)if(i!==p&&S.res[i][z.r]>0){S.res[i][z.r]--;S.res[p][z.r]++;bekam.push(i)}ev.push(['schrei',p,z.r,bekam])}
      else S.gratis=2;
      pruefeStand(S);return true;
    }
    if(t==='markt'){
      var ku=kurs(S,p);
      if(!ganz(z.gib,5)||!ganz(z.will,5)||z.gib===z.will||S.res[p][z.gib]<ku)return false;
      neu();S.res[p][z.gib]-=ku;S.res[p][z.will]++;ev.push(['markt',p,z.gib,z.will,ku]);return true;
    }
    if(t==='angebot'){
      if(S.angn>=MAXANGEBOT||!fuenf(z.gib)||!fuenf(z.will)||!summe(z.gib)||!summe(z.will))return false;
      for(i=0;i<5;i++)if(z.gib[i]>S.res[p][i]||(z.gib[i]&&z.will[i]))return false;
      neu();S.angn++;var antw=[];for(i=0;i<S.n;i++)antw.push(i===p?3:z.will.every(function(x,r){return S.res[i][r]>=x})?0:2);/* wer es nicht hat, sagt von selbst nein */
      S.ang={gib:z.gib.slice(),will:z.will.slice(),antw:antw};S.ph='angebot';ev.push(['angebot',p]);angebotWeiter(S);return true;
    }
    return false;
  }

  function ende(S){
    if(!S.fertig)return null;
    var P=[],i;for(i=0;i<S.n;i++)P.push(punkte(S,i));
    return{sieger:S.sieger,punkte:P,text:S.sieger<0?'Die Zeit ist um, Gleichstand.':'Ruhmespunkte nach '+Math.max(1,Math.ceil(S.zug/S.n))+' Runden:'};
  }

  /* ---------- Bots ---------- */
  /* Sie sehen nur, was am Platz sichtbar ist: eigene Karten, fremde nur als Anzahl. */
  function ertrag(S,p){
    var e=leer(),v;
    for(v=0;v<NE;v++)if(S.ecke[v]===p)GEO.E[v].f.forEach(function(f){var F=S.felder[f];if(F.t!==5&&f!==S.flut)e[F.t]+=pips(F.z)*(S.hof[v]?2:1)});
    return e;
  }
  var GEWICHT=[1.15,1.1,1,1.05,1];
  function eckenWert(S,p,v,hat){
    var w=0,arten={};
    GEO.E[v].f.forEach(function(f){
      var F=S.felder[f];if(F.t===5)return;
      var x=pips(F.z)*GEWICHT[F.t];
      if(!hat[F.t]&&!arten[F.t])x*=1.45;else x/=1+hat[F.t]*.05;
      arten[F.t]=1;w+=x;
    });
    w+=Object.keys(arten).length*.6;
    if(amFluss(S,v))w+=.5;
    return w;
  }
  /* wie weit ist es zu guten Bauplätzen? Breitensuche über freie Kanten */
  function wegPlan(S,p,hat){
    var abst=[],erste=[],q=[],v;
    for(v=0;v<NE;v++){abst.push(99);erste.push(-1)}
    for(v=0;v<NE;v++)if(S.ecke[v]===p||(S.ecke[v]<0&&GEO.E[v].k.some(function(k){return S.kante[k]===p}))){abst[v]=0;q.push(v)}
    for(var i=0;i<q.length;i++){
      v=q[i];if(abst[v]>=4||(S.ecke[v]>=0&&S.ecke[v]!==p))continue;
      GEO.E[v].k.forEach(function(k){
        if(S.kante[k]>=0||!wegGeht(S,k))return;
        var u=GEO.K[k].a===v?GEO.K[k].b:GEO.K[k].a,d=abst[v]+(istFaehre(S,k)?1.6:1);
        if(d<abst[u]){abst[u]=d;erste[u]=abst[v]?erste[v]:k;q.push(u)}
      });
    }
    var best=null;
    for(v=0;v<NE;v++){
      if(!abst[v]||abst[v]>4||!frei(S,v)||erste[v]<0)continue;
      var w=eckenWert(S,p,v,hat)/(1+abst[v]*.55);
      if(!best||w>best.w)best={w:w,v:v,k:erste[v],d:abst[v]};
    }
    return best;
  }
  function fehlt(res,k){var n=0,i;for(i=0;i<5;i++)n+=Math.max(0,k[i]-res[i]);return n}
  /* die Bauvorhaben mit Nutzen, das lohnendste zuerst */
  function vorhaben(S,p,stufe){
    var res=S.res[p],e=ertrag(S,p),l=[],c=zaehle(S,p),P=punkte(S,p),nah=S.ziel-P;
    function dazu(art,nutz,extra){
      var k=KOSTEN[art],i,schwer=0;
      for(i=0;i<5;i++){var m=Math.max(0,k[i]-res[i]);if(m)schwer+=m*(e[i]?Math.min(2.2,6/e[i]):2.6)}
      var o={art:art,kost:k,wert:nutz/(1+schwer*(stufe>2?.55:.4))},x;for(x in extra)o[x]=extra[x];l.push(o);
    }
    var ho=hofOrte(S,p);
    if(ho.length){
      var bv=-1,bw=-1;ho.forEach(function(v){var w=eckenWert(S,p,v,leer());if(w>bw){bw=w;bv=v}});
      dazu('hof',9+bw*.35+(nah<=1?20:0),{v:bv});
    }
    var hu=huettenOrte(S,p);
    if(hu.length){
      var hv=-1,hw=-1;hu.forEach(function(v){var w=eckenWert(S,p,v,e);if(w>hw){hw=w;hv=v}});
      dazu('huette',10+hw*.4+(nah<=1?20:0)+(ho.length?0:2),{v:hv});
    }
    if(!hu.length&&c.huette<MAXHUETTE){
      var plan=wegPlan(S,p,e);
      if(plan){
        var fa=istFaehre(S,plan.k);
        dazu(fa?'faehre':'weg',5.5+plan.w*.45+(fa?1.5:0),{k:plan.k});
      }
    }
    if(stufe>2){
      /* Handelsroute und Fährziele */
      var willRoute=S.route!==p&&S.rl[p]>=3,fz=S.ziele.some(function(z){return z.wer<0&&ZIELE[z.z].id==='faehr'});
      if(willRoute){
        var bk=-1,bl=S.rl[p];wegOrte(S,p,false).forEach(function(k){S.kante[k]=p;var n=laenge(S,p);S.kante[k]=-1;if(n>bl){bl=n;bk=k}});
        if(bk>=0&&bl>=5&&(S.route<0||bl>S.rl[S.route]))dazu('weg',nah<=2?30:12,{k:bk});
        else if(bk>=0)dazu('weg',4,{k:bk});
      }
      var fo=wegOrte(S,p,true);
      if(fo.length&&(fz&&S.faehren[p]<2||!S.faehren[p]))dazu('faehre',(fz?(S.faehren[p]?12:6):4)+(kurs(S,p)===4?2:0),{k:fo[0]});
    }
    if(S.deck.length){
      var deich=S.ziele.some(function(z){return z.wer<0&&ZIELE[z.z].id==='deich'});
      dazu('karte',5.5+(deich&&stufe>2?2:0)+(S.flut>=0&&GEO.F[S.flut].e.some(function(v){return S.ecke[v]===p})?2:0)+(nah<=1?6:0));
    }
    l.sort(function(a,b){return b.wert-a.wert});
    return l;
  }
  /* wie gut ist eine Kartenhand für die ersten Vorhaben? */
  function handWert(res,plan){
    var w=0,i;
    for(i=0;i<Math.min(3,plan.length);i++){
      var k=plan[i].kost,hat=0,n=0,j;for(j=0;j<5;j++){hat+=Math.min(res[j],k[j]);n+=k[j]}
      w+=(hat/n+(hat===n?.6:0))*plan[i].wert*[1,.5,.3][i];
    }
    return w+Math.min(summe(res),HORT)*.12;
  }
  function braucht(res,plan){
    var i,j;for(i=0;i<plan.length&&i<2;i++){var k=plan[i].kost;for(j=0;j<5;j++)if(res[j]<k[j])return j}
    return -1;
  }
  /* die Karte, die am wenigsten fehlt, wenn man sie abgibt */
  function ueberzaehlig(res,plan,min){
    var best=-1,bw=-1e9,j;
    for(j=0;j<5;j++){if(res[j]<(min||1))continue;var r=res.slice();r[j]-=(min||1);var w=handWert(r,plan)+res[j]*.01;if(w>bw){bw=w;best=j}}
    return best;
  }
  function flutWahl(S,p,l){
    var best=null,bw=-1e9;
    l.forEach(function(z){
      var F=S.felder[z.f],w=Math.random()*.3;
      GEO.F[z.f].e.forEach(function(v){var q=S.ecke[v];if(q<0)return;var x=pips(F.z)*(S.hof[v]?2:1);if(q===p)w-=x*2.2;else w+=x*(.6+punkte(S,q,false)/S.ziel)});
      if(z.von>=0)w+=2+punkte(S,z.von,false)*.4+Math.min(5,summe(S.res[z.von]))*.2;
      if(w>bw){bw=w;best=z}
    });
    return best;
  }
  function eins(l){return l[zufall(l.length)]}
  function bot(S,stufe){
    var l=zuege(S);if(l.length<2)return l[0]||null;
    var p=dran(S);
    stufe=stufe||2;
    if(stufe===1){
      if(S.ph==='haupt'){
        var bau=l.filter(function(z){return z.t==='huette'||z.t==='hof'});if(bau.length&&Math.random()<.75)return eins(bau);
        var w=l.filter(function(z){return z.t==='weg'});if(w.length&&Math.random()<.45)return eins(w);
        if(Math.random()<.2){var x=l.filter(function(z){return z.t==='karte'||z.t==='spiel'||z.t==='markt'});if(x.length)return eins(x)}
        return{t:'ende'};
      }
      return eins(l);
    }
    var K=JSON.parse(JSON.stringify(S)),i;
    /* fremde Hände und den Kartenstapel vergisst der Bot: er kennt nur die Anzahl */
    for(i=0;i<K.n;i++)if(i!==p){var n=summe(K.res[i]);K.res[i]=leer();for(var j=0;j<n;j++)K.res[i][(j+i)%5]++}
    if(K.ph==='gruendung'){
      var hat=ertrag(K,p);
      if(K.zuletzt<0){
        var bv=null,bw=-1;l.forEach(function(z){var w=eckenWert(K,p,z.v,hat)+Math.random()*(stufe>2?.2:5);if(w>bw){bw=w;bv=z}});return bv;
      }
      if(stufe<3&&Math.random()<.5)return eins(l);
      var plan=wegPlan(K,p,hat);
      return plan&&l.filter(function(z){return z.k===plan.k})[0]||eins(l);
    }
    var pl=vorhaben(K,p,stufe);
    if(K.ph==='abwurf'){var r=ueberzaehlig(K.res[p],pl);return{t:'ab',r:r}}
    if(K.ph==='flut'){
      /* die Zielliste stammt vom echten Stand, denn leere Hände sieht man */
      if(stufe<3&&Math.random()<.35)return eins(l);
      return flutWahl(K,p,l);
    }
    if(K.ph==='angebot'){
      if(p===K.am){
        var cand=l.filter(function(z){return z.mit>=0});
        if(!cand.length)return{t:'waehle',mit:-1};
        cand.sort(function(a,b){return punkte(K,a.mit,false)-punkte(K,b.mit,false)});return cand[0];
      }
      if(!l.some(function(z){return z.t==='ja'}))return{t:'nein'};
      var nachher=K.res[p].slice();for(i=0;i<5;i++)nachher[i]+=K.ang.gib[i]-K.ang.will[i];
      var vorher=handWert(K.res[p],pl),gewinn=handWert(nachher,pl)-vorher;
      var vorn=punkte(K,K.am,false)>=K.ziel-2;
      return{t:(stufe>2?gewinn>.35&&!vorn:gewinn>0)?'ja':'nein'};
    }
    /* haupt */
    var res=K.res[p],top=pl[0];
    function hat_(t,f){for(var i=0;i<l.length;i++)if(l[i].t===t&&(!f||f(l[i])))return l[i];return null}
    if(stufe<3&&Math.random()<.12)return{t:'ende'};
    /* Karten */
    var wache=hat_('spiel',function(z){return z.k===0});
    if(wache){
      var bedroht=K.flut>=0&&GEO.F[K.flut].e.some(function(v){return K.ecke[v]===p});
      var deich=stufe>2&&K.ziele.some(function(z){return z.wer<0&&ZIELE[z.z].id==='deich'});
      if(bedroht||deich||K.karten[p][0]>1||Math.random()<.2)return wache;
    }
    var schrei=hat_('spiel',function(z){return z.k===2});
    if(schrei){var f=braucht(res,pl);if(f>=0)return{t:'spiel',k:2,r:f}}
    if(hat_('spiel',function(z){return z.k===1})){
      var r1=braucht(res,pl);if(r1>=0){var r2c=res.slice();r2c[r1]++;var r2=braucht(r2c,pl);return{t:'spiel',k:1,r:r1,r2:r2<0?r1:r2}}
    }
    var zimmer=hat_('spiel',function(z){return z.k===3});
    if(zimmer&&pl.some(function(x){return x.art==='weg'||x.art==='faehre'}))return zimmer;
    if(K.gratis>0){
      var ziel=pl.filter(function(x){return x.art==='weg'||x.art==='faehre'})[0];
      var zg=ziel&&hat_('weg',function(z){return z.k===ziel.k});if(zg)return zg;
      var wp=wegPlan(K,p,ertrag(K,p));zg=wp&&hat_('weg',function(z){return z.k===wp.k});if(zg)return zg;
      var irgend=l.filter(function(z){return z.t==='weg'});if(irgend.length)return eins(irgend);
    }
    /* bauen: das oberste bezahlbare Vorhaben, sofern es nicht viel schlechter ist als das Sparziel */
    for(i=0;i<pl.length;i++){
      var v=pl[i];if(!kannZahlen(K,p,v.kost))continue;
      if(i>0&&v.wert<top.wert*.45&&summe(res)<=HORT-1)continue;
      var z=v.art==='karte'?hat_('karte'):v.art==='huette'?hat_('huette',function(z){return z.v===v.v}):v.art==='hof'?hat_('hof',function(z){return z.v===v.v}):hat_('weg',function(z){return z.k===v.k});
      if(z)return z;
    }
    var fehl=braucht(res,pl);
    if(fehl>=0){
      /* am Markt tauschen, wenn es den Plan wirklich voranbringt */
      var ku=kurs(K,p),jetzt=handWert(res,pl),best=null,bg=summe(res)>HORT-1?-2:.4;
      l.forEach(function(z){
        if(z.t!=='markt')return;var r=res.slice();r[z.gib]-=ku;r[z.will]++;var g=handWert(r,pl)-jetzt;if(g>bg){bg=g;best=z}
      });
      if(best)return best;
      if(K.angn<1&&Math.random()<(stufe>2?.55:.35)){
        var g=ueberzaehlig(res,pl);
        if(g>=0&&g!==fehl){
          var menge=res[g]>=3?2:1;
          return{t:'angebot',gib:[0,1,2,3,4].map(function(i){return i===g?menge:0}),will:[0,1,2,3,4].map(function(i){return i===fehl?1:0})};
        }
      }
    }
    if(summe(res)>HORT){
      var kauf=hat_('karte')||hat_('weg')||hat_('markt');if(kauf)return kauf;
    }
    return{t:'ende'};
  }
  return{
    min:2,max:4,standard:3,
    NAMEN:NAMEN,KOSTEN:KOSTEN,KARTEN:KARTEN,ZIELE:ZIELE,GEO:GEO,HORT:HORT,ZIELPUNKTE:ZIELPUNKTE,MAXANGEBOT:MAXANGEBOT,
    start:start,dran:dran,zuege:zuege,tue:tue,ende:ende,bot:bot,
    punkte:punkte,kurs:kurs,zaehle:zaehle,istFaehre:istFaehre,wegOrte:wegOrte,huettenOrte:huettenOrte,hofOrte:hofOrte,
    flutZiele:flutZiele,kannZahlen:kannZahlen,pips:pips
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
