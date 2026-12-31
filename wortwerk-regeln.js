/* Wortwerk: eigenes Kreuzwort-Legespiel auf 13 x 13 Feldern. Nur Logik.
   Steinzahl und Werte sind aus der Buchstabenhäufigkeit der eigenen Wortliste berechnet.
   Die Wortliste (wortwerk-worte.js) wird nachgeladen; ohne sie gibt es nur Tauschen und Passen. */
var REGELN=(function(){
  var N=13,M=N*N,MITTE=84,BANK=8,ALLE_BONUS=30,GRENZE=200;
  var ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ';
  var WERT={E:1,T:2,A:2,N:2,R:2,S:3,L:3,I:3,O:4,U:4,G:4,H:4,M:4,B:4,K:5,D:5,P:5,F:5,C:5,Z:6,W:7,'Ä':7,'Ü':7,V:8,'Ö':8,Y:8,J:9,X:10,Q:12,'?':0};
  var ZAHL={E:14,T:7,A:7,N:7,R:7,S:7,L:5,I:5,O:4,U:4,G:3,H:3,M:3,B:3,K:3,D:3,P:2,F:2,C:2,Z:2,W:1,'Ä':1,'Ü':1,V:1,'Ö':1,Y:1,J:1,X:1,Q:1,'?':2};

  /* Bonusfelder als Windrad: ein Viertel festgelegt, dreimal gedreht. 1 Buchstabe x2, 2 Buchstabe x3, 3 Wort x2, 4 Prämie +6, 5 Start */
  var PRAEMIE=6,START=5;
  var BONUS=(function(){
    var b=[],i,v={3:[[0,4],[3,3]],2:[[1,1],[2,6]],1:[[0,10],[3,6],[4,8],[5,2]],4:[[1,5],[5,5]]};
    for(i=0;i<M;i++)b.push(0);
    for(var art in v)v[art].forEach(function(p){
      var r=p[0],c=p[1],k,t;
      for(k=0;k<4;k++){b[r*N+c]=+art;t=r;r=c;c=N-1-t}
    });
    b[MITTE]=START;return b;
  })();

  /* ---------- Wortliste: Baum in Zahlenfeldern, erst beim ersten Gebrauch gebaut ---------- */
  function code(z){var c=z.charCodeAt(0);return c>=97&&c<=122?c-97:c===228?26:c===246?27:c===252?28:-1}
  function Baum(){this.n=1;this.cap=1024;this.k=new Int32Array(this.cap);this.w=new Int32Array(this.cap);this.l=new Uint8Array(this.cap);this.e=new Uint8Array(this.cap)}
  Baum.prototype.neu=function(l){
    if(this.n===this.cap){var c=this.cap*2,self=this;['k','w','l','e'].forEach(function(f){var a=new self[f].constructor(c);a.set(self[f]);self[f]=a});this.cap=c}
    this.l[this.n]=l;return this.n++;
  };
  Baum.prototype.kind=function(x,l){var c=this.k[x];while(c&&this.l[c]!==l)c=this.w[c];return c};
  /* Wörter müssen sortiert kommen (gleiche Anfänge hintereinander) */
  function Bauer(b){var pfad=[0],letzt=[];return function(x,gleich){
    var i,p=pfad[gleich];
    for(i=gleich;i<x.length;i++){
      var c=b.neu(x[i]);
      if(!b.k[p])b.k[p]=c;else if(i===gleich&&letzt[i]&&pfad.length>i+1)b.w[letzt[i]]=c;else{var q=b.k[p];while(b.w[q])q=b.w[q];b.w[q]=c}
      letzt[i]=c;pfad[i+1]=c;p=c;
    }
    pfad.length=x.length+1;b.e[p]=1;
  }}
  var baum=null,klein=null;
  function roh(){
    if(typeof WORTWERK_WORTE!=='undefined')return WORTWERK_WORTE;
    if(typeof require==='function')return require('./wortwerk-worte.js');
    return null;
  }
  function liste(){
    if(baum)return baum;
    var s=roh();if(!s)return null;
    var b=new Baum(),f=Bauer(b),x=[],i=0,n=s.length;
    while(i<n){
      var g=s.charCodeAt(i++)-48;x.length=g;
      while(i<n){var c=s.charCodeAt(i);if(c>=48&&c<=57)break;x.push(c>=97&&c<=122?c-97:c===228?26:c===246?27:28);i++}
      f(x,g);
    }
    return baum=b;
  }
  /* kurze, geläufige Wörter für die leichte Stufe (von Hand gesammelt) */
  var LEICHT='ab ah am an au da du eh ei er es ha he hi ho im in ja na ne ob oh so um wo zu öl abend acht affe all alle als alt ampel amt angel angst apfel arm art arzt ast auch auf auge aus auto axt baby bach bad bagger bahn bald balkon ball band bank bar bart bass bau bauch bauer baum beet bei beil bein beisst beo berg besen bett beule beutel biber biene bier bild bin birne bis biss bitte blatt blau blech blei blick blitz blond blume bluse blut bock boden bogen bohne boje boot bord brei breit brett brief brot bube buch bude bug bunt burg busch butter dach dachs damm dampf dank dann darf darm das dass datum dauer daumen decke dein dem den denn der deich dick dieb diele dienst ding dir doch docht dom dorf dorn dort dose draht drei dreck dritt du duft dumm dune dunkel durch durst dusche eben ebbe echt ecke edel ehe ehre eiche eid eier eigen eile eimer ein eins eis eisen eiter ekel elch elf elle eltern ende eng engel ente er erbe erbse erde ernst ernte erst esel essen essig etwa euch eule euro ewig fach faden fahne fahrt fall falsch falte fang farbe farn fass fast faul faust feder fee fehl feier feige feile fein feind feld fell fels fenster fern ferse fertig fest fett feucht feuer fichte figur film filz finden finger fink firma fisch flach flagge flamme fleck fleiss fliege floh floss flucht flug flur fluss flut fohlen form fort foto frage frau frech frei fremd freude freund frieden frisch froh fromm front frost frucht fuchs fuge funke furcht fuss futter gabe gabel gans ganz gar garn garten gas gasse gast gaul gaumen gebet gefahr gegen gehen gehirn geier geige geist geiz gelb geld gemein genau genug gerade gern gerste geruch gesang gicht gier gift gipfel gips gitter glanz glas glatt glaube gleich gleis glied glocke glut gnade gold golf gott grab graben grad graf gras grau greis grenze griff grill grob groll gross grube gruft grund gruppe gruss gummi gunst gurke gurt guss gut haar haben habicht hacke hafen hafer haft hagel hahn hai haken halb halle halm hals halt hammer hand hanf hang harfe harke harm hart harz hase hass hast hat haube hauch hauen haufen haupt haus haut hebel hecht hecke heer hefe heft heide heil heim heirat heiss heiter held hell helm hemd henne her herb herbst herd herde herr herz heu heute hexe hier hilfe himmel hin hinten hirn hirsch hirse hirt hitze hobel hoch hocker hof hoffen hohl holz honig hopfen horn hort hose hotel hub huf huhn hummel hummer humor hund hunger hupe hut hutze ich idee igel ihm ihn ihr imker immer in insel irre ist jacht jacke jagd jahr jammer je jede jeder jemand jener jetzt joch jubel jucken jugend jung junge juni juli jura kabel kachel kaffee kahl kahn kaiser kajak kakao kalb kalk kalt kamel kamin kamm kampf kanal kanne kante kanu kappe kapsel karg karre karte kasse kasten kater katze kauf kaum kauz kegel kehle keil keim kein keks kelle keller kern kerze kessel kette keule kind kinn kino kippe kirche kissen kiste kittel kitz klage klang klappe klar klasse klaue klee kleid klein klemme klette klima klinge klinke klippe klo klotz kluft klug klumpen knabe knall knapp knauf knecht kneipe knie knirps knochen knolle knopf knospe knoten koch koffer kohl kohle koje kolben komet komma kopf korb kork korn kosten kot krabbe krach kraft kragen kralle kram krampf kran krank kranz krater kraut krebs kreide kreis kreuz krieg krippe krise krone kropf krug krume krumm kruste kuchen kugel kuh kumpel kunde kunst kupfer kuppel kur kurbel kurs kurve kurz kuss kutsche lab lache lack laden lage lager lahm laib laich lama lamm lampe land lang lanze lappen larve lasche last laster latein laub laube lauch lauf lauge laune laus laut lawine leben leber leck lecker leder leer legen lehm lehne lehre leib leiche leicht leid leier leim leine leise leiste leiter lende lenker lenz lerche lernen lesen letzt leute licht lid lieb liebe lied liege lila lilie limo linde linie links linse lippe list liste liter litze lob loch locke loden lohn lok los lot lotse luchs luft luke lumpen lunge lupe lust lutscher mache macht made magd magen mager mahl mai mais mal malen mama man manch mandel mangel mann mantel mappe mark marke markt marmor marsch masche mass masse mast matsch matte mauer maul maus maut mayo meer mehl mehr meile mein meise meist melken menge mensch merken messe messer metall meter metzger miene miete milch mild milz mimik mine minute mir mist mit mitte mix mode mofa mokka molch mole molke mond monat moor moos mopp mops moral mord morgen most motor motte motto mulde mull mumie mumm mund munter murren muschel muse musik muskel muss mut mutter nabe nabel nach nacht nacken nackt nadel nagel nah nahe naht name napf narbe narr nase nass natur nebel neben neffe nehmen neid nein nelke nennen nerv nerz nessel nest nett netz neu neun nicht nichte nicken nie nieder niere nieten nisse noch nonne nord norm not note null nun nur nuss nutzen ob oben ober obst ochse ode oder ofen offen oft ohne ohr oma onkel opa oper opfer orden ordner orgel ort osten otter oval ozean paar pacht pack paddel paket palme panne papa papier pappe parade park partei pass paste pate pater pause pech pedal pein pelz pendel perle person pest pfad pfahl pfand pfanne pfau pfeife pfeil pferd pfiff pflege pflicht pflock pflug pfote pfund phase piano pickel pille pilot pilz pinsel pirat piste plage plan plane planke platte platz plump plus po pochen pocke podest pokal pol pole polster pony pop pore porto pose post pracht prall preis presse priel prinz prise probe profi proll protz prunk psalm pudel puder puffer pulli puls pult pulver puma pumpe punkt puppe pur pute putz qual qualm quark quarz quatsch quelle quer quiz quote rabatt rabe rache rachen rad radar radio raffen rahm rahmen rain rakete rammen rampe rand rang ranke ranzen raps rar rasch rasen rasse rast rat rate raten ratte rau raub rauch raufen raum raupe raus rausch raute rebe rechen recht reck rede reden reede regal regel regen reh reibe reich reif reife reigen reihe reim rein reis reise reiten reiz rekord relief rennen rente rest retten reue revier rezept riegel riemen riese riff rille rind rinde ring rinne rippe risiko riss ritt ritter ritze robbe robe rock rodeln rogen roh rohr rolle roller roman rosa rose rosine ross rost rot rotor rotz route rubin ruck rudel ruder ruf rufen ruhe ruhm ruhr ruin rum rumpf rund rune runzel rupfen russ rute saal saat sache sack saft sage sagen sahne saite salat salbe salon salz samen samt sand sanft sarg satt sattel satz sau sauber sauer saum sauna schaf schal scham schar schatz schau scheck scheu schi schief schiff schild schilf schirm schlaf schlag schlau schlecht schluss schmal schmied schmuck schnee schnell schnur schon schopf schorf schoss schote schrei schrift schritt schrot schub schuh schuld schule schulz schuppe schur schuss schutt schutz schwan schwarm schwarz schwer schwur see seele segel segen sehen sehne sehr seide seife seil sein seit seite sekt selbst selig selten senf senke sense serie sessel setzen seuche sex sich sicher sicht sie sieb sieben sieg siegel siel signal silbe silber silo sims singen sinn sippe sirup sitte sitz skala ski skizze so socke soda sofa sofort sog sogar sohle sohn solche sold solo soll somit sommer sonde sonne sonst sorge sorte sosse souffle spagat spalt span spange sparen spargel spass spat spaten spatz specht speck speer speise spende spiel spiess spinne spion spitz spitze sporn sport spott sprache spray sprit spross spruch sprung spucke spuk spule spur staat stab stadt staffel stahl stall stamm stand stange stapel star stark starr start station statt staub staude staunen stecken steg stehen steif steig steil stein stelle stelze stempel steppe stern stets steuer stich stiel stier stift stil still stimme stirn stock stoff stolz stopp storch stoss strafe strahl strand strang strasse strauch strauss streich streik streit streng streu strich strick stroh strom strudel strumpf stube stuck stufe stuhl stulle stumm stumpf stunde stur sturm sturz stute stutzen stuhl sud suche sucht sud suhle sumpf suppe sure sturm szene tabak tabu tadel tafel tag takt tal taler talg tandem tang tank tanne tante tanz tapete tarif tasche tasse taste tat tatze tau taub taube tauchen taufe taugen tausch tausend taxi team technik teer teich teig teil teint teller tempel tempo tenne tenor teppich termin test teuer teufel text theke thema thron tick tief tier tiger tilgen tinte tipp tisch titan titel toast tobel tochter tod toll tomate ton tonne topf tor torf torte tot total tour trab tracht traum trauer treff treiben trend treppe tresen tresor treten treu trieb trift trikot triller trinken tritt trog troll trommel trompete tropf trost trott trotz truhe trumm trumpf trunk truppe tube tuch tugend tulpe tumor tun tunke tunnel tupfer turm turnen tusche tute typ ufer uhr uhu um umweg umzug und unfall unfug uni unrat uns unten unter unze urin urne urlaub ursache urteil vase vater veilchen vene ventil verb verein vers verse vetter vieh viel vier villa viper virus visum vogel volk voll von vor vorn vulkan waage wabe wach wache wachs wade waffe waffel wagen wahl wahn wahr waise wal wald wall walm walze wampe wand wange wann wanne wanze wappen ware warm warnen warte warum warze was waschen wasser watt watte weben wechsel wecken weder weg wehe wehen wehr weib weich weide weiher weile wein weinen weise weiss weit weizen welch welk welle wels welt wem wen wende wenig wenn wer werben werden werfen werft werk wert wesen wespe wessen weste westen wette wetter wetzen wichse wicht wicke widder wider wie wiege wiegen wiese wiesel wild wille wimmel wimper wind windel winkel winken winter winzer wipfel wippe wir wirbel wirken wirr wirt wischen wissen witwe witz wo woche woge wogegen wohin wohl wohnen wolf wolke wolle wollen wonne wort wrack wucher wucht wulst wund wunde wunder wunsch wurf wurm wurst wurzel wut yacht yoga zacke zagen zahl zahm zahn zange zank zapfen zart zauber zaum zaun zebra zeche zecke zeder zeh zehe zehn zeigen zeile zeit zelle zelt zement zentner zepter zerren zettel zeug zeuge ziege ziegel ziehen ziel ziemen zier ziffer zimmer zimt zink zinn zins zipfel zirkus zither zitrone zitze zivil zobel zofe zoll zone zoo zopf zorn zote zu zuber zucht zucker zug zuletzt zumal zunder zunft zunge zupfen zurren zusatz zuvor zwang zwanzig zwar zweck zwei zweig zwerg zwicken zwinger zwirn zwist zwo';
  function leichtBaum(){
    if(klein)return klein;
    if(!liste())return null;
    var b=new Baum(),f=Bauer(b),alt=[];
    LEICHT.split(' ').filter(function(x){return x.length<=7&&steht(x)}).sort().forEach(function(w){
      var x=[],i,g=0;for(i=0;i<w.length;i++)x.push(code(w[i]));
      while(g<x.length&&g<alt.length&&x[g]===alt[g])g++;
      if(g===x.length&&g===alt.length)return;
      f(x,g);alt=x;
    });
    return klein=b;
  }
  function steht(w,b){
    b=b||liste();if(!b)return false;
    var x=0,i,c;w=w.toLowerCase();
    for(i=0;i<w.length;i++){c=code(w[i]);if(c<0)return false;x=b.kind(x,c);if(!x)return false}
    return !!b.e[x];
  }

  /* ---------- Steine ---------- */
  function wert(z){return z===z.toUpperCase()?WERT[z]:0} /* kleiner Buchstabe auf dem Brett = Joker */
  function misch(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function nachziehen(S,p){while(S.r[p].length<BANK&&S.beutel.length){S.r[p]+=S.beutel.slice(-1);S.beutel=S.beutel.slice(0,-1)}}
  function ohne(bank,steine){
    var a=bank.split(''),i,k;
    for(i=0;i<steine.length;i++){k=a.indexOf(steine[i]);if(k<0)return null;a.splice(k,1)}
    return a.join('');
  }
  function start(n){
    var s=[],z,i,S;
    for(z in ZAHL)for(i=0;i<ZAHL[z];i++)s.push(z);
    S={n:n,b:[],r:[],log:[],beutel:misch(s).join(''),p:[],d:0,leer:0,zz:0,letzt:null,erg:null};
    for(i=0;i<M;i++)S.b.push('');
    for(i=0;i<n;i++){S.r.push('');S.p.push(0);nachziehen(S,i)}
    return S;
  }

  /* ---------- Legen prüfen und zählen ---------- */
  function leer(S){for(var i=0;i<M;i++)if(S.b[i])return false;return true}
  function nein(g,w){return{ok:false,grund:g,punkte:0,woerter:w||[]}}
  /* Steine: [[Feld, Buchstabe groß, Joker 0/1]]. Prüft Form und Wörter, ändert nichts */
  function pruefe(S,steine){
    if(!Array.isArray(steine)||!steine.length||steine.length>BANK)return nein('Lege Steine aufs Brett');
    var neu={},i,f,z,brauch=[];
    for(i=0;i<steine.length;i++){
      var x=steine[i];if(!Array.isArray(x))return nein('Ungültig');
      f=x[0];z=x[1];
      if(typeof f!=='number'||f%1||f<0||f>=M||typeof z!=='string'||z.length!==1||ABC.indexOf(z)<0)return nein('Ungültig');
      if(S.b[f]||neu[f]!==undefined)return nein('Das Feld ist belegt');
      neu[f]=x[2]?z.toLowerCase():z;brauch.push(x[2]?'?':z);
    }
    if(ohne(S.r[S.d],brauch)===null)return nein('Diese Steine hast du nicht');
    var f0=steine[0][0],r0=f0/N|0,c0=f0%N;
    var quer=steine.every(function(s){return (s[0]/N|0)===r0}),hoch=steine.every(function(s){return s[0]%N===c0});
    if(!quer&&!hoch)return nein('Alle Steine in eine Reihe oder Spalte');
    function da(k){return S.b[k]||neu[k]||''}
    var felder=steine.map(function(s){return s[0]}).sort(function(a,b){return a-b});
    var schritt=steine.length>1?(quer?1:N):0;
    if(schritt)for(i=felder[0];i<=felder[felder.length-1];i+=schritt)if(!da(i))return nein('Die Steine brauchen eine Reihe ohne Lücke');
    var erster=leer(S);
    if(erster){
      if(neu[MITTE]===undefined)return nein('Das erste Wort muss über die Mitte');
      if(steine.length<2)return nein('Leg mindestens zwei Steine');
    }else if(!felder.some(function(k){
      var r=k/N|0,c=k%N;
      return r>0&&S.b[k-N]||r<N-1&&S.b[k+N]||c>0&&S.b[k-1]||c<N-1&&S.b[k+1];
    }))return nein('Leg an ein Wort an');
    var woerter=[],gesehen={},summe=0,boese=[];
    function wort(k,d){
      var a=k,r=k/N|0,c=k%N;
      while((d===1?c>0:r>0)&&da(a-d)){a-=d;r=a/N|0;c=a%N}
      var w='',p=0,mal=1,plus=0,liste=[],j=a;
      while(true){
        var z=da(j);if(!z)break;
        var v=wert(z);
        if(neu[j]!==undefined){
          var bo=BONUS[j];
          if(bo===1)v*=2;else if(bo===2)v*=3;else if(bo===3)mal*=2;else if(bo===4)plus+=PRAEMIE;else if(bo===START)plus+=PRAEMIE;
        }
        p+=v;w+=z.toUpperCase();liste.push(j);
        if(d===1?j%N===N-1:j/N>=N-1)break;j+=d;
      }
      if(w.length<2)return;
      var key=d+':'+a;if(gesehen[key])return;gesehen[key]=1;
      var pk=p*mal+plus;woerter.push({w:w,p:pk,felder:liste});summe+=pk;
      if(!steht(w))boese.push(w);
    }
    for(i=0;i<felder.length;i++){wort(felder[i],1);wort(felder[i],N)}
    if(!woerter.length)return nein('Ein Wort braucht zwei Buchstaben');
    if(!liste())return nein('Das Wörterbuch lädt noch',woerter);
    if(boese.length){var e=nein(boese[0]+' steht nicht in der Liste',woerter);e.falsch=boese;return e}
    var alle=steine.length===BANK?ALLE_BONUS:0;
    return{ok:true,grund:'',punkte:summe+alle,woerter:woerter,alle:alle};
  }

  /* ---------- Zug ausführen ---------- */
  /* so viele Züge ohne Wort beenden die Partie; bei leerem Beutel geht es schneller */
  function grenzeLeer(S){return S.n===1?3:S.n*(S.beutel.length?3:2)}
  function schluss(S,leerer){
    var rest=S.r.map(function(r){var s=0,i;for(i=0;i<r.length;i++)s+=WERT[r[i]];return s}),i;
    for(i=0;i<S.n;i++){S.p[i]-=rest[i]}
    if(leerer>=0)for(i=0;i<S.n;i++)if(i!==leerer)S.p[leerer]+=rest[i];
    var beste=Math.max.apply(null,S.p),sieger=S.p.indexOf(beste);
    if(S.n>1&&S.p.lastIndexOf(beste)!==sieger)sieger=-1;
    var text=leerer>=0?'Alle Steine verbaut.':'Niemand kann mehr bauen.';
    S.erg={sieger:sieger,punkte:S.p.slice(),text:S.n===1?S.p[0]+' Punkte mit '+S.zz+' Zügen':text};
  }
  function weiter(S){
    S.zz++;
    if(!S.erg&&(S.leer>=grenzeLeer(S)||S.zz>=GRENZE))schluss(S,-1);
    if(!S.erg)S.d=(S.d+1)%S.n;
  }
  function tue(S,zug){
    if(!zug||typeof zug!=='object'||S.erg)return false;
    var p=S.d,i;
    if(zug.t==='passen'){S.letzt={s:p,art:'passen',felder:[],woerter:[],punkte:0};S.leer++;weiter(S);return true}
    if(zug.t==='tausch'){
      var t=zug.b;
      if(typeof t!=='string'||!t.length||t.length>BANK||t.length>S.beutel.length)return false;
      var rest=ohne(S.r[p],t.split(''));if(rest===null)return false;
      S.r[p]=rest;nachziehen(S,p);
      S.beutel=misch((S.beutel+t).split('')).join('');
      S.letzt={s:p,art:'tausch',felder:[],woerter:[],punkte:0,anz:t.length};S.leer++;weiter(S);return true;
    }
    if(zug.t==='leg'){
      var e=pruefe(S,zug.s);if(!e.ok)return false;
      var brauch=[];
      for(i=0;i<zug.s.length;i++){var x=zug.s[i];S.b[x[0]]=x[2]?x[1].toLowerCase():x[1];brauch.push(x[2]?'?':x[1])}
      S.r[p]=ohne(S.r[p],brauch);S.p[p]+=e.punkte;S.leer=0;
      S.letzt={s:p,art:'leg',felder:zug.s.map(function(x){return x[0]}),woerter:e.woerter.map(function(w){return{w:w.w,p:w.p}}),punkte:e.punkte,alle:e.alle};
      S.log.push({s:p,w:e.woerter[0].w,p:e.punkte});if(S.log.length>6)S.log.shift();
      nachziehen(S,p);
      if(!S.r[p].length){S.zz++;schluss(S,p);return true}
      weiter(S);return true;
    }
    return false;
  }

  /* ---------- Zugsuche: jede Zeile und Spalte, von jedem Anfang aus den Wortbaum entlang ---------- */
  function zeichen(c){return ABC[c]}
  /* je leeres Feld: welche Buchstaben quer zur Richtung d ein gültiges Wort geben (Bitmaske), und die Punkte daraus */
  function querPruefung(S,B,d){
    var maske=new Int32Array(M),summe=new Int16Array(M),hat=new Uint8Array(M),q=d===1?N:1,i,c;
    for(i=0;i<M;i++){
      if(S.b[i])continue;
      var vor=[],nach=[],j,r=i/N|0,k=i%N,pos=q===N?r:k;
      for(j=1;pos-j>=0&&S.b[i-j*q];j++)vor.unshift(S.b[i-j*q]);
      for(j=1;pos+j<N&&S.b[i+j*q];j++)nach.push(S.b[i+j*q]);
      if(!vor.length&&!nach.length){maske[i]=-1;continue}
      var s=0,x=0,m=0;
      vor.concat(nach).forEach(function(z){s+=wert(z)});
      for(j=0;j<vor.length&&x>=0;j++){x=B.kind(x,code(vor[j].toLowerCase()));if(!x)x=-1}
      if(x>=0)for(c=B.k[x];c;c=B.w[c]){
        var y=c;
        for(j=0;j<nach.length&&y;j++)y=B.kind(y,code(nach[j].toLowerCase()));
        if(y&&B.e[y])m|=1<<B.l[c];
      }
      maske[i]=m;summe[i]=s;hat[i]=1;
    }
    return{maske:maske,summe:summe,hat:hat};
  }
  /* gibt je gefundenem Zug auf(steine, punkte, restbank). bis = Zeit, ab der abgebrochen wird */
  function suche(S,bank,B,bis,auf){
    var habe=new Int8Array(30),i,erster=leer(S),einzeln={};
    for(i=0;i<bank.length;i++)habe[bank[i]==='?'?29:ABC.indexOf(bank[i])]++;
    var anker=new Uint8Array(M);
    for(i=0;i<M;i++){
      if(S.b[i])continue;var r=i/N|0,c=i%N;
      if(erster?i===MITTE:(r>0&&S.b[i-N]||r<N-1&&S.b[i+N]||c>0&&S.b[i-1]||c<N-1&&S.b[i+1]))anker[i]=1;
    }
    var linien=[],d,l;
    for(d=0;d<2;d++)for(l=0;l<N;l++)linien.push([d?N:1,l]);
    if(erster)linien=[[1,6],[N,6]];
    misch(linien);
    var qp={};qp[1]=querPruefung(S,B,1);qp[N]=querPruefung(S,B,N);
    var steine=[],rest=bank.length;
    for(var li=0;li<linien.length;li++){
      var dd=linien[li][0],q=dd===1?N:1,anfang=linien[li][1]*q,m=qp[dd].maske,qs=qp[dd].summe,qh=qp[dd].hat;
      for(var st=0;st<N;st++){
        if(bis&&Date.now()>bis)return;
        if(st>0&&S.b[anfang+(st-1)*dd])continue;
        /* lohnt sich nur, wenn ein Anker in Reichweite ist */
        var frei=0,nah=false,k;
        for(k=st;k<N;k++){var f=anfang+k*dd;if(anker[f]){nah=true;break}if(S.b[f]){break}if(++frei>=bank.length)break}
        if(!nah)continue;
        (function(dd,anfang,m,qs,qh){
          function gang(pos,knoten,sum,mal,plus,quer,beruehrt,laenge){
            var f=anfang+pos*dd;
            if(pos<N&&S.b[f]){
              var c=B.kind(knoten,code(S.b[f].toLowerCase()));
              if(c)gang(pos+1,c,sum+wert(S.b[f]),mal,plus,quer,true,laenge+1);
              return;
            }
            if(steine.length&&beruehrt&&laenge>=2&&B.e[knoten]&&!(erster&&steine.length<2)){
              var pk=sum*mal+plus+quer+(steine.length===BANK?ALLE_BONUS:0);
              var nimm=true;
              if(steine.length===1){var s0=steine[0],key=s0[0]+s0[1]+s0[2];if(einzeln[key])nimm=false;einzeln[key]=1}
              if(nimm)auf(steine,pk,habe);
            }
            if(pos>=N||!rest)return;
            var erlaubt=m[f],bo=BONUS[f],hatQ=qh[f],a=anker[f];
            for(var c=B.k[knoten];c;c=B.w[c]){
              var bu=B.l[c];
              if(!(erlaubt&(1<<bu)))continue;
              for(var joker=0;joker<2;joker++){
                var fach=joker?29:bu;if(!habe[fach])continue;
                if(joker&&habe[bu])continue; /* echten Stein nehmen, Joker sparen */
                var z=ABC[bu],v=joker?0:WERT[z];
                var v2=bo===1?v*2:bo===2?v*3:v,wm=bo===3?2:1,pr=bo===4||bo===START?PRAEMIE:0;
                habe[fach]--;rest--;steine.push([f,z,joker]);
                gang(pos+1,c,sum+v2,mal*wm,plus+pr,quer+(hatQ?(qs[f]+v2)*wm+pr:0),beruehrt||!!a,laenge+1);
                steine.pop();rest++;habe[fach]++;
              }
            }
          }
          gang(st,0,0,1,0,0,false,0);
        })(dd,anfang,m,qs,qh);
      }
    }
  }
  function kopie(st){return st.map(function(x){return x.slice()})}
  /* alle Legezüge (gedeckelt, damit der Speicher reicht), dazu Tauschen und Passen */
  function zuege(S){
    if(S.erg)return[];
    var l=[],B=liste();
    if(B)suche(S,S.r[S.d],B,0,function(st,pk){if(l.length<20000)l.push({t:'leg',s:kopie(st)})});
    var b=S.r[S.d];
    if(b.length&&S.beutel.length){
      var i,seen={};
      for(i=0;i<b.length;i++)if(!seen[b[i]]){seen[b[i]]=1;l.push({t:'tausch',b:b[i]})}
      if(b.length<=S.beutel.length)l.push({t:'tausch',b:b});
    }
    l.push({t:'passen'});
    return l;
  }

  /* ---------- Computer ---------- */
  var VOKAL='AEIOUÄÖÜ';
  /* wie gut sind die Steine, die liegen bleiben? */
  function bleibt(habe){
    var w=0,n=0,v=0,i;
    for(i=0;i<30;i++){
      var k=habe[i];if(!k)continue;n+=k;
      if(i===29){w+=16*k;continue}
      var z=ABC[i];if(VOKAL.indexOf(z)>=0)v+=k;
      w+=k*({S:4,E:2,N:1.5,R:1.5,T:1,C:0,H:.5,L:.5,A:.5,I:0,Q:-7,X:-3,Y:-3,J:-2,V:-2,'Ö':-3,'Ü':-2,'Ä':-2}[z]||0);
      if(k>1)w-=(k-1)*(z==='E'?1.5:3.5);
    }
    if(n)w-=Math.abs(v-n*.4)*2.2;
    return w;
  }
  /* Öffnet der Zug ein Wort-doppelt- oder Dreifachfeld für den Nächsten? */
  function risiko(S,st){
    var r=0,i,j,neu={};
    for(i=0;i<st.length;i++)neu[st[i][0]]=1;
    for(j=0;j<M;j++){
      var bo=BONUS[j];if((bo!==3&&bo!==2)||S.b[j]||neu[j])continue;
      var z=j/N|0,s=j%N;
      for(i=0;i<st.length;i++){
        var f=st[i][0],a=f/N|0,c=f%N,ab=Math.abs(a-z)+Math.abs(c-s);
        if((a===z||c===s)&&ab<=3){r+=bo===3?(ab===1?4:2.5):1.5;break}
      }
    }
    return r;
  }
  function tauschZug(S,behalten){
    var b=S.r[S.d].split(''),weg='',gut={'?':2,E:2,N:1,R:1,S:1,T:1,A:1},hat={},v=0;
    b.forEach(function(z){
      var h=hat[z]||0;
      if(z==='?'||(behalten&&h<(gut[z]||0)&&!(VOKAL.indexOf(z)>=0&&v>=3))){hat[z]=h+1;if(VOKAL.indexOf(z)>=0)v++}
      else weg+=z;
    });
    weg=weg.slice(0,S.beutel.length);
    return weg?{t:'tausch',b:weg}:{t:'passen'};
  }
  function bot(S,stufe,ms){
    var bank=S.r[S.d],bis=Date.now()+Math.max(30,(ms||90))*(stufe===3?1:.8);
    var B=stufe===1?leichtBaum():liste();
    if(!B)return{t:'passen'};
    var beste=[],gr=stufe===3?40:stufe===2?60:200,ende=!S.beutel.length;
    function halte(st,pk,note){
      if(beste.length<gr){beste.push({s:kopie(st),p:pk,n:note});if(beste.length===gr)beste.sort(function(a,b){return b.n-a.n})}
      else if(note>beste[gr-1].n){var i=gr-1;while(i&&beste[i-1].n<note)i--;beste.splice(i,0,{s:kopie(st),p:pk,n:note});beste.pop()}
    }
    var anzahl=0;
    suche(S,bank,B,bis,function(st,pk,habe){
      if(stufe===2&&st.length>6)return;
      anzahl++;
      if(stufe===1){ /* zufällige Auswahl über alles Gefundene */
        if(beste.length<gr)beste.push({s:kopie(st),p:pk});
        else{var j=Math.floor(Math.random()*anzahl);if(j<gr)beste[j]={s:kopie(st),p:pk}}
        return;
      }
      var n=pk;
      if(stufe===3){
        var wenig=bank.length-st.length;
        if(ende){n=pk+st.reduce(function(a,x){return a+(x[2]?0:WERT[x[1]])},0)*1.2+(wenig?0:40)}
        else n=pk+bleibt(habe)*(S.beutel.length<8?.4:1);
      }
      halte(st,pk,n);
    });
    if(stufe===3&&!ende)beste.forEach(function(x){x.n-=risiko(S,x.s)}),beste.sort(function(a,b){return b.n-a.n});
    else if(stufe!==1)beste.sort(function(a,b){return b.n-a.n});
    var kannTausch=bank.length&&S.beutel.length>=1&&S.leer<Math.min(2,grenzeLeer(S)-1);
    if(!beste.length)return S.beutel.length&&S.leer<grenzeLeer(S)-1?tauschZug(S,stufe>1):{t:'passen'};
    var w;
    if(stufe===1){
      beste.sort(function(a,b){return a.p-b.p});
      w=beste[Math.floor(beste.length*(.15+Math.random()*.55))];
    }else if(stufe===2){
      w=beste[Math.min(beste.length-1,6+Math.floor(Math.random()*24))];
    }else{
      w=beste[0];
      if(kannTausch&&w.p<13&&S.beutel.length>=8&&bank.indexOf('?')<0){var t=tauschZug(S,true);if(t.t==='tausch'&&t.b.length>=3)return t}
    }
    return{t:'leg',s:w.s};
  }
  return{
    min:1,max:4,standard:2,
    N:N,MITTE:MITTE,BANK:BANK,BONUS:BONUS,PRAEMIE:PRAEMIE,ALLE_BONUS:ALLE_BONUS,WERT:WERT,ZAHL:ZAHL,
    start:start,dran:function(S){return S.d},zuege:zuege,tue:tue,pruefe:pruefe,bot:bot,
    ende:function(S){return S.erg},
    steht:function(w){return steht(w)},
    bereit:function(){return !!roh()},
    /* Wortbaum schon beim Laden bauen, damit der erste Zug nicht ruckelt */
    waerme:function(){liste()}
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
