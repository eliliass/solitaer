/* Schätzduell: die Fragen. Je Zeile: Frage | Zahl | Einheit | Zusatz zur Auflösung (freiwillig).
   Nur Feststehendes: keine Einwohnerzahlen, keine Ranglisten, keine Rekorde, die noch fallen können.
   Die Zahl ist immer ganz und nicht negativ. Einheit "Jahr" oder "v. Chr." = Jahreszahl (andere Wertung, ohne Tausenderpunkt). */
var SCHAETZ_THEMEN={g:'Erde & Bauwerke',t:'Tiere',k:'Körper',w:'Weltall',h:'Geschichte',s:'Sport & Spiele',x:'Technik',c:'Kunst & Kultur',a:'Alltag',m:'Zahlen'};
var SCHAETZ={
/* ---------- Erde und Bauwerke ---------- */
g:`Wie hoch ist die Zugspitze?|2962|Meter
Wie hoch ist der Brocken im Harz?|1141|Meter
Wie hoch ist der Großglockner, der höchste Berg Österreichs?|3798|Meter
Wie hoch ist das Matterhorn?|4478|Meter
Wie hoch ist der Mount Everest laut der Vermessung von 2020?|8849|Meter
Wie hoch ist der K2, der zweithöchste Berg der Erde?|8611|Meter
Wie hoch ist der Kilimandscharo?|5895|Meter
Wie hoch ist der Aconcagua, der höchste Berg Südamerikas?|6961|Meter
Wie hoch ist der Denali in Alaska?|6190|Meter
Wie hoch ist der Elbrus im Kaukasus?|5642|Meter
Wie hoch ist der Fuji in Japan?|3776|Meter
Wie hoch ist der Feldberg im Schwarzwald?|1493|Meter
Wie hoch ist der Fichtelberg im Erzgebirge?|1215|Meter
Wie hoch ist die Wasserkuppe in der Rhön?|950|Meter
Wie hoch ist der Watzmann?|2713|Meter
Wie viele Bundesländer hat Deutschland?|16|Bundesländer
Wie viele Bundesländer hat Österreich?|9|Bundesländer
Wie viele Kantone hat die Schweiz?|26|Kantone
Wie viele Bundesstaaten haben die USA?|50|Bundesstaaten
An wie viele Länder grenzt Deutschland?|9|Länder
An wie viele Länder grenzt Österreich?|8|Länder
An wie viele Länder grenzt die Schweiz?|5|Länder
An wie viele Länder grenzt China auf dem Land?|14|Länder
An wie viele Länder grenzt das Kaspische Meer?|5|Länder
Durch wie viele Länder fließt die Donau oder bildet ihre Grenze?|10|Länder
Wie viele Hauptstädte liegen direkt an der Donau?|4|Hauptstädte|Wien, Bratislava, Budapest und Belgrad.
Wie viele Bezirke hat Berlin?|12|Bezirke
Wie viele Bezirke hat Wien?|23|Bezirke
Wie viele Arrondissements hat Paris?|20|Arrondissements
Wie viele Ostfriesische Inseln sind bewohnt?|7|Inseln
Wie viele offizielle Zeitzonen hat China?|1|Zeitzonen|Überall gilt Peking-Zeit.
Wie viele Sterne hat die Europaflagge?|12|Sterne
Wie viele Streifen hat die Flagge der USA?|13|Streifen
Wie lang ist der Äquator ungefähr?|40075|Kilometer
Wie groß ist der Durchmesser der Erde am Äquator?|12756|Kilometer
Wie viel Prozent der Erdoberfläche sind mit Wasser bedeckt?|71|Prozent
Wie viel Gramm Salz stecken im Schnitt in einem Liter Meerwasser?|35|Gramm
Wie tief ist der Baikalsee an seiner tiefsten Stelle?|1642|Meter
Wie tief ist der Bodensee an seiner tiefsten Stelle?|251|Meter
Wie tief ist der Marianengraben an seiner tiefsten Stelle ungefähr?|11|Kilometer
Wie lang ist das Great Barrier Reef ungefähr?|2300|Kilometer
Wie hoch ist der Salto Ángel, der höchste Wasserfall der Erde?|979|Meter
Wie viele Meter tief fällt der Salto Ángel am Stück, ohne aufzuschlagen?|807|Meter
Wie lang ist der Panamakanal ungefähr?|82|Kilometer
Wie lang ist der Gotthard-Basistunnel?|57|Kilometer
Wie lang ist der Eurotunnel unter dem Ärmelkanal ungefähr?|50|Kilometer
Wie hoch sind die Türme des Kölner Doms?|157|Meter
Wie hoch ist der Turm des Ulmer Münsters ungefähr?|162|Meter
Wie hoch ist der Berliner Fernsehturm?|368|Meter
Wie hoch ist die Elbphilharmonie in Hamburg?|110|Meter
Wie hoch ist der Turm des Hamburger Michel?|132|Meter
Wie hoch ist die Frauenkirche in Dresden ungefähr?|91|Meter
Wie hoch war der Eiffelturm bei seiner Eröffnung 1889?|312|Meter
Wie hoch ist der Uhrturm in London, in dem Big Ben hängt?|96|Meter
Wie hoch ist die Freiheitsstatue vom Boden bis zur Fackel?|93|Meter
Wie hoch ist die Christusstatue in Rio ohne Sockel?|30|Meter
Wie hoch war die Cheops-Pyramide ursprünglich ungefähr?|147|Meter
Wie hoch ist der Burj Khalifa in Dubai?|828|Meter
Wie hoch ist der CN Tower in Toronto?|553|Meter
Wie hoch ist der Tokyo Skytree?|634|Meter
Wie hoch ist das Washington Monument?|169|Meter
Wie hoch ist der Schiefe Turm von Pisa ungefähr?|56|Meter
Wie hoch ist das Kolosseum in Rom ungefähr?|48|Meter
Wie hoch ist das Atomium in Brüssel?|102|Meter
Wie hoch ist der Hoover-Staudamm?|221|Meter
Wie weit spannt sich der mittlere Bogen der Golden Gate Bridge zwischen den Pylonen?|1280|Meter
Wie viele Stufen führen im Kölner Dom hinauf zur Aussichtsplattform?|533|Stufen
Wie viele Stufen hat der Turm des Ulmer Münsters?|768|Stufen
Wie viele Stufen führen im Eiffelturm bis ganz nach oben?|1665|Stufen`,
/* ---------- Tiere ---------- */
t:`Wie viele Herzen hat ein Krake?|3|Herzen
Wie viele Arme und Tentakel hat ein Kalmar zusammen?|10|Arme
Wie viele Halswirbel hat eine Giraffe?|7|Wirbel|Genauso viele wie ein Mensch.
Wie viele Monate ist eine Afrikanische Elefantenkuh ungefähr trächtig?|22|Monate
Wie viele Tage ist eine Hündin ungefähr trächtig?|63|Tage
Wie viele Tage ist eine Katze ungefähr trächtig?|65|Tage
Wie viele Tage dauert die Trächtigkeit beim Hausschwein ungefähr?|114|Tage|Drei Monate, drei Wochen, drei Tage.
Wie viele Monate ist eine Stute ungefähr trächtig?|11|Monate
Wie viele Monate ist eine Kuh ungefähr trächtig?|9|Monate
Wie viele Tage ist ein Kaninchen ungefähr trächtig?|31|Tage
Wie viele Tage brütet ein Huhn, bis das Küken schlüpft?|21|Tage
Wie viele Tage brütet ein Kaiserpinguin ungefähr?|64|Tage|Das übernimmt das Männchen.
Wie viele Zähne hat ein ausgewachsener Hund?|42|Zähne
Wie viele Zähne hat eine ausgewachsene Katze?|30|Zähne
Wie viele Zähne hat ein ausgewachsenes Rind?|32|Zähne
Wie viele Zähne hat ein ausgewachsenes Hausschwein?|44|Zähne
Wie viele Mägen beziehungsweise Magenkammern hat eine Kuh?|4|Kammern
Wie viele Augen hat eine Honigbiene?|5|Augen|Zwei große und drei kleine auf der Stirn.
Wie viele Flügel hat eine Biene?|4|Flügel
Wie viele Flügel hat eine Stubenfliege?|2|Flügel
Wie viele Chromosomen hat ein Hund?|78|Chromosomen
Wie viele Chromosomen hat eine Katze?|38|Chromosomen
Wie viele Chromosomen hat ein Pferd?|64|Chromosomen
Wie viele Chromosomen hat ein Schimpanse?|48|Chromosomen
Wie lang ist die Zunge einer Giraffe ungefähr?|50|Zentimeter
Wie viele Stunden am Tag verschläft ein Koala ungefähr?|20|Stunden
Wie viel Gramm wiegt ein Straußenei ungefähr?|1500|Gramm
Um wie viel Grad kann eine Eule den Kopf in eine Richtung drehen?|270|Grad
Wie viele Beine hat eine Kellerassel?|14|Beine
Wie viele Beine hat eine Spinne?|8|Beine
Wie viele Beine hat ein Flusskrebs, die Scheren mitgezählt?|10|Beine
Wie viele Höcker hat ein Trampeltier?|2|Höcker
Wie viele Zehen hat ein Strauß an jedem Fuß?|2|Zehen
Wie viele Zehen hat eine Katze normalerweise an allen vier Pfoten zusammen?|18|Zehen|Vorne je fünf, hinten je vier.
Wie viele Fühler hat eine Weinbergschnecke?|4|Fühler
Alle wie viele Jahre schlüpft die bekannteste Periodische Zikade in Nordamerika?|17|Jahre
Wie groß ist ein neugeborenes Riesenkänguru ungefähr?|2|Zentimeter
Wie viele Millionen Nervenzellen hat ein Krake ungefähr?|500|Millionen
Wie viele Eier legt eine moderne Legehenne ungefähr im Jahr?|300|Eier
Wie viele Kilogramm wiegt das Gehirn eines Pottwals ungefähr?|8|Kilogramm
Wie viele Stoßzähne oder Hauer ragen bei einem Walross aus dem Maul?|2|Stück
Wie viele Arme hat ein typischer Seestern?|5|Arme
Wie viele Augen haben die meisten Spinnen?|8|Augen
Wie viele Beine hat ein Skorpion, die Scheren nicht mitgezählt?|8|Beine
Wie viele Tage dauert es bei der Honigbiene vom Ei bis zur fertigen Arbeiterin?|21|Tage
Wie viele Tage dauert es bei der Honigbiene vom Ei bis zur fertigen Königin?|16|Tage
Wie viele Grad warm ist es ungefähr mitten im Brutnest eines Bienenvolks?|35|Grad
Wie viele Zehen hat ein Elch an jedem Fuß, die hinteren Afterklauen mitgezählt?|4|Zehen`,
/* ---------- Körper ---------- */
k:`Wie viele Knochen hat ein erwachsener Mensch normalerweise?|206|Knochen
Mit wie vielen Knochen kommt ein Baby ungefähr zur Welt?|300|Knochen|Viele wachsen später zusammen.
Wie viele Zähne hat ein Erwachsener mit allen Weisheitszähnen?|32|Zähne
Wie viele Milchzähne hat ein Kind?|20|Zähne
Wie viele Halswirbel hat der Mensch?|7|Wirbel
Wie viele Brustwirbel hat der Mensch?|12|Wirbel
Wie viele Lendenwirbel hat der Mensch?|5|Wirbel
Wie viele Rippen hat ein Mensch normalerweise?|24|Rippen
Wie viele Chromosomen stecken in einer normalen Körperzelle des Menschen?|46|Chromosomen
Wie viele Kammern und Vorhöfe hat das menschliche Herz zusammen?|4|Räume
Wie viele Herzklappen hat der Mensch?|4|Klappen
Aus wie vielen Lappen besteht die rechte Lunge?|3|Lappen
Aus wie vielen Lappen besteht die linke Lunge?|2|Lappen
Wie viele Paare Hirnnerven hat der Mensch?|12|Paare
Wie viele Knochen hat eine Hand samt Handwurzel?|27|Knochen
Wie viele Knochen hat ein Fuß?|26|Knochen
Wie viele Gehörknöchelchen sitzen in einem Ohr?|3|Knöchelchen
Wie viele Bogengänge hat das Gleichgewichtsorgan in einem Ohr?|3|Bogengänge
Wie viele Muskeln bewegen einen einzelnen Augapfel?|6|Muskeln
Wie viele Arten von Zapfen für das Farbsehen hat das menschliche Auge normalerweise?|3|Arten
Wie viele Blutgruppen unterscheidet das AB0-System?|4|Blutgruppen
Wie viele Liter Blut hat ein Erwachsener ungefähr?|5|Liter
Wie viele Tage lebt ein rotes Blutkörperchen ungefähr?|120|Tage
Wie viele Haare wachsen ungefähr auf einem menschlichen Kopf?|100000|Haare
Wie viel Prozent des Körpers eines Erwachsenen sind ungefähr Wasser?|60|Prozent
Wie viel Gramm wiegt das Gehirn eines Erwachsenen ungefähr?|1350|Gramm
Wie viel Gramm wiegt die Leber eines Erwachsenen ungefähr?|1500|Gramm
Wie viel Gramm wiegt das Herz eines Erwachsenen ungefähr?|300|Gramm
Wie viele Milliarden Nervenzellen hat das menschliche Gehirn ungefähr?|86|Milliarden
Wie viel Prozent der Energie in Ruhe verbraucht das Gehirn ungefähr?|20|Prozent
Wie oft schlägt ein Herz an einem Tag ungefähr?|100000|Schläge
Wie viele Liter Primärharn filtern die Nieren an einem Tag ungefähr?|180|Liter
Wie lang ist die Speiseröhre ungefähr?|25|Zentimeter
Wie lang ist der Steigbügel im Ohr, der kleinste Knochen, ungefähr?|3|Millimeter
In welchem Lebensmonat bricht bei Babys meist der erste Zahn durch?|6|
Wie viele Wochen dauert eine Schwangerschaft, gerechnet ab der letzten Regel?|40|Wochen
Wie viele Geschmacksrichtungen gelten als Grundgeschmäcker?|5|Richtungen|Süß, sauer, salzig, bitter, umami.
Wie viele Wirbel hat die Wirbelsäule, wenn man Kreuz- und Steißbein einzeln mitzählt?|33|Wirbel`,
/* ---------- Weltall ---------- */
w:`Wie viele Planeten hat unser Sonnensystem?|8|Planeten
Wie weit ist der Mond im Mittel von der Erde entfernt?|384400|Kilometer
Wie weit ist die Sonne ungefähr von der Erde entfernt?|150|Millionen Kilometer
Wie schnell ist das Licht im Vakuum?|299792|Kilometer pro Sekunde
Wie viele Sekunden braucht das Licht ungefähr von der Sonne zur Erde?|499|Sekunden
Wie groß ist der Durchmesser des Mondes?|3474|Kilometer
Wie groß ist der Durchmesser der Sonne ungefähr?|1392|Tausend Kilometer
Wie groß ist der Durchmesser des Merkur?|4879|Kilometer
Wie groß ist der Durchmesser der Venus?|12104|Kilometer
Wie groß ist der Durchmesser des Mars?|6779|Kilometer
Wie groß ist der Durchmesser des Jupiter am Äquator?|142984|Kilometer
Wie groß ist der Durchmesser des Saturn am Äquator, ohne Ringe?|120536|Kilometer
Wie viele Erdentage braucht der Merkur für eine Runde um die Sonne?|88|Tage
Wie viele Erdentage braucht die Venus für eine Runde um die Sonne?|225|Tage
Wie viele Erdentage braucht der Mars für eine Runde um die Sonne?|687|Tage
Wie viele Jahre braucht der Jupiter ungefähr für eine Runde um die Sonne?|12|Jahre
Wie viele Jahre braucht der Uranus ungefähr für eine Runde um die Sonne?|84|Jahre
Wie viele Jahre braucht der Neptun ungefähr für eine Runde um die Sonne?|165|Jahre
Wie viele Tage braucht der Mond für einen Umlauf um die Erde, bezogen auf die Sterne?|27|Tage
Wie viele Menschen waren beim Apollo-Programm auf dem Mond?|12|Menschen
Wie viele bemannte Mondlandungen gab es beim Apollo-Programm?|6|Landungen
Wie alt war Neil Armstrong, als er den Mond betrat?|38|Jahre
In welchem Jahr betrat zum ersten Mal ein Mensch den Mond?|1969|Jahr
In welchem Jahr startete Sputnik 1, der erste Satellit?|1957|Jahr
In welchem Jahr flog Juri Gagarin als erster Mensch ins All?|1961|Jahr
Wie viele Minuten dauerte Juri Gagarins Flug um die Erde?|108|Minuten
In welchem Jahr flog mit Valentina Tereschkowa die erste Frau ins All?|1963|Jahr
In welchem Jahr flog mit Sigmund Jähn der erste Deutsche ins All?|1978|Jahr
In welchem Jahr startete die Raumsonde Voyager 1?|1977|Jahr
In welchem Jahr wurde das Weltraumteleskop Hubble gestartet?|1990|Jahr
In welchem Jahr startete das James-Webb-Teleskop?|2021|Jahr
In welchem Jahr wurde Pluto zum Zwergplaneten herabgestuft?|2006|Jahr
In welchem Jahr wurde der Planet Uranus entdeckt?|1781|Jahr
In welchem Jahr wurde der Planet Neptun entdeckt?|1846|Jahr
In welchem Jahr wurde Pluto entdeckt?|1930|Jahr
In welchem Jahr wird der Halleysche Komet das nächste Mal nah an der Sonne erwartet?|2061|Jahr
In wie viele Sternbilder ist der ganze Himmel offiziell eingeteilt?|88|Sternbilder
In welcher Höhe kreist die Raumstation ISS ungefähr über der Erde?|400|Kilometer
Wie viele Minuten braucht die ISS ungefähr für eine Erdumrundung?|93|Minuten
Wie schnell ist die ISS ungefähr unterwegs?|28000|km/h
Wie heiß ist die Oberfläche der Sonne ungefähr?|5500|Grad
Wie viele Millionen Jahre ist die Erde ungefähr alt?|4540|Millionen Jahre
Wie viele Milliarden Jahre ist das Universum ungefähr alt?|14|Milliarden Jahre
Wie hoch ist der Olympus Mons auf dem Mars ungefähr?|22|Kilometer
Wie viele Male schwächer als auf der Erde ist die Schwerkraft auf dem Mond ungefähr?|6|mal
Wie viele Monde hat der Mars?|2|Monde
Wie viele Grad ist die Erdachse ungefähr geneigt?|23|Grad
Wie viele Lichtjahre ist der nächste Stern nach der Sonne ungefähr entfernt?|4|Lichtjahre
Wie viele Astronauten waren bei Apollo 11 an Bord?|3|Astronauten
Wie viele Ringplaneten gibt es in unserem Sonnensystem?|4|Planeten|Jupiter, Saturn, Uranus und Neptun.`,
/* ---------- Geschichte ---------- */
h:`In welchem Jahr fiel die Berliner Mauer?|1989|Jahr
In welchem Jahr wurde die Berliner Mauer gebaut?|1961|Jahr
In welchem Jahr wurde Deutschland wiedervereinigt?|1990|Jahr
In welchem Jahr trat das Grundgesetz in Kraft?|1949|Jahr
In welchem Jahr begann der Erste Weltkrieg?|1914|Jahr
In welchem Jahr endete der Zweite Weltkrieg?|1945|Jahr
In welchem Jahr begann die Französische Revolution?|1789|Jahr
In welchem Jahr erklärten die USA ihre Unabhängigkeit?|1776|Jahr
In welchem Jahr erreichte Kolumbus zum ersten Mal Amerika?|1492|Jahr
In welchem Jahr veröffentlichte Luther seine 95 Thesen?|1517|Jahr
In welchem Jahr endete der Dreißigjährige Krieg?|1648|Jahr
In welchem Jahr wurde das Deutsche Kaiserreich gegründet?|1871|Jahr
In welchem Jahr verlor Napoleon die Schlacht bei Waterloo?|1815|Jahr
In welchem Jahr war die Völkerschlacht bei Leipzig?|1813|Jahr
In welchem Jahr krönte sich Napoleon zum Kaiser?|1804|Jahr
In welchem Jahr wurde Julius Caesar ermordet?|44|v. Chr.
In welchem Jahr wurde Rom der Sage nach gegründet?|753|v. Chr.
In welchem Jahr fanden der Überlieferung nach die ersten antiken Olympischen Spiele statt?|776|v. Chr.
In welchem Jahr war die Schlacht bei Marathon?|490|v. Chr.
In welchem Jahr starb Alexander der Große?|323|v. Chr.
In welchem Jahr zog Hannibal mit Elefanten über die Alpen?|218|v. Chr.
In welchem Jahr nach Christus war die Varusschlacht im Teutoburger Wald?|9|Jahr
In welchem Jahr zerstörte der Vesuv die Stadt Pompeji?|79|Jahr
In welchem Jahr endete das Weströmische Reich?|476|Jahr
In welchem Jahr wurde Karl der Große zum Kaiser gekrönt?|800|Jahr
In welchem Jahr wurde Otto der Große zum Kaiser gekrönt?|962|Jahr
In welchem Jahr war die Schlacht bei Hastings?|1066|Jahr
In welchem Jahr wurde in England die Magna Carta besiegelt?|1215|Jahr
In welchem Jahr eroberten die Osmanen Konstantinopel?|1453|Jahr
In welchem Jahr erreichte Vasco da Gama auf dem Seeweg Indien?|1498|Jahr
In welchem Jahr kehrte das erste Schiff von der ersten Weltumsegelung zurück?|1522|Jahr
In welchem Jahr wurde Magdeburg im Dreißigjährigen Krieg zerstört?|1631|Jahr
In welchem Jahr war der Große Brand von London?|1666|Jahr
In welchem Jahr zerstörte ein Erdbeben Lissabon?|1755|Jahr
In welchem Jahr wurde der Deutsche Zollverein wirksam?|1834|Jahr
In welchem Jahr fuhr die erste deutsche Eisenbahn von Nürnberg nach Fürth?|1835|Jahr
In welchem Jahr tagte erstmals die Nationalversammlung in der Paulskirche?|1848|Jahr
In welchem Jahr begann der Amerikanische Bürgerkrieg?|1861|Jahr
In welchem Jahr wurde in den USA die Sklaverei per Verfassung abgeschafft?|1865|Jahr
In welchem Jahr brach der Vulkan Krakatau gewaltig aus?|1883|Jahr
In welchem Jahr sank die Titanic?|1912|Jahr
In welchem Jahr war in Russland die Oktoberrevolution?|1917|Jahr
In welchem Jahr bekamen Frauen in Deutschland das Wahlrecht?|1918|Jahr
In welchem Jahr bekamen Frauen in der Schweiz das Wahlrecht auf Bundesebene?|1971|Jahr
In welchem Jahr wurde der Versailler Vertrag unterzeichnet?|1919|Jahr
In welchem Jahr war der große Börsencrash an der Wall Street?|1929|Jahr
In welchem Jahr wurden die Vereinten Nationen gegründet?|1945|Jahr
In welchem Jahr begann die Berliner Luftbrücke?|1948|Jahr
In welchem Jahr wurde die NATO gegründet?|1949|Jahr
In welchem Jahr war der Volksaufstand in der DDR?|1953|Jahr
In welchem Jahr wurden die Römischen Verträge unterzeichnet?|1957|Jahr
Wie viele Staaten gründeten 1957 die Europäische Wirtschaftsgemeinschaft?|6|Staaten
In welchem Jahr war die Kubakrise?|1962|Jahr
In welchem Jahr wurde John F. Kennedy ermordet?|1963|Jahr
In welchem Jahr war das Reaktorunglück von Tschernobyl?|1986|Jahr
In welchem Jahr löste sich die Sowjetunion auf?|1991|Jahr
In welchem Jahr wurde Nelson Mandela aus der Haft entlassen?|1990|Jahr
Wie viele Jahre saß Nelson Mandela ungefähr in Haft?|27|Jahre
In welchem Jahr gab es zum ersten Mal Euro-Münzen und -Scheine zum Bezahlen?|2002|Jahr
Wie viele Jahre stand die Berliner Mauer?|28|Jahre
Wie viele Jahre dauerte der sogenannte Hundertjährige Krieg?|116|Jahre
In welchem Jahr wurde Johann Wolfgang von Goethe geboren?|1749|Jahr
In welchem Jahr wurde Friedrich Schiller geboren?|1759|Jahr
In welchem Jahr wurde Wolfgang Amadeus Mozart geboren?|1756|Jahr
In welchem Jahr wurde Ludwig van Beethoven geboren?|1770|Jahr
In welchem Jahr wurde Johann Sebastian Bach geboren?|1685|Jahr
In welchem Jahr wurde Albert Einstein geboren?|1879|Jahr
In welchem Jahr wurde Immanuel Kant geboren?|1724|Jahr
In welchem Jahr wurde Karl Marx geboren?|1818|Jahr
In welchem Jahr wurde Napoleon Bonaparte geboren?|1769|Jahr
Wie alt wurde Mozart?|35|Jahre
In welchem Jahr erschien Darwins Buch über die Entstehung der Arten?|1859|Jahr
In welchem Jahr bekam Marie Curie ihren ersten Nobelpreis?|1903|Jahr
Wie viele Ehefrauen hatte Heinrich VIII. von England?|6|Ehefrauen
Wie viele Jahre regierte Königin Elisabeth II. ungefähr?|70|Jahre
Wie viele Artikel hat das Grundgesetz in seiner Zählung von 1949?|146|Artikel
Wie viele Weltwunder zählte man in der Antike?|7|Weltwunder`,
/* ---------- Sport und Spiele ---------- */
s:`Wie viele Spieler eines Handballteams stehen gleichzeitig auf dem Feld?|7|Spieler
Wie viele Spieler eines Basketballteams stehen gleichzeitig auf dem Feld?|5|Spieler
Wie viele Spieler eines Volleyballteams stehen in der Halle gleichzeitig auf dem Feld?|6|Spieler
Wie viele Spieler hat ein Rugby-Union-Team auf dem Feld?|15|Spieler
Wie viele Spieler hat ein Wasserballteam im Wasser?|7|Spieler
Wie viele Spieler hat ein Baseballteam in der Verteidigung auf dem Feld?|9|Spieler
Wie viele Spieler hat ein Feldhockeyteam auf dem Platz?|11|Spieler
Wie viele Minuten dauert ein Handballspiel bei Erwachsenen regulär?|60|Minuten
Wie viele Minuten reine Spielzeit hat ein Spiel in der NBA regulär?|48|Minuten
Wie lang ist ein Marathon?|42195|Meter
Wie breit ist ein Fußballtor innen?|732|Zentimeter
Wie hoch ist ein Fußballtor innen?|244|Zentimeter
Wie breit ist ein Handballtor innen?|300|Zentimeter
Wie hoch hängt der Ring eines Basketballkorbs?|305|Zentimeter
Wie hoch ist das Netz beim Volleyball der Männer?|243|Zentimeter
Wie hoch ist das Netz beim Volleyball der Frauen?|224|Zentimeter
Wie hoch ist eine Tischtennisplatte?|76|Zentimeter
Wie lang ist eine Tischtennisplatte?|274|Zentimeter
Wie groß ist der Durchmesser eines Tischtennisballs?|40|Millimeter
Bis zu wie vielen Punkten geht ein Satz beim Tischtennis normalerweise?|11|Punkte
Bis zu wie vielen Punkten geht ein Satz beim Badminton normalerweise?|21|Punkte
Wie viele Löcher hat eine volle Golfrunde?|18|Löcher
Wie viele Schläger darf man beim Golf höchstens dabeihaben?|14|Schläger
Wie viele Punkte kann man beim Darts mit drei Pfeilen höchstens werfen?|180|Punkte
In wie viele Zahlenfelder ist eine Dartscheibe im Kreis geteilt?|20|Felder
Wie hoch hängt das Bullseye beim Darts?|173|Zentimeter
Wie viele Punkte sind beim Snooker in einem Break ohne Fouls des Gegners höchstens möglich?|147|Punkte
Wie viele rote Kugeln liegen beim Snooker am Anfang auf dem Tisch?|15|Kugeln
Wie viele Kegel stehen beim Kegeln?|9|Kegel
Wie viele Pins stehen beim Bowling?|10|Pins
Wie viele Punkte hat ein perfektes Bowlingspiel?|300|Punkte
Wie viele Felder hat ein Schachbrett?|64|Felder
Mit wie vielen Figuren beginnt man eine Schachpartie insgesamt?|32|Figuren
Wie viele Schnittpunkte hat ein großes Go-Brett?|361|Punkte
Wie viele Steine hat jeder am Anfang beim Mühlespiel?|9|Steine
Wie viele Steine hat jeder beim Backgammon?|15|Steine
Wie viele Karten hat ein Skatblatt?|32|Karten
Wie viele Augen stecken beim Skat im ganzen Blatt?|120|Augen
Wie viele Karten hat ein Doppelkopfblatt mit Neunen?|48|Karten
Wie viele Karten hat ein Pokerblatt ohne Joker?|52|Karten
Wie viele Punkte sind auf einem normalen Würfel insgesamt?|21|Punkte
Wie viele Steine hat ein Dominospiel von Doppel-Null bis Doppel-Sechs?|28|Steine
Wie viele Fächer hat ein europäisches Roulette?|37|Fächer
Wie viele Felder hat ein Sudoku?|81|Felder
Wie viele Ringe hat das olympische Zeichen?|5|Ringe
Wie viele Disziplinen hat ein Zehnkampf?|10|Disziplinen
Wie viele Disziplinen hat ein Siebenkampf?|7|Disziplinen
Wie weit wird beim olympischen Triathlon geschwommen?|1500|Meter
Wie weit wird beim olympischen Triathlon Rad gefahren?|40|Kilometer
Wie lang ist eine Runde auf der Innenbahn eines Leichtathletikstadions?|400|Meter
Wie lang ist ein olympisches Schwimmbecken?|50|Meter
Wie viel Gramm wiegt die Kugel beim Kugelstoßen der Männer?|7260|Gramm
Wie viel Gramm wiegt der Speer beim Speerwurf der Männer?|800|Gramm
In welchem Jahr fanden die ersten Olympischen Spiele der Neuzeit statt?|1896|Jahr
In welchem Jahr gab es die erste Fußball-Weltmeisterschaft?|1930|Jahr
In welchem Jahr wurde Deutschland zum ersten Mal Fußball-Weltmeister?|1954|Jahr
In welchem Jahr startete die Fußball-Bundesliga?|1963|Jahr
In welchem Jahr gab es die erste Tour de France?|1903|Jahr
In welchem Jahr waren die Olympischen Sommerspiele in München?|1972|Jahr
Wie viele Tore schoss Deutschland 2014 im WM-Halbfinale gegen Brasilien?|7|Tore
In welcher Spielminute traf Mario Götze im WM-Finale 2014?|113|
Wie viele Tore schoss Miroslav Klose bei Weltmeisterschaften?|16|Tore
Wie oft wurde Pelé Fußball-Weltmeister?|3|mal
Wie viele Tore schoss Gerd Müller in der Bundesligasaison 1971/72?|40|Tore
Wie viele Tore schoss Robert Lewandowski in der Bundesligasaison 2020/21?|41|Tore
Wie alt war Boris Becker bei seinem ersten Wimbledonsieg?|17|Jahre
Wie oft wurde Michael Schumacher Weltmeister in der Formel 1?|7|mal
Wie viele Hundertstelsekunden brauchte Usain Bolt 2009 in Berlin für die 100 Meter?|958|Hundertstel`,
/* ---------- Technik ---------- */
x:`In welchem Jahr stellte Philipp Reis in Deutschland sein Telefon vor?|1861|Jahr
In welchem Jahr erhielt Alexander Graham Bell das Patent aufs Telefon?|1876|Jahr
In welchem Jahr meldete Carl Benz sein Automobil zum Patent an?|1886|Jahr
In welchem Jahr gelang den Brüdern Wright der erste Motorflug?|1903|Jahr
Wie viele Sekunden dauerte der allererste Motorflug der Brüder Wright?|12|Sekunden
In welchem Jahr entdeckte Wilhelm Conrad Röntgen die Röntgenstrahlen?|1895|Jahr
In welchem Jahr entdeckte Alexander Fleming das Penicillin?|1928|Jahr
In welchem Jahr stellte Konrad Zuse den Rechner Z3 vor?|1941|Jahr
In welchem Jahr wurde das erste iPhone vorgestellt?|2007|Jahr
In welchem Jahr wurde Google als Firma gegründet?|1998|Jahr
In welchem Jahr ging Wikipedia online?|2001|Jahr
In welchem Jahr startete Facebook?|2004|Jahr
In welchem Jahr wurde YouTube gegründet?|2005|Jahr
In welchem Jahr wurde die erste SMS verschickt?|1992|Jahr
In welchem Jahr meldete Alfred Nobel das Dynamit zum Patent an?|1867|Jahr
In welchem Jahr ließ James Watt seine verbesserte Dampfmaschine patentieren?|1769|Jahr
In welchem Jahr flog der erste Zeppelin?|1900|Jahr
In welchem Jahr hob die Concorde zum ersten Mal ab?|1969|Jahr
In welchem Jahr machte die Concorde ihre letzten Linienflüge?|2003|Jahr
In welchem Jahr hob der Airbus A380 zum ersten Mal ab?|2005|Jahr
In welchem Jahr nahm der ICE in Deutschland den Betrieb auf?|1991|Jahr
In welchem Jahr kam die Audio-CD in den Handel?|1982|Jahr
In welchem Jahr stellte Thomas Edison seinen Phonographen vor?|1877|Jahr
In welchem Jahr zeigten die Brüder Lumière in Paris ihre erste öffentliche Filmvorführung?|1895|Jahr
In welchem Jahr gelang die erste Herztransplantation beim Menschen?|1967|Jahr
In welchem Jahr wurde die Doppelhelix der DNA beschrieben?|1953|Jahr
In welchem Jahr stellte Mendelejew sein Periodensystem vor?|1869|Jahr
In welchem Jahr wurde das Klonschaf Dolly geboren?|1996|Jahr
Wie viele Bit hat ein Byte?|8|Bit
Wie viele Byte hat ein Kibibyte?|1024|Byte
Wie viele Zeichen umfasst der ASCII-Code?|128|Zeichen
Welche Ordnungszahl hat Gold?|79|
Welche Ordnungszahl hat Eisen?|26|
Welche Ordnungszahl hat Kohlenstoff?|6|
Welche Ordnungszahl hat Sauerstoff?|8|
Welche Ordnungszahl hat Uran?|92|
Welche Ordnungszahl hat Silber?|47|
Welche Ordnungszahl hat Kupfer?|29|
Welche Ordnungszahl hat Calcium?|20|
Bei wie viel Grad Celsius schmilzt Eisen?|1538|Grad
Bei wie viel Grad Celsius schmilzt Gold?|1064|Grad
Bei wie viel Grad Celsius schmilzt Blei?|327|Grad
Bei wie viel Grad Celsius schmilzt Wolfram?|3422|Grad
Wie viele Grad unter null wird Quecksilber fest?|39|Grad unter null
Wie viele Grad unter null liegt der absolute Nullpunkt?|273|Grad unter null
Bei wie viel Grad Fahrenheit kocht Wasser?|212|Grad Fahrenheit
Bei wie viel Grad Fahrenheit gefriert Wasser?|32|Grad Fahrenheit
Wie schnell ist der Schall in Luft bei 20 Grad ungefähr?|343|Meter pro Sekunde
Wie schnell ist der Schall in Wasser ungefähr?|1480|Meter pro Sekunde
Wie viele Meter hat eine Meile?|1609|Meter
Wie viele Meter hat eine Seemeile?|1852|Meter
Wie viele Watt entsprechen ungefähr einer Pferdestärke?|735|Watt
Wie viele Liter fasst ein Barrel Öl ungefähr?|159|Liter
Wie viele Milliliter hat eine US-Gallone ungefähr?|3785|Milliliter
Wie viele Milligramm wiegt ein Karat bei Edelsteinen?|200|Milligramm
Wie viel Karat hat reines Gold?|24|Karat
Wie viele Volt Spannung hat die Steckdose in Deutschland?|230|Volt
Wie viel Hertz hat das europäische Stromnetz?|50|Hertz`,
/* ---------- Kunst und Kultur ---------- */
c:`Wie viele Buchstaben hat das griechische Alphabet?|24|Buchstaben
Wie viele Buchstaben hat das russische Alphabet?|33|Buchstaben
Wie viele Tasten hat ein normales Klavier?|88|Tasten
Wie viele davon sind bei einem Klavier mit 88 Tasten schwarz?|36|Tasten
Wie viele Saiten hat eine Geige?|4|Saiten
Wie viele Saiten hat eine normale Gitarre?|6|Saiten
Wie viele Saiten hat eine große Konzertharfe normalerweise?|47|Saiten
Wie viele Linien hat eine Notenzeile?|5|Linien
Wie viele Halbtöne hat eine Oktave?|12|Halbtöne
Wie viele Sinfonien hat Beethoven vollendet?|9|Sinfonien
Wie viele Sinfonien hat Johannes Brahms geschrieben?|4|Sinfonien
Wie viele Kinder hatte Johann Sebastian Bach insgesamt?|20|Kinder
In welchem Jahr wurde Mozarts Zauberflöte uraufgeführt?|1791|Jahr
In welchem Jahr wurde William Shakespeare geboren?|1564|Jahr
Wie viele Sonette umfasst Shakespeares berühmte Sammlung?|154|Sonette
In welchem Jahr erschien der erste Teil von Goethes Faust?|1808|Jahr
In welchem Jahr erschien die erste Ausgabe der Märchen der Brüder Grimm?|1812|Jahr
In welchem Jahr erschien Tolkiens Buch „Der Hobbit“?|1937|Jahr
In welchem Jahr erschien der erste Band von Harry Potter auf Englisch?|1997|Jahr
Wie viele Romane umfasst die Hauptreihe von Harry Potter?|7|Bände
Wie viele Gefährten ziehen in „Der Herr der Ringe“ als Gemeinschaft aus?|9|Gefährten
In wie vielen Tagen will Phileas Fogg bei Jules Verne um die Welt reisen?|80|Tage
In welchem Jahr lief der erste Film der Reihe Star Wars an?|1977|Jahr
Wie viele Oscars gewann der Film „Titanic“ von 1997?|11|Oscars
In welchem Jahr kam „Toy Story“, der erste lange Computer-Trickfilm, ins Kino?|1995|Jahr
In welchem Jahr kam „Jurassic Park“ ins Kino?|1993|Jahr
In welchem Jahr hatte Micky Maus mit „Steamboat Willie“ ihren großen Durchbruch?|1928|Jahr
In welchem Jahr erschien Asterix zum ersten Mal?|1959|Jahr
In welchem Jahr lief der erste „Tatort“?|1970|Jahr
In welchem Jahr ging „Die Sendung mit der Maus“ zum ersten Mal auf Sendung?|1971|Jahr
In welchem Jahr gab es den ersten Eurovision Song Contest?|1956|Jahr
In welchem Jahr wurden die ersten Oscars verliehen?|1929|Jahr
In welchem Jahr wurden die ersten Nobelpreise verliehen?|1901|Jahr
Für wie viele Fachgebiete stiftete Alfred Nobel in seinem Testament Preise?|5|Preise
Wie hoch ist das Gemälde der Mona Lisa?|77|Zentimeter
Wie breit ist das Gemälde der Mona Lisa?|53|Zentimeter
Wie hoch ist Michelangelos David-Statue ohne Sockel ungefähr?|517|Zentimeter
In welchem Jahr wurde das Opernhaus in Sydney eröffnet?|1973|Jahr
In welchem Jahr wurde der Kölner Dom nach Jahrhunderten fertiggestellt?|1880|Jahr
In welchem Jahr wurde das Kolosseum in Rom eingeweiht?|80|Jahr
In welchem Jahr wurde in London die Tower Bridge eröffnet?|1894|Jahr
In welchem Jahr wurde in New York die Brooklyn Bridge eröffnet?|1883|Jahr
In welchem Jahr gab es das erste Oktoberfest in München?|1810|Jahr
Wie viele Suren hat der Koran?|114|Suren
Wie viele Bücher hat die Bibel in der evangelischen Zählung?|66|Bücher
Wie viele Gebote stehen auf den Tafeln, die Mose empfängt?|10|Gebote
Wie viele Arbeiten muss Herkules der Sage nach erfüllen?|12|Arbeiten
Wie viele Musen gibt es in der griechischen Mythologie?|9|Musen
Wie viele Köpfe hat der Höllenhund Kerberos in der üblichen Darstellung?|3|Köpfe
In wie vielen Nächten erzählt Scheherazade ihre Geschichten, dem Titel nach?|1001|Nächte
Wie viele Farben zählt man üblicherweise im Regenbogen?|7|Farben`,
/* ---------- Alltag ---------- */
a:`Wie viele Kilokalorien liefert ein Gramm Fett ungefähr?|9|kcal
Wie viele Kilokalorien liefert ein Gramm Zucker ungefähr?|4|kcal
Wie viele Kilokalorien liefert ein Gramm reiner Alkohol ungefähr?|7|kcal
Ab wie viel Gramm hat ein Hühnerei die Größe L?|63|Gramm
Ab wie viel Gramm hat ein Hühnerei die Größe XL?|73|Gramm
Wie viele Milliliter fasst eine normale Weinflasche oder Sektflasche?|750|Milliliter
Wie viele Milliliter fasst eine Magnumflasche?|1500|Milliliter
In welchem Jahr wurde das bayerische Reinheitsgebot für Bier erlassen?|1516|Jahr
Wie viele Kräuter gehören in eine Frankfurter Grüne Soße?|7|Kräuter
Wie viele Gramm hat ein deutsches Pfund?|500|Gramm
Wie viele Kilogramm sind ein Zentner in Deutschland?|50|Kilogramm
Wie viele Stück sind ein Gros?|144|Stück
Wie viele Stück sind ein Schock?|60|Stück
Wie breit ist ein Blatt DIN A4?|210|Millimeter
Wie lang ist ein Blatt DIN A4?|297|Millimeter
Wie viel Gramm wiegt ein Blatt DIN A4 bei 80 Gramm pro Quadratmeter?|5|Gramm
Wie viele verschiedene Euro-Münzen gibt es im normalen Geldumlauf?|8|Münzen
Wie viele verschiedene Euro-Scheine gab es bei der Einführung?|7|Scheine
Wie viele Stellen hat eine deutsche Postleitzahl?|5|Stellen
Wie viele Zeichen hat eine deutsche IBAN?|22|Zeichen
Unter welcher Nummer erreicht man in Deutschland die Polizei?|110|
Wie schnell darf ein Auto in Deutschland innerorts normalerweise höchstens fahren?|50|km/h
Wie schnell darf ein Auto in Deutschland auf der Landstraße normalerweise höchstens fahren?|100|km/h
Welche Richtgeschwindigkeit gilt auf deutschen Autobahnen?|130|km/h
Ab welchem Alter darf man den Bundestag wählen?|18|Jahre
Wie alt muss man mindestens sein, um Bundespräsident zu werden?|40|Jahre
Wie viele Jahre dauert die Amtszeit des Bundespräsidenten?|5|Jahre
Wie viele Jahre dauert normalerweise eine Wahlperiode des Bundestags?|4|Jahre
Wie viele Senatoren sitzen im US-Senat?|100|Senatoren
Wie viele stimmberechtigte Sitze hat das US-Repräsentantenhaus?|435|Sitze
Wie viele Wahlleute wählen den US-Präsidenten?|538|Wahlleute
Wie viele Monate im Jahr haben 31 Tage?|7|Monate
Wie viele Tage hat ein Schaltjahr?|366|Tage
Wie viele Sekunden hat ein Tag?|86400|Sekunden
Wie viele Sekunden hat eine Stunde?|3600|Sekunden
Wie viele Minuten hat eine Woche?|10080|Minuten
Wie viele Stunden hat eine Woche?|168|Stunden
Wie viele Stunden hat ein Jahr mit 365 Tagen?|8760|Stunden
Wie viele Minuten hat ein Tag?|1440|Minuten
Wie viele Adventssonntage gibt es?|4|Sonntage
Wie viele Tage zählt die christliche Fastenzeit, die Sonntage nicht mitgerechnet?|40|Tage
Wie viele Grad unter null sollte es im Gefrierfach mindestens haben?|18|Grad unter null
Bei ungefähr wie viel Grad kocht Wasser auf dem Gipfel des Mount Everest?|70|Grad
Wie viele Grad hat der Körper eines gesunden Menschen ungefähr?|37|Grad
Wie viele Tasten von 0 bis 9 samt Stern und Raute hat ein klassisches Telefon?|12|Tasten`,
/* ---------- Zahlen und Knobeln ---------- */
m:`Wie viele Primzahlen gibt es zwischen 1 und 100?|25|Primzahlen
Was ergibt die Summe aller Zahlen von 1 bis 100?|5050|
Wie viel ist 17 mal 17?|289|
Wie viel ist 2 hoch 10?|1024|
Wie viel ist 2 hoch 20?|1048576|
Wie viel ist 7 Fakultät, also 7 mal 6 mal 5 und so weiter bis 1?|5040|
Wie viel ist 10 Fakultät, also alle Zahlen von 1 bis 10 malgenommen?|3628800|
Wie viele verschiedene Tipps sind beim Lotto 6 aus 49 möglich, ohne Superzahl?|13983816|Tipps
Wie viel Grad haben die Innenwinkel eines Dreiecks zusammen?|180|Grad
Wie viel Grad haben die Innenwinkel eines Sechsecks zusammen?|720|Grad
Wie viele Kanten hat ein Würfel?|12|Kanten
Wie viele Flächen hat ein Ikosaeder?|20|Flächen
Wie viele Flächen hat ein Dodekaeder?|12|Flächen
Aus wie vielen Fünf- und Sechsecken besteht der klassische schwarz-weiße Fußball?|32|Stücke
Wie viele Nullen hat eine Milliarde?|9|Nullen
Wie viele Nullen hat eine Billion?|12|Nullen
Wie viele Nullen hat ein Googol?|100|Nullen
Welche Ziffer steht bei der Kreiszahl Pi an der fünften Stelle nach dem Komma?|9|
Welche Zahl ist die römische Zahl MCMXCIX?|1999|
Welche Zahl ist die römische Zahl XLII?|42|
Welche Zahl ist die römische Zahl CD?|400|
Welche ist die zwölfte Zahl der Fibonacci-Folge 1, 1, 2, 3 und so weiter?|144|
Welche ist nach der 6 die nächste vollkommene Zahl?|28|
Wie viele Diagonalen hat ein Zehneck?|35|Diagonalen
Wie oft stößt man an, wenn zehn Leute jeder mit jedem einmal anstoßen?|45|mal
Wie viele Zahlen von 1 bis 100 enthalten mindestens eine 7?|19|Zahlen
Wie oft schreibt man die Ziffer 1, wenn man alle Zahlen von 1 bis 100 aufschreibt?|21|mal
Wie viele kleine Würfel bilden einen Würfel mit Kantenlänge fünf kleine Würfel?|125|Würfel
Wie viele Quadratzentimeter hat ein Quadratmeter?|10000|Quadratzentimeter
Wie viele Liter passen in einen Kubikmeter?|1000|Liter
Wie viele Quadratmeter hat ein Hektar?|10000|Quadratmeter`
};
if(typeof module!=='undefined')module.exports={SCHAETZ:SCHAETZ,SCHAETZ_THEMEN:SCHAETZ_THEMEN};
