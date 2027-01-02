/* 1. Seiten und Bilder auf dem Gerät behalten. Immer erst im Netz nach der neuen Version fragen,
      nur ohne (oder bei sehr langsamem) Netz kommt die gemerkte. So bleibt niemand auf einer alten Version hängen.
   2. Einladungen als Benachrichtigung zeigen, auch wenn die App zu ist. */
var LAGER='spieleabend-72';
var ALLES=['./','kacheln/abflug.webp','kacheln/automat.webp','kacheln/baccarat.webp','kacheln/beat.webp','kacheln/bilder.webp','kacheln/blackjack.webp','kacheln/block.webp','kacheln/bombe.webp','kacheln/bruecken.webp','kacheln/code.webp','kacheln/craps.webp','kacheln/dame.webp','kacheln/domino.webp','kacheln/eher.webp','kacheln/eisweg.webp','kacheln/elbland.webp','kacheln/entenmarsch.webp','kacheln/faeden.webp','kacheln/fakt.webp','kacheln/flaechen.webp','kacheln/flickenland.webp','kacheln/funk.webp','kacheln/gluecksrad.webp','kacheln/halma.webp','kacheln/hoehertiefer.webp','kacheln/hoelzer.webp','kacheln/impostor.webp','kacheln/kiezkampf.webp','kacheln/kisten.webp','kacheln/kniffel.webp','kacheln/koenigin.webp','kacheln/kritzel.webp','kacheln/kugelfall.webp','kacheln/leitern.webp','kacheln/leitung.webp','kacheln/lichter.webp','kacheln/minen.webp','kacheln/minenfeld.webp','kacheln/monopoly.webp','kacheln/muehle.webp','kacheln/paare.webp','kacheln/parken.webp','kacheln/pfeile.webp','kacheln/pferde.webp','kacheln/poker.webp','kacheln/rauswurf.webp','kacheln/rechnen.webp','kacheln/reversi.webp','kacheln/roehren.webp','kacheln/roulette.webp','kacheln/rubbellos.webp','kacheln/schach.webp','kacheln/schaetz.webp','kacheln/schieben.webp','kacheln/schiffe.webp','kacheln/sonne.webp','kacheln/stadt.webp','kacheln/strich.webp','kacheln/sudoku.webp','kacheln/tawla.webp','kacheln/tore.webp','kacheln/umschreib.webp','kacheln/videopoker.webp','kacheln/vier.webp','kacheln/welle.webp','kacheln/werbin.webp','kacheln/wolf.webp','kacheln/wort.webp','kacheln/wortsuche.webp','kacheln/wortwerk.webp','kacheln/zelte.webp','kacheln/zielzahl.webp','kacheln/zwei.webp','roulette-kessel.webp','karten-klein.webp','uno-klein.webp','block.html','block.js','tore.html','tore.js','tore-level.js','beat.html','beat.js','beat.css','beat-songs.js','welle.html','welle.css','welle-worte.js','welle-regeln.js','auftakt/welle.webp','lernen.js','lernen-texte.js','durak-regeln.js','durak.html','doko-regeln.js','doko.html','craps.html','roulette-physik.js','roulette-bild.js','gesichter.js','raetsel-welt.js','rad-physik.js','rad-bild.js','kugel-physik.js','auftakt/arsch.webp','auftakt/baloot.webp','auftakt/basra.webp','auftakt/bombe.webp','auftakt/dame.webp','auftakt/doko.webp','auftakt/domino.webp','auftakt/durak.webp','auftakt/eher.webp','auftakt/eins.webp','auftakt/elbland.webp','auftakt/fakt.webp','auftakt/flickenland.webp','auftakt/funk.webp','auftakt/halma.webp','auftakt/impostor.webp','auftakt/kiezkampf.webp','auftakt/kniffel.webp','auftakt/konkan.webp','auftakt/kritzel.webp','auftakt/leitern.webp','auftakt/luegner.webp','auftakt/maumau.webp','auftakt/monopoly.webp','auftakt/muehle.webp','auftakt/paare.webp','auftakt/poker.webp','auftakt/rauswurf.webp','auftakt/reversi.webp','auftakt/romme.webp','auftakt/schach.webp','auftakt/schaetz.webp','auftakt/schiffe.webp','auftakt/schwimmen.webp','auftakt/skat.webp','auftakt/speed.webp','auftakt/stadt.webp','auftakt/tarneb.webp','auftakt/tawla.webp','auftakt/trix.webp','auftakt/umschreib.webp','auftakt/vier.webp','auftakt/werbin.webp','auftakt/wolf.webp','auftakt/wortwerk.webp','raetsel.js','raetsel.css','sudoku.js','sudoku.html','wort-worte.js','wort.js','wort.html','zwei.js','zwei.html','minenfeld.js','minenfeld.html','bilder-vorlagen.js','bilder.js','bilder.html','roehren.js','roehren.html','bruecken-level.js','bruecken.html','bruecken.js','code.html','code.js','eisweg-level.js','eisweg.html','eisweg.js','faeden-level.js','faeden.html','faeden.js','flaechen-level.js','flaechen.html','flaechen.js','hoelzer-level.js','hoelzer.html','hoelzer.js','kisten-level.js','kisten.html','kisten.js','koenigin-level.js','koenigin.html','koenigin.js','leitung.html','leitung.js','lichter.html','lichter.js','parken-level.js','parken.html','parken.js','pfeile.html','pfeile.js','raetsel-level.js','rechnen-level.js','rechnen.html','rechnen.js','schieben.html','schieben.js','sonne-level.js','sonne.html','sonne.js','strich-level.js','strich.html','strich.js','wortsuche.html','wortsuche.js','zelte-level.js','zelte.html','zelte.js','zielzahl-level.js','zielzahl.html','zielzahl.js','nah.html','nah.js','nah-seite.js','qr.js','startwahl.js','menue-bilder.js','enten-bilder.js','enten.css','messen.js','romme-regeln.js','romme.css','romme.html','speed-regeln.js','speed.css','speed.html','pferde-regeln.js','pferde.css','pferde.html','poker-regeln.js','poker.css','poker.html','elbland-bilder.js','elbland-regeln.js','elbland.css','elbland.html','skat-regeln.js','skat.css','skat.html','kiezkampf-bilder.js','kiezkampf-karte.js','kiezkampf-regeln.js','kiezkampf.css','kiezkampf.html','bombe-regeln.js','bombe-ton.js','bombe-worte.js','bombe.css','bombe.html','wortwerk-regeln.js','wortwerk-worte.js','wortwerk.css','wortwerk.html','paare-motive.js','paare-regeln.js','paare.css','paare.html','flickenland-bilder.js','flickenland-regeln.js','flickenland.css','flickenland.html','casino-schnell.js','casino-schnell.css','abflug.html','minen.html','kugelfall.html','entenmarsch.html','gluecksrad.html','rubbellos.html','casino.js','casino-regeln.js','casino.css','blackjack.html','roulette.html','automat.html','videopoker.html','baccarat.html','hoehertiefer.html','zahl.js','brett-runde.js','brett-runde.css','monopoly.html','monopoly-regeln.js','monopoly.css','monopoly-bilder.js','schach.html','schach-regeln.js','schach.css','dame.html','dame-regeln.js','dame.css','muehle.html','muehle-regeln.js','muehle.css','leitern.html','leitern-regeln.js','leitern.css','halma.html','halma-regeln.js','halma.css','kniffel.html','kniffel-regeln.js','kniffel.css','vier.html','vier-regeln.js','vier.css','schiffe.html','schiffe-regeln.js','schiffe.css','reversi.html','reversi-regeln.js','reversi.css','index.html','solitaer.html','tarneb.html','luegner.html','ton.js','ton-arbeiter.js','bot-arbeiter.js','fx.js','konto.js','team.js','tisch.js','tisch.css','weich.css','weich.js','thema.js','karten.css','tarneb-regeln.js','luegner-regeln.js','brett.js','eins.html','eins-regeln.js','uno.webp','maumau.html','schwimmen.html','basra.html','gipfel.html','maumau-regeln.js','schwimmen-regeln.js','basra-regeln.js','gipfel-regeln.js','impostor.html','impostor-worte.js','impostor-regeln.js','fakt.html','fakt-fragen.js','fakt-regeln.js','party.js','party.css','karten.webp','rueck.webp','icon-180.png','manifest.json','trix-regeln.js','trix.html','konkan-regeln.js','konkan.html','arsch-regeln.js','arsch.html','baloot-regeln.js','baloot.html','stadt-regeln.js','stadt.css','stadt.html','wolf-regeln.js','wolf-worte.js','wolf.css','wolf.html','kritzel-regeln.js','kritzel-worte.js','kritzel.css','kritzel.html','eher-regeln.js','eher-worte.js','eher.css','eher.html','umschreib-regeln.js','umschreib-worte.js','umschreib.css','umschreib.html','funk-regeln.js','funk-worte.js','funk.css','funk.html','schaetz-regeln.js','schaetz-worte.js','schaetz.css','schaetz.html','werbin-regeln.js','werbin-worte.js','werbin.css','werbin.html','tawla-regeln.js','tawla.css','tawla.html','rauswurf-regeln.js','rauswurf.css','rauswurf.html','domino-regeln.js','domino.css','domino.html','kasse.js','casino-ton.js'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(LAGER).then(lade));
});
/* alles laden, was noch fehlt, und jede Datei auch unter ihrer Nummer ablegen (fx.js?v=2), wie die Seiten sie rufen.
   So öffnet ohne Internet auch ein Spiel, das hier noch nie offen war */
