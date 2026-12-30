/* Reversi: nur Logik, Aufbau siehe BRETT.md.
   S = {b: 64 Zeichen ('.', '0' dunkel, '1' hell), d: wer dran ist, p: wer eben aussetzen musste (-1), l: letztes Feld (-1)}
   Feld = Zeile*8 + Spalte. Der Bot rechnet auf Bitbrettern: l = Felder 0 bis 31, h = Felder 32 bis 63. */
var REGELN=(function(){
/* ---------- Bitbretter ---------- */
var mL=0,mH=0,fL=0,fH=0;
/* alle erlaubten Felder für p gegen o, Ergebnis in mL/mH. Waagrecht und schräg zählen nur Gegner in den Spalten 1 bis 6,
   so läuft nichts über den Rand in die nächste Zeile. */
function mobil(pl,ph,ol,oh){
  var rl=0,rh=0,a,b,i,il=ol&0x7e7e7e7e,ih=oh&0x7e7e7e7e;
  a=il&(pl<<1);b=ih&(ph<<1);for(i=0;i<5;i++){a|=il&(a<<1);b|=ih&(b<<1)}rl|=a<<1;rh|=b<<1;
  a=il&(pl>>>1);b=ih&(ph>>>1);for(i=0;i<5;i++){a|=il&(a>>>1);b|=ih&(b>>>1)}rl|=a>>>1;rh|=b>>>1;
  /* nach unten (höhere Felder): 7, 8, 9 */
  a=ol&(pl<<8);b=oh&((ph<<8)|(pl>>>24));for(i=0;i<5;i++){b|=oh&((b<<8)|(a>>>24));a|=ol&(a<<8)}rl|=a<<8;rh|=(b<<8)|(a>>>24);
  a=il&(pl<<7);b=ih&((ph<<7)|(pl>>>25));for(i=0;i<5;i++){b|=ih&((b<<7)|(a>>>25));a|=il&(a<<7)}rl|=a<<7;rh|=(b<<7)|(a>>>25);
  a=il&(pl<<9);b=ih&((ph<<9)|(pl>>>23));for(i=0;i<5;i++){b|=ih&((b<<9)|(a>>>23));a|=il&(a<<9)}rl|=a<<9;rh|=(b<<9)|(a>>>23);
  /* nach oben */
  b=oh&(ph>>>8);a=ol&((pl>>>8)|(ph<<24));for(i=0;i<5;i++){a|=ol&((a>>>8)|(b<<24));b|=oh&(b>>>8)}rh|=b>>>8;rl|=(a>>>8)|(b<<24);
  b=ih&(ph>>>7);a=il&((pl>>>7)|(ph<<25));for(i=0;i<5;i++){a|=il&((a>>>7)|(b<<25));b|=ih&(b>>>7)}rh|=b>>>7;rl|=(a>>>7)|(b<<25);
  b=ih&(ph>>>9);a=il&((pl>>>9)|(ph<<23));for(i=0;i<5;i++){a|=il&((a>>>9)|(b<<23));b|=ih&(b>>>9)}rh|=b>>>9;rl|=(a>>>9)|(b<<23);
  mL=rl&~(pl|ol);mH=rh&~(ph|oh);
}
/* Strahlen je Feld für das Umdrehen */
var STRAHL=(function(){
  var alle=[],f,dx,dy,x,y,r;
  for(f=0;f<64;f++){var l=[];
    for(dy=-1;dy<=1;dy++)for(dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;r=[];x=f%8+dx;y=(f>>3)+dy;
      while(x>=0&&x<8&&y>=0&&y<8){r.push(y*8+x);x+=dx;y+=dy}
      if(r.length>1)l.push(r)}
    alle.push(l)}
  return alle;
})();
/* welche Steine dreht ein Zug auf f, Ergebnis in fL/fH */
function dreht(pl,ph,ol,oh,f){
  var l=STRAHL[f],i,k,r,q,a,b,al=0,ah=0;
  for(i=0;i<l.length;i++){r=l[i];a=0;b=0;
    for(k=0;k<r.length;k++){q=r[k];
      if(q<32){if(ol>>>q&1){a|=1<<q;continue}if(pl>>>q&1){al|=a;ah|=b}}
      else{if(oh>>>(q-32)&1){b|=1<<(q-32);continue}if(ph>>>(q-32)&1){al|=a;ah|=b}}
      break}
  }
  fL=al;fH=ah;
}
function zahl(v){v-=(v>>>1)&0x55555555;v=(v&0x33333333)+((v>>>2)&0x33333333);return Math.imul((v+(v>>>4))&0x0f0f0f0f,0x01010101)>>>24}
function felder(l,h){
  var r=[],v;
  while(l){v=l&-l;r.push(31-Math.clz32(v));l^=v}
  while(h){v=h&-h;r.push(63-Math.clz32(v));h^=v}
  return r;
}
function bits(S,s){
  var l=0,h=0,i,c=String(s);
  for(i=0;i<32;i++){if(S.b.charAt(i)===c)l|=1<<i;if(S.b.charAt(i+32)===c)h|=1<<i}
  return[l,h];
}
function moeglich(S,s){var p=bits(S,s),o=bits(S,1-s);mobil(p[0],p[1],o[0],o[1]);return felder(mL,mH)}
/* ---------- Regeln ---------- */
function start(){
  var b=[],i;for(i=0;i<64;i++)b.push('.');
  b[27]=b[36]='1';b[28]=b[35]='0';
  return{b:b.join(''),d:0,p:-1,l:-1};
}
function zuege(S){return moeglich(S,S.d).map(function(f){return{f:f}})}
function tue(S,zug){
  if(!zug||typeof zug!=='object')return false;
  var f=zug.f;
  if(typeof f!=='number'||f!==Math.floor(f)||f<0||f>63||S.b.charAt(f)!=='.')return false;
  var d=S.d,p=bits(S,d),o=bits(S,1-d);
  dreht(p[0],p[1],o[0],o[1],f);
  if(!(fL|fH))return false;
  var b=S.b.split(''),w=felder(fL,fH),i;
  b[f]=String(d);for(i=0;i<w.length;i++)b[w[i]]=String(d);
  S.b=b.join('');S.l=f;S.p=-1;
  if(moeglich(S,1-d).length)S.d=1-d;
  else if(moeglich(S,d).length)S.p=1-d;
  else S.d=1-d;
  return true;
}
function punkte(S){var a=0,b=0,i;for(i=0;i<64;i++){var c=S.b.charAt(i);if(c==='0')a++;else if(c==='1')b++}return[a,b]}
function ende(S){
  if(moeglich(S,S.d).length||moeglich(S,1-S.d).length)return null;
  var p=punkte(S);
  return{sieger:p[0]>p[1]?0:p[1]>p[0]?1:-1,punkte:p,text:Math.max(p[0],p[1])+' zu '+Math.min(p[0],p[1])+' Steine'};
}
/* ---------- Bot ---------- */
var XF=[9,14,49,54],ECKE=[0,7,56,63],X_ECKE={9:0,14:7,49:56,54:63},C_ECKE={1:0,8:0,6:7,15:7,57:56,48:56,62:63,55:63};
var ORDNUNG=(function(){
  var w=[],f;
  for(f=0;f<64;f++){var x=Math.min(f%8,7-f%8),y=Math.min(f>>3,7-(f>>3)),a=Math.min(x,y),b=Math.max(x,y);
    w.push(a===0&&b===0?100:a===1&&b===1?-40:a===0&&b===1?-20:a===0&&b===2?12:a===0?8:a===2&&b===2?6:a===1?-4:2)}
  return w;
})();
/* Kanten: für jede der 6561 Belegungen ein Wert aus Sicht von "1". Ecken, sichere Randsteine, gefährliche Nachbarfelder. */
var KANTE=(function(){
  var t=new Int16Array(6561),n,i,c=[0,0,0,0,0,0,0,0];
  for(n=0;n<6561;n++){
    var r=n,w=0,sicher=[0,0,0,0,0,0,0,0],voll=true;
    for(i=0;i<8;i++){c[i]=r%3;r=(r/3)|0;if(!c[i])voll=false}
    var v=function(x){return x===1?1:x===2?-1:0};
    if(c[0])for(i=0;i<8&&c[i]===c[0];i++)sicher[i]=1;
    if(c[7])for(i=7;i>=0&&c[i]===c[7];i--)sicher[i]=1;
    if(voll)for(i=0;i<8;i++)sicher[i]=1;
    for(i=0;i<8;i++)if(sicher[i])w+=v(c[i])*(i===0||i===7?60:22);
    if(!c[0]){w-=v(c[1])*18;if(c[2])w+=v(c[2])*5}
    if(!c[7]){w-=v(c[6])*18;if(c[5])w+=v(c[5])*5}
    t[n]=w;
  }
  return t;
})();
var DREI=(function(){var t=new Int16Array(256),i,k;for(i=0;i<256;i++){var w=0,p=1;for(k=0;k<8;k++){if(i>>k&1)w+=p;p*=3}t[i]=w}return t})();
/* die Spalte a oder h als 8 Bit */
function spalte(l,h,x){var a=(l>>>x)&0x01010101,b=(h>>>x)&0x01010101;return(Math.imul(a,0x01020408)>>>24&15)|((Math.imul(b,0x01020408)>>>24&15)<<4)}
function nachbarn(l,h){
  /* alle Felder neben (l,h), Ergebnis in mL/mH */
  var wl=l&0xfefefefe,wh=h&0xfefefefe,el=l&0x7f7f7f7f,eh=h&0x7f7f7f7f;
  var sl=l|(el<<1)|(wl>>>1),sh=h|(eh<<1)|(wh>>>1);
  mL=sl|(sl<<8)|(sl>>>8)|(sh<<24);mH=sh|(sh<<8)|(sl>>>24)|(sh>>>8);
}
function wert(pl,ph,ol,oh){
  mobil(pl,ph,ol,oh);var mp=zahl(mL)+zahl(mH);
  var ecken=mL&0x81|(mH&0x81000000);
  mobil(ol,oh,pl,ph);var mo=zahl(mL)+zahl(mH);
  if(!mp&&!mo)return schluss(pl,ph,ol,oh);
  var leerL=~(pl|ol),leerH=~(ph|oh),leer=zahl(leerL)+zahl(leerH);
  /* Randsteine zu freien Feldern geben dem Gegner später Züge */
  nachbarn(leerL,leerH);
  var fp=zahl(pl&mL)+zahl(ph&mH),fo=zahl(ol&mL)+zahl(oh&mH);
  var kante=KANTE[DREI[pl&255]+2*DREI[ol&255]]+KANTE[DREI[ph>>>24]+2*DREI[oh>>>24]]+
    KANTE[DREI[spalte(pl,ph,0)]+2*DREI[spalte(ol,oh,0)]]+KANTE[DREI[spalte(pl,ph,7)]+2*DREI[spalte(ol,oh,7)]];
  var w=((mp-mo)*90/(mp+mo+2))*4+(mp-mo)*8+((fo-fp)*60/(fp+fo+2))*2+(fo-fp)*4+kante*2.2;
  if(ecken)w+=45;
  /* X-Felder neben freien Ecken */
  var i,q,k;
  for(i=0;i<4;i++){q=XF[i];k=ECKE[i];
    if((k<32?leerL>>>k:leerH>>>(k-32))&1){
      if((q<32?pl>>>q:ph>>>(q-32))&1)w-=75;else if((q<32?ol>>>q:oh>>>(q-32))&1)w+=75}}
  if(leer<22)w+=(leer&1?18:-18);
  if(leer<30)w+=((zahl(pl)+zahl(ph))-(zahl(ol)+zahl(oh)))*(30-leer)*.25;
  return w|0;
}
var STOPP={},ende_um=0,knoten=0,genau=false;
/* Merktabelle und Zuglisten liegen fest im Speicher, so hält keine Aufräumpause die Suche an */
var TTG=1<<15,TA=new Int32Array(TTG),TB=new Int32Array(TTG),TC=new Int32Array(TTG),TD=new Int32Array(TTG),TW=new Int32Array(TTG),
  TGEN=new Int32Array(TTG),TTIEFE=new Int8Array(TTG),TART=new Int8Array(TTG),TZUG=new Int8Array(TTG),gen=0;
var ZS=new Int8Array(4096),RS=new Int32Array(4096),sp=0;
function tick(){if((++knoten&255)===0&&Date.now()>=ende_um)throw STOPP}
function stand_(a,b){return a>b?10000+(a-b)*10:a<b?-10000-(b-a)*10:0}
function schluss(pl,ph,ol,oh){return stand_(zahl(pl)+zahl(ph),zahl(ol)+zahl(oh))}
/* nur noch ein Feld frei: gleich ausrechnen */
function letztes(pl,ph,ol,oh){
  var l=~(pl|ol),h=~(ph|oh),f=l?31-Math.clz32(l):63-Math.clz32(h),a=zahl(pl)+zahl(ph),b=zahl(ol)+zahl(oh),k;
  dreht(pl,ph,ol,oh,f);
  if(fL|fH){k=zahl(fL)+zahl(fH);return stand_(a+k+1,b-k)}
  dreht(ol,oh,pl,ph,f);
  if(fL|fH){k=zahl(fL)+zahl(fH);return stand_(a-k,b+k+1)}
  return stand_(a,b);
}
/* Negamax mit Alpha-Beta. Beim genauen Rechnen ist tiefe die Zahl der freien Felder. */
function suche(pl,ph,ol,oh,tiefe,alpha,beta,gepasst){
  tick();
  var leer=64-zahl(pl|ol)-zahl(ph|oh);
  if(!leer)return schluss(pl,ph,ol,oh);
  if(genau&&leer===1)return letztes(pl,ph,ol,oh);
  if(tiefe<=0)return wert(pl,ph,ol,oh);
  mobil(pl,ph,ol,oh);
  var l=mL,h=mH;
  if(!(l|h)){
    if(gepasst)return schluss(pl,ph,ol,oh);
    return -suche(ol,oh,pl,ph,tiefe,-beta,-alpha,true);
  }
  var merk=genau?leer>5:tiefe>=3,slot=0,tm=-1;
  if(merk){
    var k1=Math.imul(pl,0x9e3779b1)^Math.imul(ph,0x85ebca6b),k2=Math.imul(ol,0xc2b2ae35)^Math.imul(oh,0x27d4eb2f);
    slot=((k1^(k2>>>7)^(k1>>>15))&(TTG-1));
    if(TGEN[slot]===gen&&TA[slot]===(pl|0)&&TB[slot]===(ph|0)&&TC[slot]===(ol|0)&&TD[slot]===(oh|0)){
      tm=TZUG[slot];
      if(TTIEFE[slot]===tiefe){
        var ew=TW[slot],art=TART[slot];
        if(art===0||art===1&&ew>=beta||art===2&&ew<=alpha)return ew;
      }
    }
  }
  var von=sp,v_,i,j,f,sl,sh,al=alpha,best=-1e9,bf=-1;
  while(l){v_=l&-l;ZS[sp++]=31-Math.clz32(v_);l^=v_}
  while(h){v_=h&-h;ZS[sp++]=63-Math.clz32(v_);h^=v_}
  var n=sp-von;
  if(n>1&&(genau?leer>4:tiefe>=2)){
    /* gute Züge zuerst: gemerkter Zug, dann Ecken und wenige Antworten des Gegners */
    var eng=genau?leer>6:tiefe>=3;
    for(i=von;i<sp;i++){f=ZS[i];var r=ORDNUNG[f];
      if(f===tm)r+=100000;
      else if(eng){dreht(pl,ph,ol,oh,f);sl=pl|fL|(f<32?1<<f:0);sh=ph|fH|(f>=32?1<<(f-32):0);
        mobil(ol&~fL,oh&~fH,sl,sh);r-=(zahl(mL)+zahl(mH)+((mL&0x81)?1:0)+((mH&0x81000000)?1:0))*14}
      RS[i]=r}
    for(i=von+1;i<sp;i++){var rv=RS[i],zv=ZS[i];for(j=i-1;j>=von&&RS[j]<rv;j--){RS[j+1]=RS[j];ZS[j+1]=ZS[j]}RS[j+1]=rv;ZS[j+1]=zv}
  }
  for(i=0;i<n;i++){
    f=ZS[von+i];dreht(pl,ph,ol,oh,f);
    var xl=fL,xh=fH;
    sl=pl|xl|(f<32?1<<f:0);sh=ph|xh|(f>=32?1<<(f-32):0);
    var v;
    if(i===0)v=-suche(ol&~xl,oh&~xh,sl,sh,tiefe-1,-beta,-al,false);
    else{v=-suche(ol&~xl,oh&~xh,sl,sh,tiefe-1,-al-1,-al,false);
      if(v>al&&v<beta)v=-suche(ol&~xl,oh&~xh,sl,sh,tiefe-1,-beta,-v,false)}
    if(v>best){best=v;bf=f;if(v>al){al=v;if(al>=beta)break}}
  }
  sp=von;
  if(merk){TA[slot]=pl;TB[slot]=ph;TC[slot]=ol;TD[slot]=oh;TGEN[slot]=gen;TTIEFE[slot]=tiefe;TW[slot]=best;TART[slot]=best>=beta?1:best<=alpha?2:0;TZUG[slot]=bf}
  return best;
}
/* alle Züge an der Wurzel, der bisher beste zuerst. Gibt [Feld, Wert] zurück. */
function wurzel(p,o,zug,tiefe){
  var i,f,al=-1e9,bi=0,v;
  for(i=0;i<zug.length;i++){
    f=zug[i];dreht(p[0],p[1],o[0],o[1],f);
    var xl=fL,xh=fH,sl=p[0]|xl|(f<32?1<<f:0),sh=p[1]|xh|(f>=32?1<<(f-32):0);
    if(i===0)v=-suche(o[0]&~xl,o[1]&~xh,sl,sh,tiefe-1,-1e9,1e9,false);
    else{v=-suche(o[0]&~xl,o[1]&~xh,sl,sh,tiefe-1,-al-1,-al,false);
      if(v>al)v=-suche(o[0]&~xl,o[1]&~xh,sl,sh,tiefe-1,-1e9,-al,false)}
    if(v>al){al=v;bi=i}
  }
  var b=zug.splice(bi,1)[0];zug.unshift(b);
  return[b,al];
}
/* Leicht: meist aus dem Bauch, und dabei gern auf die schlechten Felder neben den Ecken */
function leicht(S,zug){
  var p=bits(S,S.d),o=bits(S,1-S.d),g=zug.map(function(f){
    dreht(p[0],p[1],o[0],o[1],f);
    var w=1+zahl(fL)+zahl(fH);
    if(X_ECKE[f]!==undefined&&S.b.charAt(X_ECKE[f])==='.')w*=9;
    else if(C_ECKE[f]!==undefined&&S.b.charAt(C_ECKE[f])==='.')w*=5;
    else if(ECKE.indexOf(f)>=0)w=.3;
    return w}),s=0,i;
  for(i=0;i<g.length;i++)s+=g[i];
  var r=Math.random()*s;
  for(i=0;i<g.length-1;i++){r-=g[i];if(r<0)break}
  return zug[i];
}
function bot(S,stufe,ms){
  var zug=moeglich(S,S.d);
  if(!zug.length)return null;
  /* der allererste Zug ist in alle Richtungen gleich */
  if(zug.length===1||S.l<0)return{f:zug[Math.random()*zug.length|0]};
  if(stufe<=1)return{f:leicht(S,zug)};
  /* Mittel greift ab und zu daneben */
  if(stufe===2&&Math.random()<.12)return{f:zug[Math.random()*zug.length|0]};
  var t0=Date.now(),p=bits(S,S.d),o=bits(S,1-S.d),leer=64-zahl(p[0]|o[0])-zahl(p[1]|o[1]);
  /* etwas Zufall in der Reihenfolge, damit nicht jede Partie gleich läuft */
  zug.sort(function(a,b){return ORDNUNG[b]-ORDNUNG[a]||Math.random()-.5});
  ms=ms>0?ms:90;
  ende_um=t0+Math.max(1,Math.floor(ms*(stufe===2?.3:.7)));
  knoten=0;genau=false;gen++;sp=0;
  var best=zug[0],tiefe,max=stufe===2?2:60,w=0;
  /* Endspiel: erst kurz schätzen, dann bis zum letzten Feld ausrechnen */
  var exakt=stufe>=3&&leer<=15;
  if(exakt)max=leer<=10?0:4;
  try{
    for(tiefe=1;tiefe<=max&&tiefe<=leer;tiefe++){
      var r=wurzel(p,o,zug,tiefe);best=r[0];w=r[1];
      if(Date.now()-t0>ms*.35)break;
    }
    if(exakt){genau=true;gen++;best=wurzel(p,o,zug,leer)[0]}
  }catch(e){if(e!==STOPP){genau=false;throw e}}
  genau=false;
  return{f:best};
}
return{min:2,max:2,standard:2,start:start,dran:function(S){return S.d},zuege:zuege,tue:tue,ende:ende,bot:bot,
  punkte:punkte};
})();
if(typeof module!=='undefined')module.exports=REGELN;
