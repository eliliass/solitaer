# Aufbau eines Brettspiels

Drei Dateien je Spiel: `NAME-regeln.js` (nur Logik), `NAME.html` (nur Anzeige), `NAME.css`.
Gemeinsam (nicht je Spiel ändern): `brett-runde.js/.css` (Plätze, Bots, Speichern, Weitergeben, Ende),
`party.js` (Online, Spielstand), `zahl.js` (Spielerzahl), `tisch.css`, `party.css`.

## NAME-regeln.js

Alles in einer IIFE, keine weiteren Globalen (party.js belegt `neu act pruefe zeit start stand text on send publish` u. a.).

```js
var REGELN=(function(){
  return{
    min:2,max:4,standard:2,      // Plätze am Brett (Menschen + Bots); standard = beim ersten Mal (1 Mensch, Rest Bots)
    start:function(n,cfg){},     // n Plätze -> S. cfg enthält die Spiel-Optionen (z. B. cfg.kurz)
    dran:function(S){},          // Platz 0..n-1, der jetzt handeln muss (auch beim Antworten auf ein Angebot)
    zuege:function(S){},         // alle erlaubten Züge von dran(S), JSON-Objekte; nie leer, solange nicht zu Ende
    tue:function(S,zug){},       // Zug prüfen und ausführen: true, sonst false ohne Änderung. Würfeln passiert hier drin
    ende:function(S){},          // null oder {sieger:Platz | -1, text?:'..', punkte?:[je Platz]}
    bot:function(S,stufe,ms){}   // stufe 1 Leicht, 2 Mittel, 3 Schwer; Zug aus zuege(S), höchstens ms Millisekunden
  };
})();
if(typeof module!=='undefined')module.exports=REGELN;
```

- `S` ist reines JSON (keine Funktionen, Sets, Infinity, undefined-Felder mit Bedeutung). Es wird nach jedem Zug
  gespeichert und online verschickt. Alles, was mitten im Zug verloren wäre, gehört in `S` (z. B. gehaltene Würfel,
  Mehrfachsprung, offenes Angebot).
- `tue` muss auch kaputte oder fremde Züge ablehnen, ohne abzustürzen.
- **Jede Partie endet**: Remisregeln bzw. eine harte Zugobergrenze.
- `bot` darf `S` nicht verändern (auf Kopien rechnen), Zeitlimit mit `Date.now()` einhalten.
  Er sieht nur, was ein Mensch an dem Platz sehen dürfte (kein Schummeln bei verdeckten Dingen).
  Stufe 1: ein Kind gewinnt (meist zufällig). Stufe 3: so stark wie in 90 ms möglich.

## NAME.html

Kopf wie `rauswurf.html` (gleiche Meta-Zeilen, Titel `Echter Name – Spieleabend`), Stile:
`tisch.css?v=8 party.css?v=3 brett-runde.css?v=1 NAME.css?v=1`, dann `thema.js?v=1 weich.css?v=3 weich.js?v=9`.

```html
<body><div id="app"></div>
<script src="ton.js?v=3"></script><script src="konto.js?v=14"></script><script src="fx.js?v=1"></script><script src="zahl.js?v=1"></script><script src="NAME-regeln.js?v=1"></script>
<script>
var BRETT=(function(){
  return{
    name:'Schach', kanal:'schach', pre:'sch_',
    regeln:['Kurze Regeltexte, selbst geschrieben'],
    optionen:[],               // [{k:'kurz',label:'Dauer',werte:[[false,'Normal'],[true,'Kurz']]}], erster Wert = Vorgabe
    farben:['#..','#..'],      // optional, Farbe je Platz (passend zu den Figuren)
    geheim:false,              // true: verdeckte Dinge, an einem Handy mit Sichtschutz
    tempo:600,                 // Pause vor jedem Bot-Zug in ms
    bau:function(el,S){},      // einmal je Partie: Brett in el aufbauen
    zeig:function(ctx){},      // bei jedem Stand: nur ändern, was sich geändert hat
    text:function(ctx){},      // optional: Zeile unter dem Brett ('' = "X ist dran")
    info:function(S,platz){},  // optional: kurzer Text unter dem Namen (z. B. Geld, Punkte)
    knoepfe:function(ctx){},   // optional: [{t:'Würfeln',zug:{t:'wurf'},kl:'go',aus:false}] oder {t, tun:function(){}}
    meldung:function(S){}      // optional (geheim): was beim Weitergeben angezeigt wird
  };
})();
</script>
<script src="brett-runde.js?v=1"></script><script src="party.js?v=7"></script><script src="team.js?v=19"></script><script>los()</script></body></html>
```

`ctx`: `el` (dasselbe wie bei bau), `S` (Kopie), `ich` (Platz, dessen Geheimes gezeigt werden darf, -1 = keins),
`sicht` (Platz für die Blickrichtung des Bretts), `dran`, `darf` (darf hier jetzt getippt werden), `zug(z)`,
`name(platz)` (schon sicher für innerHTML), `farben`, `neu` (erster Stand: nichts animieren), `ende`, `letzt`
(`{s,zug}`), `z` (Zugzähler), `neuZeichnen()` (nach einer reinen Auswahl in der Anzeige).

`el` ist ein flex-Kasten (Spalte, mittig) mit `--w`, `--h`, `--s` = Breite, Höhe, kleinere Seite in px.
Quadratisches Brett: `width:var(--s);height:var(--s)`. Ziel: iPhone 12 (390×844) und iPhone SE (375×667),
Querformat braucht es nicht. Dunkler Stil wie die anderen Spiele, Tisch bleibt weinrot, Holz/Elfenbein/Gold-Töne,
alles selbst als SVG/CSS gezeichnet, keine Emojis, keine Bilder von außen, keine Original-Logos, -Bretter, -Texte.
Offline: nichts aus dem Netz laden. Töne: `Ton.spiel('gib'|'karte'|'gut'|'schade'|'stempel'|'sieg')`.
Bewegung: nur `transform`/`opacity` animieren. `REDUCE` ist wahr, wenn weniger Bewegung gewünscht ist.

Englische Wörter und Gedankenstriche in Texten vermeiden, Deutsch in Du-Form.
