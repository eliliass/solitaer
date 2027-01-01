/* Casino: alle Regeln und Quoten ohne Oberfläche, damit sie sich einzeln prüfen lassen.
   Karten sind Zahlen 0..51: Farbe = c/13 abgerundet (0 Pik, 1 Herz, 2 Karo, 3 Kreuz), Rang = c%13+1 (1 = Ass, 13 = König).
   Zufall kommt aus crypto und ist überall gleich verteilt. Nichts hängt davon ab, wie viele Chips jemand hat oder wie es bisher lief. */
var CR=(function(){
var K=typeof crypto!=='undefined'&&crypto.getRandomValues?crypto:null,puffer=K?new Uint32Array(1):null;
/* ganze Zahl 0..n-1, jede gleich wahrscheinlich (zu große Werte werden neu gezogen, sonst wären kleine Zahlen minimal häufiger) */
function zufall(n){
  if(!K)return Math.floor(Math.random()*n);
  var g=Math.floor(4294967296/n)*n;do K.getRandomValues(puffer);while(puffer[0]>=g);return puffer[0]%n;
}
function stapel(decks){var a=[],d,c;for(d=0;d<(decks||1);d++)for(c=0;c<52;c++)a.push(c);return a}
/* n Karten von einem frisch gemischten Stapel (Fisher-Yates, nur so weit wie nötig) */
function ziehe(a,n){a=a.slice();n=Math.min(n,a.length);for(var i=0;i<n;i++){var j=i+zufall(a.length-i),t=a[i];a[i]=a[j];a[j]=t}return a.slice(0,n)}
function rang(c){return c%13+1}
function farbe(c){return Math.floor(c/13)}

/* ---------- Blackjack ----------
   6 Decks, vor jeder Runde neu gemischt. Dealer nimmt bis 16 und steht ab 17 (auch bei weicher 17), Blackjack zahlt 3 zu 2,
   Verdoppeln mit den ersten zwei Karten, einmal Teilen, geteilte Asse bekommen je eine Karte. */
var BJ={
  wert:function(k){var n=0,a=0;k.forEach(function(c){var r=rang(c);n+=Math.min(10,r);if(r===1)a++});var w=a>0&&n+10<=21;return{n:w?n+10:n,weich:w}},
  blackjack:function(k){return k.length===2&&BJ.wert(k).n===21},
  neu:function(e,schuh){
    var s=schuh||ziehe(stapel(6),80);
    var S={s:s.slice(4),d:[s[1],s[3]],h:[{k:[s[0],s[2]],e:e,zu:false}],i:0,geteilt:false,ende:false};
    if(BJ.blackjack(S.h[0].k)||BJ.blackjack(S.d)){S.h[0].zu=true;S.ende=true}
    return S;
  },
  kann:function(S){
    if(S.ende)return[];var h=S.h[S.i],a=['karte','halten'];
    if(h.k.length===2){a.push('doppeln');if(!S.geteilt&&Math.min(10,rang(h.k[0]))===Math.min(10,rang(h.k[1])))a.push('teilen')}
    return a;
  },
  tu:function(S,was){
    if(BJ.kann(S).indexOf(was)<0)return false;var h=S.h[S.i];
    if(was==='karte'){h.k.push(S.s.shift());if(BJ.wert(h.k).n>=21)h.zu=true}
    else if(was==='halten')h.zu=true;
    else if(was==='doppeln'){h.e*=2;h.doppelt=true;h.k.push(S.s.shift());h.zu=true}
    else{
      var a=rang(h.k[0])===1;S.geteilt=true;S.h=[{k:[h.k[0],S.s.shift()],e:h.e,zu:a},{k:[h.k[1],S.s.shift()],e:h.e,zu:a}];
      S.h.forEach(function(x){if(BJ.wert(x.k).n===21)x.zu=true});
    }
    while(S.i<S.h.length&&S.h[S.i].zu)S.i++;
    if(S.i>=S.h.length){S.i=S.h.length-1;S.ende=true;
      /* der Dealer zieht nur, wenn noch jemand im Spiel ist */
      if(S.h.some(function(x){return BJ.wert(x.k).n<=21}))while(BJ.wert(S.d).n<17)S.d.push(S.s.shift());}
    return true;
  },
  /* was zurück auf den Tisch kommt (mit Einsatz) */
  abrechnung:function(S){
    var d=BJ.wert(S.d).n,db=BJ.blackjack(S.d);
    return S.h.map(function(h){
      var n=BJ.wert(h.k).n,b=!S.geteilt&&BJ.blackjack(h.k);
      if(n>21)return{art:'zuviel',zurueck:0};
      if(b&&!db)return{art:'blackjack',zurueck:h.e*2.5};
      if(db&&!b)return{art:'verloren',zurueck:0};
      if(d>21||n>d)return{art:'gewonnen',zurueck:h.e*2};
      if(n===d)return{art:'gleich',zurueck:h.e};
      return{art:'verloren',zurueck:0};
    });
  }
};

/* ---------- Roulette ----------
   Ein Kessel mit 37 Fächern und einer Null. Jede Wette ist eine Liste von Zahlen, der Gewinn ist immer 36/Anzahl - 1 zu 1. */
var KESSEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var ROT=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
function von(f){for(var a=[],i=1;i<37;i++)if(f(i))a.push(i);return a}
var FELDER={
  rot:ROT,schwarz:von(function(i){return ROT.indexOf(i)<0}),gerade:von(function(i){return i%2===0}),ungerade:von(function(i){return i%2}),
  klein:von(function(i){return i<19}),gross:von(function(i){return i>18}),
  d1:von(function(i){return i<13}),d2:von(function(i){return i>12&&i<25}),d3:von(function(i){return i>24}),
  k1:von(function(i){return i%3===1}),k2:von(function(i){return i%3===2}),k3:von(function(i){return i%3===0})
};
var RO={
  KESSEL:KESSEL,ROT:ROT,FELDER:FELDER,
  farbe:function(n){return n?ROT.indexOf(n)<0?'schwarz':'rot':'gruen'},
  zahlen:function(w){return FELDER[w]||w.split('-').map(Number)},
  quote:function(w){return 36/RO.zahlen(w).length-1},
  dreh:function(){return zufall(37)},
  /* wetten: {feld: einsatz}, gibt zurück, was ausgezahlt wird (mit Einsatz) */
  auszahlung:function(wetten,n){var s=0;for(var w in wetten)if(RO.zahlen(w).indexOf(n)>=0)s+=wetten[w]*(RO.quote(w)+1);return s}
};

/* ---------- Spielautomat ----------
   Drei gleiche Walzen mit je 20 Feldern, jedes Feld kommt gleich oft. Fünf Linien, der Einsatz verteilt sich auf alle fünf. */
var SY=['sieben','diamant','glocke','traube','zitrone','kirsche'];
var SL={
  SYMBOLE:SY,
  WALZE:[5,4,3,5,2,4,1,3,5,4,0,3,4,2,5,1,4,3,5,2],
  /* Reihen 0 oben, 1 Mitte, 2 unten */
  LINIEN:[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]],
  /* Gewinn als Vielfaches vom Einsatz pro Linie */
  DREI:[500,120,40,20,12,8],ZWEI:4,
  dreh:function(){return[0,1,2].map(function(){return zufall(SL.WALZE.length)})},
  bild:function(st){return st.map(function(s){return[0,1,2].map(function(r){return SL.WALZE[(s+r)%SL.WALZE.length]})})},
  linie:function(a,b,c){return a===b&&b===c?SL.DREI[a]:a===5&&b===5?SL.ZWEI:0},
  auswertung:function(st,einsatz){
    var b=SL.bild(st),t=[],s=0;
    SL.LINIEN.forEach(function(l,i){var x=b[0][l[0]],y=b[1][l[1]],z=b[2][l[2]],m=SL.linie(x,y,z);if(m){t.push({linie:i,n:x===z&&x===y?3:2,mal:m,geld:m*einsatz/5});s+=m*einsatz/5}});
    return{treffer:t,summe:s};
  }
};

/* ---------- Video-Poker ----------
   Jacks or Better mit der vollen Tabelle (9 für Full House, 6 für Flush). Gewinn als Vielfaches vom Einsatz, Einsatz inklusive. */
var VP={
  NAMEN:['Royal Flush','Straight Flush','Vierling','Full House','Flush','Straße','Drilling','Zwei Paare','Paar ab Bube'],
  MAL:[800,50,25,9,6,4,3,2,1],
  neu:function(e){var k=ziehe(stapel(1),10);return{e:e,k:k.slice(0,5),rest:k.slice(5),halt:[false,false,false,false,false],ende:false}},
  tausche:function(S){S.k=S.k.map(function(c,i){return S.halt[i]?c:S.rest[i]});S.ende=true},
  /* Index in NAMEN oder -1 */
  hand:function(k){
    var z={},r=k.map(rang).sort(function(a,b){return a-b}),fl=k.every(function(c){return farbe(c)===farbe(k[0])});
    r.forEach(function(x){z[x]=(z[x]||0)+1});var a=Object.keys(z).map(function(x){return z[x]}).sort(function(a,b){return b-a});
    var hoch=r.join()==='1,10,11,12,13',st=a.length===5&&(r[4]-r[0]===4||hoch);
    if(fl&&hoch)return 0;if(fl&&st)return 1;if(a[0]===4)return 2;if(a[0]===3&&a[1]===2)return 3;if(fl)return 4;if(st)return 5;if(a[0]===3)return 6;if(a[0]===2&&a[1]===2)return 7;
    if(a[0]===2)for(var x in z)if(z[x]===2&&(+x===1||+x>10))return 8;
    return-1;
  },
  /* welche Karten den Treffer bilden */
  teile:function(k){
    var h=VP.hand(k),z={};if(h<0)return[];k.forEach(function(c){z[rang(c)]=(z[rang(c)]||0)+1});
    return[0,1,2,3,4].filter(function(i){return h<2||h===3||h===4||h===5||z[rang(k[i])]>1});
  }
};

/* ---------- Baccarat ----------
   Punto Banco mit 8 Decks und den festen Ziehregeln. Spieler 1 zu 1, Bank 0,95 zu 1, Gleichstand 8 zu 1 (Spieler und Bank bekommen dann ihren Einsatz zurück). */
var BA={
  QUOTE:{spieler:1,gleich:8,bank:.95},
  punkte:function(k){return k.reduce(function(s,c){var r=rang(c);return s+(r>9?0:r)},0)%10},
  /* zieht die Bank? p3 = Punkte der dritten Spielerkarte oder null */
  bankZieht:function(b,p3){
    if(p3===null)return b<6;
    return b<3||(b===3&&p3!==8)||(b===4&&p3>1&&p3<8)||(b===5&&p3>3&&p3<8)||(b===6&&(p3===6||p3===7));
  },
  spiel:function(schuh){
    var s=schuh||ziehe(stapel(8),6),i=4,p=[s[0],s[2]],b=[s[1],s[3]],p3=null;
    if(BA.punkte(p)<8&&BA.punkte(b)<8){
      if(BA.punkte(p)<6){p.push(s[i]);p3=BA.punkte([s[i++]])}
      if(BA.bankZieht(BA.punkte(b),p3))b.push(s[i]);
    }
    var x=BA.punkte(p),y=BA.punkte(b);return{p:p,b:b,sieger:x>y?'spieler':y>x?'bank':'gleich'};
  },
  auszahlung:function(w,sieger){
    var s=0;if(w[sieger])s+=w[sieger]+Math.round(w[sieger]*BA.QUOTE[sieger]);
    if(sieger==='gleich')s+=(w.spieler||0)+(w.bank||0);return s;
  }
};

/* ---------- Höher oder tiefer ----------
   Das Ass ist die höchste Karte. Die nächste Karte ist eine der 51 anderen, gleicher Rang verliert.
   Quote = 97 % von 51/Treffer, auf zwei Stellen abgerundet. */
var HT={
  hoehe:function(c){var r=rang(c);return r===1?14:r},
  treffer:function(h,hoch){return 4*(hoch?14-h:h-2)},
  quote:function(h,hoch){var n=HT.treffer(h,hoch);return n?Math.floor(97*51/n)/100:0},
  neu:function(e){return{e:e,topf:e,k:[zufall(52)],ende:false}},
  tippe:function(S,hoch){
    var a=S.k[S.k.length-1],b=zufall(51);if(b>=a)b++;var q=HT.quote(HT.hoehe(a),hoch);if(!q||S.ende)return null;
    var ok=hoch?HT.hoehe(b)>HT.hoehe(a):HT.hoehe(b)<HT.hoehe(a);
    S.k.push(b);if(ok)S.topf=Math.round(S.topf*q);else{S.topf=0;S.ende=true}return ok;
  }
};
/* ---------- Craps ----------
   liegt: {feld: einsatz}. punkt: 0 vor dem ersten Wurf, sonst die Zahl, die vor der 7 kommen muss.
   pass = Werfer gewinnt, dont = Werfer verliert, feld = nur dieser Wurf, sieben = nur dieser Wurf,
   p4 bis p10 = Zahl kommt vor der 7, h4 h6 h8 h10 = als Pasch, bevor sie gemischt oder die 7 kommt. */
var CP={
  QUOTE:{pass:1,dont:1,feld:1,sieben:4,p4:9/5,p5:7/5,p6:7/6,p8:7/6,p9:7/5,p10:9/5,h4:7,h6:9,h8:9,h10:7},
  FELD:[2,3,4,9,10,11,12],
  wurf:function(){return[1+zufall(6),1+zufall(6)]},
  /* was passiert mit einem Feld: null bleibt liegen, 0 zurück, -1 verloren, sonst die Quote */
  ergebnis:function(w,punkt,a,b){
    var s=a+b,n=+w.slice(1);
    if(w==='pass'||w==='dont'){
      var g=punkt?(s===punkt?1:s===7?-1:null):(s===7||s===11?1:s===2||s===3||s===12?-1:null);
      if(g===null||w==='pass')return g;return!punkt&&s===12?0:-g;
    }
    if(w==='feld')return CP.FELD.indexOf(s)<0?-1:s===2?2:s===12?3:1;
    if(w==='sieben')return s===7?4:-1;
    if(w[0]==='p')return s===n?CP.QUOTE[w]:s===7?-1:null;
    return s===n&&a===b?CP.QUOTE[w]:s===n||s===7?-1:null;
  },
  /* rechnet einen Wurf ab. Der Einsatz bleibt bei Gewinn liegen, ausgezahlt wird nur der Gewinn */
  werte:function(liegt,punkt,a,b){
    var s=a+b,r={summe:s,gewinn:0,sieger:{},weg:[],einsatz:0,verloren:0,punkt:punkt?(s===punkt||s===7?0:punkt):[4,5,6,8,9,10].indexOf(s)<0?0:s};
    for(var w in liegt){var q=CP.ergebnis(w,punkt,a,b);if(q===-1){r.weg.push(w);r.verloren+=liegt[w]}else if(q>0){r.sieger[w]=Math.floor(liegt[w]*q+1e-9);r.gewinn+=r.sieger[w];r.einsatz+=liegt[w]}}
    return r;
  }
};
return{CP:CP,zufall:zufall,ziehe:ziehe,stapel:stapel,rang:rang,farbe:farbe,BJ:BJ,RO:RO,SL:SL,VP:VP,BA:BA,HT:HT};
})();
if(typeof module!=='undefined')module.exports=CR;
