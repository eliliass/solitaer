/* Denkt für die Computergegner neben dem Spiel (eigener Faden), damit dabei kein Bild ausfällt. Gestartet von brett-runde.js,
   das die zu ladenden Dateien als Namen mitgibt (die Adresse geht ohne Internet verloren): schach-regeln.js?v=1 */
self.window=self;
importScripts.apply(self,self.name.split(','));
if(REGELN.waerme)REGELN.waerme();
onmessage=function(e){var a=e.data,z=null;try{z=REGELN.bot(a.S,a.stufe,90)||null}catch(x){}postMessage({id:a.id,zug:z})};
