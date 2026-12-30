/* Baloot: reine Spiellogik, ohne Anzeige. Plätze 0 und 2 spielen gegen 1 und 3, gespielt wird gegen den Uhrzeigersinn.
   Variante: saudisches Baloot, wie bei pagat.com/jass/baloot.html beschrieben (Sun, Hokum, Ashkal, Projekte, Dobl bis Gahwa).
   Dazu darf der Hokum-Käufer noch zu Sun wechseln. Projekte und Ikka werden von selbst angesagt. Kein Kawesh. */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
var BILD=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E'],FARBFOLGE=[0,1,3,2];
/* Stärke: ohne Trumpf A 10 K D B 9 8 7, im Trumpf B 9 A 10 K D 8 7, in Reihen (Projekte) A K D B 10 9 8 7 */
var SUNFOLGE={7:0,8:1,9:2,11:3,12:4,13:5,10:6,1:7},TRUMPFFOLGE={7:0,8:1,12:2,13:3,10:4,1:5,9:6,11:7},REIHE={7:0,8:1,9:2,10:3,11:4,12:5,13:6,1:7};
var PROJEKT={sira:'Sira','50':'Fünfzig','100':'Hundert','400':'Vierhundert'};
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function gleich(a,b){return a.s===b.s&&a.r===b.r}
function drin(l,s,r){return l.some(function(c){return c.s===s&&c.r===r})}
function augen(c,trumpf){
  if(c.s===trumpf){if(c.r===11)return 20;if(c.r===9)return 14}
  return c.r===1?11:c.r===10?10:c.r===13?4:c.r===12?3:c.r===11?2:0;
}
function folge(c,trumpf){return c.s===trumpf?TRUMPFFOLGE[c.r]:SUNFOLGE[c.r]}
function sortHand(h,trumpf){return h.sort(function(a,b){return FARBFOLGE.indexOf(a.s)-FARBFOLGE.indexOf(b.s)||folge(b,trumpf)-folge(a,trumpf)})}
/* Position in der Runde: 0 ist rechts vom Geber, 3 der Geber */
function pos(G,p){return (p-G.dealer+3)%4}
function reihum(G){return [1,2,3,4].map(function(i){return (G.dealer+i)%4})}
/* ---------- Geben ---------- */
function newDeal(G){
  var d=[];[0,1,2,3].forEach(function(s){[1,7,8,9,10,11,12,13].forEach(function(r){d.push({s:s,r:r})})});mischen(d);
  G.round++;G.hands=[0,1,2,3].map(function(){return sortHand(d.splice(0,5))});G.up=d.shift();G.stock=d;
  G.phase='play';G.st='bid';G.turn=(G.dealer+1)%4;G.bidRound=1;G.spoken=0;G.pending=null;G.queue=[];
  G.mode=null;G.trump=null;G.buyer=null;G.mult=1;G.gahwa=false;G.locked=false;G.raiser=null;G.doubler=null;
  G.said=['','','',''];G.trick=[];G.won=[[],[]];G.stiche=[0,0];G.ntr=0;G.lastWinner=null;G.played=[];G.nr=0;
  G.proj=[[],[],[],[]];G.projTeam=null;G.zeig=[];G.balootP=null;G.res=null;G.winner=null;
}
function newGame(o){
  o=o||{};var G={o:{target:o.target===76?76:152},total:[0,0],dealer:Math.floor(Math.random()*4),round:0,v:0,id:0,note:'',last:null};
  newDeal(G);return G;
}
/* Der Kauf steht: Käufer (bei Ashkal der Partner) nimmt die offene Karte und 2 dazu, die anderen bekommen 3 */
function kaufen(G){
  var w=G.pending,k=w.ashkal?(w.p+2)%4:w.p;
  G.buyer=k;G.ansager=w.p;G.ashkal=!!w.ashkal;G.mode=w.mode;G.trump=w.mode==='hokum'?w.s:null;
  reihum(G).forEach(function(p){
    if(p===k)G.hands[p].push(G.up);
    while(G.hands[p].length<8)G.hands[p].push(G.stock.shift());
    sortHand(G.hands[p],G.trump);
  });
  G.said=['','','',''];G.said[w.p]=w.ashkal?'Ashkal!':w.mode==='sun'?'Sun!':'Hokum '+BILD[G.trump]+'!';
  projekteSetzen(G);
  var t=k%2,gegner=reihum(G).filter(function(p){return p%2!==t});
  /* Sun darf nur gedoppelt werden, wenn der Käufer über 100 steht und die anderen nicht */
  if(G.mode==='hokum'||(G.total[t]>100&&G.total[1-t]<=100)){G.st='double';G.queue=gegner;G.turn=gegner[0]}
  else anspielen(G);
  G.last={p:w.p,t:'buy',id:++G.id};
}
function anspielen(G){G.st='play';G.turn=(G.dealer+1)%4;G.queue=[]}
/* ---------- Projekte: Reihen und vier Gleiche ---------- */
function projekte(hand,sun){
  var alle=[];
  [1,13,12,11,10].forEach(function(r){
    var k=hand.filter(function(c){return c.r===r});if(k.length<4)return;
    alle.push(r===1&&sun?{t:'400',val:40,vier:r,hoch:REIHE[r],cards:k}:{t:'100',val:sun?20:10,vier:r,hoch:REIHE[r],cards:k});
  });
  [0,1,2,3].forEach(function(s){
    var z=[];hand.forEach(function(c){if(c.s===s)z[REIHE[c.r]]=c});
    for(var n=3;n<=5;n++)for(var a=0;a+n<=8;a++){
      var k=[],i;for(i=a;i<a+n;i++)if(z[i])k.push(z[i]);
      if(k.length===n)alle.push({t:n===3?'sira':n===4?'50':'100',val:(sun?[4,10,20]:[2,5,10])[n-3],vier:0,hoch:a+n-1,cards:k});
    }
  });
  /* höchstens zwei, keine Karte doppelt, so viele Punkte wie möglich */
  var best=[],bw=0;
  function frei(x,y){return !x.cards.some(function(c){return y.cards.indexOf(c)>=0})}
  alle.forEach(function(x,i){
    var w=x.val*10000+rang(x);if(w>bw){bw=w;best=[x]}
    alle.slice(i+1).forEach(function(y){if(!frei(x,y))return;var w=(x.val+y.val)*10000+Math.max(rang(x),rang(y));if(w>bw){bw=w;best=[x,y]}});
  });
  return best.sort(function(a,b){return rang(b)-rang(a)});
}
/* Vergleich: erst der Wert, dann vier Gleiche vor fünfer Reihe, dann die höchste Karte */
function rang(x){return x.val*100+(x.vier?50:0)+x.hoch}
function projekteSetzen(G){
  var best=0;G.proj=G.hands.map(function(h){return projekte(h,G.mode==='sun')});G.projTeam=null;
  /* bei Gleichstand zählt, wer in der Reihe früher dran ist */
  reihum(G).forEach(function(p){var x=G.proj[p][0];if(x&&rang(x)>best){best=rang(x);G.projTeam=p%2}});
  G.balootP=null;if(G.mode!=='hokum')return;var t=G.trump;
  [0,1,2,3].forEach(function(p){
    var h=G.hands[p];if(!drin(h,t,12)||!drin(h,t,13))return;
    /* steckt das Paar schon in einer gezeigten Hundert, zählt Baloot nicht extra */
    if(p%2===G.projTeam&&G.proj[p].some(function(x){return x.t==='100'&&(x.vier===12||x.vier===13||drin(x.cards,t,12)&&drin(x.cards,t,13))}))return;
    G.balootP=p;
  });
}
/* ---------- Stiche ---------- */
/* Schlägt Karte c die bisher beste Karte b? */
function schlaegt(c,b,trumpf){if(c.s===b.s)return folge(c,trumpf)>folge(b,trumpf);return c.s===trumpf}
function sieger(trick,trumpf){var b=trick[0];trick.forEach(function(x){if(x!==b&&schlaegt(x.c,b.c,trumpf))b=x});return b}
/* höchste noch ungespielte Karte ihrer Farbe (die Karten im aktuellen Stich zählen nicht als gespielt) */
function istHoechste(G,c){
  var f=c.s===G.trump?TRUMPFFOLGE:SUNFOLGE;
  return Object.keys(f).every(function(r){return f[r]<=f[c.r]||drin(G.played,c.s,+r)});
}
function legal(G,p){
  var h=G.hands[p],t=G.trick,tr=G.trump;
  function farbe(s){return h.filter(function(c){return c.s===s})}
  if(!t.length){
    /* gesperrt: Trumpf darf nur anspielen, wer nichts anderes mehr hat */
    if(G.locked){var o=h.filter(function(c){return c.s!==tr});if(o.length)return o}
    return h.slice();
  }
  var an=t[0].c.s,f=farbe(an),b=sieger(t,tr),partner=b.p===(p+2)%4,l;
  if(tr===null)return f.length?f:h.slice();
  if(an===tr){
    if(!f.length)return h.slice();
    if(partner)return f;
    l=f.filter(function(c){return schlaegt(c,b.c,tr)});return l.length?l:f;
  }
  if(f.length)return f;
  var trp=farbe(tr);
  if(partner){
    /* vierter Spieler ist frei, der dritte nur nach Ass oder Ikka */
    if(t.length===3||t[0].c.r===1||G.ikka)return h.slice();
    return trp.length?trp:h.slice();
  }
  if(b.c.s===tr){l=trp.filter(function(c){return schlaegt(c,b.c,tr)});return l.length?l:h.slice()}
  return trp.length?trp:h.slice();
}
/* ---------- Wertung ---------- */
function abrechnen(G){
  var sun=G.mode==='sun',letzte=G.lastWinner%2,kt=G.buyer%2,t;
  var roh=[0,1].map(function(t){return G.won[t].reduce(function(a,c){return a+augen(c,G.trump)},0)+(t===letzte?10:0)});
  var fest=G.mult>1?G.raiser:kt,zaehl=1-fest,basis=sun?26:16,einheit=sun?5:10;
  var gp=[0,0];
  gp[zaehl]=sun?(roh[zaehl]%10===5?roh[zaehl]/5:2*Math.round(roh[zaehl]/10)):Math.floor((roh[zaehl]+4)/10);
  gp[fest]=basis-gp[zaehl];
  var proj=[0,0];if(G.projTeam!==null)[0,1,2,3].forEach(function(p){if(p%2===G.projTeam)G.proj[p].forEach(function(x){proj[G.projTeam]+=x.val})});
  var bal=[0,0];if(G.balootP!==null)bal[G.balootP%2]=2;
  var alle=proj[0]+proj[1],score=[0,0],r={roh:roh,proj:proj.slice(),bal:bal,fest:fest,kt:kt,mult:G.mult,gahwa:G.gahwa,sun:sun,kaboot:null,geschafft:true};
  var kaboot=G.stiche[0]===8?0:G.stiche[1]===8?1:null;
  var sieg;
  if(kaboot!==null){
    r.kaboot=kaboot;r.geschafft=kaboot===kt;sieg=kaboot;
    score[kaboot]=(sun?44:25)*G.mult+alle*(G.mult>1?2:1);
  }else{
    var sum=[0,1].map(function(t){return gp[t]+proj[t]+bal[t]}),verloren=sum[fest]<sum[zaehl];
    if(sum[0]===sum[1]){
      /* Gleichstand: wer beim Runden mehr verloren hat, gewinnt, sonst das Käufer-Team */
      var rest=[0,1].map(function(t){return roh[t]-einheit*gp[t]});
      var vorn=rest[0]===rest[1]?kt:rest[0]>rest[1]?0:1;verloren=vorn!==fest;
    }
    if(verloren){sieg=zaehl;score[zaehl]=basis*G.mult+alle*(G.mult>1?2:1)}
    else if(G.mult>1){sieg=fest;score[fest]=basis*G.mult+alle*2}
    else{sieg=fest;score=[gp[0]+proj[0],gp[1]+proj[1]]}
    r.geschafft=kt===fest?!verloren:verloren;
  }
  for(t=0;t<2;t++)score[t]+=bal[t];
  r.score=score;r.sieg=sieg;G.res=r;
  G.total[0]+=score[0];G.total[1]+=score[1];
  var z=G.o.target;
  if(G.gahwa){G.winner=sieg;G.total[sieg]=Math.max(G.total[sieg],z)}
  else if(Math.max(G.total[0],G.total[1])>=z&&G.total[0]!==G.total[1])G.winner=G.total[0]>G.total[1]?0:1;
  G.phase='end';G.st='end';G.turn=-1;
}
/* ---------- Züge ---------- */
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(!a)return false;
  if(a.t==='next'){
    if(G.st!=='end')return false;
    if(G.winner!==null)G.total=[0,0];
    G.dealer=(G.dealer+1)%4;G.note='';newDeal(G);G.last={p:p,t:'deal',id:++G.id};return true;
  }
  if(a.t==='clear'){
    if(G.st!=='trick')return false;
    var w=G.lastWinner%2;G.trick.forEach(function(x){G.won[w].push(x.c);G.played.push(x.c)});G.trick=[];G.stiche[w]++;G.ntr++;G.said=['','','',''];G.ikka=false;
    /* im zweiten Stich zeigt das Team mit dem höchsten Projekt seine Karten */
    G.zeig=G.ntr===1&&G.projTeam!==null?[0,1,2,3].filter(function(q){return q%2===G.projTeam&&G.proj[q].length}):[];
    G.last={p:G.lastWinner,t:'trick',id:++G.id};
    if(G.hands[0].length){G.st='play';G.turn=G.lastWinner}else abrechnen(G);
    return true;
  }
  if(p!==G.turn||G.st==='end')return false;
  if(G.st==='bid'){
    var r1=G.bidRound===1;
    if(a.t==='pass'){
      G.said[p]=r1?'Bass':'Wala';G.spoken++;G.nr++;G.last={p:p,t:'pass',id:++G.id};
      if(G.spoken<4){G.turn=(p+1)%4;return true}
      if(r1){G.bidRound=2;G.spoken=0;G.turn=(G.dealer+1)%4;return true}
      G.dealer=(G.dealer+1)%4;G.note='Alle passen, neu gegeben.';newDeal(G);G.last={p:p,t:'deal',id:++G.id};return true;
    }
    if(a.t==='hokum'){
      var s=r1?G.up.s:a.s;if(s!==0&&s!==1&&s!==2&&s!==3)return false;if(!r1&&s===G.up.s)return false;
      G.pending={mode:'hokum',p:p,s:s};G.said[p]='Hokum '+BILD[s];G.nr++;G.last={p:p,t:'bid',id:++G.id};
      /* darüber geht nur Sun: erste Runde alle anderen, zweite Runde nur wer noch nicht dran war */
      G.queue=reihum(G).filter(function(q){return q!==p&&(r1||pos(G,q)>pos(G,p))});sunFrage(G);return true;
    }
    if(a.t==='sun'||a.t==='ashkal'){
      var ash=a.t==='ashkal';if(ash&&(!r1||pos(G,p)<2))return false;
      G.pending={mode:'sun',p:p,ashkal:ash};G.said[p]=ash?'Ashkal':'Sun';G.nr++;
      /* Wer vorher dran war, darf mit eigenem Sun vorgehen */
      G.queue=r1?reihum(G).filter(function(q){return pos(G,q)<pos(G,p)}):[];
      if(!G.queue.length){kaufen(G);return true}
      G.st='sun';G.turn=G.queue[0];G.last={p:p,t:'bid',id:++G.id};return true;
    }
    return false;
  }
  if(G.st==='sun'){
    if(a.t==='pass'){G.queue.shift();G.said[p]='Bass';G.nr++;G.last={p:p,t:'pass',id:++G.id};sunFrage(G);return true}
    if(a.t==='sun'||a.t==='ashkal'){
      var as=a.t==='ashkal';if(as&&(G.bidRound!==1||pos(G,p)<2))return false;
      G.pending={mode:'sun',p:p,ashkal:as};G.nr++;kaufen(G);return true;
    }
    return false;
  }
  if(G.st==='confirm'){
    if(a.t==='hokum'){G.nr++;kaufen(G);return true}
    if(a.t==='sun'){G.pending={mode:'sun',p:p};G.nr++;kaufen(G);return true}
    return false;
  }
  if(G.st==='double'){
    var sun=G.mode==='sun';
    if(a.t==='no'){
      G.nr++;G.said[p]='Weiter';G.last={p:p,t:'pass',id:++G.id};
      if(G.mult===1){G.queue.shift();if(G.queue.length){G.turn=G.queue[0];return true}}
      anspielen(G);return true;
    }
    if(a.t==='double'&&G.mult===1){
      G.mult=2;G.raiser=p%2;G.doubler=p;G.locked=!sun&&!!a.locked;G.nr++;G.said[p]='Dobl!';G.last={p:p,t:'double',stufe:2,id:++G.id};
      if(sun)anspielen(G);else G.turn=G.buyer;return true;
    }
    if(a.t==='raise'&&G.mult>1&&!G.gahwa){
      G.nr++;G.raiser=p%2;
      if(G.mult===2){G.mult=3;G.locked=false;G.said[p]='Thri!';G.turn=G.doubler;G.last={p:p,t:'double',stufe:3,id:++G.id}}
      else if(G.mult===3){G.mult=4;G.locked=!!a.locked;G.said[p]='Four!';G.turn=G.buyer;G.last={p:p,t:'double',stufe:4,id:++G.id}}
      else{G.gahwa=true;G.locked=false;G.said[p]='Gahwa!';G.last={p:p,t:'double',stufe:5,id:++G.id};anspielen(G)}
      return true;
    }
    return false;
  }
  if(G.st==='play'&&a.t==='card'){
    var c=legal(G,p).filter(function(x){return gleich(x,a)})[0];if(!c)return false;
    var ikka=!G.trick.length&&G.mode==='hokum'&&c.s!==G.trump&&c.r!==1&&istHoechste(G,c);
    if(!G.trick.length)G.ikka=ikka;
    G.hands[p].splice(G.hands[p].indexOf(c),1);G.trick.push({p:p,c:c});G.nr++;G.said=G.said.slice();G.said[p]='';
    var ruf=[];
    if(G.ntr===0&&G.proj[p].length){
      /* angesagt wird nur, was höher ist als alles, was die Gegner schon gesagt haben */
      var gegen=0;G.trick.forEach(function(x){if(x.p%2!==p%2&&G.proj[x.p].length)gegen=Math.max(gegen,rang(G.proj[x.p][0]))});
      if(rang(G.proj[p][0])>gegen)ruf=G.proj[p].map(function(x){return PROJEKT[x.t]});
    }
    if(ikka)ruf.push('Ikka');
    var baloot=p===G.balootP&&c.s===G.trump&&(c.r===12||c.r===13)&&!drin(G.hands[p],c.s,25-c.r);
    if(baloot)ruf.push('Baloot!');
    G.said[p]=ruf.join(' · ');G.zeig=[];
    G.last={p:p,t:'card',c:c,ruf:G.said[p],baloot:baloot,id:++G.id};
    if(G.trick.length===4){G.lastWinner=sieger(G.trick,G.trump).p;G.st='trick';G.turn=-1}
    else G.turn=(p+1)%4;
    return true;
  }
  return false;
}
/* nächster, der auf Sun gefragt wird; sonst bestätigt der Hokum-Käufer oder der Sun steht */
function sunFrage(G){
  if(G.queue.length){G.st='sun';G.turn=G.queue[0];return}
  if(G.pending.mode==='hokum'){G.st='confirm';G.turn=G.pending.p}else kaufen(G);
}
/* ---------- Computer: sieht nur die eigene Hand, die offene Karte und was schon gespielt ist ---------- */
function hokumWert(h,s){
  var v=0,n=0;
  h.forEach(function(c){
    if(c.s===s){n++;v+=c.r===11?3.2:c.r===9?2.3:c.r===1?1.5:c.r===10?1.1:c.r===13||c.r===12?.75:.55}
    else if(c.r===1)v+=1.2;else if(c.r===10&&drin(h,c.s,1))v+=.5;
  });
  if(n<3)return v*.5;return v+(n-3)*.7;
}
function sunWert(h){
  var v=0;
  h.forEach(function(c){
    if(c.r===1)v+=3;
    else if(c.r===10)v+=drin(h,c.s,1)?2:drin(h,c.s,13)?1.1:.4;
    else if(c.r===13)v+=drin(h,c.s,1)?1:drin(h,c.s,10)?.6:.2;
    else if(c.r===12)v+=drin(h,c.s,1)&&drin(h,c.s,10)?.8:.15;
  });
  return v;
}
function botAct(G,p){
  var h=G.hands[p],mit=h.concat([G.up]),x=Math.random()*.8-.4;
  if(G.st==='bid'){
    var r1=G.bidRound===1,su=sunWert(mit)+x;
    if(r1&&pos(G,p)>=2&&sunWert(h)+x>=7.4&&su<sunWert(h)+1)return{t:'ashkal'};
    if(su>=(r1?7.8:6.6))return{t:'sun'};
    if(r1)return hokumWert(mit,G.up.s)+x>=5.4?{t:'hokum'}:{t:'pass'};
    var best=null;[0,1,2,3].forEach(function(s){if(s===G.up.s)return;var w=hokumWert(mit,s);if(!best||w>best.w)best={s:s,w:w}});
    return best.w+x>=(pos(G,p)===3?3.8:4.6)?{t:'hokum',s:best.s}:{t:'pass'};
  }
  if(G.st==='sun')return sunWert(mit)+x>=(G.pending.p%2===p%2?10:8.6)?{t:'sun'}:{t:'pass'};
  if(G.st==='confirm')return sunWert(mit)+x>=9?{t:'sun'}:{t:'hokum'};
  if(G.st==='double'){
    var w=G.mode==='sun'?sunWert(h):hokumWert(h,G.trump);
    if(G.mult===1)return (G.mode==='sun'?w>=10:w>=7&&Math.random()<.7)?{t:'double',locked:Math.random()<.5}:{t:'no'};
    return w+x>=[0,0,11,12,13,15][G.mult+1]?{t:'raise',locked:Math.random()<.5}:{t:'no'};
  }
  if(G.st!=='play')return null;
  var tr=G.trump,l=legal(G,p),mate=(p+2)%4,c;
  function boss(c){
    var f=c.s===tr?TRUMPFFOLGE:SUNFOLGE;
    return Object.keys(f).every(function(r){return f[r]<=f[c.r]||drin(G.played,c.s,+r)||drin(h,c.s,+r)||drin(G.trick.map(function(x){return x.c}),c.s,+r)});
  }
  function billig(a,b){return (a.s===tr)-(b.s===tr)||augen(a,tr)-augen(b,tr)||folge(a,tr)-folge(b,tr)}
  if(!G.trick.length){
    var trp=l.filter(function(k){return k.s===tr&&boss(k)}),draussen=8-G.played.concat(h).filter(function(k){return k.s===tr}).length;
    if(tr!==null&&G.buyer%2===p%2&&trp.length&&draussen>0)c=trp[0];
    if(!c)c=l.filter(function(k){return k.s!==tr&&boss(k)}).sort(function(a,b){return augen(b,tr)-augen(a,tr)})[0];
    if(!c){
      var n=[0,0,0,0];h.forEach(function(k){n[k.s]++});
      c=l.slice().sort(function(a,b){return billig(a,b)||n[b.s]-n[a.s]})[0];
    }
  }else{
    var b=sieger(G.trick,tr),sieg=l.filter(function(k){return schlaegt(k,b.c,tr)}),letzter=G.trick.length===3;
    var pkt=G.trick.reduce(function(a,y){return a+augen(y.c,tr)},0);
    if(b.p===mate&&(letzter||boss(b.c)||G.trick[0].c.r===1&&b.c.s===G.trick[0].c.s)){
      /* dem Partner Augen geben, ohne Trümpfe zu verschwenden */
      c=l.slice().sort(function(a,y){return (a.s===tr)-(y.s===tr)||augen(y,tr)-augen(a,tr)})[0];
    }else if(sieg.length&&b.p!==mate){
      sieg.sort(billig);
      var sicher=sieg.filter(boss).sort(billig)[0];
      c=letzter?sieg[0]:sicher&&(pkt>=10||G.ntr>4)?sicher:sieg[0];
      /* für einen leeren Stich keine Zehn riskieren */
      if(!letzter&&!sicher&&augen(c,tr)>=10)c=l.slice().sort(billig)[0];
    }else c=l.slice().sort(billig)[0];
  }
  return{t:'card',s:c.s,r:c.r};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,legal:legal,projekte:projekte,augen:augen,abrechnen:abrechnen,sieger:sieger,pos:pos,hokumWert:hokumWert,sunWert:sunWert};