function lade(c){
  return fehlt(c).then(function(l){return Promise.all(l.map(function(u){return c.add(new Request(u,{cache:'no-cache'})).catch(function(){})}))}).then(function(){
    var n={};
    return Promise.all(ALLES.filter(function(u){return /\.(html|js)$/.test(u)}).map(function(u){return c.match(u).then(function(a){return a?a.text():''}).then(function(t){(t.match(/[\w-]+\.(?:js|css)\?v=\d+/g)||[]).forEach(function(x){n[x]=1})})})).then(function(){
      return Promise.all(Object.keys(n).map(function(x){return c.match(x).then(function(da){if(da)return;return c.match(x.split('?')[0]).then(function(a){if(a)return c.put(x,a)})})}));
    });
  });
}
function fehlt(c){return c.keys().then(function(k){var da={};k.forEach(function(r){da[r.url]=1});return ALLES.filter(function(u){return !da[new URL(u,self.registration.scope).href]})})}
/* nah.html fragt, ob alles da ist. Fehlendes wird dabei nachgeholt */
var holt=null;
self.addEventListener('message',function(e){
  if(!e.data||e.data.t!=='bereit'||!e.ports[0])return;
  e.waitUntil(caches.open(LAGER).then(function(c){return fehlt(c).then(function(l){
    e.ports[0].postMessage({fehlt:l.length,alle:ALLES.length});
    if(l.length&&!holt){holt=lade(c);return holt.then(function(){holt=null},function(){holt=null})}
  })}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==LAGER}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||u.href.indexOf(self.registration.scope)!==0)return;
  /* Dateien mit ?v= ändern sich nie unter derselben Nummer: sofort aus dem Lager, dann ruckelt kein Seitenwechsel */
  var key=u.origin+u.pathname,fest=/^\?v=\d+$/.test(u.search);
  e.respondWith(caches.open(LAGER).then(function(c){
    function hol(){return fetch(r.url,{cache:fest?'default':'no-cache',credentials:'same-origin'}).then(function(a){if(a.ok&&!a.redirected){c.put(key,a.clone());if(fest)c.put(u.href,a.clone())}return a})}
    if(fest)return c.match(u.href).then(function(da){return da||hol().catch(function(x){return c.match(key).then(function(alt){if(alt)return alt;throw x})})});
    var netz=hol();
    return c.match(key).then(function(alt){
      if(!alt)return netz;
      /* Bilder ändern sich nie unbemerkt: sofort aus dem Lager */
      if(/\.(webp|png|jpg)$/.test(u.pathname)){netz.catch(function(){});return alt}
      return new Promise(function(ok){
        var t=setTimeout(function(){ok(alt)},250);
        netz.then(function(a){clearTimeout(t);ok(a.ok?a:alt)},function(){clearTimeout(t);ok(alt)});
      });
    });
  }));
});
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titel||'Spieleabend',{body:d.text||'',icon:'icon-180.png',tag:'einladung',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var url=new URL(e.notification.data.url,self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(a){
    var f=a.filter(function(c){return c.url.indexOf(self.registration.scope)===0})[0];
    if(!f)return self.clients.openWindow(url);
    return f.focus().then(function(c){return (c||f).navigate(url)}).catch(function(){return self.clients.openWindow(url)});
  }));
});
