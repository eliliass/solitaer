/* Schlangen und Leitern: nur die Regeln. Feld 0 ist der Start neben dem Brett, Feld 100 das Ziel. */
var REGELN=(function(){
  var ZIEL=100,GRENZE=1000,REIHE=3;
  var LEITERN={4:25,8:30,33:49,42:63,50:69,62:81,74:92};
  var SCHLANGEN={27:5,40:3,43:18,54:31,66:45,76:58,89:53,99:41};
  /* S: p = Feld je Platz, d = wer dran ist, folge = Würfe hintereinander, nr = Würfe insgesamt, w = letzter Wurf */
  function start(n){
    var p=[],i;for(i=0;i<n;i++)p.push(0);
    return{p:p,d:0,folge:0,nr:0,w:null};
  }
  function dran(S){return S.d}
  function fertig(S){return S.nr>=GRENZE||S.p.indexOf(ZIEL)>=0}
  function zuege(S){return fertig(S)?[]:[{t:'wurf'}]}
  /* wohin führt eine gewürfelte Zahl? halt = Feld nach dem Laufen, nach = Feld nach Leiter oder Schlange */
  function weg(von,w){
    var halt=von+w;if(halt>ZIEL)halt=2*ZIEL-halt;
    return{halt:halt,nach:LEITERN[halt]||SCHLANGEN[halt]||halt};
  }
  function tue(S,zug){
    if(!zug||zug.t!=='wurf'||fertig(S))return false;
    var w=1+Math.floor(Math.random()*6),s=S.d,von=S.p[s],z=weg(von,w);
    S.p[s]=z.nach;S.nr++;S.folge++;
    var nochmal=w===6&&S.folge<REIHE&&z.nach!==ZIEL;
    S.w={s:s,w:w,von:von,halt:z.halt,nach:z.nach,nochmal:nochmal};
    if(!nochmal&&z.nach!==ZIEL){S.d=(s+1)%S.p.length;S.folge=0}
    return true;
  }
  function ende(S){
    var s=S.p.indexOf(ZIEL);
    if(s>=0)return{sieger:s,punkte:S.p.slice()};
    if(S.nr<GRENZE)return null;
    var m=Math.max.apply(null,S.p),a=S.p.indexOf(m);
    return{sieger:a===S.p.lastIndexOf(m)?a:-1,text:'Nach '+GRENZE+' Würfen ist Schluss. Wer am weitesten ist, gewinnt.',punkte:S.p.slice()};
  }
  /* nichts zu entscheiden: jede Stufe würfelt einfach */
  function bot(S){return zuege(S)[0]||null}
  return{min:2,max:4,standard:2,ZIEL:ZIEL,GRENZE:GRENZE,LEITERN:LEITERN,SCHLANGEN:SCHLANGEN,
    start:start,dran:dran,zuege:zuege,weg:weg,tue:tue,ende:ende,bot:bot};
})();
if(typeof module!=='undefined')module.exports=REGELN;
