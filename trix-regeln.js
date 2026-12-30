/* Trix: reine Spiellogik, ohne Anzeige.
   Vier Königreiche. Wer eines besitzt, wählt für jede Runde einen Kontrakt, jeden genau einmal, und spielt aus.
   Schritte einer Runde: wahl, dopp (Herzkönig und Damen aufdecken), zug, stich (Karten liegen noch), Ende.
   phase bleibt 'play', bis die Runde abgerechnet ist. */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
var KONTRAKT={
  koenig:{name:'Herzkönig',kurz:'Wer den Herzkönig nimmt: −75'},
  damen:{name:'Damen',kurz:'Jede Dame: −25'},
  karo:{name:'Karo',kurz:'Jede Karo-Karte: −10'},
  stiche:{name:'Stiche',kurz:'Jeder Stich: −15'},
  trix:{name:'Trix',kurz:'Fertig werden: +200, +150, +100, +50'},
  komplex:{name:'Komplex',kurz:'König, Damen, Karo und Stiche zugleich'}
};
var PLATZ=[200,150,100,50];
/* Reihenfolge der Farben in Hand und Trix-Auslage: schwarz und rot im Wechsel */
var REIHE=[0,1,3,2];
function kontrakte(o){return o&&o.komplex?['komplex','trix']:['koenig','damen','karo','stiche','trix']}
function hoch(c){return c.r===1?14:c.r}
function kid(c){return c.s+'-'+c.r}
function istKoenig(c){return c.s===1&&c.r===13}
function istDame(c){return c.r===12}
function durch(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function blatt(){var d=[],s,r;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});return d}
function ordneHand(h){return h.sort(function(a,b){return REIHE.indexOf(a.s)-REIHE.indexOf(b.s)||hoch(b)-hoch(a)})}

function newDeal(G){
  var d=durch(blatt());
  G.hands=[0,1,2,3].map(function(p){return ordneHand(d.slice(p*13,p*13+13))});
  /* Das erste Königreich gehört dem, der die Herz 7 bekommt */
  if(G.owner===null)for(var p=0;p<4;p++)if(G.hands[p].some(function(c){return c.s===1&&c.r===7}))G.owner=p;
  G.phase='play';G.step='wahl';G.turn=G.owner;G.k=null;
  G.trick=[];G.board={};G.played={};G.genommen=[];G.stiche=[0,0,0,0];G.delta=[0,0,0,0];G.raus=[];G.dopp={};G.offen=[];
  G.said=['','','',''];G.lastWinner=null;G.last=null;
}
function neuesSpiel(G){G.score=[0,0,0,0];G.reich=0;G.used=[];G.owner=null;G.log=[];G.over=false;G.sieger=[]}
function newGame(o){
  var G={o:{partner:!!(o&&o.partner),komplex:!!(o&&o.komplex)},round:1,v:0,id:0};
  neuesSpiel(G);newDeal(G);return G;
}
function runden(G){return 4*kontrakte(G.o).length}
function offeneKontrakte(G){return kontrakte(G.o).filter(function(k){return G.used.indexOf(k)<0})}

