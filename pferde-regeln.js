/* Pferderennen: Feld, Quoten und Zieleinlauf ohne Oberfläche, damit sich alles einzeln prüfen lässt.
   Der Einlauf wird vor dem Rennen gezogen: Sieger nach seiner Chance, Zweiter nach den Chancen der übrigen und so weiter. */
var PF=(function(){
var ZURUECK=.96,N=6;
var NAMEN=['Sturmbraut','Honigdieb','Nordwind','Pfefferkorn','Mondläufer','Kupferblitz','Lakritze','Donnerlotte','Sandsturm','Wackelpeter','Morgenrot','Silberdistel',
  'Funkenflug','Haferheld','Rosinante','Eisblume','Tintenklecks','Bernstein','Glückspilz','Heißsporn','Nachtfalter','Zimtstern','Ostseewelle','Kieselherz'];
var K=typeof crypto!=='undefined'&&crypto.getRandomValues?crypto:null,puf=K?new Uint32Array(1):null;
function zufall(){if(!K)return Math.random();K.getRandomValues(puf);return puf[0]/4294967296}
/* Chancen: Stärken zwischen Außenseiter und Favorit, auf 1 gebracht. Keine unter 5 % */
function chancen(rnd){
  var p,s,i;
  do{p=[];s=0;for(i=0;i<N;i++){var x=.25+Math.pow(rnd(),1.6)*1.75;p.push(x);s+=x}for(i=0;i<N;i++)p[i]/=s}while(Math.min.apply(0,p)<.05||Math.max.apply(0,p)>.45);
  return p;
}
/* Chance, Erster oder Zweiter zu werden */
function platzChance(p,i){var q=p[i];for(var j=0;j<p.length;j++)if(j!==i)q+=p[j]*p[i]/(1-p[j]);return q}
/* Quote = was für einen Chip zurückkommt, Einsatz schon dabei */
function quote(q){return Math.floor(ZURUECK/q*100)/100}
function feld(rnd){
  rnd=rnd||zufall;var p=chancen(rnd),namen=NAMEN.slice(),l=[],i;
  for(i=0;i<N;i++){
    var j=Math.floor(rnd()*namen.length),nm=namen.splice(j,1)[0];
    l.push({name:nm,p:p[i],sieg:quote(p[i]),platz:quote(platzChance(p,i))});
  }
  return l;
}
/* Zieleinlauf: Liste der Pferdenummern vom Ersten zum Letzten */
function einlauf(f,rnd){
  rnd=rnd||zufall;var rest=f.map(function(x,i){return i}),l=[];
  while(rest.length){
    var s=0;rest.forEach(function(i){s+=f[i].p});var r=rnd()*s,k=0;
    for(;k<rest.length-1;k++){r-=f[rest[k]].p;if(r<0)break}
    l.push(rest.splice(k,1)[0]);
  }
  return l;
}
/* wetten: {'s0':Einsatz (Sieg auf Pferd 0), 'p3':Einsatz (Platz auf Pferd 3)}. Gibt zurück, was ausgezahlt wird (mit Einsatz) */
function auszahlung(f,wetten,l){
  var s=0;for(var w in wetten){var i=+w.slice(1),art=w.charAt(0);
    if(art==='s'&&l[0]===i)s+=Math.round(wetten[w]*f[i].sieg);
    if(art==='p'&&(l[0]===i||l[1]===i))s+=Math.round(wetten[w]*f[i].platz)}
  return s;
}
function gueltig(f){return Array.isArray(f)&&f.length===N&&f.every(function(x){return x&&typeof x.name==='string'&&x.p>0&&x.sieg>0&&x.platz>0})}

/* ---------- Ablauf des Rennens (nur Anzeige, das Ergebnis steht schon) ----------
   Jedes Pferd braucht T Sekunden. Unterwegs schwankt es (Wellen, die an Start und Ziel null sind), daher die wechselnde Führung. */
function ablauf(l,rnd){
  rnd=rnd||Math.random;var t1=8,T=[],w=[],zeit=t1,i;
  var abstand=[0,.05+rnd()*.09,.12+rnd()*.3,.15+rnd()*.35,.15+rnd()*.4,.2+rnd()*.5];
  for(i=0;i<N;i++){zeit+=abstand[i];T[l[i]]=zeit}
  for(i=0;i<N;i++){
    var a;
    do{a=[(rnd()-.5)*.11,(rnd()-.5)*.075,(rnd()-.5)*.05,(rnd()-.5)*.03]}
    while(Math.abs(a[0])*2+Math.abs(a[1])*3+Math.abs(a[2])*4+Math.abs(a[3])*5>.24);
    w[i]=a;
  }
  return{T:T,w:w,l:l.slice()};
}
/* Strecke 0..1 (und darüber hinaus beim Auslaufen) zur Rennzeit t */
function weg(A,i,t){
  var u=t/A.T[i];if(u<=0)return 0;if(u>=1)return 1+(u-1)*(1-(u-1)*1.2);
  var s=u,a=A.w[i];for(var k=0;k<4;k++)s+=a[k]*Math.sin(Math.PI*(k+2)*u);
  return s*Math.min(1,.55+u*4.5);
}
return{N:N,ZURUECK:ZURUECK,NAMEN:NAMEN,feld:feld,einlauf:einlauf,auszahlung:auszahlung,platzChance:platzChance,quote:quote,gueltig:gueltig,ablauf:ablauf,weg:weg};
})();
if(typeof module!=='undefined')module.exports=PF;
