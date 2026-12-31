/* Bombe: alle Aufgaben, selbst geschrieben. Getrennt mit |. Bei den Kategorien drei Stufen: leicht, mittel, schwer. */
var BOMBE=(function(){
function t(s){return s.split('|')}
var KAT={
'Alltag':[
t('Etwas, das man im Kühlschrank vergisst|Etwas, das im Badezimmer steht|Etwas, das man morgens sucht|Etwas, das in jede Hosentasche passt|Etwas, das piept|Etwas, das man abschließt|Etwas mit einem Stecker|Etwas, das man wäscht|Etwas, das unter dem Bett liegt|Etwas, das in der Küchenschublade liegt|Etwas, das man anzieht, wenn es kalt ist|Etwas, das man auf dem Schreibtisch findet|Ein Möbelstück|Etwas, das Räder hat|Etwas, das man an die Wand hängt|Etwas, das man auf- und zumachen kann'),
t('Etwas, das immer genau dann leer ist, wenn man es braucht|Etwas, das man verleiht und nie wiedersieht|Etwas, das Eltern hundertmal am Tag sagen|Etwas, das in der Kramschublade verstaubt|Eine Ausrede fürs Zuspätkommen|Etwas, das beim Umzug kaputtgeht|Etwas, das man nachts nicht hören will|Etwas, das man nur sonntags macht|Etwas, das im Auto herumfliegt|Etwas, das sich ständig verheddert|Etwas, das man repariert, indem man draufhaut|Ein Geräusch in der Wohnung|Etwas, das im Keller steht|Etwas, das klebt|Eine nervige Hausarbeit|Etwas, das man beim Einkaufen vergisst'),
t('Etwas, das nur alte Leute noch benutzen|Etwas, das man besitzt, aber nie benutzt hat|Etwas mit einem Scharnier|Etwas, das leiser sein sollte|Etwas, das nach zehn Jahren noch funktioniert|Etwas, das in einen Werkzeugkasten gehört|Etwas, das man entkalken muss|Etwas, das aus Glas ist, aber kein Fenster|Etwas, das man falten kann|Etwas, das eine Feder im Inneren hat')
],
'Essen':[
t('Ein Obst|Ein Gemüse|Ein Belag für Pizza|Eine Eissorte|Etwas, das man auf Brot schmiert|Ein Getränk ohne Alkohol|Etwas Süßes vom Kiosk|Etwas, das man zum Frühstück isst|Etwas Knuspriges|Eine Nudelsorte oder ein Nudelgericht|Etwas, das man grillen kann|Etwas, das in einen Salat kommt|Etwas, das gelb und essbar ist|Ein Kuchen oder eine Torte|Etwas, das man mit den Fingern isst'),
t('Etwas, das nach drei Tagen komisch riecht|Ein Gericht, das man nach dem Feiern will|Etwas, das beim ersten Date unpraktisch zu essen ist|Ein Gewürz aus dem Regal|Eine Käsesorte|Etwas, das in eine Suppe gehört|Etwas, das Kinder aus dem Essen pulen|Eine Soße|Ein Essen, das es bei Oma gibt|Etwas, das man im Kino knabbert|Etwas aus der Bäckerei|Etwas, das scharf ist|Eine Sorte Chips oder Knabberzeug|Ein Essen, das beim Kochen die ganze Wohnung einräuchert'),
t('Etwas Essbares mit Kern oder Stein|Ein Gericht aus Italien, das keine Pizza ist|Etwas, das man fermentiert|Eine Zutat, die kaum jemand aussprechen kann|Etwas Essbares, das lila ist|Ein Essen mit einem Loch|Eine Sorte Nuss oder Kern|Etwas, das man roh nicht essen sollte|Eine Kräutersorte|Etwas, das auf einer Speisekarte vornehmer klingt als es ist')
],
'Schule':[
t('Etwas, das im Schulranzen steckt|Ein Schulfach|Etwas, das im Klassenzimmer hängt|Etwas, das man in der Pause macht|Etwas, das in ein Federmäppchen gehört|Etwas, das man beim Sportunterricht braucht|Etwas, das ein Lehrer ständig sagt'),
t('Eine Ausrede für fehlende Hausaufgaben|Etwas, das man heimlich unter dem Tisch macht|Etwas, das bei einer Klassenfahrt schiefgeht|Ein Thema aus dem Geschichtsunterricht|Etwas, das unter Schultischen klebt|Etwas, das auf einen Spickzettel gehört|Ein Grund, warum der Unterricht ausfallen könnte|Etwas, das man nach den Ferien vergessen hat'),
t('Ein Fachwort aus Mathe|Ein Fachwort aus Biologie|Etwas, das man auswendig lernen musste|Ein Begriff aus der Grammatik|Ein Versuch aus Physik oder Chemie|Ein Buch, das man in der Schule lesen muss')
],
'Draußen':[
t('Ein Tier auf dem Bauernhof|Ein Tier im Zoo|Etwas, das man im Wald findet|Etwas, das man am Strand sieht|Ein Tier, das fliegen kann|Eine Blume|Etwas, das es auf einem Spielplatz gibt|Etwas, das vom Himmel kommt|Etwas, das im Garten steht|Ein Fahrzeug|Ein Tier mit vier Beinen|Etwas, das man im Park sieht'),
t('Ein Tier, das man nicht im Schlafzimmer haben will|Etwas, das beim Zelten fehlt|Ein Tier, das im Wasser lebt|Etwas, das an einer Bushaltestelle passiert|Ein Baum|Etwas, das nach Sommer riecht|Ein Geräusch, das man nachts im Wald hört|Etwas, das man an einer Ampel macht|Ein Insekt oder ein anderes Krabbeltier|Etwas, das am Straßenrand liegt'),
t('Ein Tier, das Winterschlaf hält oder sich eingräbt|Ein Raubvogel oder ein anderes wildes Vogelvieh|Etwas aus Stein, das Menschen gebaut haben|Ein Tier, das es nur weit weg gibt|Eine Wetterlage mit eigenem Namen|Ein Teil von einem Fahrrad|Ein Tier mit einem Panzer oder Gehäuse')
],
'Freizeit':[
t('Eine Sportart|Ein Musikinstrument|Etwas, das man sammeln kann|Ein Spiel ohne Bildschirm|Etwas, das man in den Ferien macht|Etwas, das in den Koffer kommt|Ein Spielzeug|Etwas, das man auf einem Geburtstag sieht|Etwas, das man im Schwimmbad macht|Ein Hobby|Etwas, das man auf einem Jahrmarkt findet|Etwas, das man an Silvester macht'),
t('Etwas, das man nur im Urlaub trägt|Ein Geschenk, das keiner haben will|Etwas, das auf einer Party kaputtgeht|Ein Tanz oder eine Tanzbewegung|Etwas, das man beim Camping braucht|Eine Sportart mit Ball|Ein Grund, eine Feier früh zu verlassen|Etwas, das im Fitnessstudio passiert|Etwas, worüber man beim Spieleabend streitet|Etwas, das man bastelt und wegwirft|Etwas, das man in einer Jugendherberge erlebt'),
t('Eine Sportart ohne Ball, bei der man gewinnen kann|Ein Blasinstrument oder ein Saiteninstrument|Ein Wort, das nur Angler kennen|Eine Figur oder ein Zug beim Turnen oder Skaten|Etwas, das man beim Klettern braucht|Eine Kartenspielart oder ein Brettspiel aus alten Zeiten')
],
'Medien':[
t('Etwas, das man am Handy den ganzen Tag macht|Eine App-Art, die fast jeder hat|Eine Farbe, die ein Handy haben kann|Etwas, das in einer Gruppe geschrieben wird|Ein Märchen|Eine Figur aus einem Märchen|Ein Film für Kinder|Ein Superheld oder eine Superkraft'),
t('Ein Satz, den man in jedem Werbespot hört|Ein typischer Satz aus einem Liebesfilm|Etwas, das in einem Gruselfilm nie fehlt|Ein Grund, warum man nicht antwortet|Ein Song, den alle mitsingen können|Eine Serie, die man zu Ende geschaut hat|Etwas, das ein Bösewicht sagt|Ein typisches Selfie-Motiv|Eine peinliche Nachricht an die falsche Person|Ein Film mit einem Tier in der Hauptrolle'),
t('Eine Band oder ein Sänger aus der Zeit deiner Eltern|Ein Buch mit mindestens 200 Seiten|Ein Beruf beim Film|Ein Satz aus einer Nachrichtensendung|Etwas, das es früher im Internet gab|Ein Filmtitel mit nur einem Wort')
],
'Quatsch':[
t('Etwas, das man nicht in die Mikrowelle legt|Etwas, womit man nicht telefonieren kann|Etwas, das ein Pirat braucht|Etwas, das ein Zauberer aus dem Hut zieht|Ein Name für ein Meerschweinchen|Etwas, das ein Geist sagen würde|Etwas, das ein Baby toll findet|Etwas, das ein Roboter nie versteht|Ein Kosewort, das total peinlich ist'),
t('Etwas, das man nicht in einem Aufzug tun sollte|Der schlechteste Name für ein Restaurant|Etwas, das ein Hund über dich denkt|Ein Gegenstand, der als Waffe gegen Zombies taugt|Etwas, das man einem Außerirdischen zuerst zeigt|Ein Grund, warum die Pizza zu spät kommt|Etwas, das man im Schlaf lieber nicht sagt|Das Schlimmste, was bei einer Hochzeit passieren kann|Etwas, das man auf eine einsame Insel nicht mitnimmt|Eine Superkraft, die völlig nutzlos ist|Ein Gesetz, das du als König sofort erlässt'),
t('Ein Satz, den ein Kapitän besser nicht sagt|Etwas, das ein Pinguin im Koffer hat|Ein Titel für die Biografie deines Sofas|Etwas, das ein Drache beim Zahnarzt erzählt|Ein Verbot, das in einem Museum für Socken hängt|Eine Ausrede, die ein Einhorn beim Falschparken benutzt')
]};
/* Silben: Silbe|Stelle (v vorne, m mitten, h hinten, e egal)|Stufe|Beispiele. Die Beispiele prüft ein Testskript. */
var SILBE=[
'ENT|v|1|Ente,Entscheidung,Entchen,Entdecker,Entwurf,Entfernung,Entschuldigung,Entsorgung',
'VER|v|1|Verein,Versteck,Verkehr,Verband,Verlierer,Verkäufer,Vertrag,Verstand',
'UNG|h|1|Zeitung,Wohnung,Rechnung,Ordnung,Heizung,Kreuzung,Prüfung,Übung',
'SCH|e|1|Schule,Fisch,Tasche,Kirsche,Schaf,Flasche,Muschel,Tisch',
'EIN|e|1|Einhorn,Stein,Schwein,Bein,Verein,Eintopf,Wein,Kleinkind',
'AUF|v|1|Aufgabe,Aufzug,Auflauf,Auftrag,Aufsatz,Aufkleber,Aufstand,Aufnahme',
'ER|h|1|Bäcker,Lehrer,Fenster,Teller,Koffer,Hammer,Spieler,Zimmer',
'CHEN|h|1|Mädchen,Brötchen,Kuchen,Drachen,Kaninchen,Märchen,Rachen,Hörnchen',
'AU|e|1|Haus,Baum,Auto,Maus,Zaun,Schlauch,Frau,Raupe',
'AB|v|1|Abend,Abfall,Abfahrt,Abschied,Abitur,Abdruck,Absatz,Abstand',
'BAL|v|1|Balkon,Ball,Ballon,Balken,Ballett,Ballsaal,Baldrian,Balsam',
'KAR|v|1|Karte,Karotte,Kartoffel,Karton,Karussell,Karneval,Karpfen,Karies',
'TIG|h|1|fertig,lustig,mutig,giftig,artig,heftig,saftig,richtig',
'LICH|h|1|freundlich,ehrlich,herrlich,möglich,nützlich,plötzlich,pünktlich,gemütlich',
'SPI|v|1|Spiel,Spiegel,Spinne,Spitze,Spion,Spielzeug,Spieß,Spindel',
'STE|v|1|Stein,Stern,Stelle,Stecker,Steuer,Steg,Stempel,Stecknadel',
'MAN|e|1|Mantel,Mandel,Mann,Mandarine,Manege,Mango,Kaufmann,Roman',
'ALL|e|1|Ball,Stall,Knall,Qualle,Halle,Kalle,Metall,Alltag',
'IN|h|1|Termin,Delfin,Benzin,Rubin,Kamin,Pinguin,Magazin,Kosmetikerin',
'EL|h|1|Apfel,Löffel,Vogel,Gabel,Kugel,Pinsel,Schlüssel,Sessel',
'OR|e|1|Orange,Tor,Ordner,Organ,Korb,Sport,Horn,Motor',
'AN|v|1|Angel,Anker,Antwort,Anzug,Ananas,Anfang,Anzeige,Antenne',
'UM|e|1|Baum,Traum,Blume,Gummi,Umzug,Umweg,Raum,Summe',
'TER|v|1|Termin,Terminal,Terrasse,Terrier,Territorium,Termite,Tertiär,Terz',
'PER|e|2|Perle,Person,Perücke,Super,Körper,Pergament,Oper,Sperre',
'KON|v|2|Konto,Konzert,Kontakt,Konsole,Kontrolle,Konfetti,Kondor,Konflikt',
'PRO|v|2|Problem,Professor,Programm,Probe,Produkt,Projekt,Prost,Provinz',
'HEIT|h|2|Freiheit,Krankheit,Gesundheit,Kindheit,Wahrheit,Mehrheit,Schönheit,Einheit',
'KEIT|h|2|Fröhlichkeit,Süßigkeit,Flüssigkeit,Einsamkeit,Ewigkeit,Möglichkeit,Kleinigkeit,Heiterkeit',
'NIS|h|2|Zeugnis,Ergebnis,Gefängnis,Geheimnis,Erlebnis,Verständnis,Ereignis,Hindernis',
'SCHAFT|h|2|Mannschaft,Freundschaft,Wissenschaft,Landschaft,Botschaft,Nachbarschaft,Gesellschaft,Eigenschaft',
'TAN|e|2|Tante,Tanz,Kastanie,Titan,Tandem,Tanne,Spontan,Tankstelle',
'NAS|e|2|Nase,Ananas,Nashorn,nass,Gymnasium,Nasenbär,Dynastie,Nasal',
'KUL|e|2|Kultur,Kulisse,Kult,Skulptur,Kulturbeutel,Kuli,Spekulatius,Kulanz',
'RIE|e|2|Riese,Brief,Krieg,Frieden,Triebwerk,Batterie,Riemen,Serie',
'OCK|e|2|Socke,Glocke,Rock,Block,Locke,Flocke,Stock,Hocker',
'ACK|e|2|Jacke,Sack,Backofen,Acker,Racker,Lack,Nacken,Packung',
'ECK|e|2|Ecke,Speck,Decke,Wecker,Schnecke,Zweck,Deckel,Leckerei',
'ATZ|e|2|Katze,Platz,Schatz,Latz,Matratze,Glatze,Spatz,Tatze',
'ITZ|e|2|Witz,Blitz,Sitz,Schlitz,Hitze,Spitze,Kitz,Lakritze',
'UNK|e|2|Funke,Unkraut,Bunker,Punkt,Tunke,Unke,Halunke,Prunk',
'OPF|e|2|Kopf,Topf,Zopf,Knopf,Tropfen,Klopfer,Hopfen,Stopfen',
'AMP|e|2|Lampe,Ampel,Dampf,Rampe,Kampf,Stampfer,Schampus,Krampe',
'IMM|e|2|Himmel,Zimmer,Stimme,Schimmel,Schimmer,Imme,Gewimmel,Schwimmbad',
'UMP|e|2|Pumpe,Sumpf,Stumpf,Klumpen,Strumpf,Rumpf,Humpen,Trumpf',
'ANK|e|2|Bank,Schrank,Tank,Dank,Anker,Pranke,Ranke,Gestank',
'ICK|e|2|dick,Blick,Trick,Strick,Zwickel,Nickel,Klicker,Picknick',
'GE|v|2|Gebirge,Geburt,Gemüse,Gefahr,Geschenk,Gewitter,Gesicht,Geheimnis',
'BE|v|2|Besen,Becher,Beruf,Besuch,Besteck,Beton,Befehl,Beere',
'ZU|v|2|Zug,Zucker,Zunge,Zukunft,Zufall,Zuschauer,Zutat,Zuhause',
'VOR|v|2|Vorname,Vorhang,Vorfahrt,Vorsicht,Vorrat,Vortrag,Vorbild,Vorspeise',
'NACH|v|2|Nacht,Nachbar,Nachricht,Nachmittag,Nachtisch,Nachname,Nachhilfe,Nachwuchs',
'UNTER|v|2|Unterhose,Unterricht,Unterschrift,Untertasse,Unterkunft,Untergang,Unterschied,Untersetzer',
'ÜBER|v|2|Überraschung,Übernachtung,Überschrift,Überfall,Übergang,Überholspur,Übermut,Überstunde',
'OL|h|3|Pol,Symbol,Idol,Glykol,Alkohol,Karneol,Menthol,Tirol',
'ORT|e|3|Wort,Sport,Torte,Sorte,Ortschild,Sofort,Hort,Komfort',
'UR|h|3|Abitur,Natur,Figur,Kultur,Frisur,Tortur,Flur,Schwur',
'ANT|h|3|Elefant,Praktikant,Diamant,Musikant,Lieferant,Gigant,Restaurant,Konsonant',
'ENZ|h|3|Konferenz,Intelligenz,Frequenz,Lizenz,Konkurrenz,Existenz,Tendenz,Essenz',
'IST|h|3|Tourist,Polizist,Artist,Florist,Pianist,Zivilist,Optimist,Spezialist',
'TION|h|3|Station,Aktion,Portion,Nation,Information,Situation,Munition,Tradition',
'IUM|h|3|Aquarium,Gymnasium,Stadium,Studium,Kalzium,Terrarium,Ministerium,Helium',
'EUR|e|3|Friseur,Ingenieur,Euro,Regisseur,Europa,Chauffeur,Neuron,Monteur',
'PF|v|3|Pferd,Pfanne,Pflaster,Pfeil,Pfütze,Pfau,Pfirsich,Pfeffer',
'ZW|v|3|Zwerg,Zwiebel,Zwilling,Zweig,Zwetschge,Zwinger,Zwischenfall,Zweifel',
'KN|v|3|Knie,Knopf,Knochen,Knall,Knoblauch,Knete,Knauf,Knödel',
'QU|v|3|Quark,Quelle,Qualle,Quadrat,Quatsch,Quittung,Quiz,Quartett',
'PH|e|3|Physik,Philosoph,Delphin,Alphabet,Phantom,Atmosphäre,Strophe,Triumph',
'TH|e|3|Theater,Thron,Apotheke,Bibliothek,Mathe,Thema,Rhythmus,Thunfisch',
'RH|e|3|Rhabarber,Rhythmus,Rhein,Katarrh,Rhetorik,Rhesusaffe,Rheuma,Rhombus',
'MPF|e|3|Kampf,Dampfer,Sumpf,Strumpf,Strumpfhose,Kämpfer,Rumpf,Schimpfwort',
'SCHW|v|3|Schwein,Schwamm,Schwester,Schwert,Schwanz,Schwimmer,Schweiß,Schwur'
];
/* Reime: Wort|Stufe|Beispiele */
var REIM=[
'Haus|1|Maus,Laus,raus,Klaus,Schmaus,Graus,Applaus','Baum|1|Traum,Raum,Schaum,kaum,Saum,Flaum','Hund|1|rund,bunt,Mund,Grund,gesund,Bund,wund','Katze|1|Tatze,Glatze,Matratze,Fratze,Latze,kratze',
'Ball|1|Knall,Stall,Schall,Fall,Kristall,überall','Kuss|1|Nuss,Bus,Schluss,Fluss,Guss,muss,Genuss','Tisch|1|Fisch,frisch,Gemisch,misch,Wisch,Gezisch','Nase|1|Hase,Vase,Blase,Phrase,Oase,Gase',
'Hose|1|Rose,Dose,Soße,lose,Matrose,Chose','Zeit|1|weit,breit,bereit,Streit,Neid,Leid,Kleid','Wand|1|Hand,Sand,Land,Strand,Band,Rand,bekannt','Kopf|1|Topf,Zopf,Knopf,Tropf,Schopf',
'Nacht|1|lacht,Macht,acht,Pracht,Fracht,gedacht,Schlacht','Zug|1|klug,Flug,genug,Krug,Betrug,trug','Kuh|1|du,Schuh,zu,Ruh,nu,Gnu','Bein|1|Stein,mein,klein,Schwein,nein,fein,allein',
'Sonne|1|Tonne,Wonne,Nonne,Kolonne,gewonne','Geld|1|Welt,Held,Zelt,Feld,hält,gefällt',
'Liebe|2|Diebe,Triebe,Hiebe,Siebe,bliebe,Getriebe','Feuer|2|teuer,Steuer,Scheuer,neuer,Abenteuer,Ungeheuer','Sterne|2|gerne,Ferne,Laterne,Kerne,Kaserne,Zisterne','Schlange|2|lange,Wange,Zange,bange,Stange,Mange',
'Tasche|2|Flasche,Asche,Masche,wasche,nasche,Gamasche','Regen|2|wegen,Degen,Segen,legen,fegen,entgegen','Suppe|2|Puppe,Gruppe,Kuppe,Schuppe,Truppe,schnuppe','Mauer|2|sauer,Bauer,Trauer,Schauer,Dauer,genauer',
'Zahn|2|Bahn,Kran,Plan,Hahn,Wahn,Schwan,Kahn','Licht|2|nicht,Gedicht,Gesicht,Pflicht,Sicht,spricht,Wicht','Küche|2|Sprüche,Brüche,Gerüche,Flüche,Psyche','Pferd|2|Herd,wert,fährt,Schwert,gelehrt,beschwert',
'Mond|2|wohnt,thront,lohnt,schont,betont,gewohnt','Butter|2|Mutter,Futter,Kutter,Perlmutter,Schraubenmutter','Wurm|2|Turm,Sturm,Ansturm,Glockenturm,Feuersturm','Schrank|2|krank,Bank,Dank,Trank,Gestank',
'Kuchen|2|suchen,fluchen,buchen,Buchen,versuchen,besuchen','Stunde|2|Runde,Wunde,Kunde,Sekunde,Pfunde,Hunde','Gabel|3|Kabel,Schnabel,Nabel,Fabel,Parabel,miserabel','Pirat|3|Salat,Spagat,Draht,Automat,Spinat,Soldat',
'Kanne|3|Tanne,Wanne,Panne,Pfanne,Spanne,Susanne,Mann','Rakete|3|Pakete,Trompete,Knete,Gebete,Planete,Pastete','Schokolade|3|Gerade,Marmelade,schade,Gnade,Parade,Limonade','Elefant|3|Restaurant,Verband,charmant,interessant,genannt,Diamant',
'Klavier|3|Papier,Bier,vier,Tier,hier,Stier,Revier','Ameise|3|leise,Reise,Kreise,Speise,Weise,Meise,Preise','Stern|3|gern,fern,Kern,modern,lern,Herrn','Polizei|3|vorbei,Ei,drei,frei,Brei,Bücherei,Keilerei'
];
/* Anfangsbuchstabe: Was|Buchstabe|Stufe|Beispiele */
var ABC=[
'Stadt|B|1|Berlin,Bremen,Bonn,Bochum,Barcelona,Brüssel','Stadt|H|1|Hamburg,Hannover,Heidelberg,Halle,Helsinki,Hagen','Stadt|M|1|München,Mainz,Magdeburg,Madrid,Moskau,Mailand','Stadt|K|1|Köln,Kiel,Kassel,Koblenz,Kopenhagen,Krakau',
'Stadt|L|1|Leipzig,Lübeck,London,Lissabon,Lyon,Leverkusen','Stadt|D|1|Dresden,Dortmund,Düsseldorf,Duisburg,Darmstadt,Dublin','Stadt|S|1|Stuttgart,Salzburg,Stockholm,Saarbrücken,Sofia,Siegen','Stadt|P|2|Paris,Prag,Potsdam,Passau,Paderborn,Porto',
'Stadt|W|2|Wien,Warschau,Wiesbaden,Würzburg,Wolfsburg,Weimar','Stadt|R|2|Rom,Rostock,Regensburg,Riga,Rotterdam,Ravensburg','Stadt|A|1|Aachen,Augsburg,Athen,Amsterdam,Ankara,Ansbach','Stadt|F|2|Frankfurt,Freiburg,Flensburg,Florenz,Fulda,Fürth',
'Stadt|G|2|Göttingen,Gera,Genf,Glasgow,Gießen,Graz','Stadt|N|2|Nürnberg,Neapel,Nizza,Neuss,Norderstedt,New York','Stadt|O|3|Oslo,Osnabrück,Offenbach,Oldenburg,Ottawa,Oxford','Stadt|T|3|Trier,Tübingen,Tokio,Turin,Toronto,Tallinn',
'Stadt|E|3|Essen,Erfurt,Erlangen,Edinburgh,Eisenach,Emden','Stadt|V|3|Venedig,Verona,Vancouver,Valencia,Vilnius,Villingen','Stadt|Z|3|Zürich,Zwickau,Zagreb,Zittau,Zweibrücken,Zermatt',
'Land|A|1|Australien,Albanien,Argentinien,Algerien,Andorra,Armenien','Land|B|1|Belgien,Brasilien,Bulgarien,Bolivien,Bosnien,Bangladesch','Land|K|2|Kanada,Kroatien,Kenia,Kolumbien,Kuba,Kambodscha','Land|S|1|Spanien,Schweden,Schweiz,Serbien,Slowenien,Sudan',
'Land|M|2|Mexiko,Marokko,Malta,Mongolei,Monaco,Malaysia','Land|P|2|Polen,Portugal,Peru,Pakistan,Panama,Paraguay','Land|I|2|Italien,Indien,Irland,Island,Iran,Indonesien','Land|D|2|Deutschland,Dänemark,Dominica,Dschibuti,Dominikanische Republik',
'Land|N|3|Norwegen,Niederlande,Nepal,Nigeria,Neuseeland,Namibia','Land|T|3|Türkei,Tschechien,Thailand,Tunesien,Tansania,Tschad','Land|L|3|Luxemburg,Lettland,Litauen,Libanon,Libyen,Laos',
'Tier|A|1|Affe,Adler,Ameise,Antilope,Aal,Alpaka','Tier|E|1|Elefant,Esel,Ente,Eule,Eichhörnchen,Eisbär','Tier|K|1|Katze,Kuh,Känguru,Krokodil,Kamel,Koala','Tier|S|1|Schaf,Schwein,Schlange,Seehund,Storch,Spinne','Tier|P|2|Pferd,Pinguin,Papagei,Panda,Puma,Pudel','Tier|F|2|Fuchs,Frosch,Flamingo,Fisch,Fledermaus,Fliege',
'Essen oder Getränk|K|1|Kartoffel,Käse,Kuchen,Kakao,Kirsche,Kebab','Essen oder Getränk|M|1|Milch,Möhre,Melone,Müsli,Marmelade,Mandarine','Essen oder Getränk|B|1|Brot,Banane,Butter,Brezel,Bohnen,Birne','Essen oder Getränk|P|2|Pizza,Pommes,Pfirsich,Pudding,Paprika,Pfannkuchen','Essen oder Getränk|Z|3|Zwiebel,Zitrone,Zucchini,Zimt,Zwieback,Zuckerwatte',
'Vorname|J|1|Jonas,Julia,Jan,Jana,Jonathan,Josefine','Vorname|L|1|Lena,Lukas,Lea,Leon,Laura,Lars','Vorname|M|1|Mia,Max,Marie,Moritz,Mila,Malte','Vorname|T|2|Tim,Tom,Tina,Theo,Tessa,Tobias','Vorname|F|2|Finn,Felix,Frieda,Florian,Fabian,Franziska',
'Beruf|B|2|Bäcker,Busfahrer,Bauer,Bildhauer,Bademeister,Buchhalter','Beruf|S|2|Schreiner,Sänger,Schneider,Soldat,Steuerberater,Schornsteinfeger','Beruf|P|2|Polizist,Pilot,Pfleger,Physiker,Postbote,Programmierer','Beruf|M|2|Maler,Maurer,Mechaniker,Metzger,Musiker,Model','Beruf|T|3|Tischler,Tierarzt,Tänzer,Taxifahrer,Techniker,Taucher'
];
/* Wortketten: Titel|Erklärung|Start|Stufe|Beispiel */
var KETTE=[
'Endbuchstabe: Tiere|Das nächste Wort beginnt mit dem letzten Buchstaben.|Esel|1|Esel,Löwe,Elefant,Tiger',
'Endbuchstabe: Essen|Das nächste Essen beginnt mit dem letzten Buchstaben.|Apfel|1|Apfel,Lauch,Honig,Gurke',
'Endbuchstabe: Vornamen|Der nächste Name beginnt mit dem letzten Buchstaben.|Anna|1|Anna,Arne,Emil,Lisa',
'Endbuchstabe: Alles|Jedes Wort beginnt mit dem letzten Buchstaben vom vorigen.|Maus|1|Maus,Sonne,Eis,Seil',
'Endbuchstabe: Städte|Die nächste Stadt beginnt mit dem letzten Buchstaben.|Hamburg|2|Hamburg,Gera,Aachen,Neuss',
'Endbuchstabe: Länder|Das nächste Land beginnt mit dem letzten Buchstaben.|Belgien|3|Belgien,Nepal,Libanon,Norwegen',
'Wort an Wort: Haus|Das Ende wird der Anfang vom nächsten Wort.|Haus|1|Haustür,Türschloss,Schlosspark,Parkbank',
'Wort an Wort: Sonne|Das Ende wird der Anfang vom nächsten Wort.|Sonne|1|Sonnenblume,Blumentopf,Topfdeckel,Deckelglas',
'Wort an Wort: Fuß|Das Ende wird der Anfang vom nächsten Wort.|Fuß|2|Fußball,Ballspiel,Spielplatz,Platzregen',
'Wort an Wort: Schule|Das Ende wird der Anfang vom nächsten Wort.|Schule|2|Schulhof,Hofhund,Hundehütte,Hüttenkäse',
'Wort an Wort: Regen|Das Ende wird der Anfang vom nächsten Wort.|Regen|2|Regenschirm,Schirmmütze,Mützenschild,Schildkröte',
'Wort an Wort: Butter|Das Ende wird der Anfang vom nächsten Wort.|Butter|3|Butterbrot,Brotzeit,Zeitreise,Reisetasche',
'Wort an Wort: Luft|Das Ende wird der Anfang vom nächsten Wort.|Luft|3|Luftballon,Ballonfahrt,Fahrtwind,Windrad',
'Gedankensprung: Sommer|Sag, was dir beim Wort davor einfällt. Kein Wort doppelt.|Sommer|1|Eis,Waffel,Frühstück,Müdigkeit',
'Gedankensprung: Nacht|Sag, was dir beim Wort davor einfällt. Kein Wort doppelt.|Nacht|1|Mond,Rakete,Silvester,Feuerwerk',
'Gedankensprung: Schule|Sag, was dir beim Wort davor einfällt. Kein Wort doppelt.|Schule|1|Ranzen,Rücken,Massage,Urlaub',
'Gedankensprung: Meer|Sag, was dir beim Wort davor einfällt. Kein Wort doppelt.|Meer|2|Salz,Pommes,Freibad,Sprungturm',
'Gedankensprung: Geburtstag|Sag, was dir beim Wort davor einfällt. Kein Wort doppelt.|Geburtstag|2|Kerze,Wachs,Ohr,Brille',
'Wachsende Wörter|Jedes Wort hat einen Buchstaben mehr als das davor. Nach zehn wieder von vorn.|Ei|3|Ei,Aal,Boot,Apfel',
'Alphabetkette: Tiere|Reihum von A bis Z: ein Tier je Buchstabe. Schwere Buchstaben dürft ihr überspringen.|A|3|Affe,Bär,Chamäleon,Dachs',
'Alphabetkette: Essen|Reihum von A bis Z: etwas Essbares je Buchstabe. Schwere überspringen.|A|3|Apfel,Brot,Curry,Dattel',
'Gegenteile|Sag ein Wort, der Nächste das Gegenteil, dann ein neues Wort.|heiß|2|heiß,kalt,groß,klein',
'Satzkette: Geschichte|Jeder hängt genau ein Wort an die Geschichte. Es muss Sinn ergeben.|Gestern|2|Gestern,fand,mein,Hamster',
'Satzkette: Einkaufsliste|Sag alles Bisherige auf und häng etwas an.|Ich kaufe|3|Ich kaufe Brot,Eier,Senf,Kerzen'
];
/* Schweigebombe: nur zeigen, nicht reden */
var STUMM=[
t('Ein Tier|Eine Sportart|Etwas, das man im Bad macht|Ein Beruf|Ein Musikinstrument|Etwas, das man in der Küche tut|Ein Fahrzeug|Ein Gefühl|Ein Tier, das hüpft|Etwas, das man draußen spielt|Eine Tätigkeit am Morgen|Ein Gegenstand, den man in der Hand hält'),
t('Etwas, das im Zirkus passiert|Eine Situation im Bus|Etwas, das man beim Zahnarzt erlebt|Ein Wetter|Ein Essen, das man mit den Händen isst|Etwas, das eine Katze tut|Eine Arbeit auf der Baustelle|Ein Missgeschick beim Frühstück|Ein Tanz|Etwas, das man im Winter macht|Eine Sportart auf dem Wasser'),
t('Eine Filmszene ohne Ton|Ein Sprichwort|Ein Märchen|Etwas, das ein Astronaut macht|Ein Beruf, den es kaum noch gibt|Eine Maschine oder ein Gerät|Ein Moment bei einer Hochzeit|Ein Tier mit ganz eigenem Gang')
];
return{KAT:KAT,SILBE:SILBE,REIM:REIM,ABC:ABC,KETTE:KETTE,STUMM:STUMM};
})();
if(typeof module!=='undefined')module.exports={BOMBE:BOMBE};
