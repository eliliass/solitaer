/* Schiffe versenken, nur die Logik. Aufbau: BRETT.md
   S.f[p]   Flotte von Platz p: je Schiff [x,y,quer]  (Länge aus LAENGEN)
   S.s[p]   Schüsse von Platz p auf den Gegner, 100 Zeichen: 0 offen, 1 Wasser, 2 Treffer, 3 versenkt */
var REGELN=(function(){
  var LAENGEN=[5,4,3,3,2],NAMEN=['Flugzeugträger','Schlachtschiff','Kreuzer','U-Boot','Zerstörer'],UMBAU=600;
  function ganz(v,max){return typeof v==='number'&&v%1===0&&v>=0&&v<max}
  function felder(i,x,y,q){var l=[],k;for(k=0;k<LAENGEN[i];k++)l.push(q?y*10+x+k:(y+k)*10+x);return l}
  /* Passt Schiff i an diese Stelle? Schiffe berühren sich nicht, auch nicht über Eck */
  function passt(flotte,i,x,y,q){
    var L=LAENGEN[i],w=q?L:1,h=q?1:L,j,o,ow,oh;
    if(!ganz(x,10)||!ganz(y,10)||x+w>10||y+h>10)return false;
    for(j=0;j<flotte.length;j++){
      o=flotte[j];if(j===i||!o)continue;
      ow=o[2]?LAENGEN[j]:1;oh=o[2]?1:LAENGEN[j];
      if(x<=o[0]+ow&&o[0]<=x+w&&y<=o[1]+oh&&o[1]<=y+h)return false;
    }
    return true;
  }
  function mische(){
    for(;;){
      var f=[],i,t,x,y,q;
      for(i=0;i<5;i++){
        for(t=0;t<200;t++){q=Math.random()<.5?1:0;x=Math.random()*10|0;y=Math.random()*10|0;if(passt(f,i,x,y,q))break}
        if(t===200)break;f.push([x,y,q]);
      }
      if(f.length===5)return f;
    }
  }
  function setz(s,i,c){return s.slice(0,i)+c+s.slice(i+1)}
  function nachbarn(i,diagonal){
    var x=i%10,y=i/10|0,l=[],a,b;
    for(a=-1;a<=1;a++)for(b=-1;b<=1;b++){
      if((!a&&!b)||(!diagonal&&a&&b))continue;
      if(x+a>=0&&x+a<10&&y+b>=0&&y+b<10)l.push((y+b)*10+x+a);
    }
    return l;
  }
  function schiffBei(flotte,i){for(var j=0;j<5;j++)if(felder(j,flotte[j][0],flotte[j][1],flotte[j][2]).indexOf(i)>=0)return j;return -1}
  function versenkt(S,p,j){ /* hat p das Schiff j des Gegners versenkt? */
    var o=S.f[1-p][j];return S.s[p][o[1]*10+o[0]]==='3';
  }
  function offen(s){var l=[],i;for(i=0;i<100;i++)if(s[i]==='0')l.push(i);return l}
  function zufall(l){return l[Math.random()*l.length|0]}

  /* ---------- Bots: sehen ausschließlich die eigenen Schussergebnisse s ---------- */
  /* Längen der noch schwimmenden Schiffe: versenkte Gruppen berühren sich nie, also eindeutig */
  function rest(s){
    var l=LAENGEN.slice(),da={},i,n,k;
    for(i=0;i<100;i++){
      if(s[i]!=='3'||da[i])continue;
      var stapel=[i];da[i]=1;n=0;
      while(stapel.length){var a=stapel.pop();n++;nachbarn(a,false).forEach(function(b){if(s[b]==='3'&&!da[b]){da[b]=1;stapel.push(b)}})}
      k=l.indexOf(n);if(k>=0)l.splice(k,1);
    }
    return l;
  }
  function jagd(s,frei){
    var tr=[],i;for(i=0;i<100;i++)if(s[i]==='2')tr.push(i);
    if(!tr.length)return zufall(frei);
    var ziel=[];
    /* liegen schon zwei Treffer nebeneinander, geht es in dieser Richtung weiter */
    tr.forEach(function(a){
      [1,10].forEach(function(d){
        var b=a+d;if(b>99||(d===1&&a%10===9)||s[b]!=='2')return;
        var u=a,o=b;
        while(u-d>=0&&(d===10||u%10>0)&&s[u-d]==='2')u-=d;
        while(o+d<100&&(d===10||o%10<9)&&s[o+d]==='2')o+=d;
        if(u-d>=0&&(d===10||u%10>0)&&s[u-d]==='0')ziel.push(u-d);
        if(o+d<100&&(d===10||o%10<9)&&s[o+d]==='0')ziel.push(o+d);
      });
    });
    if(!ziel.length)tr.forEach(function(a){nachbarn(a,false).forEach(function(b){if(s[b]==='0')ziel.push(b)})});
    return zufall(ziel.length?ziel:frei);
  }
  /* Wahrscheinlichkeitsdichte: jede noch mögliche Lage jedes schwimmenden Schiffs zählen */
  function dichte(s,frei){
    var w=[],i,x,y,q,k;for(i=0;i<100;i++)w.push(0);
    rest(s).forEach(function(L){
      for(q=0;q<2;q++)for(y=0;y<(q?10:11-L);y++)for(x=0;x<(q?11-L:10);x++){
        var z=[],treffer=0,ok=true;
        for(k=0;k<L;k++){i=q?y*10+x+k:(y+k)*10+x;if(s[i]==='1'||s[i]==='3'){ok=false;break}if(s[i]==='2')treffer++;z.push(i)}
        if(!ok)continue;
        /* ein Treffer direkt daneben, aber nicht Teil dieser Lage: dann müssten sich Schiffe berühren */
        if(z.some(function(a){return nachbarn(a,true).some(function(b){return s[b]==='2'&&z.indexOf(b)<0})}))continue;
        if(treffer===L)continue;
        var g=Math.pow(60,treffer);
        z.forEach(function(a){if(s[a]==='0')w[a]+=g});
      }
    });
    var best=0,l=[];
    frei.forEach(function(a){if(w[a]>best){best=w[a];l=[a]}else if(w[a]===best)l.push(a)});
    return zufall(l);
  }
  return{
    min:2,max:2,standard:2,LAENGEN:LAENGEN,NAMEN:NAMEN,
    passt:passt,felder:felder,versenkt:versenkt,schiffBei:schiffBei,rest:rest,
    start:function(){return{ph:'auf',d:0,f:[mische(),mische()],s:['0'.repeat(100),'0'.repeat(100)],um:0,n:[0,0],letzte:null,sieger:-1}},
    dran:function(S){return S.d},
    zuege:function(S){
      var l=[],i,x,y,q;
      if(S.sieger>=0)return l;
      if(S.ph==='schuss'){offen(S.s[S.d]).forEach(function(i){l.push({t:'schuss',i:i})});return l}
      l.push({t:'fertig'});
      if(S.um>=UMBAU)return l;
      l.push({t:'mischen'});
      var f=S.f[S.d];
      for(i=0;i<5;i++)for(q=0;q<2;q++)for(y=0;y<10;y++)for(x=0;x<10;x++)
        if(!(f[i][0]===x&&f[i][1]===y&&f[i][2]===q)&&passt(f,i,x,y,q))l.push({t:'setze',i:i,x:x,y:y,q:q});
      return l;
    },
    tue:function(S,z){
      if(!z||typeof z!=='object'||S.sieger>=0)return false;
      var p=S.d;
      if(S.ph==='auf'){
        if(z.t==='fertig'){if(p===0)S.d=1;else{S.ph='schuss';S.d=0}return true}
        if(S.um>=UMBAU)return false;
        if(z.t==='mischen'){S.f[p]=mische();S.um++;return true}
        if(z.t==='setze'&&ganz(z.i,5)&&(z.q===0||z.q===1)&&passt(S.f[p],z.i,z.x,z.y,z.q)){S.f[p][z.i]=[z.x,z.y,z.q];S.um++;return true}
        return false;
      }
      if(z.t!=='schuss'||!ganz(z.i,100)||S.s[p][z.i]!=='0')return false;
      var f=S.f[1-p],j=schiffBei(f,z.i);
      S.n[p]++;
      if(j<0){S.s[p]=setz(S.s[p],z.i,'1');S.letzte={p:p,i:z.i,e:1,j:-1};S.d=1-p;return true}
      S.s[p]=setz(S.s[p],z.i,'2');
      var fl=felder(j,f[j][0],f[j][1],f[j][2]),weg=fl.every(function(a){return S.s[p][a]!=='0'});
      if(weg){
        fl.forEach(function(a){S.s[p]=setz(S.s[p],a,'3')});
        /* rundherum kann nichts mehr liegen */
        fl.forEach(function(a){nachbarn(a,true).forEach(function(b){if(S.s[p][b]==='0')S.s[p]=setz(S.s[p],b,'1')})});
        if([0,1,2,3,4].every(function(k){return versenkt(S,p,k)}))S.sieger=p;
      }
      S.letzte={p:p,i:z.i,e:weg?3:2,j:weg?j:-1};
      return true;
    },
    ende:function(S){
      if(S.sieger<0)return null;
      return{sieger:S.sieger,text:'Alle Schiffe versenkt mit '+S.n[S.sieger]+' Schüssen.'};
    },
    bot:function(S,stufe){
      if(S.sieger>=0)return null;
      if(S.ph==='auf')return{t:'fertig'};
      var s=S.s[S.d],frei=offen(s);
      return{t:'schuss',i:stufe>=3?dichte(s,frei):stufe===2?jagd(s,frei):zufall(frei)};
    }
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
