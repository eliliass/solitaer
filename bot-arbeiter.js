/* Denkt für die Computergegner neben dem Spiel (eigener Faden), damit dabei kein Bild ausfällt. Gestartet von brett-runde.js,
   das die zu ladenden Dateien in der Adresse mitgibt: bot-arbeiter.js?v=1&d=schach-regeln.js?v=1 */
self.window=self;
importScripts.apply(self,decodeURIComponent(/[?&]d=([^&]+)/.exec(location.search)[1]).split(','));
if(REGELN.waerme)REGELN.waerme();
onmessage=function(e){var a=e.data,z=null;try{z=REGELN.bot(a.S,a.stufe,90)||null}catch(x){}postMessage({id:a.id,zug:z})};
