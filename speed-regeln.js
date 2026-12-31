/* Speed: reine Spiellogik, ohne Anzeige und ohne Uhr.
   Karte {s,r}: s = Farbe 0 bis 3, r = 1 bis 13. Jeder hat 5 Karten auf der Hand und 15 im eigenen Stapel,
   in der Mitte liegen zwei offene Ablagen, daneben zwei Vorräte zu je 6 Karten. */
var SPEED=(function(){
  var MAXWENDE=80;
  function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
  /* eins höher oder tiefer, König und Ass berühren sich */
  function passt(a,b){var d=Math.abs(a.r-b.r);return d===1||d===12}
  function start(){
    var d=[],s,r;for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r});mischen(d);
    var S={hand:[d.splice(0,5),d.splice(0,5)],zieh:[d.splice(0,15),d.splice(0,15)],vorrat:[d.splice(0,6),d.splice(0,6)],mitte:[[],[]],wenden:0,sieger:null};
    return S;
  }
  function oben(S,j){var m=S.mitte[j];return m.length?m[m.length-1]:null}
  /* passt die Karte auf Platz i von Spieler p auf die Ablage j? */
  function kann(S,p,i,j){
    if(S.sieger!==null||p!==0&&p!==1||j!==0&&j!==1||!(i>=0&&i<5))return false;
    var c=S.hand[p][i],o=oben(S,j);return !!c&&!!o&&passt(c,o);
  }
  function rest(S,p){return S.zieh[p].length+S.hand[p].filter(Boolean).length}
  /* legt und zieht gleich nach; der Platz in der Hand bleibt derselbe */
  function lege(S,p,i,j){
    if(!kann(S,p,i,j))return false;
    S.mitte[j].push(S.hand[p][i]);S.hand[p][i]=S.zieh[p].shift()||null;
    if(!rest(S,p))S.sieger=p;
    return true;
  }
  function zuege(S,p){var l=[],i,j;for(i=0;i<5;i++)for(j=0;j<2;j++)if(kann(S,p,i,j))l.push({i:i,j:j});return l}
  function haengt(S){return S.sieger===null&&!zuege(S,0).length&&!zuege(S,1).length}
  function nachZahl(S){var a=rest(S,0),b=rest(S,1);S.sieger=a<b?0:b<a?1:-1}
  /* neue Mittelkarten. Sind die Vorräte leer, werden die Ablagen neu gemischt. */
  function aufdecken(S){
    if(S.sieger!==null||S.mitte[0].length&&!haengt(S))return false;
    if(++S.wenden>MAXWENDE){nachZahl(S);return true}
    if(!S.vorrat[0].length||!S.vorrat[1].length){
      var alt=S.vorrat[0].concat(S.vorrat[1]);
      S.mitte.forEach(function(m){while(m.length>1)alt.push(m.shift())});
      if(alt.length<2){nachZahl(S);return true}
      mischen(alt);var h=Math.ceil(alt.length/2);S.vorrat=[alt.slice(0,h),alt.slice(h)];
    }
    S.mitte[0].push(S.vorrat[0].pop());S.mitte[1].push(S.vorrat[1].pop());return true;
  }
  /* Computer: Stufe 1 nimmt irgendetwas, 2 schaut eine Karte weiter, 3 plant Ketten und bremst den Gegner */
  function kette(hand,wert,tief){
    var best=0,i;if(!tief)return 0;
    for(i=0;i<hand.length;i++){
      var c=hand[i];if(!c||!passt(c,{r:wert}))continue;
      var h=hand.slice();h[i]=null;best=Math.max(best,1+kette(h,c.r,tief-1));
    }
    return best;
  }
  function botZug(S,p,stufe){
    var l=zuege(S,p);if(!l.length)return null;
    if(stufe<2)return l[Math.floor(Math.random()*l.length)];
    var best=null;
    l.forEach(function(z){
      var h=S.hand[p].slice(),c=h[z.i];h[z.i]=null;
      var w=kette(h,c.r,stufe>2?4:1)*10+Math.random();
      if(stufe>2){
        /* sieht nur offene Karten: was könnte der andere danach legen */
        S.hand[1-p].forEach(function(g){if(g&&passt(g,c))w-=4});
        var o=oben(S,z.j);S.hand[1-p].forEach(function(g){if(g&&passt(g,o))w+=3});
        /* Doppelte zuerst loswerden */
        if(h.some(function(g){return g&&g.r===c.r}))w+=2;
      }
      if(!best||w>best.w)best={w:w,z:z};
    });
    return best.z;
  }
  return{passt:passt,start:start,oben:oben,kann:kann,lege:lege,zuege:zuege,haengt:haengt,aufdecken:aufdecken,rest:rest,botZug:botZug};
})();
if(typeof module!=='undefined')module.exports=SPEED;
