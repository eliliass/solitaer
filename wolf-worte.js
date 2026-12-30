/* Werwölfe: Rollen, Dorfnamen und die Sätze des Erzählers. */
var ROLLEN={
  wolf:{name:'Werwolf',wolf:1,text:'Tagsüber brav, nachts hungrig. Reißt das Dorf, ehe es euch findet.'},
  dorf:{name:'Dorfbewohner',text:'Keine Gabe, nur ein wacher Verstand. Finde die Wölfe und überzeug die anderen.'},
  seher:{name:'Seherin',text:'Jede Nacht schaust du in eine Seele. Am Morgen weißt du, ob dort ein Wolf haust.'},
  wache:{name:'Leibwächter',text:'Jede Nacht bewachst du eine Tür, auch deine eigene. Nie zweimal nacheinander dieselbe.'},
  jaeger:{name:'Jäger',text:'Erwischt es dich, bleibt dir ein letzter Schuss. Er darf treffen, wen du willst.'},
  gift:{name:'Giftmischerin',text:'Ein einziges Fläschchen. Nachts trifft dein Gift, wen du antippst. Tippst du dich selbst an, hebst du es auf.'},
  narr:{name:'Narr',text:'Du gewinnst allein, wenn das Dorf dich am Tag verjagt. Stirbst du anders, gehst du leer aus.'}
};
var DOERFER=['Nebelried','Dornhagen','Krähwinkel','Eulenfurt','Moosgrund','Tannschlag','Grauweiler','Funkenmoor','Rabenholz','Schlehdorf','Kaltenborn','Irrlichtau','Wurzelbach','Hollerried','Fuchsgraben','Mondscheid','Distelkamp','Unkenteich','Birkenschlund','Hexenfurt','Rußhagen','Farnloch','Käuzchenried','Sumpfhausen'];
var SAETZE={
  /* jemand ist in der Nacht gestorben */
  tod:['Am Brunnen lag nur noch ein Hut.','Die Stalltür stand offen, die Spuren führen in den Wald.','Der Bäcker fand Kratzer am Fensterladen.','Im Morgennebel läutet die Totenglocke.','Eine Laterne brennt noch, aber niemand hält sie.','Die Hühner sind stumm, und das Bett ist leer.','Jemand hat das Gartentor nicht mehr geschlossen.','Am Zaun hängt ein Fetzen Mantel.','Der Hund heulte die ganze Nacht. Jetzt wisst ihr, warum.','Auf dem Küchentisch steht die Suppe, kalt und unberührt.','Die Kirchturmuhr ist um Mitternacht stehen geblieben.','Ein Stiefel liegt mitten auf dem Dorfplatz.','Die Krähen sitzen heute alle auf demselben Dach.','Im weichen Boden sind Abdrücke, größer als eine Hand.','Der Nachtwächter schwört, er habe nur kurz geblinzelt.','Das Fenster schlägt im Wind, von innen antwortet keiner.'],
  /* niemand ist gestorben */
  ruhe:['Der Hahn kräht, und alle kommen aus den Häusern.','Nur ein paar Kratzer an einer Tür. Glück gehabt.','Eine stille Nacht. Verdächtig still.','Der Nachtwächter gähnt: nichts gesehen.','Irgendwer hat geheult, aber niemandem fehlt ein Haar.','Beim Durchzählen sind alle noch da.','Die Wölfe gehen heute mit leerem Magen schlafen.','Jemand hatte in dieser Nacht einen sehr guten Schutzengel.','Der Schinken im Rauchfang ist weg, sonst fehlt nichts.','Aufatmen am Brunnen: alle wohlauf.','Der Mond versteckte sich, die Wölfe offenbar auch.','Die Türen halten noch. Für heute.'],
  /* Beratung am Tag */
  tag:['Auf dem Dorfplatz wird getuschelt.','Jemand hier lügt euch ins Gesicht.','Schaut euch gut an, wem die Hände zittern.','Wer redet viel, und wer auffallend wenig?','Die Sonne steht hoch, die Geduld niedrig.','Am Stammtisch fliegen die ersten Vorwürfe.','Wer hat heute Nacht so schlecht geschlafen?','Jeder kennt jeden. Oder etwa nicht?','Redet, bevor es wieder dunkel wird.','Vertraut niemandem, der zu freundlich ist.','Die Alten sagen: Ein Wolf verrät sich beim Reden.','Wer zeigt zuerst mit dem Finger?','Einer am Brunnen riecht nach nassem Fell.','Das Dorf will Antworten.'],
  /* die Nacht bricht an */
  nacht:['Die Fensterläden klappen zu.','Über dem Wald steigt der Mond auf.','Die letzte Kerze geht aus.','Draußen knackt ein Ast.','Das Dorf schläft. Nicht alle.','Nebel kriecht durch die Gassen.','Irgendwo quietscht eine Tür.','Eine Eule ruft dreimal.','Der Wind trägt ein Heulen herüber.','Die Straßen gehören jetzt der Dunkelheit.','Schlaft gut, wenn ihr könnt.','Die Riegel werden vorgeschoben.']
};
if(typeof module!=='undefined')module.exports={ROLLEN:ROLLEN,DOERFER:DOERFER,SAETZE:SAETZE};
