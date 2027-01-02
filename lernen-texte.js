/* Erklärungen zu allen Spielen. Jede steht hinter einem get und wird erst gezeichnet, wenn ihr Spiel sie braucht. t Überschrift, x Text, b Bild (320 x 180, gezeichnet mit den Helfern aus lernen.js) */
Lernen.buch(function(M){
var k=M.karte,bl=M.blatt,tx=M.tx,pf=M.pfeil,bo=M.bogen,ra=M.raster,fe=M.feld,ja=M.ja,ne=M.nein,sc=M.schild,st=M.stein,T=M.T,R=M.R,G=M.G;
/* Zahlenkachel */
function kach(x,y,g,n,f,c){return M.re(x,y+2,g,g,g*.16,'#0005')+M.re(x,y,g,g,g*.16,f)+tx(x+g/2,y+g*.67,n,n>99?g*.38:g*.5,c||'#fff')}
function bu(x,y,w,f){return w.split('').map(function(c,i){var q=f[i];return M.re(x+i*40,y+3,36,36,7,'#0005')+M.re(x+i*40,y,36,36,7,['#6c5a5c','#eeb02c','#21935a','#fff4dd'][q])+tx(x+i*40+18,y+25,c,20,q===1?'#3d2200':q===3?'#22304f':'#fff')}).join('')}
function rohr(x,y,l,voll){var F={r:M.ROT,b:M.BLAU,g:M.GRUEN,y:M.GELB};return M.re(x-15,y,30,104,13,'#ffffff1f','stroke="#ffffff70" stroke-width="2"')+l.split('').map(function(c,i){return M.pfad(i?'M'+(x-13)+' '+(y+78-i*24)+'h26v25h-26Z':'M'+(x-13)+' '+(y+78)+'h26v12a12 12 0 0 1 -26 0Z',F[c])}).join('')+(voll?M.re(x-11,y-9,22,13,4,'#c08a48'):'')}
/* Bausteine der neuen Rätsel */
function ki(x,y,g){return M.re(x,y+2,g,g,5,'#0005')+M.re(x,y,g,g,5,'#d3934f')+M.li('M'+(x+6)+' '+(y+g-6)+'L'+(x+g-6)+' '+(y+6),'#8a5524',5)+M.re(x+2,y+2,g-4,g-4,4,'none','stroke="#ffe0ae" stroke-width="2"')}
function au(x,y,b,h,f){var q=b>h;return M.re(x,y+2,b,h,7,'#0005')+M.re(x,y,b,h,7,f)+(q?M.re(x+b*.3,y+3,b*.38,h-6,3,'#ffffff40')+M.re(x+b*.68,y+3,b*.1,h-6,2,'#d8efff'):M.re(x+3,y+h*.3,b-6,h*.38,3,'#ffffff40')+M.re(x+3,y+h*.22,b-6,h*.1,2,'#d8efff'))}
function eis(x,y,g,b,h){for(var s=M.re(x-7,y-7,b*g+14,h*g+14,10,'#fff'),i=0;i<b*h;i++)s+=M.re(x+i%b*g+.5,y+(i/b|0)*g+.5,g-1,g-1,2,(i+(i/b|0))%2?'#bfe6fa':'#cdeefd');return s}
function pi(x,y){return M.g(x,y,0,M.pfad('M0 -16C10 -16 12 -4 12 6S6 16 0 16S-12 16 -12 6S-10 -16 0 -16Z','#26304f')+M.pfad('M0 -8C7 -8 8 2 8 7S4 14 0 14S-8 12 -8 7S-7 -8 0 -8Z','#fff')+M.ci(-4,-7,1.800,T)+M.ci(4,-7,1.800,T)+M.pfad('M-4 -4H4L0 1Z','#f5a01f')+M.li('M-10 2Q0 6 10 2',M.ROT,3.500))}
function fe2(x,y){return M.pfad('M'+x+' '+(y+34)+'C'+x+' '+(y+14)+' '+(x+6)+' '+(y+4)+' '+(x+18)+' '+(y+3)+'S'+(x+36)+' '+(y+16)+' '+(x+36)+' '+(y+34)+'Z','#54729c')+M.pfad('M'+(x+6)+' '+(y+15)+'Q'+(x+10)+' '+(y+4)+' '+(x+18)+' '+(y+3)+'T'+(x+31)+' '+(y+15)+'L'+(x+24)+' '+(y+12)+'L'+(x+18)+' '+(y+17)+'L'+(x+12)+' '+(y+12)+'Z','#fff')}
function fi(x,y){return M.pfad('M'+(x+4)+' '+y+'q12 -12 24 0q-12 12 -24 0Z',M.ORANGE)+M.pfad('M'+(x+26)+' '+y+'l10 -7v14Z',M.ORANGE)+M.ci(x+11,y-2,1.700,T)}
function li(d){return M.li(d,'#fff',3,'stroke-dasharray="2 8"')}
function kr(x,y){return M.g(x,y,0,M.pfad('M-12 9L-15 -7L-7 0L0 -12L7 0L15 -7L12 9Z',G,'stroke="#7a4a08" stroke-width="1.600" stroke-linejoin="round"')+M.ci(0,-12,2.600,G,'stroke="#7a4a08" stroke-width="1"'))}
function so(x,y,s){return s?M.g(x,y,0,[0,45,90,135,180,225,270,315].map(function(a){return'<path d="M-3 -10L0 -15.500L3 -10Z" fill="#f08a1c" transform="rotate('+a+')"/>'}).join('')+M.ci(0,0,9.500,'#f5b81f')):M.pfad('M'+(x+3)+' '+(y-13)+'A13 13 0 1 0 '+(x+12)+' '+(y+7)+'A11 11 0 0 1 '+(x+3)+' '+(y-13)+'Z','#3a63c8')}
function zei(x,y,t){return M.ci(x,y,10,'#fff','stroke="#7a4516" stroke-width="2"')+tx(x,y+5.500,t,16,T)}
function ins(x,y,n){return M.ci(x,y+3,18,'#0a3f6377')+M.ci(x,y,18,'#fffaf0')+M.ci(x,y,15,'#f2d9a0')+tx(x,y+7,n,20,T)}
function ba(x,y){return M.re(x-3,y+6,6,11,1,'#7a4516')+M.ci(x,y-4,13,'#2b8a4b')+M.ci(x-4,y-8,5,'#5fc47a')}
function ze(x,y){return M.pfad('M'+x+' '+(y-14)+'L'+(x+16)+' '+(y+13)+'H'+(x-16)+'Z','#f07a22')+M.pfad('M'+x+' '+(y-4)+'L'+(x+7)+' '+(y+13)+'H'+(x-7)+'Z','#5a2208')}
function du(x,y,g,b,h){for(var s=M.re(x-6,y-6,b*g+12,h*g+12,9,M.HOLZ)+M.re(x,y,b*g,h*g,2,'#241d2e'),i=0;i<b*h;i++)s+=M.re(x+i%b*g+1.500,y+(i/b|0)*g+1.500,g-3,g-3,5,'#3a3145');return s}
function fa(d,f,a,b,c,e){return M.li(d,f,10)+M.ci(a,b,11,f)+M.ci(c,e,11,f)+M.ci(a-3,b-4,3,'#ffffff90')+M.ci(c-3,e-4,3,'#ffffff90')}
function ro(d,w){return M.li(d,'#2b3246',20,'style="stroke-linecap:butt"')+M.li(d,'#9aa6bf',15,'style="stroke-linecap:butt"')+M.li(d,w?'#2f9fee':'#333b50',9,'style="stroke-linecap:butt"')}
function bl2(x,y){return M.ci(x,y,13,'#7a4516')+[0,72,144,216,288].map(function(a){return'<ellipse cx="'+x+'" cy="'+(y-6)+'" rx="4" ry="5.500" fill="#ff7fb2" transform="rotate('+a+' '+x+' '+y+')"/>'}).join('')+M.ci(x,y,4,G)}
function hz(a,b,c,d){return M.li('M'+a+' '+(b+2)+'L'+c+' '+(d+2),'#0005',5)+M.li('M'+a+' '+b+'L'+c+' '+d,'#f0cd92',5)+M.ci(a,b,4,'#e0303f')}
/* Ziffer aus Hölzern: an = gelegte Striche, der Rest gestrichelt. 0 oben, 1 links oben, 2 Mitte, 3 unten, 4 links unten, 5 rechts unten, 6 rechts oben */
function zi(x,y,an){return[[6,0,42,0],[0,8,0,46],[6,54,42,54],[6,108,42,108],[0,62,0,100],[48,62,48,100],[48,8,48,46]].map(function(l,i){return an.indexOf(i)>=0?hz(x+l[0],y+l[1],x+l[2],y+l[3]):M.li('M'+(x+l[0])+' '+(y+l[1])+'L'+(x+l[2])+' '+(y+l[3]),'#ffffff70',3,'stroke-dasharray="3 7"')}).join('')}
function la(x,y,r,k){return M.re(x-6,y-6,108,108,14,'#141826')+r.map(function(z,j){return z.split('').map(function(c,i){return M.re(x+i*33,y+j*33,30,30,8,c==='1'?'#ffd257':'#39415a',k&&i===1&&j===1?'stroke="'+M.ROT+'" stroke-width="3.500"':'')+(c==='1'?M.re(x+i*33+4,y+j*33+3,22,9,5,'#ffffff90'):'')}).join('')}).join('')}
function ku(x,y,f){return M.ci(x,y+2,15,'#0005')+M.ci(x,y,15,f)+M.ci(x-4,y-5,4,'#ffffff90')}
function hi(x,y,t){return t.split('').map(function(c,i){var u=x+i%2*16-8,v=y+(i/2|0)*16-8;return c==='a'?M.ci(u,v,6,'#35c478'):c==='b'?M.ci(u,v,4.500,'#fff3d6','stroke="#e0a526" stroke-width="3"'):M.ci(u,v,6,'#0006')}).join('')}
function bs(x,y,g,z,w){return ra(x,y,g,z,{},{a:'#fbf3e1'})+w.map(function(q){return M.li('M'+(x+q[0]*g+g/2)+' '+(y+q[1]*g+g/2)+'L'+(x+q[2]*g+g/2)+' '+(y+q[3]*g+g/2),q[4],27,'opacity=".8"')}).join('')+z.map(function(r,j){return r.split('').map(function(c,i){return fe(x,y,g,i,j,c)}).join('')}).join('')}
var SU=['53..7....','6..195...','.98....6.'];
return{
get 'kisten.html'(){return[
 {t:'Schieben, nicht ziehen',x:'Lauf gegen eine Kiste, dann schiebst du sie ein Feld weiter. <b>Ziehen geht nicht</b>, und zwei Kisten auf einmal auch nicht. Ziel ist, dass auf jedem roten Kreis eine Kiste steht.',
  b:ra(64,46,48,['....','....'],{})+M.g(88,68,0,M.ci(0,-7,10,'#f2c39b')+M.pfad('M-11 -8A11 11 0 0 1 11 -8Z',G)+M.pfad('M-12 18C-12 4 -6 3 0 3S12 4 12 18Z',M.BLAU))+ki(116,50,40)+M.ci(232,70,13,'none','stroke="'+M.ROT+'" stroke-width="4" stroke-dasharray="6 3"')+pf(160,70,206,70)+ki(116,98,40)+ki(164,98,40)+ne(88,118)+tx(160,168,'eine ja, zwei nein',13)},
 {t:'Pass auf die Ecken auf',x:'Eine Kiste in der <b>Ecke</b> bekommst du nie wieder heraus. Überleg also erst, wo sie hinsoll. Hast du dich verschoben, geh einfach <b>zurück</b>.',
  b:ra(86,30,38,['####','#...','#...'],{'#':'#5d6478'})+ki(127,71,32)+ne(160,86)+M.ci(219,125,11,'none','stroke="'+M.ROT+'" stroke-width="4" stroke-dasharray="6 3"')+sc(160,166,'hier klemmt sie fest')},
 {t:'So läufst du',x:'<b>Wisch</b> in eine Richtung, oder bleib mit dem Finger drauf und zieh weiter. Tippst du auf ein freies Feld, läuft die Figur von selbst hin.',
  b:pf(160,80,160,34)+pf(160,100,160,146)+pf(150,90,96,90)+pf(170,90,224,90)+M.ci(160,90,17,'#fff3','stroke="#fff" stroke-width="3"')}]},
get 'parken.html'(){return[
 {t:'Das rote Auto muss raus',x:'Rechts ist die Ausfahrt. Schieb die anderen Autos aus dem Weg, bis das <b>rote</b> freie Bahn hat.',
  b:ra(78,18,24,['......','......','......','......','......','......'],{})+au(80,68,44,20,M.ROT)+au(152,44,20,68,G)+au(104,116,44,20,M.BLAU)+M.re(221,66,10,24,0,'#fbf3e1')+pf(232,78,272,78)},
 {t:'Nur vor und zurück',x:'Jedes Auto fährt nur <b>in seiner Richtung</b>. Querstehende Autos gehen hoch und runter, liegende nach links und rechts. Überspringen geht nicht. Zieh sie einfach mit dem Finger.',
  b:au(54,76,84,38,M.GRUEN)+pf(46,95,20,95)+pf(146,95,172,95)+au(220,52,38,84,M.BLAU)+pf(239,44,239,18)+pf(239,144,239,170)}]},
get 'eisweg.html'(){return[
 {t:'Einmal los, kein Halten',x:'Wisch, und der Pinguin rutscht los. Er hält erst an, wenn ihn ein <b>Fels</b> oder der <b>Rand</b> stoppt. Bring ihn ins Eisloch.',
  b:eis(52,38,36,6,3)+pi(70,92)+fe2(232-18,92-18)+li('M92 92H188')+pf(150,92,196,92)+M.ci(106,56,13,'#1b6fc0','stroke="#fff" stroke-width="3"')},
 {t:'Fische und Schnee',x:'Liegen <b>Fische</b> auf dem Eis, ist das Loch zugenagelt, bis du alle hast. Einsammeln geht im Vorbeirutschen. Im <b>Schnee</b> bleibt der Pinguin stecken, das kann auch helfen.',
  b:eis(34,58,48,2,1)+fi(82,82)+pi(56,82)+eis(184,58,48,2,1)+M.ci(208,82,15,'#fff')+M.ci(198,86,10,'#eef7ff')+M.ci(218,87,11,'#eef7ff')+pi(258,82)+tx(82,134,'einsammeln',14)+tx(232,134,'hält dich an',14)},
 {t:'Rückwärts denken hilft',x:'Frag dich: Von welchem Feld aus rutsche ich genau ins Loch? Und wie komme ich dorthin? Übers Loch <b>hinwegrutschen</b> kannst du nicht, du fällst immer hinein.',
  b:eis(88,26,36,4,3)+M.ci(214,44,13,'#1b6fc0','stroke="#fff" stroke-width="3"')+pf(214,116,214,64)+pf(118,116,190,116)+pi(106,116)+sc(160,162,'erst das Ende, dann der Anfang')}]},
get 'schieben.html'(){return[
 {t:'Immer in die Lücke',x:'Tippe auf eine Kachel neben der <b>Lücke</b>, dann rutscht sie hinein. Tippst du weiter weg in derselben Reihe, schieben sich gleich mehrere.',
  b:M.re(92,22,136,136,14,M.HOLZ)+[1,2,3,4,5,6,7,8].map(function(n,i){var k=n===8?8:i;return kach(98+k%3*43,28+(k/3|0)*43,39,n,i%2?'#fbf3e1':M.ROT,i%2?'#3a1c0c':'#fff')}).join('')+pf(180,134,146,134)},
 {t:'Zahlen oder ein Bild',x:'Fertig bist du, wenn die Zahlen von links oben der Reihe nach stehen. In manchen Leveln entsteht dabei ein <b>Bild</b>. Unter <b>Vorlage</b> siehst du, wie es aussehen soll.',
  b:[1,2,3,4,5,6,7,8].map(function(n,i){return kach(46+i%3*36,36+(i/3|0)*36,33,n,'#fbf3e1','#3a1c0c')}).join('')+ja(138,126)+M.re(194,36,92,104,8,'#58a9ee')+M.ci(266,58,11,G)+M.pfad('M194 132V110L222 76L248 108L262 92L286 118V132A8 8 0 0 1 278 140H202A8 8 0 0 1 194 132Z',M.GRUEN)+tx(240,162,'Vorlage',13)},
 {t:'Ein guter Weg',x:'Mach zuerst die <b>oberste Reihe</b> fertig und fass sie dann nicht mehr an. Danach die nächste. Am Ende bleibt nur ein kleines Stück übrig, das du im Kreis drehst.',
  b:M.re(92,26,136,126,12,M.HOLZ)+M.re(98,32,124,36,6,G)+tx(160,56,'1. zuerst oben',14,'#2a1a00')+M.re(98,72,124,36,6,'#f6dd8c')+tx(160,96,'2. dann die Mitte',14,'#2a1a00')+M.re(98,112,124,34,6,'#fbf3e1')+tx(160,134,'3. zuletzt unten',14,'#2a1a00')}]},
get 'pfeile.html'(){return[
 {t:'Freie Bahn?',x:'Tippe einen Pfeil an, dann zischt er in seine Richtung vom Feld. Das klappt nur, wenn vor der Spitze <b>bis zum Rand nichts im Weg</b> ist.',
  b:M.re(40,30,240,112,10,M.HOLZ)+M.re(46,36,228,100,4,'#fbf3e1')+pf(70,62,130,62,M.ROT)+M.li('M140 62H268',M.ROT,2,'stroke-dasharray="2 8"')+ja(256,62)+pf(70,110,130,110,M.BLAU)+pf(190,126,190,86,M.GRUEN)+ne(160,110)},
 {t:'Drei Herzen',x:'Tippst du einen Pfeil an, der noch blockiert ist, verlierst du ein <b>Herz</b>. Nach drei Fehlern geht es von vorn los. Schau also erst, welcher Pfeil den anderen Platz macht.',
  b:[0,1,2].map(function(i){return M.z('h',112+i*48,84,38,i<2?'#ff5a6c':'#ffffff2e')}).join('')+sc(160,140,'erst schauen, dann tippen')}]},
get 'koenigin.html'(){return[
 {t:'Eine Krone überall',x:'In jeder <b>Zeile</b>, jeder <b>Spalte</b> und jeder <b>Farbe</b> steht genau eine Krone.',
  b:ra(88,18,36,['aabb','cabb','ccbd','cddd'],{a:'#f2a9a4',b:'#a9c9f2',c:'#f6dd8c',d:'#a8d8ae'})+kr(142,36)+kr(214,72)+kr(106,108)+kr(178,144)},
 {t:'Abstand halten',x:'Zwei Kronen dürfen sich <b>nicht berühren</b>, auch nicht über Eck. Steht eine, sind alle acht Felder drumherum tabu.',
  b:ra(100,26,40,['xxx','xox','xxx'],{x:'#f2a9a4',o:'#fbf3e1'})+kr(160,86)+[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]].map(function(p){return M.li('M'+(114+p[0]*40)+' '+(40+p[1]*40)+'l12 12m0 -12l-12 12','#7a1420',3)}).join('')},
 {t:'So setzt du',x:'Einmal tippen macht ein <b>Kreuz</b> für „hier nicht“, noch einmal eine <b>Krone</b>. Mit dem Finger ziehst du viele Kreuze auf einmal. Fang mit der kleinsten Farbe an.',
  b:ra(40,62,52,['.'],{})+pf(102,88,130,88)+ra(138,62,52,['.'],{})+M.li('M154 78l20 20m0 -20l-20 20','#3a2413',4)+pf(200,88,228,88)+ra(236,62,52,['.'],{})+kr(262,88)}]},
get 'sonne.html'(){return[
 {t:'Gleich viele von beiden',x:'In jeder Zeile und jeder Spalte stehen <b>gleich viele</b> Sonnen und Monde. Tippe auf ein Feld: einmal Sonne, zweimal Mond, dreimal wieder leer.',
  b:ra(52,62,36,['......'],{})+[1,0,1,0,0,1].map(function(s,i){return so(70+i*36,80,s)}).join('')+tx(160,132,'3 Sonnen, 3 Monde',15)+ja(252,127)},
 {t:'Nie drei am Stück',x:'Zwei gleiche nebeneinander sind in Ordnung, <b>drei</b> nicht. Siehst du also zwei Sonnen, muss daneben ein Mond hin.',
  b:ra(52,34,36,['...'],{})+[1,1,1].map(function(s,i){return so(70+i*36,52,s)}).join('')+ne(188,52)+ra(52,100,36,['....'],{})+[0,1,1,0].map(function(s,i){return so(70+i*36,118,s)}).join('')+ja(224,118)},
 {t:'Die kleinen Zeichen',x:'Steht zwischen zwei Feldern ein <b>=</b>, sind beide gleich. Bei einem <b>×</b> sind sie verschieden.',
  b:ra(48,66,46,['..'],{})+so(71,89,1)+so(117,89,1)+zei(94,89,'=')+ra(180,66,46,['..'],{})+so(203,89,1)+so(249,89,0)+zei(226,89,'×')+tx(94,142,'gleich',14)+tx(226,142,'verschieden',14)}]},
get 'bruecken.html'(){return[
 {t:'Brücken bauen',x:'Zieh mit dem Finger von Insel zu Insel. Die Zahl sagt, wie viele Brücken dort <b>genau</b> ankommen. Zwischen zwei Inseln gehen höchstens <b>zwei</b>.',
  b:M.re(40,24,240,132,16,'#1f86b3')+M.li('M86 54H234M86 62H234M82 58V124',M.ELF,4)+ins(82,58,3)+ins(238,58,2)+ins(82,126,1)},
 {t:'Nur gerade, nie gekreuzt',x:'Brücken laufen <b>waagerecht oder senkrecht</b> und dürfen sich nicht kreuzen. Ziehst oder tippst du noch einmal, wird daraus eine doppelte, beim dritten Mal ist sie weg.',
  b:M.re(40,24,240,132,16,'#1f86b3')+M.li('M82 90H238',M.ELF,4)+M.li('M160 50V130','#ff8a8f',4,'stroke-dasharray="4 8"')+ins(82,90,1)+ins(238,90,2)+ins(160,48,2)+ins(160,132,1)+ne(160,90)},
 {t:'Alles hängt zusammen',x:'Am Ende kommst du von jeder Insel zu <b>jeder anderen</b>. Fang bei Inseln an, die kaum Auswahl haben: Eine 4 in der Ecke braucht beide Nachbarn doppelt.',
  b:M.re(40,24,240,132,16,'#1f86b3')+M.li('M82 51H238M82 59H238M78 55V126M86 55V126',M.ELF,4)+ins(82,55,4)+ins(238,55,2)+ins(82,126,2)+sc(206,118,'Ecke mit 4')}]},
get 'zelte.html'(){return[
 {t:'Jeder Baum bekommt ein Zelt',x:'Das Zelt steht <b>direkt neben</b> seinem Baum: oben, unten, links oder rechts, nicht über Eck. Jeder Baum hat sein eigenes.',
  b:ra(100,26,40,['.b.','b.b','.b.'],{'.':'#8fce7f',b:'#cdeeb0'})+ba(160,86)+ze(200,86)+pf(214,150,202,112)+sc(222,162,'hier zum Beispiel')},
 {t:'Zelte halten Abstand',x:'Zwei Zelte berühren sich nie, <b>auch nicht über Eck</b>. Die Zahl am Rand sagt, wie viele Zelte in dieser Zeile oder Spalte stehen.',
  b:ra(118,46,40,['....','....'],{'.':'#8fce7f'})+ze(138,66)+ze(178,106)+ne(158,86)+ze(258,66)+tx(96,73,'2',22,'#ffeccb')+tx(96,113,'1',22,'#ffeccb')},
 {t:'So setzt du',x:'Einmal tippen heißt <b>Wiese</b>, also kein Zelt. Noch einmal tippen stellt ein <b>Zelt</b> auf. Wiese kannst du mit dem Finger ziehen. Fang mit den Nullen am Rand an.',
  b:ra(40,62,52,['.'],{'.':'#8fce7f'})+pf(102,88,130,88)+ra(138,62,52,['.'],{'.':'#d9efb6'})+M.ci(164,88,6,'#4f9a4a')+pf(200,88,228,88)+ra(236,62,52,['.'],{'.':'#8fce7f'})+ze(262,88)}]},
get 'rechnen.html'(){return[
 {t:'Wie Sudoku, nur mit Rechnen',x:'In jeder <b>Zeile</b> und jeder <b>Spalte</b> kommt jede Zahl genau einmal vor. Bei vier Feldern sind das 1 bis 4.',
  b:ra(88,18,36,['....','ssss','....','....'],{s:'#f6dfa8'})+[[1,2,3,4],[3,4,1,2],[4,3,2,1],[2,1,4,3]].map(function(r,y){return r.map(function(n,x){return fe(88,18,36,x,y,n,y===1?R:T)}).join('')}).join('')},
 {t:'Die Gruppen',x:'Dick umrandete Felder gehören zusammen. Oben links steht das <b>Ergebnis</b> und die Rechenart. <b>6+</b> heißt: Zusammengezählt kommt 6 heraus. Bei Minus und Geteilt fängst du mit der größeren Zahl an.',
  b:ra(36,56,52,['..'],{})+M.li('M36 56H140V108H36Z',T,4)+tx(50,72,'6+',13,'#7a4516')+fe(36,62,52,0,0,2)+fe(36,62,52,1,0,4)+tx(88,138,'2 + 4 = 6',16)+ra(184,56,52,['..'],{})+M.li('M184 56H288V108H184Z',T,4)+tx(198,72,'3:',13,'#7a4516')+fe(184,62,52,0,0,1)+fe(184,62,52,1,0,3)+tx(236,138,'3 : 1 = 3',16)},
 {t:'Womit anfangen?',x:'Ein Feld ganz allein verrät seine Zahl sofort. Danach helfen Gruppen mit wenig Möglichkeiten: <b>2×</b> geht nur mit 1 und 2. Merk dir mögliche Zahlen als <b>Notizen</b>.',
  b:ra(52,52,60,['.'],{})+M.li('M52 52H112V112H52Z',T,4)+tx(64,70,'4',13,'#7a4516')+fe(52,58,60,0,0,4)+tx(82,142,'geschenkt',14)+ra(168,52,50,['..'],{})+M.li('M168 52H268V102H168Z',T,4)+tx(182,68,'2×',13,'#7a4516')+tx(193,90,'1 2',15,'#6b5636')+tx(243,90,'1 2',15,'#6b5636')+tx(218,142,'nur 1 und 2',14)}]},
get 'flaechen.html'(){return[
 {t:'Lauter Rechtecke',x:'Teil das ganze Feld in Rechtecke auf. In jedem steht <b>genau eine Zahl</b>, und die sagt, aus wie vielen Feldern es besteht.',
  b:ra(88,18,36,['aabb','aabb','aacc','dddd'],{a:'#f6dd8c',b:'#a9c9f2',c:'#f2a9a4',d:'#a8d8ae'})+fe(88,18,36,0,1,6)+fe(88,18,36,3,0,4)+fe(88,18,36,2,2,2)+fe(88,18,36,1,3,4)},
 {t:'Aufziehen mit dem Finger',x:'Setz den Finger in eine Ecke und <b>zieh</b> bis zur gegenüberliegenden. Tippst du ein fertiges Rechteck an, verschwindet es wieder.',
  b:ra(88,26,36,['aaa.','aaa.','....'],{a:'#a9c9f2'})+fe(88,26,36,1,0,6)+pf(98,36,184,86,M.ROT)+M.ci(98,36,7,M.ROT)+sc(160,158,'3 mal 2 sind 6 Felder')},
 {t:'Guter Anfang',x:'Große Zahlen am Rand haben oft nur <b>einen einzigen Platz</b>. Und ein Feld, das nur von einer Zahl erreicht wird, gehört sicher zu ihr.',
  b:ra(70,46,36,['aaaaa','.....'],{a:'#f6dd8c'})+fe(70,46,36,2,0,5)+sc(160,148,'die 5 passt nur quer')}]},
get 'faeden.html'(){return[
 {t:'Gleiche verbinden',x:'Zieh von einem Punkt zum <b>gleichfarbigen</b>. Die Fäden laufen waagerecht und senkrecht und dürfen sich <b>nicht kreuzen</b>.',
  b:du(88,18,36,4,4)+fa('M106 36H214V72',M.ROT,106,36,214,72)+fa('M106 72H178V108H142',M.BLAU,106,72,142,108)+fa('M106 108V144H214V108',M.GELB,106,108,214,108)},
 {t:'Kein Feld bleibt leer',x:'Verbinden allein reicht nicht: Am Ende muss <b>jedes Feld</b> belegt sein. Bleibt etwas frei, mach einen Umweg.',
  b:du(34,46,36,3,2)+fa('M52 64H124',M.GRUEN,52,64,124,64)+ne(88,142)+du(178,46,36,3,2)+fa('M196 64V100H232V64H268V100',M.GRUEN,196,64,268,100)+ja(232,142)},
 {t:'Ändern geht immer',x:'Ziehst du durch einen anderen Faden, wird der <b>abgeschnitten</b>. Tipp: Fäden, deren Punkte am Rand liegen, laufen oft am Rand entlang.',
  b:du(88,36,36,4,3)+fa('M106 54H142',M.BLAU,106,54,106,54)+M.li('M178 54H214',M.BLAU,10,'opacity=".3"')+fa('M160 54V126',M.ORANGE,160,54,160,126)}]},
get 'leitung.html'(){return[
 {t:'Dreh die Rohre',x:'Tippe auf ein Rohr, dann dreht es sich ein Stück. Vom roten <b>Hahn</b> aus muss das Wasser zu <b>jeder Blume</b> kommen.',
  b:ra(70,62,60,['...'],{'.':'#e9dcc0'})+ro('M70 92H190',1)+ro('M220 62V92',0)+M.ci(100,92,15,M.ROT)+M.li('M92 92h16m-8 -8v16','#fff',4)+bl2(220,112,0)+M.li('M244 66A34 34 0 0 1 250 108',G,4)+M.pfad('M242 104L251 118L258 102Z',G)},
 {t:'Alles gehört dazu',x:'Kein Rohr bleibt übrig und keines läuft ins Leere. Rohre am <b>Rand</b> sind ein guter Anfang, denn nach draußen darf nichts zeigen.',
  b:ra(100,40,60,['..'],{'.':'#e9dcc0'})+ro('M100 70H130',1)+ro('M130 70Q130 70 130 100',1)+ro('M190 40V70H220',0)+ne(190,34)+sc(160,136,'zeigt nach draußen, also falsch')},
 {t:'Feststellen',x:'Bist du dir bei einem Rohr sicher, halt es <b>gedrückt</b>. Dann sitzt es fest und dreht sich nicht mehr aus Versehen.',
  b:ra(128,44,64,['.'],{'.':'#e9dcc0'})+ro('M128 76H192',1)+M.ci(192,44,13,G)+M.re(186,42,12,9,2,T)+M.li('M188.500 42V39a3.500 3.500 0 0 1 7 0V42',T,2)+sc(160,142,'gedrückt halten')}]},
get 'strich.html'(){return[
 {t:'Ein einziger Strich',x:'Fang bei der <b>1</b> an und zieh den Strich der Reihe nach durch alle Zahlen. Er muss dabei durch <b>jedes Feld</b> genau einmal.',
  b:ra(100,26,40,['...','...','...'],{})+M.li('M120 46H200V86H120V126H200',M.ROT,16)+[[120,46,1],[200,86,2],[200,126,3]].map(function(p){return M.ci(p[0],p[1],12,T)+tx(p[0],p[1]+5,p[2],15)}).join('')},
 {t:'Wände sperren',x:'Durch eine <b>dicke Linie</b> kommst du nicht. Zieh einfach rückwärts oder tippe auf den Strich, um ein Stück davon wegzunehmen.',
  b:ra(100,46,40,['...','...'],{})+M.li('M140 46V86',T,6)+M.li('M120 66V106H160V66H200',M.ROT,16)+M.ci(120,66,12,T)+tx(120,71,1,15)},
 {t:'Denk an die Ecken',x:'Ein Feld in der <b>Ecke</b> hat nur zwei Nachbarn. Der Strich muss zu einem hinein und zum anderen hinaus, außer er fängt oder hört dort auf.',
  b:ra(100,16,40,['x..','...','...'],{x:'#f6dd8c'})+M.li('M120 90V36H176',M.ROT,16)+sc(160,163,'hier geht es nur so')}]},
get 'hoelzer.html'(){return[
 {t:'Mach die Rechnung richtig',x:'Die Rechnung stimmt nicht. Oben rechts steht, ob du Hölzer <b>umlegen</b>, <b>wegnehmen</b> oder <b>dazulegen</b> sollst und wie viele.',
  b:M.re(34,36,252,96,12,M.HOLZ)+M.re(41,43,238,82,6,'#1f5040')+hz(66,58,66,82)+hz(66,92,66,116)+hz(88,87,112,87)+hz(100,75,100,99)+hz(134,58,134,82)+hz(134,92,134,116)+hz(158,79,182,79)+hz(158,95,182,95)+hz(210,58,234,58)+hz(238,60,238,82)+hz(210,87,234,87)+hz(238,92,238,114)+hz(210,118,234,118)},
 {t:'Umlegen in zwei Schritten',x:'Tippe erst auf das <b>Holz</b>, das du bewegen willst, dann auf eine <b>gestrichelte Lücke</b>. Aus der 6 wird so eine 9 oder eine 0.',
  b:zi(60,34,[0,1,2,3,4,5])+pf(132,92,176,92)+zi(200,34,[0,1,2,3,5,6])},
 {t:'Auch die Zeichen zählen',x:'Nicht nur Zahlen ändern sich: Nimmst du beim <b>Plus</b> ein Holz weg, wird daraus ein <b>Minus</b>. Genau da liegt oft der Trick.',
  b:hz(62,88,106,88)+hz(84,66,84,110)+pf(138,88,182,88)+hz(214,88,258,88)}]},
get 'lichter.html'(){return[
 {t:'Mach alles dunkel',x:'Tippst du auf eine Lampe, schaltet sie sich um, und die Lampen <b>oben, unten, links und rechts</b> daneben auch. Aus wird an, an wird aus.',
  b:la(34,40,['000','010','000'])+pf(146,90,174,90)+la(186,40,['010','101','010'])},
 {t:'Oft hilft die Reihe darunter',x:'Geh von oben nach unten: Leuchtet oben noch eine Lampe, tippe die <b>direkt darunter</b> an. So wird Reihe für Reihe dunkel. Zweimal dieselbe tippen bringt nichts, das hebt sich auf.',
  b:la(110,22,['010','000','000'],1)+pf(160,38,160,66,M.ROT)+sc(160,158,'hier antippen')}]},
get 'code.html'(){return[
 {t:'Finde die geheime Reihe',x:'Irgendwo ist eine Farbreihe versteckt. Setz eine Reihe aus Farben und drück auf <b>Prüfen</b>. Dann bekommst du einen Hinweis.',
  b:M.re(44,28,232,58,14,'#8a5a33')+[M.ROT,M.BLAU,M.GELB,M.GRUEN].map(function(f,i){return ku(80+i*40,57,f)}).join('')+hi(238,57,'abx0')+tx(160,122,'? ? ? ?',34,G)},
 {t:'Was die Punkte sagen',x:'<b>Grün:</b> Eine Farbe sitzt richtig. <b>Gelber Ring:</b> Eine Farbe kommt vor, aber woanders. <b>Leer:</b> Eine Farbe ist gar nicht dabei. Die Punkte verraten aber nicht, welche gemeint ist.',
  b:M.ci(74,46,11,'#35c478')+M.ci(74,90,8.500,'#fff3d6','stroke="#e0a526" stroke-width="5"')+M.ci(74,134,11,'#0006')+tx(190,51,'Farbe und Platz stimmen',14)+tx(190,95,'Farbe ja, Platz nein',14)+tx(190,139,'kommt nicht vor',14)},
 {t:'Klug fragen',x:'Ändere nicht alles auf einmal. Tauschst du nur <b>eine Farbe</b> aus, siehst du genau, was das bewirkt. Oben steht, ob Farben doppelt vorkommen dürfen.',
  b:[[M.ROT,M.BLAU,M.GELB],[M.ROT,M.BLAU,M.LILA]].map(function(r,j){return M.re(60,26+j*62,200,50,12,'#8a5a33')+r.map(function(f,i){return ku(96+i*40,51+j*62,f)}).join('')+hi(224,51+j*62,j?'aa0':'aaa')}).join('')+sc(160,164,'Gelb war also richtig')}]},
get 'zielzahl.html'(){return[
 {t:'Rechne dich zum Ziel',x:'Oben steht das <b>Ziel</b>. Tippe eine Zahl an, dann ein Rechenzeichen, dann die zweite Zahl. Aus beiden wird eine neue.',
  b:kach(36,62,52,6,M.ROT)+tx(108,97,'×',26)+kach(128,62,52,4,M.BLAU)+pf(192,88,220,88)+kach(232,62,56,24,G,'#2a1a00')+tx(260,146,'neue Zahl',13)},
 {t:'Bis das Ziel dasteht',x:'Mit der neuen Zahl rechnest du weiter. Du musst <b>nicht alle</b> Zahlen benutzen. Geteilt wird nur, wenn es glatt aufgeht, und unter null geht es auch nicht.',
  b:M.re(122,14,76,48,12,'#fbf3e1')+tx(160,47,20,28,T)+kach(56,90,50,24,G,'#2a1a00')+tx(126,123,'−',26)+kach(144,90,50,4,M.GRUEN)+pf(204,115,230,115)+kach(240,90,50,20,M.LILA)+ja(290,92)},
 {t:'Denk vom Ziel aus',x:'Überleg, wie du zum Ziel kommst: 48 ist 6 × 8. Hast du eine 6, brauchst du nur noch eine <b>8</b>. Verrechnet? Geh einfach <b>zurück</b>.',
  b:M.re(118,16,84,50,12,'#fbf3e1')+tx(160,51,48,30,T)+M.li('M144 70L106 96M176 70L214 96',G,4)+kach(78,100,54,6,M.ROT)+tx(160,136,'×',26)+kach(188,100,54,8,'#ffffff30')+M.re(188,100,54,54,9,'none','stroke="'+G+'" stroke-width="3" stroke-dasharray="6 5"')}]},
get 'wortsuche.html'(){return[
 {t:'Wörter aufspüren',x:'Unten steht, welche Wörter versteckt sind. Hast du eins entdeckt, zieh mit dem Finger vom <b>ersten bis zum letzten</b> Buchstaben. Oder tippe beide Enden nacheinander an.',
  b:bs(88,26,36,['KMAR','HUND','ISEL','TOPA'],[[0,1,3,1,M.GELB]])},
 {t:'In alle Richtungen',x:'Am Anfang stehen die Wörter nur waagerecht und senkrecht. Später auch <b>schräg</b> und <b>rückwärts</b>. Ein Buchstabe kann zu zwei Wörtern gehören.',
  b:bs(88,8,34,['BALE','ÄRTO','RUNP','KIES'],[[0,0,0,2,M.GELB],[3,3,1,3,'#8fd0a8']])+sc(160,166,'BÄR und SEI')}]},
get 'sudoku.html'(){return[
 {t:'Jede Zahl nur einmal',x:'Fülle das Gitter mit den Zahlen 1 bis 9. In jeder <b>Zeile</b>, jeder <b>Spalte</b> und jedem <b>Block</b> aus neun Feldern kommt jede Zahl genau einmal vor.',
  b:ra(61,28,22,['zzzzzzzzz','sbbwwwwww','sbbwwwwww','swwwwwwww','swwwwwwww'],{z:'#f2cf7d',s:'#f6dfa8',b:'#cfe3c4',w:'#fbf3e1'})+[3,6].map(function(i){return M.li('M'+(61+i*22)+' 28V138',T,2)}).join('')+M.li('M61 94H259',T,2)+[5,3,0,0,7].map(function(n,i){return n?fe(61,28,22,i,0,n):''}).join('')+fe(61,28,22,0,1,6)+fe(61,28,22,2,2,8)+fe(61,28,22,0,3,8)+fe(61,28,22,0,4,4)+sc(160,163,'Zeile, Spalte, Block')},
 {t:'So findest du eine Zahl',x:'Schau, wo eine Zahl noch hinpasst. Hier fehlen im Block zwei Zahlen, eine davon ist die 4. Oben in der Zeile steht schon eine 4, also bleibt für sie nur <b>ein Feld</b>.',
  b:ra(40,34,34,['www','www','www'],{w:'#fbf3e1'})+fe(40,34,34,0,0,7)+fe(40,34,34,2,0,1)+fe(40,34,34,1,2,9)+fe(40,34,34,2,2,2)+fe(40,34,34,0,1,5)+fe(40,34,34,2,1,3)+fe(40,34,34,0,2,6)+M.re(75,69,32,32,3,'#f3c545')+fe(40,34,34,1,1,4)+M.li('M146 50H254','#ff8a8f',3,'stroke-dasharray="2 8"')+M.re(256,34,32,32,5,'#fbf3e1')+tx(272,58,4,21,T)+tx(215,100,'Die 4 rechts sperrt',13)+tx(215,118,'die obere Zeile',13)+pf(150,86,112,86)},
 {t:'Notizen helfen',x:'Mit <b>Notizen</b> merkst du dir kleine Zahlen, die noch möglich sind. Steckst du fest, zeigt dir <b>Tipp</b> eine sichere Zahl und sagt, warum sie dort hingehört. Falsche Zahlen werden sofort rot.',
  b:M.re(50,40,84,84,10,'#fbf3e1')+['1','','3','','5','','','8',''].map(function(n,i){return tx(64+i%3*28,66+(i/3|0)*26,n,18,'#6b5636')}).join('')+pf(148,82,186,82)+M.re(200,40,84,84,10,'#f3c545')+tx(242,98,5,46,T)+sc(92,148,'Notizen')+sc(242,148,'sicher')}]},
get 'wort.html'(){return[
 {t:'Sechs Versuche, ein Wort',x:'Gesucht ist ein deutsches Wort mit <b>fünf Buchstaben</b>. Tippe ein Wort ein und drück auf Prüfen. Statt scharfem s schreibst du zwei s.',
  b:bu(62,30,'KATZE',[3,3,3,3,3])+[0,1,2,3,4].map(function(i){return M.re(62+i*40,78,36,36,7,'#0004','stroke="#ffffff22"')+M.re(62+i*40,126,36,36,7,'#0003','stroke="#ffffff18"')}).join('')},
 {t:'Die Farben verraten es',x:'<b>Grün:</b> Der Buchstabe stimmt und steht richtig. <b>Gelb:</b> Er kommt vor, aber an anderer Stelle. <b>Grau:</b> Er kommt nicht vor.',
  b:bu(62,26,'KATZE',[0,2,1,0,0])+tx(120,86,'richtig',13,'#8fe0b4')+tx(160,104,'woanders',13,'#ffd766')+tx(240,86,'nicht dabei',13,'#fffb')+bu(62,122,'TAFEL',[1,2,0,0,0])},
 {t:'Jeden Tag ein neues',x:'Das <b>Rätsel des Tages</b> ist für alle gleich. Löst du es mehrere Tage hintereinander, wächst deine Serie. Im <b>freien Spiel</b> kannst du so oft raten, wie du willst.',
  b:[0,1,2,3].map(function(i){return M.re(42+i*62,52,50,58,10,'#fffaf0')+M.re(42+i*62,52,50,15,7,R)+tx(67+i*62,98,i+1,24,T)+(i<3?ja(86+i*62,108):'')}).join('')+sc(160,146,'Serie: 3 Tage','#f3c545','#2a1a00')}]},
get 'block.html'(){return[
 {t:'Drei Teile, ein Feld',x:'Unten liegen immer <b>drei Teile</b>. Zieh sie ins Feld. Drehen geht nicht. Erst wenn alle drei liegen, kommen neue.',
  b:M.re(96,10,128,104,10,'#0d1f4c')+[0,1,2,3].map(function(j){return[0,1,2,3,4].map(function(i){return M.re(101+i*24,15+j*24,22,22,3,'#1a2a58')}).join('')}).join('')+[[0,3],[1,3],[2,3],[0,2]].map(function(q){return kach(101+q[0]*24,15+q[1]*24,22,'',M.BLAU)}).join('')+[[0,0],[1,0],[1,1]].map(function(q){return kach(60+q[0]*20,130+q[1]*20,19,'',M.ROT)}).join('')+[0,1,2].map(function(q){return kach(130+q*20,140,19,'',M.GRUEN)}).join('')+[[0,0],[1,0],[0,1],[1,1]].map(function(q){return kach(222+q[0]*20,130+q[1]*20,19,'',M.GELB)}).join('')+pf(160,134,186,82)},
 {t:'Volle Reihen verschwinden',x:'Ist eine <b>Reihe</b> oder <b>Spalte</b> voll, verschwindet sie. Räumst du mehrere auf einmal oder mehrmals hintereinander, gibt es viel mehr Punkte.',
  b:[0,1,2,3,4,5].map(function(i){return kach(64+i*33,74,30,'',i<3?M.BLAU:i<5?M.GELB:M.GRUEN)}).join('')+M.re(58,68,203,42,9,'none','stroke="#fff" stroke-width="3.500"')+kach(64,112,30,'',M.ROT)+kach(163,40,30,'',M.ROT)+tx(160,166,'die ganze Reihe geht weg',14)},
 {t:'Wann ist Schluss?',x:'Wenn <b>keins</b> der übrigen Teile mehr passt. Lass deshalb immer etwas Platz für große Teile. Die neuen drei passen am Anfang immer, wenn du sie klug legst.',
  b:M.re(40,30,120,120,10,'#0d1f4c')+['bb.o','.ggo','gg.r','b.rr'].map(function(r,j){return r.split('').map(function(c,i){return c==='.'?M.re(46+i*28,36+j*28,25,25,3,'#1a2a58'):kach(46+i*28,36+j*28,25,'',{b:M.BLAU,o:M.ORANGE,g:M.GRUEN,r:M.ROT}[c])}).join('')}).join('')+[0,1,2].map(function(q){return kach(204+q*26,76,25,'',M.GELB)}).join('')+ne(243,122)}]},
get 'tore.html'(){return[
 {t:'Jeder Block hat sein Tor',x:'Zieh die Blöcke durchs Feld und schieb sie durch das Tor <b>in ihrer Farbe</b> hinaus. Farbe und Zeichen müssen passen. Sind alle draußen, hast du es geschafft.',
  b:M.re(70,16,170,148,12,'#8579b3')+M.re(82,28,146,124,4,'#241d45')+M.re(226,56,16,62,4,M.ROT)+pf(150,87,216,87)+M.re(92,62,52,50,8,'#8a1420')+M.re(92,58,52,50,8,M.ROT)+M.ci(118,83,9,'#fff')+M.re(104,14,44,15,4,M.BLAU)+M.re(172,120,48,26,7,'#17407e')+M.re(172,116,48,26,7,M.BLAU)+M.pfad('M196 121L204 136H188Z','#fff')},
 {t:'Groß genug muss es sein',x:'Der Block muss <b>ganz</b> durch sein Tor passen, drehen kannst du ihn nicht. Steht ein anderer im Weg, schieb den erst beiseite.',
  b:M.re(20,60,126,16,4,'#8579b3')+M.re(50,60,62,16,4,M.GRUEN)+M.re(55,96,52,34,8,M.GRUEN)+pf(81,92,81,80)+ja(124,120)+M.re(174,60,126,16,4,'#8579b3')+M.re(220,60,34,16,4,M.GRUEN)+M.re(206,96,62,34,8,M.GRUEN)+ne(286,120)},
 {t:'Pfeile und Eis',x:'Blöcke mit <b>Pfeilen</b> gehen nur in diese zwei Richtungen. Blöcke im <b>Eis</b> tauen auf, wenn so viele andere draußen sind, wie die Zahl sagt.',
  b:M.re(30,64,112,48,10,'#a34607')+M.re(30,60,112,48,10,M.ORANGE)+M.li('M50 84H122M60 74L50 84L60 94M112 74L122 84L112 94','#fff',6)+M.re(184,54,100,68,12,'#2b7bb8')+M.re(184,50,100,68,12,'#bfe6fa','stroke="#fff" stroke-width="3"')+M.li('M196 72l16 -12M196 86l30 -24','#fff',3)+M.ci(234,84,17,'#0d3a66')+tx(234,91,'2',20)+tx(234,146,'noch zwei',14)}]},
get 'beat.html'(){return[
 {t:'Triff die Kacheln im Takt',x:'Die Kacheln kommen von oben. Tipp eine Spur an, wenn die Kachel an der <b>hellen Linie</b> ist. Je genauer, desto mehr Punkte.',
  b:M.re(70,6,180,168,10,'#17133a')+M.li('M115 6V174M160 6V174M205 6V174','#ffffff25',1.500)+[[74,20],[164,44],[209,-0],[119,112]].map(function(q){return M.re(q[0],Math.max(8,q[1]),37,44,7,G)}).join('')+M.li('M72 138H248','#fff4c8',4)+M.ci(137,138,26,'none','stroke="#fff" stroke-width="3"')},
 {t:'Halten',x:'Eine <b>lange</b> Kachel hältst du so lange gedrückt, bis sie zu Ende ist. Kommen zwei nebeneinander, tippst du mit zwei Fingern.',
  b:M.re(70,6,180,168,10,'#17133a')+M.li('M115 6V174M160 6V174M205 6V174','#ffffff25',1.500)+M.re(74,16,37,128,8,G,'opacity=".55"')+M.re(74,104,37,40,8,G)+M.re(164,92,37,44,7,M.ROT)+M.re(209,92,37,44,7,M.ROT)+M.li('M72 138H248','#fff4c8',4)},
 {t:'Mit deiner eigenen Musik',x:'Tipp auf <b>Eigener Song</b> und wähl eine Musikdatei von deinem Handy. Der Takt wird von selbst erkannt. Die Songs bleiben auf deinem Gerät. Als ZIP kannst du sie sichern und wieder laden.',
  b:M.re(40,34,100,112,12,'#fffaf0')+M.g(92,96,0,'<ellipse cx="-14" cy="22" rx="12" ry="9" fill="'+M.ROT+'"/><ellipse cx="22" cy="14" rx="12" ry="9" fill="'+M.ROT+'"/>'+M.li('M-4 20V-30L32 -38V12',M.ROT,6))+pf(152,90,186,90)+M.re(200,34,84,112,12,'#17133a')+M.re(206,50,34,30,6,G)+M.re(244,88,34,30,6,G)+M.li('M204 124H280','#fff4c8',4)}]},
get 'zwei.html'(){return[
 {t:'Schieben',x:'Wisch nach links, rechts, oben oder unten. <b>Alle Kacheln</b> rutschen gleichzeitig, so weit es geht.',
  b:M.re(92,22,136,136,14,M.HOLZ)+[0,1,2,3].map(function(j){return[0,1,2,3].map(function(i){return M.re(98+i*32,28+j*32,28,28,5,'#3a1c0c99')}).join('')}).join('')+kach(98,28,28,2,'#fbf3e1','#4a2b16')+kach(98,60,28,4,'#f4e3bd','#4a2b16')+kach(130,60,28,8,'#f5b862','#4a2205')+kach(98,92,28,16,'#ef8f4b')+pf(292,90,240,90)+M.re(194,60,28,28,5,'#fff3')},
 {t:'Gleiche verschmelzen',x:'Treffen zwei <b>gleiche Zahlen</b> aufeinander, werden sie zu einer doppelt so großen. Ihr Wert kommt zu deinen Punkten.',
  b:kach(40,62,54,8,'#f5b862','#4a2205')+tx(112,98,'+',28)+kach(130,62,54,8,'#f5b862','#4a2205')+pf(196,89,224,89)+kach(236,58,62,16,'#ef8f4b')},
 {t:'Bis zur 2048',x:'Nach jedem Zug kommt eine neue 2 oder 4 dazu. Ist alles voll und nichts passt mehr, ist Schluss. Guter Trick: Halte deine <b>größte Zahl in einer Ecke</b>.',
  b:M.re(40,30,240,66,14,M.HOLZ)+kach(48,38,50,1024,'#137f86')+kach(106,38,50,512,'#3a4bb0')+kach(164,38,50,256,'#6d2f95')+kach(222,38,50,128,'#a11f5c')+pf(48,140,48,104)+tx(160,146,'die größte bleibt in der Ecke',14)}]},
get 'minenfeld.html'(){return[
 {t:'Alles aufdecken, nur keine Mine',x:'Unter dem Rasen liegen Minen. Tippe auf ein Feld, um es aufzudecken. Hast du alle <b>sicheren</b> Felder offen, gewinnst du. Triffst du eine Mine, ist Schluss.',
  b:ra(76,24,28,['zzzzzz','zzoozz','zoooo z'.replace(' ',''),'zzzzzz'].map(function(r){return r.slice(0,6)}),{z:'#4f9a6a',o:'#f6ead0'})+[[2,1,1],[3,1,2],[1,2,1],[2,2,1],[3,2,1],[4,2,2]].map(function(c){return c[2]?fe(76,24,28,c[0],c[1],c[2],['','#1f5fbf','#1f7a3d'][c[2]]):''}).join('')+sc(160,158,'grün ist noch zu')},
 {t:'Die Zahlen sagen es dir',x:'Eine Zahl verrät, wie viele Minen in den <b>acht Feldern drumherum</b> liegen. Hier hat die 1 nur noch ein verdecktes Feld neben sich: Dort liegt die Mine.',
  b:ra(112,32,32,['ooz','o1o','ooo'],{z:'#4f9a6a',o:'#f6ead0','1':'#f2cf7d'})+fe(112,32,32,1,1,1,'#1f5fbf')+M.li('M183 62V38','#4a2b16',3)+M.pfad('M184 37L204 43L184 51Z',R)+pf(250,50,214,50)+tx(160,156,'nur hier kann sie liegen',14)},
 {t:'Fähnchen setzen',x:'Halte ein Feld <b>gedrückt</b>, um ein Fähnchen zu setzen, oder schalte unten um. Raten musst du nie: Jedes Feld lässt sich durch Nachdenken lösen. Tippst du auf eine Zahl, deren Fähnchen schon alle stehen, geht der Rest von selbst auf.',
  b:M.re(66,52,60,60,8,'#4f9a6a')+M.li('M90 100V64','#4a2b16',4)+M.pfad('M91 63L116 71L91 82Z',R)+tx(96,138,'gedrückt halten',13)+M.re(194,52,60,60,8,'#f6ead0')+tx(224,94,2,34,'#1f7a3d')+tx(224,138,'antippen',13)}]},
get 'bilder.html'(){return[
 {t:'Male nach Zahlen',x:'Die Zahlen am Rand sagen, wie viele Felder in dieser Zeile oder Spalte <b>am Stück</b> gefüllt sind. Hast du alles richtig, erscheint ein Bild.',
  b:ra(120,50,24,['.#.#.','#####','#####','.###.','..#..'],{'#':'#26345a'})+['1 1','5','5','3','1'].map(function(n,i){return tx(98,67+i*24,n,14,'#ffeccb')}).join('')+['2','4','4','4','2'].map(function(n,i){return tx(132+i*24,40,n,14,'#ffeccb')}).join('')},
 {t:'Mehrere Zahlen',x:'Stehen zwei Zahlen da, liegt zwischen den Gruppen <b>mindestens ein leeres Feld</b>. 2 und 1 heißt: zwei volle, Lücke, ein volles.',
  b:tx(56,76,'2 1',22,'#ffeccb')+ra(92,54,34,['##.#.'],{'#':'#26345a'})+tx(160,122,'passt',14,'#8fe0b4')+ja(122,117)+tx(160,152,'Reihenfolge bleibt immer gleich',13)},
 {t:'Der beste Anfang',x:'Such große Zahlen. In zehn Feldern müssen acht volle die <b>Mitte immer</b> treffen, egal wo sie anfangen. Felder, die sicher leer sind, markierst du mit <b>Leer</b>. Mit dem Finger kannst du auch ziehen.',
  b:ra(40,34,24,['########..'],{'#':'#8796bd'})+ra(40,76,24,['..########'],{'#':'#8796bd'})+ra(40,124,24,['..######..'],{'#':'#26345a'})+tx(22,51,8,16,'#ffeccb')+tx(22,93,8,16,'#ffeccb')+tx(160,169,'sicher voll',13,'#ffd766')}]},
get 'roehren.html'(){return[
 {t:'Farben sortieren',x:'Gieße so lange um, bis in jeder Röhre nur noch <b>eine Farbe</b> steckt. Tippe erst auf die Röhre, aus der du gießt, dann auf das Ziel.',
  b:rohr(50,40,'rbrb')+rohr(100,40,'brbr')+pf(128,92,172,92)+rohr(205,40,'rrrr',1)+rohr(255,40,'bbbb',1)},
 {t:'Was erlaubt ist',x:'Du darfst nur auf die <b>gleiche Farbe</b> gießen oder in eine <b>leere</b> Röhre. Liegen oben mehrere gleiche Schichten, fließen sie zusammen.',
  b:rohr(50,42,'gr')+rohr(104,42,'br')+bo(50,38,104,38,24)+ja(77,160)+rohr(216,42,'gr')+rohr(270,42,'yb')+bo(216,38,270,38,24,'#ff8a8f')+ne(243,160)},
 {t:'Festgefahren?',x:'Nimm Züge <b>zurück</b>, lass dir mit <b>Tipp</b> den nächsten Zug zeigen oder hol dir einmal eine <b>Röhre dazu</b>. Jedes Level ist lösbar und wird nach und nach schwerer.',
  b:rohr(90,40,'gbyr')+rohr(146,40,'rygb')+rohr(202,40,'')+M.ci(232,48,13,G)+M.li('M232 42V54M226 48H238','#2a1a00',3.5)}]}
};
});
/* ---------- Karten ---------- */
Lernen.buch(function(M){
var k=M.karte,ru=M.rueck,bl=M.blatt,tx=M.tx,pf=M.pfeil,bo=M.bogen,ja=M.ja,ne=M.nein,sc=M.schild,ko=M.kopf,sp=M.blase,re=M.re,ci=M.ci,z=M.z,T=M.T,R=M.R,G=M.G,B=M.BLAU,GR=M.GRUEN,GE=M.GELB,RO=M.ROT;
function uno(x,y,w,f,o){o=o||{};return k(x,y,w,'',{r:o.r,k:o.k,hell:o.hell,grund:f,schrift:'#fff',farbe:'#fff'})}
function stich(l,hell){var P=[[160,50],[206,88],[160,126],[114,88]];return l.map(function(c,i){return k(P[i][0],P[i][1],c.slice(0,-1),c.slice(-1),{k:.82,hell:i===hell})}).join('')}
function runde(l,hell){var P=[[160,68],[194,90],[160,112],[126,90]];return l.map(function(c,i){return k(P[i][0],P[i][1],c.slice(0,-1),c.slice(-1),{k:.62,hell:i===hell})}).join('')+ko(160,20,B,'',{k:.72})+ko(160,156,B,'',{k:.72})+ko(66,86,RO)+ko(254,86,RO)}
function punkt(x,y,t,f){return sc(x,y,t,f||'#0006')}
var gruen='#8fe0b4',rosa='#ff9aa0';
return{
get 'eins.html'(){return[
 {t:'Farbe oder Zeichen',x:'Leg eine Karte auf den Stapel, die in <b>Farbe oder Zeichen</b> passt. Geht nichts, ziehst du eine.',
  b:uno(160,58,'7',RO,{k:1.1})+uno(76,138,'2',RO,{hell:1})+uno(132,138,'7',B,{hell:1})+uno(188,138,'4',GR)+uno(244,138,'9',GE)+ja(96,104)+ja(152,104)+tx(232,62,'Rot oder 7',14)},
 {t:'Karten, die etwas tun',x:'<b>Aussetzen</b> überspringt den Nächsten, <b>Richtungswechsel</b> dreht die Runde um, <b>+2</b> lässt ziehen. Joker passen immer, und du wünschst dir eine Farbe.',
  b:uno(56,74,'',B)+ci(56,74,13,'none','stroke="#fff" stroke-width="4"')+M.li('M47 83L65 65','#fff',4)+uno(124,74,'',GR)+M.li('M115 82V66l-6 6M133 66V82l6 -6','#fff',3.5)+uno(192,74,'+2',RO)+uno(260,74,'','#222')+re(247,58,13,15,3,RO)+re(261,58,13,15,3,B)+re(247,74,13,15,3,GE)+re(261,74,13,15,3,GR)+[[56,'aussetzen'],[124,'umdrehen'],[192,'zwei mehr'],[260,'wünschen']].map(function(a){return tx(a[0],134,a[1],11.5)}).join('')},
 {t:'Uno!',x:'Legst du deine vorletzte Karte, musst du <b>Uno rufen</b>. Vergisst du es und jemand merkt es, ziehst du zwei. Wer zuerst keine Karten mehr hat, gewinnt.',
  b:ko(110,110,RO,'Du')+sp(168,54,'Uno!',{f:GE,c:'#3d2200',b:84})+uno(224,112,'5',B,{r:8})}]},
get 'durak.html'(){return[
 {t:'Werde deine Karten los',x:'Jeder hat sechs Karten. Wer am Ende als Einziger noch Karten hat, verliert und ist der <b>Durak</b>, der Dummkopf. Einen Sieger gibt es eigentlich nicht.',
  b:ko(48,70,GR,'fertig')+ko(120,70,B,'fertig')+ko(192,70,GE,'fertig')+ko(268,70,RO,'Durak')+bl(268,152,'9h Kd 7c',{ab:18,k:.5})+[48,120,192].map(function(x){return ja(x+20,42)}).join('')},
 {t:'Angreifen und schlagen',x:'Du greifst deinen Nachbarn mit einer Karte an. Er schlägt sie mit einer <b>höheren Karte derselben Farbe</b> oder mit Trumpf.',
  b:k(52,84,'8','h')+k(92,92,'J','h',{r:9})+ja(112,56)+tx(74,158,'höher',13)+k(176,84,'K','h')+k(216,92,'6','c',{r:9})+ja(236,56)+tx(198,158,'Trumpf',13,'#ffd766')+punkt(282,30,'Trumpf')+z('c',282,62,30,'#fff')},
 {t:'Alle legen nach',x:'Jetzt dürfen auch die anderen angreifen, aber nur mit <b>Zahlen, die schon auf dem Tisch liegen</b>. Hier geht jede 8 und jeder Bube.',
  b:k(48,82,'8','h',{k:.9})+k(86,88,'J','h',{k:.9,r:9})+pf(132,86,166,86)+k(204,86,'8','p',{k:.9,hell:1})+k(258,86,'J','d',{k:.9,hell:1})+tx(231,150,'passt',13,gruen)+tx(68,150,'auf dem Tisch',13)},
 {t:'Geschafft oder aufnehmen',x:'Alles geschlagen? Dann kommen die Karten weg und <b>du greifst als Nächster an</b>. Schaffst du es nicht, nimmst du alles auf die Hand und setzt aus.',
  b:ko(60,66,GR)+ja(82,40)+tx(60,118,'Karten weg,',13)+tx(60,136,'du greifst an',13)+M.li('M160 28V152','#fff4',2)+ko(212,66,RO)+ne(234,40)+bl(272,72,'9h Qd 9c Ap',{ab:12,k:.55})+tx(240,118,'Karten auf die Hand,',13)+tx(240,136,'einmal aussetzen',13)},
 {t:'Nachziehen und sparen',x:'Nach jedem Angriff ziehen alle wieder auf sechs Karten. Ist der Stapel leer, wird es ernst. Heb dir <b>Trümpfe und hohe Karten</b> für den Schluss auf.',
  b:k(108,92,'6','c',{r:90})+ru(78,92)+punkt(92,152,'Stapel mit Trumpf')+bl(232,88,'Kc Ac Ad',{ab:34})+sc(232,152,'aufheben')}]},
get 'doko.html'(){return[
 {t:'Wer gehört zu wem?',x:'Jede Karte gibt es doppelt. Die beiden mit einer <b>Kreuz-Dame</b> sind Re, die anderen zwei sind Kontra. Am Anfang weiß das keiner vom anderen.',
  b:ko(50,64,GE,'Re')+ko(122,64,GE,'Re')+ko(200,64,B,'Kontra')+ko(272,64,B,'Kontra')+k(50,138,'Q','c',{k:.68})+k(122,138,'Q','c',{k:.68})+ru(200,138,{k:.68})+ru(272,138,{k:.68})},
 {t:'Das sind die Trümpfe',x:'Oben steht die <b>Herz-Zehn</b>. Dann alle Damen, alle Buben und der Rest vom Karo. Bei Damen und Buben gilt: Kreuz, Pik, Herz, Karo.',
  b:bl(160,38,'10h+ Qc Qp Qh Qd',{ab:52,glatt:1,k:.62})+bl(160,92,'Jc Jp Jh Jd',{ab:52,glatt:1,k:.62})+bl(160,146,'Ad 10d Kd 9d',{ab:52,glatt:1,k:.62})+tx(24,44,'1.',14)+tx(24,98,'2.',14)+tx(24,152,'3.',14)},
 {t:'Bedienen und stechen',x:'Die angespielte Farbe musst du bedienen. Alle Trümpfe zählen dabei als <b>eine eigene Farbe</b>. Von zwei gleichen Karten sticht die erste.',
  b:stich(['Ac','9c','Jd','Kc'],2)+tx(270,92,'Trumpf sticht',12,'#ffd766')+tx(54,92,'Kreuz',13)+tx(54,108,'angespielt',13)},
 {t:'240 Augen',x:'Ass 11, Zehn 10, König 4, Dame 3, Bube 2. Re braucht <b>121</b>, Kontra reichen <b>120</b>. Mit Partner zählt ihr eure Stiche zusammen.',
  b:['A','10','K','Q','J'].map(function(w,i){return k(44+i*58,58,w,['p','h','c','d','p'][i],{k:.85})+tx(44+i*58,112,[11,10,4,3,2][i],18,'#ffd766')}).join('')+re(40,134,240,16,8,B)+re(40,134,121,16,8,G)+tx(100,168,'Re 121',13)+tx(222,168,'Kontra 120',13)},
 {t:'Partner helfen',x:'Gewinnt dein Partner den Stich, gib ihm <b>viele Augen</b>, also Asse und Zehnen. Liegt ein Gegner vorn, gib ihm möglichst wenig.',
  b:ko(64,62,GE,'Partner')+pf(122,112,90,84)+bl(150,128,'10p Ac',{ab:34,k:.75})+ja(190,104)+ko(262,62,B,'Gegner')+k(262,140,'9','p',{k:.68})+tx(214,146,'nur 0',13)},
 {t:'Hochzeit und Solo',x:'Hast du <b>beide Kreuz-Damen</b>, sagst du Hochzeit: Wer den ersten fremden Stich holt, wird dein Partner. Mit sehr starken Karten spielst du ein Solo gegen alle drei.',
  b:bl(82,84,'Qc+ Qc+',{ab:34})+tx(82,150,'Hochzeit',14)+M.li('M160 28V152','#fff4',2)+ko(200,84,GE,'Solo')+ko(246,52,B,'',{k:.7})+ko(282,84,B,'',{k:.7})+ko(246,122,B,'',{k:.7})},
 {t:'Re, Kontra und Extrapunkte',x:'Mit einer starken Hand sagst du Re oder Kontra an: 2 Punkte mehr. Extra zählen ein gefangener <b>Fuchs</b> (Karo-Ass), ein Stich ab 40 Augen und der Kreuz-Bube im letzten Stich.',
  b:ko(48,104,GE)+sp(62,50,'Re!',{b:58})+k(138,82,'A','d',{k:.9,hell:1})+tx(138,142,'Fuchs',13)+tx(204,92,'40+',28,'#ffd766')+tx(204,142,'Doppelkopf',12)+k(282,82,'J','c',{k:.9,hell:1})+tx(282,142,'Karlchen',13)}]},
get 'maumau.html'(){return[
 {t:'Farbe oder Wert',x:'Leg eine Karte mit gleicher <b>Farbe</b> oder gleichem <b>Wert</b>. Geht nichts, ziehst du eine. Wer zuerst keine Karten mehr hat, gewinnt.',
  b:k(160,58,'9','h',{k:1.1})+bl(160,138,'Kh+ 9p+ 10c Qd',{ab:54,glatt:1})+ja(106,102)+ja(160,102)},
 {t:'7 und 8',x:'<b>7:</b> Der Nächste zieht zwei. Legt er selbst eine 7, wandert die Strafe weiter und wird größer. <b>8:</b> Der Nächste setzt aus.',
  b:k(70,70,'7','c')+k(106,70,'7','d')+tx(88,128,'2 + 2 = 4 ziehen',14)+k(228,70,'8','p')+tx(228,128,'aussetzen',14)+M.li('M160 30V150','#ffffff30',2)},
 {t:'Der Bube wünscht',x:'Ein <b>Bube</b> passt auf alles, nur nicht auf einen anderen Buben. Danach wünschst du dir eine Farbe.',
  b:k(92,92,'J','d',{hell:1,k:1.15})+sp(194,52,'Ich will Herz',{rechts:0})+['p','h','d','c'].map(function(c,i){return re(140+i*40,98,34,34,9,c==='h'?G:'#fffaf0')+z(c,157+i*40,115,20)}).join('')}]},
get 'tarneb.html'(){return[
 {t:'Zwei gegen zwei',x:'Dein Partner sitzt dir gegenüber. Ihr sammelt <b>Stiche</b>: Jeder legt eine Karte, die höchste der angespielten Farbe nimmt alle vier.',
  b:runde(['10h','Kh','4h','7h'],1)+tx(254,140,'König nimmt',13)+tx(66,140,'Gegner',12)+tx(206,26,'Partner',12)+tx(196,166,'Du',12)},
 {t:'Trumpf heißt Tarneb',x:'Die letzte ausgeteilte Karte bestimmt die <b>Tarneb-Farbe</b>. Hast du die angespielte Farbe nicht, darfst du mit Tarneb stechen, auch mit einer kleinen Karte.',
  b:k(56,82,'5','p',{k:1.05})+tx(56,138,'Tarneb: Pik',13)+k(150,82,'A','h')+k(200,82,'9','h')+k(250,82,'2','p',{hell:1})+tx(250,138,'sticht',13,'#ffd766')},
 {t:'Ansagen',x:'Jeder sagt vorher, wie viele Stiche er <b>selbst</b> holt. Geschafft: Die Zahl kommt zu deinen Punkten. Verpasst: Sie wird abgezogen. Ab 5 zählt sie doppelt.',
  b:ko(60,84,RO,'sagt 3')+ko(130,84,B,'sagt 5')+ko(200,84,GR,'sagt 2')+ko(270,84,GE,'sagt 4')+tx(60,52,'+3',20,gruen)+tx(130,52,'+10',20,gruen)+tx(200,52,'−2',20,rosa)+tx(270,52,'+4',20,gruen)+tx(160,160,'zusammen mindestens 11',13)},
 {t:'Bis 41',x:'Euer Team gewinnt, sobald <b>einer von euch 41</b> hat und der andere über null steht. Fang ruhig klein an: Zwei sichere Stiche sind besser als vier erhoffte.',
  b:re(40,58,240,22,11,'#0005')+re(40,58,220,22,11,G)+tx(262,50,'41',16)+re(40,104,240,22,11,'#0005')+re(40,104,60,22,11,B)+tx(70,74,'Du: 38',13,'#2a1a00')+tx(70,120,'Partner',12)}]},
get 'luegner.html'(){return[
 {t:'Verdeckt ablegen',x:'Leg 1 bis 4 Karten <b>verdeckt</b> ab und sag dazu einen Wert an. Ob es stimmt, weißt nur du.',
  b:ru(96,104,{r:-9})+ru(122,102,{r:6})+sp(204,54,'Zwei Könige',{b:120})+ko(262,120,RO)},
 {t:'Alle bleiben beim Wert',x:'Wer danach dran ist, muss <b>denselben Wert</b> ansagen oder passen. Asse darfst du nie ansagen, du musst sie als etwas anderes ausgeben.',
  b:[['Ein König',58],['Zwei Könige',160],['Ein König',262]].map(function(a,i){return sp(a[1],50,a[0],{b:96})+ko(a[1]-10,110,[RO,B,GR][i])}).join('')},
 {t:'Lügner!',x:'Nur wer <b>direkt danach</b> dran ist, darf zweifeln. Die Karten werden aufgedeckt. Gelogen? Der Lügner nimmt den Stapel. Ehrlich? Dann nimmst du ihn. Wer zuerst leer ist, gewinnt.',
  b:k(70,92,'K','p')+k(112,92,'5','d')+ne(112,48)+ja(70,48)+sp(220,48,'Lügner!',{f:RO,c:'#fff'})+pf(146,110,194,124)+ru(224,128,{r:-14,k:.7})+ru(236,128,{r:4,k:.7})+ru(250,128,{r:16,k:.7})}]},
get 'solitaer.html'(){return[
 {t:'Das Ziel',x:'Oben rechts liegen vier Plätze. Dort sammelst du jede Farbe der Reihe nach, vom <b>Ass bis zum König</b>. Sind alle vier voll, hast du gewonnen.',
  b:k(70,88,'A','h')+k(128,88,'2','h')+k(186,88,'3','h')+pf(216,88,240,88)+k(270,88,'K','h',{hell:1})},
 {t:'Unten wird gebaut',x:'In den Spalten legst du <b>absteigend</b> und mit <b>wechselnder Farbe</b>: rote Neun auf schwarze Zehn. Ganze Reihen kannst du zusammen verschieben.',
  b:k(90,58,'10','p')+k(90,86,'9','h')+k(90,114,'8','c')+ja(134,110)+k(216,58,'10','p')+k(216,90,'9','c')+ne(260,100)+tx(160,172,'rot und schwarz im Wechsel',13)},
 {t:'Aufdecken und nachziehen',x:'Wird eine verdeckte Karte frei, dreht sie sich um. In eine <b>leere Spalte</b> darf nur ein König. Geht nichts mehr, ziehst du vom Stapel. Deck zuerst die langen Spalten auf.',
  b:ru(70,48)+ru(70,64)+k(70,84,'6','d',{hell:1})+re(136,46,46,66,7,'none','stroke="#ffffff66" stroke-width="2" stroke-dasharray="5 5"')+bo(248,48,166,44,22)+k(252,86,'K','c')+tx(160,146,'leere Spalte: nur der König',13)}]},
get 'speed.html'(){return[
 {t:'Kein Warten',x:'Beide spielen <b>gleichzeitig</b>. Wer seine 21 Karten zuerst los ist, gewinnt.',
  b:bl(160,146,'5h 9c Kd 2p Jh',{ab:40,glatt:1,k:.78})+[0,1,2,3,4].map(function(i){return ru(88+i*36,24,{k:.56})}).join('')+k(136,84,'8','d',{k:.8})+k(184,84,'A','c',{k:.8})},
 {t:'Eins höher oder tiefer',x:'Tipp auf eine Handkarte, die <b>eins höher oder eins tiefer</b> ist als eine Karte in der Mitte. Die Farbe ist egal, König und Ass passen zusammen.',
  b:k(108,56,'8','d')+k(212,56,'A','c')+k(66,132,'7','h',{k:.9,hell:1})+k(112,132,'9','p',{k:.9,hell:1})+k(190,132,'K','d',{k:.9,hell:1})+k(236,132,'2','h',{k:.9,hell:1})},
 {t:'Festgefahren?',x:'Kann keiner mehr, zählt ihr <b>3, 2, 1</b> und es kommen neue Mittelkarten. Schau immer auf beide Stapel und plane zwei Karten voraus, dann entsteht eine Serie.',
  b:k(64,90,'4','c')+pf(94,90,114,90)+k(144,90,'5','h')+pf(174,90,194,90)+k(224,90,'6','p')+pf(254,90,272,90)+sc(160,156,'3er-Serie',G,'#2a1a00')}]},
get 'romme.html'(){return[
 {t:'Ziehen, auslegen, abwerfen',x:'Du bekommst 13 Karten. In jedem Zug ziehst du <b>eine</b>, legst aus, was passt, und wirfst <b>eine</b> ab.',
  b:ru(70,84)+tx(70,138,'ziehen',13)+pf(102,84,124,84)+bl(166,84,'5h 6h 7h',{ab:27,glatt:1,k:.56})+tx(166,138,'auslegen',13)+pf(208,84,230,84)+k(262,84,'K','c')+tx(262,138,'abwerfen',13)},
 {t:'Folgen und Sätze',x:'Eine <b>Folge</b> sind mindestens drei Karten einer Farbe hintereinander. Ein <b>Satz</b> sind gleiche Werte in verschiedenen Farben. Höchstens ein Joker je Meldung.',
  b:bl(88,76,'5h 6h 7h',{ab:42,glatt:1,k:.9})+tx(88,136,'Folge',14)+bl(232,76,'9p 9h *',{ab:42,glatt:1,k:.9})+tx(232,136,'Satz mit Joker',14)},
 {t:'Rauskommen',x:'Beim ersten Mal musst du <b>genug Punkte</b> auf einmal auslegen. Zahlen zählen ihren Wert, Bilder 10, das Ass 11. Danach darfst du überall anlegen und Joker austauschen.',
  b:bl(160,72,'Jp Qp Kp Ap',{ab:50,glatt:1})+tx(160,140,'10 + 10 + 10 + 11 = 41',17)},
 {t:'Schluss machen',x:'Wer seine letzte Karte abwirft, beendet die Runde. Die anderen bekommen ihre Handkarten als <b>Minuspunkte</b>, ein Joker kostet 20. Wirf hohe Karten früh ab.',
  b:ko(70,86,GR,'fertig',{krone:1})+bl(216,80,'Kd 8c *',{ab:42})+tx(216,146,'10 + 8 + 20 = 38 minus',14,rosa)}]},
get 'skat.html'(){return[
 {t:'Einer gegen zwei',x:'Jeder bekommt zehn Karten, zwei liegen verdeckt als <b>Skat</b>. Einer spielt allein, die anderen beiden halten zusammen.',
  b:ko(70,92,GE,'allein',{k:1.2})+ru(150,86,{r:-6,k:.9})+ru(172,86,{r:6,k:.9})+tx(161,140,'Skat',13)+ko(232,92,B,'')+ko(276,92,B,'')+tx(254,140,'zusammen',13)},
 {t:'Trumpf',x:'Im Farbspiel sind die <b>vier Buben</b> und eine Farbe Trumpf, im Grand nur die Buben. Kreuz-Bube ist der stärkste. Wer die angespielte Farbe hat, muss sie bedienen.',
  b:bl(160,62,'Jc Jp Jh Jd',{ab:44,glatt:1,k:.85})+bl(172,128,'Ah 10h Kh Qh 9h 8h 7h',{ab:38,glatt:1,k:.7})+tx(24,68,'1.',14)+tx(24,134,'2.',14)},
 {t:'Augen zählen',x:'Ass 11, Zehn 10, König 4, Dame 3, Bube 2. Es gibt 120 Augen. Der Alleinspieler braucht mindestens <b>61</b>.',
  b:['A','10','K','Q','J'].map(function(w,i){return k(44+i*58,62,w,['p','h','c','d','p'][i],{k:.9})+tx(44+i*58,116,[11,10,4,3,2][i],18,'#ffd766')}).join('')+re(40,136,240,16,8,'#0005')+re(40,136,123,16,8,G)+tx(163,168,'61',13)},
 {t:'Reizen',x:'Vor dem Spiel wird geboten: 18, 20, 22 und so weiter. Wer am höchsten geht, spielt allein. Dein Spielwert ist <b>Spitzen plus eins mal Grundwert</b>: Mit Kreuz- und Pik-Bube bei Herz sind das 3 mal 10.',
  b:k(56,76,'J','c',{k:.9})+k(100,76,'J','p',{k:.9})+tx(78,128,'2 Spitzen + 1',13)+tx(142,86,'×',26)+z('h',186,76,46)+tx(186,128,'Herz: 10',13)+tx(228,86,'=',26)+tx(268,90,'30',38,'#ffd766')},
 {t:'Null, Hand und überreizt',x:'Bei <b>Null</b> darf der Alleinspieler keinen Stich machen. <b>Hand</b> heißt: ohne den Skat anzusehen. Ist dein Spiel weniger wert als dein Gebot, bist du überreizt und verlierst. Verlorenes zählt doppelt.',
  b:tx(70,96,'0',56,'#ffd766')+tx(68,134,'Null: kein Stich',13)+ru(156,82,{k:.9,r:-6})+ru(178,82,{k:.9,r:6})+tx(167,134,'Hand',13)+tx(264,76,'Gebot 33',14)+tx(264,98,'Wert 30',14,rosa)+ne(264,120)}]},
get 'schwimmen.html'(){return[
 {t:'31 in einer Farbe',x:'Du hast immer drei Karten. Sammle möglichst viele Punkte in <b>einer Farbe</b>: Ass 11, Bilder und Zehn 10. Mit genau 31 ist die Runde sofort vorbei.',
  b:bl(110,80,'Ah Kh 10h',{ab:50,glatt:1})+tx(110,142,'11 + 10 + 10',15)+tx(250,98,'31',48,'#ffd766')},
 {t:'Tauschen, schieben, klopfen',x:'Tausch <b>eine</b> Karte mit der Mitte oder <b>alle drei</b>. Willst du nicht, schieb weiter. Wer klopft, gibt den anderen noch genau einen Zug.',
  b:bl(160,44,'8c Ah 9d',{ab:50,glatt:1,k:.85})+bl(160,134,'Kh 10h 7p',{ab:50,glatt:1,k:.85})+pf(202,102,172,76)+pf(160,76,190,102)},
 {t:'Drei Gleiche und Feuer',x:'Drei gleiche Werte zählen <b>30,5</b>. Drei Asse sind <b>Feuer</b>: Alle anderen verlieren sofort ein Leben.',
  b:bl(84,76,'9p 9h 9d',{ab:38,glatt:1,k:.85})+tx(84,138,'30,5',20,'#ffd766')+bl(236,76,'Ap Ah Ad',{ab:38,glatt:1,k:.85})+tx(236,138,'Feuer!',20,'#ff9a5a')},
 {t:'Drei Leben',x:'Die schlechteste Hand verliert ein Leben. Sind alle drei weg, <b>schwimmst</b> du und hast noch eine letzte Chance. Danach bist du raus.',
  b:z('h',70,70,40)+z('h',120,70,40)+z('h',170,70,40,'#ffffff30')+M.li('M40 130q12 -10 24 0t24 0t24 0t24 0t24 0','#7fc4ff',4)+ko(238,92,B,'schwimmt')+M.li('M210 112q9 -8 18 0t18 0t18 0','#7fc4ff',5)}]},
get 'basra.html'(){return[
 {t:'Karten fangen',x:'Auf dem Tisch liegen offene Karten. Spiel eine Karte mit <b>gleichem Wert</b> und fang sie, oder mehrere Zahlen, die <b>zusammen</b> deine Karte ergeben.',
  b:bl(160,48,'3h+ 4c+ Kd 9p',{ab:54,glatt:1,k:.85})+k(160,134,'7','p',{k:.95})+pf(148,100,118,80)+tx(246,140,'7 fängt 3 und 4',14)},
 {t:'Abräumer',x:'<b>Bube</b> und <b>Karo 7</b> nehmen alles mit, was liegt. Heb sie auf, bis viel auf dem Tisch liegt.',
  b:k(80,86,'J','c',{hell:1,k:1.1})+k(150,86,'7','d',{hell:1,k:1.1})+pf(188,86,212,86)+bl(262,86,'2h 8c Kd',{ab:29,glatt:1,k:.6})},
 {t:'Basra!',x:'Räumst du mit einer <b>anderen Karte</b> den ganzen Tisch leer, ist das eine Basra: 10 Punkte. Lass darum nie nur eine einzelne leichte Karte liegen.',
  b:k(90,86,'5','h')+M.pfeil(122,86,148,86)+k(180,86,'5','c',{hell:1})+tx(262,96,'+10',34,'#ffd766')},
 {t:'Punkte',x:'Mehr als die Hälfte der Karten bringt deinem Team <b>30</b>. Karo 10 zählt 3, Kreuz 2 zählt 2, jeder Bube und jedes Ass 1. Ihr spielt zwei gegen zwei.',
  b:k(50,72,'10','d',{k:.9})+k(112,72,'2','c',{k:.9})+k(174,72,'J','p',{k:.9})+k(236,72,'A','h',{k:.9})+[3,2,1,1].map(function(n,i){return tx(50+i*62,128,'+'+n,20,'#ffd766')}).join('')+tx(160,160,'Kartenmehrheit: +30',14)}]},
get 'gipfel.html'(){return[
 {t:'Räum die Gipfel ab',x:'Tipp freie Karten an, die <b>eins höher oder eins tiefer</b> sind als die offene Karte unten. Die Farbe ist egal, auf den König passt auch das Ass.',
  b:k(160,40,'K','p',{k:.72})+k(138,62,'4','d',{k:.72})+k(182,62,'9','c',{k:.72})+k(116,84,'6','h',{k:.72,hell:1})+k(160,84,'J','d',{k:.72})+k(204,84,'8','p',{k:.72,hell:1})+k(160,148,'7','c',{k:.8})+bo(206,110,184,144,-14)},
 {t:'Serien zählen',x:'Je länger du ohne Nachziehen abräumst, desto mehr Punkte gibt es. Jede <b>fünfte Karte</b> schenkt dir eine Karte für den Stapel.',
  b:['7h','8c','9d','8p','7d'].map(function(c,i){return k(46+i*57,78,c[0],c[1],{k:.85,hell:i===4})}).join('')+sc(160,140,'5er-Serie: eine Karte geschenkt',G,'#2a1a00')},
 {t:'Stapel und Joker',x:'Geht nichts mehr, zieh vom <b>Stapel</b>. Der <b>Joker</b> nimmt jede freie Karte, heb ihn für eine Sackgasse auf. Räum zuerst Karten weg, die viele andere verdecken.',
  b:ru(74,84)+ru(80,82)+ru(86,80)+tx(80,138,'Stapel',13)+k(216,84,'','s',{hell:1,k:1.1})+tx(216,144,'nimmt alles',13)}]},
get 'trix.html'(){return[
 {t:'Vier Königreiche',x:'Wer die <b>Krone</b> hat, wählt in jeder Runde einen Kontrakt, jeden nur einmal. Dann wandert die Krone weiter.',
  b:ko(64,96,RO,'wählt',{krone:1})+ko(134,96,B)+ko(204,96,GR)+ko(274,96,GE)+bo(80,58,128,60,20)},
 {t:'Was du nicht willst',x:'In vier Kontrakten sind Stiche schlecht. Je nach Wahl kosten Herzkönig <b>75</b>, jede Dame <b>25</b>, jedes Karo <b>10</b> oder jeder Stich <b>15</b>.',
  b:k(50,72,'K','h',{k:.95})+k(122,72,'Q','c',{k:.95})+k(194,72,'8','d',{k:.95})+ru(256,70,{k:.7,r:-10})+ru(270,70,{k:.7,r:6})+[['−75',50],['−25',122],['−10',194],['−15',263]].map(function(a){return tx(a[1],134,a[0],20,rosa)}).join('')},
 {t:'Farbe bedienen',x:'Die höchste Karte der <b>angespielten Farbe</b> nimmt den Stich, Trumpf gibt es nicht. Hast du die Farbe nicht, wirf ab, was du loswerden willst.',
  b:stich(['6c','Kc','9c','Kh'],1)+tx(258,54,'nimmt alles',13)+pf(70,54,92,70)+tx(52,46,'abgeworfen',12)},
 {t:'Trix',x:'Im Trix wird angelegt: Jede Farbe beginnt beim <b>Buben</b>, dann geht es nach oben bis zum Ass und nach unten bis zur 2. Wer zuerst fertig ist, bekommt 200.',
  b:bl(160,58,'9p 10p Jp+ Qp Kp',{ab:48,glatt:1,k:.85})+k(160,132,'J','h',{k:.85,hell:1})+tx(238,138,'neue Farbe',13)}]},
get 'konkan.html'(){return[
 {t:'Vierzehn Karten',x:'Zieh eine Karte, leg aus, was passt, und wirf eine ab. Du willst <b>alle Karten</b> loswerden.',
  b:ru(66,86)+pf(98,86,120,86)+bl(166,86,'5d 6d 7d',{ab:27,glatt:1,k:.56})+pf(210,86,232,86)+k(262,86,'Q','c')+[['ziehen',66],['auslegen',166],['abwerfen',262]].map(function(a){return tx(a[1],140,a[0],13)}).join('')},
 {t:'Mit 51 rauskommen',x:'Beim ersten Auslegen brauchst du mindestens <b>51 Punkte</b>. Folgen in einer Farbe oder gleiche Werte in verschiedenen Farben, je mindestens drei Karten.',
  b:bl(92,66,'Jh Qh Kh',{ab:42,glatt:1,k:.85})+bl(232,66,'7p 7d 7c',{ab:42,glatt:1,k:.85})+tx(92,122,'30',18,'#ffd766')+tx(232,122,'21',18,'#ffd766')+tx(162,154,'30 + 21 = 51, reicht genau',15)},
 {t:'Abrechnung',x:'Fertig werden bringt <b>−30</b>. Die anderen zählen ihre Handkarten, ein Joker 15. Wer noch nicht rausgekommen ist, bekommt 100. Am Ende gewinnt, wer die <b>wenigsten</b> Punkte hat.',
  b:ko(64,92,GR,'fertig',{krone:1})+tx(64,44,'−30',20,gruen)+ko(160,92,B,'5, K, Joker')+tx(160,44,'+30',20,rosa)+ko(256,92,RO,'nichts gelegt')+tx(256,44,'+100',20,rosa)}]},
get 'arsch.html'(){return[
 {t:'Immer höher',x:'Werde alle Karten los. Auf jede Karte muss eine <b>höhere</b> folgen, die Farbe ist egal. Das Ass ist ganz oben.',
  b:k(44,88,'5','h')+pf(73,88,93,88)+k(122,88,'8','c')+pf(151,88,171,88)+k(200,88,'Q','d')+pf(229,88,249,88)+k(278,88,'A','p')},
 {t:'Gleich viele',x:'Du darfst auch ein Paar, drei oder vier Gleiche legen. Der Nächste braucht dann <b>genauso viele</b>, aber höhere. Wer passt, ist raus, bis abgeräumt wird.',
  b:bl(74,80,'6h 6c',{ab:36,glatt:1})+pf(128,80,152,80)+bl(206,80,'10d 10p',{ab:36,glatt:1})+ja(262,80)+tx(160,146,'Paar auf Paar',14)},
 {t:'Revolution',x:'<b>Vier Gleiche</b> drehen die Reihenfolge um: Plötzlich sind kleine Karten stark. Bis zur nächsten Revolution oder Runde.',
  b:bl(110,72,'7p 7h 7d 7c',{ab:38,glatt:1,k:.9})+pf(216,72,244,72)+k(278,72,'3','c',{hell:1,k:.9})+tx(160,142,'jetzt schlägt die 3 das Ass',14)},
 {t:'Präsident oder nicht',x:'Der Erste wird Präsident, der Letzte Arschloch. Ab Runde 2 gibt der Letzte dem Präsidenten seine <b>zwei besten Karten</b> und bekommt zwei beliebige zurück.',
  b:ko(64,94,GE,'Präsident',{krone:1,k:1.15})+ko(256,94,'#8a6a4a','Arschloch',{k:1.15})+pf(216,66,104,66)+k(150,52,'A','h',{k:.5})+k(174,52,'K','p',{k:.5})+pf(104,112,216,112,'#fff8')+ru(150,128,{k:.5})+ru(174,128,{k:.5})}]},
get 'baloot.html'(){return[
 {t:'Zwei gegen zwei',x:'Jeder bekommt fünf Karten, eine liegt offen. Wer <b>kauft</b>, bekommt sie und bestimmt das Spiel. Danach hat jeder acht Karten.',
  b:k(160,88,'J','h',{hell:1,k:.95})+ko(66,98,RO)+ko(254,98,RO)+ko(160,22,B,'',{k:.72})+sp(86,48,'Hokum!',{b:78})+ko(160,158,B,'',{k:.72})+tx(206,28,'Partner',12)+tx(196,168,'Du',12)},
 {t:'Sun oder Hokum',x:'<b>Sun</b> ist ohne Trumpf, das Ass ist oben. Bei <b>Hokum</b> gibt es eine Trumpffarbe, und dort stehen Bube und 9 ganz oben. Sun geht vor Hokum.',
  b:tx(40,56,'Sun',15,'#ffd766')+bl(190,52,'A. 10. K. Q. J.'.replace(/\./g,'d'),{ab:42,glatt:1,k:.72})+tx(40,132,'Hokum',15,'#ffd766')+bl(190,128,'Jh 9h Ah 10h Kh',{ab:42,glatt:1,k:.72})},
 {t:'Bedienen und stechen',x:'Farbe bedienen ist Pflicht. Kannst du nicht, musst du <b>stechen</b>, außer dein Partner liegt schon vorn. Liegt Trumpf an, musst du höher gehen, wenn du kannst.',
  b:stich(['Kc','9c','7h','8c'],2)+tx(254,140,'Trumpf sticht',13,'#ffd766')},
 {t:'Projekte',x:'Vor dem ersten Stich zählen Folgen in einer Farbe: <b>drei</b> heißen Sira, <b>vier</b> Fünfzig, <b>fünf</b> Hundert. Nur das Team mit dem höchsten bekommt Punkte. Trumpfkönig und -dame zusammen sind Baloot und geben immer 2.',
  b:bl(84,62,'7c 8c 9c',{ab:38,glatt:1,k:.8})+tx(84,116,'Sira',14)+bl(232,62,'Kh Qh',{ab:42,glatt:1,k:.95,hell:1})+tx(232,116,'Baloot: +2',14,'#ffd766')+tx(160,154,'Hokum zählt 16, Sun 26 Punkte',13)}]}
};
});
/* ---------- Party ---------- */
Lernen.buch(function(M){
var tx=M.tx,pf=M.pfeil,bo=M.bogen,ja=M.ja,ne=M.nein,sc=M.schild,ko=M.kopf,sp=M.blase,re=M.re,ci=M.ci,li=M.li,T=M.T,R=M.R,G=M.G,B=M.BLAU,GR=M.GRUEN,GE=M.GELB,RO=M.ROT,LI=M.LILA;
function handy(x,y,s,r,f){return M.g(x,y,r||0,re(-26,-44,52,90,10,'#0006')+re(-26,-46,52,90,10,'#15161b')+re(-22,-40,44,78,6,f||'#fffaf0')+s)}
function wort(x,y,t,f,c,b){b=b||Math.max(58,t.length*8+16);return re(x-b/2,y-13,b,28,7,'#0005')+re(x-b/2,y-15,b,28,7,f||'#fffaf0')+tx(x,y+4,t,12.5,c||T)}
function uhr(x,y,r,a){return ci(x,y,r,'#fffaf0')+M.pfad('M'+x+' '+y+'V'+(y-r+4)+'A'+(r-4)+' '+(r-4)+' 0 0 1 '+(x+(r-4)*Math.sin(a)).toFixed(1)+' '+(y-(r-4)*Math.cos(a)).toFixed(1)+'Z',RO)+ci(x,y,r,'none','stroke="#15161b" stroke-width="4"')}
return{
get 'impostor.html'(){return[
 {t:'Einer weiß von nichts',x:'Alle sehen heimlich <b>dasselbe Wort</b>, nur der Impostor nicht. Er muss so tun, als wüsste er es.',
  b:[['Pizza'],['Pizza'],['?'],['Pizza']].map(function(a,i){return handy(50+i*73,86,tx(0,8,a[0],a[0]==='?'?34:13,a[0]==='?'?'#fff':T),0,a[0]==='?'?RO:0)}).join('')+tx(196,158,'Impostor',13,'#ff9aa0')},
 {t:'Ein Wort reicht',x:'Reihum sagt jeder <b>ein Wort</b>, das dazu passt. Nicht zu eindeutig, sonst hilfst du dem Impostor. Nicht zu vage, sonst wirkst du verdächtig.',
  b:ko(50,112,GR)+ko(124,112,B)+ko(198,112,RO)+ko(272,112,GE)+sp(58,54,'rund',{b:58})+sp(132,54,'Ofen',{b:58})+sp(205,54,'lecker',{b:64})+sp(277,54,'Italien',{b:68})},
 {t:'Abstimmen',x:'Am Ende wählt ihr, wer raus soll. Fliegt der Impostor auf, darf er das Wort noch <b>raten</b>. Trifft er, gewinnt er doch.',
  b:ko(198,76,RO,'',{k:1.3})+ko(50,112,GR)+ko(124,142,B,'',{k:.8})+ko(284,118,GE)+pf(72,98,160,80)+pf(140,128,174,104)+pf(264,102,230,88)},
 {t:'Vier Spielarten',x:'<b>Spion:</b> Alle kennen den Ort, nur einer nicht, ihr stellt euch Fragen. <b>Anderes Wort:</b> Einer hat ein ähnliches und weiß es nicht. <b>Zahlen:</b> Einer hat eine andere Frage beantwortet.',
  b:wort(80,58,'Flughafen')+wort(80,98,'Wo sind wir?',RO,'#fff',104)+wort(212,58,'Kaffee',0,0,70)+wort(284,58,'Tee',GE,0,46)+[8,9,2,7].map(function(n,i){return ci(184+i*36,112,15,n===2?RO:'#fffaf0')+tx(184+i*36,118,n,16,n===2?'#fff':T)}).join('')}]},
get 'fakt.html'(){return[
 {t:'Stimmt das?',x:'Alle sehen dieselbe Behauptung und haben <b>20 Sekunden</b>. Wisch nach rechts für Fakt, nach links für Fake.',
  b:re(104,40,112,92,14,'#0005')+re(104,37,112,92,14,'#fffaf0')+tx(160,76,'Honig wird',14,T)+tx(160,96,'nie schlecht',14,T)+pf(92,84,40,84,'#ff8a8f')+pf(228,84,280,84,'#6fd6a0')+tx(56,120,'Fake',15,'#ff9aa0')+tx(264,120,'Fakt',15,'#8fe0b4')},
 {t:'Mit Risiko',x:'Richtig gibt 1 Punkt. Bist du dir ganz sicher, schalte <b>Risiko</b> ein: Dann sind es 2, aber ein Fehler kostet 1.',
  b:sc(84,56,'normal')+tx(84,104,'+1',34,'#8fe0b4')+tx(84,138,'0',22,'#fff9')+M.li('M160 36V146','#ffffff30',2)+sc(236,56,'Risiko',G,'#2a1a00')+tx(236,104,'+2',34,'#8fe0b4')+tx(236,138,'−1',22,'#ff9aa0')}]},
get 'stadt.html'(){return[
 {t:'Ein Buchstabe, alle Felder',x:'Ein <b>Buchstabe</b> wird gezogen. Alle füllen gleichzeitig ihren Zettel aus, jedes Wort beginnt mit diesem Buchstaben.',
  b:ci(62,88,36,G)+tx(62,104,'B',46,'#2a1a00')+re(124,30,166,118,10,'#fffaf0')+[['Stadt','Berlin'],['Land','Belgien'],['Fluss','Bode'],['Tier','Biber']].map(function(a,i){return tx(158,54+i*27,a[0],12,'#8b7a63')+tx(238,54+i*27,a[1],15,'#22304f')+li('M134 '+(62+i*27)+'H280','#e0d2b6',1.2)}).join('')},
 {t:'Stopp!',x:'Wer alles ausgefüllt hat, ruft <b>Stopp</b>. Dann ist für alle sofort Schluss.',
  b:ko(96,112,RO)+sp(160,56,'Stopp!',{f:RO,c:'#fff',b:96})+uhr(246,96,30,2.2)},
 {t:'Auswerten',x:'Hat nur einer etwas: <b>20</b>. Hat keiner dasselbe: <b>10</b>. Doppelte zählen <b>5</b>. Gilt ein Wort nicht, tippst du es an. Ist mehr als die Hälfte dagegen, fliegt es raus.',
  b:[['Bode','20','sonst keiner'],['Biber','10','eigenes Wort'],['Berlin','5','doppelt']].map(function(a,i){return wort(74,46+i*44,a[0],0,0,86)+tx(160,52+i*44,a[1],22,'#ffd766')+tx(244,51+i*44,a[2],13)}).join('')}]},
get 'wolf.html'(){return[
 {t:'Das Dorf und die Wölfe',x:'Jeder bekommt heimlich eine Rolle. Die <b>Werwölfe</b> wollen das Dorf fressen, das <b>Dorf</b> will sie finden. Das Handy leitet das Spiel, ihr braucht niemanden dafür.',
  b:[['Wolf',RO],['Dorf',B],['Dorf',B],['Seherin',LI],['Wolf',RO]].map(function(a,i){return ko(40+i*60,90,a[1],a[0])}).join('')+M.pfad('M30 84l-4 -16l10 7ZM50 84l4 -16l-10 7ZM270 84l-4 -16l10 7ZM290 84l4 -16l-10 7Z',RO)},
 {t:'Nachts',x:'Alle tippen auf ihr Handy, damit keiner etwas merkt. Die Wölfe wählen ein Opfer, die <b>Seherin</b> prüft jemanden, der <b>Leibwächter</b> beschützt eine Person.',
  b:re(0,0,320,180,0,'#0a1030','opacity=".55"')+M.pfad('M262 26A26 26 0 1 0 286 62A21 21 0 0 1 262 26Z','#ffe9a8')+ko(66,112,RO,'wählt')+ko(160,112,LI,'schaut')+ko(254,112,GR,'schützt')},
 {t:'Am Tag',x:'Morgens erfahrt ihr, wer fehlt. Dann redet ihr und <b>stimmt ab</b>, wer verjagt wird. Lügen ist erlaubt, sogar nötig.',
  b:ci(160,34,17,'#ffd766')+ko(160,116,B,'')+ko(70,122,GR)+ko(250,122,RO)+sp(82,68,'Du warst das!',{b:112})+sp(240,68,'Ich? Nie!',{b:84})},
 {t:'Wer gewinnt',x:'Das Dorf gewinnt, wenn <b>kein Wolf</b> mehr da ist. Die Wölfe gewinnen, sobald sie <b>genauso viele</b> sind wie der Rest. Der Jäger darf noch einen mitnehmen, und der Narr gewinnt, wenn ihr ihn verjagt.',
  b:ko(50,80,RO)+ko(96,80,RO)+tx(160,92,'=',34)+ko(224,80,B)+ko(270,80,B)+sc(160,146,'dann gewinnen die Wölfe')}]},
get 'kritzel.html'(){return[
 {t:'Einer malt, alle raten',x:'Wer dran ist, sucht sich ein Wort aus und <b>zeichnet</b> es. Die anderen sehen jeden Strich sofort auf ihrem Handy.',
  b:re(40,30,150,112,12,'#fffaf0')+M.li('M70 118V82L115 52L160 82V118ZM104 118V96H126V118',T,4)+M.li('M176 128L214 90',M.ORANGE,9)+ko(258,92,B,'malt')},
 {t:'Schnell tippen',x:'Schreib deine Vermutung. Je <b>schneller</b> du es hast, desto mehr Punkte. Bist du nah dran, siehst nur du den Hinweis. Mit der Zeit werden Buchstaben aufgedeckt.',
  b:['H','_','_','S'].map(function(c,i){return tx(112+i*32,58,c,30,c==='_'?'#fff8':'#ffd766')}).join('')+sp(90,112,'Hütte',{b:74})+ne(140,112)+sp(216,112,'Haus',{b:70,f:'#2c9c5e',c:'#fff'})+ja(266,112)},
 {t:'Auch der Maler bekommt Punkte',x:'Errät jemand dein Bild, bekommst du auch etwas. Mal also deutlich und fang mit dem <b>Wichtigsten</b> an. Buchstaben und Zahlen sind unfair.',
  b:ko(90,92,B,'malt',{krone:1})+tx(90,42,'',1)+ko(190,92,GR,'1. richtig')+ko(262,92,GE,'2. richtig')+tx(190,50,'viel',16,'#8fe0b4')+tx(262,50,'weniger',14,'#ffd766')}]},
get 'eher.html'(){return[
 {t:'Wer würde eher?',x:'Alle sehen dieselbe Frage und tippen <b>heimlich</b> auf jemanden aus der Runde. Dich selbst darfst du auch wählen.',
  b:re(40,26,240,44,14,'#fffaf0')+tx(160,54,'… zu spät zur eigenen Feier kommen?',12.5,T)+ko(70,118,RO)+ko(130,118,B)+ko(190,118,GR)+ko(250,118,GE)+pf(160,76,188,96)},
 {t:'Denk wie die anderen',x:'Dann wird aufgedeckt. Hast du so gewählt wie die <b>Mehrheit</b>, bekommst du 1 Punkt.',
  b:[[70,RO,1],[130,B,0],[190,GR,4],[250,GE,1]].map(function(a){for(var s=ko(a[0],118,a[1]),i=0;i<a[2];i++)s+=ci(a[0],88-i*16,6.5,a[2]===4?G:'#fff9');return s}).join('')+sc(262,48,'+1 Punkt',G,'#2a1a00')}]},
get 'umschreib.html'(){return[
 {t:'Erklären ohne die Wörter',x:'Einer erklärt den Begriff oben, sein Team rät. Die <b>fünf Wörter</b> darunter sind verboten, auch Teile davon.',
  b:re(40,16,112,148,12,'#0005')+re(40,13,112,148,12,'#fffaf0')+re(40,13,112,34,12,RO)+tx(96,36,'Strand',17,'#fff')+['Sand','Meer','Urlaub','Sonne','baden'].map(function(w,i){return tx(96,68+i*20,w,13.5,T)}).join('')+ko(222,122,B)+sp(238,58,'Da ist es heiß',{b:122})},
 {t:'Das andere Team passt auf',x:'Die Gegner lesen mit und drücken <b>Verboten</b>, wenn dir eins herausrutscht. Dann geht der Punkt an sie. Den Begriff selbst sagen und Gesten gelten auch nicht.',
  b:sp(100,60,'Am Meer …',{b:98})+ko(70,124,B)+M.re(176,50,112,46,14,'#0005')+re(176,46,112,46,14,RO)+tx(232,75,'Verboten!',17,'#fff')+ko(232,134,GE,'',{k:.9})}]},
get 'funk.html'(){return[
 {t:'Zwanzig Wörter',x:'Zwei Teams suchen ihre Wörter auf dem Brett. Nur die <b>Funker</b> sehen, welches Wort wem gehört.',
  b:['Bank','Stern','Maus','Ring','Birne','Schloss','Feder','Nagel','Löwe','Brücke','Pass','Kiwi'].map(function(w,i){return wort(56+i%4*70,42+(i/4|0)*42,w,[0,RO,0,B,B,0,RO,0,0,B,'#15161b',RO][i],[1,3,4,6,9,10,11].indexOf(i)>=0?'#fff':T,62)}).join('')},
 {t:'Ein Wort, eine Zahl',x:'Der Funker sendet <b>ein Wort</b> und wie viele Felder dazu passen. „Himmel, 2“ heißt: Zwei eurer Wörter haben etwas mit Himmel zu tun.',
  b:ko(62,112,RO,'Funker')+sp(104,50,'Himmel, 2',{b:106})+wort(228,62,'Stern',RO,'#fff',78)+wort(228,106,'Feder',RO,'#fff',78)+ja(280,60)+ja(280,104)},
 {t:'Vorsicht, Störsender',x:'Das Team deckt auf, solange es trifft. Ein falsches Wort beendet den Zug. Wer den <b>Störsender</b> erwischt, hat sofort verloren.',
  b:wort(84,70,'Löwe',0,0,78)+tx(84,116,'Zug vorbei',13)+wort(232,70,'Pass','#15161b','#fff',78)+M.li('M190 40l12 10M274 40l-12 10M232 28v12M190 100l12 -8M274 100l-12 -8',RO,4)+tx(232,128,'alles verloren',13,'#ff9aa0')}]},
get 'welle.html'(){return[
 {t:'Einer kennt das Ziel',x:'Auf der Skala liegt zwischen zwei Gegensätzen ein <b>Ziel</b>, zum Beispiel zwischen Kalt und Heiß. Nur einer darf es sehen.',
  b:M.pfad('M80 130A80 80 0 0 1 240 130Z','#fff4e0')+M.pfad('M160 130L196 58.500A80 80 0 0 1 222 79Z','#ffd35c')+M.pfad('M160 130L204 63A80 80 0 0 1 215 72Z',RO)+M.li('M74 130A86 86 0 0 1 246 130',G,10)+re(70,130,180,14,4,G)+re(40,152,92,24,9,'#5fd3ff')+tx(86,169,'Kalt',14,T)+re(188,152,92,24,9,'#ff8a5c')+tx(234,169,'Heiß',14,T)},
 {t:'Ein Hinweis',x:'Wer das Ziel sieht, sagt ein Wort, das genau an diese Stelle passt. Zahlen und die beiden Wörter selbst sind verboten.',
  b:ko(70,112,G,'D')+sp(176,58,'Kaffee nach zehn Minuten',{b:190})+tx(176,120,'also eher warm als heiß',14)},
 {t:'Zeiger stellen',x:'Die anderen ziehen den Zeiger dahin, wo sie das Ziel vermuten. Genau getroffen gibt <b>4 Punkte</b>, knapp daneben 3 oder 2. Zu dritt rät jeder für sich, und wer den Hinweis gab, bekommt den Schnitt.',
  b:M.pfad('M70 140A90 90 0 0 1 250 140Z','#fff4e0')+[[52,84,'#ffd35c'],[58,78,'#ff9140'],[64,72,RO]].map(function(a){function P(v){var w=Math.PI*(1-v/100);return(160+90*Math.cos(w)).toFixed(1)+' '+(140-90*Math.sin(w)).toFixed(1)}return M.pfad('M160 140L'+P(a[0])+'A90 90 0 0 1 '+P(a[1])+'Z',a[2])}).join('')+li('M160 140L194 62',T,7)+li('M160 140L194 62','#fff',3)+ci(160,142,14,RO)+tx(212,46,'4',20,'#ffd766')}]},
get 'schaetz.html'(){return[
 {t:'Wer schätzt am besten?',x:'Alle bekommen dieselbe Frage und tippen heimlich eine <b>Zahl</b>. Wissen musst du es nicht, nur möglichst nah dran sein.',
  b:re(30,26,260,40,14,'#fffaf0')+tx(160,51,'Wie hoch ist der Brocken in Metern?',13.5,T)+[['900',RO],['1100',B],['2500',GR]].map(function(a,i){return ko(76+i*84,118,a[1],a[0])}).join('')},
 {t:'Punkte',x:'Wer am <b>nächsten dran</b> ist, bekommt 2 Punkte, ab drei Tipps der Zweite 1. Genau getroffen gibt 1 extra.',
  b:li('M34 96H286','#fff8',4)+[[88,RO,'900'],[132,B,'1100'],[262,GR,'2500']].map(function(a){return ci(a[0],96,10,a[1])+tx(a[0],130,a[2],13)}).join('')+M.pfad('M140 84L133 70H147Z',G)+tx(140,60,'1141',17,'#ffd766')+tx(132,154,'+2',18,'#8fe0b4')+tx(88,154,'+1',18,'#8fe0b4')}]},
get 'werbin.html'(){return[
 {t:'Handy an die Stirn',x:'Auf dem Handy steht ein Begriff. Alle sehen ihn, <b>nur du nicht</b>. Halt es quer an die Stirn, mit dem Display zu den anderen.',
  b:M.g(110,104,0,ci(0,8,34,'#f0c39a')+M.pfad('M-34 2A34 34 0 0 1 34 2Q0 -18 -34 2Z','#4a2b16')+ci(-11,14,3.4,T)+ci(11,14,3.4,T)+li('M-9 27Q0 33 9 27',T,3))+re(60,44,100,46,9,'#15161b')+re(65,48,90,38,5,'#fffaf0')+tx(110,73,'Pinguin',17,T)+sp(238,70,'Bin ich ein Tier?',{b:130})+sp(252,122,'Ja!',{b:52,f:GR,c:'#fff',rechts:1})},
 {t:'Zwei Arten zu spielen',x:'<b>Reihum:</b> Jeder hat ein eigenes Handy und fragt, bis ein Nein kommt. <b>Auf Zeit:</b> Ein Handy genügt, die anderen geben Hinweise und du errätst so viele Begriffe wie möglich.',
  b:ko(50,92,RO)+ko(96,92,B)+ko(142,92,GR)+tx(96,50,'reihum',14)+li('M178 36V146','#ffffff30',2)+uhr(212,104,23,3.2)+handy(272,104,tx(0,8,'?',28,T))+tx(242,42,'auf Zeit',14)}]},
get 'bombe.html'(){return[
 {t:'Die Lunte brennt',x:'Keiner weiß, wie lange noch. Wer die Bombe hat, sagt laut etwas, das zur <b>Aufgabe</b> passt, und gibt sie weiter.',
  b:re(24,28,150,40,12,'#fffaf0')+tx(99,53,'Tiere mit Fell',15,T)+ci(226,104,36,'#15161b')+ci(214,92,8,'#fff5')+re(216,62,20,12,3,'#3a3d48')+li('M226 62Q232 38 254 40','#c9a56a',4)+M.z('s',258,38,26,GE)+sp(90,112,'Katze!',{b:78})},
 {t:'Weitergeben, schnell',x:'Nichts darf <b>doppelt</b> kommen. Ob ein Wort gilt, entscheidet ihr gemeinsam. Bei wem sie hochgeht, der verliert ein Leben oder bekommt einen Strafpunkt.',
  b:ko(50,110,RO)+ko(124,110,B)+ko(198,110,GR)+ko(272,110,GE)+bo(56,76,120,76,20)+bo(130,76,194,76,20)+M.z('s',272,64,58,'#ff9a3a')+M.z('s',272,64,34,'#ffe28a')},
 {t:'Sonderbomben',x:'Manchmal dreht sich die <b>Richtung</b>, die Lunte brennt <b>doppelt schnell</b> oder du darfst nur <b>zeigen</b> und nichts sagen.',
  b:[60,160,260].map(function(x){return ci(x,78,28,'#15161b')}).join('')+li('M48 74h24l-6 -6M72 84h-24l6 6','#fff',4)+M.pfad('M164 60L148 82H160L156 98L174 74H162Z',GE)+li('M250 70h20M252 78h16','#fff',4)+li('M248 92L272 64',RO,4)+['umgedreht','schneller','nur zeigen'].map(function(t,i){return tx(60+i*100,132,t,13)}).join('')}]}
};
});
/* ---------- Brett ---------- */
Lernen.buch(function(M){
var k=M.karte,tx=M.tx,pf=M.pfeil,bo=M.bogen,ra=M.raster,ja=M.ja,ne=M.nein,sc=M.schild,ko=M.kopf,sp=M.blase,re=M.re,ci=M.ci,li=M.li,pfd=M.pfad,st=M.stein,wu=M.wuerfel,z=M.z,T=M.T,R=M.R,G=M.G,E=M.ELF,B=M.BLAU,GR=M.GRUEN,GE=M.GELB,RO=M.ROT,LI=M.LILA;
var gruen='#8fe0b4',rosa='#ff9aa0',H='#f0dcb4',D='#9a6238',DU='#2b2f3c',HE='#fffaf0';
/* Brett mit n x m Feldern, abwechselnd hell und dunkel */
function brett(x,y,g,n,m,ab){for(var s=re(x-5,y-5,n*g+10,m*g+10,7,'#5a3018'),j=0;j<m;j++)for(var i=0;i<n;i++)s+=re(x+i*g,y+j*g,g,g,0,(i+j+(ab||0))%2?D:H);return s}
function mi(x,g,i){return x+g*i+g/2}
function fig(x,y,f,g){g=g||1;return M.g(x,y,0,ci(0,17,13,'#0004')+pfd('M-11 18C-11 6 -6 2 -4 -3H4C6 2 11 6 11 18Z',f,'stroke="#0005" stroke-width="1.500"')+ci(0,-9,8,f,'stroke="#0005" stroke-width="1.500"'),g)}
/* Schachfiguren, schlicht */
var SF={b:'M-9 16H9L6 9H4C4 3 3 0 2.500 -2A6 6 0 1 0 -2.500 -2C-3 0 -4 3 -4 9H-6Z',t:'M-11 16H11L8 9V-4H10V-14H5.500V-10H2.500V-14H-2.500V-10H-5.500V-14H-10V-4H-8V9Z',s:'M-11 16H10C11 2 9 -9 -1 -15L-3 -11C-9 -8 -12 -3 -13 2L-9 5L-3 2C-2 7 -10 9 -11 16Z',l:'M-10 16H10L6 10C10 2 6 -7 0 -15C-6 -7 -10 2 -6 10Z',d:'M-11 16H11L9 8L14 -9L7 -1L5 -14L0 -3L-5 -14L-7 -1L-14 -9L-9 8Z',k:'M-11 16H11L9 9C15 2 12 -6 5 -5C4 -6 3 -7 1.500 -7.500V-10H5V-13H1.500V-17H-1.500V-13H-5V-10H-1.500V-7.500C-3 -7 -4 -6 -5 -5C-12 -6 -15 2 -9 9Z'};
function sf(x,y,n,f,g){return M.g(x,y,0,pfd(SF[n],f,'stroke="'+(f===HE?'#3a2413':'#fff6')+'" stroke-width="1.600" stroke-linejoin="round"'),g||1)}
function punkt(x,y){return ci(x,y,6,G,'stroke="#6b4a10" stroke-width="1.500"')}
function hex(x,y,r,f,t,c){for(var p=[],i=0;i<6;i++)p.push((x+r*Math.sin(i*Math.PI/3)).toFixed(1)+' '+(y-r*Math.cos(i*Math.PI/3)).toFixed(1));return pfd('M'+p.join('L')+'Z',f,'stroke="#f3e2bd" stroke-width="3"')+(t?ci(x,y,11,HE)+tx(x,y+5,t,13,c||T):'')}
function haus(x,y,f,g){return M.g(x,y,0,pfd('M-10 10V-2L0 -11L10 -2V10Z',f,'stroke="#0007" stroke-width="2" stroke-linejoin="round"'),g||1)}
function hof(x,y,f,g){return M.g(x,y,0,pfd('M-14 10V-3L-5 -12L4 -3V0H14V10Z',f,'stroke="#0007" stroke-width="2" stroke-linejoin="round"'),g||1)}
function schiff(x,y,n,g,f){return re(x+3,y+4,n*g-6,g-8,(g-8)/2,f||'#8d97a8')+Array.apply(0,Array(n)).map(function(_,i){return ci(x+g*i+g/2,y+g/2,3,'#39414f')}).join('')}
function meer(x,y,g,n,m){for(var s=re(x-4,y-4,n*g+8,m*g+8,7,'#123a5c'),j=0;j<m;j++)for(var i=0;i<n;i++)s+=re(x+i*g+.7,y+j*g+.7,g-1.4,g-1.4,3,'#2a6ea6');return s}
return{
get 'schach.html'(){return[
 {t:'Das Ziel',x:'Weiß fängt an. Ziel ist <b>Matt</b>: Der gegnerische König wird angegriffen und kann nicht mehr entkommen.',
  b:brett(100,26,32,4,4)+sf(mi(100,32,3),mi(26,32,0)+1,'k',DU,.85)+sf(mi(100,32,3),mi(26,32,1)+1,'d',HE,.85)+sf(mi(100,32,2),mi(26,32,2)+1,'k',HE,.85)+pf(266,74,240,74)+tx(286,79,'Matt',14,'#ffd766')},
 {t:'So ziehen die Figuren',x:'Der <b>Turm</b> zieht gerade, der <b>Läufer</b> schräg, die <b>Dame</b> beides. Alle drei so weit sie wollen, aber nicht über andere hinweg.',
  b:[['t',[[0,2],[1,2],[3,2],[4,2],[2,0],[2,1],[2,3],[2,4]]],['l',[[0,0],[1,1],[3,3],[4,4],[4,0],[3,1],[1,3],[0,4]]],['d',[[0,2],[1,2],[3,2],[4,2],[2,0],[2,1],[2,3],[2,4],[0,0],[1,1],[3,3],[4,4],[4,0],[3,1],[1,3],[0,4]]]].map(function(a,i){var x=14+i*102,g=18;return brett(x,34,g,5,5)+a[1].map(function(p){return ci(mi(x,g,p[0]),mi(34,g,p[1]),3.6,G,'stroke="#6b4a10"')}).join('')+sf(mi(x,g,2),mi(34,g,2)+1,a[0],HE,.58)+tx(x+45,152,['Turm','Läufer','Dame'][i],14)}).join('')},
 {t:'Springer, König, Bauer',x:'Der <b>Springer</b> springt um die Ecke, auch über andere. Der <b>König</b> geht ein Feld. Der <b>Bauer</b> geht vorwärts, schlägt aber schräg. Vom Start darf er zwei Felder.',
  b:[['s',[[1,0],[3,0],[0,1],[4,1],[0,3],[4,3],[1,4],[3,4]]],['k',[[1,1],[2,1],[3,1],[1,2],[3,2],[1,3],[2,3],[3,3]]],['b',[[2,1],[2,0]]]].map(function(a,i){var x=14+i*102,g=18;return brett(x,34,g,5,5)+a[1].map(function(p){return ci(mi(x,g,p[0]),mi(34,g,p[1]),3.6,G,'stroke="#6b4a10"')}).join('')+(i===2?sf(mi(x,g,1),mi(34,g,1)+1,'b',DU,.5)+ci(mi(x,g,1),mi(34,g,1),8.500,'none','stroke="'+RO+'" stroke-width="2.500"'):'')+sf(mi(x,g,2),mi(34,g,2)+1,a[0],HE,.58)+tx(x+45,152,['Springer','König','Bauer'][i],14)}).join('')},
 {t:'Rochade',x:'Haben König und Turm noch nie gezogen und ist der Weg frei, geht der König <b>zwei Felder</b> zum Turm, und der Turm springt daneben. So steht dein König sicher.',
  b:brett(96,34,32,4,1)+sf(112,51,'k',HE,.85)+sf(208,51,'t',HE,.85)+pf(160,76,160,96)+brett(96,110,32,4,1)+sf(176,127,'k',HE,.85)+sf(144,127,'t',HE,.85)},
 {t:'Umwandeln und Remis',x:'Erreicht ein Bauer das andere Ende, wird er zur <b>Dame</b> oder einer anderen Figur. Kann jemand nicht ziehen und steht nicht im Schach, ist es <b>Patt</b>, also unentschieden.',
  b:brett(70,40,34,1,3)+sf(87,126,'b',HE,.9)+pf(87,106,87,82)+sf(87,57,'d',HE,.9)+tx(87,166,'wird zur Dame',13)+brett(194,40,34,3,3)+sf(211,58,'k',DU,.9)+sf(245,126,'d',HE,.9)+tx(245,166,'kein Feld frei: Patt',13)}]},
get 'dame.html'(){return[
 {t:'Schräg nach vorn',x:'Steine ziehen ein Feld <b>schräg nach vorn</b>, immer auf den dunklen Feldern.',
  b:brett(80,26,32,5,4)+st(160,138,12,E)+pf(152,126,136,114)+pf(168,126,184,114)+st(128,42,12,DU)+st(224,74,12,DU)},
 {t:'Schlagen ist Pflicht',x:'Steht ein Gegner vor dir und dahinter ist frei, <b>musst</b> du springen und ihn schlagen. Kannst du danach weiterschlagen, geht es gleich weiter.',
  b:brett(80,26,32,5,4)+st(96,138,12,E)+st(128,106,12,DU)+bo(98,124,160,80,10)+ci(160,74,12,'none','stroke="#fff4dd" stroke-width="2.500" stroke-dasharray="4 4"')+ne(128,106)+tx(276,94,'musst du',13,'#ffd766')},
 {t:'Die Dame',x:'Erreicht dein Stein die letzte Reihe, wird er zur <b>Dame</b>. Sie zieht und schlägt beliebig weit über die Schrägen. Wer nicht mehr ziehen kann, verliert.',
  b:brett(80,26,32,5,4)+st(128,42,12,E,{krone:1,hell:1})+pf(138,52,214,128)+pf(118,52,104,66)}]},
get 'muehle.html'(){return[
 {t:'Erst setzen',x:'Ihr setzt abwechselnd je <b>neun Steine</b> auf freie Punkte. Danach ziehst du entlang der Linien zum nächsten freien Punkt.',
  b:re(86,16,148,148,10,'#c99a62')+[[14,120],[36,76],[58,32]].map(function(a){return re(86+a[0],16+a[0],a[1],a[1],0,'none','stroke="#3a2413" stroke-width="3"')}).join('')+li('M160 30V74M160 106V150M100 90H144M176 90H220','#3a2413',3)+st(100,30,10,E)+st(160,52,10,DU)+st(198,128,10,E)+st(220,90,10,DU)+pf(198,118,198,98)},
 {t:'Eine Mühle bauen',x:'<b>Drei in einer Reihe</b> auf einer Linie sind eine Mühle. Dann nimmst du dem Gegner einen Stein weg, aber keinen aus seiner eigenen Mühle.',
  b:re(40,40,240,100,10,'#c99a62')+li('M70 66H190','#3a2413',3.5)+st(70,66,13,E,{hell:1})+st(130,66,13,E,{hell:1})+st(190,66,13,E,{hell:1})+st(240,110,13,DU)+ne(240,110)+tx(130,112,'Mühle!',17,'#3a2413')},
 {t:'Auf und zu',x:'Schieb einen Stein aus der Mühle und wieder zurück: Jedes Mal darfst du nehmen. Mit nur <b>drei Steinen</b> darfst du springen, mit <b>zwei</b> hast du verloren.',
  b:re(40,40,240,100,10,'#c99a62')+li('M80 68H240M160 68V114','#3a2413',3.5)+st(80,68,13,E)+st(240,68,13,E)+ci(160,68,13,'none','stroke="#3a2413" stroke-width="2.500" stroke-dasharray="4 5"')+st(160,116,13,E,{hell:1})+pf(180,112,180,76)+pf(140,76,140,112)}]},
get 'reversi.html'(){return[
 {t:'Einschließen',x:'Leg deinen Stein so, dass eine Reihe fremder Steine zwischen ihm und einem deiner Steine liegt: gerade oder schräg. <b>Goldene Punkte</b> zeigen, wo es geht.',
  b:re(51,61,218,42,7,'#5a3018')+[0,1,2,3,4,5].map(function(i){return re(56.5+i*34.500,65,33,34,3,'#2f7a4f')}).join('')+[0,1,2,3].map(function(i){return st(73+i*34.500,82,13,i?E:DU)}).join('')+punkt(211,82)+tx(160,140,'Dunkel ist dran',14)},
 {t:'Umdrehen',x:'Alle eingeschlossenen Steine <b>drehen sich</b> auf deine Farbe. Kannst du nirgends legen, setzt du aus. Am Ende gewinnen die meisten Steine.',
  b:re(51,61,218,42,7,'#5a3018')+[0,1,2,3,4,5].map(function(i){return re(56.5+i*34.500,65,33,34,3,'#2f7a4f')}).join('')+[0,1,2,3,4].map(function(i){return st(73+i*34.500,82,13,DU,{hell:i===4})}).join('')+bo(108,58,176,58,18)+tx(160,140,'drei Steine gewonnen',14)},
 {t:'Ecken sind Gold wert',x:'Einen Stein in der <b>Ecke</b> dreht dir niemand mehr um. Vermeide Felder direkt daneben, sonst schenkst du sie dem Gegner.',
  b:re(95,25,130,130,8,'#5a3018')+[0,1,2,3].map(function(j){return[0,1,2,3].map(function(i){return re(100.5+i*30,30.500+j*30,29,29,3,(i===0||i===3)&&(j===0||j===3)?'#f3c545':i+j===1||i*j===1?'#a04a3a':'#2f7a4f')}).join('')}).join('')+st(115,45,11,DU)}]},
get 'vier.html'(){return[
 {t:'Spalte antippen',x:'Dein Stein fällt ganz nach unten oder auf den obersten Stein. Ihr wechselt euch ab.',
  b:re(82,38,156,122,12,'#2b62b8')+[0,1,2,3].map(function(j){return[0,1,2,3,4].map(function(i){var f={'2,3':RO,'1,3':GE,'2,2':GE}[i+','+j];return ci(100+i*30,54+j*30,11.500,f||'#12264a')}).join('')}).join('')+ci(160,20,11.500,RO)+pf(160,36,160,80)},
 {t:'Vier in einer Reihe',x:'Wer zuerst <b>vier Steine</b> nebeneinander, übereinander oder schräg hat, gewinnt. Bau am besten zwei Drohungen auf einmal, dann kann der andere nur eine verhindern.',
  b:re(82,28,156,122,12,'#2b62b8')+[0,1,2,3].map(function(j){return[0,1,2,3,4].map(function(i){var w=i+j===3,f=w?RO:{'1,3':GE,'2,3':GE,'2,2':GE,'3,3':RO,'3,2':GE,'3,1':RO,'4,3':GE}[i+','+j];return ci(100+i*30,44+j*30,11.500,f||'#12264a',w?'stroke="#fff" stroke-width="3"':'')}).join('')}).join('')}]},
get 'halma.html'(){return[
 {t:'Ab in die Ecke gegenüber',x:'Du hast zehn Figuren in einer Ecke des Sterns. Bring sie alle in die Ecke <b>genau gegenüber</b>.',
  b:pfd('M160 12L182 50H226L204 88L226 126H182L160 164L138 126H94L116 88L94 50H138Z','#c99a62','stroke="#5a3018" stroke-width="3"')+[[160,22],[154.500,31],[165.500,31],[149,40],[160,40],[171,40],[143.500,49],[154.500,49],[165.500,49],[176.500,49]].map(function(p){return ci(p[0],p[1],4.6,RO,'stroke="#0006"')}).join('')+[[160,154],[154.500,145],[165.500,145],[149,136],[160,136],[171,136],[143.500,127],[154.500,127],[165.500,127],[176.500,127]].map(function(p){return ci(p[0],p[1],4.6,'#5a3018')}).join('')+pf(160,60,160,116)},
 {t:'Gehen oder springen',x:'Ein Schritt auf ein freies Nachbarfeld oder ein <b>Sprung</b> über eine Figur auf das freie Feld dahinter. Geschlagen wird nichts.',
  b:re(30,46,260,90,12,'#c99a62')+[0,1,2,3,4,5,6].map(function(i){return ci(52+i*36,92,9,'#5a3018')}).join('')+ci(52,92,12,RO)+bo(56,76,86,80,12)+ci(160,92,12,RO)+ci(196,92,12,B)+bo(162,76,230,80,22)+tx(70,124,'Schritt',13,'#3a2413')+tx(196,124,'Sprung',13,'#3a2413')},
 {t:'Ketten bauen',x:'Nach einem Sprung darfst du gleich <b>weiterspringen</b>, auch mit Richtungswechsel. Lass dir Figuren als Brücke stehen, dann rast du übers ganze Brett.',
  b:re(20,40,280,104,12,'#c99a62')+[0,1,2,3,4,5,6,7].map(function(i){return ci(40+i*34.300,104,8,'#5a3018')}).join('')+ci(40,104,11.500,RO)+[1,3,5].map(function(i){return ci(40+i*34.300,104,11.500,[B,GR,B][(i-1)/2])}).join('')+bo(42,88,104,90,18)+bo(112,88,172,90,18)+bo(180,88,242,90,18)}]},
get 'schiffe.html'(){return[
 {t:'Flotte aufstellen',x:'Jeder versteckt fünf Schiffe mit <b>5, 4, 3, 3 und 2</b> Feldern. Sie dürfen sich nicht berühren, auch nicht über Eck.',
  b:meer(85,22,25,6,5.4|0)+schiff(85,22,5,25)+schiff(85,72,3,25)+schiff(185,72,2,25)+schiff(110,122,4,25)},
 {t:'Schießen',x:'Tipp auf ein Feld im Meer des Gegners. <b>Wasser</b>: Der andere ist dran. <b>Treffer</b>: Du schießt gleich noch einmal.',
  b:meer(85,30,30,5,4)+ci(130,75,8,'#fff','opacity=".85"')+ci(190,75,11,RO)+M.z('s',190,75,18,GE)+ci(220,75,11,RO)+M.z('s',220,75,18,GE)+pf(276,75,242,75)+tx(160,168,'daneben, Treffer, Treffer',13)},
 {t:'Klug suchen',x:'Schieß am Anfang im <b>Schachbrettmuster</b>, so entgeht dir kaum ein Schiff. Nach einem Treffer probierst du die vier Felder daneben. Wer zuerst alles versenkt, gewinnt.',
  b:meer(97,26,25,5,5)+[0,1,2,3,4].map(function(j){return[0,1,2,3,4].map(function(i){return(i+j)%2?'':ci(109.500+i*25,38.500+j*25,i===2&&j===2?9:5,i===2&&j===2?RO:'#fffc')}).join('')}).join('')+ci(159.500,63.500,8,'none','stroke="'+G+'" stroke-width="3"')+ci(159.500,113.500,8,'none','stroke="'+G+'" stroke-width="3"')+ci(134.500,88.500,8,'none','stroke="'+G+'" stroke-width="3"')+ci(184.500,88.500,8,'none','stroke="'+G+'" stroke-width="3"')}]},
get 'kniffel.html'(){return[
 {t:'Dreimal würfeln',x:'Du darfst bis zu <b>dreimal</b> werfen. Tipp Würfel an, um sie zu behalten, und wirf nur die anderen neu.',
  b:[4,4,4,2,1].map(function(n,i){return wu(62+i*49,76,n,{hell:i<3,r:i<3?0:i*7-24})}).join('')+tx(111,126,'behalten',14,'#ffd766')+tx(234,126,'neu werfen',14)},
 {t:'Ein Feld pro Runde',x:'Danach trägst du <b>genau ein Feld</b> ein. Oben zählen nur die passenden Augen. Kommst du dort auf 63, gibt es 35 Punkte extra. Passt nichts, streichst du ein Feld.',
  b:re(60,24,200,134,12,HE)+[['Dreier','9'],['Vierer','16'],['Fünfer',''],['Sechser','24']].map(function(a,i){return tx(108,52+i*28,a[0],15,T)+(i===1?re(190,34+i*28,54,25,7,G):'')+tx(217,52+i*28,a[1],16,T)+(i<3?li('M70 '+(62+i*28)+'H250','#e0d2b6',1.2):'')}).join('')},
 {t:'Die großen Muster',x:'Volles Haus <b>25</b>, kleine Straße <b>30</b>, große Straße <b>40</b>, Kniffel <b>50</b>. Nach 13 Runden gewinnt die höchste Summe.',
  b:[[[3,3,5,5,5],'25'],[[1,2,3,4,6],'30'],[[2,3,4,5,6],'40'],[[6,6,6,6,6],'50']].map(function(a,j){return a[0].map(function(n,i){return wu(62+i*33,32+j*38,n,{k:.72})}).join('')+tx(258,39+j*38,a[1],21,'#ffd766')}).join('')}]},
get 'leitern.html'(){return[
 {t:'Bis zur 100',x:'Würfelt reihum und zieht so viele Felder, wie der Würfel zeigt. Wer zuerst <b>genau</b> auf der 100 landet, gewinnt.',
  b:[97,98,99,100].map(function(n,i){return re(52+i*56,70,52,52,7,i%2?'#f3dcae':'#e9b872')+tx(66+i*56,86,n,12,'#4a2b16')}).join('')+fig(78,98,RO)+wu(160,34,3)+bo(82,76,242,80,26)},
 {t:'Leiter rauf, Schlange runter',x:'Endet dein Zug am Fuß einer <b>Leiter</b>, kletterst du hoch. Auf einem <b>Schlangenkopf</b> rutschst du bis zum Schwanz.',
  b:li('M70 146L106 34M92 152L128 40','#c08a48',6)+[0,1,2,3,4].map(function(i){return li('M'+(75+i*8)+' '+(130-i*22)+'L'+(97+i*8)+' '+(136-i*22),'#c08a48',5)}).join('')+pf(140,124,156,64)+li('M224 42C262 66 200 84 238 106S214 140 250 150','#3f9a5a',13)+ci(224,42,11,'#3f9a5a')+ci(220,39,2.5,T)+ci(228,39,2.5,T)+pf(280,64,280,130,'#ff8a8f')},
 {t:'Noch zwei Regeln',x:'Bei einer <b>6</b> würfelst du noch einmal, höchstens dreimal hintereinander. Würfelst du am Ende zu viel, läufst du den Rest wieder <b>zurück</b>.',
  b:wu(70,84,6,{k:1.25,hell:1})+tx(70,140,'nochmal',14)+[98,99,100].map(function(n,i){return re(144+i*50,76,46,46,7,i%2?'#f3dcae':'#e9b872')+tx(158+i*50,91,n,12,'#4a2b16')}).join('')+bo(166,70,262,70,22)+bo(262,128,222,128,-16)}]},
get 'tawla.html'(){return[
 {t:'Nach Hause und raus',x:'Bring deine 15 Steine in dein <b>Haus unten rechts</b> und würfle sie dann hinaus. Wer zuerst alle draußen hat, gewinnt.',
  b:re(50,22,220,136,10,'#5a3018')+re(58,30,98,120,4,'#d9b57c')+re(164,30,98,120,4,'#e9c98f')+[0,1,2,3,4,5].map(function(i){return[58,164].map(function(x){return pfd('M'+(x+i*16.3)+' 30h16L'+(x+8+i*16.3)+' 78Z',i%2?'#8a4a2a':'#3f7a68')+pfd('M'+(x+i*16.3)+' 150h16L'+(x+8+i*16.3)+' 102Z',i%2?'#3f7a68':'#8a4a2a')}).join('')}).join('')+st(213,142,8,E)+st(213,127,8,E)+st(246,142,8,E)+st(66,38,8,E)+pf(78,90,196,90)+li('M150 90L160 90',G,4)},
 {t:'Zwei Würfel, zwei Schritte',x:'Jeder Würfel ist ein Schritt. Du kannst einen Stein beide gehen lassen oder zwei Steine bewegen. Ein <b>Pasch</b> zählt viermal.',
  b:wu(56,88,5)+wu(102,88,2)+tx(79,136,'5 und 2',14)+li('M160 40V146','#ffffff30',2)+wu(218,88,3,{hell:1})+wu(264,88,3,{hell:1})+tx(241,136,'viermal die 3',14)},
 {t:'Schlagen und sperren',x:'Zwei Steine auf einem Feld <b>sperren</b> es. Steht einer allein, kann er <b>geschlagen</b> werden und muss von vorn beginnen. Lass also ungern Steine allein.',
  b:re(40,36,240,100,8,'#e9c98f')+[0,1,2,3,4,5].map(function(i){return pfd('M'+(44+i*39)+' 136h38L'+(63+i*39)+' 50Z',i%2?'#3f7a68':'#8a4a2a')}).join('')+st(102,124,12,DU)+st(102,101,12,DU)+ne(102,68)+st(219,124,12,DU)+ja(219,92)+tx(102,160,'gesperrt',13)+tx(219,160,'schlagbar',13)},
 {t:'Mars',x:'Hinauswürfeln darfst du erst, wenn <b>alle</b> deine Steine im Haus sind. Hat der Verlierer noch keinen Stein draußen, zählt dein Sieg doppelt.',
  b:[0,1,2,3,4].map(function(i){return st(70+i*24,70,11,E)+st(70+i*24,98,11,E)}).join('')+tx(118,136,'alle draußen',13)+tx(246,98,'× 2',42,'#ffd766')}]},
get 'rauswurf.html'(){return[
 {t:'Mit der 6 raus',x:'Eine Figur kommt nur mit einer <b>6</b> aus dem Lager. Danach darfst du gleich noch einmal würfeln. Ist keine unterwegs, hast du drei Versuche.',
  b:re(42,46,92,92,16,'#7a2030')+[[66,70],[110,70],[66,114],[110,114]].map(function(p,i){return ci(p[0],p[1],15,'#fff3')+(i?fig(p[0],p[1]-4,RO,.85):'')}).join('')+wu(176,52,6,{hell:1})+pf(146,92,206,110)+ci(232,112,18,HE)+fig(232,104,RO)},
 {t:'Rauswerfen',x:'Landest du genau auf einer <b>fremden Figur</b>, muss sie zurück ins Lager. Auf ein Feld mit deiner eigenen Figur darfst du nicht.',
  b:[0,1,2,3].map(function(i){return ci(56+i*48,112,18,HE)}).join('')+fig(56,104,RO)+fig(200,104,B)+bo(60,80,194,78,20)+wu(122,30,3,{k:.8})+bo(214,88,284,76,18,'#ff8a8f')+tx(272,120,'ab ins Lager',13)},
 {t:'Ins Ziel',x:'Nach einer ganzen Runde geht es in deine Zielreihe, aber nur mit <b>passender Zahl</b>. Wer zuerst alle Figuren drin hat, gewinnt.',
  b:[0,1].map(function(i){return ci(44+i*42,92,17,HE)}).join('')+[0,1,2,3].map(function(i){return ci(138+i*42,92,17,RO,'stroke="#fff6" stroke-width="2"')}).join('')+fig(44,84,RO,.95)+fig(264,84,'#a01828',.95)+fig(222,84,'#a01828',.95)+bo(48,62,174,68,18)}]},
get 'domino.html'(){return[
 {t:'Gleich an gleich',x:'Leg einen Stein an ein offenes Ende. Die <b>Zahlen müssen passen</b>. Geht nichts, ziehst du aus dem Vorrat.',
  b:dom(70,66,3,5)+dom(132,66,5,2)+dom(194,66,2,2,1)+dom(160,140,2,6)+pf(206,128,236,92)+tx(60,146,'Die 2 passt',14)},
 {t:'Punkte sammeln',x:'Wer zuerst alle Steine los ist, bekommt die <b>Augen der anderen</b> als Punkte. Kann keiner mehr, gewinnt die kleinste Augenzahl.',
  b:ko(60,86,GR,'fertig',{krone:1})+dom(160,64,6,5)+dom(160,110,4,1)+tx(252,98,'+16',34,'#ffd766')},
 {t:'Gut zu wissen',x:'Werde <b>hohe Steine</b> früh los. Merk dir, bei welcher Zahl die anderen ziehen mussten, und lass genau die offen liegen.',
  b:dom(104,64,6,6)+dom(104,112,6,5)+pf(150,88,190,88)+tx(246,80,'früh',20,'#ffd766')+tx(246,104,'loswerden',16)}]},
get 'paare.html'(){return[
 {t:'Zwei aufdecken',x:'Dreh zwei Karten um. Zeigen beide <b>dasselbe Bild</b>, gehört das Paar dir und du darfst noch einmal.',
  b:[0,1,2,3,4,5,6,7].map(function(i){var x=82+i%4*52,y=54+(i/4|0)*66;return i===1||i===6?re(x-22,y-26,44,56,8,HE,'stroke="'+G+'" stroke-width="3"')+z('h',x,y+2,26):re(x-22,y-26,44,56,8,'#12686b','stroke="#fffaf0" stroke-width="3"')}).join('')},
 {t:'Merken',x:'Passen sie nicht, drehen sie sich wieder um und der Nächste ist dran. <b>Merk dir</b>, was wo lag, auch bei den anderen. Die meisten Paare gewinnen.',
  b:re(58,50,58,74,9,HE)+z('s',87,88,34,GE)+re(128,50,58,74,9,HE)+z('c',157,88,34,B)+ne(122,138)+ko(246,92,LI,'merkt sich das')}]},
get 'monopoly.html'(){return[
 {t:'Kaufen',x:'Würfle und zieh. Landest du auf einer <b>freien Straße</b>, kannst du sie kaufen. Wer nicht kauft, lässt sie frei.',
  b:wu(56,70,4)+wu(98,78,3,{r:12})+pf(122,86,146,86)+re(168,30,106,120,8,HE)+re(168,30,106,28,8,B)+tx(221,84,'Schlossallee'.replace('Schlossallee','Deine Straße'),13,T)+tx(221,116,'180 €',20,T)},
 {t:'Miete kassieren',x:'Wer auf deiner Straße landet, zahlt <b>Miete</b>. Gehört dir die ganze Farbe, kostet es ohne Häuser doppelt.',
  b:[0,1,2].map(function(i){return re(40+i*48,54,42,72,6,HE)+re(40+i*48,54,42,20,6,M.ORANGE)}).join('')+ko(222,92,GR,'zahlt')+pf(206,112,186,112)+tx(262,62,'× 2',30,'#ffd766')},
 {t:'Häuser bauen',x:'Besitzt du alle Straßen einer Farbe, baust du <b>gleichmäßig</b> Häuser, nach vier Häusern ein Hotel. Ab drei Häusern wird es für die anderen richtig teuer.',
  b:[1,2,3].map(function(n,i){return re(30+i*64,58,56,90,7,HE)+re(30+i*64,58,56,26,7,RO)+Array.apply(0,Array(2)).map(function(_,j){return haus(46+i*64+j*24,70,'#2c9c5e',.72)}).join('')}).join('')+hof(262,92,RO,1.9)+tx(262,136,'Hotel',14)},
 {t:'Handeln und Knast',x:'Tausch Straßen und Geld mit den anderen, so kommst du an ganze Farben. Aus dem <b>Knast</b> kommst du mit Pasch, 50 € oder Freikarte. Wer pleite ist, scheidet aus.',
  b:re(30,62,44,62,6,HE)+re(30,62,44,18,6,GE)+pf(84,80,128,80)+pf(128,106,84,106)+re(138,62,44,62,6,HE)+re(138,62,44,18,6,LI)+ko(254,86,B)+[0,1,2,3,4].map(function(i){return li('M'+(226+i*14)+' 46V126','#c9ced8',4)}).join('')+li('M220 46H288M220 126H288','#c9ced8',5)}]},
get 'poker.html'(){return[
 {t:'Zwei Karten, fünf für alle',x:'Jeder hat zwei verdeckte Karten, fünf liegen offen in der Mitte. Es zählt die <b>beste Hand aus fünf</b> der sieben Karten.',
  b:M.blatt(160,54,'Kh 9p Kd 4c 9h',{ab:46,glatt:1,k:.85})+M.blatt(112,136,'Kp+ 2d',{ab:44,glatt:1,k:.9})+tx(232,134,'Drei Könige',13,'#ffd766')+tx(232,152,'und zwei Neunen',13,'#ffd766')},
 {t:'Setzen',x:'Gesetzt wird viermal. Du kannst <b>passen</b>, <b>schieben</b>, <b>mitgehen</b> oder <b>erhöhen</b>. Wer passt, verliert nur, was schon im Topf liegt.',
  b:[['vorher',0],['3 Karten',3],['4. Karte',4],['5. Karte',5]].map(function(a,i){for(var s='',j=0;j<a[1];j++)s+=re(22+i*74+j*12,66,10,16,2,HE);return re(14+i*74,42,68,86,12,'#0004')+s+(a[1]?'':tx(48+i*74,82,'·',20))+M.chip(48+i*74,106,[RO,B,GR,LI][i],'',.62)+tx(48+i*74,146,a[0],12)}).join('')},
 {t:'Was schlägt was?',x:'Von oben: Straße in Farbe, Vierling, volles Haus, Farbe, Straße, Drilling, zwei Paare, Paar, höchste Karte.',
  b:[['Straße in Farbe','5h 6h 7h 8h 9h'],['Vierling','9p 9h 9d 9c 2h'],['Volles Haus','Kp Kh Kd 4c 4h'],['Farbe','2d 5d 9d Jd Ad']].map(function(a,i){return tx(62,37+i*39,a[0],13)+M.blatt(212,31+i*39,a[1],{ab:31,glatt:1,k:.5})}).join('')},
 {t:'Bluffen',x:'Gewinnen kannst du auch mit schlechten Karten, wenn <b>alle anderen passen</b>. Aber nicht zu oft. Wer am Ende alle Chips hat, gewinnt das Turnier.',
  b:M.blatt(70,92,'2c 7d',{ab:30,k:.9})+sp(160,46,'Erhöhe!',{b:86})+[0,1,2,3,4].map(function(i){return M.chip(160,128-i*7,[RO,B,GR,LI,GE][i],'',.95)}).join('')+ko(246,92,RO,'passt')+ko(288,92,GR,'passt')}]},
get 'elbland.html'(){return[
 {t:'Hütten sammeln Rohstoffe',x:'Jeder Wurf zeigt eine Zahl. Liegt deine <b>Hütte</b> an einem Feld mit dieser Zahl, bekommst du einen Rohstoff. Ein <b>Hof</b> bekommt zwei.',
  b:hex(190,62,36,'#3f8a4a','8',R)+hex(252,62,36,'#d8a93a','5')+hex(221,115.500,36,'#b5573a','4')+haus(221,80,B,1.1)+wu(50,76,5)+wu(94,84,3,{r:10})+tx(72,132,'zusammen 8',14)+pf(122,80,146,72)},
 {t:'Bauen',x:'Mit Rohstoffen baust du <b>Wege</b>, <b>Hütten</b> und <b>Höfe</b>. Zwischen zwei Bauten muss mindestens eine Ecke frei bleiben. Such Plätze mit 6 und 8, die kommen oft.',
  b:li('M50 120L104 88L158 120L212 88L266 120','#0005',12)+li('M50 120L104 88L158 120L212 88','#3a7bdc',8)+haus(50,118,B,1.3)+hof(212,86,B,1.2)+ci(104,88,7,HE)+ci(158,120,7,HE)+tx(132,62,'hier bleibt frei',13)+tx(50,154,'Hütte',13)+tx(212,122,'Hof',13)},
 {t:'Tauschen und Hochwasser',x:'Du kannst mit allen tauschen oder am <b>Markt</b>. Bei einer <b>7</b> kommt das Hochwasser: Wer mehr als acht Karten hat, gibt die Hälfte ab, und ein Feld liegt still.',
  b:re(36,58,34,46,6,'#3f8a4a')+re(74,58,34,46,6,'#3f8a4a')+pf(116,72,146,72)+pf(146,92,116,92)+re(154,58,34,46,6,'#d8a93a')+tx(112,134,'2 Holz gegen 1 Korn',13)+hex(256,84,40,'#3f6fa0')+li('M230 78q7 -7 14 0t14 0t14 0t12 0M230 94q7 -7 14 0t14 0t14 0t12 0','#bfe0ff',4)+tx(256,146,'Hochwasser',13)},
 {t:'Ruhmespunkte',x:'Hütte 1, Hof 2, längste Handelsstraße 2, Chroniken 1, dazu drei Ziele je Partie. Normal gewinnt, wer zuerst <b>11</b> hat, im kurzen Spiel reichen 8.',
  b:haus(52,78,B,1.7)+hof(124,78,B,1.6)+li('M176 92L204 72L232 92',B,8)+z('s',276,76,40,G)+[['1',52],['2',124],['2',204],['1',276]].map(function(a){return tx(a[1],132,a[0],24,'#ffd766')}).join('')}]},
get 'flickenland.html'(){return[
 {t:'Plättchen anlegen',x:'Zieh ein Plättchen und leg es passend an: <b>Wald an Wald, See an See</b>, Acker an Acker, Gleis an Gleis. Tippen dreht es.',
  b:re(84,52,74,74,5,'#dcb95a')+pfd('M84 52H158V80Q121 104 84 80Z','#3f8a4a')+re(162,52,74,74,5,'#dcb95a','stroke="'+G+'" stroke-width="3"')+pfd('M162 52H236L162 80Z','#3f8a4a')+ja(160,66)+tx(160,154,'Wald trifft Wald',14)},
 {t:'Fähnchen setzen',x:'Setz ein Fähnchen auf ein Gebiet, das noch <b>niemandem</b> gehört. Du hast sechs. Ist das Gebiet fertig, gibt es Punkte und das Fähnchen kommt zurück.',
  b:re(108,38,104,104,7,'#dcb95a')+ci(160,90,38,'#3f8a4a')+li('M156 104V64','#4a2b16',4)+pfd('M158 62L188 71L158 82Z',RO)+tx(258,90,'deins',16,'#ffd766')},
 {t:'Was zählt',x:'Fertiger <b>Wald</b> 2 je Plättchen, fertiger <b>See</b> 3, <b>Bahn</b> 1. Rehe, Boote und Bahnhöfe bringen extra. Eine <b>Windmühle</b> mit acht Nachbarn gibt 10.',
  b:[['#3f8a4a','Wald','2'],['#3a86c8','See','3'],['#8a8f9a','Bahn','1'],['#e9dcc0','Mühle','10']].map(function(a,i){return re(22+i*72,46,60,60,8,a[0])+(i===2?li('M30 68H190'.replace('30',166).replace('190',226).replace('68','70')+'M166 82H226','#3a3d48',3):'')+(i===3?li('M268 62L268 96M254 64L282 92M282 64L254 92','#5a3018',4):'')+tx(52+i*72,126,a[1],13)+tx(52+i*72,154,a[2],22,'#ffd766')}).join('')}]},
get 'kiezkampf.html'(){return[
 {t:'Magdeburg erobern',x:'Vier Teams streiten um 28 Stadtteile. Zu Beginn deines Zugs bekommst du neue <b>Figuren</b>: ein Drittel deiner Gebiete, mindestens 3, dazu einen Bonus für ganze Bezirke.',
  b:pfd('M40 46L110 32L134 84L82 112L34 92Z',RO,'stroke="#fff8" stroke-width="2.500"')+pfd('M110 32L190 38L198 92L134 84Z',B,'stroke="#fff8" stroke-width="2.500"')+pfd('M34 92L82 112L134 84L198 92L176 150L70 152Z',RO,'stroke="#fff8" stroke-width="2.500"')+ci(82,72,14,HE)+tx(82,77,'4',14,T)+ci(162,64,14,HE)+tx(162,69,'2',14,T)+ci(128,122,14,HE)+tx(128,127,'5',14,T)+tx(256,84,'+3',34,'#ffd766')+tx(256,112,'neue Figuren',13)},
 {t:'Herausfordern',x:'Greif ein Nachbargebiet an. Du würfelst mit bis zu <b>drei</b> Figuren, der andere mit bis zu <b>zwei</b>. Es zählt nur der beste Würfel, höher gewinnt.',
  b:wu(44,64,5,{f:RO,auge:'#fff',hell:1})+wu(86,64,3,{f:RO,auge:'#fff'})+wu(128,64,2,{f:RO,auge:'#fff'})+tx(176,72,'gegen',14)+wu(224,64,4,{f:B,auge:'#fff',hell:1})+wu(266,64,1,{f:B,auge:'#fff'})+tx(160,126,'5 schlägt 4: Blau verliert eine Figur',14)},
 {t:'Einrücken und umziehen',x:'Ist das Ziel leer, rücken deine Figuren ein, und du bekommst am Ende eine <b>Karte</b>. Danach darfst du einmal Figuren zwischen deinen eigenen Gebieten verschieben.',
  b:pfd('M34 52L130 40L148 118L50 134Z',RO,'stroke="#fff8" stroke-width="2.500"')+pfd('M130 40L236 46L244 124L148 118Z',RO,'stroke="#fff8" stroke-width="2.500"')+fig(70,82,HE,.9)+fig(98,92,HE,.9)+pf(118,84,166,82)+fig(192,80,HE,.9)+re(262,62,38,54,6,HE)+z('s',281,89,24,G)},
 {t:'Gewinnen',x:'Gebiete, ganze Bezirke und <b>Wahrzeichen</b> wie der Dom geben Punkte. Kurze Partie: Wer das Punktziel schafft oder nach 8 Runden vorne liegt, gewinnt. Über die Elbe geht es nur an Brücken.',
  b:pfd('M54 130V70L66 34L78 70V82H98V70L110 34L122 70V130Z','#d9c7a4','stroke="#5a3018" stroke-width="2"')+re(80,100,16,30,8,'#5a3018')+tx(88,156,'Dom',13)+li('M176 30C214 66 168 106 210 152','#4a9ad8',22)+re(160,82,64,13,3,'#a8703a')+tx(266,94,'Brücke',14)}]},
get 'wortwerk.html'(){return[
 {t:'Wörter legen',x:'Bau Wörter wie im Kreuzworträtsel. Das erste geht über den <b>Stern</b>, jedes weitere hängt an einem Wort, das schon liegt.',
  b:bst(70,70,'SPIEL')+bst(142,106,'S')+bst(142,34,'E')+pf(266,40,186,52)+tx(276,34,'neu',14,'#ffd766')},
 {t:'Punkte',x:'Jeder Stein zählt seinen Wert. <b>Sonderfelder</b> verdoppeln oder verdreifachen Buchstaben oder das ganze Wort, aber nur, wenn du sie neu belegst.',
  b:[['2×','Buchstabe',B],['3×','Buchstabe','#1f4f9c'],['2×','Wort',RO],['+6','Prämie',GE]].map(function(a,i){return re(26+i*70,50,58,58,8,a[2])+tx(55+i*70,87,a[0],22)+tx(55+i*70,130,a[1],12.5)}).join('')},
 {t:'Joker, tauschen, 30 extra',x:'Der <b>Zahnradstein</b> ist jeder Buchstabe, zählt aber 0. Passt nichts, kannst du Steine tauschen. Legst du alle <b>acht Steine</b> auf einmal, gibt es 30 Punkte extra.',
  b:bst(26,64,'SPIELZUG',33)+tx(160,138,'+30',34,'#ffd766')}]}
};
function dom(x,y,a,b,hoch){var P={0:[],1:[[0,0]],2:[[-7,-7],[7,7]],3:[[-7,-7],[0,0],[7,7]],4:[[-7,-7],[7,-7],[-7,7],[7,7]],5:[[-7,-7],[7,-7],[0,0],[-7,7],[7,7]],6:[[-7,-8],[7,-8],[-7,0],[7,0],[-7,8],[7,8]]};
  function h(n,dx){return P[n].map(function(p){return ci(dx+p[0],p[1],3,T)}).join('')}
  return M.g(x,y,hoch?90:0,re(-29,-13,58,30,6,'#0005')+re(-29,-15,58,30,6,HE)+li('M0 -10V10','#b9a888',2)+h(a,-14.5)+h(b,14.5))}
function bst(x,y,w,ab){ab=ab||36;var g=ab-3;return w.split('').map(function(c,i){return re(x+i*ab,y+3,g,g,6,'#0005')+re(x+i*ab,y,g,g,6,'#f3dcae')+tx(x+i*ab+g/2,y+g*.7,c,g*.58,T)}).join('')}
});
/* ---------- Casino ---------- */
Lernen.buch(function(M){
var k=M.karte,bl=M.blatt,tx=M.tx,pf=M.pfeil,bo=M.bogen,ja=M.ja,ne=M.nein,sc=M.schild,sp=M.blase,re=M.re,ci=M.ci,li=M.li,pfd=M.pfad,ch=M.chip,z=M.z,T=M.T,R=M.R,G=M.G,B=M.BLAU,GR=M.GRUEN,GE=M.GELB,RO=M.ROT,LI=M.LILA,HE='#fffaf0';
function rakete(x,y,r,g){return M.g(x,y,r,pfd('M-7 20L0 40L7 20Z','#ff9a3a')+pfd('M-4 20L0 31L4 20Z','#ffe28a')+pfd('M-12 20V0C-12 -14 -5 -24 0 -30C5 -24 12 -14 12 0V20Z',HE)+pfd('M-12 6L-21 22H-12ZM12 6L21 22H12Z',RO)+pfd('M-8.500 -15C-6 -22 -3 -27 0 -30C3 -27 6 -22 8.500 -15Z',RO)+ci(0,-4,5.5,B,'stroke="#15161b" stroke-width="2"'),g||1)}
function kirsch(x,y,g){return M.g(x,y,0,li('M-7 8C-5 -4 2 -12 8 -15C8 -5 9 2 8 8','#2c9c5e',3)+ci(-8,11,8,R)+ci(8,11,8,R)+ci(-10,8,2,'#fff8')+ci(6,8,2,'#fff8'),g||1)}
/* roter Spielwürfel */
function wf(x,y,n){return re(x-20,y-17,40,40,9,'#0005')+re(x-20,y-20,40,40,9,'#d12c44')+({1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]})[n].map(function(i){return ci(x-10.500+i%3*10.500,y-10.500+(i/3|0)*10.500,4,HE)}).join('')}
function dia(x,y,g){return M.g(x,y,0,pfd('M-14 -4L-7 -13H7L14 -4L0 15Z','#5fd0e8')+pfd('M-14 -4H14L7 -13H-7Z','#a8ecf8')+pfd('M-5 -4H5L0 15Z','#d2f7fd'),g||1)}
function mine(x,y,g){return M.g(x,y,0,li('M0 -13V13M-13 0H13M-9 -9L9 9M9 -9L-9 9','#15161b',3.5)+ci(0,0,9,'#15161b')+ci(-3,-3,2.4,'#fffc'),g||1)}
function ente(x,y,g){return M.g(x,y,0,ci(0,6,15,GE)+pfd('M-15 4L-25 -5L-10 -4Z',GE)+ci(12,-9,9.500,GE)+pfd('M20 -10L31 -7L20 -4Z',M.ORANGE)+ci(14,-11,2,T)+pfd('M-7 4Q2 14 8 3Z','#d89a10'),g||1)}
function auto(x,y,f){return re(x-22,y-7,44,15,5,f)+pfd('M'+(x-13)+' '+(y-7)+'L'+(x-8)+' '+(y-17)+'H'+(x+8)+'L'+(x+13)+' '+(y-7)+'Z',f)+ci(x-12,y+8,5.5,'#15161b')+ci(x+12,y+8,5.5,'#15161b')}
function pferd(x,y,f,n){return M.g(x,y,0,li('M-12 4L-17 14M-7 5L-4 15M8 5L4 15M11 3L18 12','#5a3018',3.5)+pfd('M-15 -4C-10 -9 6 -6 10 -9L18 -19L21 -21L21 -17L28 -10L25 -7L18 -9L14 4C6 9 -8 9 -14 5Z','#8a5230')+pfd('M10 -10L18 -20L15 -19L7 -8Z','#3a2010')+li('M-15 -3Q-23 -4 -23 5','#3a2010',3.5)+re(-9,-8,17,13,3,f)+tx(-.5,3,n,11),1.15)}
function bahn(y,w,f,n,q){return re(24,y-15,272,30,8,'#0004')+re(24,y-15,w,30,8,f+'55')+pferd(24+w-14,y-2,f,n)+(q?tx(274,y+5,q,13,'#ffd766'):'')}
return{
get 'gluecksrad.html'(){return[
 {t:'Drehen und hoffen',x:'Setz einen Chip und dreh das Rad. Das Feld oben am <b>Zeiger</b> zählt: Einsatz mal Zahl. Bei der Niete ist der Einsatz weg.',
  b:[0,1,2,3,4,5,6,7].map(function(i){var a=i*Math.PI/4-Math.PI/8,b=a+Math.PI/4,f=[G,RO,B,'#3a2030',GR,RO,B,LI][i];return pfd('M160 98L'+(160+66*Math.sin(a)).toFixed(1)+' '+(98-66*Math.cos(a)).toFixed(1)+'A66 66 0 0 1 '+(160+66*Math.sin(b)).toFixed(1)+' '+(98-66*Math.cos(b)).toFixed(1)+'Z',f,'stroke="#fff4dd" stroke-width="2"')+tx(160+46*Math.sin((a+b)/2),103-46*Math.cos((a+b)/2),['5×','2×','1×','0','3×','2×','1×','8×'][i],13,i?'#fff':T)}).join('')+ci(160,98,11,HE)+pfd('M160 42L149 18H171Z',HE)+bo(244,60,246,128,-2)},
 {t:'Einmal am Tag gratis',x:'Hast du heute schon eine Partie gespielt, drehst du einmal <b>umsonst</b>. Auf dem goldenen Rad gewinnt jedes Feld.',
  b:ci(110,88,54,G)+ci(110,88,54,'none','stroke="#fff4dd" stroke-width="4"')+ci(110,88,38,'none','stroke="#b57a10" stroke-width="2"')+z('s',110,88,46,'#fff4dd')+sc(232,76,'gratis',GR)+tx(232,114,'jedes Feld gewinnt',13)}]},
get 'pferde.html'(){return[
 {t:'Auf ein Pferd setzen',x:'Sechs Pferde laufen. Die <b>Quote</b> zeigt, was du für einen Chip zurückbekommst. Kleine Quote heißt: Das Pferd gewinnt öfter.',
  b:bahn(46,170,RO,'1','2,4×')+bahn(88,96,B,'2','7×')+bahn(130,132,GR,'3','4×')},
 {t:'Sieg oder Platz',x:'<b>Sieg:</b> Dein Pferd muss Erster werden. <b>Platz:</b> Erster oder Zweiter genügt, dafür gibt es weniger. Du kannst auf mehrere Pferde setzen.',
  b:re(70,86,52,56,5,G)+tx(96,124,'1',28,T)+re(126,104,52,38,5,'#c9ced8')+tx(152,134,'2',24,T)+pferd(94,67,RO,'1')+pferd(152,85,GR,'3')+tx(244,74,'Sieg: nur 1',14)+tx(244,110,'Platz: 1 oder 2',14)}]},
get 'abflug.html'(){return[
 {t:'Die Rakete steigt',x:'Setz einen Chip und drück auf Start. Die Rakete steigt, und die Zahl wächst mit. <b>Steig aus</b>, wann du willst: Du bekommst Einsatz mal diese Zahl.',
  b:li('M30 152Q150 148 222 62','#ffd766',5)+rakete(232,48,40,.95)+tx(112,84,'2,40×',34)+ch(60,128,RO,'10',1)},
 {t:'Zu lange gewartet',x:'Irgendwann geht sie hoch. Wer dann noch drinsitzt, <b>verliert den Einsatz</b>. Mit Auto steigst du von selbst bei deiner Zahl aus.',
  b:li('M30 152Q130 148 200 78','#ffd766',5)+z('s',216,66,72,'#ff9a3a')+z('s',216,66,42,'#ffe28a')+sc(92,74,'Auto bei 2,00×')}]},
get 'entenmarsch.html'(){return[
 {t:'Frieda will zum Teich',x:'Bring die Ente über <b>zwölf Spuren</b>. Jede geschaffte Spur vergrößert deinen Topf, die Zahl steht auf der Spur.',
  b:[0,1,2,3].map(function(i){return re(70+i*52,20,48,140,4,'#3a3d48')+li('M'+(94+i*52)+' 30V150','#fff5',2,'stroke-dasharray="10 10"')+ci(94+i*52,130,15,i?'#0006':G)+tx(94+i*52,135,['1,1×','1,3×','1,5×','1,8×'][i],10.5,i?'#fff':T)}).join('')+ente(92,74,1)+ente(36,90,.7).replace(/fill="/g,'opacity=".3" fill="')+pf(122,74,140,74)},
 {t:'Weiter oder auszahlen',x:'Nach jeder Spur entscheidest du: weiterwatscheln oder den Topf <b>auszahlen</b>. Kommt ein Fahrzeug, flattert Frieda davon und der Topf ist weg.',
  b:ente(64,90,1.1)+pf(104,76,140,58)+pf(104,104,140,124)+auto(184,54,RO)+tx(256,60,'Topf weg',14,'#ff9aa0')+ch(174,126,GR,'',.9)+ch(190,122,GE,'',.9)+tx(256,130,'sicher',14,'#8fe0b4')}]},
get 'minen.html'(){return[
 {t:'Diamanten suchen',x:'Unter 25 Kacheln liegen Diamanten und <b>Minen</b>. Jeder Diamant vergrößert deinen Topf.',
  b:[0,1,2,3].map(function(j){return[0,1,2,3,4,5].map(function(i){var n=j*6+i,o={7:1,9:1,14:1}[n];return re(62+i*33,24+j*33,30,30,6,o?'#2a0c14':'#8c3a4c')+(o?dia(77+i*33,39+j*33,.75):'')}).join('')}).join('')},
 {t:'Rechtzeitig aufhören',x:'Nach jedem Diamanten kannst du <b>auszahlen</b>. Triffst du eine Mine, ist der Topf weg. Mehr Minen heißt mehr Risiko und größere Sprünge.',
  b:dia(54,84,1.4)+dia(102,84,1.4)+dia(150,84,1.4)+pf(182,72,212,54)+pf(182,96,212,114)+sc(262,50,'auszahlen',G,'#2a1a00')+mine(248,120,1.3)+tx(54,126,'1,1×',13)+tx(102,126,'1,3×',13)+tx(150,126,'1,5×',13)}]},
get 'kugelfall.html'(){return[
 {t:'Lass sie fallen',x:'Die Kugel springt durch die Nägel und landet in einem Fach. Die Zahl darin ist dein Gewinn: <b>Einsatz mal Zahl</b>.',
  b:[0,1,2,3,4].map(function(j){return Array.apply(0,Array(j+3)).map(function(_,i){return ci(160-(j+2)*16+i*32,38+j*21,3.5,'#fffc')}).join('')}).join('')+li('M160 12L160 28L176 50L160 72L176 92L192 112L192 128','#ffd766',3,'stroke-dasharray="2 6"')+ci(192,132,8,G)+[9,2,.5,.2,.5,2,9].map(function(n,i){return re(50+i*32,146,29,22,5,[RO,M.ORANGE,GE,'#6a5a30',GE,M.ORANGE,RO][i])+tx(64.500+i*32,162,String(n).replace('.',','),12,i%6&&i!==3?T:'#fff')}).join('')},
 {t:'Außen ist selten',x:'Am Rand liegen die großen Gewinne, dort landen aber nur <b>wenige</b> Kugeln. Du kannst viele hintereinander werfen: Halt den Knopf gedrückt.',
  b:[1,3,6,8,6,3,1].map(function(n,i){for(var s='',j=0;j<n;j++)s+=ci(64+i*32,134-j*14,6,i%6?'#fff9':G);return s}).join('')+li('M46 146H274','#fff8',3)+tx(64,164,'selten',12,'#ffd766')+tx(256,164,'selten',12,'#ffd766')+tx(160,164,'oft',12)}]},
get 'rubbellos.html'(){return[
 {t:'Freirubbeln',x:'Kauf ein Los und rubbel mit dem Finger die neun Felder frei. <b>Drei gleiche Bilder</b> gewinnen.',
  b:re(92,20,136,140,12,HE)+[0,1,2,3,4,5,6,7,8].map(function(i){var x=102+i%3*40,y=30+(i/3|0)*41,o=[1,1,0,0,1,1,0,0,0][i];return re(x,y,36,36,6,o?'#f0dcb4':'#a9afba')+(o?[kirsch(x+18,y+18,.8),dia(x+18,y+18,.8),'','',kirsch(x+18,y+18,.8),kirsch(x+18,y+18,.8)][i]:'')}).join('')+tx(268,96,'3 gleiche',14,'#ffd766')},
 {t:'Was gibt es dafür?',x:'Wie viel ein Bild wert ist, steht <b>unten auf dem Los</b>. Keine Geduld? Mit „Alles aufrubbeln“ geht es sofort.',
  b:kirsch(70,60,1.05)+kirsch(112,60,1.05)+kirsch(154,60,1.05)+pf(184,62,212,62)+ch(250,62,GE,'',1.2)+dia(70,122,1.2)+dia(112,122,1.2)+dia(154,122,1.2)+pf(184,122,212,122)+ch(238,126,RO,'',1)+ch(254,120,B,'',1)+ch(270,126,GR,'',1)}]},
get 'blackjack.html'(){return[
 {t:'Näher an 21',x:'Du spielst gegen den Dealer. Wer <b>näher an 21</b> ist, gewinnt. Wer drüber kommt, verliert sofort. Bilder zählen 10, das Ass 1 oder 11.',
  b:bl(84,74,'K.h 9.p'.replace(/\./g,''),{ab:44,glatt:1})+tx(84,136,'Du: 19',16,'#8fe0b4')+bl(236,74,'10c 7d',{ab:44,glatt:1})+tx(236,136,'Dealer: 17',16)},
 {t:'Karte oder halten',x:'<b>Karte</b> gibt dir noch eine, <b>Halten</b> beendet deinen Zug. Der Dealer muss bis 16 ziehen und steht ab 17.',
  b:bl(92,78,'5h 6c',{ab:44,glatt:1})+pf(146,78,172,78)+k(204,78,'9','d',{hell:1})+tx(92,138,'11: Karte!',15)+tx(228,138,'20: halten!',15,'#8fe0b4')},
 {t:'Verdoppeln und teilen',x:'<b>Verdoppeln</b>: doppelter Einsatz, genau eine Karte mehr. Gut bei 10 oder 11. <b>Teilen</b>: Zwei gleichwertige Karten werden zu zwei Händen.',
  b:bl(70,70,'6p 5d',{ab:36,glatt:1,k:.85})+ch(54,130,RO,'10')+ch(92,130,RO,'10')+li('M152 34V148','#ffffff30',2)+k(194,62,'8','h',{k:.85})+k(276,62,'8','c',{k:.85})+ch(194,128,B,'10')+ch(276,128,B,'10')+pf(226,62,214,62)+pf(244,62,256,62)},
 {t:'Blackjack',x:'Ass und eine Zehn mit den <b>ersten beiden Karten</b> ist ein Blackjack und zahlt extra. Faustregel: Ab 17 halten, bis 11 immer eine Karte nehmen.',
  b:k(118,84,'A','p',{hell:1,r:-8,k:1.15})+k(176,84,'K','h',{hell:1,r:8,k:1.15})+z('s',246,56,26,G)+z('s',270,88,18,G)+z('s',50,70,22,G)}]},
get 'roulette.html'(){return[
 {t:'Chips aufs Feld',x:'Wähle unten einen Chip und tippe auf den Tisch. Du kannst auf <b>mehrere Felder</b> gleichzeitig setzen, dann wirfst du die Kugel: mit <b>Drehen</b> oder mit einem <b>Wisch übers Rad</b>.',
  b:tisch(40,28,28)+ch(54+28*4,70,GE,'5',.72)+ch(54+28*7.150,128,B,'10',.66)},
 {t:'Was zahlt wie viel?',x:'Eine einzelne Zahl bringt das <b>35-Fache</b> dazu, kommt aber selten. Rot oder Schwarz bringt deinen Einsatz <b>einfach</b> dazu, klappt aber fast jedes zweite Mal.',
  b:[['17',T,'35 : 1','eine Zahl'],['1. Dutzend','#2a6b45','2 : 1','zwölf Zahlen'],['Rot',R,'1 : 1','18 Zahlen']].map(function(a,i){return re(24,26+i*46,100,38,7,a[1],'stroke="#fff6"')+tx(74,51+i*46,a[0],16)+tx(172,52+i*46,a[2],20,'#ffd766')+tx(256,51+i*46,a[3],13)}).join('')},
 {t:'Die Null',x:'Bei <b>0</b> verlieren alle Felder außen, also Farben, Gerade, Dutzende. Genau dadurch verdient die Bank auf Dauer.',
  b:ci(160,86,62,'#4a2b16')+ci(160,86,54,'#1a6b3f')+ci(160,86,34,'#4a2b16')+tx(160,46,'0',20)+ci(178,38,7,HE)+ne(52,90)+tx(52,120,'Rot, Gerade',12)+ja(268,90)+tx(268,120,'nur die 0',12)}]},
get 'craps.html'(){return[
 {t:'Der erste Wurf',x:'Setz auf <b>Werfer gewinnt</b> und würfle. Bei 7 oder 11 gewinnst du sofort, bei 2, 3 oder 12 verlierst du. Jede andere Zahl wird der Punkt.',
  b:wf(132,54,4)+wf(188,54,3)+[['7  11','gewonnen','#2a6b45'],['2  3  12','verloren',R],['der Rest','wird der Punkt','#3a2a2e']].map(function(a,i){return re(22+i*95,104,86,30,8,a[2],'stroke="#fff5"')+tx(65+i*95,125,a[0],14)+tx(65+i*95,152,a[1],12)}).join('')},
 {t:'Der Punkt',x:'Der Knopf AN zeigt den Punkt, hier die 8. Jetzt würfelst du weiter: Kommt <b>noch einmal die 8</b>, gewinnst du. Kommt vorher die 7, ist der Einsatz weg.',
  b:[4,5,6,8,9,10].map(function(n,i){return re(28+i*44,46,44,44,0,n===8?'#5a7a3a':'#1d6b4b','stroke="#f3e3b8" stroke-width="1.500"')+tx(50+i*44,76,n,20,'#ffd766')}).join('')+ci(182,40,14,HE,'stroke="#15161b" stroke-width="2.500"')+tx(182,44,'AN',10.5,T)+tx(100,128,'8',26,'#ffd766')+ja(124,119)+tx(104,152,'gewonnen',13)+tx(214,128,'7',26,'#ff9aa0')+ne(238,119)+tx(220,152,'verloren',13)},
 {t:'Auf eine Zahl setzen',x:'Du kannst auch direkt auf <b>4, 5, 6, 8, 9 oder 10</b> tippen. Die Zahl muss vor der 7 kommen. Die 6 und die 8 kommen am häufigsten.',
  b:[[4,3],[5,4],[6,5],[7,6],[8,5],[9,4],[10,3]].map(function(a,i){return re(38+i*36,130-a[1]*15,28,a[1]*15,5,a[0]===7?RO:a[0]===6||a[0]===8?G:B)+tx(52+i*36,150,a[0],15)}).join('')+tx(160,172,'so oft kommt jede Summe',11.5)},
 {t:'Nur für einen Wurf',x:'<b>Feld</b> und <b>Sieben</b> gelten nur für den nächsten Wurf. Das Feld gewinnt bei 2, 3, 4, 9, 10, 11 und 12. Bei einem <b>Pasch</b> müssen beide Würfel gleich sein.',
  b:re(24,34,150,44,8,'#1d6b4b','stroke="#f3e3b8"')+tx(99,53,'Feld',15)+tx(99,69,'2 3 4 9 10 11 12',11)+re(190,34,106,44,8,'#1d6b4b','stroke="#f3e3b8"')+tx(243,62,'Sieben 4:1',15,'#ff9aa0')+wf(80,124,4)+wf(128,124,4)+pf(164,124,196,124)+tx(244,130,'Pasch 9:1',16,'#ffd766')}]},
get 'automat.html'(){return[
 {t:'Drei Gleiche',x:'Wähle deinen Einsatz und drehe. <b>Drei gleiche</b> Symbole auf einer Linie gewinnen. Zwei Kirschen ganz links reichen auch.',
  b:re(62,24,196,132,16,RO)+re(74,36,172,108,8,HE)+li('M131 36V144M189 36V144','#d8c9a8',3)+dia(102,54,.9)+kirsch(160,54,.85)+tx(218,62,'7',26,R)+kirsch(102,90,1)+kirsch(160,90,1)+kirsch(218,90,1)+li('M66 90H78M242 90H254',G,6)+tx(102,136,'7',26,R)+dia(160,128,.9)+kirsch(218,128,.85)},
 {t:'Fünf Linien',x:'Dein Einsatz verteilt sich auf <b>fünf Linien</b>: drei waagerecht, zwei schräg. Gewinnen mehrere, zählen sie zusammen.',
  b:re(74,30,172,120,10,HE)+[0,1,2].map(function(j){return[0,1,2].map(function(i){return ci(108+i*52,54+j*36,11,'#e6d6b4')}).join('')}).join('')+li('M94 54H226',R,4)+li('M94 90H226',B,4)+li('M94 126H226',GR,4)+li('M98 47L222 133',GE,4)+li('M98 133L222 47',LI,4)}]},
get 'videopoker.html'(){return[
 {t:'Behalten oder tauschen',x:'Du bekommst fünf Karten. Tippe die an, die du <b>behalten</b> willst. Der Rest wird einmal ersetzt.',
  b:bl(160,66,'Jh+ 4c- Jd+ 9p- 2h-',{ab:54,glatt:1})+tx(52,124,'behalten',12.5,'#ffd766')+tx(160,124,'behalten',12.5,'#ffd766')+tx(214,148,'tauschen',12.5)},
 {t:'Ab zwei Buben gewinnst du',x:'Ein Paar <b>Buben oder höher</b> gibt den Einsatz zurück. Darüber kommen zwei Paare, Drilling, Straße, Farbe, volles Haus, Vierling und ganz oben der Royal Flush.',
  b:bl(160,54,'10h Jh Qh Kh Ah',{ab:48,glatt:1,k:.85})+tx(160,104,'Royal Flush',15,'#ffd766')+bl(104,146,'Jp Jd',{ab:36,glatt:1,k:.7})+tx(208,151,'das kleinste Paar',12.5)},
 {t:'Was behalten?',x:'Ein Paar behältst du immer. Fehlt <b>nur eine</b> Karte zur Farbe oder Straße, lohnt sich ein Versuch. Hast du gar nichts, behalte Bube, Dame, König oder Ass.',
  b:bl(160,80,'2d+ 7d+ 9d+ Kd+ 5c-',{ab:54,glatt:1})+tx(160,142,'vier Karo: nur die Fünf tauschen',14)}]},
get 'baccarat.html'(){return[
 {t:'Spieler oder Bank',x:'Setz darauf, wer näher an <b>9</b> kommt: Spieler, Bank oder Gleichstand. Mehr musst du nicht entscheiden.',
  b:bl(80,76,'4h 3c',{ab:44,glatt:1})+tx(80,138,'Spieler: 7',15)+bl(240,76,'9d K.p'.replace('.',''),{ab:44,glatt:1,})+tx(240,138,'Bank: 9',15,'#8fe0b4')},
 {t:'Nur die letzte Ziffer',x:'Bilder und Zehnen zählen 0, das Ass 1. Kommt mehr als 9 heraus, gilt nur die <b>letzte Ziffer</b>.',
  b:k(70,82,'7','h')+tx(112,92,'+',26)+k(154,82,'8','c')+tx(200,92,'=',26)+tx(238,92,'15',28,'#fff9')+pf(256,84,272,84)+tx(292,94,'5',34,'#ffd766')},
 {t:'Die dritte Karte',x:'Bei 8 oder 9 ist sofort Schluss. Sonst nimmt der Spieler bis <b>5</b> eine dritte Karte, die Bank nach einer festen Tabelle. Bei Gleichstand gibt es Einsätze auf Spieler und Bank zurück.',
  b:bl(108,82,'2h 3p',{ab:44,glatt:1})+pf(160,82,184,82)+k(216,82,'4','d',{hell:1})+tx(108,142,'5: eine dazu',14)+tx(226,142,'jetzt 9',14,'#8fe0b4')}]},
get 'hoehertiefer.html'(){return[
 {t:'Höher oder tiefer?',x:'Du siehst eine Karte und tippst, ob die nächste <b>höher oder tiefer</b> ist. Die 2 ist ganz unten, das Ass ganz oben.',
  b:k(110,88,'5','h',{k:1.2})+M.rueck(212,88,{k:1.2})+pf(160,80,160,40,'#8fe0b4')+pf(160,98,160,138,'#ff9aa0')},
 {t:'Topf wachsen lassen',x:'Richtig: Dein Topf wächst um die <b>Quote</b> auf dem Knopf. Falsch oder gleicher Wert: Alles ist weg. Auszahlen geht jederzeit.',
  b:[1,2,4].map(function(n,i){for(var s='',j=0;j<n;j++)s+=ch(60+i*70,122-j*9,[RO,B,GR,GE][j],'',.95);return s}).join('')+pf(84,112,104,112)+pf(154,112,174,112)+sc(250,40,'auszahlen?',G,'#2a1a00')},
 {t:'Auf die Quote achten',x:'Bei einer <b>3</b> ist höher fast sicher, bringt aber wenig. Bei einer <b>8</b> ist es ein Münzwurf. Große Quote heißt immer: unwahrscheinlich.',
  b:k(70,76,'3','c')+tx(70,136,'höher: 1,1×',14)+k(160,76,'8','d')+tx(160,136,'höher: 2×',14)+k(250,76,'K','p')+tx(250,136,'höher: 12×',14)}]}
};
function tisch(x,y,g){var rot=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],s=re(x-6,y-6,g*8+18,g*4+22,8,'#1a6b3f');s+=pfd('M'+(x+g-2)+' '+y+'H'+(x+10)+'Q'+x+' '+(y+g*1.5)+' '+(x+10)+' '+(y+g*3)+'H'+(x+g-2)+'Z','#2c9c5e')+tx(x+g*.6,y+g*1.68,'0',14);
  for(var i=0;i<7;i++)for(var j=0;j<3;j++){var n=i*3+3-j;s+=re(x+g+i*g,y+j*g,g-2,g-2,3,rot.indexOf(n)>=0?R:T)+tx(x+g+i*g+g/2-1,y+j*g+g*.66,n,12)}
  return s+re(x+g,y+g*3+4,g*3.5-2,g-2,3,R)+tx(x+g*2.700,y+g*3.700+4,'Rot',13)+re(x+g*4.5,y+g*3+4,g*3.5-2,g-2,3,T)+tx(x+g*6.200,y+g*3.700+4,'Schwarz',13)}
});
