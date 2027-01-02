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