/* Welche eigenen Karten darf p in diesem Kontrakt aufdecken? */
function doppelbar(G,p){
  var k=G.k;
  return G.hands[p].filter(function(c){return (istKoenig(c)&&(k==='koenig'||k==='komplex'))||(istDame(c)&&(k==='damen'||k==='komplex'))});
}
function legal(G,p){
  var h=G.hands[p];
  if(G.k==='trix')return h.filter(function(c){var b=G.board[c.s];if(!b)return c.r===11;var v=hoch(c);return v===b.hi+1||v===b.lo-1});
  if(!G.trick.length){
    /* Beim Herzkönig darf Herz nur ausgespielt werden, wenn man nichts anderes mehr hat */
    if(G.k==='koenig'||G.k==='komplex'){var o=h.filter(function(c){return c.s!==1});if(o.length)return o}
    return h;
  }
  var f=h.filter(function(c){return c.s===G.trick[0].c.s});return f.length?f:h;
}
function fuehrt(trick){
  var b=trick[0];
  for(var i=1;i<trick.length;i++){var x=trick[i];if(x.c.s===b.c.s&&hoch(x.c)>hoch(b.c))b=x}
  return b;
}
/* Strafwert einer Karte im laufenden Kontrakt, ohne Verdoppelung */
function strafe(k,c){
  var w=0;
  if((k==='koenig'||k==='komplex')&&istKoenig(c))w+=75;
  if((k==='damen'||k==='komplex')&&istDame(c))w+=25;
  if((k==='karo'||k==='komplex')&&c.s===2)w+=10;
  return w;
}
function punkt(G,p,x){G.delta[p]+=x;G.score[p]+=x}
/* Stich abrechnen: die Punkte zählen sofort, die Karten bleiben noch kurz liegen */
function abrechnen(G){
  var w=fuehrt(G.trick).p,vorn=G.trick[0].p,k=G.k,minus=0;
  G.stiche[w]++;
  if(k==='stiche'||k==='komplex'){punkt(G,w,-15);minus+=15}
  G.trick.forEach(function(x){
    var c=x.c,v=strafe(k,c);if(!v)return;
    var id=kid(c),d=G.dopp[id];
    G.genommen.push({p:w,s:c.s,r:c.r});
    if(d===undefined){punkt(G,w,-v);minus+=v;return}
    /* Aufgedeckt: nur Herzkönig oder Dame verdoppeln sich, der Karo-Anteil bleibt einfach */
    var extra=(k==='komplex'&&c.s===2)?10:0,bild=v-extra;
    if(extra){punkt(G,w,-extra);minus+=extra}
    if(w!==d){punkt(G,w,-2*bild);punkt(G,d,bild);minus+=2*bild}
    else if(vorn!==d){punkt(G,w,-2*bild);punkt(G,vorn,bild);minus+=2*bild}
    else{punkt(G,w,-bild);minus+=bild}
  });
  G.lastWinner=w;return minus;
}
/* Sind alle Strafkarten weg, ist die Runde vorbei */
function erledigt(G){
  if(!G.hands[0].length&&!G.hands[1].length&&!G.hands[2].length&&!G.hands[3].length)return true;
  var g=G.genommen;
  if(G.k==='koenig')return g.length===1;
  if(G.k==='damen')return g.length===4;
  if(G.k==='karo')return g.length===13;
  return false;
}
function summe(G,p){return G.o.partner?G.score[p]+G.score[(p+2)%4]:G.score[p]}
function ende(G){
  G.phase='end';G.step='';G.turn=-1;G.offen=[];
  G.log.push({owner:G.owner,k:G.k,d:G.delta.slice()});
  if(G.used.length===kontrakte(G.o).length&&G.reich===3){
    var max=Math.max.apply(null,[0,1,2,3].map(function(p){return summe(G,p)}));
    G.over=true;G.sieger=[0,1,2,3].filter(function(p){return summe(G,p)===max});
  }
}
/* Trix: nächster Spieler mit Karten, der legen kann. Wer nicht kann, passt von selbst. */
function trixWeiter(G,ab){
  var p=ab,i;
  for(i=0;i<8;i++){
    if(G.hands[p].length){if(legal(G,p).length){G.turn=p;return}G.said[p]='Passe'}
    p=(p+1)%4;
  }
}
function beginne(G){
  G.step='zug';G.turn=G.owner;
  if(G.k==='trix')trixWeiter(G,G.owner);
}
function merke(G,t,p,x){G.last={t:t,p:p,id:++G.id};for(var k in x)G.last[k]=x[k]}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(!a)return false;
  if(a.t==='next'){
    if(G.phase!=='end')return false;
    if(G.over)neuesSpiel(G);
    else if(G.used.length===kontrakte(G.o).length){G.reich++;G.used=[];G.owner=(G.owner+1)%4}
    G.round++;newDeal(G);return true;
  }
  if(G.phase!=='play')return false;
  if(a.t==='clear'){
    if(G.step!=='stich')return false;
    G.trick=[];G.said=['','','',''];merke(G,'clear',G.lastWinner);
    if(erledigt(G))ende(G);else{G.step='zug';G.turn=G.lastWinner}
    return true;
  }
  if(a.t==='wahl'){
    if(G.step!=='wahl'||p!==G.owner||offeneKontrakte(G).indexOf(a.k)<0)return false;
    G.k=a.k;G.used.push(a.k);merke(G,'wahl',p);
    G.offen=[0,1,2,3].filter(function(q){return doppelbar(G,q).length});
    if(G.offen.length){G.step='dopp';G.turn=-1}else beginne(G);
    return true;
  }
  /* Verdoppeln. Heißt 'doubt', weil der Tisch nur solche Züge annimmt, wenn zwei gleichzeitig antworten.
     Die Rundennummer schützt vor verspäteten Nachrichten. */
  if(a.t==='doubt'){
    if(G.step!=='dopp'||a.n!==G.round||G.offen.indexOf(p)<0)return false;
    var darf=doppelbar(G,p).map(kid),l=(a.l||[]).filter(function(x,i,all){return darf.indexOf(x)>=0&&all.indexOf(x)===i});
    l.forEach(function(x){G.dopp[x]=p});
    if(l.length)G.said[p]='Doppelt!';
    G.offen.splice(G.offen.indexOf(p),1);merke(G,'doubt',p,{n:l.length});
    if(!G.offen.length)beginne(G);
    return true;
  }
  if(a.t==='card'){
    if(G.step!=='zug'||p!==G.turn||!a.c)return false;
    var h=G.hands[p],c=legal(G,p).filter(function(x){return x.s===a.c.s&&x.r===a.c.r})[0];if(!c)return false;
    h.splice(h.indexOf(c),1);G.played[kid(c)]=1;G.said=['','','',''];
    if(G.k==='trix'){
      var v=hoch(c),b=G.board[c.s];
      if(!b)G.board[c.s]={lo:v,hi:v};else if(v>b.hi)b.hi=v;else b.lo=v;
      merke(G,'card',p,{c:c});
      if(!h.length){G.raus.push(p);punkt(G,p,PLATZ[G.raus.length-1]);G.last.platz=G.raus.length}
      if(G.raus.length===3){
        var letzter=[0,1,2,3].filter(function(q){return G.raus.indexOf(q)<0})[0];
        G.raus.push(letzter);punkt(G,letzter,PLATZ[3]);ende(G);
      }else trixWeiter(G,(p+1)%4);
      return true;
    }
    G.trick.push({p:p,c:c});
    if(G.trick.length===4){var minus=abrechnen(G);G.step='stich';G.turn=-1;merke(G,'stich',p,{c:c,minus:minus,w:G.lastWinner})}
    else{G.turn=(p+1)%4;merke(G,'card',p,{c:c})}
    return true;
  }
  return false;
}

