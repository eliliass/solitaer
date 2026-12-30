/* Rauswurf: reine Spiellogik, ohne Anzeige.
   Rundweg mit 40 Feldern, vier Farben (Sitze 0 bis 3), jede Farbe 10 Felder weiter.
   Figur: -1 = im Lager, 0 bis 39 = unterwegs (vom eigenen Start aus gezählt), ab 40 = im Ziel.
   Phasen: wurf (würfeln), zug (Figur wählen), passt (nichts geht), ende */
var FELDER=40,ERSTE=[0,2,1,3];/* wer wo sitzt: zu zweit gegenüber */
function wuerfelZahl(){return 1+Math.floor(Math.random()*6)}
function istMensch(x){return !!x&&x!=='bot'}
function benutzt(G){return [0,1,2,3].filter(function(s){return G.sitz[s]})}
function feldVon(s,p){return (s*10+p)%FELDER}
function menschen(G){return G.sitz.filter(istMensch)}
function geh(G,phase){G.phase=phase;G.schritt++;G.art='';G.ende=0}
function fest(G,ms){G.art='fest';G.ende=Date.now()+ms}
function neu(cfg,ids,alt){
  alt=alt||{};cfg=cfg||{};
  var leute=ids.slice(0,4),zahl=Math.min(4,Math.max(2,cfg.plaetze||4,leute.length)),fig=cfg.figuren===2?2:4,sitz=[null,null,null,null],i,s;
  for(i=0;i<zahl;i++)sitz[ERSTE[i]]=leute[i]||'bot';
  var G={n:(alt.n||0)+1,runde:(alt.runde||0)+1,gid:Math.random().toString(36).slice(2,10),phase:'wurf',sitz:sitz,fig:fig,
    f:[0,1,2,3].map(function(){var a=[],k;for(k=0;k<fig;k++)a.push(-1);return a}),
    turn:0,w:0,versuch:0,sechs:0,schritt:0,wurfNr:0,zugNr:0,zug:null,wurf:null,sieger:null,raus:[0,0,0,0],
    punkte:alt.punkte||{},dabei:leute.slice(),stufe:+cfg.stufe||2,art:'',ende:0,warte:0};
  var l=benutzt(G);
  G.turn=alt.sieger!==null&&alt.sieger!==undefined&&sitz[alt.sieger]?alt.sieger:l[Math.floor(Math.random()*l.length)];
  return G;
}
/* ---------- Züge ---------- */
/* Liegt alles, was nicht im Lager ist, ganz hinten im Ziel? Dann gibt es drei Würfe für die 6 */
function festgefahren(G,s){
  var f=G.f[s],drin=f.filter(function(p){return p>=0}).sort(function(a,b){return b-a});
  if(drin.length===f.length)return false;
  return drin.every(function(p,i){return p===FELDER+G.fig-1-i});
}
/* alle erlaubten Züge: {f: Figur, von, nach} */
function zuege(G,s,w){
  var f=G.f[s],l=[],start=f.indexOf(0),lager=f.indexOf(-1)>=0;
  f.forEach(function(p,i){
    var z=p<0?(w===6?0:-1):p+w;
    if(z<0||z>FELDER+G.fig-1||f.indexOf(z)>=0)return;
    l.push({f:i,von:p,nach:z});
  });
  if(lager){
    /* mit einer 6 muss eine neue Figur raus */
    var raus=l.filter(function(m){return m.von<0});if(raus.length)return raus;
    /* das Startfeld muss frei werden */
    if(start>=0){var weg=l.filter(function(m){return m.von===0});if(weg.length)return weg}
  }
  return l;
}
/* Figuren im Lager sind alle gleich: zählt nur als eine Möglichkeit */
function verschiedene(l){var war={};return l.filter(function(m){var k=m.von+'>'+m.nach;if(war[k])return false;return war[k]=1})}
/* wen trifft ein Zug auf das Feld p (vom Start der Farbe s aus)? */
function getroffen(G,s,p){
  var r=[];if(p<0||p>=FELDER)return r;
  var feld=feldVon(s,p);
  benutzt(G).forEach(function(t){if(t!==s)G.f[t].forEach(function(q,i){if(q>=0&&q<FELDER&&feldVon(t,q)===feld)r.push({s:t,f:i,von:q})})});
  return r;
}
function weiter(G){
  /* reihum im Uhrzeigersinn, leere Ecken werden übersprungen */
  var s=G.turn,k;
  for(k=1;k<=4;k++)if(G.sitz[(s+k)%4]){G.turn=(s+k)%4;break}
  G.versuch=0;G.sechs=0;geh(G,'wurf');
}
/* nach einem Wurf ohne Zug oder nach einem Zug: nochmal oder der Nächste */
function danach(G){
  if(G.w===6){G.versuch=0;geh(G,'wurf');return}
  weiter(G);
}
function wuerfle(G,zahl){
  if(G.phase!=='wurf')return false;
  var s=G.turn,dreimal=festgefahren(G,s),w=zahl||wuerfelZahl();
  G.w=w;G.wurfNr++;G.wurf={s:s,w:w};if(w===6)G.sechs++;
  var l=zuege(G,s,w);
  if(!l.length){
    if(dreimal&&w!==6&&G.versuch<2){G.versuch++;G.warte=750;geh(G,'wurf');return true}
    geh(G,'passt');fest(G,1400);return true;
  }
  G.versuch=0;geh(G,'zug');
  if(verschiedene(l).length===1)fest(G,1150);
  return true;
}
function ziehe(G,i){
  if(G.phase!=='zug')return false;
  var s=G.turn,m=zuege(G,s,G.w).filter(function(x){return x.f===i})[0];if(!m)return false;
  var opfer=getroffen(G,s,m.nach);
  opfer.forEach(function(o){G.f[o.s][o.f]=-1;G.raus[s]++});
  G.f[s][i]=m.nach;G.zugNr++;G.zug={s:s,f:i,von:m.von,nach:m.nach,raus:opfer};
  G.warte=350+(m.von<0?300:(m.nach-m.von)*150)+(opfer.length?600:0);
  if(G.f[s].every(function(p){return p>=FELDER})){
    G.sieger=s;var id=G.sitz[s];if(istMensch(id))G.punkte[id]=(G.punkte[id]||0)+1;
    geh(G,'ende');return true;
  }
  danach(G);return true;
}
/* ---------- Computer ---------- */
/* Wie viele fremde Figuren könnten Feld p (von Farbe s aus) mit dem nächsten Wurf erreichen? */
function gefahr(G,s,p){
  if(p<0||p>=FELDER)return 0;
  var feld=feldVon(s,p),n=0;
  benutzt(G).forEach(function(t){
    if(t===s)return;var lauert=false;
    G.f[t].forEach(function(q){
      if(q<0){if(feld===feldVon(t,0))lauert=true;return}
      if(q>=FELDER)return;var d=(feld-feldVon(t,q)+FELDER)%FELDER;
      if(d>=1&&d<=6&&q+d<FELDER){if(G.f[t].indexOf(-1)<0||q!==0)n++}
    });
    if(lauert)n++;
  });
  return n;
}
function botWahl(G){
  var s=G.turn,l=zuege(G,s,G.w),best=null,wert=-1e9;
  /* Stufe 1 zieht meist irgendwas, 2 mit Zufall im Urteil, 3 immer den besten Zug */
  if(G.stufe===1&&l.length&&Math.random()<.85)return l[Math.floor(Math.random()*l.length)].f;
  var rauschen=G.stufe===3?0:3;
  l.forEach(function(m){
    var v=Math.random()*rauschen,o=getroffen(G,s,m.nach);
    o.forEach(function(x){v+=40+x.von});
    if(m.nach>=FELDER&&m.von<FELDER)v+=60;
    if(m.von<0)v+=45;
    v+=(m.nach-Math.max(0,m.von))*.5+m.nach*.25;
    if(m.nach<FELDER)v-=gefahr(G,s,m.nach)*(14+m.nach*.6);
    if(m.von>=0&&m.von<FELDER)v+=gefahr(G,s,m.von)*(10+m.von*.5);
    if(v>wert){wert=v;best=m}
  });
  return best?best.f:-1;
}
/* ---------- Schnittstelle für party.js ---------- */
function act(G,id,a){
  if(G.phase==='ende'||G.sitz[G.turn]!==id)return false;
  if(a.s!==undefined&&a.s!==G.schritt)return false;
  if(a.t==='wurf')return wuerfle(G);
  if(a.t==='zug')return ziehe(G,a.f);
  return false;
}
/* Wird nach jeder Aktion gefragt und wenn jemand kommt oder geht. Gibt true zurück, solange sich etwas ändert */
function pruefe(G,da,spieler){
  var neues=false;
  if(G.phase==='ende')return false;
  /* wer geht, an dessen Stelle spielt der Computer weiter */
  G.sitz.forEach(function(id,s){if(istMensch(id)&&spieler.indexOf(id)<0){G.sitz[s]='bot';neues=true}});
  /* wer dazukommt, übernimmt einen Computer */
  spieler.forEach(function(id){
    if(G.sitz.indexOf(id)>=0||da.indexOf(id)<0)return;
    var s=ERSTE.filter(function(k){return G.sitz[k]==='bot'})[0];if(s!==undefined){G.sitz[s]=id;neues=true}
  });
  G.dabei=menschen(G);
  if(G.art!=='fest'){
    var id=G.sitz[G.turn],auto=id==='bot'||da.indexOf(id)<0,
      art=auto?'bot':menschen(G).filter(function(i){return da.indexOf(i)>=0&&i.indexOf('~')<0}).length>1?'frist':'';
    if(art!==G.art){
      G.art=art;G.ende=art==='bot'?Date.now()+(G.phase==='zug'?950:750)+(G.phase==='wurf'?G.warte:0):art==='frist'?Date.now()+45000:0;
      neues=true;
    }
  }
  return neues;
}
/* Die Zeit ist um: Computer, Abwesende und Trödler */
function zeit(G){
  if(G.phase==='passt'){G.warte=0;danach(G)}
  else if(G.phase==='wurf')wuerfle(G);
  else if(G.phase==='zug')ziehe(G,botWahl(G));
}
/* 0 bis 1: wie weit eine Farbe ist */
function stand(G,s){return G.f[s].reduce(function(a,p){return a+(p<0?0:p>=FELDER?FELDER:p+1)},0)/(G.fig*FELDER)}
if(typeof module!=='undefined')module.exports={neu:neu,act:act,pruefe:pruefe,zeit:zeit,zuege:zuege,wuerfle:wuerfle,ziehe:ziehe,botWahl:botWahl,festgefahren:festgefahren,verschiedene:verschiedene,stand:stand,feldVon:feldVon,FELDER:FELDER};
