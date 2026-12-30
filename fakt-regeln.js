/* Fake or Fakt: reine Spiellogik. Phasen: frage, loesung, ende */
var _f=typeof require!=='undefined'?require('./fakt-fragen.js').FRAGEN:FRAGEN;
function geh(G,p,sek){G.phase=p;G.n++;G.bereit={};G.ende=sek?Date.now()+sek*1000:0}
function frage(G){var i=G.liste[G.nr-1],f=_f[i];G.antwort={};G.plus={};G.text=f[0];G.wahr=!!f[1];G.warum=f[2];geh(G,'frage',G.sek)}
function neu(cfg,ids,alt){
  alt=alt||{};var war=alt.war||[],z=[],i,v=cfg.anzahl||10;
  /* immer etwa halb Fakt, halb Fake, und erst wieder von vorn, wenn alles dran war */
  [1,0].forEach(function(w,k){
    var a=[],soll=k?v-z.length:Math.round(v/2+(Math.random()-.5)*Math.min(3,v/3));
    _f.forEach(function(f,j){if(f[1]===w)a.push(j)});var fr=a.filter(function(j){return war.indexOf(j)<0});
    if(fr.length<soll){war=war.filter(function(j){return a.indexOf(j)<0});fr=a}
    for(i=fr.length-1;i>0;i--){var r=Math.floor(Math.random()*(i+1)),t=fr[i];fr[i]=fr[r];fr[r]=t}z=z.concat(fr.slice(0,soll));
  });
  for(i=z.length-1;i>0;i--){var r=Math.floor(Math.random()*(i+1)),t=z[i];z[i]=z[r];z[r]=t}
  var G={n:alt.n||0,runde:(alt.runde||0)+1,nr:1,von:v,sek:20,liste:z,war:war.concat(z),punkte:{},richtig:{},bereit:{}};
  ids.forEach(function(i){G.punkte[i]=0;G.richtig[i]=0});frage(G);return G;
}
function loesen(G){
  Object.keys(G.antwort).forEach(function(i){var a=G.antwort[i],ok=a.w===G.wahr,p=ok?(a.r?2:1):(a.r?-1:0);G.plus[i]=p;G.punkte[i]=(G.punkte[i]||0)+p;if(ok)G.richtig[i]=(G.richtig[i]||0)+1});
  geh(G,'loesung',14);
}
function weiter(G){if(G.nr>=G.von)geh(G,'ende');else{G.nr++;frage(G)}}
function act(G,id,a,chef){
  if(a.t==='skip'){if(!chef)return false;if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G);else return false;return true}
  if(a.t==='antwort'&&G.phase==='frage'&&!G.antwort[id]&&typeof a.w==='boolean'){G.antwort[id]={w:a.w,r:a.r===true};if(G.punkte[id]===undefined)G.punkte[id]=0;return true}
  if(a.t==='bereit'&&G.phase==='loesung'){G.bereit[id]=1;return true}
  return false;
}
function pruefe(G,da){
  if(!da.length)return false;
  if(G.phase==='frage'&&da.every(function(i){return G.antwort[i]})){loesen(G);return true}
  if(G.phase==='loesung'&&da.every(function(i){return G.bereit[i]})){weiter(G);return true}
  return false;
}
function zeit(G){if(G.phase==='frage')loesen(G);else if(G.phase==='loesung')weiter(G)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit};
