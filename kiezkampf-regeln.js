/* Kiezkampf: Regeln und Computergegner. Nur Logik, der Spielstand S ist reines JSON. */
var REGELN=(function(){
  var GEBIETE=[
    'Altstadt','Alte Neustadt','Leipziger Straße','Werder','Neue Neustadt','Neustädter See','Kannenstieg','Rothensee',
    'Olvenstedt','Neu Olvenstedt','Diesdorf','Stadtfeld West','Stadtfeld Ost','Sudenburg','Lemsdorf','Ottersleben',
    'Reform','Hopfengarten','Buckau','Fermersleben','Salbke','Westerhüsen',
    'Herrenkrug','Berliner Chaussee','Cracau','Prester','Pechau','Randau'];
  var NACHBARN=[[1,2,3,12,13],[0,4,9,12,22],[0,13,14,16,18],[0,18,24],[1,5,6,7,9],[4,6,7],[4,5,8,9],[4,5],[6,9,10],[1,4,6,8,10,11,12],[8,9,11,13,15],[9,10,12,13],[0,1,9,11,13],[0,2,10,11,12,14,15],[2,13,15,16,17],[10,13,14,17],[2,14,17,18,19],[14,15,16,19,20],[2,3,16,19],[16,17,18,20],[17,19,21],[20,27],[1,23],[22,24],[3,23,25],[24,26],[25,27],[21,26]];
  var BEZIRKE=[
    {n:'Innenstadt',b:3,g:[0,1,2,3]},{n:'Nord',b:2,g:[4,5,6,7]},{n:'West',b:3,g:[8,9,10,11,12]},
    {n:'Südwest',b:3,g:[13,14,15,16,17]},{n:'Elbsüd',b:2,g:[18,19,20,21]},{n:'Ostufer',b:4,g:[22,23,24,25,26,27]}];
  var BEZ=[];BEZIRKE.forEach(function(z,i){z.g.forEach(function(g){BEZ[g]=i})});
  var WAHR=[
    {id:'dom',g:0,n:'Dom',t:'Wer hier verteidigt, zählt beim besten Würfel 1 mehr.'},
    {id:'zita',g:0,n:'Grüne Zitadelle',t:'Am Ende deines Zuges ziehst du immer eine Karte.'},
    {id:'bahn',g:12,n:'Hauptbahnhof',t:'Du darfst am Zugende zweimal umziehen.'},
    {id:'turm',g:22,n:'Jahrtausendturm',t:'Von hier aus gewinnst du auch bei Gleichstand.'},
    {id:'park',g:23,n:'Elbauenpark',t:'Zu Beginn deines Zuges kommt hier 1 Figur gratis dazu.'},
    {id:'stadion',g:24,n:'Stadion',t:'Du bekommst 2 Figuren mehr Verstärkung.'}];
  var KARTEN=[
    {n:'Eisdielenrunde',t:'3 Figuren zusätzlich zum Setzen.',wann:['setz']},
    {n:'Nachtbahn',t:'Fahre Figuren von einem deiner Gebiete in ein beliebiges anderes.',wann:['setz','kampf','zieh']},
    {n:'Glücksschal',t:'Dein nächstes Ziel: dein bester Würfel zählt 1 mehr.',wann:['setz','kampf']},
    {n:'Regenschauer',t:'In einem fremden Gebiet gehen 2 Figuren heim. Eine bleibt immer.',wann:['setz','kampf','zieh']},
    {n:'Türsteher',t:'Ein eigenes Gebiet verteidigt mit 1 mehr, bis du wieder dran bist.',wann:['setz','kampf','zieh']}];
  var N=28,MAXRUNDE=30,KURZRUNDE=8,HAND=3,ZIEL={2:150,3:115,4:95},START={2:30,3:24,4:20};

  function ganz(x){return typeof x==='number'&&x===Math.floor(x)}
  function feld(x){return ganz(x)&&x>=0&&x<N}
  function meine(S,p){var l=[],i;for(i=0;i<N;i++)if(S.g[i].o===p)l.push(i);return l}
  function bezirkVon(S,b){var g=BEZIRKE[b].g,o=S.g[g[0]].o,i;for(i=1;i<g.length;i++)if(S.g[g[i]].o!==o)return -1;return o}
  function hat(S,p,id){for(var i=0;i<WAHR.length;i++)if(WAHR[i].id===id)return S.g[WAHR[i].g].o===p;return false}
  function verstaerkung(S,p){
    var n=meine(S,p).length;if(!n)return{gebiete:0,bonus:0,stadion:0,summe:0};
    var a=Math.max(3,Math.floor(n/3)),b=0,s=hat(S,p,'stadion')?2:0;
    BEZIRKE.forEach(function(z,i){if(bezirkVon(S,i)===p)b+=z.b});
    return{gebiete:a,bonus:b,stadion:s,summe:a+b+s};
  }
  /* Punkte: jedes Gebiet 1, jeder ganze Bezirk seinen Bonus, jedes Wahrzeichen 1 */
  function punkte(S,p){
    var s=meine(S,p).length;
    BEZIRKE.forEach(function(z,i){if(bezirkVon(S,i)===p)s+=z.b});
    WAHR.forEach(function(w){if(S.g[w.g].o===p)s++});
    return s;
  }
  function figuren(S,p){var s=0,i;for(i=0;i<N;i++)if(S.g[i].o===p)s+=S.g[i].f;return s}
  function misch(l){for(var i=l.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}

  function start(n,cfg){
    cfg=cfg||{};n=Math.max(2,Math.min(4,n|0||2));
    var S={n:n,kurz:cfg.kurz===true||cfg.kurz==='true',g:[],am:0,runde:1,ph:'setz',frei:0,hand:[],deck:[],ab:[],raus:[],mauer:[],schal:-2,erob:false,umz:1,rueck:null,sieger:null,ev:null,nr:0,sp:[]},i,p,l=[];
    S.ziel=ZIEL[n];
    for(i=0;i<N;i++)l.push(i);
    var versuch=0,fertig;
    do{
      misch(l);S.g=[];for(i=0;i<N;i++)S.g[l[i]]={o:i%n,f:1};
      fertig=BEZIRKE.every(function(z,b){return bezirkVon(S,b)<0});
    }while(!fertig&&++versuch<50);
    for(p=0;p<n;p++){
      var m=meine(S,p),rand=m.filter(function(g){return NACHBARN[g].some(function(x){return S.g[x].o!==p})}),rest=START[n]+(p?1:0)-m.length;
      for(i=0;i<rest;i++){var q=rand.length&&Math.random()<.8?rand:m;S.g[q[Math.floor(Math.random()*q.length)]].f++}
      S.hand.push([]);S.raus.push(false);S.mauer.push(-1);S.sp.push(0);
    }
    for(i=0;i<20;i++)S.deck.push(i%5);misch(S.deck);
    beginn(S);
    /* wer anfängt, bekommt nur die Hälfte */
    S.frei=Math.ceil(S.frei/2);
    return S;
  }
  function beginn(S){
    var p=S.am,park=-1;
    S.mauer[p]=-1;S.schal=-2;S.erob=false;S.rueck=null;S.umz=1;S.ph='setz';
    if(hat(S,p,'park')){S.g[23].f++;park=23}
    var v=verstaerkung(S,p);S.frei=v.summe;
    return{p:p,v:v,park:park};
  }
  function beende(S,sieger,grund){
    S.ph='ende';S.sieger=sieger;S.grund=grund;S.frei=0;S.rueck=null;
  }
  /* in der kurzen Partie zählt das gesammelte Konto samt einer letzten Wertung, sonst das, was jetzt gehalten wird */
  function stand(S,p){return S.kurz?S.sp[p]:punkte(S,p)}
  function nachPunkten(S,grund){
    var best=-1,w=-1,i,v;
    for(i=0;i<S.n;i++)if(S.kurz&&!S.raus[i])S.sp[i]+=punkte(S,i);
    for(i=0;i<S.n;i++){if(S.raus[i])continue;v=stand(S,i)*10000+figuren(S,i);if(v>best){best=v;w=i}else if(v===best)w=-1}
    beende(S,w,grund);
  }
  function zieheKarte(S,p){
    if(S.hand[p].length>=HAND)return -1;
    if(!S.deck.length){S.deck=misch(S.ab);S.ab=[]}
    if(!S.deck.length)return -1;
    var k=S.deck.pop();S.hand[p].push(k);return k;
  }
  /* Zug beenden: Karte ziehen, nächsten Platz bestimmen, Ziel und Rundengrenze prüfen */
  function weiter(S){
    var p=S.am,karte=-1;
    if(S.erob||hat(S,p,'zita'))karte=zieheKarte(S,p);
    var q=p,i;
    for(i=0;i<S.n;i++){q=(q+1)%S.n;if(!S.raus[q])break}
    var max=S.kurz?KURZRUNDE:MAXRUNDE;
    if(q<=p){S.runde++;if(S.runde>max){S.runde=max;nachPunkten(S,'runden');return{karte:karte,kp:p}}}
    S.am=q;
    var plus=0;
    if(S.kurz&&S.runde>1){plus=punkte(S,q);S.sp[q]+=plus;if(S.sp[q]>=S.ziel){beende(S,q,'ziel');return{karte:karte,kp:p}}}
    var b=beginn(S);b.karte=karte;b.kp=p;b.plus=plus;return b;
  }

  /* ---------- Würfel ----------
     Jede Seite zählt nur ihren besten Würfel. Höher gewinnt, ab 3 Augen Abstand gehen 2 Figuren heim.
     Gleichstand: beide Seiten verlieren 1, gegen die letzte Figur trifft er nur den Verteidiger. */
  function wuerfel(n){var l=[];while(n--)l.push(1+Math.floor(Math.random()*6));return l.sort(function(a,b){return b-a})}
  function werte(S,von,nach){
    var d=S.g[nach].o,plusD=0,plusA=S.schal===nach?1:0;
    if(nach===0)plusD++;
    if(S.mauer[d]===nach)plusD++;
    return{a:plusA,d:plusD,turm:von===22};
  }
  /* Verluste [Angreifer, Verteidiger] bei bestem Würfel a gegen d, eingesetzt na bzw. vorhanden fd */
  function verluste(a,d,na,fd,turm){
    if(a===d)return turm||fd===1?[0,1]:[1,1];
    var x=Math.abs(a-d)>=3?2:1;
    return a>d?[0,Math.min(x,fd)]:[Math.min(x,na),0];
  }
  function duell(S,von,nach){
    var A=S.g[von],D=S.g[nach],na=Math.min(3,A.f-1),nd=Math.min(2,D.f),w=werte(S,von,nach),a=wuerfel(na),d=wuerfel(nd),
      v=verluste(a[0]+w.a,d[0]+w.d,na,D.f,w.turm);
    A.f-=v[0];D.f-=v[1];
    return{a:a,d:d,pa:w.a,pd:w.d,va:v[0],vd:v[1]};
  }
  function erobere(S,von,nach,na){
    var p=S.am,d=S.g[nach].o,aus=false;
    S.g[nach].o=p;S.erob=true;S.mauer[d]=S.mauer[d]===nach?-1:S.mauer[d];S.schal=-2;
    var min=Math.max(1,Math.min(na,S.g[von].f-1)),max=S.g[von].f-1;
    if(!meine(S,d).length){
      S.raus[d]=true;aus=true;
      while(S.hand[d].length){var k=S.hand[d].shift();if(S.hand[p].length<HAND)S.hand[p].push(k);else S.ab.push(k)}
    }
    if(min>=max){S.g[nach].f=max;S.g[von].f-=max;S.ph='kampf';S.rueck=null}
    else{S.g[nach].f=min;S.g[von].f-=min;S.ph='rueck';S.rueck={von:von,nach:nach,min:min}}
    if(S.raus.filter(function(x){return !x}).length<2)beende(S,p,'alle');
    return aus?d:-1;
  }

  /* zusammenhängende eigene Gebiete ab g */
  function verbunden(S,g){
    var p=S.g[g].o,l=[g],gesehen={},i=0;gesehen[g]=1;
    while(i<l.length){NACHBARN[l[i++]].forEach(function(x){if(!gesehen[x]&&S.g[x].o===p){gesehen[x]=1;l.push(x)}})}
    l.shift();return l;
  }
  function kartenZiele(S,k){
    var p=S.am,l=[],i,j;
    if(k===0||k===2)return [{}];
    if(k===3){for(i=0;i<N;i++)if(S.g[i].o!==p&&S.g[i].f>1)l.push({g:i})}
    else if(k===4){for(i=0;i<N;i++)if(S.g[i].o===p&&S.mauer[p]!==i)l.push({g:i})}
    else{var m=meine(S,p);for(i=0;i<m.length;i++)if(S.g[m[i]].f>1)for(j=0;j<m.length;j++)if(i!==j)l.push({von:m[i],nach:m[j],n:S.g[m[i]].f-1})}
    return l;
  }
  function karteGeht(S,i){
    var k=S.hand[S.am][i];
    if(k===undefined||KARTEN[k].wann.indexOf(S.ph)<0)return false;
    if(k===2&&S.schal!==-2)return false;
    return true;
  }

  function zuege(S){
    var l=[],p=S.am,i;
    if(S.ph==='ende')return l;
    if(S.ph==='rueck'){
      var r=S.rueck,max=S.g[r.von].f-1;
      for(i=0;i<=max;i++)l.push({t:'rueck',n:i});
      return l;
    }
    var m=meine(S,p);
    if(S.ph==='setz'){
      m.forEach(function(g){l.push({t:'setz',g:g,n:1});if(S.frei>1)l.push({t:'setz',g:g,n:S.frei})});
    }else if(S.ph==='kampf'){
      m.forEach(function(g){
        if(S.g[g].f<2)return;
        NACHBARN[g].forEach(function(x){if(S.g[x].o!==p){l.push({t:'angriff',von:g,nach:x,n:Math.min(3,S.g[g].f-1)});l.push({t:'durch',von:g,nach:x})}});
      });
      l.push({t:'fertig'});
    }else{
      if(S.umz>0)m.forEach(function(g){
        var f=S.g[g].f;if(f<2)return;
        verbunden(S,g).forEach(function(x){l.push({t:'umzug',von:g,nach:x,n:f-1});if(f>2)l.push({t:'umzug',von:g,nach:x,n:Math.ceil((f-1)/2)})});
      });
      l.push({t:'schluss'});
    }
    S.hand[p].forEach(function(k,j){
      if(!karteGeht(S,j))return;
      kartenZiele(S,k).forEach(function(z){var o={t:'karte',i:j},key;for(key in z)o[key]=z[key];l.push(o)});
    });
    return l;
  }

  function tue(S,z){
    if(!S||S.ph==='ende'||!z||typeof z!=='object')return false;
    var p=S.am,g=S.g,ev=null;
    if(z.t==='setz'){
      if(S.ph!=='setz'||!feld(z.g)||g[z.g].o!==p||!ganz(z.n)||z.n<1||z.n>S.frei)return false;
      g[z.g].f+=z.n;S.frei-=z.n;if(!S.frei)S.ph='kampf';
      ev={k:'setz',g:z.g,n:z.n,p:p};
    }else if(z.t==='angriff'||z.t==='durch'){
      if(S.ph!=='kampf'||!feld(z.von)||!feld(z.nach)||g[z.von].o!==p||g[z.nach].o===p||NACHBARN[z.von].indexOf(z.nach)<0||g[z.von].f<2)return false;
      var na=Math.min(3,g[z.von].f-1);
      if(z.t==='angriff'&&z.n!==undefined){if(!ganz(z.n)||z.n!==na)return false}
      if(S.schal===-1)S.schal=z.nach;else if(S.schal>=0&&S.schal!==z.nach)S.schal=-2;
      var d=g[z.nach].o,va=0,vd=0,r,runden=0,fa=g[z.von].f,fd=g[z.nach].f;
      do{r=duell(S,z.von,z.nach);va+=r.va;vd+=r.vd;runden++;na=r.a.length}
      while(z.t==='durch'&&g[z.nach].f>0&&g[z.von].f>1);
      ev={k:'kampf',von:z.von,nach:z.nach,p:p,d:d,a:r.a,dw:r.d,pa:r.pa,pd:r.pd,va:va,vd:vd,lva:r.va,lvd:r.vd,runden:runden,fa:fa,fd:fd,nimm:false,aus:-1};
      if(!g[z.nach].f){ev.nimm=true;ev.aus=erobere(S,z.von,z.nach,na)}
    }else if(z.t==='fertig'){
      if(S.ph!=='kampf')return false;
      S.ph='zieh';S.umz=hat(S,p,'bahn')?2:1;S.schal=-2;ev={k:'fertig',p:p};
    }else if(z.t==='rueck'){
      if(S.ph!=='rueck'||!ganz(z.n)||z.n<0||z.n>g[S.rueck.von].f-1)return false;
      var a=S.rueck;g[a.von].f-=z.n;g[a.nach].f+=z.n;S.rueck=null;S.ph='kampf';
      ev={k:'zieh',von:a.von,nach:a.nach,n:z.n,p:p};
    }else if(z.t==='umzug'){
      if(S.ph!=='zieh'||S.umz<1||!feld(z.von)||!feld(z.nach)||z.von===z.nach||g[z.von].o!==p||g[z.nach].o!==p||!ganz(z.n)||z.n<1||z.n>g[z.von].f-1||verbunden(S,z.von).indexOf(z.nach)<0)return false;
      g[z.von].f-=z.n;g[z.nach].f+=z.n;S.umz--;
      ev={k:'zieh',von:z.von,nach:z.nach,n:z.n,p:p};
      if(!S.umz)ev.zug=weiter(S);
    }else if(z.t==='schluss'){
      if(S.ph!=='zieh')return false;
      ev={k:'schluss',p:p};ev.zug=weiter(S);
    }else if(z.t==='karte'){
      if(!ganz(z.i)||z.i<0||!karteGeht(S,z.i))return false;
      var k=S.hand[p][z.i];
      ev={k:'karte',karte:k,p:p};
      if(k===0){S.frei+=3}
      else if(k===2){S.schal=-1}
      else if(k===3){if(!feld(z.g)||g[z.g].o===p||g[z.g].f<2)return false;var x=Math.min(2,g[z.g].f-1);g[z.g].f-=x;ev.g=z.g;ev.n=x}
      else if(k===4){if(!feld(z.g)||g[z.g].o!==p||S.mauer[p]===z.g)return false;S.mauer[p]=z.g;ev.g=z.g}
      else{if(!feld(z.von)||!feld(z.nach)||z.von===z.nach||g[z.von].o!==p||g[z.nach].o!==p||!ganz(z.n)||z.n<1||z.n>g[z.von].f-1)return false;
        g[z.von].f-=z.n;g[z.nach].f+=z.n;ev.von=z.von;ev.nach=z.nach;ev.n=z.n}
      S.hand[p].splice(z.i,1);S.ab.push(k);
    }else return false;
    S.ev=ev;S.nr++;
    return true;
  }

  function ende(S){
    if(S.ph!=='ende')return null;
    var p=[],i;for(i=0;i<S.n;i++)p.push(stand(S,i));
    return{sieger:S.sieger,punkte:p,text:S.grund==='alle'?'Die ganze Stadt trägt eine Farbe.':S.grund==='ziel'?'Punktziel '+S.ziel+' erreicht.':'Nach der letzten Runde zählen die Punkte.'};
  }

  /* ---------- Computer ---------- */
  var VERT={};
  /* Verteilung des besten Würfels */
  function bester(n){var l=[0,0,0,0,0,0,0],k;for(k=1;k<=6;k++)l[k]=Math.pow(k/6,n)-Math.pow((k-1)/6,n);return l}
  var CHANCE={};
  /* Wahrscheinlichkeit, mit a Figuren (im Ausgangsgebiet) ein Gebiet mit d Figuren zu holen */
  function chance(a,d,pa,pd,turm){
    if(d<=0)return 1;if(a<2)return 0;
    if(a>24||d>24){var s=24/Math.max(a,d);a=Math.max(2,Math.round(a*s));d=Math.max(1,Math.round(d*s))}
    var key=a+','+d+','+pa+','+pd+(turm?'t':'');if(CHANCE[key]!==undefined)return CHANCE[key];
    var na=Math.min(3,a-1),nd=Math.min(2,d),vk=na+'/'+nd+'/'+pa+'/'+pd,A=VERT[vk],i,j;
    if(!A){A=VERT[vk]=[];var x=bester(na),y=bester(nd);for(i=1;i<=6;i++)for(j=1;j<=6;j++)A.push([x[i]*y[j],i+pa,j+pd])}
    var sum=0;
    for(i=0;i<36;i++){var v=verluste(A[i][1],A[i][2],na,d,turm);sum+=A[i][0]*chance(a-v[0],d-v[1],pa,pd,turm)}
    return CHANCE[key]=sum;
  }
  function feinde(S,g,p){return NACHBARN[g].filter(function(x){return S.g[x].o!==p})}
  function druck(S,g,p){var s=0;feinde(S,g,p).forEach(function(x){s+=S.g[x].f-1});return s}
  /* wie viel ist es wert, Gebiet x zu holen? */
  function wert(S,x,p){
    var z=BEZIRKE[BEZ[x]],d=S.g[x].o,fehlt=0,hab=0,i;
    for(i=0;i<z.g.length;i++){if(S.g[z.g[i]].o===p)hab++;else fehlt++}
    var w=1+(hab/z.g.length)*z.b*.9+(fehlt===1?z.b*1.6:0);
    if(bezirkVon(S,BEZ[x])===d)w+=z.b*1.4;
    WAHR.forEach(function(k){if(k.g===x)w+=.8});
    var rest=meine(S,d).length;if(rest<=3)w+=(4-rest)*1.2+S.hand[d].length;
    /* der Führende wird lieber gebremst */
    var fuehrt=true,pd=punkte(S,d);for(i=0;i<S.n;i++)if(i!==d&&i!==p&&punkte(S,i)>pd)fuehrt=false;
    if(fuehrt&&S.n>2)w+=.5;
    return w;
  }
  function moegliche(S,p){
    var l=[];
    meine(S,p).forEach(function(g){
      if(S.g[g].f<2)return;
      feinde(S,g,p).forEach(function(x){
        var w=werte(S,g,x),c=chance(S.g[g].f,S.g[x].f,S.schal===-1?1:w.a,w.d,w.turm),v=wert(S,x,p);
        l.push({von:g,nach:x,c:c,v:v,s:c*(v+1.2)-(1-c)*1.4+Math.min(.5,(S.g[g].f-S.g[x].f)*.05)});
      });
    });
    l.sort(function(a,b){return b.s-a.s});return l;
  }
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  function kartenIdx(S,k){var i=S.hand[S.am].indexOf(k);return i>=0&&karteGeht(S,i)?i:-1}
  /* beste Wahl nach einer Bewertung */
  function top(l,f){var b=null,bv=-1e9;l.forEach(function(x){var v=f(x);if(v>bv){bv=v;b=x}});return b}

  function leicht(S){
    var p=S.am,m=meine(S,p),l;
    if(S.ph==='setz'){
      if(S.hand[p].length&&Math.random()<.4){l=zuege(S).filter(function(z){return z.t==='karte'});if(l.length)return zufall(l)}
      return{t:'setz',g:zufall(m),n:Math.ceil(S.frei/2)};
    }
    if(S.ph==='rueck')return{t:'rueck',n:Math.floor(Math.random()*S.g[S.rueck.von].f)};
    l=zuege(S);
    if(S.ph==='kampf'){
      var a=l.filter(function(z){return z.t==='durch'&&S.g[z.von].f>S.g[z.nach].f});
      if(!a.length)a=l.filter(function(z){return z.t==='angriff'&&S.g[z.von].f>2});
      return a.length&&Math.random()<(S.erob?.45:.75)?zufall(a):{t:'fertig'};
    }
    var u=l.filter(function(z){return z.t==='umzug'});
    return u.length&&Math.random()<.35?zufall(u):{t:'schluss'};
  }

  function klug(S,stark){
    var p=S.am,m=meine(S,p),rand=m.filter(function(g){return feinde(S,g,p).length}),i,b;
    function frontwert(g){ /* wie dringend braucht g Figuren? */
      var bez=bezirkVon(S,BEZ[g])===p?BEZIRKE[BEZ[g]].b:0;
      return druck(S,g,p)*(1+bez*.5)-S.g[g].f;
    }
    if(S.ph==='rueck'){
      var r=S.rueck,max=S.g[r.von].f-1,fv=feinde(S,r.von,p),fn=feinde(S,r.nach,p);
      if(!fv.length)return{t:'rueck',n:max};
      if(!fn.length)return{t:'rueck',n:0};
      var dv=druck(S,r.von,p)+1,dn=druck(S,r.nach,p)+1;
      if(stark){
        var ziel=0;fn.forEach(function(x){ziel=Math.max(ziel,wert(S,x,p))});
        dn+=ziel*3;fv.forEach(function(x){dv+=wert(S,x,p)});
      }
      var gesamt=S.g[r.von].f+S.g[r.nach].f,soll=Math.round(gesamt*dn/(dn+dv));
      return{t:'rueck',n:Math.max(0,Math.min(max,soll-S.g[r.nach].f))};
    }
    if(S.ph==='setz'){
      if((i=kartenIdx(S,0))>=0)return{t:'karte',i:i};
      if(!rand.length)return{t:'setz',g:m[0],n:S.frei};
      if(!stark){
        b=Math.random()<.6?top(rand,function(g){return frontwert(g)+Math.random()*3}):zufall(rand);
        return{t:'setz',g:b,n:S.frei};
      }
      /* erst einen ganzen eigenen Bezirk absichern, der unter Druck steht */
      var wache=top(rand.filter(function(g){return bezirkVon(S,BEZ[g])===p&&druck(S,g,p)+1>S.g[g].f}),frontwert);
      if(wache!==null){var brauch=Math.min(S.frei,Math.ceil((druck(S,wache,p)+2-S.g[wache].f)*.7));if(brauch>0&&brauch<=Math.ceil(S.frei*.6))return{t:'setz',g:wache,n:brauch}}
      var basis=null,bs=-1e9;
      rand.forEach(function(g){
        feinde(S,g,p).forEach(function(x){
          var w=werte(S,g,x),c=chance(S.g[g].f+S.frei,S.g[x].f,w.a,w.d,w.turm),mehr=0;
          NACHBARN[x].forEach(function(y){if(S.g[y].o!==p&&y!==x)mehr+=wert(S,y,p)*.06});
          var s=c*(wert(S,x,p)+mehr+.6)+Math.random()*.1;
          if(s>bs){bs=s;basis=g}
        });
      });
      return{t:'setz',g:basis,n:S.frei};
    }
    if(S.ph==='kampf'){
      var l=moegliche(S,p);
      if(!stark){
        b=top(l.filter(function(z){return z.c>=.5}),function(z){return z.c*4+z.v*.3+Math.random()*2});
        if(b&&Math.random()<.93)return{t:'durch',von:b.von,nach:b.nach};
        return{t:'fertig'};
      }
      b=null;
      for(i=0;i<l.length;i++){
        var z=l[i],schwelle=z.v>=4?.42:z.v>=2.5?.52:.62;
        if(!S.erob&&S.hand[p].length<HAND)schwelle=Math.min(schwelle,.5);
        /* voller Bezirk an der Front: nicht alles hinauswerfen */
        if(bezirkVon(S,BEZ[z.von])===p&&z.v<2.5&&feinde(S,z.von,p).length>1)schwelle+=.12;
        if(z.c>=schwelle){b=z;break}
      }
      if((i=kartenIdx(S,3))>=0&&l.length){
        var r3=top(l.filter(function(z){return S.g[z.nach].f>2}),function(z){return z.v+S.g[z.nach].f*.3});
        if(r3&&(r3.c<.75||r3.v>3))return{t:'karte',i:i,g:r3.nach};
      }
      if((i=kartenIdx(S,2))>=0&&l.length&&l[0].c>.25&&l[0].c<.92)return{t:'karte',i:i};
      if(b)return{t:'durch',von:b.von,nach:b.nach};
    }
    if((i=kartenIdx(S,4))>=0&&rand.length){
      var t4=top(rand.filter(function(g){return S.mauer[p]!==g}),function(g){return (bezirkVon(S,BEZ[g])===p?6:0)+(g===0?2:0)+druck(S,g,p)*.3});
      if(t4!==null&&S.ph==='zieh')return{t:'karte',i:i,g:t4};
    }
    if(S.ph==='kampf')return{t:'fertig'};
    /* umziehen: aus dem sicheren Hinterland nach vorn */
    var wege=[];
    m.forEach(function(g){
      var f=S.g[g].f;if(f<2)return;
      var hinten=!feinde(S,g,p).length,frei=hinten?f-1:Math.max(0,f-1-druck(S,g,p)-1);
      if(!frei)return;
      verbunden(S,g).forEach(function(x){
        if(!feinde(S,x,p).length)return;
        var s=frontwert(x)*(stark?1:.3)+frei*2+(hinten?6:0)+Math.random();
        if(stark){var o=0;feinde(S,x,p).forEach(function(y){o=Math.max(o,wert(S,y,p))});s+=o}
        wege.push({t:'umzug',von:g,nach:x,n:frei,s:s});
      });
    });
    var u=S.umz>0?top(wege,function(w){return w.s}):null;
    if((i=kartenIdx(S,1))>=0&&stark){
      /* Nachtbahn: ein festsitzender Stapel fährt an die beste Front */
      var fest=top(m.filter(function(g){return !feinde(S,g,p).length&&S.g[g].f>3&&!verbunden(S,g).some(function(x){return feinde(S,x,p).length})}),function(g){return S.g[g].f});
      if(fest!==null&&rand.length)return{t:'karte',i:i,von:fest,nach:top(rand,frontwert),n:S.g[fest].f-1};
    }
    if(u)return{t:'umzug',von:u.von,nach:u.nach,n:u.n};
    return{t:'schluss'};
  }

  function bot(S,stufe){
    if(S.ph==='ende')return null;
    return stufe===1?leicht(S):klug(S,stufe>=3);
  }

  return{
    min:2,max:4,standard:3,
    start:start,
    dran:function(S){return S.am},
    zuege:zuege,tue:tue,ende:ende,bot:bot,
    GEBIETE:GEBIETE,NACHBARN:NACHBARN,BEZIRKE:BEZIRKE,BEZ:BEZ,WAHR:WAHR,KARTEN:KARTEN,MAXRUNDE:MAXRUNDE,KURZRUNDE:KURZRUNDE,HAND:HAND,
    meine:meine,stand:stand,bezirkVon:bezirkVon,verstaerkung:verstaerkung,punkte:punkte,figuren:figuren,verbunden:verbunden,karteGeht:karteGeht,chance:chance,werte:werte
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
