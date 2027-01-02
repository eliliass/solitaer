# Optimierung: Stand

Maßstab: iPhone 12 im Energiesparmodus, 320 px bis 120 Hz. Gemessen mit Chromium, Prozessor 6-fach gedrosselt.
Selbst messen: eine Seite mit `?messen=1` öffnen, aus mit `?messen=0`.

## Erledigt
- [x] Ausgangswerte aller Seiten gemessen
- [x] Messanzeige (`messen.js`), Sparstufe und Ruhe nach 20 s (`weich.js`)
- [x] Startseite von 302 auf 61 KB: Menübilder kommen nach (`menue-bilder.js`)
- [x] Kartenbilder kleiner: `uno.webp` 544 auf 200 KB, `karten.webp` 316 auf 215 KB

- [x] Klänge rechnet ein eigener Faden (`ton-arbeiter.js`), der Tonausgang schläft nach 20 s. Vorher hing das Casino bis zu 2 s am ersten Tipp

- [x] Flickenland malt Plättchen im eigenen Faden (97 auf 8 Aussetzer), Abflug läuft nach Zeit und ruht im Leerlauf

- [x] Leuchtende Schatten blenden nur noch ein und aus statt neu gemalt zu werden, Unschärfe in Solitär raus, Regeln der Sparstufe in `weich.css`, Monopoly ordnet sein Brett beim Start einmal statt dreimal an
- [x] Computergegner der 18 Spiele mit `brett-runde.js` denken im eigenen Faden (`bot-arbeiter.js`), vorher stand das Bild bei jedem Zug 60 bis 90 ms
- [x] Startseite: Dauerbewegungen, Seitenwechsel
- [x] Partie-Start von Monopoly, Kiezkampf und Elbland, Canvas bei Minen und Abflug. Dauerbewegungen in Kiezkampf und Elbland liegen auf eigenen kleinen Ebenen
- [x] Aufgeräumt: 8 nie benutzte Funktionen, alte Solitär-Stile, 10 ungenutzte Bilddefinitionen der Startseite und icon-1024.png entfernt
- [x] Casino-Titelbilder im Hausstil neu gezeichnet, ohne Dauerbewegung; Startseite jetzt 40 KB
- [x] Entenmarsch neu (`enten-bilder.js`, `enten.css`): 82 auf 5 bis 7 Aussetzer, nach 16 s ohne Tipp steht alles still
- [x] Alle Spiele getestet, online und ohne Internet, alles neu gemessen

Nach Änderungen an weich.js, team.js, party.js, tisch.js oder sw.js: auch `nah.html` mit zwei Handys testen, vom Scannen bis in die Partie.

## Ergebnis (59 Seiten, Mittel aus je zwei Läufen, alt und neu abwechselnd)
| | vorher | nachher |
|---|---|---|
| Verpasste Bilder, alle Seiten | 1522 | 502 |
| Lange Aufgaben | 194 | 47 |
| Seiten mit Hängern über 100 ms | 24 bis 25 | 9 |
| Längster Hänger | 1933 ms | 350 ms |
| Tipp, Median | 112 ms | 75 ms |
| Daten aller Seiten | 11,1 MB | 9,5 MB |

Nicht besser: Öffnen der Spiele, Speicher, Prozessorzeit beim Spielen. Abflug verpasst nicht weniger Bilder, hängt aber kürzer.
Am weitesten zurück: Abflug, Minen, Monopoly, Elbland.

## Zweite Runde, 02.01.2027
- [x] Jedes Spiel, jede Größe (390x780, 320x568, 844x390, 568x320) angesehen, 90 Spiele blind durchgetippt, alle Rätselarten gelöst
- [x] Anleitungen rechnet erst das geöffnete Spiel aus (21 auf 2,5 ms), keine `:has()`-Regeln mehr über die ganze Seite
- [x] Solitär sucht den Hinweis im eigenen Faden (vorher bis 433 ms Stillstand), Roulette-Kessel zeichnet dreimal so schnell
- [x] Zurück-Taste schließt das oberste Fenster (`weich.js`, ein Eintrag auf Vorrat im Verlauf)
- [x] Gemerkte Seiten öffnen bei langsamem Netz nach 250 statt 500 ms

