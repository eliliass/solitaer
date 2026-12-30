/* Schach: Regeln und eigener Bot. Nur Logik, keine Anzeige.
   Felder 0..63: 0 = a8, 7 = h8, 56 = a1, 63 = h1. Platz 0 = Weiß, Platz 1 = Schwarz.
   S = {b:64 Zeichen ('.', PNBRQK weiß, pnbrqk schwarz), w:wer dran ist, r:Rochaderechte, ep:Feld oder -1,
        hm:Halbzüge ohne Bauernzug und Schlag, n:Halbzüge, hist:[Stellungsschlüssel], e:null oder Ergebnis} */
var REGELN=(function(){
var ZEICHEN='kqrbnp.PNBRQK',MAXZUEGE=1000;
/* ---------- Tafeln ---------- */
var SPRINGER=[],KOENIG=[],STRAHL=[],RECHTE=new Int8Array(64),i,d;
var RICHT=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]; /* 0-3 gerade, 4-7 schräg */
(function(){
  var sp=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],s,r,f,k,a,b,l;
  function drin(a,b){return a>=0&&a<8&&b>=0&&b<8}
  for(s=0;s<64;s++){
    r=s>>3;f=s&7;
    SPRINGER[s]=sp.filter(function(x){return drin(r+x[0],f+x[1])}).map(function(x){return (r+x[0])*8+f+x[1]});
    KOENIG[s]=RICHT.filter(function(x){return drin(r+x[0],f+x[1])}).map(function(x){return (r+x[0])*8+f+x[1]});
    STRAHL[s]=[];
    for(k=0;k<8;k++){l=[];a=r+RICHT[k][0];b=f+RICHT[k][1];while(drin(a,b)){l.push(a*8+b);a+=RICHT[k][0];b+=RICHT[k][1]}STRAHL[s][k]=l}
    RECHTE[s]=15;
  }
  RECHTE[60]=12;RECHTE[63]=14;RECHTE[56]=13;RECHTE[4]=3;RECHTE[7]=11;RECHTE[0]=7;
})();
/* ---------- Bewertung: Figurenwerte und Felder, getrennt für Mittel- und Endspiel ---------- */
var WERT_MG=[0,82,337,365,477,1025,0],WERT_EG=[0,94,281,297,512,936,0],PHASE=[0,0,1,1,2,4,0];
var TAFEL_MG=[null,
[0,0,0,0,0,0,0,0, 98,134,61,95,68,126,34,-11, -6,7,26,31,65,56,25,-20, -14,13,6,21,23,12,17,-23, -27,-2,-5,12,17,6,10,-25, -26,-4,-4,-10,3,3,33,-12, -35,-1,-20,-23,-15,24,38,-22, 0,0,0,0,0,0,0,0],
[-167,-89,-34,-49,61,-97,-15,-107, -73,-41,72,36,23,62,7,-17, -47,60,37,65,84,129,73,44, -9,17,19,53,37,69,18,22, -13,4,16,13,28,19,21,-8, -23,-9,12,10,19,17,25,-16, -29,-53,-12,-3,-1,18,-14,-19, -105,-21,-58,-33,-17,-28,-19,-23],
[-29,4,-82,-37,-25,-42,7,-8, -26,16,-18,-13,30,59,18,-47, -16,37,43,40,35,50,37,-2, -4,5,19,50,37,37,7,-2, -6,13,13,26,34,12,10,4, 0,15,15,15,14,27,18,10, 4,15,16,0,7,21,33,1, -33,-3,-14,-21,-13,-12,-39,-21],
[32,42,32,51,63,9,31,43, 27,32,58,62,80,67,26,44, -5,19,26,36,17,45,61,16, -24,-11,7,26,24,35,-8,-20, -36,-26,-12,-1,9,-7,6,-23, -45,-25,-16,-17,3,0,-5,-33, -44,-16,-20,-9,-1,11,-6,-71, -19,-13,1,17,16,7,-37,-26],
[-28,0,29,12,59,44,43,45, -24,-39,-5,1,-16,57,28,54, -13,-17,7,8,29,56,47,57, -27,-27,-16,-16,-1,17,-2,1, -9,-26,-9,-10,-2,-4,3,-3, -14,2,-11,-2,-5,2,14,5, -35,-8,11,2,8,15,-3,1, -1,-18,-9,10,-15,-25,-31,-50],
[-65,23,16,-15,-56,-34,2,13, 29,-1,-20,-7,-8,-4,-38,-29, -9,24,2,-16,-20,6,22,-22, -17,-20,-12,-27,-30,-25,-14,-36, -49,-1,-27,-39,-46,-44,-33,-51, -14,-14,-22,-46,-44,-30,-15,-27, 1,7,-8,-64,-43,-16,9,8, -15,36,12,-54,8,-28,24,14]];
var TAFEL_EG=[null,
[0,0,0,0,0,0,0,0, 178,173,158,134,147,132,165,187, 94,100,85,67,56,53,82,84, 32,24,13,5,-2,4,17,17, 13,9,-3,-7,-7,-8,3,-1, 4,7,-6,1,0,-5,-1,-8, 13,8,8,10,13,0,2,-7, 0,0,0,0,0,0,0,0],
[-58,-38,-13,-28,-31,-27,-63,-99, -25,-8,-25,-2,-9,-25,-24,-52, -24,-20,10,9,-1,-9,-19,-41, -17,3,22,22,22,11,8,-18, -18,-6,16,25,16,17,4,-18, -23,-3,-1,15,10,-3,-20,-22, -42,-20,-10,-5,-2,-20,-23,-44, -29,-51,-23,-15,-22,-18,-50,-64],
[-14,-21,-11,-8,-7,-9,-17,-24, -8,-4,7,-12,-3,-13,-4,-14, 2,-8,0,-1,-2,6,0,4, -3,9,12,9,14,10,3,2, -6,3,13,19,7,10,-3,-9, -12,-3,8,10,13,3,-7,-15, -14,-18,-7,-1,4,-9,-15,-27, -23,-9,-23,-5,-9,-16,-5,-17],
[13,10,18,15,12,12,8,5, 11,13,13,11,-3,3,8,3, 7,7,7,5,4,-3,-5,-3, 4,3,13,1,2,1,-1,2, 3,5,8,4,-5,-6,-8,-11, -4,0,-5,-1,-7,-12,-8,-16, -6,-6,0,2,-9,-9,-11,-3, -9,2,3,-1,-5,-13,4,-20],
[-9,22,22,27,27,19,10,20, -17,20,32,41,58,25,30,0, -20,6,9,49,47,35,19,9, 3,22,24,45,57,40,57,36, -18,28,19,47,31,34,39,23, -16,-27,15,6,9,17,10,5, -22,-23,-30,-16,-16,-23,-36,-32, -33,-28,-22,-43,-5,-32,-20,-41],
[-74,-35,-18,-18,-11,15,4,-17, -12,17,14,17,17,38,23,11, 10,17,23,15,20,45,44,13, -8,22,24,27,26,33,26,3, -18,-4,21,24,27,23,9,-11, -19,-3,11,21,23,16,7,-9, -27,-11,4,13,14,4,-5,-17, -53,-34,-21,-11,-28,-14,-24,-43]];
/* MG[(Figur+6)*64+Feld], aus Sicht von Weiß (Schwarz zählt negativ) */
var MG=new Int16Array(13*64),EG=new Int16Array(13*64),PH=[0,0,0,0,0,0,0,0,0,0,0,0,0];
(function(){
  var p,s;
  for(p=1;p<=6;p++){
    PH[6+p]=PH[6-p]=PHASE[p];
    for(s=0;s<64;s++){
      MG[(6+p)*64+s]=WERT_MG[p]+TAFEL_MG[p][s];EG[(6+p)*64+s]=WERT_EG[p]+TAFEL_EG[p][s];
      MG[(6-p)*64+s]=-(WERT_MG[p]+TAFEL_MG[p][s^56]);EG[(6-p)*64+s]=-(WERT_EG[p]+TAFEL_EG[p][s^56]);
    }
  }
})();
/* ---------- Zufallszahlen für die Stellungsschlüssel (fest, damit gespeicherte Partien gültig bleiben) ---------- */
var saat=0x2545F491;
function zz(){saat^=saat<<13;saat^=saat>>>17;saat^=saat<<5;return saat|0}
function zzf(n){var a=new Int32Array(n),i;for(i=0;i<n;i++)a[i]=zz();return a}
var Z1=zzf(13*64),Z2=zzf(13*64),ZS1=zz(),ZS2=zz(),ZR1=zzf(16),ZR2=zzf(16),ZE1=zzf(8),ZE2=zzf(8);
ZR1[0]=ZR2[0]=0;
/* ---------- Die Stellung, auf der gerechnet wird ---------- */
var B=new Int8Array(64),seite=1,rechte=0,ep=-1,hm=0,koenigW=60,koenigS=4,h1=0,h2=0,mg=0,eg=0,phase=0;
var TIEF=1100,U_schlag=new Int8Array(TIEF),U_rechte=new Int8Array(TIEF),U_ep=new Int8Array(TIEF),U_hm=new Int32Array(TIEF),U_h1=new Int32Array(TIEF),U_h2=new Int32Array(TIEF),U_mg=new Int32Array(TIEF),U_eg=new Int32Array(TIEF),U_ph=new Int8Array(TIEF),uz=0;
var pfad=[];
function schluessel(){return (h2>>>11)*4294967296+(h1>>>0)}
function epHash(){if(ep>=0){h1^=ZE1[ep&7];h2^=ZE2[ep&7]}}
function setze(b,s,r,e,h){
  var i,p,x;mg=eg=phase=0;h1=h2=0;uz=0;
  for(i=0;i<64;i++){
    x=ZEICHEN.indexOf(b.charAt(i));p=x<0?0:x-6;B[i]=p;
    if(p){x=(p+6)*64+i;mg+=MG[x];eg+=EG[x];phase+=PH[p+6];h1^=Z1[x];h2^=Z2[x];if(p===6)koenigW=i;else if(p===-6)koenigS=i}
  }
  seite=s;rechte=r;ep=e;hm=h;
  if(seite<0){h1^=ZS1;h2^=ZS2}
  h1^=ZR1[rechte];h2^=ZR2[rechte];epHash();
}
function lade(S){
  setze(S.b,S.w?-1:1,S.r,S.ep,S.hm);
  pfad=S.hist&&S.hist.length?S.hist.slice():[schluessel()];
}
function brettText(){var t='',i;for(i=0;i<64;i++)t+=ZEICHEN.charAt(B[i]+6);return t}
function angegriffen(s,von){ /* von: 1 Weiß, -1 Schwarz */
  var f=s&7,i,k,l,p,n;
  if(von>0){if(s<56){if(f>0&&B[s+7]===1)return true;if(f<7&&B[s+9]===1)return true}}
  else if(s>7){if(f>0&&B[s-9]===-1)return true;if(f<7&&B[s-7]===-1)return true}
  l=SPRINGER[s];n=2*von;for(i=0;i<l.length;i++)if(B[l[i]]===n)return true;
  l=KOENIG[s];n=6*von;for(i=0;i<l.length;i++)if(B[l[i]]===n)return true;
  for(k=0;k<8;k++){
    l=STRAHL[s][k];
    for(i=0;i<l.length;i++){p=B[l[i]];if(p){p*=von;if(p===5||(k<4?p===4:p===3))return true;break}}
  }
  return false;
}
function imSchach(){return angegriffen(seite>0?koenigW:koenigS,-seite)}
/* ---------- Zugerzeugung: Zug = von | nach<<6 | Umwandlung<<12 | Art<<15 (1 Doppelschritt, 2 en passant, 3 Rochade) ---------- */
var ZUG=new Int32Array(160*256),PUNKT=new Int32Array(160*256);
function bauern(n,von,nach,art){
  if(nach<8||nach>55){var u;for(u=5;u>=2;u--)ZUG[n++]=von|nach<<6|u<<12|art<<15}
  else ZUG[n++]=von|nach<<6|art<<15;
  return n;
}
/* schreibt die Züge ab Stelle n, gibt das Ende zurück. nurSchlag: Schläge und Damenumwandlungen */
function erzeuge(n,nurSchlag){
  var s,p,a,i,l,k,t,z,f,ende,von;
  for(s=0;s<64;s++){
    p=B[s]*seite;if(p<=0)continue;
    if(p===1){
      f=s&7;von=s;t=s-8*seite;
      if(B[t]===0){
        if(!nurSchlag){
          n=bauern(n,von,t,0);
          if((seite>0?s>=48&&s<56:s>=8&&s<16)&&B[t-8*seite]===0)ZUG[n++]=von|(t-8*seite)<<6|1<<15;
        }else if(t<8||t>55)ZUG[n++]=von|t<<6|5<<12;
      }
      if(f>0){a=t-1;if(B[a]*seite<0)n=bauern(n,von,a,0);else if(a===ep)ZUG[n++]=von|a<<6|2<<15}
      if(f<7){a=t+1;if(B[a]*seite<0)n=bauern(n,von,a,0);else if(a===ep)ZUG[n++]=von|a<<6|2<<15}
    }else if(p===2||p===6){
      l=p===2?SPRINGER[s]:KOENIG[s];
      for(i=0;i<l.length;i++){t=l[i];z=B[t]*seite;if(z<0||(z===0&&!nurSchlag))ZUG[n++]=s|t<<6}
    }else{
      k=p===3?4:0;ende=p===4?4:8;
      for(;k<ende;k++){
        l=STRAHL[s][k];
        for(i=0;i<l.length;i++){t=l[i];z=B[t]*seite;if(z===0){if(!nurSchlag)ZUG[n++]=s|t<<6}else{if(z<0)ZUG[n++]=s|t<<6;break}}
      }
    }
  }
  if(!nurSchlag&&rechte){
    var h=seite>0?60:4,kr=seite>0?rechte&3:rechte>>2;
    if(kr&&B[h]===6*seite&&!angegriffen(h,-seite)){
      if(kr&1&&B[h+1]===0&&B[h+2]===0&&B[h+3]===4*seite&&!angegriffen(h+1,-seite))ZUG[n++]=h|(h+2)<<6|3<<15;
      if(kr&2&&B[h-1]===0&&B[h-2]===0&&B[h-3]===0&&B[h-4]===4*seite&&!angegriffen(h-1,-seite))ZUG[n++]=h|(h-2)<<6|3<<15;
    }
  }
  return n;
}
function weg(p,s){var x=(p+6)*64+s;mg-=MG[x];eg-=EG[x];phase-=PH[p+6];h1^=Z1[x];h2^=Z2[x];B[s]=0}
function hin(p,s){var x=(p+6)*64+s;mg+=MG[x];eg+=EG[x];phase+=PH[p+6];h1^=Z1[x];h2^=Z2[x];B[s]=p}
/* führt aus; false (und schon zurückgenommen), wenn der eigene König danach im Schach stünde */
function mache(m){
  var von=m&63,nach=m>>6&63,um=m>>12&7,art=m>>15,p=B[von],cap=B[nach],u=uz++;
  U_rechte[u]=rechte;U_ep[u]=ep;U_hm[u]=hm;U_h1[u]=h1;U_h2[u]=h2;U_mg[u]=mg;U_eg[u]=eg;U_ph[u]=phase;
  epHash();ep=-1;
  if(cap)weg(cap,nach);
  weg(p,von);
  if(art===2){var s=nach+8*seite;cap=-seite;weg(cap,s)}
  U_schlag[u]=cap;
  hin(um?um*seite:p,nach);
  if(art===3){var tv=nach>von?von+3:von-4,tn=nach>von?von+1:von-1,t=B[tv];weg(t,tv);hin(t,tn)}
  if(p===6)koenigW=nach;else if(p===-6)koenigS=nach;
  var nr=rechte&RECHTE[von]&RECHTE[nach];
  if(nr!==rechte){h1^=ZR1[rechte]^ZR1[nr];h2^=ZR2[rechte]^ZR2[nr];rechte=nr}
  if(art===1){var f=nach&7;if((f>0&&B[nach-1]===-seite)||(f<7&&B[nach+1]===-seite)){ep=(von+nach)>>1;epHash()}}
  hm=(cap||p===seite)?0:hm+1;
  var ich=seite;seite=-seite;h1^=ZS1;h2^=ZS2;
  if(angegriffen(ich>0?koenigW:koenigS,seite)){nimm(m);return false}
  return true;
}
function nimm(m){
  var von=m&63,nach=m>>6&63,um=m>>12&7,art=m>>15,u=--uz,cap=U_schlag[u],p;
  seite=-seite;
  p=um?seite:B[nach];B[nach]=0;B[von]=p;
  if(art===2)B[nach+8*seite]=cap;else B[nach]=cap;
  if(art===3){var tv=nach>von?von+3:von-4,tn=nach>von?von+1:von-1;B[tv]=B[tn];B[tn]=0}
  if(p===6)koenigW=von;else if(p===-6)koenigS=von;
  rechte=U_rechte[u];ep=U_ep[u];hm=U_hm[u];h1=U_h1[u];h2=U_h2[u];mg=U_mg[u];eg=U_eg[u];phase=U_ph[u];
}
function erlaubte(){
  var n=erzeuge(0,false),l=[],i;
  for(i=0;i<n;i++){var m=ZUG[i];if(mache(m)){nimm(m);l.push(m)}}
  return l;
}
function hatZug(){
  var basis=157*256,n=erzeuge(basis,false),i;
  for(i=basis;i<n;i++)if(mache(ZUG[i])){nimm(ZUG[i]);return true}
  return false;
}
/* Kein Matt mehr möglich: nur Könige, ein einzelner Springer oder Läufer, oder nur gleichfarbige Läufer */
function zuWenig(){
  var i,p,springer=0,hell=0,dunkel=0;
  for(i=0;i<64;i++){
    p=B[i];if(!p)continue;if(p<0)p=-p;
    if(p===6)continue;
    if(p===2)springer++;else if(p===3){if(((i>>3)+i)&1)dunkel++;else hell++}else return false;
  }
  if(springer)return springer===1&&!hell&&!dunkel;
  return !(hell&&dunkel);
}
/* ---------- Zug als JSON ---------- */
var UM=['','','n','b','r','q'];
function alsZug(m){var z={von:m&63,nach:m>>6&63},u=m>>12&7;if(u)z.um=UM[u];return z}
function finde(z){
  if(!z||typeof z!=='object')return 0;
  var v=z.von,n=z.nach,u=z.um;
  if(v!==(v|0)||n!==(n|0)||v<0||v>63||n<0||n>63)return 0;
  if(u!==undefined&&u!==null&&(typeof u!=='string'||UM.indexOf(u)<2))return 0;
  var l=erlaubte(),i;
  for(i=0;i<l.length;i++){var m=l[i];if((m&63)===v&&(m>>6&63)===n&&UM[m>>12&7]===(u||''))return m}
  return 0;
}
function gueltig(S){return !!S&&typeof S.b==='string'&&S.b.length===64&&!S.e}
function start(){
  var S={b:'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR',w:0,r:15,ep:-1,hm:0,n:0,hist:[],e:null};
  setze(S.b,1,15,-1,0);S.hist=[schluessel()];return S;
}
function tue(S,z){
  if(!gueltig(S))return false;
  lade(S);
  var m=finde(z);if(!m)return false;
  mache(m);uz=0;
  if(ep>=0){ /* en passant gilt nur als Teil der Stellung, wenn der Schlag wirklich erlaubt ist */
    var l=erlaubte(),i,geht=false;for(i=0;i<l.length;i++)if(l[i]>>15===2)geht=true;
    if(!geht){epHash();ep=-1}
  }
  var alt=S.r,k=schluessel(),mal=0,j;
  S.b=brettText();S.w=seite>0?0:1;S.r=rechte;S.ep=ep;S.hm=hm;S.n++;
  if(hm===0||alt!==rechte)S.hist=[];
  S.hist.push(k);
  for(j=0;j<S.hist.length;j++)if(S.hist[j]===k)mal++;
  var matt=!hatZug(),schach=imSchach();
  if(matt&&schach)S.e={sieger:1-S.w,text:'Schachmatt'};
  else if(matt)S.e={sieger:-1,text:'Patt: kein Zug möglich, aber kein Schach'};
  else if(zuWenig())S.e={sieger:-1,text:'Zu wenig Material für ein Matt'};
  else if(mal>=3)S.e={sieger:-1,text:'Dreimal dieselbe Stellung'};
  else if(hm>=100)S.e={sieger:-1,text:'50 Züge ohne Schlag und ohne Bauernzug'};
  else if(S.n>=MAXZUEGE)S.e={sieger:-1,text:'Die Partie ist zu lang geworden'};
  return true;
}
/* ---------- Bot ---------- */
var MATT=30000,TT_N=1<<19,TT_k,TT_z,TT_w,TT_t,TT_a,HIST,KILL,knoten=0,schluss=0,stop=false,bericht={tiefe:0,knoten:0,ms:0,wert:0,buch:false};
function speicher(){
  if(TT_k)return;
  TT_k=new Int32Array(TT_N);TT_z=new Int32Array(TT_N);TT_w=new Int16Array(TT_N);TT_t=new Int8Array(TT_N);TT_a=new Uint8Array(TT_N);
  HIST=new Int32Array(13*64);KILL=new Int32Array(2*256);
}
var bW=new Int8Array(8),bS=new Int8Array(8);
var FREI_MG=[0,5,8,15,30,55,90,0],FREI_EG=[0,12,18,32,58,100,160,0];
function mitte(s){var r=s>>3,f=s&7;return Math.max(3-r,r-4)+Math.max(3-f,f-4)}
/* Bewertung aus Sicht dessen, der dran ist */
function bewerte(){
  var m=mg,e=eg,s,p,f,r,i,lw=0,ls=0,mw=0,ms=0,pw=0,ps=0;
  /* Bauern je Linie: bW = am weitesten hinten stehender weißer Bauer (Reihe), 0 = keiner */
  for(i=0;i<8;i++){bW[i]=0;bS[i]=7}
  for(s=8;s<56;s++){
    p=B[s];
    if(p===1){f=s&7;r=s>>3;pw++;if(r>bW[f]){if(bW[f]){m-=10;e-=18}bW[f]=r}else{m-=10;e-=18}}
    else if(p===-1){f=s&7;r=s>>3;ps++;if(r<bS[f]){if(bS[f]<7){m+=10;e+=18}bS[f]=r}else{m+=10;e+=18}}
  }
  for(s=0;s<64;s++){
    p=B[s];if(!p)continue;f=s&7;r=s>>3;
    if(p===1){
      if(!(f>0&&bW[f-1])&&!(f<7&&bW[f+1])){m-=12;e-=12}
      /* Freibauer: kein gegnerischer Bauer mehr davor auf drei Linien */
      var frei=true;for(i=f>0?f-1:0;i<=(f<7?f+1:7);i++)if(bS[i]<r){frei=false;break}
      if(frei){m+=FREI_MG[7-r];e+=FREI_EG[7-r]}
    }else if(p===-1){
      if(!(f>0&&bS[f-1]<7)&&!(f<7&&bS[f+1]<7)){m+=12;e+=12}
      var fr=true;for(i=f>0?f-1:0;i<=(f<7?f+1:7);i++)if(bW[i]>r){fr=false;break}
      if(fr){m-=FREI_MG[r];e-=FREI_EG[r]}
    }else if(p===4){mw+=5;if(!bW[f]){m+=bS[f]<7?12:28;e+=6}}
    else if(p===-4){ms+=5;if(bS[f]===7){m-=bW[f]?12:28;e-=6}}
    else if(p===3){lw++;mw+=3;beweg(s,4,1);m+=4*(beweglich-6);e+=4*(beweglich-6)}
    else if(p===-3){ls++;ms+=3;beweg(s,4,-1);m-=4*(beweglich-6);e-=4*(beweglich-6)}
    else if(p===2){mw+=3}
    else if(p===-2){ms+=3}
    else if(p===5){mw+=9}
    else if(p===-5){ms+=9}
  }
  if(lw>1){m+=28;e+=48}
  if(ls>1){m-=28;e-=48}
  /* Bauernschild vor dem König */
  m+=schild(koenigW,1)-schild(koenigS,-1);
  var ph=phase>24?24:phase,w=(m*ph+e*(24-ph))/24|0;
  /* Mattführung: gegnerischen König an den Rand, eigenen König heran */
  var abst=Math.abs((koenigW>>3)-(koenigS>>3))+Math.abs((koenigW&7)-(koenigS&7));
  if(!ps&&mw>=ms+4)w+=12*mitte(koenigS)+5*(14-abst);
  if(!pw&&ms>=mw+4)w-=12*mitte(koenigW)+5*(14-abst);
  /* ohne Bauern und mit kaum Vorsprung ist meist nichts mehr zu holen */
  if((w>0&&!pw&&mw-ms<4)||(w<0&&!ps&&ms-mw<4))w=w/4|0;
  w=seite>0?w:-w;
  if(hm>20)w=w*(120-hm)/100|0;
  return w+10;
}
var beweglich=0;
function beweg(s,ab,farbe){
  var k,i,l,p,n=0;
  for(k=ab;k<ab+4;k++){l=STRAHL[s][k];for(i=0;i<l.length;i++){p=B[l[i]];if(p===0)n++;else{if(p*farbe<0)n++;break}}}
  beweglich=n;
}
function schild(k,farbe){
  var r=k>>3,f=k&7,i,n=0,a;
  if(farbe>0?r<6:r>1)return -18;
  for(i=f>0?f-1:0;i<=(f<7?f+1:7);i++){
    a=(r-farbe)*8+i;
    if(B[a]===farbe)n+=14;else if(B[a-8*farbe]===farbe)n+=7;else n-=8;
  }
  return n;
}
function wiederholt(){
  var k=schluessel(),n=pfad.length,i,ab=n-1-hm;
  for(i=n-3;i>=0&&i>=ab;i-=2)if(pfad[i]===k)return true;
  return false;
}
var OPFER=[0,100,320,330,500,900,2000];
function ordne(von,bis,ttz,ply){
  var i,m,p,cap,s;
  for(i=von;i<bis;i++){
    m=ZUG[i];
    if(m===ttz){PUNKT[i]=2000000000;continue}
    p=B[m&63];cap=B[m>>6&63];
    if(cap||m>>15===2)s=1000000+OPFER[cap<0?-cap:cap||1]*10-(p<0?-p:p);
    else if(m>>12&7)s=(m>>12&7)===5?900000:-900000;
    else if(m===KILL[ply*2])s=800000;
    else if(m===KILL[ply*2+1])s=790000;
    else s=HIST[(p+6)*64+(m>>6&63)];
    PUNKT[i]=s;
  }
}
function hole(i,bis){
  var j,b=i,x=PUNKT[i];
  for(j=i+1;j<bis;j++)if(PUNKT[j]>x){x=PUNKT[j];b=j}
  if(b!==i){var m=ZUG[i];ZUG[i]=ZUG[b];ZUG[b]=m;PUNKT[b]=PUNKT[i];PUNKT[i]=x}
  return ZUG[i];
}
function uhr(){if((++knoten&255)===0&&Date.now()>=schluss)stop=true}
function ruhe(alpha,beta,ply,qt){
  uhr();if(stop)return 0;
  var schach=qt<3&&imSchach(),stand=-MATT+ply;
  if(!schach){
    stand=bewerte();
    if(stand>=beta)return stand;
    if(stand>alpha)alpha=stand;
  }
  if(ply>=150||qt>=12)return schach?bewerte():stand;
  var von=ply*256,bis=erzeuge(von,!schach),i,m,w,best=stand,legal=0;
  ordne(von,bis,0,ply);
  for(i=von;i<bis;i++){
    m=hole(i,bis);
    if(!schach){
      var cap=B[m>>6&63];if(cap<0)cap=-cap;
      var op=OPFER[cap||(m>>15===2?1:0)];
      if(!(m>>12&7)){
        if(stand+op+200<=alpha)continue;
        /* teure Figur auf billige, vom Bauern gedeckte: lohnt nicht */
        var p=B[m&63];if(p<0)p=-p;
        if(OPFER[p]>op+50&&p!==6){var t=m>>6&63,f=t&7,a=t-8*seite;if(a>=0&&a<64&&((f>0&&B[a-1]===-seite)||(f<7&&B[a+1]===-seite)))continue}
      }
    }
    if(!mache(m))continue;
    legal++;
    w=-ruhe(-beta,-alpha,ply+1,qt+1);
    nimm(m);
    if(stop)return 0;
    if(w>best){best=w;if(w>alpha){alpha=w;if(w>=beta)break}}
  }
  if(schach&&!legal)return -MATT+ply;
  return best;
}
function hatFiguren(){var i;for(i=0;i<64;i++){var p=B[i]*seite;if(p>1&&p<6)return true}return false}
function suche(t,alpha,beta,ply,nullOk){
  if(hm>=100||wiederholt()||(phase<=1&&zuWenig()))return 0;
  if(alpha<-MATT+ply)alpha=-MATT+ply;
  if(beta>MATT-ply-1)beta=MATT-ply-1;
  if(alpha>=beta)return alpha;
  var schach=imSchach();
  if(schach)t++;
  if(t<=0||ply>=100)return ruhe(alpha,beta,ply,0);
  uhr();if(stop)return 0;
  var pv=beta-alpha>1,idx=h1&(TT_N-1),ttz=0,w;
  if(TT_k[idx]===h2){
    ttz=TT_z[idx];
    if(TT_t[idx]>=t&&!pv){
      w=TT_w[idx];if(w>MATT-200)w-=ply;else if(w<200-MATT)w+=ply;
      var a=TT_a[idx];if(a===1||(a===2&&w>=beta)||(a===3&&w<=alpha))return w;
    }
  }
  var stat=0;
  if(!pv&&!schach){
    stat=bewerte();
    if(t<=4&&stat-90*t>=beta&&beta<MATT-200)return stat;
    if(nullOk&&t>=3&&stat>=beta&&hatFiguren()){
      var aep=ep,ahm=hm,a1=h1,a2=h2;
      epHash();ep=-1;seite=-seite;h1^=ZS1;h2^=ZS2;hm=0;pfad.push(schluessel());
      w=-suche(t-3-(t>5?1:0),-beta,-beta+1,ply+1,false);
      pfad.pop();seite=-seite;ep=aep;hm=ahm;h1=a1;h2=a2;
      if(stop)return 0;
      if(w>=beta)return w>MATT-200?beta:w;
    }
  }
  var von=ply*256,bis=erzeuge(von,false),i,m,legal=0,best=-MATT,bm=0,a0=alpha,ruhig,red;
  ordne(von,bis,ttz,ply);
  for(i=von;i<bis;i++){
    m=hole(i,bis);
    ruhig=!B[m>>6&63]&&!(m>>12&7)&&m>>15!==2;
    var figur=B[m&63];
    if(!mache(m))continue;
    legal++;
    var gibt=ruhig&&imSchach();
    if(!pv&&!schach&&ruhig&&!gibt&&best>200-MATT&&((t<=3&&legal>3+t*t*2)||(t<=2&&stat+110*t<=alpha))){nimm(m);continue}
    pfad.push(schluessel());
    if(legal===1)w=-suche(t-1,-beta,-alpha,ply+1,true);
    else{
      red=0;
      if(t>=3&&legal>3&&ruhig&&!schach&&!gibt){red=legal>8&&t>4?2:1;if(legal>20&&t>5)red=3;if(pv&&red>1)red--}
      w=-suche(t-1-red,-alpha-1,-alpha,ply+1,true);
      if(red&&w>alpha&&!stop)w=-suche(t-1,-alpha-1,-alpha,ply+1,true);
      if(w>alpha&&w<beta&&!stop)w=-suche(t-1,-beta,-alpha,ply+1,true);
    }
    pfad.pop();nimm(m);
    if(stop)return 0;
    if(w>best){
      best=w;bm=m;
      if(w>alpha){
        alpha=w;
        if(w>=beta){
          if(ruhig){
            if(KILL[ply*2]!==m){KILL[ply*2+1]=KILL[ply*2];KILL[ply*2]=m}
            var hi=(figur+6)*64+(m>>6&63);HIST[hi]+=t*t;if(HIST[hi]>500000)for(var j=0;j<HIST.length;j++)HIST[j]>>=1;
          }
          break;
        }
      }
    }
  }
  if(!legal)return schach?-MATT+ply:0;
  if(TT_k[idx]!==h2||t>=TT_t[idx]-2||best>=beta){
    TT_k[idx]=h2;TT_z[idx]=bm;TT_t[idx]=t;TT_a[idx]=best>=beta?2:best>a0?1:3;
    TT_w[idx]=best>MATT-200?best+ply:best<200-MATT?best-ply:best;
  }
  return best;
}
/* alle Wurzelzüge mit wachsender Tiefe, bis die Zeit um ist */
function tiefensuche(zuege,ms,maxTiefe){
  speicher();
  var t0=Date.now(),best=zuege[0],t,i,w,alpha,m,hier;
  schluss=t0+ms;stop=false;knoten=0;KILL.fill(0);
  for(i=0;i<HIST.length;i++)HIST[i]>>=3;
  bericht={tiefe:0,knoten:0,ms:0,wert:0,buch:false};
  /* Schläge zuerst, falls die erste Runde nicht fertig wird */
  zuege.sort(function(a,b){return Math.abs(B[b>>6&63])-Math.abs(B[a>>6&63])});best=zuege[0];
  for(t=1;t<=maxTiefe;t++){
    alpha=-MATT;hier=0;
    for(i=0;i<zuege.length;i++){
      m=zuege[i];mache(m);pfad.push(schluessel());
      if(i===0)w=-suche(t-1,-MATT,MATT,1,true);
      else{
        w=-suche(t-1,-alpha-1,-alpha,1,true);
        if(w>alpha&&!stop)w=-suche(t-1,-MATT,-alpha,1,true);
      }
      pfad.pop();nimm(m);
      if(stop)break;
      if(w>alpha){alpha=w;hier=m}
    }
    if(hier){best=hier;bericht.wert=alpha;zuege.splice(zuege.indexOf(hier),1);zuege.unshift(hier)}
    if(stop)break;
    bericht.tiefe=t;
    if(alpha>MATT-200&&MATT-alpha<=t)break;
  }
  bericht.knoten=knoten;bericht.ms=Date.now()-t0;
  return best;
}
/* kleines Eröffnungswissen, damit nicht jede Partie gleich beginnt */
var LINIEN=['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6',
'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6','e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 e7e5','e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7','e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5',
'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8','d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8','d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8',
'g1f3 d7d5 g2g3 g8f6 f1g2 e7e6 e1g1 f8e7','c2c4 e7e5 b1c3 g8f6 g1f3 b8c6'];
var buch=null;
function feld(t){return (8-+t[1])*8+t.charCodeAt(0)-97}
function baueBuch(){
  buch={};
  LINIEN.forEach(function(l){
    setze('rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR',1,15,-1,0);
    l.split(' ').forEach(function(t){
      var k=schluessel(),von=feld(t),nach=feld(t.slice(2)),n=erzeuge(0,false),i;
      (buch[k]||(buch[k]=[])).push({von:von,nach:nach});
      for(i=0;i<n;i++)if((ZUG[i]&63)===von&&(ZUG[i]>>6&63)===nach){mache(ZUG[i]);break}
    });
  });
}
function zufall(n){return Math.floor(Math.random()*n)}
function bot(S,stufe,ms){
  if(!gueltig(S))return null;
  ms=ms||90;
  var t0=Date.now();
  if(stufe>=2){
    if(!buch)baueBuch();
    var b=S.n<12&&S.hist.length&&buch[S.hist[S.hist.length-1]];
    if(b){bericht={tiefe:0,knoten:0,ms:0,wert:0,buch:true};var z=b[zufall(b.length)];return{von:z.von,nach:z.nach}}
  }
  lade(S);
  var l=erlaubte();
  if(!l.length)return null;
  if(l.length===1)return alsZug(l[0]);
  if(stufe<=1){
    /* Leicht: spielt fast blind und setzt nie absichtlich matt */
    var harmlos=l.filter(function(m){mache(m);var matt=imSchach()&&!hatZug();nimm(m);return !matt});
    if(!harmlos.length)harmlos=l;
    var schlag=harmlos.filter(function(m){return B[m>>6&63]!==0});
    if(schlag.length&&Math.random()<.25)return alsZug(schlag[zufall(schlag.length)]);
    return alsZug(harmlos[zufall(harmlos.length)]);
  }
  if(stufe===2){
    speicher();TT_k.fill(0);
    schluss=t0+ms-10;stop=false;knoten=0;KILL.fill(0);
    var best=l[zufall(l.length)],bw=-1e9;
    for(var i=0;i<l.length;i++){
      mache(l[i]);pfad.push(schluessel());
      var w=-suche(1,-MATT,MATT,1,false)+Math.random()*70;
      pfad.pop();nimm(l[i]);
      if(stop)break;
      if(w>bw){bw=w;best=l[i]}
    }
    bericht={tiefe:2,knoten:knoten,ms:Date.now()-t0,wert:bw|0,buch:false};
    return alsZug(best);
  }
  return alsZug(tiefensuche(l,Math.max(1,ms-8-(Date.now()-t0)),60));
}
/* ---------- nur zum Prüfen und für die Anzeige ---------- */
function vonFen(t){
  var a=t.split(' '),b='';
  a[0].replace(/\//g,'').split('').forEach(function(c){b+=/\d/.test(c)?'........'.slice(0,+c):c});
  var r=(a[2].indexOf('K')>=0?1:0)|(a[2].indexOf('Q')>=0?2:0)|(a[2].indexOf('k')>=0?4:0)|(a[2].indexOf('q')>=0?8:0);
  var S={b:b,w:a[1]==='b'?1:0,r:r,ep:a[3]&&a[3]!=='-'?feld(a[3]):-1,hm:+a[4]||0,n:0,hist:[],e:null};
  setze(b,S.w?-1:1,r,S.ep,S.hm);S.hist=[schluessel()];return S;
}
function zaehle(t,ply){
  var von=ply*256,bis=erzeuge(von,false),i,n=0;
  for(i=von;i<bis;i++){if(!mache(ZUG[i]))continue;n+=t>1?zaehle(t-1,ply+1):1;nimm(ZUG[i])}
  return n;
}
return{
  min:2,max:2,standard:2,
  start:start,
  dran:function(S){return S.w},
  zuege:function(S){if(!gueltig(S))return[];lade(S);return erlaubte().map(alsZug)},
  tue:tue,
  ende:function(S){return S.e?{sieger:S.e.sieger,text:S.e.text}:null},
  bot:bot,
  /* Feld des Königs, der gerade im Schach steht, sonst -1 */
  schach:function(S){lade(S);return imSchach()?(seite>0?koenigW:koenigS):-1},
  perft:function(S,t){lade(S);return t>0?zaehle(t,0):1},
  fen:vonFen,
  bericht:function(){return bericht}
};
})();
if(typeof module!=='undefined')module.exports=REGELN;
