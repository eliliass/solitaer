/* Monopoly mit Magdeburger Straßen: nur die Regeln. Aufbau siehe BRETT.md.
   Ablauf: ph 'wurf' | 'kauf' | 'fertig'. Offene Zahlungen stehen in q (dann ist der Schuldner dran),
   ein Handelsangebot in angebot (dann ist der Gefragte dran). */
var REGELN=(function(){
  var MAXRUNDE=150,KURZRUNDE=25,KURZZEIT=20*60*1000,MAXZ=6000,HAUSGELD=[50,50,100,100,150,150,200,200];
  var GRUPPEN=['#8a5a3b','#8fd3f4','#d9559b','#f0922b','#d7363f','#f2d63b','#2f9e5b','#3457c9'];
  var FELDER=[],g;
  function ecke(n,k){FELDER.push({a:'ecke',n:n,k:k})}
  function str(g,n,k,p){var m=[0,.5,1.5,3.5,4.2,5].map(function(f){return Math.round(p*f/10)*10});m[0]=Math.round(p/10)-4;FELDER.push({a:'str',g:g,n:n,k:k,p:p,m:m,h:HAUSGELD[g]})}
  function halt(n,k){FELDER.push({a:'halt',n:n,k:k,p:200})}
  function werk(n,k){FELDER.push({a:'werk',n:n,k:k,p:150})}
  function karte(d){FELDER.push({a:'karte',d:d,n:d?'Stadtkasse':'Elbpost',k:d?'Kasse':'Post'})}
  function steuer(n,k,p){FELDER.push({a:'steuer',n:n,k:k,p:p})}
  ecke('Start','Start');
  str(0,'Brenneckestraße','Bren',60);karte(1);str(0,'Wiener Straße','Wien',70);steuer('Steuerbescheid','Steuer',200);
  halt('Haltestelle Damaschkeplatz','Dama');
  str(1,'Albert-Vater-Straße','Vater',100);karte(0);str(1,'Halberstädter Straße','Halb',110);str(1,'Schönebecker Straße','Schö',130);
  ecke('Knast, nur zu Besuch','Knast');
  str(2,'Leipziger Straße','Leipz',140);werk('Stromwerk','Strom');str(2,'Lübecker Straße','Lüb',150);str(2,'Olvenstedter Straße','Olven',170);
  halt('Haltestelle Hasselbachplatz','Hassel');
  str(3,'Große Diesdorfer Straße','Diesd',180);karte(1);str(3,'Sternstraße','Stern',190);str(3,'Goethestraße','Goethe',210);
  ecke('Elbpause','Pause');
  str(4,'Einsteinstraße','Einst',220);karte(0);str(4,'Walther-Rathenau-Straße','Rathe',230);str(4,'Jakobstraße','Jakob',250);
  halt('Haltestelle Alter Markt','Markt');
  str(5,'Julius-Bremer-Straße','Brem',260);str(5,'Otto-von-Guericke-Straße','OvG',270);werk('Wasserwerk','Wasser');str(5,'Leiterstraße','Leiter',290);
  ecke('Erwischt: ab in den Knast','Ab!');
  str(6,'Ernst-Reuter-Allee','Reuter',310);str(6,'Schleinufer','Ufer',320);karte(1);str(6,'Hegelstraße','Hegel',340);
  halt('Haltestelle Hauptbahnhof','Hbf');
  karte(0);str(7,'Domplatz','Dom',370);steuer('Zweitwohnungssteuer','Steuer',100);str(7,'Breiter Weg','Breit',420);

  var KAUFBAR=[],GFELD=[[],[],[],[],[],[],[],[]],HALT=[],WERK=[];
  FELDER.forEach(function(f,i){if(f.p&&f.a!=='steuer')KAUFBAR.push(i);if(f.a==='str')GFELD[f.g].push(i);if(f.a==='halt')HALT.push(i);if(f.a==='werk')WERK.push(i)});

  /* Kartenwirkungen: g Geld, zu Feld, halt nächste Haltestelle, zurueck Felder, knast, frei, jeder (>0 jeder zahlt dir), bau [je Haus, je Hotel] */
  var KARTEN=[[
    {t:'Dein Drachenboot gewinnt auf der Elbe. Du bekommst 100 €.',g:100},
    {t:'Falsch geparkt am Alten Markt. Zahle 30 €.',g:-30},
    {t:'Spaziergang zum Domplatz. Rücke dorthin vor.',zu:37},
    {t:'Die Straßenbahn kommt sofort. Fahre zur nächsten Haltestelle, dort kostet die Miete doppelt.',halt:1},
    {t:'Schienenersatzverkehr. Gehe 3 Felder zurück.',zurueck:3},
    {t:'Zurück auf Anfang. Rücke auf Start vor.',zu:0},
    {t:'Beim Klettern auf den Jahrtausendturm erwischt. Ab in den Knast.',knast:1},
    {t:'Der Wärter ist dein Nachbar. Du kommst einmal frei aus dem Knast.',frei:1},
    {t:'Die Brücke ist gesperrt, dein Umweg kostet Sprit. Zahle 40 €.',g:-40},
    {t:'Flohmarkt an der Elbe: Du verkaufst alles. Du bekommst 60 €.',g:60},
    {t:'Du lädst alle zum Eis am Hasselbachplatz ein. Zahle jedem 20 €.',jeder:-20},
    {t:'Bummel durch die Leiterstraße. Rücke dorthin vor.',zu:29},
    {t:'Sturm über Magdeburg. Zahle 30 € je Haus und 100 € je Hotel.',bau:[30,100]},
    {t:'Besuch in Salbke. Rücke nach Wiener Straße vor.',zu:3}
  ],[
    {t:'Die Stadt zahlt zu viel Grundsteuer zurück. Du bekommst 80 €.',g:80},
    {t:'Du hast Geburtstag. Jeder schenkt dir 20 €.',jeder:20},
    {t:'Fahrrad neu bereift. Zahle 50 €.',g:-50},
    {t:'Gefunden: ein Geldschein im Stadtpark. Du bekommst 20 €.',g:20},
    {t:'Aushilfe auf dem Weihnachtsmarkt. Du bekommst 100 €.',g:100},
    {t:'Zahnarzt in Sudenburg. Zahle 60 €.',g:-60},
    {t:'Erster Preis beim Stadtlauf. Du bekommst 150 €.',g:150},
    {t:'Ohne Fahrschein erwischt, und das zum dritten Mal. Ab in den Knast.',knast:1},
    {t:'Gutschein vom Anwalt. Du kommst einmal frei aus dem Knast.',frei:1},
    {t:'Ausflug zum Start. Rücke dorthin vor.',zu:0},
    {t:'Stromnachzahlung. Zahle 70 €.',g:-70},
    {t:'Die Straßenausbaubeiträge sind fällig. Zahle 40 € je Haus und 110 € je Hotel.',bau:[40,110]},
    {t:'Oma schickt Taschengeld. Du bekommst 50 €.',g:50},
    {t:'Dein Schrebergarten gewinnt einen Preis. Du bekommst 40 €.',g:40}
  ]];

  function misch(n){var l=[],i,j,x;for(i=0;i<n;i++)l.push(i);for(i=n-1;i>0;i--){j=Math.floor(Math.random()*(i+1));x=l[i];l[i]=l[j];l[j]=x}return l}
  function viele(n,v){var l=[],i;for(i=0;i<n;i++)l.push(v);return l}
  function start(n,cfg){
    n=Math.min(4,Math.max(2,n|0||3));
    return{n:n,kurz:!!(cfg&&cfg.kurz),geld:viele(n,1500),pos:viele(n,0),knast:viele(n,0),raus:viele(n,0),
      bes:viele(40,-1),h:viele(40,0),hyp:viele(40,0),haus:32,hotel:12,am:0,ph:'wurf',pasch:0,w:null,q:[],angebot:null,
      ang:0,akt:0,sperre:{},deck:[misch(KARTEN[0].length),misch(KARTEN[1].length)],di:[0,0],fk:[-1,-1],
      runde:1,z:0,zeit:0,t:0,aus:0,ev:[],karte:null};
  }
  function dran(S){return S.angebot?S.angebot.zu:S.q.length?S.q[0].wer:S.am}
  function leben(S){var l=[],i;for(i=0;i<S.n;i++)if(!S.raus[i])l.push(i);return l}
  function komplett(S,gr,p){return GFELD[gr].every(function(i){return S.bes[i]===p})}
  function gruppeBebaut(S,i){var f=FELDER[i];return f.a==='str'&&GFELD[f.g].some(function(j){return S.h[j]>0})}
  function anzahl(S,liste,p){var n=0;liste.forEach(function(i){if(S.bes[i]===p)n++});return n}
  function miete(S,i,wurf){
    var f=FELDER[i],p=S.bes[i];if(p<0||S.hyp[i])return 0;
    if(f.a==='halt')return 25<<(anzahl(S,HALT,p)-1);
    if(f.a==='werk')return wurf*(anzahl(S,WERK,p)===2?10:4);
    if(S.h[i])return f.m[S.h[i]];
    return komplett(S,f.g,p)?f.m[0]*2:f.m[0];
  }
  function loesen(i){return Math.ceil(FELDER[i].p*11/20)}
  function vermoegen(S,p){
    var v=S.geld[p],i,j;
    for(j=0;j<KAUFBAR.length;j++){i=KAUFBAR[j];if(S.bes[i]===p)v+=(S.hyp[i]?FELDER[i].p/2:FELDER[i].p)+(S.h[i]?S.h[i]*FELDER[i].h:0)}
    return Math.round(v);
  }
  /* so viel kann man höchstens flüssig machen */
  function fluessig(S,p){
    var v=S.geld[p];
    KAUFBAR.forEach(function(i){if(S.bes[i]!==p)return;if(!S.hyp[i])v+=FELDER[i].p/2;if(S.h[i])v+=S.h[i]*FELDER[i].h/2});
    return v;
  }
  /* ---------- Bauen, Verkaufen, Hypothek ---------- */
  function darfBauen(S,i,p){
    var f=FELDER[i];if(!f||f.a!=='str'||S.bes[i]!==p||!komplett(S,f.g,p))return false;
    var h=S.h[i];if(h>=5||S.geld[p]<f.h)return false;
    if(GFELD[f.g].some(function(j){return S.hyp[j]||S.h[j]<h}))return false;
    return h===4?S.hotel>0:S.haus>0;
  }
  function darfVerkaufen(S,i,p){
    var f=FELDER[i];if(!f||f.a!=='str'||S.bes[i]!==p||!S.h[i])return false;
    return !GFELD[f.g].some(function(j){return S.h[j]>S.h[i]});
  }
  function verkaufe(S,i,p){
    var f=FELDER[i];
    if(S.h[i]===5&&S.haus<4){
      /* keine vier Häuser mehr da: die ganze Farbgruppe wird geräumt */
      GFELD[f.g].forEach(function(j){if(S.h[j]===5)S.hotel++;else S.haus+=S.h[j];S.geld[p]+=S.h[j]*f.h/2;S.h[j]=0});return;
    }
    if(S.h[i]===5){S.hotel++;S.haus-=4}else S.haus++;
    S.h[i]--;S.geld[p]+=f.h/2;
  }
  function darfHypothek(S,i,p){return !!FELDER[i]&&S.bes[i]===p&&!S.hyp[i]&&!gruppeBebaut(S,i)}
  function darfLoesen(S,i,p){return !!FELDER[i]&&S.bes[i]===p&&!!S.hyp[i]&&S.geld[p]>=loesen(i)}
  /* ---------- Zahlungen und Zugfolge ---------- */
  function ev(S,k,s,a,b){if(S.ev.length<12)S.ev.push([k,s,a===undefined?0:a,b===undefined?0:b])}
  function schulde(S,wer,betrag,an){if(betrag>0&&!S.raus[wer])S.q.push({wer:wer,betrag:betrag,an:an})}
  function naechster(S){
    var alt=S.am,i=alt;do{i=(i+1)%S.n}while(S.raus[i]&&i!==alt);
    if(i<=alt)S.runde++;
    S.am=i;S.ph='wurf';S.pasch=0;S.ang=0;S.akt=0;
    if(S.kurz?(S.runde>KURZRUNDE||S.zeit>=KURZZEIT):S.runde>MAXRUNDE){S.aus=1;S.q=[]}
  }
  function regeln_(S){
    while(S.q.length){
      var d=S.q[0];
      if(S.raus[d.wer]){S.q.shift();continue}
      if(d.an>=0&&S.raus[d.an])d.an=-1;
      if(S.geld[d.wer]<d.betrag)break;
      S.geld[d.wer]-=d.betrag;if(d.an>=0)S.geld[d.an]+=d.betrag;S.q.shift();
    }
    if(!S.q.length&&!S.angebot&&S.raus[S.am]&&leben(S).length>1&&!S.aus)naechster(S);
  }
  function pleite(S,p,an){
    if(an>=0&&S.raus[an])an=-1;
    KAUFBAR.forEach(function(i){
      if(S.bes[i]!==p)return;
      if(S.h[i]){if(S.h[i]===5)S.hotel++;else S.haus+=S.h[i];S.geld[p]+=S.h[i]*FELDER[i].h/2;S.h[i]=0}
      S.bes[i]=an;if(an<0)S.hyp[i]=0;
    });
    if(an>=0)S.geld[an]+=S.geld[p];
    S.geld[p]=0;S.raus[p]=1;
    S.fk.forEach(function(x,d){if(x===p)S.fk[d]=an});
    ev(S,'pleite',p,an);
  }
  function inKnast(S,p){S.pos[p]=10;S.knast[p]=1;S.pasch=0;S.ph='fertig';ev(S,'knast',p)}
  function gehe(S,p,ziel,wurf,doppelt){
    if(ziel<S.pos[p]){S.geld[p]+=200;ev(S,'start',p,200)}
    S.pos[p]=ziel;lande(S,p,wurf,doppelt);
  }
  function lande(S,p,wurf,doppelt){
    var i=S.pos[p],f=FELDER[i];
    ev(S,'feld',p,i);
    if(i===30){inKnast(S,p);return}
    if(f.a==='steuer'){ev(S,'steuer',p,f.p);schulde(S,p,f.p,-1);return}
    if(f.a==='karte'){ziehe(S,p,f.d,wurf);return}
    if(f.a==='ecke')return;
    var b=S.bes[i];
    if(b<0){if(fluessig(S,p)>=f.p)S.ph='kauf';return}
    if(b===p||S.raus[b])return;
    var m=miete(S,i,wurf)*(doppelt?2:1);
    if(m){ev(S,'miete',p,m,b);schulde(S,p,m,b)}
  }
  function ziehe(S,p,d,wurf){
    var k,nr,n=0;
    do{nr=S.deck[d][S.di[d]%S.deck[d].length];S.di[d]++;k=KARTEN[d][nr];n++}while(k.frei&&S.fk[d]>=0&&n<30);
    S.karte={d:d,nr:nr,s:p};ev(S,'karte',p,d,nr);
    if(k.g>0)S.geld[p]+=k.g;
    else if(k.g<0)schulde(S,p,-k.g,-1);
    else if(k.zu!==undefined){if(k.zu===0){S.geld[p]+=200;S.pos[p]=0;ev(S,'start',p,200)}else gehe(S,p,k.zu,wurf)}
    else if(k.halt){var z=HALT.filter(function(h){return h>S.pos[p]})[0];gehe(S,p,z===undefined?HALT[0]:z,wurf,true)}
    else if(k.zurueck){S.pos[p]=(S.pos[p]+40-k.zurueck)%40;lande(S,p,wurf)}
    else if(k.knast)inKnast(S,p);
    else if(k.frei){if(S.fk[d]<0)S.fk[d]=p}
    else if(k.jeder)leben(S).forEach(function(o){if(o===p)return;if(k.jeder>0)schulde(S,o,k.jeder,p);else schulde(S,p,-k.jeder,o)});
    else if(k.bau){var s=0;KAUFBAR.forEach(function(i){if(S.bes[i]===p&&S.h[i])s+=S.h[i]===5?k.bau[1]:S.h[i]*k.bau[0]});schulde(S,p,s,-1)}
  }
  function wuerfle(S){
    var p=S.am,a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6),pa=a===b;
    S.w=[a,b];S.karte=null;ev(S,'wurf',p,a,b);
    if(S.knast[p]){
      S.pasch=0;
      if(pa){S.knast[p]=0;ev(S,'raus',p)}
      else if(S.knast[p]<3){S.knast[p]++;S.ph='fertig';return}
      else{S.knast[p]=0;ev(S,'zahlt',p,50);schulde(S,p,50,-1)}
      S.ph='fertig';gehe(S,p,(S.pos[p]+a+b)%40,a+b);return;
    }
    if(pa){S.pasch++;if(S.pasch>=3){inKnast(S,p);return}}else S.pasch=0;
    S.ph=pa?'wurf':'fertig';
    var nach=S.ph;
    gehe(S,p,(S.pos[p]+a+b)%40,a+b);
    if(S.ph==='kauf')S.nach=nach;
  }
  /* ---------- Handel ---------- */
  function ganz(x){return typeof x==='number'&&x>=0&&x%1===0}
  function seite(S,l,p){
    if(!Array.isArray(l)||l.length>28)return false;
    var war={};
    return l.every(function(i){if(!ganz(i)||war[i]||!FELDER[i]||S.bes[i]!==p||gruppeBebaut(S,i))return false;war[i]=1;return true});
  }
  function handelGeht(S,a){
    var von=a.von,zu=a.zu;
    return ganz(zu)&&zu<S.n&&zu!==von&&!S.raus[zu]&&!S.raus[von]&&ganz(a.geld)&&ganz(a.wgeld)&&a.geld<=S.geld[von]&&a.wgeld<=S.geld[zu]&&
      seite(S,a.gib,von)&&seite(S,a.will,zu)&&a.gib.length+a.will.length>0;
  }
  function tausche(S,a){
    a.gib.forEach(function(i){S.bes[i]=a.zu});a.will.forEach(function(i){S.bes[i]=a.von});
    S.geld[a.von]+=a.wgeld-a.geld;S.geld[a.zu]+=a.geld-a.wgeld;
  }
  /* ---------- Züge ---------- */
  function fuehre(S,zug){
    var t=zug.t,p=dran(S),i=zug.f;
    if(S.angebot){
      if(t!=='ja'&&t!=='nein')return false;
      var a=S.angebot;
      if(t==='ja'){if(!handelGeht(S,a))return false;S.angebot=null;S.ev=[];tausche(S,a);ev(S,'ja',a.zu,a.von)}
      else{S.angebot=null;S.ev=[];ev(S,'nein',a.zu,a.von);(a.will.length?a.will:a.gib).forEach(function(f){S.sperre[a.von+'-'+f]=S.runde+8})}
      return true;
    }
    var schuld=S.q.length>0,frei=S.akt<60;
    if(t==='bau'){if(schuld||!frei||!darfBauen(S,i,p))return false;S.ev=[];var f=FELDER[i];S.geld[p]-=f.h;if(S.h[i]===4){S.hotel--;S.haus+=4}else S.haus--;S.h[i]++;S.akt++;ev(S,'bau',p,i,S.h[i]);return true}
    if(t==='verkauf'){if(!darfVerkaufen(S,i,p))return false;S.ev=[];verkaufe(S,i,p);S.akt++;ev(S,'verkauf',p,i);return true}
    if(t==='hyp'){if(!darfHypothek(S,i,p))return false;S.ev=[];S.hyp[i]=1;S.geld[p]+=FELDER[i].p/2;S.akt++;ev(S,'hyp',p,i);return true}
    if(t==='loesen'){if(schuld||!frei||!darfLoesen(S,i,p))return false;S.ev=[];S.geld[p]-=loesen(i);S.hyp[i]=0;S.akt++;ev(S,'loesen',p,i);return true}
    if(t==='handel'){
      if(S.ang>=3||p!==S.am)return false;
      var o={von:p,zu:zug.zu,gib:zug.gib,geld:zug.geld,will:zug.will,wgeld:zug.wgeld};
      if(!handelGeht(S,o))return false;
      o.gib=o.gib.slice();o.will=o.will.slice();S.ev=[];S.angebot=o;S.ang++;S.akt++;ev(S,'angebot',p,o.zu);return true;
    }
    if(schuld){
      if(t!=='pleite'||fluessig(S,p)>=S.q[0].betrag)return false;
      S.ev=[];var an=S.q[0].an;S.q.shift();pleite(S,p,an);
      S.q=S.q.filter(function(d){return d.wer!==p});return true;
    }
    if(t==='kauf'||t==='nicht'){
      if(S.ph!=='kauf')return false;
      var feld=S.pos[p];
      if(t==='kauf'&&(S.bes[feld]>=0||S.geld[p]<FELDER[feld].p))return false;
      S.ev=[];if(t==='kauf'){S.geld[p]-=FELDER[feld].p;S.bes[feld]=p;ev(S,'kauf',p,feld)}else ev(S,'nicht',p,feld);
      S.ph=S.nach||'fertig';delete S.nach;return true;
    }
    if(t==='wurf'){if(S.ph!=='wurf')return false;S.ev=[];wuerfle(S);return true}
    if(t==='zahlen'){if(S.ph!=='wurf'||!S.knast[p]||S.geld[p]<50)return false;S.ev=[];S.geld[p]-=50;S.knast[p]=0;ev(S,'zahlt',p,50);return true}
    if(t==='frei'){
      var d=S.fk[0]===p?0:S.fk[1]===p?1:-1;
      if(S.ph!=='wurf'||!S.knast[p]||d<0)return false;
      S.ev=[];S.fk[d]=-1;S.knast[p]=0;ev(S,'frei',p);return true;
    }
    if(t==='ende'){if(S.ph!=='fertig')return false;S.ev=[];S.karte=null;naechster(S);return true}
    return false;
  }
  function tue(S,zug){
    if(!zug||typeof zug!=='object'||ende(S))return false;
    if(!fuehre(S,zug))return false;
    regeln_(S);
    S.z++;
    var jetzt=Date.now();
    /* Spielzeit: Pausen zählen höchstens eine Minute, damit eine geschlossene App nichts frisst */
    if(S.t)S.zeit+=Math.max(0,Math.min(60000,jetzt-S.t));
    S.t=jetzt;
    if(S.z>=MAXZ){S.aus=1;S.q=[];S.angebot=null}
    return true;
  }
  function ende(S){
    var l=leben(S);
    if(l.length>1&&!S.aus)return null;
    var punkte=[],i;for(i=0;i<S.n;i++)punkte.push(S.raus[i]?0:vermoegen(S,i));
    var best=l[0],gleich=false;
    l.forEach(function(s){if(s===l[0])return;if(punkte[s]>punkte[best]){best=s;gleich=false}else if(punkte[s]===punkte[best])gleich=true});
    return{sieger:gleich?-1:best,text:l.length>1?'Zeit ist um. Das Vermögen zählt.':'Alle anderen sind pleite.',punkte:punkte};
  }
  function zuege(S){
    if(ende(S))return[];
    if(S.angebot)return handelGeht(S,S.angebot)?[{t:'ja'},{t:'nein'}]:[{t:'nein'}];
    var p=dran(S),l=[],schuld=S.q.length>0,frei=S.akt<60;
    if(!schuld){
      if(S.ph==='kauf'){if(S.geld[p]>=FELDER[S.pos[p]].p)l.push({t:'kauf'});l.push({t:'nicht'})}
      else if(S.ph==='wurf'){l.push({t:'wurf'});if(S.knast[p]){if(S.geld[p]>=50)l.push({t:'zahlen'});if(S.fk[0]===p||S.fk[1]===p)l.push({t:'frei'})}}
      else l.push({t:'ende'});
    }
    KAUFBAR.forEach(function(i){
      if(S.bes[i]!==p)return;
      if(S.h[i]&&darfVerkaufen(S,i,p))l.push({t:'verkauf',f:i});
      if(darfHypothek(S,i,p))l.push({t:'hyp',f:i});
      if(!schuld&&frei){if(S.hyp[i]&&darfLoesen(S,i,p))l.push({t:'loesen',f:i});if(darfBauen(S,i,p))l.push({t:'bau',f:i})}
    });
    if(schuld&&fluessig(S,p)<S.q[0].betrag)l.push({t:'pleite'});
    if(!schuld&&S.ang<3&&p===S.am)vorschlaege(S,p).forEach(function(z){l.push(z)});
    return l;
  }
  /* ein paar Beispielangebote (frei zusammengestellte nimmt tue genauso an) */
  function vorschlaege(S,p){
    var l=[],fremd=KAUFBAR.filter(function(i){var b=S.bes[i];return b>=0&&b!==p&&!S.raus[b]&&!gruppeBebaut(S,i)});
    if(!fremd.length)return l;
    var mein=KAUFBAR.filter(function(i){return S.bes[i]===p&&!gruppeBebaut(S,i)});
    for(var k=0;k<3;k++){
      var i=fremd[(S.z+k*7)%fremd.length],preis=Math.min(S.geld[p]|0,FELDER[i].p);
      var z={t:'handel',zu:S.bes[i],gib:k===2&&mein.length?[mein[S.z%mein.length]]:[],geld:k===2?0:preis,will:[i],wgeld:0};
      if(z.gib.length||z.geld>0)l.push(z);
    }
    return l;
  }
  /* ---------- Bots ---------- */
  /* Wert des Besitzes aus Sicht von p: Preise plus Aufschlag für Gruppen */
  function wertVon(S,p,bes){
    var v=0;
    KAUFBAR.forEach(function(i){if(bes[i]===p)v+=FELDER[i].p*(S.hyp[i]?.5:1)});
    GFELD.forEach(function(l,gr){
      var n=0;l.forEach(function(i){if(bes[i]===p)n++});
      var s=0;l.forEach(function(i){s+=FELDER[i].p});
      if(n===l.length)v+=s*1.6+200;else if(n===l.length-1&&n>0)v+=s*.2;
    });
    var h=0;HALT.forEach(function(i){if(bes[i]===p)h++});v+=[0,0,80,220,420][h];
    var w=0;WERK.forEach(function(i){if(bes[i]===p)w++});if(w===2)v+=60;
    return v;
  }
  /* Nutzen eines Angebots für wer: eigener Gewinn minus ein Teil vom Gewinn des anderen */
  function nutzen(S,a,wer){
    var neu=S.bes.slice();
    a.gib.forEach(function(i){neu[i]=a.zu});a.will.forEach(function(i){neu[i]=a.von});
    var dv=wertVon(S,a.von,neu)-wertVon(S,a.von,S.bes)+a.wgeld-a.geld,
        dz=wertVon(S,a.zu,neu)-wertVon(S,a.zu,S.bes)+a.geld-a.wgeld,
        k=leben(S).length===2?.7:.4;
    return wer===a.von?dv-k*Math.max(0,dz):dz-k*Math.max(0,dv);
  }
  function ruecklage(S,p){
    var max=0;
    KAUFBAR.forEach(function(i){var b=S.bes[i];if(b>=0&&b!==p){var m=miete(S,i,7);if(m>max)max=m}});
    return Math.min(500,80+Math.round(max*.6));
  }
  function angebotFuer(S,p){
    var res=ruecklage(S,p),kann=S.geld[p]-res,best=null;
    GFELD.forEach(function(l){
      if(best)return;
      var fehlt=l.filter(function(i){return S.bes[i]!==p});
      if(fehlt.length!==1)return;
      var i=fehlt[0],o=S.bes[i];
      if(o<0||S.raus[o]||gruppeBebaut(S,i)||S.sperre[p+'-'+i]>S.runde)return;
      var gaben=[null];
      KAUFBAR.forEach(function(j){if(S.bes[j]===p&&FELDER[j].g!==FELDER[i].g&&!gruppeBebaut(S,j))gaben.push(j)});
      gaben.some(function(j){
        return [0,.5,1,1.6,2.4,3.2].some(function(f){
          var geld=Math.round(FELDER[i].p*f/10)*10;
          if(geld>kann&&geld>0)return false;
          var a={t:'handel',von:p,zu:o,gib:j===null?[]:[j],geld:geld,will:[i],wgeld:0};
          if(!a.gib.length&&!geld)return false;
          if(nutzen(S,a,o)<=15||nutzen(S,a,p)<=0)return false;
          best={t:'handel',zu:o,gib:a.gib,geld:geld,will:[i],wgeld:0};return true;
        });
      });
    });
    return best;
  }
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  function not(S,p,l,stufe){
    /* Geld beschaffen: erst einzelne Straßen beleihen, dann Häuser verkaufen, zuletzt Gruppen beleihen */
    var best=null,bw=-1e9;
    l.forEach(function(z){
      var w;
      if(z.t==='hyp'){var f=FELDER[z.f];w=(f.a==='str'&&komplett(S,f.g,p)?20:f.a==='halt'?60:100)-f.p/100}
      else if(z.t==='verkauf')w=50-FELDER[z.f].g;
      else return;
      if(w>bw){bw=w;best=z}
    });
    return best||{t:'pleite'};
  }
  function bot(S,stufe){
    var l=zuege(S);if(!l.length)return null;
    var p=dran(S),fluss=l[0];
    if(stufe<=1){
      if(S.angebot)return Math.random()<.5?l[0]:l[l.length-1];
      var ohne=l.filter(function(z){return z.t!=='handel'});
      if(S.q.length)return zufall(ohne.length?ohne:l);
      if(S.ph==='kauf')return Math.random()<.35&&l[0].t==='kauf'?l[0]:{t:'nicht'};
      if(Math.random()<.04&&ohne.length)return zufall(ohne);
      return fluss;
    }
    /* kurzes Spiel zu zweit: nur das Vermögen zählt, teure Tauschgeschäfte schaden */
    var duell=S.kurz&&stufe===3&&leben(S).length===2;
    if(S.angebot){
      var a=S.angebot,nenn=function(x){return x.reduce(function(n,i){return n+FELDER[i].p*(S.hyp[i]?.5:1)},0)};
      if(duell&&nenn(a.gib)+a.geld<nenn(a.will)+a.wgeld)return{t:'nein'};
      return l[0].t==='ja'&&nutzen(S,a,p)>(stufe===2?0:15)&&S.geld[p]+a.geld-a.wgeld>=(a.wgeld?100:0)?{t:'ja'}:{t:'nein'};
    }
    if(S.q.length)return not(S,p,l,stufe);
    var res=stufe===3?(duell?50:ruecklage(S,p)):300,i,f;
    if(S.ph==='kauf'){
      f=FELDER[S.pos[p]];
      var wichtig=stufe===3&&f.a==='str'&&GFELD[f.g].every(function(j){return j===S.pos[p]||S.bes[j]===p||S.bes[j]<0})&&GFELD[f.g].some(function(j){return S.bes[j]===p});
      return l[0].t==='kauf'&&S.geld[p]-f.p>=(stufe===3?(wichtig?0:Math.min(res,200)*.5):200)?{t:'kauf'}:{t:'nicht'};
    }
    /* Bauen */
    var best=null,bw=0;
    l.forEach(function(z){
      if(z.t!=='bau')return;
      var f=FELDER[z.f],h=S.h[z.f];
      if(S.geld[p]-f.h<res)return;
      var zuwachs=(f.m[h+1]-(h?f.m[h]:f.m[0]*2))/f.h;
      if(stufe===3&&h>=3&&S.geld[p]-f.h<res+250)return;
      var w=zuwachs+(h<3?2:0);
      if(w>bw){bw=w;best=z}
    });
    if(best)return best;
    var los=l.filter(function(z){return z.t==='loesen'&&S.geld[p]-loesen(z.f)>=res+(stufe===3?150:400)});
    if(los.length){
      los.sort(function(a,b){var x=FELDER[a.f],y=FELDER[b.f];return (y.a==='str'&&komplett(S,y.g,p)?1:0)-(x.a==='str'&&komplett(S,x.g,p)?1:0)});
      return los[0];
    }
    if(stufe===3&&S.akt<40){
      /* Einzelne Straßen beleihen, um auf der eigenen Gruppe zu bauen */
      var bauplatz=KAUFBAR.filter(function(i){var f=FELDER[i];return f.a==='str'&&S.bes[i]===p&&S.h[i]<3&&komplett(S,f.g,p)&&!GFELD[f.g].some(function(j){return S.hyp[j]})})[0];
      if(bauplatz!==undefined){
        var einzeln=l.filter(function(z){var f=z.t==='hyp'&&FELDER[z.f];return f&&f.a==='str'&&!komplett(S,f.g,p)});
        var summe=0;einzeln.forEach(function(z){summe+=FELDER[z.f].p/2});
        if(einzeln.length&&S.geld[p]-res<FELDER[bauplatz].h&&S.geld[p]+summe-res>=FELDER[bauplatz].h)return einzeln[0];
      }
      if(!duell&&!S.ang){var an=angebotFuer(S,p);if(an)return an}
    }
    if(S.ph==='wurf'&&S.knast[p]){
      var offen=KAUFBAR.filter(function(i){return S.bes[i]<0}).length,raus=stufe===3?offen>7:S.geld[p]>400;
      if(raus){
        for(i=0;i<l.length;i++)if(l[i].t==='frei')return l[i];
        if(S.geld[p]-50>=(stufe===3?150:300))return{t:'zahlen'};
      }
    }
    return fluss;
  }
  return{
    min:2,max:4,standard:3,
    start:start,dran:dran,zuege:zuege,tue:tue,ende:ende,
    bot:function(S,stufe){return bot(S,stufe||2)},
    /* für die Anzeige */
    FELDER:FELDER,KARTEN:KARTEN,GRUPPEN:GRUPPEN,GFELD:GFELD,KAUFBAR:KAUFBAR,MAXRUNDE:MAXRUNDE,KURZRUNDE:KURZRUNDE,KURZZEIT:KURZZEIT,
    miete:miete,vermoegen:vermoegen,loesen:loesen,darfBauen:darfBauen,darfVerkaufen:darfVerkaufen,darfHypothek:darfHypothek,darfLoesen:darfLoesen,
    handelbar:function(S,i){return !gruppeBebaut(S,i)},fluessig:fluessig
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
