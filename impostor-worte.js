/* Impostor: alle Wörter, Orte und Fragen */
var WORTE={
Essen:'Pizza,Döner,Schawarma,Falafel,Lasagne,Sushi,Pommes,Currywurst,Pfannkuchen,Eis,Schokolade,Popcorn,Nudelsuppe,Hummus,Ketchup,Käse,Spiegelei,Wassermelone,Baklava,Knoblauch,Zuckerwatte,Kartoffelbrei'.split(','),
Tiere:'Pinguin,Elefant,Giraffe,Hai,Krake,Igel,Faultier,Papagei,Känguru,Wolf,Kamel,Schlange,Biene,Flamingo,Schildkröte,Fledermaus,Eichhörnchen,Löwe,Qualle,Maulwurf,Pfau,Waschbär'.split(','),
Orte:'Flughafen,Schwimmbad,Kino,Krankenhaus,Supermarkt,Strand,Gefängnis,Zoo,Bahnhof,Friseur,Tankstelle,Bibliothek,Weihnachtsmarkt,Baustelle,Hotel,Friedhof,Freizeitpark,Zahnarztpraxis,Fitnessstudio,Parkhaus'.split(','),
Berufe:'Polizist,Arzt,Pilot,Koch,Lehrerin,Feuerwehrmann,Friseurin,Influencer,Zauberer,Bauer,Richterin,Kellner,Astronaut,Busfahrerin,Elektriker,Detektiv,Schauspielerin,Bäcker,Clown,Schiedsrichter'.split(','),
Schule:'Tafel,Hausaufgaben,Pausenhof,Taschenrechner,Zeugnis,Klassenfahrt,Sportunterricht,Spickzettel,Elternabend,Vertretungsplan,Mathetest,Ferien,Gruppenarbeit,Kreide,Nachsitzen,Abitur,Referat,Mensa'.split(','),
Sachen:'Regenschirm,Handy,Zahnbürste,Kühlschrank,Schlüssel,Spiegel,Kopfhörer,Rucksack,Fernbedienung,Kerze,Koffer,Sonnenbrille,Staubsauger,Wecker,Brille,Schere,Luftballon,Taschenlampe,Kissen,Ladekabel,Toilettenpapier,Ventilator'.split(','),
Sport:'Fußball,Boxen,Skateboard,Tennis,Schwimmen,Klettern,Basketball,Eiskunstlauf,Bowling,Marathon,Reiten,Golf,Tischtennis,Yoga,Judo,Skispringen,Dart,Liegestütze,Formel 1,Schach'.split(','),
Freizeit:'Netflix-Abend,Camping,Karaoke,Shoppen,Grillen,Achterbahn,Konzert,Kartenspielen,Geburtstag,Hochzeit,Selfie,Tanzen,Angeln,Picknick,Escape Room,Silvester,Übernachtung,Videospiel,Mittagsschlaf,Festival'.split(',')
};
/* Doppelagent: zwei Wörter, die fast gleich sind */
var PAARE='Döner|Schawarma,Pizza|Flammkuchen,Hund|Wolf,Kaffee|Tee,Gitarre|Geige,Strand|Schwimmbad,Bus|Straßenbahn,Zug|Flugzeug,Arzt|Zahnarzt,Hai|Delfin,Schnee|Regen,Kino|Theater,Pommes|Chips,Bett|Sofa,Fahrrad|Motorrad,Geburtstag|Hochzeit,Löwe|Tiger,Brille|Sonnenbrille,Kuchen|Torte,Biene|Wespe,Hotel|Campingplatz,Buch|Zeitung,Fußball|Handball,Schal|Mütze,Kerze|Taschenlampe,Joghurt|Pudding,See|Fluss,Hexe|Vampir,Koch|Kellner,Mond|Sonne,Tablet|Laptop,Eis|Slush,Ketchup|Mayo,Weihnachten|Ostern,Frosch|Kröte,Pirat|Räuber,Dusche|Badewanne,Rolltreppe|Aufzug,Berg|Vulkan,Spiegel|Fenster,Nudeln|Reis,Honig|Marmelade,Tennis|Badminton,Schildkröte|Schnecke,Museum|Bibliothek,Pilot|Astronaut,Mathe|Physik,Zoo|Zirkus,Falafel|Frikadelle,Uhr|Wecker'.split(',').map(function(p){return p.split('|')});
/* Spion */
var ORTE='Flughafen,Schule,Krankenhaus,Strand,Kino,Supermarkt,U-Boot,Raumstation,Zirkus,Bank,Hotel,Restaurant,Polizeiwache,Kreuzfahrtschiff,Fußballstadion,Zoo,Bibliothek,Bahnhof,Bauernhof,Skihütte,Casino,Museum,Schwimmbad,Baustelle,Fitnessstudio,Friseursalon,Filmset,Burg,Freizeitpark,Shisha-Bar,Weihnachtsmarkt,Tankstelle'.split(',');
/* Zahlen: alle bekommen die erste Frage, einer die zweite. Antwort immer 1 bis 10 */
var ZAHLEN=[
['Wie scharf isst du gern?','Wie gern isst du Süßes?'],
['Wie pünktlich bist du?','Wie ordentlich ist dein Zimmer?'],
['Wie gut kannst du tanzen?','Wie gut kannst du singen?'],
['Wie viel Angst hast du vor Spinnen?','Wie viel Angst hast du im Dunkeln?'],
['Wie gut kannst du lügen?','Wie gut kannst du Geheimnisse behalten?'],
['Wie oft bist du am Handy?','Wie oft gehst du spazieren?'],
['Wie gut kannst du kochen?','Wie gern räumst du auf?'],
['Wie gern stehst du früh auf?','Wie gern gehst du feiern?'],
['Wie schnell wirst du wütend?','Wie schnell musst du lachen?'],
['Wie sportlich bist du?','Wie geduldig bist du?'],
['Wie gut warst du in Mathe?','Wie gut warst du in Kunst?'],
['Wie gern bekommst du Überraschungen?','Wie gern hältst du Vorträge?'],
['Wie viele Tassen Kaffee oder Tee schaffst du an einem Tag?','Wie viele Stunden Schlaf brauchst du?'],
['Wie viele Stücke Pizza schaffst du?','Wie viele Eiskugeln schaffst du?'],
['Wie wichtig ist dir Geld?','Wie wichtig ist dir Mode?'],
['Wie lange würdest du ohne Handy durchhalten, in Tagen?','Wie lange würdest du ohne Duschen durchhalten, in Tagen?'],
['Wie mutig bist du auf Achterbahnen?','Wie mutig bist du beim Zahnarzt?'],
['Wie gut kannst du Auto fahren oder würdest es können?','Wie gut kannst du einparken oder würdest es können?'],
['Wie sehr magst du den Winter?','Wie sehr magst du den Sommer?'],
['Wie romantisch bist du?','Wie eifersüchtig bist du?'],
['Wie lustig bist du?','Wie schlau bist du?'],
['Wie lange würdest du in einem Horrorfilm überleben?','Wie lange würdest du auf einer einsamen Insel überleben?'],
['Wie gern gehst du shoppen?','Wie gern gehst du ins Museum?'],
['Wie gut kannst du verlieren?','Wie gut kannst du teilen?'],
['Wie laut bist du?','Wie schüchtern bist du?'],
['Wie viele Wecker stellst du dir?','Wie viele Paar Schuhe hast du?'],
['Wie abergläubisch bist du?','Wie neugierig bist du?'],
['Wie sehr magst du Katzen?','Wie sehr magst du Hunde?'],
['Wie gern telefonierst du?','Wie gern schreibst du Nachrichten?'],
['Wie wahrscheinlich ist es, dass du berühmt wirst?','Wie wahrscheinlich ist es, dass du auswanderst?']
];
if(typeof module!=='undefined')module.exports={WORTE:WORTE,PAARE:PAARE,ORTE:ORTE,ZAHLEN:ZAHLEN};
