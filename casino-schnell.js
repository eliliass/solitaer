/* Logik der schnellen Casinospiele: Abflug, Minen, Kugelfall, Entenmarsch, Glücksrad, Rubbellos.
   Alle Ergebnisse stehen fest, sobald der Einsatz liegt. Im Schnitt kommen je nach Spiel 96 bis 99 % zurück. */
var CS=(function(){
var zuf=typeof CR!=='undefined'?CR.zufall:function(n){return Math.floor(Math.random()*n)};
var QUOTE=.97;
function rund(x){return x<10?Math.floor(x*100+1e-9)/100:x<100?Math.floor(x*10+1e-9)/10:Math.floor(x+1e-9)}
function kugeln(n,k){for(var r=1,i=0;i<k;i++)r=r*(n-i)/(i+1);return r}
/* gewichtete Wahl: liste aus {g:Gewicht} */
function waehle(l){for(var s=0,i=0;i<l.length;i++)s+=l[i].g;var r=zuf(s);for(i=0;i<l.length;i++){if(r<l[i].g)return i;r-=l[i].g}return l.length-1}

/* ---------- Abflug ---------- P(Rakete erreicht m) = 0,97 / m */
var AB={
  neu:function(){var u=(zuf(1e6)+1)/1e6;return Math.min(1000,Math.max(1,Math.floor(QUOTE/u*100)/100))},
  wert:function(ms){return Math.exp(.00013*ms)},
  zeit:function(m){return Math.log(m)/.00013}
};
/* ---------- Minen ---------- 25 Felder */
var MI={
  WAHL:[3,5,10],
  quote:function(m,k){return k?rund(QUOTE*kugeln(25,k)/kugeln(25-m,k)):1},
  neu:function(e,m){for(var a=[],i=0;i<25;i++)a.push(i);for(i=0;i<m;i++){var j=i+zuf(25-i),t=a[i];a[i]=a[j];a[j]=t}return{e:e,m:m,b:a.slice(0,m),auf:[],ende:false}},
  tippe:function(S,f){if(S.ende||S.auf.indexOf(f)>=0||!(f>=0&&f<25))return null;if(S.b.indexOf(f)>=0){S.ende=true;S.knall=f;return false}S.auf.push(f);return true},
  topf:function(S){return Math.floor(S.e*MI.quote(S.m,S.auf.length))}
};
/* ---------- Kugelfall ---------- 12 Reihen, 13 Fächer */
var KU={
  R:12,
  FACH:{ruhig:[9,3,1.6,1.4,1.1,1,.5,1,1.1,1.4,1.6,3,9],normal:[29,10,4,2,1.1,.6,.3,.6,1.1,2,4,10,29],wild:[160,24,7.5,2,.7,.2,.2,.2,.7,2,7.5,24,160]},
  neu:function(){for(var w=[],i=0;i<12;i++)w.push(zuf(2));return w},
  fach:function(w){return w.reduce(function(a,b){return a+b},0)},
  rueck:function(a){return a.reduce(function(s,q,i){return s+q*kugeln(12,i)/4096},0)}
};
/* ---------- Entenmarsch ---------- zwölf Spuren bis zum Teich */
var EN={
  N:12,WAHL:{ruhig:.93,normal:.85,voll:.72},
  quote:function(w,k){return k?rund(QUOTE/Math.pow(EN.WAHL[w],k)):1},
  neu:function(e,w){for(var bis=0;bis<EN.N&&zuf(10000)<EN.WAHL[w]*10000;)bis++;return{e:e,w:w,k:0,bis:bis,ende:false}},
  lauf:function(S){if(S.ende)return null;if(S.k>=S.bis){S.ende=true;S.pech=true;return false}S.k++;return true},
  topf:function(S){return Math.floor(S.e*EN.quote(S.w,S.k))}
};
/* ---------- Glücksrad ---------- 20 gleich große Felder; gratis einmal am Tag */
var RA={
  FELD:[0,1.5,0,2,1,0,1.2,0,5,0,1.5,0,2,.5,0,1.2,0,1.5,0,2],
  GRATIS:[200,500,300,1000,200,500,300,2500,200,500,300,1000,200,500,300,10000,200,500,300,1000],
  dreh:function(){return zuf(20)},
  rueck:function(){return RA.FELD.reduce(function(a,b){return a+b},0)/20}
};
/* ---------- Rubbellos ---------- 9 Felder, drei gleiche gewinnen */
var RU={
  BILD:['kirsche','klee','hufeisen','stern','krone','diamant'],
  /* Gewinnstufen: Faktor und Gewicht von 10000 */
  STUFEN:[{q:0,g:7088},{q:1,g:1300},{q:2,g:1000},{q:5,g:400},{q:10,g:180},{q:50,g:30},{q:500,g:2}],
  neu:function(e,stufe){
    var s=stufe===undefined?waehle(RU.STUFEN):stufe,l=[],i,z=[0,0,0,0,0,0];
    if(s){for(i=0;i<3;i++)l.push(s-1);z[s-1]=3}
    /* auffüllen, ohne dass noch ein Dreier entsteht */
    while(l.length<9){i=zuf(6);if(z[i]<2){z[i]++;l.push(i)}}
    for(i=8;i>0;i--){var j=zuf(i+1),t=l[i];l[i]=l[j];l[j]=t}
    return{e:e,q:RU.STUFEN[s].q,s:s-1,f:l,ende:false};
  },
  rueck:function(){return RU.STUFEN.reduce(function(a,b){return a+b.q*b.g},0)/10000}
};
return{AB:AB,MI:MI,KU:KU,EN:EN,RA:RA,RU:RU,rund:rund,zuf:zuf};
})();
if(typeof module!=='undefined')module.exports=CS;
