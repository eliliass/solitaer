/* Wellenlänge: Gegensatzpaare. Je Zeile links|rechts */
var WELLE_THEMEN={a:'Alltag',e:'Essen',l:'Leute',k:'Film & Musik',m:'Meinung',v:'Verrückt'};
var WELLE={
a:`Kalt|Heiß
Leise|Laut
Billig|Teuer
Alt|Neu
Langsam|Schnell
Weich|Hart
Leicht|Schwer
Trocken|Nass
Dunkel|Hell
Rund|Eckig
Klein|Groß
Glatt|Rau
Sauber|Dreckig
Ungefährlich|Lebensgefährlich
Braucht keiner|Braucht jeder
Geht schnell kaputt|Hält ewig
Für drinnen|Für draußen
Sommer|Winter
Morgens|Abends
Für Kinder|Für Erwachsene
Leicht zu verlieren|Kaum zu verlieren
Riecht schlecht|Riecht gut
Langweiliges Hobby|Spannendes Hobby
Passt in die Hosentasche|Passt in keine Garage
Schlechtes Geschenk|Tolles Geschenk
Einfach zu reparieren|Nicht zu reparieren
Einmal im Leben|Jeden Tag
Entspannend|Stressig
Macht wach|Macht müde
Leicht zu lernen|Schwer zu lernen
Unpraktisch|Praktisch
Altmodisch|Modern
Gehört ins Bad|Gehört in die Küche
Für die Stadt|Fürs Dorf
Schlechte Ausrede|Gute Ausrede
Hässliches Tier|Schönes Tier
Dummes Tier|Schlaues Tier
Zahmes Tier|Wildes Tier
Schlechtes Haustier|Perfektes Haustier
Langweiliges Schulfach|Bestes Schulfach`,
e:`Schmeckt nicht|Schmeckt herrlich
Ungesund|Gesund
Süß|Salzig
Mild|Scharf
Frühstück|Abendessen
Vorspeise|Nachtisch
Snack|Ganze Mahlzeit
Isst man mit der Hand|Isst man mit Besteck
Selber machen|Lieber kaufen
Kalt essen|Heiß essen
Macht nicht satt|Macht pappsatt
Billiges Essen|Teures Essen
Schlechter Pizzabelag|Bester Pizzabelag
Wässrig|Fettig
Weich im Mund|Knusprig
Kinderteller|Feines Restaurant
Schlecht fürs erste Date|Perfekt fürs erste Date
Gehört nicht in den Döner|Gehört in den Döner
Schnell gekocht|Dauert Stunden
Stinkt|Duftet
Langweiliges Getränk|Bestes Getränk
Schmeckt roh|Nur gekocht
Kleckert nie|Kleckert immer
Fastfood|Hausmannskost
Kein Gemüse|Eindeutig Gemüse
Schlechtes Eis|Beste Eissorte
Isst man allein|Isst man zusammen
Essen für unterwegs|Essen für Feste
Kein Mensch mag das|Jeder mag das
Schlechte Soße|Beste Soße`,
l:`Schüchtern|Selbstbewusst
Unbekannt|Weltberühmt
Arm|Reich
Böse|Gut
Faul|Fleißig
Unwitzig|Lustig
Jung|Alt
Schlechter Beruf|Traumberuf
Ungefährlicher Beruf|Gefährlicher Beruf
Schlecht bezahlt|Gut bezahlt
Unhöflich|Höflich
Unromantisch|Romantisch
Schlechte Eigenschaft|Gute Eigenschaft
Kleiner Streit|Großer Streit
Normal|Seltsam
Peinlich|Cool
Kann jeder|Kann fast keiner
Macht man allein|Macht man zu zweit
Verzeihlich|Unverzeihlich
Harmlose Lüge|Schlimme Lüge
Nervt kaum|Nervt extrem
Schlechter Mitbewohner|Bester Mitbewohner
Kein Talent nötig|Nur mit Talent
Geheimnis|Weiß jeder
Schlechte Angewohnheit|Gute Angewohnheit
Nicht ansteckend|Ansteckend
Tut nicht weh|Tut richtig weh
Macht traurig|Macht glücklich
Unordentlich|Ordentlich
Schlechter Anführer|Guter Anführer
Schwacher Held|Starker Held
Mut nicht nötig|Braucht viel Mut`,
k:`Schlechter Film|Meisterwerk
Trauriger Film|Lustiger Film
Nicht gruselig|Sehr gruselig
Kinderfilm|Ab 18
Ruhiges Lied|Partylied
Altes Lied|Neues Lied
Peinliches Lied|Cooles Lied
Schlechtes Videospiel|Bestes Videospiel
Unbekannte Serie|Kennt jeder
Schurke|Held
Schwacher Superheld|Starker Superheld
Nutzlose Superkraft|Beste Superkraft
Realistisch|Fantasie
Langweiliger Sport|Spannender Sport
Kein Sport|Eindeutig Sport
Sport für jeden|Nur für Profis
Nichts zum Tanzen|Muss man tanzen
Leises Instrument|Lautes Instrument
Leichtes Instrument|Schweres Instrument
Lieber das Buch|Lieber der Film
Keine Kunst|Kunst
Überhypter Star|Echte Legende
Schläft man bei ein|Hält einen wach
Schlechtes Brettspiel|Bestes Brettspiel
Schlechte App|Beste App
Kurzes Video|Dreistundenfilm
Hört man heimlich|Hört man laut im Auto
Kein Ohrwurm|Schlimmer Ohrwurm`,
m:`Unterschätzt|Überschätzt
Schlechte Idee|Gute Idee
Unwichtig|Wichtig
Erlaubt|Verboten
Sollte verboten sein|Sollte Pflicht sein
Out|In
Uncooles Auto|Traumauto
Hässliche Stadt|Schöne Stadt
Schlechtes Urlaubsziel|Traumurlaub
Zu kurz|Zu lang
Zeitverschwendung|Lohnt sich
Langweilig|Aufregend
Unfair|Fair
Nutzlose Erfindung|Beste Erfindung
Schlecht für die Umwelt|Gut für die Umwelt
Luxus|Lebensnotwendig
Schlechter Tag|Bester Tag
Hässliche Farbe|Schöne Farbe
Schlechte Mode|Gute Mode
Braucht man mit 10|Braucht man mit 80
Reine Glückssache|Reines Können
Glaubt keiner|Glaubt jeder
Zu früh dafür|Zu spät dafür
Würde ich nie machen|Mache ich sofort
Macht arm|Macht reich
Schlechter Name für ein Kind|Schöner Name
Klein, aber wichtig|Groß, aber egal
Kein Grund zum Feiern|Muss man feiern`,
v:`Schlechte Waffe gegen Zombies|Beste Waffe gegen Zombies
Hilft nicht auf der einsamen Insel|Rettet dich auf der Insel
Passt nicht in ein Bett|Gehört ins Bett
Schlecht für den Weltraum|Perfekt für den Weltraum
Würde ein Hund hassen|Würde ein Hund lieben
Unter Wasser sinnlos|Unter Wasser super
Kann man nicht essen|Kann man essen
Schlechter Ort für einen Heiratsantrag|Bester Ort für einen Heiratsantrag
Schlechtes Versteck|Perfektes Versteck
Leicht zu klauen|Unmöglich zu klauen
Schwimmt oben|Geht sofort unter
Schlecht zum Werfen|Gut zum Werfen
Würde Oma verbieten|Würde Oma empfehlen
Kein guter Name für ein Boot|Perfekter Bootsname
Schlechter Anfang für eine Rede|Guter Anfang für eine Rede
Fällt im Flugzeug nicht auf|Im Flugzeug verdächtig
Kann ein Roboter nicht|Kann ein Roboter besser
Gab es im Mittelalter|Gibt es erst seit gestern
Schlechtes Tattoo|Gutes Tattoo
Verliert gegen eine Gans|Gewinnt gegen einen Bären
Kann man nicht einpacken|Leicht einzupacken
Flüstert man|Schreit man
Nichts für den Fahrstuhl|Passt in den Fahrstuhl
Macht keine Spuren|Macht riesige Flecken`
};
if(typeof module!=='undefined')module.exports={WELLE:WELLE,WELLE_THEMEN:WELLE_THEMEN};
