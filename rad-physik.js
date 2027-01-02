/* Glücksrad mit echter Physik: Schwung, Lager- und Luftreibung, und an jedem Feldrand ein Stift, der den
   federnden Zeiger wegdrückt. Das kostet Schwung; reicht er nicht mehr, rollt das Rad ein Stück zurück.
   Das Feld ist vorher fair ausgelost (RA.dreh). Gesucht wird ein Wurf, der genau dort ausläuft.
   Winkel in Grad, im Uhrzeigersinn, Zeit in Sekunden. */
var RadPhysik=(function(){
var N=20,G=360/N,DT=1/240,AB=.56,FEDER=190,REIB=27,LUFT=.19,LUFT2=.00016;
/* wie weit der Zeiger gerade weggedrückt ist, 0 bis 1 */
function lage(w){var r=((w+G/2)/G)%1;return r<0?r+1:r}
function druck(w,rueck){var r=lage(w);return r>AB?(r-AB)/(1-AB):rueck&&r<.3?-(.3-r)/.3:0}
function oben(w){var k=Math.floor((w+G/2)/G);return((-k)%N+N)%N}
function neu(w,v){return{w:w,v:v,t:0,x:0,ruhe:0,klick:0,rueck:false,fertig:false}}
function schritt(s){
  if(s.v<0)s.rueck=true;
  var x=druck(s.w,s.rueck),a=-FEDER*x-LUFT*s.v-LUFT2*s.v*Math.abs(s.v),k=Math.floor((s.w+G/2)/G);
  if(Math.abs(s.v)<1.2&&Math.abs(a)<=REIB*1.3){s.v=0;s.ruhe+=DT;if(s.ruhe>.12)s.fertig=true}
  else{s.ruhe=0;var vor=s.v;s.v+=(a-REIB*(s.v>0?1:s.v<0?-1:a>0?1:-1))*DT;if(vor*s.v<0&&Math.abs(a)<=REIB*1.3)s.v=0;s.w+=s.v*DT}
  var k2=Math.floor((s.w+G/2)/G);s.klick=k2>k?1:0;if(k2>k)s.rueck=false;else if(k2<k){s.w=k*G-G/2+.01;s.v=0}s.t+=DT;
  /* der Zeiger schnappt zurück und zittert nach */
  s.x=x;if(s.t>40)s.fertig=true;
  return s;
}
function lauf(w,v){var s=neu(w,v);while(!s.fertig)schritt(s);return s}
/* Wurf suchen: nah an der gewünschten Kraft, Ende im Feld i */
function wurf(w,i,kraft){
  for(var n=0;n<900;n++){var v=kraft*(1+(Math.random()-.5)*Math.min(.5,.06+n*.001)),e=lauf(w,v);if(oben(e.w)===i&&Math.abs(e.x)<.3)return{v:v,t:e.t,w:e.w}}
  return null;
}
return{N:N,G:G,DT:DT,druck:druck,oben:oben,neu:neu,schritt:schritt,lauf:lauf,wurf:wurf};
})();
if(typeof module!=='undefined')module.exports=RadPhysik;
