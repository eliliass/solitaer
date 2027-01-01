/* Wortsuche: versteckte Wörter zu einem Thema finden */
var Wortsuche=(function(){
var T={
'Tiere':'HUND KATZE PFERD KUH SCHAF ZIEGE ESEL HASE IGEL DACHS FUCHS WOLF BÄR LUCHS REH HIRSCH MARDER BIBER OTTER DELFIN ROBBE WAL TIGER LÖWE GIRAFFE ZEBRA KAMEL PANDA KOALA AFFE GORILLA NASHORN',
'Vögel':'AMSEL DROSSEL FINK STAR MEISE SPATZ TAUBE KRÄHE ELSTER SPECHT EULE ADLER FALKE BUSSARD STORCH REIHER SCHWAN ENTE GANS MÖWE PINGUIN PAPAGEI KUCKUCK LERCHE',
'Obst':'APFEL BIRNE BANANE KIRSCHE PFLAUME TRAUBE MELONE KIWI MANGO ANANAS ZITRONE ORANGE PFIRSICH APRIKOSE HIMBEERE ERDBEERE FEIGE DATTEL PAPAYA LIMETTE QUITTE',
'Gemüse':'TOMATE GURKE PAPRIKA KAROTTE ZWIEBEL LAUCH SPINAT SALAT KOHL BROKKOLI ERBSE BOHNE KÜRBIS SELLERIE RADIESCHEN SPARGEL FENCHEL AUBERGINE ZUCCHINI MAIS RETTICH',
'Länder':'SPANIEN ITALIEN POLEN ÖSTERREICH SCHWEIZ NORWEGEN SCHWEDEN IRLAND ISLAND TÜRKEI SYRIEN ÄGYPTEN MAROKKO KENIA INDIEN CHINA JAPAN KANADA MEXIKO PERU CHILE KUBA',
'Hauptstädte':'BERLIN PARIS LONDON MADRID ROM WIEN BERN PRAG WARSCHAU OSLO ATHEN KAIRO TOKIO PEKING MOSKAU LISSABON DUBLIN HELSINKI ANKARA DAMASKUS',
'Deutsche Städte':'MAGDEBURG HAMBURG MÜNCHEN KÖLN LEIPZIG DRESDEN BREMEN HANNOVER STUTTGART DORTMUND ESSEN HALLE ERFURT ROSTOCK KIEL MAINZ POTSDAM KASSEL ULM TRIER AACHEN',
'Berufe':'ARZT LEHRER BÄCKER KOCH MALER TISCHLER MAURER PILOT RICHTER ANWALT GÄRTNER FRISEUR METZGER SCHNEIDER KELLNER MECHANIKER FÖRSTER BAUER ARCHITEKT',
'Schule':'TAFEL KREIDE HEFT BUCH STIFT LINEAL ZIRKEL PAUSE LEHRER KLASSE ZEUGNIS NOTE AUFGABE RANZEN SCHWAMM FÜLLER MATHE DEUTSCH KUNST SPORT MUSIK PHYSIK CHEMIE',
'Sport':'FUSSBALL TENNIS HOCKEY TURNEN BOXEN JUDO RUDERN SEGELN REITEN SCHWIMMEN HANDBALL GOLF FECHTEN RADFAHREN KLETTERN BADMINTON RINGEN SURFEN',
'Küche':'TOPF PFANNE MESSER GABEL LÖFFEL TELLER TASSE SCHÜSSEL HERD OFEN KÜHLSCHRANK SIEB REIBE KELLE MIXER TOASTER WASSERKOCHER BRETT',
'Möbel':'TISCH STUHL SOFA BETT SCHRANK REGAL SESSEL HOCKER KOMMODE LAMPE TEPPICH SPIEGEL BANK VITRINE TRUHE SCHREIBTISCH GARDEROBE',
'Kleidung':'HEMD HOSE JACKE MANTEL SCHAL MÜTZE HUT SOCKE SCHUH STIEFEL KLEID ROCK BLUSE PULLOVER GÜRTEL KRAWATTE HANDSCHUH WESTE SANDALE',
'Körper':'KOPF HALS ARM BEIN HAND FUSS KNIE NASE OHR AUGE MUND ZAHN FINGER SCHULTER RÜCKEN BAUCH ELLBOGEN FERSE STIRN WANGE DAUMEN',
'Wetter':'REGEN SONNE WOLKE SCHNEE HAGEL STURM NEBEL BLITZ DONNER GEWITTER FROST WIND ORKAN HITZE KÄLTE TAUWETTER REGENBOGEN',
'Weltall':'SONNE MOND ERDE MARS VENUS MERKUR JUPITER SATURN URANUS NEPTUN KOMET RAKETE PLANET GALAXIE SATELLIT ASTRONAUT STERN METEOR ORBIT',
'Reise':'KOFFER FLUGHAFEN ZUG BAHNHOF HOTEL STRAND REISEPASS KARTE URLAUB KAMERA TICKET FÄHRE AUTOBAHN RUCKSACK ZELT CAMPING KOMPASS',
'Verkehr':'AUTO BUS BAHN FAHRRAD MOTORRAD ROLLER AMPEL STRASSE TUNNEL BRÜCKE KREUZUNG STAU TAXI TRAKTOR LASTWAGEN SCHIFF FLUGZEUG TRAM',
'Musik':'GITARRE KLAVIER GEIGE FLÖTE TROMPETE TROMMEL HARFE ORGEL CELLO BASS NOTE TAKT CHOR LIED KONZERT OUD MELODIE REFRAIN RHYTHMUS',
'Farben':'ROT BLAU GRÜN GELB SCHWARZ GRAU BRAUN ROSA LILA ORANGE TÜRKIS SILBER GOLD BEIGE VIOLETT PURPUR OLIV INDIGO MAGENTA',
'Wald':'BAUM EICHE BUCHE TANNE FICHTE KIEFER BIRKE AHORN MOOS PILZ FARN WURZEL LAUB AST RINDE LICHTUNG JÄGER HOCHSITZ BEERE',
'Garten':'ROSE TULPE NELKE HECKE RASEN ZAUN BEET SCHAUFEL RECHEN SPATEN KOMPOST TEICH LAUBE BLUME UNKRAUT GIESSKANNE SAMEN DÜNGER',
'Frühstück':'BROT BRÖTCHEN BUTTER KÄSE WURST HONIG MARMELADE MILCH KAFFEE TEE MÜSLI JOGHURT QUARK TOAST RÜHREI CROISSANT SAFT KAKAO',
'Süßes':'SCHOKOLADE BONBON KEKS KUCHEN TORTE WAFFEL EIS PUDDING LAKRITZ GUMMIBÄR PRALINE NOUGAT KARAMELL MUFFIN DONUT MARZIPAN BAKLAVA',
'Meer':'WELLE STRAND MUSCHEL KRABBE HAI QUALLE SEESTERN ANKER HAFEN INSEL KORALLE TAUCHER LEUCHTTURM FISCH SEGEL DÜNE EBBE FLUT',
'Werkzeug':'HAMMER ZANGE SÄGE BOHRER SCHRAUBE NAGEL FEILE HOBEL PINSEL LEITER MEISSEL AXT SPACHTEL ZOLLSTOCK WASSERWAAGE DÜBEL',
'Computer':'MAUS TASTATUR BILDSCHIRM DRUCKER SPEICHER INTERNET PASSWORT PROGRAMM KABEL DATEI ORDNER SERVER BROWSER LAPTOP VIRUS PIXEL',
'Gefühle':'FREUDE TRAUER WUT ANGST LIEBE STOLZ NEID MUT HOFFNUNG GLÜCK SCHAM EKEL SEHNSUCHT RUHE ZORN STAUNEN VERTRAUEN',
'Spiele':'SCHACH DAME MÜHLE HALMA SKAT UNO KNIFFEL DOMINO POKER TAWLA MONOPOLY ROMMÉ SOLITÄR MEMORY PUZZLE WÜRFEL SUDOKU'.replace('ROMMÉ','MIKADO'),
'Märchen':'HEXE PRINZ KÖNIG DRACHE RIESE ZWERG FEE SCHLOSS KRONE ZAUBERER FROSCH APFEL SPIEGEL TURM WOLF STIEFMUTTER SPINDEL SCHATZ'
};
var N=Object.keys(T),D=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]];
function groesse(n){return!n?[9,11,10,4]:n<=10?[6,7,5,2]:n<=30?[7,8,6,2]:n<=60?[8,9,8,2]:n<=100?[8,10,9,4]:n<=150?[9,11,10,4]:n<=200?[9,12,12,8]:n<=250?[10,13,13,8]:[11,14,15,8]}
function neu(n,z,e){
  var g=groesse(n),b=g[0],h=g[1],th=N[n?((e||n)*7+Math.floor((e||n)/30))%N.length:Math.floor(z()*N.length)],alle=T[th].split(' ').filter(function(w){return w.length<=Math.max(b,h)});
  for(var v=0;;v++){
    var l=alle.slice();for(var i=l.length-1;i>0;i--){var j=Math.floor(z()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}
    /* kein Wort, das in einem anderen steckt */
    var wl=[];l.forEach(function(w){if(wl.length<g[2]&&!wl.some(function(u){return u.indexOf(w)>=0||w.indexOf(u)>=0||um(u).indexOf(w)>=0||w.indexOf(um(u))>=0}))wl.push(w)});
    wl.sort(function(a,c){return c.length-a.length});var f=new Array(b*h).fill(''),P=[],ok=wl.every(function(w){var best=null;for(var k=0;k<160;k++){var d=D[Math.floor(z()*g[3])],x=Math.floor(z()*b),y=Math.floor(z()*h),ex=x+d[0]*(w.length-1),ey=y+d[1]*(w.length-1);if(ex<0||ey<0||ex>=b||ey>=h)continue;var s=0,gut=true;for(var q=0;q<w.length;q++){var c=f[(y+d[1]*q)*b+x+d[0]*q];if(c&&c!==w[q]){gut=false;break}if(c)s++}if(gut&&(!best||s>best.s)){best={s:s,a:y*b+x,e:ey*b+ex,d:d};if(s||k>40)break}}
      if(!best)return false;for(q=0;q<w.length;q++)f[best.a+q*(best.d[0]+best.d[1]*b)]=w[q];P.push({w:w,a:best.a,e:best.e});return true});
    if(!ok)continue;var A='EEENNIRSTAHDULCGMOBWFKZ';
    for(var r=0;r<20;r++){var voll=f.map(function(c){return c||A[Math.floor(z()*A.length)]});if(wl.every(function(w){return zahl(voll,b,h,w)===1}))return{b:b,h:h,f:voll,P:P.sort(function(a,c){return a.w<c.w?-1:1}),th:th}}
  }
}
function um(w){return w.split('').reverse().join('')}
/* wie oft steht das Wort im Feld? Es darf nur einmal sein */
function zahl(f,b,h,w){var n=0;f.forEach(function(c,i){if(c!==w[0])return;var x=i%b,y=Math.floor(i/b);D.forEach(function(d){for(var q=1;q<w.length;q++){var u=x+d[0]*q,v=y+d[1]*q;if(u<0||v<0||u>=b||v>=h||f[v*b+u]!==w[q])return}n++})});return w===um(w)?n/2:n}
return{neu:neu,zahl:zahl,T:T,N:N,groesse:groesse};
})();
if(typeof module!=='undefined')module.exports=Wortsuche;else(function(){
var R=Raetsel,G=R.G,X=Wortsuche,Z=30,BA,spur,von=-1,jetzt=-1,BU=[],erst=-1;
document.head.insertAdjacentHTML('beforeend','<style>.wl{display:flex;flex-wrap:wrap;justify-content:center;gap:5px 6px;max-height:136px;overflow:auto;touch-action:pan-y}.wl span{font-size:13px;font-weight:700;letter-spacing:.01em;padding:4px 8px;border-radius:10px;background:#0004;transition:background-color .3s,color .3s}.wl .da{color:#2a1a10;text-decoration:line-through;text-decoration-thickness:2px}</style>');
function m(i){return[i%G.p.b*Z+23,Math.floor(i/G.p.b)*Z+23]}
function band(a,e,f,o){var p=m(a),q=m(e);return'<path d="M'+p.join(' ')+'L'+q.join(' ')+(a===e?'h.01':'')+'" stroke="'+f+'" stroke-opacity="'+(o||1)+'" stroke-width="23" stroke-linecap="round"/>'}
function feld(x,y){var p=G.p;return Math.max(0,Math.min(p.h-1,Math.floor((y-8)/Z)))*p.b+Math.max(0,Math.min(p.b-1,Math.floor((x-8)/Z)))}
/* auf die nächste der acht Richtungen einrasten */
function rast(a,x,y){var p=G.p,ax=a%p.b,ay=Math.floor(a/p.b),q=m(a),dx=x-q[0],dy=y-q[1],w=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),cx=Math.round(Math.cos(w*Math.PI/4)),cy=Math.round(Math.sin(w*Math.PI/4)),l=Math.round(Math.max(Math.abs(dx),Math.abs(dy))/Z);while(l>0){var u=ax+cx*l,v=ay+cy*l;if(u>=0&&v>=0&&u<p.b&&v<p.h)return v*p.b+u;l--}return a}
R.level({id:'wortsuche',name:'Wortsuche',satz:'Finde alle versteckten Wörter. Später stehen sie auch schräg und rückwärts.',ohneZurueck:true,ohneVorn:true,
  neu:function(n,z){return X.neu(R.schwer(n),z,n)},groesse:function(n){return X.neu(R.schwer(n),R.saat('wortsuche'+n),n).th},start:function(){return{g:[]}},
  bau:function(p){
    var B=p.b*Z,H=p.h*Z;von=erst=-1;G.svg(B+16,H+18,2);G.fest.innerHTML=G.rahmen(8,8,B,H);BA=G.el('');spur=G.el('');
    G.el(p.f.map(function(c,i){var q=m(i);return G.tx(q[0],q[1]+.5,c,18,'#2a2f45')}).join(''));
    G.pult.innerHTML='<div class="wl">'+p.P.map(function(w){return'<span>'+w.w+'</span>'}).join('')+'</div>';
    G.finger({runter:function(x,y){if(x<0||y<0||x>B+16||y>H+16)return false;von=jetzt=feld(x,y);spur.innerHTML=band(von,von,'#f5bd1f',.75)},
      zieh:function(x,y){if(von<0)return;var j=rast(von,x,y);if(j!==jetzt){jetzt=j;spur.innerHTML=band(von,j,'#f5bd1f',.75);Ton.spiel('tick',{laut:.12})}},
      hoch:function(){var a=von,e=jetzt;von=-1;if(a<0)return;/* antippen: erst das eine Ende, dann das andere */if(a===e){if(erst>=0&&erst!==a){a=erst;erst=-1;spur.innerHTML=band(a,e,'#f5bd1f',.75)}else{erst=erst===a?-1:a;spur.innerHTML=erst<0?'':band(a,a,'#f5bd1f',.75);return}}else erst=-1;var k=-1;p.P.forEach(function(w,i){if((w.a===a&&w.e===e||w.a===e&&w.e===a)&&!G.st.g.some(function(g){return g===i}))k=i});
        if(k<0){if(a!==e)R.bewege(spur,[{opacity:1},{opacity:0}],250);setTimeout(function(){if(von<0)spur.innerHTML=''},R.RM||a===e?0:230);return}spur.innerHTML='';Ton.spiel('gut',{laut:.6});R.brumm(15);G.zug(function(s){s.g.push(k)})}})},
  male:function(st,p){BA.innerHTML=st.g.map(function(k){return band(p.P[k].a,p.P[k].e,R.ZART[k%12],.95)}).join('');[].forEach.call(G.pult.querySelectorAll('.wl span'),function(s,i){var d=st.g.indexOf(i)>=0;s.className=d?'da':'';s.style.background=d?R.ZART[i%12]:''})},
  fertig:function(p,st){return st.g.length===p.P.length},
  info:function(st,p){return[['Thema',p.th],['Wörter',st.g.length+'/'+p.P.length]]},werte:function(){return[]},
  tipp:function(p,st){for(var i=0;i<p.P.length;i++)if(st.g.indexOf(i)<0){var w=p.P[i],q=m(w.a);R.sage(w.w+' fängt hier an');spur.innerHTML='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="12.500" fill="#f5bd1f" fill-opacity=".8"/>';R.bewege(spur,[{opacity:1},{opacity:.2},{opacity:1},{opacity:.2},{opacity:1},{opacity:0}],2200);setTimeout(function(){if(von<0)spur.innerHTML=''},2150);return}}
});
})();
