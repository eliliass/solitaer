/* Poker (Texas Hold'em) als Turnier: Regeln ohne Oberfläche.
   Karten sind Zahlen 0..51: Farbe = c/13 abgerundet (0 Pik, 1 Herz, 2 Karo, 3 Kreuz), Rang = c%13+1 (1 = Ass).
   Eine Hand läuft über die Züge; ist sie vorbei, wird sofort neu gegeben und S.erg hält fest, wie sie ausging. */
var REGELN=(function(){
/* [kleiner, großer Pflichteinsatz] je Stufe */
var BLINDS=[[10,20],[15,30],[25,50],[40,80],[60,120],[100,200],[150,300],[250,500],[400,800],[600,1200],[1000,2000],[1500,3000],[2500,5000]];
/* jede: nach so vielen Händen steigen die Einsätze, max: spätestens dann endet das Turnier */
var TEMPO={normal:{jede:8,max:60},schnell:{jede:5,max:40},blitz:{jede:3,max:25}};
var W=['','','Zwei','Drei','Vier','Fünf','Sechs','Sieben','Acht','Neun','Zehn','Bube','Dame','König','Ass'];
var WM=['','','Zweien','Dreien','Vieren','Fünfen','Sechsen','Siebenen','Achten','Neunen','Zehnen','Buben','Damen','Könige','Asse'];

var K=typeof crypto!=='undefined'&&crypto.getRandomValues?crypto:null,puf=K?new Uint32Array(1):null;
function zufall(n){
  if(!K)return Math.floor(Math.random()*n);
  var g=Math.floor(4294967296/n)*n;do K.getRandomValues(puf);while(puf[0]>=g);return puf[0]%n;
}
function hoehe(c){var r=c%13;return r?r+1:14}

/* ---------- Handwertung ----------
   Beste fünf aus zwei bis sieben Karten. w ist eine Zahl: größer schlägt kleiner, gleich heißt geteilt.
   art: 0 höchste Karte, 1 Paar, 2 zwei Paare, 3 Drilling, 4 Straße, 5 Farbe, 6 volles Haus, 7 Vierling, 8 Straße in Farbe */
function strasse(maske){
  if(maske&(1<<14))maske|=2;
  for(var t=14;t>=5;t--){var m=31<<(t-4);if((maske&m)===m)return t}
  return 0;
}
var zr=new Array(15),zf=[0,0,0,0],mf=[0,0,0,0];
function wert(k){
  var i,r,f,maske=0,farbe=-1,st;
  for(i=0;i<15;i++)zr[i]=0;zf[0]=zf[1]=zf[2]=zf[3]=0;mf[0]=mf[1]=mf[2]=mf[3]=0;
  for(i=0;i<k.length;i++){r=hoehe(k[i]);f=(k[i]/13)|0;zr[r]++;zf[f]++;mf[f]|=1<<r;maske|=1<<r;if(zf[f]>=5)farbe=f}
  if(farbe>=0){st=strasse(mf[farbe]);if(st)return pack(8,st)}
  var vier=0,d=[],p=[],e=[];
  for(r=14;r>=2;r--){if(zr[r]===4)vier=r;else if(zr[r]===3)d.push(r);else if(zr[r]===2)p.push(r);else if(zr[r]===1)e.push(r)}
  if(vier){var rest=0;for(r=14;r>=2;r--)if(r!==vier&&zr[r]){rest=r;break}return pack(7,vier,rest)}
  if(d.length&&(d.length>1||p.length))return pack(6,d[0],Math.max(d[1]||0,p[0]||0));
  if(farbe>=0){var l=[];for(r=14;r>=2&&l.length<5;r--)if(mf[farbe]&(1<<r))l.push(r);return pack(5,l[0],l[1],l[2],l[3],l[4])}
  st=strasse(maske);if(st)return pack(4,st);
  if(d.length)return pack(3,d[0],e[0],e[1]);
  if(p.length>1){var x=Math.max(p[2]||0,e[0]||0);return pack(2,p[0],p[1],x)}
  if(p.length)return pack(1,p[0],e[0],e[1],e[2]);
  return pack(0,e[0],e[1],e[2],e[3],e[4]);
}
function pack(a,b,c,d,e,f){return a*759375+(b||0)*50625+(c||0)*3375+(d||0)*225+(e||0)*15+(f||0)}
function art(w){return Math.floor(w/759375)}
function teil(w,i){return Math.floor(w/Math.pow(15,4-i))%15}
function handName(w){
  var a=art(w),b=teil(w,0),c=teil(w,1);
  if(a===8)return b===14?'Königsstraße in Farbe':'Straße in Farbe bis '+W[b];
  if(a===7)return'Vierling '+WM[b];
  if(a===6)return'Volles Haus, '+WM[b]+' und '+WM[c];
  if(a===5)return'Farbe, '+W[b]+' hoch';
  if(a===4)return'Straße bis '+W[b];
  if(a===3)return'Drilling '+WM[b];
  if(a===2)return'Zwei Paare, '+WM[b]+' und '+WM[c];
  if(a===1)return'Paar '+WM[b];
  return'Höchste Karte '+W[b];
}
/* die fünf Karten, die die Hand bilden (zum Hervorheben) */
function besteFuenf(k){
  if(k.length<=5)return k.slice();
  var ziel=wert(k),n=k.length,i,j;
  for(i=0;i<n;i++)for(j=i+1;j<n;j++){var l=k.filter(function(c,x){return x!==i&&(n<7||x!==j)});if(wert(l)===ziel)return l;if(n<7)break}
  return k.slice(0,5);
}
/* nur die Karten, die wirklich zählen: bei einem Paar die zwei, bei Straße alle fünf */
function kern(k){
  var f=besteFuenf(k),w=wert(k),a=art(w);
  if(a===1||a===3||a===7)return f.filter(function(c){return hoehe(c)===teil(w,0)});
  if(a===2)return f.filter(function(c){var h=hoehe(c);return h===teil(w,0)||h===teil(w,1)});
  if(a===0)return f.filter(function(c){return hoehe(c)===teil(w,0)});
  return f;
}

/* ---------- Plätze ---------- */
function nach(S,s,passt){for(var i=1;i<=S.n;i++){var x=(s+i)%S.n;if(passt(x))return x}return -1}
function vor(S,s,passt){for(var i=1;i<=S.n;i++){var x=(s-i+S.n*2)%S.n;if(passt(x))return x}return -1}
function drin(S,s){return !S.raus[s]}
function handeln(S,s){return !S.raus[s]&&!S.all[s]}
function zaehle(S,f){var n=0;for(var i=0;i<S.n;i++)if(f(S,i))n++;return n}

/* wie viel bis zum Mitgehen fehlt. Kann sonst niemand mehr handeln, zählt nur der höchste fremde Einsatz */
function noetig(S,s){
  var ziel=S.hoch,i,andere=false,max=0;
  for(i=0;i<S.n;i++)if(i!==s&&!S.raus[i]){if(!S.all[i])andere=true;max=Math.max(max,S.bet[i])}
  if(!andere)ziel=Math.min(ziel,max);
  return Math.max(0,ziel-S.bet[s]);
}
/* {min, max} als Gesamteinsatz dieser Runde, oder null, wenn nicht erhöht werden darf */
function spanne(S,s){
  var max=S.bet[s]+S.chips[s],i,andere=false;
  if(S.ende||!handeln(S,s)||max<=S.hoch)return null;
  for(i=0;i<S.n;i++)if(i!==s&&handeln(S,i))andere=true;
  if(!andere)return null;
  if(S.sah[s]!==null&&S.hoch-S.sah[s]<S.mindest)return null;
  var min=S.hoch?S.hoch+S.mindest:S.bb;
  return{min:Math.min(min,max),max:max};
}
function zahle(S,s,n){n=Math.min(n,S.chips[s]);S.chips[s]-=n;S.bet[s]+=n;S.tot[s]+=n;if(!S.chips[s])S.all[s]=true;return n}

/* ---------- eine Hand ---------- */
function gib(S){
  var lebt=function(s){return S.chips[s]>0},anz=0,s,i;for(s=0;s<S.n;s++)if(lebt(s))anz++;
  S.nr++;
  var st=Math.min(BLINDS.length-1,Math.floor((S.nr-1)/S.jede));S.level=st;S.sb=BLINDS[st][0];S.bb=BLINDS[st][1];
  /* der große Pflichteinsatz wandert immer einen weiter, so zahlt ihn niemand zweimal hintereinander */
  if(S.nr===1){var d0=zufall(S.n);S.BB=anz===2?nach(S,d0,lebt):nach(S,nach(S,d0,lebt),lebt)}else S.BB=nach(S,S.BB,lebt);
  if(anz===2){S.SB=S.D=nach(S,S.BB,lebt)}else{S.SB=vor(S,S.BB,lebt);S.D=vor(S,S.SB,lebt)}
  var deck=[];for(i=0;i<52;i++)deck.push(i);for(i=51;i>0;i--){var j=zufall(i+1),t=deck[i];deck[i]=deck[j];deck[j]=t}
  S.brett=[];S.str=0;
  for(s=0;s<S.n;s++){S.bet[s]=0;S.tot[s]=0;S.raus[s]=!lebt(s);S.all[s]=false;S.sah[s]=null;S.akt[s]=null;S.hand[s]=[]}
  for(i=0;i<2;i++){s=S.D;for(var x=0;x<anz;x++){s=nach(S,s,lebt);S.hand[s].push(deck.pop())}}
  S.deck=deck;
  zahle(S,S.SB,S.sb);zahle(S,S.BB,S.bb);S.akt[S.SB]={a:'klein'};S.akt[S.BB]={a:'gross'};
  S.hoch=S.bb;S.mindest=S.bb;S.frei=S.BB;S.dran=S.BB;S.frisch=true;
  weiter(S,S.BB);
}
function karte(S){S.brett.push(S.deck.pop())}
/* nach einem Zug: wer ist dran, oder nächste Straße, oder Schluss */
function weiter(S,von){
  if(zaehle(S,drin)===1)return schluss(S,false);
  var i,kann=zaehle(S,handeln),offen=-1;
  for(i=1;i<=S.n;i++){var x=(von+i)%S.n;if(handeln(S,x)&&(noetig(S,x)>0||(S.sah[x]===null&&kann>1))){offen=x;break}}
  if(offen>=0){S.dran=offen;return}
  if(S.str===3)return schluss(S,true);
  if(zaehle(S,handeln)<=1)return schluss(S,true);
  S.str++;if(S.str===1){karte(S);karte(S);karte(S)}else karte(S);
  for(i=0;i<S.n;i++){S.bet[i]=0;S.sah[i]=null;if(handeln(S,i))S.akt[i]=null}
  S.hoch=0;S.mindest=S.bb;
  S.dran=nach(S,S.D,function(s){return handeln(S,s)});
}
/* Töpfe aus den Beiträgen: je Höhe einer, wer gepasst hat zahlt mit, gewinnt aber nicht */
function toepfe(tot,raus){
  var hoehen=[],i;for(i=0;i<tot.length;i++)if(!raus[i]&&tot[i]>0&&hoehen.indexOf(tot[i])<0)hoehen.push(tot[i]);
  hoehen.sort(function(a,b){return a-b});
  var l=[],unten=0,gesamt=0;for(i=0;i<tot.length;i++)gesamt+=tot[i];
  hoehen.forEach(function(h){
    var summe=0,wer=[];
    for(var s=0;s<tot.length;s++){summe+=Math.max(0,Math.min(tot[s],h)-unten);if(!raus[s]&&tot[s]>=h)wer.push(s)}
    if(summe){l.push({summe:summe,wer:wer});gesamt-=summe}unten=h;
  });
  if(gesamt&&l.length)l[l.length-1].summe+=gesamt;
  return l;
}
function schluss(S,zeigen){
  var i,s,vorher=S.brett.length;
  /* was niemand mitgegangen ist, geht zurück */
  var a=-1,b=0;for(i=0;i<S.n;i++){if(a<0||S.tot[i]>S.tot[a]){if(a>=0)b=Math.max(b,S.tot[a]);a=i}else b=Math.max(b,S.tot[i])}
  var zurueck=Math.max(0,S.tot[a]-b);if(zurueck){S.tot[a]-=zurueck;S.chips[a]+=zurueck;S.bet[a]=Math.max(0,S.bet[a]-zurueck)}
  if(zeigen)while(S.brett.length<5)karte(S);
  var erg={nr:S.nr,ab:vorher,brett:S.brett.slice(),zeigt:zeigen,hand:{},name:{},toepfe:[],gewinn:[],tot:S.tot.slice(),D:S.D,raus:S.raus.slice()},werte=[];
  for(s=0;s<S.n;s++){erg.gewinn[s]=0;if(zeigen&&!S.raus[s]){werte[s]=wert(S.hand[s].concat(S.brett));erg.hand[s]=S.hand[s].slice();erg.name[s]=handName(werte[s])}}
  toepfe(S.tot,S.raus).forEach(function(t){
    var sieger=t.wer,best=-1;
    if(zeigen&&t.wer.length>1){t.wer.forEach(function(x){best=Math.max(best,werte[x])});sieger=t.wer.filter(function(x){return werte[x]===best})}
    /* ungerade Chips gehen der Reihe nach ab dem Platz hinter dem Geber */
    var teilm=Math.floor(t.summe/sieger.length),rest=t.summe-teilm*sieger.length,k=S.D;
    for(var n=0;n<S.n;n++){k=(k+1)%S.n;if(sieger.indexOf(k)<0)continue;var g=teilm+(rest>0?1:0);if(rest>0)rest--;erg.gewinn[k]+=g;S.chips[k]+=g}
    var beste=[];
    if(zeigen&&t.wer.length>1)sieger.forEach(function(x){kern(S.hand[x].concat(S.brett)).forEach(function(c){if(beste.indexOf(c)<0)beste.push(c)})});
    erg.toepfe.push({summe:t.summe,wer:t.wer.slice(),sieger:sieger.slice(),beste:beste,name:zeigen&&t.wer.length>1?handName(best):''});
  });
  erg.chips=S.chips.slice();S.erg=erg;
  for(i=0;i<S.n;i++){S.bet[i]=0;S.tot[i]=0}
  var lebt=0;for(i=0;i<S.n;i++)if(S.chips[i]>0)lebt++;
  if(lebt<2||S.nr>=S.max){S.ende=true;S.frisch=true;for(i=0;i<S.n;i++)S.akt[i]=null;return}
  gib(S);
}

return{
  min:2,max:6,standard:4,
  BLINDS:BLINDS,TEMPO:TEMPO,wert:wert,art:art,handName:handName,kern:kern,besteFuenf:besteFuenf,noetig:noetig,spanne:spanne,toepfe:toepfe,hoehe:hoehe,
  start:function(n,cfg){
    cfg=cfg||{};
    var t=TEMPO[cfg.tempo]?cfg.tempo:'normal',st=[1000,2000,5000].indexOf(+cfg.stapel)>=0?+cfg.stapel:2000,i;
    var S={n:n,tempo:t,stapel:st,jede:TEMPO[t].jede,max:TEMPO[t].max,nr:0,level:0,sb:0,bb:0,chips:[],hand:[],bet:[],tot:[],raus:[],all:[],sah:[],akt:[],
      D:0,SB:0,BB:0,deck:[],brett:[],str:0,hoch:0,mindest:0,frei:0,dran:0,frisch:true,ende:false,erg:null};
    for(i=0;i<n;i++){S.chips.push(st);S.hand.push([]);S.bet.push(0);S.tot.push(0);S.raus.push(false);S.all.push(false);S.sah.push(null);S.akt.push(null)}
    gib(S);return S;
  },
  dran:function(S){return S.dran},
  zuege:function(S){
    if(S.ende)return[];
    var s=S.dran,n=noetig(S,s),l=n>0?[{t:'passe'},{t:'mit'}]:[{t:'schieb'}],sp=spanne(S,s);
    if(sp){
      var topf=n,i;for(i=0;i<S.n;i++)topf+=S.tot[i];
      var basis=S.bet[s]+n,l2=[sp.min,sp.max];
      [.33,.5,.66,.75,1,1.5].forEach(function(q){l2.push(Math.round(basis+topf*q))});
      [2.5,3,4].forEach(function(q){l2.push(Math.round(S.bb*q))});
      l2.sort(function(a,b){return a-b}).forEach(function(x,j){x=Math.max(sp.min,Math.min(sp.max,x));var z=l[l.length-1];if(!z||z.t!=='setz'||z.auf!==x)l.push({t:'setz',auf:x})});
    }
    return l;
  },
  tue:function(S,zug){
    if(!zug||typeof zug!=='object'||S.ende)return false;
    var s=S.dran,n=noetig(S,s),t=zug.t;
    if(!handeln(S,s))return false;
    if(t==='passe'){if(n<=0)return false;S.frisch=false;S.raus[s]=true;S.akt[s]={a:'passe'};S.sah[s]=S.hoch}
    else if(t==='schieb'){if(n>0)return false;S.frisch=false;S.sah[s]=S.hoch;S.akt[s]={a:'schieb'}}
    else if(t==='mit'){if(n<=0)return false;S.frisch=false;var g=zahle(S,s,n);S.sah[s]=S.hoch;S.akt[s]={a:S.all[s]?'alles':'mit',b:g}}
    else if(t==='setz'){
      var sp=spanne(S,s),x=zug.auf;
      if(!sp||typeof x!=='number'||x!==Math.floor(x)||x<sp.min||x>sp.max)return false;
      S.frisch=false;var erst=!S.hoch,plus=x-S.hoch;if(plus>=S.mindest)S.mindest=plus;
      zahle(S,s,x-S.bet[s]);S.hoch=x;S.sah[s]=x;S.akt[s]={a:S.all[s]?'alles':erst?'setz':'hoeher',b:x};
      for(var i=0;i<S.n;i++)if(i!==s&&handeln(S,i))S.akt[i]=null;
    }
    else return false;
    S.letzter=s;weiter(S,s);return true;
  },
  ende:function(S){
    if(!S.ende)return null;
    var best=-1,wer=[],i;for(i=0;i<S.n;i++){if(S.chips[i]>best){best=S.chips[i];wer=[i]}else if(S.chips[i]===best)wer.push(i)}
    var allein=S.chips.filter(function(c){return c>0}).length===1;
    return{sieger:wer.length===1?wer[0]:-1,punkte:S.chips.slice(),text:allein?'Alle Chips nach '+S.nr+' Händen.':'Nach '+S.max+' Händen zählt, wer die meisten Chips hat.'};
  },
  bot:function(S,stufe,ms){return bot(S,stufe||2,ms||90)}
};

/* ---------- Computer ----------
   Er sieht nur seine zwei Karten und die Karten auf dem Tisch; alles andere würfelt er sich selbst aus. */
/* Charakter je Platz: wie vorsichtig, wie angriffslustig, wie oft geblufft */
function charakter(s){return[{eng:.02,druck:1,bluff:.10},{eng:-.04,druck:1.25,bluff:.16},{eng:.05,druck:.85,bluff:.06},{eng:-.01,druck:1.1,bluff:.12},{eng:.03,druck:1,bluff:.08},{eng:-.03,druck:.95,bluff:.13}][s%6]}
/* Startblatt-Stärke 0..1, grob nach Höhe, Paar, gleicher Farbe und Abstand */
function start2(h){
  var a=hoehe(h[0]),b=hoehe(h[1]),x=Math.max(a,b),y=Math.min(a,b),gl=((h[0]/13)|0)===((h[1]/13)|0),v;
  if(a===b)v=.48+(x-2)/12*.5;
  else{v=(x-2)/12*.38+(y-2)/12*.24+(gl?.07:0);var l=x-y;v+=l===1?.06:l===2?.035:l===3?.015:0;if(x===14)v+=.06}
  return Math.max(0,Math.min(1,v));
}
/* Gewinnchance gegen `gegner` unbekannte Blätter, gemessen durch Ausspielen. eng: schwache Gegnerblätter meist verwerfen */
function chance(meine,brett,gegner,eng,ms,maxN){
  var rest=[],i,c,t0=Date.now(),siege=0,n=0;
  for(c=0;c<52;c++)if(meine.indexOf(c)<0&&brett.indexOf(c)<0)rest.push(c);
  var m=meine.concat(brett),g=brett.slice(),x=[0,0].concat(brett);
  while(n<maxN){
    var k=0,zieh=function(){var j=k+Math.floor(Math.random()*(rest.length-k)),t=rest[k];rest[k]=rest[j];rest[j]=t;return rest[k++]};
    var blaetter=[];
    for(i=0;i<gegner;i++){
      var h=[zieh(),zieh()],v=0;
      while(eng>0&&v++<3&&start2(h)<eng&&Math.random()<.8&&k<rest.length-12){h=[zieh(),zieh()]}
      blaetter.push(h);
    }
    var b=brett.slice();while(b.length<5)b.push(zieh());
    var w=wert(meine.concat(b)),gleich=1,verl=false;
    for(i=0;i<gegner;i++){var u=wert(blaetter[i].concat(b));if(u>w){verl=true;break}if(u===w)gleich++}
    if(!verl)siege+=1/gleich;
    n++;if(!(n&31)&&Date.now()-t0>=ms)break;
  }
  return siege/n;
}
/* der erlaubte Erhöhungsbetrag, der dem Wunsch am nächsten liegt */
function setze(l,wunsch){
  var best=null,d=Infinity;l.forEach(function(z){if(z.t==='setz'&&Math.abs(z.auf-wunsch)<d){d=Math.abs(z.auf-wunsch);best=z}});return best;
}
function bot(S,stufe,ms){
  var l=REGELN.zuege(S);if(!l.length)return null;
  var s=S.dran,n=noetig(S,s),pruef=l.filter(function(z){return z.t==='schieb'})[0],mit=l.filter(function(z){return z.t==='mit'})[0],passe=l.filter(function(z){return z.t==='passe'})[0];
  var ruhig=pruef||passe,w=Math.random(),hohe=l.filter(function(z){return z.t==='setz'}),i;
  if(stufe<=1){
    /* wie ein Kind: geht fast überall mit, erhöht aus Laune, passt selten sinnvoll */
    if(hohe.length&&w<.09)return hohe[Math.floor(Math.random()*Math.min(3,hohe.length))];
    if(pruef)return pruef;
    return w<.09+(n>S.chips[s]*.3?.35:.14)?passe:mit;
  }
  var gegner=0;for(i=0;i<S.n;i++)if(i!==s&&!S.raus[i])gegner++;
  var topf=0;for(i=0;i<S.n;i++)topf+=S.tot[i];
  var meine=S.hand[s],ch=charakter(s),odds=n?Math.min(n,S.chips[s])/(topf+Math.min(n,S.chips[s])):0;
  var druck=n/Math.max(1,topf-n),eng=stufe>=3&&n>0?(S.str?Math.min(.55,.22+druck*.3):Math.min(.6,(n/S.bb)*.07)):0;
  var eq=chance(meine,S.brett,Math.max(1,gegner),eng,Math.max(10,ms*.7),stufe>=3?1500:150);
  var basis=S.bet[s]+n;
  if(stufe===2){
    var fair=eq*(gegner+1);
    if(hohe.length&&fair>1.55&&w<.6)return setze(l,basis+topf*.6);
    if(pruef)return hohe.length&&w<.05?setze(l,basis+topf*.5):pruef;
    return eq+(Math.random()-.5)*.14>=odds*1.05?mit:passe;
  }
  /* Stufe 3 */
  var lebende=S.n,dist=0,k=s;for(i=0;i<S.n;i++){if(k===S.D)break;if(!S.raus[k])dist++;k=(k+1)%S.n}
  /* spät = nach mir kommen wenige */
  var spaet=gegner?1-Math.min(1,(S.n-((s-S.D+S.n)%S.n||S.n))/S.n):1;
  var fair3=eq*(gegner+1),bbs=(S.chips[s]+S.bet[s])/S.bb,allin=hohe.length?hohe[hohe.length-1]:null;
  if(S.str===0){
    var st=start2(meine)+spaet*.07-ch.eng+(gegner===1?.08:0);
    if(bbs<=12){
      /* kurzer Stapel: alles oder nichts */
      var grenze=.56-spaet*.12-(12-bbs)*.012+(n>S.bb?.08:0)+ch.eng;
      if(st>grenze)return allin||mit||pruef;
      return pruef||passe;
    }
    var einsatz=S.hoch/S.bb;
    if(einsatz<=1){
      if(hohe.length&&(st>.6-.1*spaet||(spaet>.7&&w<ch.bluff)))return setze(l,S.bb*3);
      if(pruef)return pruef;
      return st>.4-spaet*.07?mit:passe;
    }
    if(hohe.length&&(st>.8||(st>.72&&einsatz<5&&w<.5*ch.druck)))return setze(l,st>.9&&einsatz>6?S.chips[s]+S.bet[s]:S.hoch*3);
    if(pruef)return pruef;
    var brauch=.43+Math.min(.38,(einsatz-2)*.035)+(n>S.chips[s]*.35?.12:0);
    return st>brauch||(st>.45&&n<=S.bb*2)?mit:passe;
  }
  var anteil=S.chips[s]?n/S.chips[s]:1;
  if(pruef){
    if(hohe.length){
      if(fair3>1.45&&eq>.5&&w<.8*ch.druck)return setze(l,basis+topf*(eq>.8?.75:.55));
      if(eq>.85)return setze(l,basis+topf*.75);
      /* Bluff: wenige Gegner, niemand zeigt Interesse */
      if(gegner<=2&&w<ch.bluff*(.6+spaet))return setze(l,basis+topf*.6);
      if(S.str<3&&eq>.34&&gegner<=2&&w<.3*ch.druck)return setze(l,basis+topf*.5);
    }
    return pruef;
  }
  if(hohe.length&&eq>.82-(gegner===1?.02:0)&&w<.75*ch.druck)return anteil>.4||eq>.93?allin:setze(l,basis+topf*.75);
  var brauchen=odds+.04+ch.eng+(anteil>.5?.13:anteil>.25?.07:0)-(S.str<3?.03:0);
  if(eq>=brauchen)return mit;
  if(hohe.length&&gegner===1&&S.str<3&&anteil<.15&&w<ch.bluff*.35)return setze(l,S.hoch*3);
  return passe;
}
})();
if(typeof module!=='undefined')module.exports=REGELN;