### Ergebnis (91 Seiten, 6-fach gedrosselt, alt und neu gleichzeitig gemessen)
| | vorher | nachher |
|---|---|---|
| Blockierte Zeit, alle Seiten | 6067 ms | 3763 ms |
| Seiten mit Hängern über 100 ms | 23 | 11 |
| Längster Hänger | 383 ms | 250 ms |
| Längste Reaktion auf einen Tipp | 493 ms | 248 ms |
| Langsamste Seite bis zum Bild | 3328 ms | 1576 ms |
| Verpasste Bilder | 1489 | 1305 |
| Roulette bis zum ersten Bild (später gemessen) | 1660 ms | 484 ms |

Nicht besser: Tipp im Mittel (62 und 66 ms), normale Öffnungszeit (472 und 484 ms), Datenmenge, Speicher.

## Dritte Runde, 02.01.2027: Ablauf auf dem iPhone
Auslöser war eine Bildschirmaufnahme vom iPhone. Nachgestellt in WebKitGTK 2.52 (gleiche Engine wie Safari), nicht auf einem echten iPhone.
- [x] Safari legt Animationen mit `linear(...)`-Kurven nicht auf die Grafikkarte. Alle Federn sind jetzt `cubic-bezier` (`weich.css`). Keine `linear()`-Kurven mehr einbauen
- [x] Zurück aus dem Spiel: Startbild blitzt nicht mehr auf, das Spiel schrumpft in seine eigene Kachel. Die Startseite kommt möglichst fertig aus dem Speicher (`heim()` in `weich.js`)
- [x] Anleitung, Austeilen bei Solitär, Roulette-Kessel und Pferde warten, bis der Übergang fertig ist (`Weich.bereit`)
- [x] Reiter wechseln ohne leere Liste, keine leeren Kacheln beim Scrollen (kein `content-visibility` mehr), Kartenbilder im Menü sofort da
- [x] Der Kessel liegt als `roulette-kessel.webp` bei. Wer `fest()` in `roulette-bild.js` ändert, muss das Bild neu erzeugen
- [x] Menübilder sind fertige Bilder (`kacheln/`, 885 KB) statt 283 KB Vektorgrafik, die jeder Reiter neu malen musste. Quelle bleibt `menue-bilder.js`: wer dort ein Bild ändert, muss die Datei in `kacheln/` neu erzeugen. Kein `loading="lazy"` im Menü, Safari malt solche Bilder erst nach dem Übergang
- [x] Der Übergang wartet auf seinem ersten Bild, bis die sichtbaren Bilder entpackt sind, höchstens 300 ms (`erstBilder` in `weich.js`)
- [x] Alle 90 Spiele hin und zurück gemessen, kein Übergang mit falschem Startbild

### Ergebnis (6-fach gedrosselt, Mittel aus 9 Spielen, längste Pause im Übergang)
| | vorher | nachher |
|---|---|---|
| Spiel öffnen | 239 ms | 81 ms |
| Zurück zum Menü | 239 ms | 85 ms |
| Roulette öffnen | 798 ms | 72 ms |
| Falsches Startbild beim Zurückgehen | 9 von 9 | 0 von 9 |

Nicht besser: Bis der Übergang beginnt, dauert es hin gleich lang (406 und 429 ms) und zurück länger (223 auf 393 ms), weil erst die fertige Seite gezeigt wird. Kommt die Startseite aus dem Speicher, entfällt das.

## Bewegung nach Apples Regeln, 02.01.2027
Bausteine in `weich.js`, für neue Spiele bitte diese nehmen statt eigener Kurven:
- `Weich.werfe(el,[x,y],[vx,vy],{z,r,d,bild,fertig})`: Losgelassenes fliegt mit dem Tempo des Fingers weiter und federt an seinen Platz. Nachschwingen gibt es nur nach einem Schwung
- `Weich.fange(el)`: mitten im Flug wieder anfassen, liefert Ort und Tempo
- `Weich.tempo(spur,zeit)`, `Weich.gummi(x,weite)`: Tempo des Fingers, weicher Rand
- Kurven: `--feder` für alles, was erscheint oder umschaltet, `--schwung` nur für Geworfenes, Gedrehtes und Jubel

Umgestellt: Reiter im Spielmenü (Nachbar hängt mit am Finger), Spielmenü (beim Zugehen auffangbar), Spielauswahl, Solitär, Fake or Fakt, Blockpuzzle, Parken, Schiffe versenken, Monopoly-Brett.
„Bewegung reduzieren“ gilt zentral in `weich.js` und `weich.css` für alle Spiele: nichts fährt mehr, Blenden bleiben.
