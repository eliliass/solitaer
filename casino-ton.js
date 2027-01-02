/* Casino-Klänge: Glocken, Münzen, Walzenmelodie, Fanfaren und die rollende Kugel. Alles wird ausgerechnet, nichts geladen.
   Nach ton.js laden. .hell = darf glitzern (ohne den Höhenfilter der Kartenspiele). */
(function(){
if(!window.Ton||!Ton.Spur)return;
var Spur=Ton.Spur,SR=Ton.SR,TAU=6.2831853;
/* C-Dur fünftönig: passt immer zusammen */
var C5=523.25,D5=587.33,E5=659.25,G5=783.99,A5=880,C6=1046.5,D6=1174.66,E6=1318.5,G6=1567.98,A6=1760,C7=2093,E7=2637;

/* ein ausklingender Teilton, wahlweise mit gleitender Höhe */
function ton(s,t,f,laut,ab,an,bis){
  var a=s.a,i0=Math.floor(t*SR),n=Math.min(s.n-i0,Math.floor(ab*6*SR)),ph=0,i,A=Math.max(1,(an||.002)*SR);
  /* fester Ton: ausklingender Schwinger, zwei Malnehmen pro Wert statt Sinus und Exponent */
  if(!bis){
    var w=TAU*f/SR,r=Math.exp(-1/(ab*SR)),c=2*r*Math.cos(w),q=r*r,y1=0,y2=-laut*Math.sin(w)/r,y;
    for(i=0;i<n;i++){y=c*y1-q*y2;y2=y1;y1=y;a[i0+i]+=i<A?y*i/A:y}
    return s;
  }
  for(i=0;i<n;i++){ph+=TAU*(bis?f+(bis-f)*i/n:f)/SR;a[i0+i]+=Math.sin(ph)*laut*Math.exp(-i/(ab*SR))*(i<A?i/A:1)}
  return s;
}
/* Glocke: Grundton, Schwebung und zwei schiefe Obertöne */
function glocke(s,t,f,laut,ab){ton(s,t,f,laut,ab);ton(s,t,f*1.003,laut*.5,ab);ton(s,t,f*2.76,laut*.32,ab*.4);ton(s,t,f*5.4,laut*.14,ab*.18);return s}
/* Münze: zwei sehr helle Töne kurz nacheinander */
function muenze(s,t,laut,hoch){var f=2350*(hoch||1);ton(s,t,f,laut*.6,.03);ton(s,t,f*1.51,laut*.35,.025);ton(s,t+.045,f*1.335,laut,.11);ton(s,t+.045,f*2.01,laut*.4,.06);return s}
var TEIL=[0,1,1/2,1/3,1/6.4,1/8,1/9.6];
/* Blech für Fanfaren: viele Obertöne, weicher Einsatz */
function blech(s,t,f,laut,lang){
  var a=s.a,i0=Math.floor(t*SR),n=Math.min(s.n-i0,Math.floor((lang+.12)*SR)),i,k,v,p,c,o,o1,o2;
  for(i=0;i<n;i++){var x=i/SR,e=Math.min(1,x/.025)*(x<lang?1-.3*x/lang:.7*Math.max(0,1-(x-lang)/.12));
    p=TAU*f*x+(x>.18?Math.sin(TAU*5.5*x)*.35:0);c=2*Math.cos(p);o1=Math.sin(p);o2=0;v=o1;
    for(k=2;k<=6;k++){o=c*o1-o2;o2=o1;o1=o;v+=o*TEIL[k]}a[i0+i]+=v*laut*e*.55}
  return s;
}
function pauke(s,t,laut){ton(s,t,120,laut,.1,.003,55);s.papier(t,laut*.5,.02,900,60);return s}
function regen(s,von,bis,n,laut){for(var i=0;i<n;i++)muenze(s,von+(bis-von)*(i+Math.random())/n,laut*(.5+Math.random()*.5),.75+Math.random()*.6);return s}

var B={
  /* Chip auf den Tisch: Keramik */
  cwuerfel:function(){var s=new Spur(.24);ton(s,0,1320,.7,.013);ton(s,0,2210,.45,.01);ton(s,.032,1160,.38,.013);ton(s,.07,1490,.2,.01);s.papier(0,.6,.006,3200,900);return s.ende(.42)},
  cchip:function(){var s=new Spur(.28);ton(s,0,2180,.7,.016);ton(s,0,3420,.5,.012);ton(s,.028,2460,.45,.02);ton(s,.028,3900,.25,.012);s.papier(0,.7,.004,7000,1500);return s.ende(.32)},
  cwahl:function(){var s=new Spur(.4);glocke(s,0,E6,.6,.06);glocke(s,.05,A6,.6,.09);return s.ende(.2)},
  /* Hebel: Ratsche und ein Aufschwung */
  chebel:function(){var s=new Spur(.75),i;for(i=0;i<7;i++){ton(s,i*.028,900+i*120,.35,.008);s.papier(i*.028,.4,.004,5000,1200)}ton(s,.02,300,.45,.16,.02,1400);glocke(s,.22,C6,.6,.12);glocke(s,.27,G6,.5,.16);return s.raum(.2).ende(.36)},
  /* läuft in Schleife, solange die Walzen drehen: genau ein Takt */
  cwalzen:function(){
    var T=.092,n=[C5,E5,G5,C6,A5,G5,E5,G5,D5,G5,A5,D6,C6,A5,G5,E5],s=new Spur(T*n.length);
    n.forEach(function(f,i){ton(s,i*T,f*2,.45,.028);ton(s,i*T,f*4,.16,.016);ton(s,i*T,f,.3,.04);if(i%4===0)ton(s,i*T,f/2,.5,.07);s.papier(i*T,.16,.005,8000,3000)});
    var a=s.a,k,r=Math.floor(.004*SR);for(k=0;k<r;k++){a[k]*=k/r;a[a.length-1-k]*=k/r}
    var m=0;for(k=0;k<a.length;k++)m=Math.max(m,Math.abs(a[k]));for(k=0;k<a.length;k++)a[k]*=.17/m;return a;
  },
  /* die dritte Walze kriecht: Wirbel, der immer höher und schneller wird */
  cspannung:function(){
    var s=new Spur(3.1),t=0,i=0;while(t<2.85){var f=330*Math.pow(2,i/17);ton(s,t,f,.25+t*.14,.05);ton(s,t,f*1.5,.12+t*.08,.04);ton(s,t,f*2,.08+t*.05,.03);s.papier(t,.05+t*.07,.01,6000,2000);t+=Math.max(.042,.15-i*.0045);i++}
    ton(s,0,110,.25,1.4,.8,220);pauke(s,0,.7);pauke(s,.9,.6);pauke(s,1.7,.7);pauke(s,2.3,.8);return s.raum(.22).ende(.42);
  },
  cgewinn:function(){var s=new Spur(1.3);[C6,E6,G6,C7].forEach(function(f,i){glocke(s,i*.072,f,.55,.14)});glocke(s,.3,E7,.35,.22);regen(s,.18,.7,8,.3);return s.raum(.28).ende(.42)},
  cgross:function(){
    var s=new Spur(3);[[0,G5,.1],[.13,G5,.1],[.26,G5,.1],[.4,C6,.34],[.8,A5,.16],[1,C6,.16],[1.2,E6,.9]].forEach(function(x){blech(s,x[0],x[1],.3,x[2]);blech(s,x[0],x[1]/2,.2,x[2])});
    pauke(s,0,.8);pauke(s,.4,.9);pauke(s,1.2,1);[C6,E6,G6,C7,E7,G6,C7,E7].forEach(function(f,i){glocke(s,1.25+i*.085,f,.25,.14)});regen(s,.5,2.3,30,.26);return s.raum(.35).ende(.5);
  },
  /* Jackpot: Alarmklingel, Fanfare, Münzlawine */
  cjackpot:function(){
    var s=new Spur(5.2),i;for(i=0;i<22;i++)glocke(s,i*.055,i%2?E6:C6,.32,.06);
    [[1.2,C5,.12],[1.35,E5,.12],[1.5,G5,.12],[1.65,C6,.45],[2.2,A5,.2],[2.45,C6,.2],[2.7,D6,.2],[2.95,E6,1.5]].forEach(function(x){blech(s,x[0],x[1],.26,x[2]);blech(s,x[0],x[1]*1.26,.14,x[2]);blech(s,x[0],x[1]/2,.2,x[2])});
    pauke(s,1.2,.9);pauke(s,1.65,1);pauke(s,2.95,1);for(i=0;i<28;i++)glocke(s,3+i*.065,[C7,E7,G6,A6][i%4],.14,.09);regen(s,.3,4.4,90,.22);return s.raum(.4).ende(.55);
  },
  cmuenzen:function(){var s=new Spur(1.1);regen(s,0,.6,11,.5);return s.raum(.2).ende(.34)},
  czaehl:function(){var s=new Spur(.2);ton(s,0,1760,.6,.022);ton(s,0,3520,.25,.014);return s.ende(.22)},
  /* verloren: leise und weich, kein Buzzer */
  cpech:function(){var s=new Spur(.9);ton(s,0,E5,.6,.12,.02);ton(s,.14,C5,.6,.22,.02);ton(s,.14,C5/2,.3,.22,.02);return s.raum(.25).ende(.18)},
  /* Kugel im Kessel: Rollen mit dem Takt der Stege, läuft in Schleife */
  crollen:function(){
    var n=Math.floor(.6*SR),a=new Float32Array(n),x=0,y=0,i,m=0;
    for(i=0;i<n;i++){var t=i/SR,r=Math.random()*2-1;x+=(r-x)*.34;y+=(x-y)*.09;a[i]=(x-y)*(.55+.45*Math.pow(Math.abs(Math.sin(Math.PI*t/.05)),6))+Math.sin(TAU*1850*t)*.045+Math.sin(TAU*85*t)*.12}
    var r2=Math.floor(.004*SR);for(i=0;i<r2;i++){a[i]*=i/r2;a[n-1-i]*=i/r2}for(i=0;i<n;i++)m=Math.max(m,Math.abs(a[i]));for(i=0;i<n;i++)a[i]*=.2/m;return a;
  },
  /* Kugel schlägt an einen Steg: Elfenbein auf Messing */
  ckugel:function(){var s=new Spur(.3);ton(s,0,2900,.8,.012);ton(s,0,1420,.6,.02);ton(s,0,4700,.3,.02);ton(s,0,430,.5,.018);s.papier(0,.6,.003,9000,2000);return s.raum(.16).ende(.34)},
  /* Kugel trifft eine Messingraute: hell und mit Nachklang. Und: Kugel fällt auf Holz */
  craute:function(){var s=new Spur(.7);ton(s,0,3380,.6,.05);ton(s,0,5120,.35,.03);ton(s,0,2230,.5,.08);ton(s,0,620,.5,.02);s.papier(0,.7,.004,9000,2200);return s.raum(.22).ende(.4)},
  cholz:function(){var s=new Spur(.26);ton(s,0,720,.7,.016);ton(s,0,1330,.35,.01);ton(s,0,240,.6,.03);s.papier(0,.5,.006,3600,500);return s.raum(.12).ende(.3)},
  /* die Zahl steht */
  cgong:function(){var s=new Spur(2);glocke(s,0,C5,.6,.5);glocke(s,0,G5,.35,.4);glocke(s,.09,C6,.4,.45);pauke(s,0,.7);return s.raum(.4).ende(.44)}
};
/* Walzenstopp: satter Schlag und eine Glocke, jede Walze eine Stufe höher */
[C6,E6,G6].forEach(function(f,i){B['cstopp'+i]=function(){var s=new Spur(.8);pauke(s,0,1);s.papier(0,.8,.008,3500,300);glocke(s,.012,f,.6,.14);return s.raum(.18).ende(.46)}});
for(var k in B){B[k].hell=1;Ton.BAU[k]=B[k]}
})();
