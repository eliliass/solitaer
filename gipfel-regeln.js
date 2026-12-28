/* Gipfel: räum beide Gipfel ab. Reine Spiellogik, ohne Anzeige. */
var NAMES=['Pik','Herz','Karo','Kreuz'],EIN={1:'Ass',11:'Bube',12:'Dame',13:'König'};
/* x in halben Kartenbreiten, Reihe 0 ist die Spitze */
var LAGE=[[1.5,0],[4.5,0],[1,1],[2,1],[4,1],[5,1],[.5,2],[1.5,2],[2.5,2],[3.5,2],[4.5,2],[5.5,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3]];
var DECKT=LAGE.map(function(a){var l=[];LAGE.forEach(function(b,j){if(b[1]===a[1]+1&&Math.abs(b[0]-a[0])===.5)l.push(j)});return l});
function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function stapelGroesse(level){return Math.max(16,28-2*level)}
function neuesLevel(G){
  var d=[],s,r;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});mischen(d);
  G.feld=d.splice(0,19);G.offen=[d.pop()];G.stapel=d.splice(0,stapelGroesse(G.level));G.rest=d;G.serie=0;G.phase='play';
}
function newGame(){var G={level:1,punkte:0,joker:1,beste:0,id:0,karten:0};neuesLevel(G);return G}
function frei(G,i){return !!G.feld[i]&&DECKT[i].every(function(j){return !G.feld[j]})}
function oben(G){return G.offen[G.offen.length-1]}
function nachbar(a,b){var d=Math.abs(a.r-b.r);return d===1||d===12}
function geht(G,i){return frei(G,i)&&nachbar(G.feld[i],oben(G))}
function moeglich(G){for(var l=[],i=0;i<19;i++)if(geht(G,i))l.push(i);return l}
function fest(G){return G.phase==='play'&&!G.stapel.length&&!moeglich(G).length&&!G.joker}
/* i = Karte auf dem Feld, joker = passt immer. Ergebnis: was passiert ist, oder null */
function nimm(G,i,joker){
  if(G.phase!=='play'||!frei(G,i))return null;
  if(joker){if(!G.joker)return null;G.joker--}else if(!geht(G,i))return null;
  var c=G.feld[i],e={c:c,i:i};G.feld[i]=null;G.offen.push(c);G.serie++;G.karten++;G.beste=Math.max(G.beste,G.serie);G.id++;
  e.plus=10*G.serie;G.punkte+=e.plus;
  /* Spitze geschafft */
  if(i<2){e.gipfel=100*G.level;G.punkte+=e.gipfel}
  /* jede fünfte Karte am Stück schenkt eine Karte */
  if(G.serie%5===0&&G.rest.length){G.stapel.unshift(G.rest.pop());e.karte=true}
  if(!G.feld.some(Boolean)){e.fertig=true;e.bonus=200*G.level+30*G.stapel.length;G.punkte+=e.bonus;G.phase='geschafft'}
  else if(fest(G)){G.phase='ende';e.aus=true}
  return e;
}
function zieh(G){
  if(G.phase!=='play'||!G.stapel.length)return null;
  var c=G.stapel.pop();G.offen.push(c);G.serie=0;G.id++;var e={c:c};if(fest(G)){G.phase='ende';e.aus=true}return e;
}
function naechstes(G){if(G.phase!=='geschafft')return false;G.level++;if(G.level%2)G.joker=Math.min(3,G.joker+1);neuesLevel(G);G.id++;return true}
if(typeof module!=='undefined')module.exports={newGame:newGame,nimm:nimm,zieh:zieh,naechstes:naechstes,moeglich:moeglich,frei:frei,fest:fest,LAGE:LAGE,DECKT:DECKT};
