/* Durak: reine Spiellogik, ohne Anzeige. Vier Spieler, 36 Karten von 6 bis Ass, jeder für sich */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
function wert(c){return c.r===1?14:c.r}
function gleich(a,b){return a.s===b.s&&a.r===b.r}
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
/* Trümpfe stehen rechts */
function ordnen(h,T){return h.sort(function(a,b){return(a.s===T)-(b.s===T)||a.s-b.s||wert(a)-wert(b)})}
/* stapel[0] ist die offene Trumpfkarte ganz unten, gezogen wird vom Ende */
function newDeal(G){
  var d=[],s,r;for(s=0;s<4;s++){for(r=6;r<=13;r++)d.push({s:s,r:r});d.push({s:s,r:1})}mischen(d);
  G.hands=[0,1,2,3].map(function(){return d.splice(0,6)});G.stapel=d;G.trumpf=d[0];
  G.hands.forEach(function(h){ordnen(h,G.trumpf.s)});
  G.tisch=[];G.weg=0;G.platz=[];G.nimmt=false;G.pass=[];G.last=null;G.said=['','','',''];G.phase='play';G.winner=null;G.durak=null;G.zuege=0;
  var a;
  if(G.opfer!==null)a=(G.opfer+3)%4; /* auf den letzten Durak geht es zuerst */
  else{a=0;var t=99;G.hands.forEach(function(h,p){h.forEach(function(c){if(c.s===G.trumpf.s&&wert(c)<t){t=wert(c);a=p}})})}
  angriff(G,a);
}
function newGame(o){var G={o:o||{},wins:[0,0,0,0],round:1,opfer:null,v:0,id:0};newDeal(G);return G}
function drin(G,p){return G.hands[p].length>0||G.stapel.length>0}
function naechster(G,p){for(var i=1;i<4;i++){var q=(p+i)%4;if(drin(G,q))return q}return p}
function angriff(G,a){G.an=a;G.ab=naechster(G,a);G.tisch=[];G.nimmt=false;G.pass=[];G.turn=a;G.st='an';G.zuege++}
function offene(G){return G.tisch.filter(function(x){return !x.b})}
/* so viele Karten dürfen noch dazu: höchstens sechs Angriffe und nie mehr, als der Verteidiger schlagen kann */
function frei(G){return Math.min(6-G.tisch.length,G.hands[G.ab].length-offene(G).length)}
function schlaegt(G,c,a){return c.s===a.s?wert(c)>wert(a):c.s===G.trumpf.s}
function liegt(G,r){return G.tisch.some(function(x){return x.a.r===r||x.b&&x.b.r===r})}
function darfWerfen(G,p,c){return p!==G.ab&&(!G.tisch.length?p===G.an:frei(G)>0&&liegt(G,c.r))}
/* Schieben: gleiche Zahl dazulegen, solange nichts geschlagen ist. Der Nächste muss genug Karten haben */
function darfSchieben(G,p,c){
  if(!G.o.schieben||p!==G.ab||G.nimmt||!G.tisch.length||G.tisch.some(function(x){return x.b}))return false;
  var n=naechster(G,p);return n!==p&&G.tisch[0].a.r===c.r&&G.tisch.length<6&&G.hands[n].length>G.tisch.length;
}
/* was kann p mit dieser Karte tun, wenn er dran ist */
function geht(G,p,c){
  if(G.phase!=='play'||G.turn!==p||G.st==='aus')return false;
  if(G.st==='ab')return offene(G).some(function(x){return schlaegt(G,c,x.a)})||darfSchieben(G,p,c);
  return darfWerfen(G,p,c);
}
/* wer als Nächstes etwas dazulegen könnte: erst der Angreifer, dann reihum */
function werfer(G,ab){
  if(frei(G)<1)return null;
  for(var i=0;i<4;i++){var p=(ab+i)%4;if(p===G.ab||G.pass.indexOf(p)>=0)continue;if(G.hands[p].some(function(c){return liegt(G,c.r)}))return p}
  return null;
}
function weiter(G,ab){
  if(!G.nimmt&&offene(G).length){G.st='ab';G.turn=G.ab;return}
  var p=werfer(G,ab);if(p===null){G.st='aus';G.turn=G.ab;return} /* kurz liegen lassen, dann räumt der Tisch ab */
  G.st='zu';G.turn=p;
}
/* der Angriff ist vorbei: abräumen oder aufnehmen, nachziehen, wer ist der Nächste */
function schluss(G){
  var a=G.an,d=G.ab,t=[],n=G.nimmt;G.tisch.forEach(function(x){t.push(x.a);if(x.b)t.push(x.b)});
  if(n){G.hands[d]=G.hands[d].concat(t)}else G.weg+=t.length;
  var folge=[a];for(var i=1;i<4;i++)if((a+i)%4!==d)folge.push((a+i)%4);folge.push(d);
  var zog=[0,0,0,0];folge.forEach(function(p){while(G.hands[p].length<6&&G.stapel.length){G.hands[p].push(G.stapel.pop());zog[p]++}ordnen(G.hands[p],G.trumpf.s)});
  G.tisch=[];G.last={t:n?'nahm':'weg',p:d,n:t.length,zog:zog,id:++G.id};
  /* leere Hand und leerer Stapel: fertig. Angreifer vor Verteidiger */
  if(!G.stapel.length)folge.forEach(function(p){if(!G.hands[p].length&&G.platz.indexOf(p)<0)G.platz.push(p)});
  var rest=[0,1,2,3].filter(function(p){return G.hands[p].length});
  if(rest.length<2){
    G.phase='end';G.st='end';G.durak=rest.length?rest[0]:null;G.winner=G.platz[0];G.wins[G.winner]++;G.opfer=G.durak;G.nimmt=false;
    if(G.durak!==null)G.said[G.durak]='';return;
  }
  angriff(G,n?naechster(G,d):drin(G,d)?d:naechster(G,d));
}
/* gibt true zurück, wenn die Aktion gültig war */
function act(G,p,a){
  if(a.t==='next'){if(G.phase!=='end')return false;G.round++;newDeal(G);return true}
  if(a.t==='clear'){if(G.st!=='aus')return false;schluss(G);return true}
  if(G.phase!=='play'||p!==G.turn||G.st==='aus')return false;
  var h=G.hands[p],c=a.c&&h.filter(function(x){return gleich(x,a.c)})[0];
  function raus(){h.splice(h.indexOf(c),1)}
  function sag(t){G.said=['','','',''];G.said[p]=t}
  if(a.t==='lege'){
    if(!c||G.st==='ab'||!darfWerfen(G,p,c))return false;
    raus();G.tisch.push({a:c,b:null,p:p});G.pass=[];if(!G.nimmt)sag('');G.last={t:'an',p:p,c:c,id:++G.id};
    weiter(G,p);return true;
  }
  if(a.t==='schlag'){
    if(!c||G.st!=='ab')return false;var x=G.tisch[a.i];if(!x||x.b||!schlaegt(G,c,x.a))return false;
    raus();x.b=c;G.pass=[];sag('');G.last={t:'ab',p:p,c:c,id:++G.id};
    weiter(G,G.an);return true;
  }
  if(a.t==='schieb'){
    if(!c||G.st!=='ab'||!darfSchieben(G,p,c))return false;
    raus();G.tisch.push({a:c,b:null,p:p});sag('Ich schiebe');G.an=p;G.ab=naechster(G,p);G.pass=[];G.turn=G.ab;G.last={t:'schieb',p:p,c:c,id:++G.id};return true;
  }
  if(a.t==='nimm'){if(G.st!=='ab')return false;G.nimmt=true;G.pass=[];sag('Ich nehme');G.last={t:'nimm',p:p,id:++G.id};weiter(G,G.an);return true}
  if(a.t==='pass'){if(G.st!=='zu')return false;G.pass.push(p);if(!G.nimmt)sag('');weiter(G,p);return true}
  return false;
}
/* ---- Computer: kennt nur die eigene Hand, den Tisch und wie viele Karten die anderen haben ---- */
function botAct(G,p){
  var h=G.hands[p],T=G.trumpf.s,voll=G.stapel.length>0,spaet=G.stapel.length<5;
  function kosten(c){return wert(c)+(c.s===T?12:0)}
  function paar(c){return h.filter(function(x){return x.r===c.r&&x.s!==T}).length}
  function kleinste(l){return l.sort(function(a,b){return kosten(a)-kosten(b)})[0]}
  if(G.st==='an'){
    var w=h.map(function(c){return{c:c,w:kosten(c)-(c.s!==T?(paar(c)-1)*2.5:0)+Math.random()}}).sort(function(a,b){return a.w-b.w});
    return{t:'lege',c:w[0].c};
  }
  if(G.st==='zu'){
    var l=h.filter(function(c){return darfWerfen(G,p,c)}),c=kleinste(l),k=kosten(c);
    /* nimmt er auf, gibt es nur mit, was wir loswerden wollen. Am Ende darf es jede Karte sein, auch Trumpf, wenn es die letzte ist */
    var grenze=G.nimmt?(voll?9:13):(voll?(spaet?11:12):14);
    if(h.length===1&&!voll||G.hands[G.ab].length<=2&&!voll)grenze=40;
    return k<=grenze?{t:'lege',c:c}:{t:'pass'};
  }
  var o=offene(G),schieb=h.filter(function(c){return darfSchieben(G,p,c)&&(c.s!==T||spaet)});
  if(schieb.length)return{t:'schieb',c:kleinste(schieb)};
  /* alles Offene zusammen schlagen können, sonst gleich nehmen */
  var rest=h.slice(),plan=[],summe=0;
  o.slice().sort(function(a,b){return kosten(b.a)-kosten(a.a)}).forEach(function(x){var m=plan&&kleinste(rest.filter(function(c){return schlaegt(G,c,x.a)}));if(!m){plan=null;return}rest.splice(rest.indexOf(m),1);plan.push({c:m,i:G.tisch.indexOf(x)});summe+=kosten(m)});
  if(!plan)return{t:'nimm'};
  var teuer=Math.max.apply(null,plan.map(function(x){return kosten(x.c)}));
  if(voll&&!spaet&&teuer>=24&&G.tisch.length<3&&h.length<9)return{t:'nimm'};
  return{t:'schlag',c:plan[0].c,i:plan[0].i};
}
if(typeof module!=='undefined')module.exports={newGame:newGame,act:act,botAct:botAct,geht:geht,frei:frei};
