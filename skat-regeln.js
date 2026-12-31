/* Skat: reine Spiellogik ohne Anzeige.
   Karte = Farbe*16 + Rang (Farbe 0 Pik, 1 Herz, 2 Karo, 3 Kreuz; Rang 1 Ass, 7 bis 10, 11 Bube, 12 Dame, 13 König).
   Spiel g: 0 bis 3 = Farbspiel, 'g' = Grand, 'n' = Null. */
var REGELN=(function(){
  var FARBEN=[3,0,1,2],RAENGE=[7,8,9,10,11,12,13,1],AUGEN={1:11,10:10,13:4,12:3,11:2};
  var GRUND={0:11,1:10,2:9,3:12,g:24},NULLWERT={n:23,nh:35,no:46,noh:59},BUBEN=[59,11,27,43];
  var NAMEN={0:'Pik',1:'Herz',2:'Karo',3:'Kreuz',g:'Grand',n:'Null'};
  var DECK=[];FARBEN.forEach(function(s){RAENGE.forEach(function(r){DECK.push(s*16+r)})});
  function farbe(c){return c>>4}
  function rang(c){return c&15}
  function augen(c){return AUGEN[c&15]||0}
  function summe(l){return l.reduce(function(a,c){return a+augen(c)},0)}
  /* alle Reizwerte, die es gibt */
  var WERTE=(function(){
    var m={23:1,35:1,46:1,59:1},k,s;
    for(s=0;s<4;s++)for(k=2;k<=18;k++)m[GRUND[s]*k]=1;
    for(k=2;k<=11;k++)m[24*k]=1;
    return Object.keys(m).map(Number).sort(function(a,b){return a-b});
  })();
  function naechster(w){for(var i=0;i<WERTE.length;i++)if(WERTE[i]>w)return WERTE[i];return 0}

  /* je Spielart einmal ausgerechnet: wer ist Trumpf, wie stark ist jede Karte, welche "Farbe" bedient sie */
  var TAB={};
  [0,1,2,3,'g','n'].forEach(function(g){
    var sorte=[],kraft=[];
    DECK.forEach(function(c){
      var r=rang(c),s=farbe(c);
      if(g==='n'){sorte[c]=s;kraft[c]=[0,7,0,0,0,0,0,0,1,2,3,4,5,6][r];return}
      var o=[0,7,0,0,0,0,0,0,1,2,6,0,4,5][r];
      if(r===11){sorte[c]=4;kraft[c]=[30,29,28,31][s]}
      else if(s===g){sorte[c]=4;kraft[c]=20+o}
      else{sorte[c]=s;kraft[c]=o}
    });
    TAB[g]={sorte:sorte,kraft:kraft};
  });
  function sticht(g,a,b){/* sticht a die bisher beste Karte b? */
    var T=TAB[g];
    if(T.sorte[a]===T.sorte[b])return T.kraft[a]>T.kraft[b];
    return T.sorte[a]===4;
  }
  function beste(g,stich){var b=0,i;for(i=1;i<stich.length;i++)if(sticht(g,stich[i].c,stich[b].c))b=i;return b}
  function bedienen(g,hand,stich){
    if(!stich.length)return hand.slice();
    var S=TAB[g].sorte,f=S[stich[0].c],l=hand.filter(function(c){return S[c]===f});
    return l.length?l:hand.slice();
  }
  /* Spitzen: wie viele der obersten Trümpfe in Folge dabei sind ("mit") oder fehlen ("ohne") */
  function spitzen(karten,g){
    var l=BUBEN.slice();if(g!=='g')[1,10,13,12,9,8,7].forEach(function(r){l.push(g*16+r)});
    var mit=karten.indexOf(l[0])>=0,n=1;
    while(n<l.length&&(karten.indexOf(l[n])>=0)===mit)n++;
    return{mit:mit,n:n};
  }
  function nullName(hand,o){return o?(hand?'noh':'no'):(hand?'nh':'n')}
  function misch(l){for(var i=l.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}
  /* Handordnung: Buben, dann Trumpf, dann die Farben abwechselnd schwarz und rot */
  function ordne(hand,g){
    var T=TAB[g===null||g===undefined?'g':g],reihe=[3,1,0,2];
    if(typeof g==='number')reihe=[g].concat([[0,1,3,2],[1,3,2,0],[2,3,1,0],[3,1,0,2]][g].filter(function(s){return s!==g}));
    function k(c){var s=T.sorte[c];return(s===4?0:(reihe.indexOf(s)+1)*100)-T.kraft[c]}
    return hand.slice().sort(function(a,b){return k(a)-k(b)});
  }

  /* ---------- Ablauf ---------- */
  function vorhand(S){return(S.geber+1)%3}
  function geben(S){
    var d=misch(DECK.slice()),v=vorhand(S),h=[[],[],[]],i=0,p;
    function gib(n){for(p=0;p<3;p++)h[(v+p)%3]=h[(v+p)%3].concat(d.slice(i,i+=n))}
    gib(3);var skat=d.slice(i,i+=2);gib(4);gib(3);
    S.haende=h.map(function(x){return ordne(x,'g')});S.skat=skat;S.zwoelf=null;
    S.phase='reizen';S.reiz={wert:0,sager:(v+1)%3,hoerer:v,art:'sag',runde:1};S.sagt=['','',''];
    S.solo=-1;S.hand=false;S.spiel=null;S.turn=v;S.stich=[];S.hist=[];S.augen=[0,0];S.stiche=[0,0];S.erg=null;S.ok=0;
  }
  function start(n,cfg){
    cfg=cfg||{};
    var sp=+cfg.spiele;if(!(sp>=1&&sp<=60))sp=6;
    var S={spiele:sp,abr:cfg.abr==='einfach'?'einfach':'seeger',nr:1,geber:Math.floor(Math.random()*3),punkte:[0,0,0],gew:[0,0,0],verl:[0,0,0],letztes:null};
    geben(S);return S;
  }
  function dran(S){
    if(S.phase==='reizen'){var r=S.reiz;return r.art==='sag'?r.sager:r.art==='hoer'?r.hoerer:vorhand(S)}
    if(S.phase==='spiel')return S.turn;
    if(S.phase==='abr'||S.phase==='aus')return(S.geber+S.ok)%3;
    return S.solo;
  }
  function paare(l){var r=[],i,j;for(i=0;i<l.length;i++)for(j=i+1;j<l.length;j++)r.push({t:'druck',k:[l[i],l[j]]});return r}
  function spielarten(S){
    var r=[],w=S.reiz.wert;
    [3,0,1,2,'g'].forEach(function(g){
      r.push({t:'spiel',g:g,a:0,o:false});
      if(S.hand){r.push({t:'spiel',g:g,a:1,o:false});r.push({t:'spiel',g:g,a:2,o:false});r.push({t:'spiel',g:g,a:2,o:true})}
    });
    [false,true].forEach(function(o){if(NULLWERT[nullName(S.hand,o)]>=w)r.push({t:'spiel',g:'n',a:0,o:o})});
    return r;
  }
  function zuege(S){
    if(S.phase==='reizen'){
      var r=S.reiz,w=r.art==='vor'?18:naechster(r.wert);
      if(r.art==='hoer')return[{t:'ja'},{t:'passe'}];
      return w?[{t:'sag',w:w},{t:'passe'}]:[{t:'passe'}];
    }
    if(S.phase==='skat')return[{t:'skat'},{t:'hand'}];
    if(S.phase==='druck')return paare(S.haende[S.solo]);
    if(S.phase==='ansage')return spielarten(S);
    if(S.phase==='spiel')return bedienen(S.spiel.g,S.haende[S.turn],S.stich).map(function(c){return{t:'karte',c:c}});
    if(S.phase==='abr')return[{t:'weiter'}];
    return[];
  }
  function zumSkat(S,p){
    S.solo=p;S.phase='skat';S.reiz.art='fertig';
    S.zwoelf=S.haende[p].concat(S.skat);
  }
  function eingepasst(S){
    S.phase='abr';S.ok=0;S.erg={solo:-1,delta:[0,0,0]};S.letztes=S.erg;
  }
  /* eine Reizrunde ist entschieden: p hört weiter zu */
  function rundeAus(S,p){
    var r=S.reiz,v=vorhand(S);
    if(r.runde===1){r.runde=2;r.sager=S.geber;r.hoerer=p;r.art='sag';return}
    if(r.wert)zumSkat(S,p);else{r.art='vor';r.hoerer=v;r.sager=v}
  }
  function tue(S,z){
    if(!S||!z||typeof z!=='object')return false;
    var p=dran(S);
    if(S.phase==='reizen'){
      var r=S.reiz;
      if(r.art==='hoer'){
        if(z.t==='ja'){S.sagt[p]='Ja';r.art='sag';return true}
        if(z.t==='passe'){S.sagt[p]='Passe';rundeAus(S,r.sager);return true}
        return false;
      }
      if(z.t==='sag'){
        var w=r.art==='vor'?18:naechster(r.wert);if(!w||z.w!==w)return false;
        r.wert=w;S.sagt[p]=String(w);
        if(r.art==='vor')zumSkat(S,p);else r.art='hoer';
        return true;
      }
      if(z.t==='passe'){
        S.sagt[p]='Passe';
        if(r.art==='vor')eingepasst(S);else rundeAus(S,r.hoerer);
        return true;
      }
      return false;
    }
    if(S.phase==='skat'){
      if(z.t==='skat'){S.haende[p]=ordne(S.zwoelf,'g');S.skat=[];S.phase='druck';return true}
      if(z.t==='hand'){S.hand=true;S.phase='ansage';return true}
      return false;
    }
    if(S.phase==='druck'){
      var k=z.k,h=S.haende[p];
      if(z.t!=='druck'||!Array.isArray(k)||k.length!==2||k[0]===k[1]||h.indexOf(k[0])<0||h.indexOf(k[1])<0)return false;
      S.haende[p]=h.filter(function(c){return c!==k[0]&&c!==k[1]});S.skat=[k[0],k[1]];S.phase='ansage';return true;
    }
    if(S.phase==='ansage'){
      if(z.t!=='spiel')return false;
      var x=spielarten(S).filter(function(y){return y.g===z.g&&y.a===z.a&&y.o===z.o})[0];if(!x)return false;
      S.spiel={g:x.g,a:x.a,o:x.o};S.phase='spiel';S.turn=vorhand(S);S.sagt=['','',''];
      for(var i=0;i<3;i++)S.haende[i]=ordne(S.haende[i],x.g);
      return true;
    }
    if(S.phase==='spiel'){
      if(z.t!=='karte')return false;
      var g=S.spiel.g,hand=S.haende[p];
      if(bedienen(g,hand,S.stich).indexOf(z.c)<0)return false;
      hand.splice(hand.indexOf(z.c),1);S.stich.push({p:p,c:z.c});
      if(S.stich.length<3){S.turn=(p+1)%3;return true}
      var sieger=S.stich[beste(g,S.stich)].p,seite=sieger===S.solo?0:1;
      S.augen[seite]+=summe(S.stich.map(function(y){return y.c}));S.stiche[seite]++;
      S.hist.push(S.stich);S.stich=[];S.turn=sieger;
      if(g==='n'&&seite===0||S.hist.length===10)abrechnen(S);
      return true;
    }
    if(S.phase==='abr'){
      if(z.t!=='weiter')return false;
      if(S.ok<2){S.ok++;return true}
      if(S.nr>=S.spiele){S.phase='aus';return true}
      S.nr++;S.geber=(S.geber+1)%3;geben(S);return true;
    }
    return false;
  }
  function abrechnen(S){
    var sp=S.spiel,g=sp.g,p=S.solo,bid=S.reiz.wert,e={solo:p,g:g,a:sp.a,o:sp.o,hand:S.hand,reiz:bid,ueber:false,teile:[],delta:[0,0,0]};
    if(g==='n'){
      e.wert=NULLWERT[nullName(S.hand,sp.o)];e.gewonnen=S.stiche[0]===0;
    }else{
      var augenSkat=summe(S.skat),ich=S.augen[0]+augenSkat,die=120-ich,sz=spitzen(S.zwoelf,g),m=sz.n+1;
      e.augen=[ich,die];e.teile=[(sz.mit?'mit ':'ohne ')+sz.n,'Spiel '+(sz.n+1)];
      function dazu(t){m++;e.teile.push(t+' '+m)}
      var schneider=die<=30||ich<=30,schwarz=S.stiche[1]===0||S.stiche[0]===0;
      if(S.hand)dazu('Hand');
      if(schneider||sp.a>=1)dazu('Schneider');
      if(sp.a>=1)dazu('angesagt');
      if(schwarz||sp.a>=2)dazu('Schwarz');
      if(sp.a>=2)dazu('angesagt');
      if(sp.o)dazu('Ouvert');
      e.grund=GRUND[g];e.mult=m;e.wert=GRUND[g]*m;
      e.gewonnen=ich>=61&&(sp.a<1||die<=30)&&(sp.a<2||S.stiche[1]===0);
      if(e.wert<bid){e.ueber=true;e.gewonnen=false;e.wert=Math.ceil(bid/GRUND[g])*GRUND[g]}
    }
    var sf=S.abr==='seeger';
    if(e.gewonnen){e.delta[p]=e.wert+(sf?50:0);S.gew[p]++}
    else{e.delta[p]=-2*e.wert-(sf?50:0);S.verl[p]++;if(sf)for(var i=0;i<3;i++)if(i!==p)e.delta[i]=40}
    for(var j=0;j<3;j++)S.punkte[j]+=e.delta[j];
    S.phase='abr';S.ok=0;S.erg=e;S.letztes=e;
  }
  function ende(S){
    if(S.phase!=='aus')return null;
    var max=Math.max.apply(null,S.punkte),wer=[0,1,2].filter(function(i){return S.punkte[i]===max});
    return{sieger:wer.length===1?wer[0]:-1,punkte:S.punkte.slice(),text:S.spiele+' Spiele sind gespielt.'};
  }

  /* ---------- Einschätzen einer Hand (für Bots und den Tipp) ---------- */
  var SCHWELLE={farbe:6.5,grand:9.2};
  function staerke(karten,g){
    var T=TAB[g],je=[[],[],[],[],[]],s,v=0;
    karten.forEach(function(c){je[T.sorte[c]].push(c)});
    var tr=je[4],bu=karten.filter(function(c){return rang(c)===11});
    function hat(l,r){for(var i=0;i<l.length;i++)if(rang(l[i])===r)return true;return false}
    if(g==='g'){
      v=bu.length*2+(bu.indexOf(59)>=0?.8:0)+(bu.indexOf(11)>=0?.3:0);
      for(s=0;s<4;s++){var l=je[s],n=l.length;
        if(!n){v+=.5;continue}
        var a=hat(l,1),z=hat(l,10),k=hat(l,13);
        if(a){v+=1.6;if(z){v+=1.1;if(k)v+=.7}if(n>3)v+=(n-3)*.9}
        else if(z&&n>1){v+=.3;if(n===2)v-=.1}
        else v-=.15*Math.min(n,3);
      }
      return v;
    }
    v=tr.length*1.05+(bu.indexOf(59)>=0?.55:0)+(bu.indexOf(11)>=0?.35:0)+bu.length*.1+(hat(tr.filter(function(c){return rang(c)!==11}),1)?.45:0)+(hat(tr.filter(function(c){return rang(c)!==11}),10)?.2:0);
    for(s=0;s<4;s++){if(s===g)continue;var f=je[s],m=f.length;
      if(!m){v+=1;continue}
      if(hat(f,1)){v+=1.15;if(hat(f,10))v+=.65;if(m>2)v-=.15*(m-2)}
      else if(m===1)v+=rang(f[0])===10?-.15:.4;
      else{v-=.12*m;if(hat(f,10))v+=.25}
    }
    if(tr.length<5)v-=(5-tr.length)*.9;
    return v;
  }
  /* Null: wie viele Karten sind gefährlich? 0 = sicher */
  function wackel(karten){
    var je=[[],[],[],[]],n=0;
    karten.forEach(function(c){je[farbe(c)].push(TAB.n.kraft[c])});
    je.forEach(function(l){
      l.sort(function(a,b){return a-b});
      for(var i=0;i<l.length;i++)if(l[i]>2*i){
        /* eine einzelne hohe Karte zählt einfach, ganze Ketten mehrfach */
        n+=1+(l[i]-2*i>2?.5:0)+(i===0?.6:0);
      }
    });
    return n;
  }
  /* wie weit kann man mit zehn Karten reizen? */
  function einschaetzen(hand,mut){
    mut=mut||0;
    var l=[];
    [3,0,1,2,'g'].forEach(function(g){
      var sp=spitzen(hand,g),v=staerke(hand,g),sw=g==='g'?SCHWELLE.grand:SCHWELLE.farbe;
      l.push({g:g,staerke:v,uebrig:v-sw,ok:v-sw+mut>=0,spitzen:sp,wert:GRUND[g]*(sp.n+1)});
    });
    var w=wackel(hand),nw=w===0?(wackel(hand)===0&&hand.filter(function(c){return TAB.n.kraft[c]<3}).length>=5?35:23):23;
    l.push({g:'n',staerke:w,uebrig:(1.2-w),ok:w<=2+mut,wert:nw});
    var max=0,best=null;
    l.forEach(function(x){if(x.ok&&x.wert>max){max=x.wert;best=x}});
    /* höchsten Reizwert auf der Liste, den die Hand trägt */
    var bis=0;WERTE.forEach(function(x){if(x<=max)bis=x});
    return{liste:l,bis:bis,best:best};
  }

  /* ---------- Computer ---------- */
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  function druecken(hand12,g){
    var best=null,bv=-1e9;
    paare(hand12).forEach(function(z){
      var rest=hand12.filter(function(c){return z.k.indexOf(c)<0}),v;
      if(g==='n')v=-wackel(rest)*10+TAB.n.kraft[z.k[0]]+TAB.n.kraft[z.k[1]];
      else v=staerke(rest,g)+summe(z.k)*.055;
      if(v>bv){bv=v;best=z.k}
    });
    return{k:best,v:bv};
  }
  /* bestes Spiel mit zwölf Karten (nach dem Aufnehmen) oder mit zehn (Hand) */
  function waehleSpiel(karten,bid,zwoelf,hand){
    var best=null;
    [3,0,1,2,'g','n'].forEach(function(g){
      var rest=karten.length>10?karten.filter(function(c){return druecken2[g].indexOf(c)<0}):karten,u,wert;
      if(g==='n'){var w=wackel(rest);u=(1.1-w)*1.6;wert=NULLWERT[nullName(hand,false)];if(wert<bid)wert=NULLWERT[nullName(hand,true)]>=bid&&w===0?bid:0}
      else{u=staerke(rest,g)-(g==='g'?SCHWELLE.grand:SCHWELLE.farbe);wert=GRUND[g]*(spitzen(zwoelf,g).n+1+(hand?1:0))}
      var passtW=wert>=bid;
      if(g==='n'&&!passtW)return;
      var note=u+(passtW?0:-3.5-(bid-wert)*.02)+(g==='g'?.25:0)+Math.min(wert,120)*.004;
      if(!best||note>best.note)best={g:g,note:note,u:u,wert:wert,rest:rest};
    });
    return best;
  }
  var druecken2={};
  function besterDruck(zwoelf,bid){
    [3,0,1,2,'g','n'].forEach(function(g){druecken2[g]=druecken(zwoelf,g).k});
    var w=waehleSpiel(zwoelf,bid,zwoelf,false);
    return{g:w.g,k:druecken2[w.g],u:w.u};
  }

  function botReizen(S,stufe,p){
    var r=S.reiz,hand=S.haende[p],mut=stufe===1?(Math.random()*5-3.5):stufe===2?(Math.random()*1.2-.8):.1;
    /* gleiche Hand, gleiche Laune: der Mut hängt an den Karten, nicht am Zufall je Frage */
    var saat=hand.reduce(function(a,c){return(a*31+c)%9973},7)/9973;
    if(stufe===1)mut=saat*5-3.4;else if(stufe===2)mut=saat*1.4-1;
    var bis=einschaetzen(hand,mut).bis;
    if(r.art==='hoer')return{t:bis>=r.wert?'ja':'passe'};
    var w=r.art==='vor'?18:naechster(r.wert);
    return w&&bis>=w?{t:'sag',w:w}:{t:'passe'};
  }
  function botSkat(S,stufe,p){
    if(stufe<2)return{t:Math.random()<.04?'hand':'skat'};
    var e=einschaetzen(S.haende[p],0),stark=e.liste.some(function(x){
      return x.g==='n'?x.staerke===0&&NULLWERT.nh>=S.reiz.wert:x.uebrig>=3.5&&GRUND[x.g]*(x.spitzen.n+2)>=S.reiz.wert&&(x.spitzen.mit||x.uebrig>=4.5);
    });
    return{t:stark?'hand':'skat'};
  }
  function botDruck(S,stufe,p){
    var h=S.haende[p];
    if(stufe<2){
      var lose=h.filter(function(c){return rang(c)!==11&&rang(c)!==1});
      return{t:'druck',k:misch(lose.length>1?lose.slice():h.slice()).slice(0,2)};
    }
    return{t:'druck',k:besterDruck(S.zwoelf,S.reiz.wert).k.slice()};
  }
  function botAnsage(S,stufe,p){
    var h=S.haende[p],bid=S.reiz.wert,zwoelf=S.hand?h:h.concat(S.skat);
    /* bei Hand kennt man den Skat nicht: Spitzen nur aus den eigenen Karten schätzen */
    var w=waehleSpiel(h,bid,zwoelf,S.hand),a=0,o=false;
    if(stufe===1&&Math.random()<.2){var alle=spielarten(S).filter(function(x){return!x.a&&!x.o&&x.g!=='n'});return zufall(alle)}
    if(stufe>1){
      if(w.g==='n'){
        var w0=wackel(h);o=w0===0&&stufe>2&&ouvertSicher(h);
        if(NULLWERT[nullName(S.hand,o)]<bid)o=true;
      }else if(S.hand&&w.u>=5.2)a=1;
    }
    return{t:'spiel',g:w.g,a:a,o:o};
  }
  function ouvertSicher(h){
    var je=[[],[],[],[]];h.forEach(function(c){je[farbe(c)].push(TAB.n.kraft[c])});
    return je.every(function(l){return l.sort(function(a,b){return a-b}).every(function(k,i){return k<=2*i})});
  }

  /* ---- Kartenspiel: eine feste Spielweise, die auch in den Durchrechnungen benutzt wird ----
     w: {g, solo, hand:[3 Hände], stich, weg:[64] schon gespielt} */
  function meister(w,c,eigen){
    /* ist c die höchste noch nicht gespielte Karte ihrer Sorte (eigene zählen nicht)? */
    var T=TAB[w.g],s=T.sorte[c],k=T.kraft[c],i,d;
    for(i=0;i<32;i++){d=DECK[i];if(T.sorte[d]===s&&T.kraft[d]>k&&!w.weg[d]&&eigen.indexOf(d)<0)return false}
    return true;
  }
  function klein(w,l){/* billigste Karte zum Abwerfen */
    var T=TAB[w.g],best=l[0],bv=1e9,i,c,v;
    for(i=0;i<l.length;i++){c=l[i];v=augen(c)*10+T.kraft[c]+(T.sorte[c]===4?60:0);if(v<bv){bv=v;best=c}}
    return best;
  }
  function fett(w,l){/* möglichst viele Augen dazugeben, aber keine Buben und keinen Trumpf verschwenden */
    var T=TAB[w.g],best=l[0],bv=-1e9,i,c,v;
    for(i=0;i<l.length;i++){c=l[i];v=augen(c)*10-(T.sorte[c]===4?35:0)-(rang(c)===11?40:0)-(rang(c)===1&&T.sorte[c]!==4?18:0)-T.kraft[c];if(v>bv){bv=v;best=c}}
    return best;
  }
  function regel(w,p){
    var g=w.g,T=TAB[g],h=w.hand[p],l=bedienen(g,h,w.stich),solo=w.solo,i,c;
    if(l.length===1)return l[0];
    if(g==='n')return regelNull(w,p,l);
    function billigste(x){var b=x[0];for(var j=1;j<x.length;j++)if(augen(x[j])*4+T.kraft[x[j]]<augen(b)*4+T.kraft[b])b=x[j];return b}
    function staerkste(x){var b=x[0];for(var j=1;j<x.length;j++)if(T.kraft[x[j]]>T.kraft[b])b=x[j];return b}
    if(!w.stich.length){
      var tr=l.filter(function(x){return T.sorte[x]===4}),neben=l.filter(function(x){return T.sorte[x]!==4});
      var asse=neben.filter(function(x){return meister(w,x,h)});
      if(p===solo){
        var draussen=0;for(i=0;i<32;i++){c=DECK[i];if(T.sorte[c]===4&&!w.weg[c]&&h.indexOf(c)<0)draussen++}
        if(draussen&&tr.length){
          var oben=staerkste(tr);
          if(meister(w,oben,h))return oben;
          if(tr.length>=3||draussen<=2){
            var lusch=tr.filter(function(x){return augen(x)<10});
            if(lusch.length)return billigste(lusch);
          }
        }
        if(asse.length)return asse.sort(function(a,b){return augen(b)-augen(a)})[0];
        if(neben.length){
          var lg=neben.filter(function(x){return augen(x)<10});
          return klein(w,lg.length?lg:neben);
        }
        return billigste(tr);
      }
      /* Gegenspieler: Asse abholen, sonst klein aus der Farbe, in der wenig steht */
      if(asse.length)return asse.sort(function(a,b){return augen(b)-augen(a)})[0];
      if(neben.length){
        var zahl=[0,0,0,0,0];neben.forEach(function(x){zahl[T.sorte[x]]++});
        var vorSolo=(p+1)%3===solo;/* der Alleinspieler sitzt hinter mir */
        var b=neben[0],bv=1e9;
        neben.forEach(function(x){var v=augen(x)*3+(vorSolo?zahl[T.sorte[x]]:-zahl[T.sorte[x]])+T.kraft[x]*.1;if(v<bv){bv=v;b=x}});
        return b;
      }
      return billigste(tr);
    }
    var bi=beste(g,w.stich),bc=w.stich[bi].c,bp=w.stich[bi].p,letzter=w.stich.length===2;
    var siegt=l.filter(function(x){return sticht(g,x,bc)}),pkt=0;
    for(i=0;i<w.stich.length;i++)pkt+=augen(w.stich[i].c);
    var freund=p!==solo&&bp!==solo;
    if(freund){
      /* Stich gehört uns schon: schmieren, wenn er sicher ist */
      var sicher=letzter||meister(w,bc,h)||w.stich.length===2;
      if(!letzter){/* Alleinspieler kommt noch: sicher nur, wenn die Karte nicht leicht zu überbieten ist */
        sicher=meister(w,bc,h)&&(T.sorte[bc]===4||T.sorte[bc]===T.sorte[w.stich[0].c]);
      }
      if(sicher)return fett(w,l);
      return klein(w,l);
    }
    if(siegt.length){
      if(letzter){
        if(pkt===0&&siegt.every(function(x){return rang(x)===11})&&l.length>siegt.length){
          var rest=l.filter(function(x){return siegt.indexOf(x)<0&&!augen(x)});if(rest.length)return klein(w,rest);
        }
        /* als Letzter: mit der fettesten Nichtbuben-Karte nehmen */
        var ob=siegt.filter(function(x){return rang(x)!==11});
        if(ob.length){var f=ob[0];ob.forEach(function(x){if(augen(x)>augen(f)||augen(x)===augen(f)&&T.kraft[x]<T.kraft[f])f=x});return f}
        return billigste(siegt);
      }
      var fest=siegt.filter(function(x){return meister(w,x,h)});
      if(fest.length){
        var lohnt=pkt>=3||augen(fest[0])>=10||T.sorte[fest[0]]!==4;
        if(lohnt)return fest.sort(function(a,b){return augen(b)-augen(a)||T.kraft[a]-T.kraft[b]})[0];
      }
      if(pkt>=10){
        /* mit etwas Starkem, aber Billigem drauf */
        var st=siegt.filter(function(x){return augen(x)<10});if(st.length)return staerkste(st);
      }
      if(pkt>=4||T.sorte[bc]!==4&&T.sorte[w.stich[0].c]!==4&&l.every(function(x){return T.sorte[x]===4||augen(x)>=10})){
        var bl=siegt.filter(function(x){return augen(x)<10});if(bl.length)return billigste(bl);
      }
      var nichts=l.filter(function(x){return siegt.indexOf(x)<0});
      return klein(w,nichts.length?nichts:siegt);
    }
    return klein(w,l);
  }
  function regelNull(w,p,l){
    var g='n',T=TAB.n,h=w.hand[p],solo=w.solo,i;
    function hoch(x){var b=x[0];for(var j=1;j<x.length;j++)if(T.kraft[x[j]]>T.kraft[b])b=x[j];return b}
    function tief(x){var b=x[0];for(var j=1;j<x.length;j++)if(T.kraft[x[j]]<T.kraft[b])b=x[j];return b}
    if(!w.stich.length){
      if(p===solo)return tief(l);
      /* kurze Farben anspielen, niedrig */
      var zahl=[0,0,0,0];h.forEach(function(c){zahl[farbe(c)]++});
      var best=l[0],bv=1e9;
      for(i=0;i<l.length;i++){var v=T.kraft[l[i]]*2+zahl[farbe(l[i])];if(v<bv){bv=v;best=l[i]}}
      return best;
    }
    var bi=beste(g,w.stich),bc=w.stich[bi].c,unter=l.filter(function(x){return!sticht(g,x,bc)});
    var gleich=farbe(l[0])===farbe(w.stich[0].c);
    if(p===solo){
      if(unter.length)return hoch(unter);
      return w.stich.length===2?hoch(l):tief(l);
    }
    if(!gleich){/* abwerfen: die höchste Karte weg */
      return hoch(l);
    }
    var soloGespielt=w.stich.some(function(x){return x.p===solo});
    if(soloGespielt){
      /* liegt der Alleinspieler vorn, unbedingt drunter bleiben */
      if(w.stich[bi].p===solo&&unter.length)return hoch(unter);
      return hoch(l);
    }
    return tief(l);
  }

  /* ---- Schwer: viele mögliche Verteilungen der unbekannten Karten durchspielen ---- */
  function wissen(S,p){
    var g=S.spiel.g,T=TAB[g],weg=[],fehl=[{},{},{}],i;
    S.hist.concat([S.stich]).forEach(function(st){
      if(!st.length)return;var f=T.sorte[st[0].c];
      st.forEach(function(x){weg[x.c]=1;if(T.sorte[x.c]!==f)fehl[x.p][f]=1});
    });
    var bekannt={},frei=[];
    S.haende[p].forEach(function(c){bekannt[c]=1});
    var offen=S.spiel.o&&p!==S.solo?S.solo:-1;
    if(offen>=0)S.haende[offen].forEach(function(c){bekannt[c]=1});
    var skat=p===S.solo&&!S.hand?S.skat:null;
    if(skat)skat.forEach(function(c){bekannt[c]=1});
    for(i=0;i<32;i++)if(!weg[DECK[i]]&&!bekannt[DECK[i]])frei.push(DECK[i]);
    return{g:g,weg:weg,fehl:fehl,frei:frei,offen:offen,skat:skat};
  }
  function verteile(S,p,K){
    var T=TAB[K.g],plaetze=[],i;
    for(i=0;i<3;i++)if(i!==p&&i!==K.offen)plaetze.push({i:i,n:S.haende[i].length,l:[]});
    var skatN=K.skat?0:2;
    for(var versuch=0;versuch<30;versuch++){
      var d=misch(K.frei.slice()),rest=skatN,gut=true;plaetze.forEach(function(x){x.l=[]});
      /* zuerst die Karten unterbringen, die nur wenige haben dürfen */
      d.sort(function(a,b){return wahlen(a)-wahlen(b)});
      for(i=0;i<d.length;i++){
        var c=d[i],l=[],sum=rest;
        plaetze.forEach(function(x){var frei=x.n-x.l.length;if(frei>0&&(versuch>24||!K.fehl[x.i][T.sorte[c]])){l.push(x);sum+=frei}});
        if(!sum){gut=false;break}
        var r=Math.random()*sum,j=0;
        while(j<l.length&&r>=l[j].n-l[j].l.length){r-=l[j].n-l[j].l.length;j++}
        if(j<l.length)l[j].l.push(c);else if(rest)rest--;else{gut=false;break}
      }
      if(gut&&plaetze.every(function(x){return x.l.length===x.n}))break;
    }
    function wahlen(c){var n=skatN?1:0;plaetze.forEach(function(x){if(!K.fehl[x.i][T.sorte[c]])n++});return n}
    var hand=[S.haende[0],S.haende[1],S.haende[2]].map(function(h,q){return q===p||q===K.offen?h.slice():[]});
    plaetze.forEach(function(x){hand[x.i]=x.l});
    var drin={};hand.forEach(function(h){h.forEach(function(c){drin[c]=1})});
    var skat=K.skat||K.frei.filter(function(c){return!drin[c]});
    return{hand:hand,skat:skat};
  }
  function durchspielen(S,D,K,erste){
    var g=K.g,w={g:g,solo:S.solo,hand:D.hand.map(function(h){return h.slice()}),stich:S.stich.slice(),weg:K.weg.slice()};
    var turn=S.turn,au=S.augen[0],st=[S.stiche[0],S.stiche[1]],zug=erste,n=S.hist.length;
    while(n<10){
      var c=zug!==null?zug:regel(w,turn);zug=null;
      var h=w.hand[turn];h.splice(h.indexOf(c),1);w.stich.push({p:turn,c:c});w.weg[c]=1;
      if(w.stich.length<3){turn=(turn+1)%3;continue}
      var s=w.stich[beste(g,w.stich)].p;
      if(s===S.solo){au+=augen(w.stich[0].c)+augen(w.stich[1].c)+augen(w.stich[2].c);st[0]++;if(g==='n')return{gew:0,augen:0,nullstich:n}}
      else st[1]++;
      w.stich=[];turn=s;n++;
    }
    if(g==='n')return{gew:1,augen:0,nullstich:10};
    var ich=au+summe(D.skat),a=S.spiel.a;
    return{gew:ich>=61&&(a<1||ich>=90)&&(a<2||st[1]===0)?1:0,augen:ich,schwarz:st[0]===0};
  }
  function rechne(S,p,legal,ms){
    var K=wissen(S,p),ab=Date.now()+Math.max(5,ms-8),werte=legal.map(function(){return 0}),n=0,mein=p===S.solo,basis=K.g==='n'?0:null;
    while(n<600){
      var D=verteile(S,p,K);
      for(var i=0;i<legal.length;i++){
        var r=durchspielen(S,D,K,legal[i]),v;
        if(K.g==='n')v=r.gew*100+r.nullstich;
        else v=r.gew*100+(r.augen>=90?14:0)+(r.augen<=30?-14:0)+r.augen*.4;
        werte[i]+=mein?v:-v;
      }
      n++;
      if(Date.now()>=ab)break;
    }
    var h=S.haende[p],best=0,bv=-1e18,faust=regel({g:K.g,solo:S.solo,hand:S.haende.map(function(x,q){return q===p?h:[]}),stich:S.stich,weg:K.weg},p);
    for(var j=0;j<legal.length;j++){var x=werte[j]/n+(legal[j]===faust?.6:0);if(x>bv){bv=x;best=j}}
    return legal[best];
  }
  function botKarte(S,stufe,p,ms){
    var g=S.spiel.g,legal=bedienen(g,S.haende[p],S.stich);
    if(legal.length===1)return{t:'karte',c:legal[0]};
    if(stufe<=1&&Math.random()<.65)return{t:'karte',c:zufall(legal)};
    if(stufe>=3)return{t:'karte',c:rechne(S,p,legal,ms)};
    var K=wissen(S,p);
    if(stufe===2&&Math.random()<.1)return{t:'karte',c:zufall(legal)};
    return{t:'karte',c:regel({g:g,solo:S.solo,hand:S.haende.map(function(x,q){return q===p?x:[]}),stich:S.stich,weg:K.weg},p)};
  }
  function bot(S,stufe,ms){
    var p=dran(S);stufe=stufe||2;ms=ms||60;
    if(S.phase==='reizen')return botReizen(S,stufe,p);
    if(S.phase==='skat')return botSkat(S,stufe,p);
    if(S.phase==='druck')return botDruck(S,stufe,p);
    if(S.phase==='ansage')return botAnsage(S,stufe,p);
    if(S.phase==='spiel')return botKarte(S,stufe,p,ms);
    return zuege(S)[0]||null;
  }
  return{min:3,max:3,standard:3,start:start,dran:dran,zuege:zuege,tue:tue,ende:ende,bot:bot,
    WERTE:WERTE,GRUND:GRUND,NULLWERT:NULLWERT,NAMEN:NAMEN,farbe:farbe,rang:rang,augen:augen,summe:summe,spitzen:spitzen,ordne:ordne,
    einschaetzen:einschaetzen,naechster:naechster,vorhand:vorhand,beste:beste};
})();
if(typeof module!=='undefined')module.exports=REGELN;
