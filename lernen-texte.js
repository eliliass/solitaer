/* Erklärungen zu allen Spielen. t Überschrift, x Text, b Bild (320 x 180, gezeichnet mit den Helfern aus lernen.js) */
Lernen.buch(function(M){
var k=M.karte,bl=M.blatt,tx=M.tx,pf=M.pfeil,bo=M.bogen,ra=M.raster,fe=M.feld,ja=M.ja,ne=M.nein,sc=M.schild,st=M.stein,T=M.T,R=M.R,G=M.G;
/* Zahlenkachel */
function kach(x,y,g,n,f,c){return M.re(x,y+2,g,g,g*.16,'#0005')+M.re(x,y,g,g,g*.16,f)+tx(x+g/2,y+g*.67,n,n>99?g*.38:g*.5,c||'#fff')}
function bu(x,y,w,f){return w.split('').map(function(c,i){var q=f[i];return M.re(x+i*40,y+3,36,36,7,'#0005')+M.re(x+i*40,y,36,36,7,['#6c5a5c','#eeb02c','#21935a','#fff4dd'][q])+tx(x+i*40+18,y+25,c,20,q===1?'#3d2200':q===3?'#22304f':'#fff')}).join('')}
function rohr(x,y,l,voll){var F={r:M.ROT,b:M.BLAU,g:M.GRUEN,y:M.GELB};return M.re(x-15,y,30,104,13,'#ffffff1f','stroke="#ffffff70" stroke-width="2"')+l.split('').map(function(c,i){return M.pfad(i?'M'+(x-13)+' '+(y+78-i*24)+'h26v25h-26Z':'M'+(x-13)+' '+(y+78)+'h26v12a12 12 0 0 1 -26 0Z',F[c])}).join('')+(voll?M.re(x-11,y-9,22,13,4,'#c08a48'):'')}
var SU=['53..7....','6..195...','.98....6.'];
return{
'sudoku.html':[
 {t:'Jede Zahl nur einmal',x:'Fülle das Gitter mit den Zahlen 1 bis 9. In jeder <b>Zeile</b>, jeder <b>Spalte</b> und jedem <b>Block</b> aus neun Feldern kommt jede Zahl genau einmal vor.',
  b:ra(61,28,22,['zzzzzzzzz','sbbwwwwww','sbbwwwwww','swwwwwwww','swwwwwwww'],{z:'#f2cf7d',s:'#f6dfa8',b:'#cfe3c4',w:'#fbf3e1'})+[3,6].map(function(i){return M.li('M'+(61+i*22)+' 28V138',T,2)}).join('')+M.li('M61 94H259',T,2)+[5,3,0,0,7].map(function(n,i){return n?fe(61,28,22,i,0,n):''}).join('')+fe(61,28,22,0,1,6)+fe(61,28,22,2,2,8)+fe(61,28,22,0,3,8)+fe(61,28,22,0,4,4)+sc(160,163,'Zeile, Spalte, Block')},
 {t:'So findest du eine Zahl',x:'Schau, wo eine Zahl noch hinpasst. Hier fehlen im Block zwei Zahlen, eine davon ist die 4. Oben in der Zeile steht schon eine 4, also bleibt für sie nur <b>ein Feld</b>.',
  b:ra(40,34,34,['www','www','www'],{w:'#fbf3e1'})+fe(40,34,34,0,0,7)+fe(40,34,34,2,0,1)+fe(40,34,34,1,2,9)+fe(40,34,34,2,2,2)+fe(40,34,34,0,1,5)+fe(40,34,34,2,1,3)+fe(40,34,34,0,2,6)+M.re(75,69,32,32,3,'#f3c545')+fe(40,34,34,1,1,4)+M.li('M146 50H254','#ff8a8f',3,'stroke-dasharray="2 8"')+M.re(256,34,32,32,5,'#fbf3e1')+tx(272,58,4,21,T)+tx(215,100,'Die 4 rechts sperrt',13)+tx(215,118,'die obere Zeile',13)+pf(150,86,112,86)},
 {t:'Notizen helfen',x:'Mit <b>Notizen</b> merkst du dir kleine Zahlen, die noch möglich sind. Steckst du fest, zeigt dir <b>Tipp</b> eine sichere Zahl und sagt, warum sie dort hingehört. Falsche Zahlen werden sofort rot.',
  b:M.re(50,40,84,84,10,'#fbf3e1')+['1','','3','','5','','','8',''].map(function(n,i){return tx(64+i%3*28,66+(i/3|0)*26,n,18,'#6b5636')}).join('')+pf(148,82,186,82)+M.re(200,40,84,84,10,'#f3c545')+tx(242,98,5,46,T)+sc(92,148,'Notizen')+sc(242,148,'sicher')}],
'wort.html':[
 {t:'Sechs Versuche, ein Wort',x:'Gesucht ist ein deutsches Wort mit <b>fünf Buchstaben</b>. Tippe ein Wort ein und drück auf Prüfen. Statt scharfem s schreibst du zwei s.',
  b:bu(62,30,'KATZE',[3,3,3,3,3])+[0,1,2,3,4].map(function(i){return M.re(62+i*40,78,36,36,7,'#0004','stroke="#ffffff22"')+M.re(62+i*40,126,36,36,7,'#0003','stroke="#ffffff18"')}).join('')},
 {t:'Die Farben verraten es',x:'<b>Grün:</b> Der Buchstabe stimmt und steht richtig. <b>Gelb:</b> Er kommt vor, aber an anderer Stelle. <b>Grau:</b> Er kommt nicht vor.',
  b:bu(62,26,'KATZE',[0,2,1,0,0])+tx(120,86,'richtig',13,'#8fe0b4')+tx(160,104,'woanders',13,'#ffd766')+tx(240,86,'nicht dabei',13,'#fffb')+bu(62,122,'TAFEL',[1,2,0,0,0])},
 {t:'Jeden Tag ein neues',x:'Das <b>Rätsel des Tages</b> ist für alle gleich. Löst du es mehrere Tage hintereinander, wächst deine Serie. Im <b>freien Spiel</b> kannst du so oft raten, wie du willst.',
  b:[0,1,2,3].map(function(i){return M.re(42+i*62,52,50,58,10,'#fffaf0')+M.re(42+i*62,52,50,15,7,R)+tx(67+i*62,98,i+1,24,T)+(i<3?ja(86+i*62,108):'')}).join('')+sc(160,146,'Serie: 3 Tage','#f3c545','#2a1a00')}],
'zwei.html':[
 {t:'Schieben',x:'Wisch nach links, rechts, oben oder unten. <b>Alle Kacheln</b> rutschen gleichzeitig, so weit es geht.',
  b:M.re(92,22,136,136,14,M.HOLZ)+[0,1,2,3].map(function(j){return[0,1,2,3].map(function(i){return M.re(98+i*32,28+j*32,28,28,5,'#3a1c0c99')}).join('')}).join('')+kach(98,28,28,2,'#fbf3e1','#4a2b16')+kach(98,60,28,4,'#f4e3bd','#4a2b16')+kach(130,60,28,8,'#f5b862','#4a2205')+kach(98,92,28,16,'#ef8f4b')+pf(292,90,240,90)+M.re(194,60,28,28,5,'#fff3')},
 {t:'Gleiche verschmelzen',x:'Treffen zwei <b>gleiche Zahlen</b> aufeinander, werden sie zu einer doppelt so großen. Ihr Wert kommt zu deinen Punkten.',
  b:kach(40,62,54,8,'#f5b862','#4a2205')+tx(112,98,'+',28)+kach(130,62,54,8,'#f5b862','#4a2205')+pf(196,89,224,89)+kach(236,58,62,16,'#ef8f4b')},
 {t:'Bis zur 2048',x:'Nach jedem Zug kommt eine neue 2 oder 4 dazu. Ist alles voll und nichts passt mehr, ist Schluss. Guter Trick: Halte deine <b>größte Zahl in einer Ecke</b>.',
  b:M.re(40,30,240,66,14,M.HOLZ)+kach(48,38,50,1024,'#137f86')+kach(106,38,50,512,'#3a4bb0')+kach(164,38,50,256,'#6d2f95')+kach(222,38,50,128,'#a11f5c')+pf(48,140,48,104)+tx(160,146,'die größte bleibt in der Ecke',14)}],
'minenfeld.html':[
 {t:'Alles aufdecken, nur keine Mine',x:'Unter dem Rasen liegen Minen. Tippe auf ein Feld, um es aufzudecken. Hast du alle <b>sicheren</b> Felder offen, gewinnst du. Triffst du eine Mine, ist Schluss.',
  b:ra(76,24,28,['zzzzzz','zzoozz','zoooo z'.replace(' ',''),'zzzzzz'].map(function(r){return r.slice(0,6)}),{z:'#4f9a6a',o:'#f6ead0'})+[[2,1,1],[3,1,2],[1,2,1],[2,2,0],[3,2,1],[4,2,2]].map(function(c){return c[2]?fe(76,24,28,c[0],c[1],c[2],['','#1f5fbf','#1f7a3d'][c[2]]):''}).join('')+sc(160,158,'grün ist noch zu')},
 {t:'Die Zahlen sagen es dir',x:'Eine Zahl verrät, wie viele Minen in den <b>acht Feldern drumherum</b> liegen. Hier hat die 1 nur noch ein verdecktes Feld neben sich: Dort liegt die Mine.',
  b:ra(112,32,32,['ooz','o1o','ooo'],{z:'#4f9a6a',o:'#f6ead0','1':'#f2cf7d'})+fe(112,32,32,1,1,1,'#1f5fbf')+M.li('M183 62V38','#4a2b16',3)+M.pfad('M184 37L204 43L184 51Z',R)+pf(250,50,214,50)+tx(160,156,'nur hier kann sie liegen',14)},
 {t:'Fähnchen setzen',x:'Halte ein Feld <b>gedrückt</b>, um ein Fähnchen zu setzen, oder schalte unten um. Raten musst du nie: Jedes Feld lässt sich durch Nachdenken lösen. Tippst du auf eine Zahl, deren Fähnchen schon alle stehen, geht der Rest von selbst auf.',
  b:M.re(66,52,60,60,8,'#4f9a6a')+M.li('M90 100V64','#4a2b16',4)+M.pfad('M91 63L116 71L91 82Z',R)+tx(96,138,'gedrückt halten',13)+M.re(194,52,60,60,8,'#f6ead0')+tx(224,94,2,34,'#1f7a3d')+tx(224,138,'antippen',13)}],
'bilder.html':[
 {t:'Male nach Zahlen',x:'Die Zahlen am Rand sagen, wie viele Felder in dieser Zeile oder Spalte <b>am Stück</b> gefüllt sind. Hast du alles richtig, erscheint ein Bild.',
  b:ra(120,50,24,['.#.#.','#####','#####','.###.','..#..'],{'#':'#26345a'})+['1 1','5','5','3','1'].map(function(n,i){return tx(98,67+i*24,n,14,'#ffeccb')}).join('')+['2','4','4','4','2'].map(function(n,i){return tx(132+i*24,40,n,14,'#ffeccb')}).join('')},
 {t:'Mehrere Zahlen',x:'Stehen zwei Zahlen da, liegt zwischen den Gruppen <b>mindestens ein leeres Feld</b>. 2 und 1 heißt: zwei volle, Lücke, ein volles.',
  b:tx(56,76,'2 1',22,'#ffeccb')+ra(92,54,34,['##.#.'],{'#':'#26345a'})+tx(160,122,'passt',14,'#8fe0b4')+ja(122,117)+tx(160,152,'Reihenfolge bleibt immer gleich',13)},
 {t:'Der beste Anfang',x:'Such große Zahlen. In zehn Feldern müssen acht volle die <b>Mitte immer</b> treffen, egal wo sie anfangen. Felder, die sicher leer sind, markierst du mit <b>Leer</b>. Mit dem Finger kannst du auch ziehen.',
  b:ra(40,34,24,['########..'],{'#':'#8796bd'})+ra(40,76,24,['..########'],{'#':'#8796bd'})+ra(40,124,24,['..######..'],{'#':'#26345a'})+tx(22,51,8,16,'#ffeccb')+tx(22,93,8,16,'#ffeccb')+tx(160,169,'sicher voll',13,'#ffd766')}],
'roehren.html':[
 {t:'Farben sortieren',x:'Gieße so lange um, bis in jeder Röhre nur noch <b>eine Farbe</b> steckt. Tippe erst auf die Röhre, aus der du gießt, dann auf das Ziel.',
  b:rohr(50,40,'rbrb')+rohr(100,40,'brbr')+pf(128,92,172,92)+rohr(205,40,'rrrr',1)+rohr(255,40,'bbbb',1)},
 {t:'Was erlaubt ist',x:'Du darfst nur auf die <b>gleiche Farbe</b> gießen oder in eine <b>leere</b> Röhre. Liegen oben mehrere gleiche Schichten, fließen sie zusammen.',
  b:rohr(50,42,'gr')+rohr(104,42,'br')+bo(50,38,104,38,24)+ja(77,160)+rohr(216,42,'gr')+rohr(270,42,'yb')+bo(216,38,270,38,24,'#ff8a8f')+ne(243,160)},
 {t:'Festgefahren?',x:'Nimm Züge <b>zurück</b>, lass dir mit <b>Tipp</b> den nächsten Zug zeigen oder hol dir einmal eine <b>Röhre dazu</b>. Jedes Level ist lösbar und wird nach und nach schwerer.',
  b:rohr(90,40,'gbyr')+rohr(146,40,'rygb')+rohr(202,40,'')+M.ci(232,48,13,G)+M.li('M232 42V54M226 48H238','#2a1a00',3.5)}]
};
});
