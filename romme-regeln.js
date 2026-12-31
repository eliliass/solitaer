/* Rommé: reine Spiellogik, ohne Anzeige. Zwei Blätter mit je drei Jokern (110 Karten), 13 Karten je Spieler.
   Karte {s,r}: s = Farbe 0 bis 3 (Pik, Herz, Karo, Kreuz), 4 = Joker. r = Rang 1 bis 13 (Joker 14), dazu 20 je weiterem Exemplar. */
var REGELN=(function(){
  var T={blick:8,nah:1,ch:.3,d:12,eile:.6,geschenk:6,anl:1,nimm:99,offk:.5};
  var JE=13,MAXZUG=90,MAXRUNDEN=24,MAXMISCH=2;
  function mischen(d){for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
  function kid(c){return c.s+'-'+c.r}
  function rang(c){return c.r%20}
  function joker(c){return c.s===4}
  /* Strafpunkte einer Karte auf der Hand */
  function kosten(c){var r=rang(c);return c.s===4?20:r===1?11:r>10?10:r}
  /* Wert an einer Stelle einer Folge: 1 ist das tiefe Ass, 14 das hohe */
  function stelle(v){return v===1?1:v===14?11:v>10?10:v}
  function satzWert(r,n){return n*(r===1?11:r>10?10:r)}
  function folgeWert(lo,n){var p=0,i;for(i=0;i<n;i++)p+=stelle(lo+i);return p}
  function blatt(){
    var d=[],n,s,r;
    for(n=0;n<2;n++)for(s=0;s<4;s++)for(r=1;r<=13;r++)d.push({s:s,r:r+20*n});
    for(n=0;n<6;n++)d.push({s:4,r:14+20*n});
    return d;
  }

  /* ---------- Meldungen ---------- */
  /* Satz (gleicher Rang, verschiedene Farben) oder Folge (eine Farbe), höchstens ein Joker. null = geht nicht */
  function ordnen(karten){
    var n=karten.length;if(n<3)return null;
    var js=karten.filter(joker),echt=karten.filter(function(c){return !joker(c)});
    if(js.length>1||echt.length<2)return null;
    var best=null,farben={},r=rang(echt[0]),s=echt[0].s;
    if(n<=4&&echt.every(function(c){if(farben[c.s]||rang(c)!==r)return false;return farben[c.s]=true}))
      best={typ:'s',r:r,s:0,lo:0,cards:echt.slice().sort(function(a,b){return a.s-b.s}).concat(js),pts:satzWert(r,n)};
    if(n<=13&&echt.every(function(c){return c.s===s}))[1,14].forEach(function(ass){
      var an={},lo=99,hi=0,ok=true,v,j=0,l=[];
      echt.forEach(function(c){var w=rang(c)===1?ass:rang(c);if(an[w])ok=false;an[w]=c;lo=Math.min(lo,w);hi=Math.max(hi,w)});
      if(!ok||hi-lo+1>n)return;
      if(hi-lo+1<n){if(hi<14)hi++;else lo--}
      for(v=lo;v<=hi;v++)l.push(an[v]||js[j++]);
      var p=folgeWert(lo,n);if(!best||p>best.pts)best={typ:'f',r:0,s:s,lo:lo,cards:l,pts:p};
    });
    return best;
  }
  /* Karten an eine liegende Meldung anlegen. Ein liegender Joker behält seinen Platz. */
  function anlegen(m,neu){
    if(!neu.length)return null;
    var alle=m.cards.concat(neu),nj=neu.filter(joker).length,i;
    if(alle.filter(joker).length>1)return null;
    if(m.typ==='s'){
      var farben={};if(alle.length>4)return null;
      for(i=0;i<alle.length;i++){var c=alle[i];if(joker(c))continue;if(rang(c)!==m.r||farben[c.s])return null;farben[c.s]=1}
      return{o:m.o,typ:'s',r:m.r,s:0,lo:0,cards:alle,pts:satzWert(m.r,alle.length)};
    }
    var n=alle.length,echt=neu.filter(function(c){return !joker(c)});
    if(n>13||!echt.every(function(c){return c.s===m.s}))return null;
    var best=null,hat=m.lo+m.cards.length-1,js=neu.filter(joker);
    [1,14].forEach(function(ass){
      var an={},lo=m.lo,hi=hat,ok=true,v,frei=0,l=[];
      m.cards.forEach(function(c,k){an[m.lo+k]=c});
      echt.forEach(function(c){var w=rang(c)===1?ass:rang(c);if(an[w])ok=false;an[w]=c;lo=Math.min(lo,w);hi=Math.max(hi,w)});
      if(!ok||hi-lo+1>n)return;
      if(hi-lo+1<n){if(hi<14)hi++;else if(lo>1)lo--;else return}
      if(hi-lo+1!==n)return;
      for(v=lo;v<=hi;v++){if(an[v])l.push(an[v]);else{if(frei>=nj)return;l.push(js[frei++])}}
      var p=folgeWert(lo,n);if(!best||p>best.pts)best={o:m.o,typ:'f',r:0,s:m.s,lo:lo,cards:l,pts:p};
    });
    return best;
  }
  /* Joker einer Meldung gegen die echte Karte tauschen. Beim Satz erst, wenn er zu viert ist. */
  function tauschbar(m,c){
    if(joker(c))return null;
    var j=-1,i;for(i=0;i<m.cards.length;i++)if(joker(m.cards[i]))j=i;
    if(j<0)return null;
    if(m.typ==='s'){if(m.cards.length!==4||rang(c)!==m.r||m.cards.some(function(x){return x.s===c.s}))return null}
    else{var v=m.lo+j;if(c.s!==m.s||rang(c)!==(v===14?1:v))return null}
    var l=m.cards.slice(),jk=l[j];l[j]=c;
    return{m:{o:m.o,typ:m.typ,r:m.r,s:m.s,lo:m.lo,cards:l,pts:m.pts},joker:jk};
  }
  /* alle Meldungen, die in diesen Karten stecken, als Bitmasken */
  function moeglich(h){
    var liste={},js=[],r,s,i,lo;
    h.forEach(function(c,i){if(joker(c))js.push(i)});
    /* zwei Joker sind austauschbar: es reicht, den ersten zu versuchen */
    var J=js.slice(0,3);
    function merke(mask,n,pts){var a=liste[mask];if(!a||a.pts<pts)liste[mask]={mask:mask,n:n,pts:pts}}
    for(r=1;r<=13;r++){
      var nach=[[],[],[],[]],z=0;h.forEach(function(c,i){if(!joker(c)&&rang(c)===r){nach[c.s].push(i);z++}});
      if(z<2)continue;
      (function satz(s,mask,n){
        if(s===4){
          if(n>=3)merke(mask,n,satzWert(r,n));
          if(n>=2&&n<4)J.forEach(function(j){merke(mask|1<<j,n+1,satzWert(r,n+1))});
          return;
        }
        satz(s+1,mask,n);nach[s].forEach(function(i){satz(s+1,mask|1<<i,n+1)});
      })(0,0,0);
    }
    for(s=0;s<4;s++){
      var an=[],da=0;for(i=0;i<=14;i++)an.push([]);
      h.forEach(function(c,i){if(c.s!==s)return;da++;var v=rang(c);an[v].push(i);if(v===1)an[14].push(i)});
      if(da<2)continue;
      for(lo=1;lo<=12;lo++)(function folge(v,mask,n,echt,pts,hj){
        if(n>=3&&echt>=2)merke(mask,n,pts);
        if(v>14||n>=13)return;
        /* gleiche Karte aus beiden Blättern: eine genügt */
        var k=0,l=an[v];for(k=0;k<l.length;k++)if(!(mask&1<<l[k])){folge(v+1,mask|1<<l[k],n+1,echt+1,pts+stelle(v),hj);break}
        if(!hj)J.forEach(function(j){folge(v+1,mask|1<<j,n+1,echt,pts+stelle(v),true)});
      })(lo,0,0,0,0,false);
    }
    return Object.keys(liste).map(function(k){return liste[k]});
  }
  /* o.muss = Karte, die dabei sein muss. o.viele = möglichst viele Karten statt Punkte.
     Es bleibt immer mindestens eine Karte zum Abwerfen übrig. Ergebnis {g:[[Schlüssel]],pts,n} oder null */
  function beste(h,o){
    o=o||{};if(h.length<3||h.length>30)return null;
    var mk=moeglich(h);if(!mk.length)return null;
    var von=h.map(function(){return[]}),memo={},voll=Math.pow(2,h.length)-1,brauch=0;
    mk.forEach(function(a){a.w=o.viele?a.n*1000+a.pts:a.pts*100+a.n;brauch|=a.mask;for(var i=0;i<h.length;i++)if(a.mask&1<<i)von[i].push(a)});
    function f(mask){
      mask&=brauch;
      if(!mask)return{w:0,a:null};
      var m=memo[mask];if(m!==undefined)return m;
      var i=0;while(!(mask&1<<i))i++;
      var rest=f(mask&~(1<<i)),best={w:rest.w,a:rest.a};
      von[i].forEach(function(a){
        if((a.mask&mask)!==a.mask)return;var r=f(mask&~a.mask),w=a.w+r.w;if(w>best.w)best={w:w,a:{hier:a,dann:r.a}};
      });
      return memo[mask]=best;
    }
    var muss=-1;if(o.muss){h.forEach(function(c,i){if(kid(c)===o.muss)muss=i});if(muss<0)return null}
    function loese(mask){
      if(muss<0)return f(mask);
      var best=null;von[muss].forEach(function(a){
        if((a.mask&mask)!==a.mask)return;var r=f(mask&~a.mask),w=a.w+r.w;if(!best||w>best.w)best={w:w,a:{hier:a,dann:r.a}};
      });return best;
    }
    function form(r){
      if(!r||!r.a)return null;var g=[],pts=0,n=0,k;
      for(k=r.a;k;k=k.dann){var a=k.hier;g.push(h.filter(function(c,i){return a.mask&1<<i}).map(kid));pts+=a.pts;n+=a.n}
      return{g:g,pts:pts,n:n,w:r.w};
    }
    var e=form(loese(voll));
    if(e&&e.n===h.length){
      e=null;h.forEach(function(c,i){var x=form(loese(voll&~(1<<i)));if(x&&(!e||x.w>e.w))e=x});
    }
    return e;
  }
  /* kann die Hand (mit Karte muss) jetzt rauskommen? Bei genügend Punkten oder wenn alles aufgeht */
  function raus(h,erst,muss){
    var b=beste(h,{muss:muss});if(b&&b.pts>=erst)return b;
    var c=beste(h,{muss:muss,viele:true});if(c&&(c.pts>=erst||c.n===h.length-1))return c;
    return null;
  }

  /* ---------- Partie ---------- */
  function sortHand(h){function v(c){return c.s===4?99:rang(c)===1?14:rang(c)}return h.sort(function(a,b){return a.s-b.s||v(a)-v(b)||a.r-b.r})}
  function gib(S){
    var d=mischen(blatt()),p;
    S.hands=[];for(p=0;p<S.n;p++)S.hands.push(sortHand(d.splice(0,JE)));
    S.ablage=[d.shift()];S.stapel=d;S.melds=[];S.offen=S.hands.map(function(){return false});
    S.misch=0;S.zugNr=0;S.res=null;S.aus=null;S.hand=false;S.phase='spiel';
    S.last={t:'geben',p:S.starter,id:++S.id};
    beginne(S,S.starter);
  }
  function beginne(S,p){S.turn=p;S.gezogen=false;S.pflicht=null;S.genommen=null;S.neu=null;S.verzicht=null;S.warOffen=S.offen[p];S.fremd=false}
  function start(n,cfg){
    cfg=cfg||{};
    var ziel=cfg.ziel===undefined?150:+cfg.ziel,erst=cfg.erst===undefined?40:+cfg.erst;
    var S={n:n,ziel:ziel,erst:erst,runde:1,starter:Math.floor(Math.random()*n),total:[],sieger:null,id:0};
    for(var p=0;p<n;p++)S.total.push(0);
    gib(S);return S;
  }
  /* aus = wer keine Karte mehr hat, null = niemand */
  function schluss(S,aus){
    S.aus=aus;S.hand=aus!==null&&!S.warOffen&&!S.fremd;
    var f=S.hand?2:1;
    S.res=S.hands.map(function(h,p){return p===aus?0:f*h.reduce(function(a,c){return a+kosten(c)},0)});
    S.res.forEach(function(v,p){S.total[p]+=v});
    var min=Math.min.apply(null,S.total),b=[];S.total.forEach(function(v,p){if(v===min)b.push(p)});
    var genug=S.ziel<=1||S.total.some(function(v){return v>=S.ziel});
    if(S.runde>=MAXRUNDEN||genug&&(b.length===1||S.ziel<=1)){S.sieger=b.length===1?b[0]:-1;S.phase='fertig'}
    else S.phase='pause';
    S.gezogen=false;S.pflicht=null;S.genommen=null;
  }
  function dran(S){return S.phase==='pause'?0:S.turn}
  function darfNehmen(S,p){
    if(S.phase!=='spiel'||!S.ablage.length)return false;
    if(S.offen[p])return true;
    var c=S.ablage[S.ablage.length-1];
    return !!raus(S.hands[p].concat([c]),S.erst,kid(c));
  }
  function finde(h,keys){
    if(!Array.isArray(keys)||!keys.length||keys.length>30)return null;var l=[],da={},i,j;
    for(i=0;i<keys.length;i++){
      var k=keys[i];if(typeof k!=='string'||da[k])return null;da[k]=1;
      for(j=0;j<h.length;j++)if(kid(h[j])===k)break;
      if(j===h.length)return null;l.push(h[j]);
    }
    return l;
  }
  function ohne(h,l){return h.filter(function(c){return l.indexOf(c)<0})}
  /* darf diese Karte abgeworfen werden? */
  function darfAb(S,p,c){
    var h=S.hands[p];
    if(S.pflicht!==null)return false;
    function frei(x){return !joker(x)&&kid(x)!==S.genommen}
    if(!joker(c)&&kid(c)!==S.genommen)return true;
    if(h.some(frei))return false;
    return joker(c)?!h.some(function(x){return !joker(x)&&kid(x)===S.genommen}):true;
  }
  function melde(S,p,g){
    var h=S.hands[p],neu=[],benutzt=[],pts=0,i;
    if(!Array.isArray(g)||!g.length||g.length>10)return false;
    for(i=0;i<g.length;i++){
      var l=finde(h,g[i]);if(!l||l.some(function(c){return benutzt.indexOf(c)>=0}))return false;
      var m=ordnen(l);if(!m)return false;m.o=p;neu.push(m);pts+=m.pts;benutzt=benutzt.concat(l);
    }
    var rest=ohne(h,benutzt),erste=!S.offen[p];
    if(!rest.length)return false;
    if(S.pflicht!==null&&!benutzt.some(function(c){return kid(c)===S.pflicht}))return false;
    if(erste&&pts<S.erst&&rest.length>1)return false;
    S.hands[p]=rest;S.melds=S.melds.concat(neu);S.offen[p]=true;S.pflicht=null;
    S.last={p:p,t:'leg',erst:erste,pts:pts,m:S.melds.length-neu.length,id:++S.id};return true;
  }
  function tue(S,a){
    if(!S||!a||typeof a!=='object'||S.phase==='fertig')return false;
    if(S.phase==='pause'){
      if(a.t!=='weiter')return false;
      S.runde++;S.starter=(S.starter+1)%S.n;gib(S);return true;
    }
    var p=S.turn,h=S.hands[p],c,l,m,rest,pf;
    if(a.t==='zieh'){
      if(S.gezogen)return false;
      if(!S.stapel.length){
        if(S.misch>=MAXMISCH||S.ablage.length<2){S.last={p:p,t:'leer',id:++S.id};schluss(S,null);return true}
        var oben=S.ablage.pop();S.stapel=mischen(S.ablage);S.ablage=[oben];S.misch++;
      }
      c=S.stapel.shift();h.push(c);sortHand(h);S.gezogen=true;S.neu=kid(c);S.last={p:p,t:'zieh',id:++S.id};return true;
    }
    if(a.t==='nimm'){
      if(S.gezogen||!darfNehmen(S,p))return false;
      c=S.ablage.pop();h.push(c);sortHand(h);S.gezogen=true;S.neu=S.genommen=kid(c);if(!S.offen[p])S.pflicht=kid(c);
      S.last={p:p,t:'nimm',k:kid(c),id:++S.id};return true;
    }
    if(!S.gezogen)return false;
    if(a.t==='zurueck'){
      if(S.pflicht===null)return false;l=finde(h,[S.pflicht]);if(!l)return false;
      S.hands[p]=ohne(h,l);S.ablage.push(l[0]);S.gezogen=false;S.verzicht=S.pflicht;S.pflicht=S.genommen=S.neu=null;S.last={p:p,t:'zurueck',id:++S.id};return true;
    }
    if(a.t==='leg')return melde(S,p,a.g);
    if(a.t==='an'||a.t==='tausch'){
      m=S.melds[a.m];if(!m||typeof a.m!=='number'||!S.offen[p])return false;
      l=finde(h,a.t==='an'?a.k:[a.k]);if(!l)return false;
      rest=ohne(h,l);
      if(a.t==='an'){
        var x=anlegen(m,l);if(!x||!rest.length)return false;
        S.melds[a.m]=x;S.hands[p]=rest;
      }else{
        var t=tauschbar(m,l[0]);if(!t)return false;
        S.melds[a.m]=t.m;rest.push(t.joker);S.hands[p]=sortHand(rest);S.neu=kid(t.joker);
      }
      if(m.o!==p)S.fremd=true;S.last={p:p,t:a.t,m:a.m,id:++S.id};return true;
    }
    if(a.t==='ab'){
      l=finde(h,[a.k]);if(!l||!darfAb(S,p,l[0]))return false;
      S.hands[p]=ohne(h,l);S.ablage.push(l[0]);S.zugNr++;S.last={p:p,t:'ab',k:a.k,id:++S.id};
      if(!S.hands[p].length){S.last.aus=true;schluss(S,p)}
      else if(S.zugNr>=MAXZUG)schluss(S,null);
      else beginne(S,(p+1)%S.n);
      return true;
    }
    return false;
  }
  function anlegbar(S,p,liste){
    var h=S.hands[p],aus=[];if(!S.offen[p])return aus;
    h.forEach(function(c){
      if(liste&&liste.indexOf(kid(c))<0)return;
      S.melds.forEach(function(m,j){
        if(tauschbar(m,c))aus.push({t:'tausch',m:j,k:kid(c)});
        else if(h.length>1&&anlegen(m,[c]))aus.push({t:'an',m:j,k:[kid(c)]});
      });
    });
    return aus;
  }
  function zuege(S){
    if(S.phase==='fertig')return[];
    if(S.phase==='pause')return[{t:'weiter'}];
    var p=S.turn,h=S.hands[p],l=[];
    if(!S.gezogen){l.push({t:'zieh'});if(darfNehmen(S,p))l.push({t:'nimm'});return l}
    h.forEach(function(c){if(darfAb(S,p,c))l.push({t:'ab',k:kid(c)})});
    if(S.pflicht!==null)l.push({t:'zurueck'});
    var gesehen={};
    function leg(g){
      var key=JSON.stringify(g);if(gesehen[key])return;gesehen[key]=1;
      var rest=h.length,pts=0,pf=S.pflicht===null;
      g.forEach(function(x){rest-=x.length;var m=ordnen(finde(h,x));pts+=m.pts;if(x.indexOf(S.pflicht)>=0)pf=true});
      if(rest>0&&pf&&(S.offen[p]||pts>=S.erst||rest===1))l.push({t:'leg',g:g});
    }
    moeglich(h).forEach(function(a){leg([h.filter(function(c,i){return a.mask&1<<i}).map(kid)])});
    var b=beste(h,{muss:S.pflicht});if(b)leg(b.g);b=beste(h,{muss:S.pflicht,viele:true});if(b)leg(b.g);
    return l.concat(anlegbar(S,p));
  }
  function ende(S){
    if(S.phase!=='fertig')return null;
    return{sieger:S.sieger,punkte:S.total.map(function(v){return 0-v}),
      text:(S.hand?'Hand-Rommé, die anderen zählen doppelt. ':'')+'Minuspunkte nach '+S.runde+(S.runde===1?' Runde.':' Runden.')+' Wer am wenigsten hat, gewinnt.'};
  }

  /* ---------- Computer: sieht nur die eigene Hand, die Meldungen, die Ablage und die Kartenzahl der anderen ---------- */
  function zufall(l){return l[Math.floor(Math.random()*l.length)]}
  /* wie gut passt Karte c zum Rest der Hand (einfache Sicht) */
  function naehe(h,c){
    var v=rang(c),n=0;
    h.forEach(function(o){
      if(o===c||joker(o))return;var w=rang(o);
      if(o.s===c.s){var d=Math.abs(w-v);if(v===1)d=Math.min(d,Math.abs(14-w));if(w===1)d=Math.min(d,Math.abs(14-v));if(d===1)n+=3;else if(d===2)n+=1.5;else if(d===0)n-=.6}
      else if(w===v)n+=2.6;
    });
    return Math.min(n,8);
  }
  /* wie viele unbekannte Karten würden aus c zusammen mit der Hand eine Meldung machen */
  function chancen(h,c,weg){
    var v=rang(c),s=c.s,hat={},rangF={},i,summe=0;
    h.forEach(function(o){if(o===c||joker(o))return;if(rang(o)===v&&o.s!==s)rangF[o.s]=1;if(o.s===s){hat[rang(o)]=1;if(rang(o)===1)hat[14]=1}});
    function frei(f,r){return Math.max(0,2-(weg[f+':'+(r===14?1:r)]||0))}
    var fz=Object.keys(rangF).length;
    if(fz>=1){var f;for(f=0;f<4;f++)if(f!==s&&!rangF[f])summe+=frei(f,v)*(fz>=2?0:.5)}
    if(fz>=2)summe+=10;
    var w=v===1?[1,14]:[v];
    var best=0;w.forEach(function(x){
      for(i=x-2;i<=x;i++){
        if(i<1||i+2>14)continue;
        var fehlt=[],da=0,k;for(k=i;k<i+3;k++){if(k===x)continue;if(hat[k])da++;else fehlt.push(k)}
        var p=da===2?8:da===1?frei(s,fehlt[0])*.9:0;best=Math.max(best,p);summe+=p*.25;
      }
    });
    return summe+best;
  }
  /* bekannte Karten: Ablage und Meldungen */
  function gesehen(S,p){
    var weg={};function z(c){if(!joker(c)){var k=c.s+':'+rang(c);weg[k]=(weg[k]||0)+1}}
    S.ablage.forEach(z);S.melds.forEach(function(m){m.cards.forEach(z)});S.hands[p].forEach(z);return weg;
  }
  /* wie viele unbekannte Karten würden c später an eine liegende Meldung bringen */
  function passend(S,c,weg){
    var n=0;if(joker(c))return 0;var v=rang(c);
    S.melds.forEach(function(m){
      if(m.typ!=='f'||m.s!==c.s)return;var hi=m.lo+m.cards.length-1,w;
      if(v===hi+2){w=hi+1;n+=Math.max(0,2-(weg[c.s+':'+(w===14?1:w)]||0))}
      if(v===m.lo-2){w=m.lo-1;n+=Math.max(0,2-(weg[c.s+':'+w]||0))}
    });
    return n;
  }
  /* Mittel über alle unbekannten Karten: wie viele Handkarten danach in eine Meldung passen */
  function blick(S,p,h,weg){
    var summe=0,n=0,s,r;
    for(s=0;s<4;s++)for(r=1;r<=13;r++){
      var frei=2-(weg[s+':'+r]||0);if(frei<=0)continue;
      var b=beste(h.concat([{s:s,r:r+40}]),{viele:true});summe+=frei*(b?b.n:0);n+=frei;
    }
    return n?summe/n:0;
  }
  function werfen(S,p,stufe){
    var h=S.hands[p],kann=h.filter(function(c){return darfAb(S,p,c)});
    if(stufe===1){return{t:'ab',k:kid(zufall(kann))}}
    var offen=S.offen[p],b=beste(h,{viele:offen}),drin={},best=null,liste=[];
    if(b)b.g.forEach(function(g){g.forEach(function(k){drin[k]=1})});
    var druck=99;S.hands.forEach(function(x,i){if(i!==p&&S.offen[i])druck=Math.min(druck,x.length)});
    var weg=stufe>2?gesehen(S,p):null,nach=(p+1)%S.n;
    kann.forEach(function(c){
      var w;
      w=naehe(h,c)*(offen&&stufe>2?T.nah:1)+(drin[kid(c)]?10:0)+(offen?-kosten(c)*(stufe>2?T.offk:.25):kosten(c)*.1)+Math.random()*.5;
      if(S.melds.some(function(m){return anlegen(m,[c])}))w+=1.5;
      if(stufe>2){
        /* zusätzlich: zählen, wie viele passende Karten noch im Spiel sein können */
        w+=(chancen(h,c,weg)-naehe(h,c))*T.ch;
        if(druck<=T.d)w-=kosten(c)*T.eile;
        if(offen&&T.anl)w+=T.anl*passend(S,c,weg);
        /* dem Nächsten nichts schenken, was er sofort anlegen kann */
        if(S.offen[nach]&&S.melds.some(function(m){return anlegen(m,[c])}))w+=T.geschenk;
      }
      liste.push({w:w,c:c});
    });
    liste.sort(function(a,b){return a.w-b.w});best=liste[0];
    if(stufe>2&&T.blick&&!(offen&&h.length<4)){
      /* vorausschauen: was bringt die nächste Karte, wenn diese weg ist */
      var bis=Date.now()+60,wahl=null;
      liste.slice(0,6).forEach(function(e){
        if(wahl&&Date.now()>bis)return;
        var v=e.w-T.blick*blick(S,p,h.filter(function(x){return x!==e.c}),weg);
        if(!wahl||v<wahl.v)wahl={v:v,c:e.c};
      });
      best=wahl;
    }
    return{t:'ab',k:kid(best.c)};
  }
  function lohnt(S,p){
    var c=S.ablage[S.ablage.length-1],h=S.hands[p],k=kid(c),mit=h.concat([c]);
    if(S.verzicht===k||joker(c)&&S.offen[p])return joker(c)&&S.verzicht!==k;
    if(!S.offen[p])return darfNehmen(S,p);
    /* rausgekommen: nehmen, wenn die Karte sofort wegkann */
    var vor=beste(h,{viele:true}),nach=beste(mit,{viele:true});
    if(nach&&nach.n-(vor?vor.n:0)>1)return true;
    return S.melds.some(function(m){return anlegen(m,[c])||tauschbar(m,c)});
  }
  /* die offene Karte gezielt holen, wenn sie viel besser passt als der Durchschnitt der Hand */
  function hilft(S,p){
    var c=S.ablage[S.ablage.length-1],h=S.hands[p];
    return S.offen[p]&&!joker(c)&&chancen(h,c,gesehen(S,p))>=T.nimm;
  }
  function botZug(S,stufe){
    if(S.phase==='pause')return{t:'weiter'};
    var p=S.turn,h=S.hands[p],offen=S.offen[p],b,l,i;
    if(!S.gezogen){
      if(S.ablage.length){
        if(stufe===1){if(Math.random()<.12&&darfNehmen(S,p))return{t:'nimm'}}
        else if(S.verzicht!==kid(S.ablage[S.ablage.length-1])&&(lohnt(S,p)||stufe>2&&hilft(S,p))&&darfNehmen(S,p))return{t:'nimm'};
      }
      return{t:'zieh'};
    }
    var mag=stufe>1||S.pflicht!==null||Math.random()<.45;
    if(!offen){
      b=mag&&raus(h,S.erst,S.pflicht);if(b)return{t:'leg',g:b.g};
      return S.pflicht!==null?{t:'zurueck'}:werfen(S,p,stufe);
    }
    if(mag){
      b=beste(h,{viele:true});if(b)return{t:'leg',g:b.g};
      l=anlegbar(S,p);
      /* Joker holen nur, wenn er sich danach lohnt; sonst zählt er 20 Strafpunkte */
      for(i=0;i<l.length;i++)if(l[i].t==='an')return l[i];
      for(i=0;i<l.length;i++)if(l[i].t==='tausch'){
        var jk=S.melds[l[i].m].cards.filter(joker)[0],nach=h.filter(function(c){return kid(c)!==l[i].k}).concat([jk]);
        if(stufe<3)return l[i];
        var x=beste(nach,{viele:true}),andere=S.hands.some(function(o,q){return q!==p&&o.length<=3});
        if(x&&x.g.some(function(g){return g.indexOf(kid(jk))>=0})||!andere&&S.melds.some(function(m){return anlegen(m,[jk])}))return l[i];
      }
    }
    return werfen(S,p,stufe);
  }
  function bot(S,stufe,ms){
    var z=botZug(S,stufe||2);return z;
  }

  return{_T:T,min:2,max:4,standard:2,start:start,dran:dran,zuege:zuege,tue:tue,ende:ende,bot:bot,
    /* für die Anzeige und die Prüfung */
    kid:kid,rang:rang,joker:joker,kosten:kosten,ordnen:ordnen,anlegen:anlegen,tauschbar:tauschbar,beste:beste,raus:raus,darfNehmen:darfNehmen,darfAb:darfAb,anlegbar:anlegbar};
})();
if(typeof module!=='undefined')module.exports=REGELN;
