/* Paare: Merkspiel. Nur Logik. Motiv 0-19 Spieleabend, 20-39 Magdeburg und Elbe. */
var REGELN=(function(){
  var JE=20,GRENZE=1000,GEDAECHTNIS={1:3,2:9,3:999};
  function misch(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function start(n,cfg){
    cfg=cfg||{};
    var paare=[12,20,30].indexOf(cfg.paare)>=0?cfg.paare:20,thema=cfg.thema==='stadt'||cfg.thema==='beide'?cfg.thema:'abend';
    if(paare>JE)thema='beide';
    var topf=[],i,k=[];
    for(i=0;i<JE*2;i++)if(thema==='beide'||(thema==='abend')===(i<JE))topf.push(i);
    topf=misch(topf).slice(0,paare);
    topf.forEach(function(m){k.push(m,m)});
    var S={n:n,paare:paare,thema:thema,k:misch(k),w:[],d:0,offen:-1,zeig:[],p:[],zuege:[],serie:0,zz:0,seen:[],letzt:null,erg:null};
    for(i=0;i<k.length;i++)S.w.push(-1);
    for(i=0;i<n;i++){S.p.push(0);S.zuege.push(0)}
    return S;
  }
  function frei(S,i){return S.w[i]<0&&i!==S.offen}
  function zuege(S){
    var l=[],i;if(S.erg)return l;
    for(i=0;i<S.k.length;i++)if(frei(S,i))l.push({t:'auf',i:i});
    return l;
  }
  /* seen: aufgedeckte Karten in der Reihenfolge, die jüngste hinten. Das weiß jeder am Tisch. */
  function merke(S,i){var p=S.seen.indexOf(i);if(p>=0)S.seen.splice(p,1);S.seen.push(i)}
  function schluss(S){
    var beste=Math.max.apply(null,S.p),sieger=S.p.indexOf(beste);
    if(S.n>1&&S.p.lastIndexOf(beste)!==sieger)sieger=-1;
    S.erg={sieger:sieger,punkte:S.p.slice(),text:S.n===1?'Alle '+S.paare+' Paare in '+S.zuege[0]+' Zügen':sieger<0?'Gleich viele Paare.':beste+' Paare'};
  }
  function tue(S,z){
    if(!z||typeof z!=='object'||S.erg||z.t!=='auf')return false;
    var i=z.i;if(typeof i!=='number'||i%1||i<0||i>=S.k.length||!frei(S,i))return false;
    var d=S.d;
    if(S.offen<0){S.zeig=[];S.offen=i;merke(S,i);S.letzt={art:'erste',s:d,i:i};return true}
    var a=S.offen;S.offen=-1;S.zz++;S.zuege[d]++;merke(S,i);
    if(S.k[a]===S.k[i]){
      S.w[a]=S.w[i]=d;S.p[d]++;S.serie++;S.letzt={art:'paar',s:d,i:i,karten:[a,i],serie:S.serie};
      S.seen=S.seen.filter(function(x){return x!==a&&x!==i});
      if(S.w.every(function(x){return x>=0})||S.zz>=GRENZE)schluss(S);
    }else{
      S.zeig=[a,i];S.serie=0;S.letzt={art:'nein',s:d,i:i,karten:[a,i]};S.d=(d+1)%S.n;
      if(S.zz>=GRENZE)schluss(S);
    }
    return true;
  }
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  /* Die Computer kennen nur die Karten, die zuletzt offen lagen: je stärker, desto mehr davon */
  function bot(S,stufe){
    var alle=zuege(S);if(!alle.length)return null;
    var tief=GEDAECHTNIS[stufe]||9,im={},bekannt=S.seen.slice(-tief).filter(function(i){return S.w[i]<0});
    if(stufe===2&&bekannt.length>4)bekannt=bekannt.filter(function(i){return (i*7+S.zz)%6!==0}); /* vergisst auch mal eine */
    bekannt.forEach(function(i){im[i]=1});
    var neu=alle.filter(function(z){return !im[z.i]}),i;
    if(S.offen>=0){
      for(i=0;i<bekannt.length;i++)if(bekannt[i]!==S.offen&&S.k[bekannt[i]]===S.k[S.offen])return{t:'auf',i:bekannt[i]};
    }else{
      var erst={};
      for(i=0;i<bekannt.length;i++){var m=S.k[bekannt[i]];if(erst[m]!==undefined&&erst[m]!==bekannt[i])return{t:'auf',i:erst[m]};erst[m]=bekannt[i]}
    }
    return zufall(neu.length?neu:alle);
  }
  return{
    min:1,max:4,standard:2,
    start:start,dran:function(S){return S.d},zuege:zuege,tue:tue,bot:bot,
    ende:function(S){return S.erg}
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
