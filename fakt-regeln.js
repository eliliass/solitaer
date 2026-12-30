/* Fake or Fakt: reine Spiellogik. Phasen: frage, loesung, ende */
var _f=typeof require!=='undefined'?require('./fakt-fragen.js'):{FAKTEN:FAKTEN,TAB:TAB};
function zufall(n){return Math.floor(Math.random()*n)}
/* ---------- Was schon dran war: bleibt auf dem Gerät, egal in welchem Raum. Älteste zuerst ---------- */
var _war=null;
function gesehen(){if(!_war){try{_war=JSON.parse(localStorage.getItem('fakt_war')||'[]')}catch(e){_war=[]}if(!Array.isArray(_war))_war=[]}return _war}
function merken(k){var w=gesehen(),i=w.indexOf(k);if(i>=0)w.splice(i,1);w.push(k);if(w.length>6000)w.splice(0,w.length-6000);try{localStorage.setItem('fakt_war',JSON.stringify(w))}catch(e){}}
function kurz(s){var h=5381;for(var i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return h.toString(36)}
/* ---------- Vergleiche aus den Tabellen ---------- */
function gross(s){return s[0].toUpperCase()+s.slice(1)}
function tsd(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function komma(n){return String(n).replace('.',',')}
function rundZahl(n){var p=Math.pow(10,Math.max(0,Math.floor(Math.log(n)/Math.LN10)-2));return Math.round(n/p)*p}
/* Länder in den verschiedenen Fällen: der Irak, im Irak, an den Irak, des Irak */
function ohne(l){return l[0].replace(/^(der|die) /,'')}
function des(l){return /^der /.test(l[0])?'des '+ohne(l):/^die /.test(l[0])?'der '+ohne(l):'von '+l[0]}
function im(l){return /^der /.test(l[0])?'im '+ohne(l):/^die /.test(l[0])?(l[8]?'in den '+ohne(l).replace(/(lande|ate)$/,'$1n'):'in der '+ohne(l)):'in '+l[0]}
function an(l){return /^der /.test(l[0])?'den '+ohne(l):l[0]}
function km(a,b){var r=Math.PI/180,x=Math.sin((b[1]-a[1])*r/2),y=Math.sin((b[2]-a[2])*r/2),h=x*x+Math.cos(a[1]*r)*Math.cos(b[1]*r)*y*y;return 12742*Math.asin(Math.sqrt(h))}
/* a hat den größeren Wert. Soll der Satz falsch sein, werden die beiden vertauscht */
function paar(name,liste,wert,ok,satz,warum){
  return{alle:function(){var r=[];liste.forEach(function(a,i){liste.forEach(function(b,j){if(i!==j&&ok(wert(a),wert(b)))r.push([a,b])})});return r},
    frage:function(p,w){var a=p[0],b=p[1];return{k:name+a[0]+'|'+b[0],t:satz(w?a:b,w?b:a),e:warum(w?a:b,w?b:a)}}};
}
function mal(u,o){return function(x,y){return x/y>=u&&x/y<=o}}
function zwei(e,wie){return function(a,b){return gross(a[0])+': '+wie(a[1])+', '+b[0]+': '+wie(b[1])+(e?' '+e:'')+'.'}}
function ist(a){return a[2]===1?' sind ':' ist '}
var KEINHAUPT=['Sri Lanka','Bolivien','der Jemen','Indonesien'];
var VORLAGEN=(function(){
  var B=_f.TAB,L=B.land,md=B.stadt[0],V={};
  function eins(a){return a[1]}
  function einzel(name,liste,f){return{alle:function(){return liste},frage:function(x,w){var r=f(x,w);return{k:name+x[0],t:r[0],e:r[1]}}}}
  function anderer(l,x,f){var a;do{a=l[zufall(l.length)]}while(a===x||(f&&!f(a)));return a}
  V.haupt=einzel('H',L.filter(function(l){return KEINHAUPT.indexOf(l[0])<0}),function(l,w){var f=l[9]||anderer(L,l,function(a){return a[4]===l[4]})[1];return['Die Hauptstadt '+des(l)+' ist '+(w?l[1]:f)+'.',w?(l[9]?l[9]+' ist oft bekannter.':gross(im(l))+' leben rund '+komma(l[2])+' Millionen Menschen.'):'Es ist '+l[1]+'.']});
  V.flaeche=paar('A',L,function(l){return l[3]},mal(1.25,5),function(a,b){return gross(a[0])+(a[8]?' sind':' ist')+' größer als '+b[0]+'.'},function(a,b){return gross(a[0])+': rund '+tsd(rundZahl(a[3]))+', '+b[0]+': rund '+tsd(rundZahl(b[3]))+' Quadratkilometer.'});
  V.leute=paar('P',L,function(l){return l[2]},mal(1.35,4),function(a,b){return gross(im(a))+' leben mehr Menschen als '+im(b)+'.'},function(a,b){return gross(a[0])+': rund '+komma(a[2])+', '+b[0]+': rund '+komma(b[2])+' Millionen.'});
  /* falsche Nachbarn sind immer Nachbarn vom Nachbarn, sonst wäre es zu leicht */
  V.nachbar={alle:function(){var r=[];L.forEach(function(a,i){if(a[5].length)L.forEach(function(b,j){if(i<j&&a[5].indexOf(j)>=0)r.push([a,b,1]);else if(i!==j&&a[4]===b[4]&&a[5].indexOf(j)<0&&b[5].indexOf(i)<0&&a[5].some(function(n){return L[n][5].indexOf(j)>=0}))r.push([a,b,0])})});return r},
    frage:function(p){var a=p[0],b=p[1],n=a[5].map(function(x){return L[x][0]}),e;if(p[2]){n.splice(n.indexOf(b[0]),1);n.unshift(b[0])}n=n.slice(0,5);e=n.length>1?n.slice(0,-1).join(', ')+' und '+n[n.length-1]:n[0];return{k:'G'+a[0]+'|'+b[0],w:!!p[2],t:gross(a[0])+(a[8]?' grenzen':' grenzt')+' an '+an(b)+'.',e:'Nachbarn sind zum Beispiel '+e+'.'}}};
  V.meer=einzel('M',L.filter(function(l){return !/Kasachstan|Usbekistan/.test(l[0])}),function(l,w){var k=!!l[7]===w;return[gross(l[0])+(l[8]?' haben ':' hat ')+(k?'keinen Zugang':'Zugang')+' zum Meer.',l[7]?'Ringsum liegen nur andere Länder.':gross(l[0])+(l[8]?' liegen':' liegt')+' direkt an der Küste.']});
  V.jahr=paar('J',B.jahr,eins,function(x,y){return y-x>=2&&y-x<=45},function(a,b){return gross(a[0])+ist(a)+'älter als '+b[0]+'.'},zwei('',String));
  V.bau=paar('B',B.bau,eins,mal(1.08,3),function(a,b){return gross(a[0])+ist(a)+'höher als '+b[0]+'.'},zwei('Meter',tsd));
  V.berg=paar('E',B.berg,eins,mal(1.06,3),function(a,b){return gross(a[0])+' ist höher als '+b[0]+'.'},zwei('Meter',tsd));
  V.fluss=paar('F',B.fluss,eins,mal(1.12,4),function(a,b){return gross(a[0])+' ist länger als '+b[0]+'.'},zwei('Kilometer',function(n){return 'rund '+tsd(n)}));
  V.kugel=paar('U',B.kugel,eins,mal(1.08,5),function(a,b){return gross(a[0])+' ist größer als '+b[0]+'.'},zwei('Kilometer Durchmesser',function(n){return tsd(rundZahl(n))}));
  V.tempo=paar('S',B.tempo,eins,mal(1.2,3.5),function(a,b){return gross(a[0])+' ist an Land schneller als '+b[0]+'.'},zwei('km/h Spitze',function(n){return 'rund '+komma(n)}));
  V.gewicht=paar('K',B.gewicht,eins,mal(1.5,8),function(a,b){return gross(a[0])+' wiegt normalerweise mehr als '+b[0]+'.'},zwei('',function(n){return 'rund '+(n>=1?(n>=1000?tsd(n):komma(n))+' Kilo':Math.round(n*1000)+' Gramm')}));
  V.alter=paar('R',B.alter,eins,mal(1.25,5),function(a,b){return 'Beim Altersrekord schlägt '+a[0]+' '+b[0]+'.'},zwei('Jahre',function(n){return 'rund '+komma(n)}));
  V.nord=paar('N',B.stadt,eins,function(x,y){return x-y>=.9&&x-y<=9},function(a,b){return a[0]+' liegt weiter nördlich als '+b[0]+'.'},zwei('',function(n){return komma(Math.abs(Math.round(n*10)/10))+' Grad '+(n<0?'Süd':'Nord')}));
  V.weit=paar('W',B.stadt.slice(1),function(s){return km(md,s)},mal(1.07,1.7),function(a,b){return 'Von Magdeburg aus ist '+a[0]+' weiter weg als '+b[0]+'.'},function(a,b){return a[0]+': rund '+tsd(rundZahl(km(md,a)))+', '+b[0]+': rund '+tsd(rundZahl(km(md,b)))+' Kilometer Luftlinie.'});
  V.kenn=einzel('Z',B.kenn,function(x,w){var s=w?x[1]:anderer(B.kenn,x,function(a){return a[1][0]===x[0][0]||Math.random()<.05})[1];return['Das Autokennzeichen '+x[0]+' steht für '+s+'.',x[0]+' steht für '+x[1]+'.']});
  V.elem=einzel('C',B.elem,function(x,w){var s=w?x[1]:anderer(B.elem,x,function(a){return a[1][0]===x[0][0]||a[1][0]===x[1][0]||Math.random()<.05})[1];return['Das chemische Zeichen für '+x[0]+' ist '+s+'.',x[0]+' hat das Zeichen '+x[1]+'.']});
  /* Tabelle mit fester Zuordnung: [Name, richtiger Wert], falsch ist ein Wert aus derselben Tabelle */
  function zuordnung(name,l,satz,klar,f){return einzel(name,l,function(x,w){var s=w?x[1]:anderer(l,x,function(a){return a[1]!==x[1]&&(!f||f(a,x))})[1];return[satz(x,s),klar(x,w)]})}
  function nah(n){return function(a,b){return Math.abs(a[0]-b[0])<=n}}
  function aus(l){return l.replace(/^die (Niederlande)$/,'den $1n').replace(/^die USA$/,'den USA').replace(/^die /,'der ')}
  V.gericht=zuordnung('g',B.gericht,function(x,s){return 'Das Gericht '+x[0]+' kommt aus '+aus(s)+'.'},function(x,w){return x[0]+' kommt aus '+aus(x[1])+'.'});
  V.zucker=paar('z',B.zucker,eins,mal(1.3,6),function(a,b){return 'In '+a[0]+' steckt mehr Zucker als in '+b[0]+'.'},function(a,b){return gross(a[0])+': rund '+komma(a[1])+', '+b[0]+': rund '+komma(b[1])+' Gramm pro 100 Gramm.'});
  function sieger(w){return gross(w.replace('+',''))+(/\+$/.test(w)?' wurden':' wurde')}
  V.wm=zuordnung('w',B.wm,function(x,s){return sieger(s)+' '+x[0]+' Fußball-Weltmeister.'},function(x){return 'Die WM '+x[0]+' gewann '+x[1]+'.'});
  V.em=zuordnung('e',B.em,function(x,s){return sieger(s)+' '+x[0]+' Fußball-Europameister.'},function(x){return 'Europameister '+x[0]+': '+x[1].replace('+','')+'.'});
  V.cl=zuordnung('c',B.cl,function(x,s){return gross(s)+' gewann '+x[0]+' die Champions League.'},function(x){return 'Sieger '+x[0]+': '+x[1].replace(/^der /,'')+'.'},nah(8));
  V.olympia=zuordnung('o',B.olympia,function(x,s){return 'Die Olympischen Sommerspiele '+x[0]+' waren in '+s+'.'},function(x){return x[0]+' waren sie in '+x[1]+'.'},nah(20));
  V.verein=paar('v',B.verein,eins,function(x,y){return y-x>=2},function(a,b){return gross(a[0])+(/^die /.test(a[0])?' sind':' ist')+' älter als '+b[0]+'.'},zwei('gegründet',String));
  V.stadion=zuordnung('s',B.stadion,function(x,s){return gross(x[0])+' steht in '+s+'.'},function(x){return 'Richtig ist '+x[1]+'.'});
  V.sportler=zuordnung('p',B.sportler,function(x,s){return x[0]+' kommt aus '+s+'.'},function(x){return 'Das Land von '+x[0]+': '+x[1].replace(/^(den Niederlande)n$/,'$1').replace(/^(dem|den|der) /,'')+'.'});
  var SPR=['Spanisch','Französisch','Italienisch','Türkisch','Arabisch'],W=[];B.wort.forEach(function(z){SPR.forEach(function(s,i){W.push([z[0]+'|'+s,z[i+1],s,z[0]])})});
  V.wort=einzel('t',W,function(x,w){var a=w?x:anderer(W,x,function(a){return a[2]===x[2]&&a[1]!==x[1]});return[x[3]+' heißt auf '+x[2]+' '+a[1]+'.',w?'Auf '+['Spanisch','Französisch','Italienisch','Türkisch','Arabisch'].filter(function(s){return s!==x[2]}).slice(0,2).map(function(s){return s+': '+W.filter(function(y){return y[3]===x[3]&&y[2]===s})[0][1]}).join(', auf ')+'.':x[3]+' heißt '+x[1]+', '+a[1]+' heißt '+a[3]+'.']});
  V.werk=zuordnung('W',B.werk,function(x,s){return '„'+x[0]+'“ ist von '+s+'.'},function(x){return 'Es ist von '+x[1]+'.'},function(a,b){return a[2]===b[2]});
  V.fach=zuordnung('f',B.fach,function(x,s){return x[0]+' heißt in der Medizin '+s+'.'},function(x){return x[0]+': '+x[1]+'.'});
  V.organ=paar('O',B.organ,eins,mal(1.3,40),function(a,b){return gross(a[0])+(a[2]===1?' sind':' ist')+' bei Erwachsenen normalerweise schwerer als '+b[0]+'.'},zwei('Gramm',function(n){return 'rund '+(n>=1000?tsd(n):komma(n))}));
  V.amt=einzel('a',B.amt,function(x,w){return['In '+x[0]+' ist '+(w?x[1]:x[2])+' eine Amtssprache.',x[1]+' ist dort eine Amtssprache'+(w?'.':', '+x[2]+' nicht.')]});
  return V;
})();
var THEMEN={t:'Tiere',k:'Körper',n:'Natur & All',e:'Essen',g:'Geschichte',w:'Länder',s:'Sport & Spiele',x:'Technik & Marken',p:'Sprache & Kultur'};
var ZUTHEMA={t:['tempo','gewicht','alter'],n:['kugel','elem'],w:['haupt','flaeche','leute','nachbar','meer','bau','berg','fluss','nord','weit','kenn'],g:['jahr'],x:['jahr'],e:['gericht','gericht','zucker'],s:['wm','em','cl','cl','olympia','verein','verein','stadion','sportler'],p:['wort','wort','wort','werk','werk','amt'],k:['fach','organ']};
var ALLE=['haupt','flaeche','leute','nachbar','meer','bau','berg','fluss','nord','nord','weit','kenn','elem','kugel','tempo','gewicht','gewicht','alter','jahr','jahr','jahr','gericht','gericht','zucker','cl','wm','olympia','verein','sportler','wort','wort','werk','werk'],_paare={};
/* stimmt die Aussage, würde die Erklärung hier nur dasselbe noch einmal sagen */
var OHNEGRUND=/^(gericht|wm|em|cl|olympia|stadion|sportler|werk|fach|amt|kenn|elem)$/;
function paare(n){return _paare[n]||(_paare[n]=VORLAGEN[n].alle())}
function vergleich(namen,w,setz,letzte){
  for(var v=0;v<80;v++){
    var n=namen[zufall(namen.length)];if(letzte.indexOf(n)>=0&&v<40)continue;
    var l=paare(n),f=VORLAGEN[n].frage(l[zufall(l.length)],w);if(f.w!==undefined&&f.w!==w)continue;
    f.k=kurz(f.k);if(setz[f.k])continue;f.w=w;f.art=n;if(w&&OHNEGRUND.test(n))f.e='';return f;
  }
  return null;
}
/* kat = Thema oder '' für gemischt, w = soll die Aussage stimmen? */
function neueFrage(kat,w,letzte){
  var war=gesehen(),setz={},i,namen=kat?ZUTHEMA[kat]:ALLE,f=null;for(i=0;i<war.length;i++)setz[war[i]]=i+1;
  function key(x){return kurz(x[1]||x[2])}
  var l=_f.FAKTEN.filter(function(x){return(!kat||x[0]===kat)&&x[w?1:2]}),neu=l.filter(function(x){return !setz[key(x)]});
  if(namen&&(!neu.length||Math.random()<(kat==='k'?.15:kat?.35:.3)))f=vergleich(namen,w,setz,letzte||[]);
  if(f)return f;
  /* alles schon gesehen: das, was am längsten her ist */
  if(!neu.length)neu=l.sort(function(a,b){return setz[key(a)]-setz[key(b)]}).slice(0,12);
  var x=neu[zufall(neu.length)];return{k:key(x),t:x[w?1:2],w:w,e:x[3],art:'h'};
}
/* ---------- Ablauf ---------- */
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function frage(G){
  G.letzte=G.letzte||[];var w=G.plan&&G.plan[G.nr-1],f=neueFrage(G.kat||'',w===undefined?Math.random()<.5:w,G.letzte);merken(f.k);if(f.art!=='h')G.letzte=G.letzte.concat(f.art).slice(-4);
  G.antwort={};G.plus={};G.k=f.k;G.text=f.t;G.wahr=f.w;G.warum=f.e;geh(G,'frage',G.sek);
}
function neu(cfg,ids,alt){
  alt=alt||{};var v=cfg.anzahl||10,ja=Math.max(1,Math.min(v-1,Math.round(v/2+(Math.random()-.5)*Math.min(3,v/3)))),plan=[],i,j,t;
  for(i=0;i<v;i++)plan.push(i<ja);for(i=v-1;i>0;i--){j=zufall(i+1);t=plan[i];plan[i]=plan[j];plan[j]=t}
  var G={n:alt.n||0,runde:(alt.runde||0)+1,nr:1,von:v,sek:20,kat:THEMEN[cfg.kat]?cfg.kat:'',plan:plan,letzte:[],punkte:{},richtig:{},bereit:{}};
  ids.forEach(function(i){G.punkte[i]=0;G.richtig[i]=0});frage(G);return G;
}
function loesen(G){
  Object.keys(G.antwort).forEach(function(i){var a=G.antwort[i],ok=a.w===G.wahr,p=ok?(a.r?2:1):(a.r?-1:0);G.plus[i]=p;G.punkte[i]=(G.punkte[i]||0)+p;if(ok)G.richtig[i]=(G.richtig[i]||0)+1});
  geh(G,'loesung',14);
}
function weiter(G){if(G.nr>=G.von)geh(G,'ende');else{G.nr++;frage(G)}}
function act(G,id,a,chef){
  if(a.t==='skip'){if(!chef)return false;if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G);else return false;return true}
  if(a.t==='antwort'&&G.phase==='frage'&&!G.antwort[id]&&typeof a.w==='boolean'){G.antwort[id]={w:a.w,r:a.r===true};if(G.punkte[id]===undefined)G.punkte[id]=0;return true}
  if(a.t==='bereit'&&G.phase==='loesung'){G.bereit[id]=1;return true}
  return false;
}
function pruefe(G,da){
  if(!da.length)return false;
  if(G.phase==='frage'&&da.every(function(i){return G.antwort[i]})){loesen(G);return true}
  if(G.phase==='loesung'&&da.every(function(i){return G.bereit[i]})){weiter(G);return true}
  return false;
}
function zeit(G){if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,neueFrage:neueFrage,merken:merken,paare:paare,VORLAGEN:VORLAGEN,gesehen:gesehen,kurz:kurz};