/* ---------- Computer: kennt nur die eigene Hand und was offen auf dem Tisch liegt ---------- */
function partnerVon(G,p){return G.o.partner?(p+2)%4:-1}
/* Karten einer Farbe, die noch bei anderen sein müssen */
function draussen(G,p,s){
  var meins={},l=[],r;G.hands[p].forEach(function(c){if(c.s===s)meins[c.r]=1});
  for(r=1;r<=13;r++)if(!meins[r]&&!G.played[s+'-'+r])l.push(r===1?14:r);
  return l;
}
function wahlVon(l,f){var best=null,w=-1e9;l.forEach(function(c){var x=f(c)+Math.random()*.01;if(x>w){w=x;best=c}});return best}
function trixKarte(G,p,l){
  var h=G.hands[p],hat={};h.forEach(function(c){hat[c.s+':'+hoch(c)]=1});
  return wahlVon(l,function(c){
    var v=hoch(c),n=0;
    /* In welche Richtung öffnet die Karte etwas, und wie viel davon sind eigene Karten? */
    function weg(dir){
      var x,fremd=0,eigen=0,weit=0,vorn=0;
      for(x=v+dir;x>=2&&x<=14;x+=dir){
        if(hat[c.s+':'+x]){eigen++;weit=Math.abs(x-v);if(!fremd)vorn++}else fremd++;
      }
      if(!eigen)return Math.abs((dir>0?14:2)-v)*-1.6; /* hilft nur den anderen */
      return 6+weit*1.1+eigen*.8+vorn*.6-(weit-eigen)*.5;
    }
    if(c.r===11)n=weg(1)+weg(-1);else n=weg(v>11?1:-1);
    return n;
  });
}
function stichKarte(G,p,l){
  var k=G.k,h=G.hands[p],anz=[0,0,0,0],mit=partnerVon(G,p);
  h.forEach(function(c){anz[c.s]++});
  function pen(c){var v=strafe(k,c);if(v&&G.dopp[kid(c)]!==undefined)v+=istKoenig(c)?75:istDame(c)?25:0;return v}
  function dameDraussen(s){return !G.played[s+'-12']&&!h.some(function(c){return c.s===s&&c.r===12})}
  var koenigDraussen=(k==='koenig'||k==='komplex')&&!G.played['1-13']&&!h.some(istKoenig);
  var damenSpiel=k==='damen'||k==='komplex';
  if(!G.trick.length){
    return wahlVon(l,function(c){
      var d=draussen(G,p,c.s),v=hoch(c),tiefer=d.filter(function(x){return x<v}).length,hoeher=d.length-tiefer;
      var x=-(d.length?tiefer/d.length:1.4)*10-v*.15;
      if(d.length&&!hoeher)x-=4;
      x-=pen(c)*.4;
      /* kurze Farbe leer spielen, dann kann man später abwerfen */
      if(k!=='stiche'&&anz[c.s]<3)x+=(3-anz[c.s])*(h.some(function(y){return pen(y)>=25})?1.6:.7);
      if(damenSpiel&&dameDraussen(c.s)){if(v>12)x-=8;else if(v<12)x+=2}
      if(k==='karo'&&c.s===2&&v>8)x-=3;
      /* aufgedeckte Karte eines Gegners herauslocken */
      for(var id in G.dopp){var w=G.dopp[id];if(w!==p&&w!==mit&&!G.played[id]&&+id.split('-')[0]===c.s&&v<hoch({r:+id.split('-')[1]}))x+=4}
      return x;
    });
  }
  var farbe=G.trick[0].c.s,oben=fuehrt(G.trick),grenze=hoch(oben.c),letzter=G.trick.length===3,beiPartner=oben.p===mit;
  if(l[0].s!==farbe){
    /* Abwerfen */
    return wahlVon(l,function(c){
      var v=hoch(c),s=pen(c),x=v*1.0-anz[c.s]*.9;
      if(s)x+=beiPartner?-s:30+s;
      if(k==='koenig'||k==='komplex'){if(c.s===1&&c.r===1&&koenigDraussen)x+=14;else if(c.s===1&&koenigDraussen&&v>9)x+=3}
      if(damenSpiel&&v>12&&dameDraussen(c.s))x+=9;
      return x;
    });
  }
  var drunter=l.filter(function(c){return hoch(c)<grenze}),drueber=l.filter(function(c){return hoch(c)>grenze});
  var drin=G.trick.reduce(function(s,x){return s+pen(x.c)},0)+(k==='stiche'||k==='komplex'?15:0);
  if(drunter.length){
    var heiss=drunter.filter(pen);
    if(heiss.length&&!beiPartner)return wahlVon(heiss,function(c){return pen(c)*100+hoch(c)});
    /* sauberen Stich nehmen und dabei eine gefährliche Karte loswerden */
    if(letzter&&!drin){
      var g=wahlVon(drueber.filter(function(c){return !pen(c)&&(hoch(c)>11)}),hoch);
      if(g&&anz[farbe]<=3)return g;
    }
    return wahlVon(drunter,function(c){return hoch(c)-pen(c)*(beiPartner?10:0)});
  }
  var sauber=drueber.filter(function(c){return !pen(c)});
  if(!sauber.length)return wahlVon(drueber,function(c){return -pen(c)*100-hoch(c)});
  if(letzter)return wahlVon(sauber,hoch);
  return wahlVon(sauber,function(c){return -hoch(c)});
}
/* Eine Runde im Kopf zu Ende spielen: die fremden Karten werden zufällig verteilt */
function probeHaende(G,p){
  var meins={};G.hands[p].forEach(function(c){meins[kid(c)]=1});
  var rest=durch(blatt().filter(function(c){return !meins[kid(c)]&&!G.played[kid(c)]})),h=[[],[],[],[]];h[p]=G.hands[p];
  /* aufgedeckte Karten liegen bei ihrem Besitzer */
  rest=rest.filter(function(c){var d=G.dopp[kid(c)];if(d===undefined||d===p)return true;h[d].push(c);return false});
  for(var q=0;q<4;q++)if(q!==p)h[q]=h[q].concat(rest.splice(0,G.hands[q].length-h[q].length));
  return h;
}
function probe(G,p,haende,k,dopp){
  var S={o:G.o,hands:haende.map(function(h){return h.slice()}),owner:G.owner,k:k,phase:'play',step:'zug',turn:G.owner,
    trick:[],board:{},played:{},genommen:[],stiche:[0,0,0,0],delta:[0,0,0,0],score:[0,0,0,0],raus:[],dopp:dopp,said:['','','',''],id:0,used:[],log:[],reich:0};
  if(k==='trix')trixWeiter(S,S.owner);
  for(var i=0;i<120&&S.phase==='play';i++){
    if(S.step==='stich'){act(S,0,{t:'clear'});continue}
    var l=legal(S,S.turn);
    act(S,S.turn,{t:'card',c:l.length===1?l[0]:k==='trix'?trixKarte(S,S.turn,l):stichKarte(S,S.turn,l)});
  }
  var d=S.delta;
  return G.o.partner?d[p]+d[(p+2)%4]-d[(p+1)%4]-d[(p+3)%4]:d[p]-(d[0]+d[1]+d[2]+d[3]-d[p])/3;
}
/* So viel bringt ein Kontrakt dem Wählenden im Schnitt (ausgemessen): gewählt wird, was davon am weitesten oben liegt */
var SCHNITT={koenig:0,damen:2,karo:-1,stiche:0,trix:2,komplex:5};
function botWahl(G,p){
  var offen=offeneKontrakte(G);if(offen.length===1)return offen[0];
  var proben=[],i;for(i=0;i<50;i++)proben.push(probeHaende(G,p));
  return wahlVon(offen,function(k){var s=0;proben.forEach(function(h){s+=probe(G,p,h,k,{})});return s/proben.length-SCHNITT[k]});
}
function botDopp(G,p){
  var l=[],dopp={},id;for(id in G.dopp)dopp[id]=G.dopp[id];
  var proben=[],i;for(i=0;i<60;i++)proben.push(probeHaende(G,p));
  function mittel(d){var s=0;proben.forEach(function(h){s+=probe(G,p,h,G.k,d)});return s/proben.length}
  var jetzt=mittel(dopp);
  doppelbar(G,p).forEach(function(c){
    var d={},k;for(k in dopp)d[k]=dopp[k];d[kid(c)]=p;
    var w=mittel(d);if(w>jetzt+6){l.push(kid(c));dopp=d;jetzt=w}
  });
  return l;
}
function botAct(G,p){
  if(G.step==='wahl')return{t:'wahl',k:botWahl(G,p)};
  if(G.step==='dopp')return{t:'doubt',n:G.round,l:botDopp(G,p)};
  var l=legal(G,p),c=l.length===1?l[0]:G.k==='trix'?trixKarte(G,p,l):stichKarte(G,p,l);
  return{t:'card',c:{s:c.s,r:c.r}};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,legal:legal,doppelbar:doppelbar,runden:runden,offeneKontrakte:offeneKontrakte,kontrakte:kontrakte,summe:summe,hoch:hoch,probe:probe,probeHaende:probeHaende,KONTRAKT:KONTRAKT};
