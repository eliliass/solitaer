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

## Offen
- [ ] Casinospiele: Hauptthread während der Runde
- [ ] Bretter: Flickenland, Monopoly, Kiezkampf, Poker, Elbland
- [ ] Startseite: Dauerbewegungen, Seitenwechsel
- [ ] /cleanup-Plan erstellen und umsetzen
- [ ] Casino-Titelbilder im Menü angleichen
- [ ] Entenmarsch neu gestalten
- [ ] Jedes Spiel durchspielen, online und ohne Internet, alles neu messen

Nach Änderungen an weich.js, team.js, party.js, tisch.js oder sw.js: auch `nah.html` mit zwei Handys testen, vom Scannen bis in die Partie.
