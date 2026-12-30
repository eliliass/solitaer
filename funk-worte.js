/* Funkspruch: die Wörter. Alles Hauptwörter, höchstens 11 Buchstaben, gern mit mehreren Bedeutungen */
var FUNKWORTE=(
/* Tiere */
'Adler Affe Ameise Amsel Bär Biber Biene Bock Büffel Dachs Delfin Drache Eber Eichhorn Eisbär Elch Elefant Elster Ente Esel Eule Falke Fasan '+
'Fledermaus Fliege Floh Forelle Frosch Fuchs Gans Gazelle Geier Giraffe Gorilla Grille Hahn Hai Hamster Hase Hecht Henne Hirsch Hornisse Huhn '+
'Hummel Hummer Hund Igel Jaguar Käfer Kamel Kanarie Karpfen Kater Katze Kauz Koala Krabbe Krähe Kranich Krebs Krokodil Kröte Kuckuck Kuh Küken '+
'Lachs Lamm Laus Leopard Lerche Libelle Löwe Luchs Made Marder Maulwurf Maus Meise Möwe Motte Mücke Muschel Nashorn Nerz Otter Panda Panther '+
'Papagei Pavian Pelikan Pfau Pferd Pinguin Pony Pudel Puma Qualle Rabe Ratte Raupe Reh Robbe Rochen Rotkehlchen Schaf Schildkröte Schlange '+
'Schnecke Schwan Schwein Seestern Skorpion Spatz Specht Spinne Stier Storch Strauß Taube Tiger Tintenfisch Uhu Unke Wal Walross Wanze Wespe Wiesel '+
'Wolf Wurm Zebra Ziege Zecke '+
/* Essen und Trinken */
'Ananas Apfel Aprikose Banane Basilikum Beere Birne Bohne Bonbon Braten Brezel Brot Brühe Butter Chili Dattel Eis Erbse Erdbeere Essig Feige '+
'Fladen Frikadelle Gewürz Gulasch Gurke Honig Ingwer Joghurt Kaffee Kakao Kaktus Karamell Karotte Kartoffel Käse Kastanie Kaugummi Keks Kirsche '+
'Kiwi Klee Kloß Knödel Kohl Kokosnuss Kompott Korn Krapfen Kräuter Kresse Kuchen Kümmel Kürbis Lakritz Lauch Limette Linse Lolli Mais Mandel '+
'Mango Marmelade Marzipan Mehl Melone Milch Minze Möhre Mohn Mus Muskat Nektar Nudel Nuss Olive Orange Pfeffer Pfirsich Pflaume Pilz Pizza Pommes '+
'Praline Pudding Quark Quitte Radieschen Rahm Reis Rettich Rosine Rübe Saft Sahne Salat Salz Schinken Schmalz Semmel Senf Sirup Spargel Speck '+
'Spinat Sprudel Stollen Suppe Tee Teig Tomate Torte Traube Vanille Waffel Wein Wurst Zimt Zitrone Zucker Zwieback Zwiebel '+
/* Natur, Wetter, Weltall */
'Acker Ähre Ast Aue Bach Baum Berg Birke Blatt Blitz Blüte Boden Brandung Bucht Busch Delta Distel Donner Dorn Düne Dschungel Ebbe Efeu Eiche '+
'Erde Fels Fichte Fjord Flamme Flocke Flut Fluss Föhn Frost Frühling Funke Gebirge Geysir Gipfel Glut Gras Grotte Gruft Hafer Hagel Halm Hang '+
'Harz Hecke Heide Herbst Himmel Höhle Holz Horizont Hügel Insel Jahr Kiefer Kies Klima Klippe Knospe Komet Koralle Krater Küste Lagune Laub '+
'Lava Lawine Lehm Lichtung Linde Mars Meer Meteor Mond Moor Moos Morgen Nacht Nebel Oase Orkan Ozean Palme Perle Pfütze Planet Pollen Quelle '+
'Rasen Regen Riff Rinde Rose Sand Saturn Schatten Schilf Schlamm Schlucht Schnee Schutt See Sommer Sonne Stamm Staub Stein Steppe Stern Strand '+
'Strom Strudel Sturm Sumpf Tal Tanne Tau Teich Tropfen Tulpe Ufer Vulkan Wald Wasser Weide Welle Wetter Wiese Wind Winter Wolke Wurzel Wüste '+
'Zapfen Zweig '+
/* Körper */
'Achsel Ader Arm Auge Bart Bauch Bein Blut Braue Daumen Ellbogen Faust Ferse Finger Fuß Gehirn Gelenk Glatze Haar Hals Hand Haut Herz Hüfte Kehle '+
'Kinn Knie Knochen Kopf Leber Lippe Locke Lunge Magen Mähne Muskel Nabel Nacken Nagel Narbe Nase Nerv Niere Ohr Pelz Pranke Puls Rippe Rücken '+
'Schädel Schenkel Schnabel Schulter Schwanz Sehne Sohle Stirn Träne Wade Wange Wimper Zahn Zehe Zopf Zunge '+
/* Haus und Alltag */
'Amboss Angel Anker Axt Backofen Bad Balken Balkon Ball Band Bank Becher Besen Bett Beutel Bild Bleistift Bohrer Bombe Brett Brief Brille Brunnen '+
'Brücke Buch Bügel Bürste Dach Decke Deckel Diele Docht Dose Draht Eimer Fackel Faden Fahne Fass Feder Feile Fenster Fessel Feuerzeug Film Filter '+
'Flasche Fliese Föhre Gabel Gardine Garage Garten Gitter Glas Glocke Griff Gürtel Haken Hammer Handtuch Hebel Heft Heizung Herd Hobel Hocker Kabel '+
'Käfig Kamin Kamm Kanne Karte Kasse Kasten Keil Keller Kerze Kessel Kette Kissen Kiste Klammer Klappe Klingel Klinke Knopf Knoten Koffer Korb '+
'Korken Kran Kreide Kreisel Krug Kugel Kurbel Lampe Laterne Latte Leim Leine Leiter Löffel Lupe Matte Mauer Messer Mixer Mörtel Mühle Mülleimer '+
'Nadel Napf Netz Ofen Ordner Paket Pfanne Pfeife Pflaster Pinsel Pinzette Platte Polster Pult Pumpe Puppe Rahmen Rasierer Rechen Regal Regler '+
'Riegel Ring Rohr Rolle Rost Ruder Sack Säge Saite Schachtel Schale Schalter Schaufel Scheibe Schere Scheune Schirm Schlauch Schloss Schlüssel '+
'Schnalle Schnur Schrank Schraube Schublade Schüssel Schwamm Seife Seil Sense Sessel Sichel Sieb Siegel Sofa Spaten Spiegel Spind Spirale Spritze '+
'Spule Stab Stachel Stange Stecker Stempel Stiel Stift Stöpsel Stuhl Tablett Tafel Tapete Tasche Tasse Taste Teller Teppich Tisch Tonne Topf '+
'Treppe Tresor Trichter Truhe Tube Tuch Tür Uhr Vase Ventil Vorhang Waage Wand Wanne Wecker Wippe Würfel Zange Zaun Zelt Zettel Ziegel Zirkel '+
'Zügel Zwinge '+
/* Kleidung und Schmuck */
'Anzug Bluse Brosche Diadem Frack Hemd Hose Hut Jacke Kappe Kapuze Kette Kittel Kleid Kragen Krawatte Krone Mantel Maske Mieder Mütze Perücke '+
'Pullover Rock Sandale Schal Schärpe Schleier Schleife Schmuck Schuh Schürze Socke Stiefel Strumpf Tracht Turban Uniform Weste Zylinder '+
/* Orte und Gebäude */
'Alm Amt Arena Atelier Bahnhof Basar Bude Bunker Burg Büro Dom Dorf Fabrik Festung Friedhof Gasse Gefängnis Gericht Grenze Hafen '+
'Halle Heim Hof Hotel Hütte Iglu Kanal Kapelle Kaserne Kino Kirche Kiosk Klinik Kloster Kneipe Labor Laden Lager Markt Mensa Mine Moschee Museum '+
'Palast Park Pfad Platz Praxis Rathaus Ruine Saal Schacht Schule Schuppen Stadion Stadt Stall Station Steg Straße Tempel Theater Tunnel Turm Villa '+
'Weiher Werft Werk Wohnung Zelle Zentrum Zirkus Zoll Zoo '+
/* Verkehr und Technik */
'Achse Airbag Ampel Antenne Auto Bagger Bahn Batterie Blinker Boot Bremse Bus Chip Computer Dampfer Deich Drohne Düse Fähre Fahrrad Flieger Floß '+
'Gleis Gondel Handy Hebebühne Heck Kahn Kajak Kamera Kanu Karren Kompass Kupplung Kutsche Laster Laser Lenker Lift Lok Magnet Mast Motor Panzer '+
'Pedal Propeller Radar Radio Rakete Reifen Roller Rollstuhl Sattel Satellit Schiene Schiff Schlitten Segel Sensor Sirene Sitz Tacho Tank Taxi '+
'Tram Traktor Turbine Weiche Wagen Zahnrad Zug Zünder '+
/* Berufe und Leute */
'Arzt Bäcker Bauer Bote Butler Chef Clown Detektiv Dieb Dirigent Doktor Fahrer Fischer Förster Gärtner Gast Geist Glaser Graf Held Henker Hexe '+
'Hirte Jäger Jockey Kaiser Kapitän Kellner Koch König Lehrer Lotse Maler Matrose Maurer Metzger Mönch Müller Nachbar Narr Nixe Nonne Notar Onkel '+
'Page Pate Pilot Pirat Prinz Räuber Richter Ritter Schäfer Schmied Schneider Schreiner Soldat Spion Taucher Tante Tischler Töpfer Trainer Wache '+
'Weber Wirt Zauberer Zeuge Zwerg Riese Fee Engel Teufel Vampir Mumie Zombie Roboter '+
/* Musik, Spiel, Sport, Kunst */
'Akkord Alt Bass Bogen Bühne Chor Dart Eishockey Fagott Flöte Foul Gage Geige Golf Gong Harfe Horn Hymne Jazz Joker Kegel Klavier Konzert Lied '+
'Leinwand Medaille Melodie Murmel Note Oper Orgel Pauke Pfeil Pinnwand Pokal Posaune Puzzle Rallye Rätsel Regie Reigen Rekord Rennen Roman Sage '+
'Schach Schläger Skat Slalom Sprung Staffel Takt Tanz Tor Trommel Trompete Tusch Walzer Wette Zither Zielscheibe Märchen Gedicht Gemälde Statue '+
/* Geld, Zeit, Zeichen und anderes */
'Abend Adresse Advent Alarm Alibi Ampulle Anker Antwort Arbeit Atem Atlas Bann Beichte Beute Billett Bonus Bruch Buchstabe Bund Dampf Datum '+
'Degen Dolch Dunst Duft Echo Ehre Eid Erbe Ernte Fall Falle Farbe Ferien Fest Feuer Fleck Flügel Form Frage Fracht Frist Gabe Gang Gas Gebet '+
'Gewicht Gift Gipfel Gips Glanz Gold Grad Gruß Gummi Hafen Hauch Heil Hilfe Hochzeit Idee Jubel Kante Kauf Kern Kitt Knall Kohle Kreis Kreuz '+
'Kuss Lack Lärm Last Lauf Leder Licht Linie Liste Loch Lohn Los Lot Luft Lüge Macht Marke Masche Maß Messe Metall Minute Mittag Münze Muster Mut '+
'Name Null Ordnung Ort Pacht Pakt Papier Pause Pech Pfand Pfund Plan Post Preis Probe Punkt Quadrat Quittung Rang Rauch Raum Recht Rede Reise '+
'Rest Riss Ruf Ruhe Rutsche Satz Schatz Schaum Schein Schlaf Schlag Schmerz Schnitt Schrift Schritt Schuld Schuss Schwert Segen Seide Seite '+
'Silber Sinn Spalt Spende Spiel Spitze Sport Spur Stahl Stand Start Stich Stille Stimme Stock Stoff Strahl Streich Streit Strich Stück Stufe '+
'Stunde Summe Tag Tat Teer Text Tinte Tipp Titel Ton Tracht Traum Treffer Trick Trost Trumpf Vertrag Wachs Wahl Wappen Ware Watte Weg Wert Wille '+
'Wirbel Witz Woche Wolle Wort Wunder Wunsch Wut Zahl Zauber Zeichen Zeit Zeugnis Ziel Zins Zone Zufall'
).split(' ').filter(function(w,i,a){return a.indexOf(w)===i});
if(typeof module!=='undefined')module.exports={FUNKWORTE:FUNKWORTE};
