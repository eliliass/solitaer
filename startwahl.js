/* Startspiele: welche drei Spiele groß auf der Startseite stehen, und die Seite zum Aussuchen (Profil, Einstellungen, Startspiele).
   Jedes Spiel hat hier ein kleines Bild aus denselben wenigen Farben: Elfenbein, Tinte, Rot und die Farbe des Kartenrückens.
   So bleibt der Start ruhig, egal was vorne steht. Startwahl.zeige() füllt die drei Kacheln. */
var Startwahl=(function(){
var STANDARD=['tarneb.html','luegner.html','solitaer.html'],SCHLUESSEL='startspiele';
/* ---------- Zeichnen ---------- */
var T='#17181d',R='#d11a2a',E='url(#swE)',B='var(--rueck-farbe,#12686b)',S='#c9b994';
var ZEICHEN={
  p:'<path d="M50 3C50 3 7 38 7 62C7 76 18 85 30 85C38 85 44 81 47 75C46 87 42 93 33 97L67 97C58 93 54 87 53 75C56 81 62 85 70 85C82 85 93 76 93 62C93 38 50 3 50 3Z"/>',
  h:'<path d="M50 94C20 68 4 50 4 31C4 16 16 6 29 6C39 6 47 12 50 21C53 12 61 6 71 6C84 6 96 16 96 31C96 50 80 68 50 94Z"/>',
  d:'<path d="M50 2C60 20 72 36 86 50C72 64 60 80 50 98C40 80 28 64 14 50C28 36 40 20 50 2Z"/>',
  c:'<path d="M50 4A21 21 0 0 1 66 39A21 21 0 1 1 54 72C56 86 60 92 68 97H32C40 92 44 86 46 72A21 21 0 1 1 34 39A21 21 0 0 1 50 4Z"/>',
  s:'<path d="M50 4L62.9 35.200L96.6 37.900L70.9 59.800L78.8 92.700L50 75L21.2 92.700L29.1 59.800L3.4 37.900L37.1 35.200Z"/>'
};
function z(n,x,y,g,f){return '<g fill="'+(f||(n==='h'||n==='d'?R:T))+'" transform="translate('+(x-g/2)+' '+(y-g/2)+') scale('+g/100+')">'+ZEICHEN[n]+'</g>'}
function t(s,x,y,g,f,a){return '<text x="'+x+'" y="'+y+'" font-size="'+g+'" fill="'+(f||T)+'"'+(a||'')+'>'+s+'</text>'}
function g(x,y,r,s){return '<g transform="translate('+x+' '+y+')'+(r?' rotate('+r+')':'')+'">'+s+'</g>'}
function re(x,y,b,h,r,f,a){return '<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(a||'')+'/>'}
function ci(x,y,r,f,a){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(a||'')+'/>'}
function pf(d,f,a){return '<path d="'+d+'" fill="'+(f||'none')+'"'+(a||'')+'/>'}
function li(d,f,b){return '<path d="'+d+'" fill="none" stroke="'+f+'" stroke-width="'+b+'" stroke-linecap="round" stroke-linejoin="round"/>'}
/* Spielkarte um ihre Mitte, k = Maßstab */
function karte(x,y,r,innen,k){k=k||1;return g(x,y,r,'<g transform="scale('+k+')">'+re(-13.5,-17,27,38,4,'#0005')+re(-13.5,-19,27,38,4,E)+(innen||'')+'</g>')}
function kz(x,y,r,n,k){return karte(x,y,r,z(n,0,0,15),k)}
function kt(x,y,r,s,f,k){return karte(x,y,r,t(s,0,7,19,f),k)}
function kw(x,y,r,s,n,k){var f=n==='h'||n==='d'?R:T;return karte(x,y,r,t(s,0,-1,15,f)+z(n,0,9.5,11),k)}
function rueck(x,y,r,k,innen){return karte(x,y,r,re(-11.5,-17,23,34,2.6,B)+pf('M0 -11L7 0L0 11L-7 0Z','none',' stroke="#fff" stroke-opacity=".45" stroke-width="1.3"')+(innen||''),k)}
function stein(x,y,r,f){var d=f===T,e=d?'#3b3d47':f===R?'#ee5a68':f===B?'#fff5':'#d9c9a6';return ci(x,y+2.2,r,'#0005')+ci(x,y,r,f)+ci(x,y,r*.66,'none',' stroke="'+e+'" stroke-width="1.5"')}
function kugel(x,y,r,f){return ci(x,y+1.5,r,'#0004')+ci(x,y,r,f)+'<ellipse cx="'+(x-r*.3)+'" cy="'+(y-r*.4)+'" rx="'+r*.32+'" ry="'+r*.22+'" fill="#fff" opacity="'+(f===E?.9:.45)+'"/>'}
function wuerfel(x,y,r,n,k){
  var a={1:[[0,0]],2:[[-6,-6],[6,6]],3:[[-6,-6],[0,0],[6,6]],4:[[-6,-6],[6,-6],[-6,6],[6,6]],5:[[-6,-6],[6,-6],[0,0],[-6,6],[6,6]],6:[[-6,-7],[-6,0],[-6,7],[6,-7],[6,0],[6,7]]}[n];
  return g(x,y,r,'<g transform="scale('+(k||1)+')">'+re(-14,-12,28,28,7,'#0005')+re(-14,-14,28,28,7,E)+a.map(function(p){return ci(p[0],p[1],n===1?4:2.7,n===1?R:T)}).join('')+'</g>');
}
function figur(x,y,k,f){return g(x,y,0,'<g transform="scale('+k+')"><ellipse cy="17" rx="13" ry="4" fill="#0004"/>'+pf('M-12 15C-12 10 -6 8 -5 -2H5C6 8 12 10 12 15Q0 19 -12 15Z',f)+ci(0,-8,8.5,f)+'<ellipse cx="-2.5" cy="-11" rx="3" ry="2" fill="#fff" opacity="'+(f===E?.9:.35)+'"/></g>')}
function krone(x,y,k,f){return g(x,y,0,'<g transform="scale('+k+')">'+pf('M-14 9L-17 -8L-8 -1L0 -13L8 -1L17 -8L14 9Z',f||R)+ci(-17,-9,2.4,f||R)+ci(17,-9,2.4,f||R)+ci(0,-14,2.6,f||R)+'</g>')}
function stift(x,y,r){return g(x,y,r,re(-4,-19,8,29,1.5,R)+re(-4,-22,8,5,2,E)+pf('M-4 10H4L0 20Z',E)+pf('M-1.5 16.200H1.500L0 20Z',T))}
function blatt(x,y,r,b,h,innen){return g(x,y,r,re(-b/2,-h/2+2,b,h,5,'#0005')+re(-b/2,-h/2,b,h,5,E)+(innen||''))}
function haus(x,y,k,f){return g(x,y,0,'<g transform="scale('+k+')">'+re(-12,-2,24,17,2,E)+pf('M-17 0L0 -16L17 0Z',f||R)+re(-4,4,8,11,1.5,T)+'</g>')}
function rad(n,r,f){for(var s='',i=0;i<n;i++){var a=i/n*6.2832,b=(i+1)/n*6.2832;s+=pf('M0 0L'+(r*Math.sin(a)).toFixed(2)+' '+(-r*Math.cos(a)).toFixed(2)+'A'+r+' '+r+' 0 0 1 '+(r*Math.sin(b)).toFixed(2)+' '+(-r*Math.cos(b)).toFixed(2)+'Z',f[i%f.length])}return s}
function sechs(x,y,r,f,innen){for(var p=[],i=0;i<6;i++)p.push((x+r*Math.sin(i*Math.PI/3)).toFixed(1)+' '+(y-r*Math.cos(i*Math.PI/3)).toFixed(1));return pf('M'+p.join('L')+'Z',f,' stroke="#0003" stroke-width="1"')+(innen||'')}
function auge(x,y){return ci(x,y,1.8,T)}

/* Datei: [Name, Zeile darunter, Reiter, Bild, bewegter Teil, Bewegung] . Bewegung: h hüpft, w wippt, d dreht sich (e: Mitte etwas tiefer), f funkelt */
var L={
'tarneb.html':['Tarneb','Syrisch, bis 41, 2 gegen 2',0],
'luegner.html':['Lügner','Bluffen, zweifeln, erwischen',0],
'solitaer.html':['Solitär','Allein oder im Duell',0],
'eins.html':['Uno','Farben, Joker und +4',0,
  [[-19,-13,R,'7'],[0,-1,B,'2']].map(function(k){return karte(46+k[0],47,k[1],re(-11,-16.5,22,33,3,k[2])+'<ellipse rx="8" ry="12.5" transform="rotate(24)" fill="#fffaf0"/>'+t(k[3],0,6,16,k[2]))}).join(''),
  karte(65,46,12,re(-11,-16.5,22,33,3,T)+'<ellipse rx="8" ry="12.5" transform="rotate(24)" fill="#fffaf0"/>'+t('+4',0,5,13,T)),'w'],
'speed.html':['Speed','Wer ist schneller?',0,li('M10 34H26M6 46H22M10 58H26','#ffffff90',3)+rueck(43,47,-6),kz(62,44,10,'h'),'h'],
'romme.html':['Rommé','Sätze, Folgen, Joker',0,kw(25,49,-13,'5','h')+kw(45,45,0,'6','h'),kw(66,49,13,'7','h'),'w'],
'skat.html':['Skat','Reizen und stechen',0,rueck(30,48,-12)+rueck(39,46,-3),kw(62,46,9,'B','c'),'w'],
'doko.html':['Doppelkopf','Wer gehört zu wem?',0,kw(33,47,-10,'10','h'),kw(58,46,9,'D','c',1.08),'w'],
'durak.html':['Durak','Bloß nicht der Letzte',0,kw(38,43,-8,'6','d',1.05),g(6,7,0,kw(50,50,14,'7','c',1.05)),'h'],
'maumau.html':['Mau-Mau','Leg ab, was passt',0,rueck(21,46,0)+kw(50,50,-14,'7','p'),kw(69,43,10,'7','h'),'h'],
'schwimmen.html':['Schwimmen','31 Punkte, drei Leben',0,'',kt(46,38,-5,'31',R,1.2),'h',li('M10 60q6 -6 12 0t12 0t12 0t12 0t12 0t12 0','#fffaf0',4)+li('M16 71q6 -6 12 0t12 0t12 0t12 0t12 0',B,4)],
'basra.html':['Basra','Fangen, 2 gegen 2',0,kz(24,55,-12,'d',.86)+kz(68,55,12,'c',.86),kw(46,40,0,'B','p',1.050),'h'],
'gipfel.html':['Gipfel','Allein, Level für Level',0,rueck(46,28,0,.72)+rueck(34,43,0,.72)+rueck(58,43,0,.72)+kz(23,61,0,'h',.72)+kz(69,61,0,'p',.72),kz(46,61,0,'d',.72),'h'],
'trix.html':['Trix','Vier Königreiche',0,kw(27,53,-12,'D','p',.9)+kw(65,53,12,'B','d',.9)+kw(46,51,0,'K','h'),krone(46,21,.8,'var(--akzent,#f3c545)'),'h'],
'konkan.html':['Konkan','Arabisches Rommé',0,kw(20,53,-18,'9','p',.9)+kw(37,47,-6,'10','p',.9)+kw(55,47,6,'B','p',.9),karte(72,53,18,z('s',0,0,17,R),.9),'w'],
'arsch.html':['Arschloch','Wer wird Präsident?',0,re(9,56,24,23,3,E)+re(59,61,24,18,3,E)+re(32,46,28,33,3,'#fffdf6')+t('2',21,73,14)+t('1',46,68,18,R)+t('3',71,76,12),figur(46,29,.86,R)+krone(46,11,.42,'var(--akzent,#f3c545)'),'h'],
'baloot.html':['Baloot','Sun oder Hokum',0,kz(33,49,-10,'p',1.050),karte(60,45,10,ci(0,0,5,R)+[0,45,90,135,180,225,270,315].map(function(a){return '<path d="M0 -7.500V-10.5" stroke="'+R+'" stroke-width="2.2" stroke-linecap="round" transform="rotate('+a+')"/>'}).join(''),1.050),'w'],

'impostor.html':['Impostor','Einer kennt das Wort nicht',1,figur(23,48,1,E)+figur(69,48,1,E),figur(46,48,1.320,R)+pf('M33.5 34Q46 30 58.5 34Q58 43 51.5 42.500Q48 42 46 38.500Q44 42 40.5 42.500Q34 43 33.5 34Z',T)+'<ellipse cx="40.5" cy="37" rx="2.6" ry="1.7" fill="#fff"/><ellipse cx="51.5" cy="37" rx="2.6" ry="1.7" fill="#fff"/>','h'],
'fakt.html':['Fake or Fakt','Wahr oder erfunden?',1,karte(31,48,-9,ci(0,0,9.5,B)+li('M-4.5 0L-1 3.700L5 -3.7','#fff',2.8),1.150),karte(62,45,9,ci(0,0,9.5,R)+li('M-3.5 -3.500L3.5 3.500M3.5 -3.500L-3.5 3.5','#fff',2.8),1.150),'w'],
'stadt.html':['Stadt Land Fluss','Schnell, dann Stopp!',1,blatt(41,47,-5,46,54,t('A',-11,-7,20,R)+li('M4 -13H16M4 -6H12',S,2.6)+li('M-16 4H16M-16 12H16M-16 20H6',S,2.6)),stift(68,52,32),'w'],
'wolf.html':['Werwölfe','5 bis 8 Leute',1,ci(46,44,33,'#fff',' opacity=".13"')+ci(46,44,26,E),pf('M25 21L36 33Q46 28 56 33L67 21Q70 40 66 53L54 68Q46 77 38 68L26 53Q22 40 25 21Z',T)+pf('M26 53L38 68Q46 77 54 68L66 53Q57 53 50 60H42Q35 53 26 53Z','#fffaf0')+pf('M33 44L42 48L35 50Z',R)+pf('M59 44L50 48L57 50Z',R)+pf('M41.5 63H50.500L46 68.500Z',T)],
'kritzel.html':['Montagsmaler','Zeichnen und raten',1,blatt(42,47,-5,54,46,li('M-17 14V0L-6 -10L5 0V14Z',T,2.8)+li('M-9 14V5H-3V14',R,2.6)+ci(15,-9,4.5,'none',' stroke="'+R+'" stroke-width="2.6"')),stift(70,55,32),'w'],
'eher.html':['Wer würde eher?','Geheim abstimmen',1,'',blatt(46,31,0,28,32,t('?',0,5,22,R)),'h',re(15,47,62,32,5,'#0005')+re(15,45,62,32,5,E)+re(28,47.5,36,4,2,T)+z('h',46,64,15)],
'umschreib.html':['Tabu','Erklären mit Verbot',1,'',pf('M18 20H74Q80 20 80 26V54Q80 60 74 60H44L30 74V60H18Q12 60 12 54V26Q12 20 18 20Z','#0005',' transform="translate(0 2)"')+pf('M18 20H74Q80 20 80 26V54Q80 60 74 60H44L30 74V60H18Q12 60 12 54V26Q12 20 18 20Z',E)+li('M24 32H56',T,4)+li('M24 40H68M24 48H60',S,4)+li('M20 43L72 37M20 51L64 45',R,3),'w'],
'funk.html':['Codenames','Ein Wort, viele Treffer',1,[E,B,E,R,T,E,B,E].map(function(f,i){i=i>3?i+1:i;return re(14+i%3*22,16+Math.floor(i/3)*21,20,18,4,'#0004')+re(14+i%3*22,14+Math.floor(i/3)*21,20,18,4,f)}).join(''),re(34,35,24,20,4.5,'#fffdf6')+z('s',46,45,14,R),'h'],
'welle.html':['Wellenlänge','Wo liegt das Ziel?',1,pf('M6 66A40 40 0 0 1 86 66V74H6Z','#0005')+pf('M6 64A40 40 0 0 1 86 64V72H6Z',E)+pf('M12 63A34 34 0 0 1 80 63Z',T)+pf('M46 63L48 29A34 34 0 0 1 60 32Z',E)+pf('M46 63L60 32A34 34 0 0 1 68.500 37.500Z',R)+pf('M46 63L68.500 37.500A34 34 0 0 1 75 46Z',E),li('M46 64L60 34',S,4)+ci(46,66,9,'#0005')+ci(46,64,9,R)+ci(43,61,2.500,'#fff'),'w'],
'schaetz.html':['Schätzduell','Wer liegt am nächsten?',1,re(22,24,48,56,12,'#fff',' fill-opacity=".2" stroke="#fffaf0" stroke-width="2.6"')+re(25,14,42,10,4,E)+[[33,71,E],[46,72,R],[59,71,B],[33,58,B],[46,59,E],[59,58,R],[39,47,R],[53,47,E]].map(function(k){return kugel(k[0],k[1],6.8,k[2])}).join(''),blatt(69,42,8,28,24,t('?',0,7,19,R)),'w'],
'werbin.html':['Wer bin ich?','Handy an die Stirn',1,pf('M17 84Q19 68 46 68Q73 68 75 84Z',B)+ci(46,48,25,E)+auge(37,54)+auge(55,54)+li('M39 62Q46 68 53 62',T,2.6),g(46,31,0,re(-24,-12,48,28,6,'#0005')+re(-24,-14,48,28,6,R)+re(-21,-11,42,22,4,'none',' stroke="#fffaf0" stroke-width="1.6" stroke-opacity=".8"')+t('?',0,8,23,'#fffaf0')),'w'],
'bombe.html':['Bombe','Sag was, gib weiter',1,li('M55 30Q61 17 71 21','#e9dcc0',3.6)+ci(43,55,24,'#0005')+ci(43,53,24,T)+g(56,33,30,re(-7,-4,14,9,2.5,T))+'<ellipse cx="34" cy="43" rx="7" ry="4.5" fill="#fff" opacity=".28" transform="rotate(-35 34 43)"/>'+ci(43,55,9,E)+z('s',43,55,11,R),z('s',72,20,20,'var(--akzent,#f3c545)')+ci(72,21,3.5,'#fff'),'f'],

'monopoly.html':['Monopoly','Straßen kaufen, Häuser bauen',2,haus(34,40,1.250),wuerfel(63,58,12,5,.95),'w'],
'schach.html':['Schach','Mit allen Regeln',2,g(29,46,0,'<ellipse cy="32" rx="16" ry="4" fill="#0004"/>'+pf('M-3 -34H3V-29H8V-23H3V-18Q12 -17 9 -8L6 -2Q6 14 11 21H-11Q-6 14 -6 -2L-9 -8Q-12 -17 -3 -18V-23H-8V-29H-3Z',T)+re(-14,21,28,10,3,T)+li('M-6 -2H6M-9 21H9','#4b4d58',1.8)),g(62,50,0,'<ellipse cy="28" rx="17" ry="4" fill="#0004"/>'+pf('M-11 17C-12 4 0 1 1 -6L-9 -1Q-15 1 -16 -5L-5 -19L-3 -26L3 -21C17 -18 16 2 11 17Z',E)+re(-15,17,30,10,3,E)+ci(-3,-13,1.9,T)+li('M7 -14Q12 -5 7 8',S,2)),'w'],
'dame.html':['Dame','Schlagen ist Pflicht',2,stein(28,58,15,R)+[66,59,52].map(function(y){return '<ellipse cx="58" cy="'+(y+4)+'" rx="20" ry="11" fill="#b9a67c"/><ellipse cx="58" cy="'+y+'" rx="20" ry="11" fill="'+E+'"/>'}).join('')+'<ellipse cx="58" cy="52" rx="14" ry="7.3" fill="none" stroke="#d9c9a6" stroke-width="1.5"/>',krone(58,34,.8),'h'],
'muehle.html':['Mühle','Drei in einer Reihe',2,li('M14 14H78V78H14ZM30 30H62V62H30ZM46 14V30M46 62V78M14 46H30M62 46H78','#fff6e0b0',2.8)+stein(14,78,9.5,E)+stein(46,78,9.5,E)+stein(30,30,9.5,T)+stein(62,46,9.5,T),stein(78,78,9.5,E),'h'],
'reversi.html':['Reversi','Umdrehen, was geht',2,re(12,12,68,68,8,B)+li('M46 14V78M14 46H78','#fff5',2)+stein(29,29,13,E)+stein(63,29,13,T)+stein(29,63,13,T),stein(63,63,13,E),'h'],
'vier.html':['Vier gewinnt','Stein für Stein',2,re(10,18,72,62,9,'#0005')+re(10,16,72,62,9,E)+[[0,0,0],[1,0,0],[2,0,0],[3,0,1],[0,1,0],[1,1,2],[2,1,1],[3,1,2],[0,2,2],[1,2,1],[2,2,2],[3,2,2]].map(function(k){return ci(21.5+k[0]*16.3,28+k[1]*19,6.8,k[2]?k[2]===1?R:T:'#cbbb97')}).join(''),'','',ci(21.5,66,6.8,R)],
'kniffel.html':['Kniffel','Fünf Würfel, drei Würfe',2,wuerfel(31,38,-12,5,1.1)+wuerfel(36,68,6,3,.8),wuerfel(63,53,12,6,1.150),'w'],
'schiffe.html':['Schiffe versenken','Treffer oder Wasser',2,'',pf('M12 50H80L70 67H22Z',E)+re(28,37,34,14,3,E)+re(37,24,13,14,2.5,R)+li('M57 37V20',T,2.6)+pf('M57 19H69L65 23.500L69 28H57Z',R)+ci(36,45,2.4,T)+ci(45,45,2.4,T)+ci(54,45,2.4,T),'w',li('M8 69q6.3 -6 12.6 0t12.6 0t12.6 0t12.6 0t12.6 0t12.6 0',B,5)+li('M16 78q6 -5 12 0t12 0t12 0t12 0t12 0','#ffffff70',3)],
'halma.html':['Halma','Über den Stern hüpfen',2,pf('M46 6L57.5 27H81L69.5 47L81 67H57.500L46 88L34.5 67H11L22.5 47L11 27H34.500Z','#0005',' transform="translate(0 1)"')+pf('M46 5L57.5 26H81L69.5 46L81 66H57.500L46 87L34.5 66H11L22.5 46L11 26H34.500Z',E,' stroke="#fffaf0" stroke-width="2" stroke-linejoin="round"')+[[34,46],[58,46],[40,57],[52,57],[52,35]].map(function(p){return ci(p[0],p[1],3,S)}).join('')+[[46,16],[41,25],[51,25]].map(function(p){return kugel(p[0],p[1],4.5,R)}).join('')+[[46,76],[41,67],[51,67]].map(function(p){return kugel(p[0],p[1],4.5,T)}).join(''),kugel(40,35,5,R),'h'],
'tawla.html':['Tawla','Backgammon',2,re(9,14,74,66,7,'#0005')+re(9,12,74,66,7,E)+[0,1,2,3].map(function(i){var x=15+i*16;return pf('M'+x+' 17h14l-7 24Z',i%2?R:T)+pf('M'+x+' 73h14l-7 -24Z',i%2?T:R)}).join('')+stein(22,24,7,'#fffdf6')+stein(70,66,7,T),wuerfel(47,45,12,6,.82),'w'],
'rauswurf.html':['Mensch ärgere dich nicht','Würfeln und schlagen',2,figur(20,50,1.150,E)+wuerfel(71,62,12,6,.92),figur(45,43,1.350,R),'h'],
'domino.html':['Domino','2 bis 4 Leute',2,g(33,46,-12,re(-14,-26,28,56,6,'#0005')+re(-14,-28,28,56,6,E)+li('M-9 0H9',S,2.2)+[[-6,-20],[6,-8],[0,-14],[-6,8],[6,8],[-6,20],[6,20]].map(function(p){return ci(p[0],p[1],2.9,T)}).join('')),g(63,46,10,re(-14,-26,28,56,6,'#0005')+re(-14,-28,28,56,6,E)+li('M-9 0H9',S,2.2)+[[0,-14],[-6,8],[6,20]].map(function(p){return ci(p[0],p[1],2.9,R)}).join('')),'w'],
'leitern.html':['Schlangen und Leitern','Rauf, runter, bis zur 100',2,g(28,46,12,li('M-8 -34V34M8 -34V34',E,4.6)+li('M-8 -24H8M-8 -12H8M-8 0H8M-8 12H8M-8 24H8',E,4)),li('M58 78Q82 72 66 58T62 38T66 21','#0004',12)+li('M58 76Q82 70 66 56T62 36T66 19',B,11)+li('M58 76Q82 70 66 56T62 36T66 19','#fff3',2.5)+'<ellipse cx="66" cy="19" rx="9.5" ry="8" fill="'+B+'"/>'+ci(62.5,16.5,2.7,'#fff')+ci(69.5,16.5,2.7,'#fff')+ci(62.5,17,1.3,T)+ci(69.5,17,1.3,T)+li('M66 27V32M66 32L63.5 35M66 32L68.5 35',R,1.8),'w'],
'wortwerk.html':['Wortwerk','Baue Wörter aus Holz',2,[['W',18,18],['O',47,18],['R',18,47]].map(function(b){return re(b[1],b[2]+2,27,27,5.5,'#0005')+re(b[1],b[2],27,27,5.5,E)+t(b[0],b[1]+13.5,b[2]+20,19)}).join(''),re(47,49,27,27,5.5,'#0005')+re(47,47,27,27,5.5,E)+t('T',60.5,67,19,R),'h'],
'paare.html':['Paare','Merk dir, was wo liegt',2,rueck(25,30,-4,.78)+rueck(67,30,4,.78)+kz(33,58,-7,'s',1).replace('fill="'+T+'"','fill="'+R+'"'),karte(60,58,7,z('s',0,0,15,R)),'h'],
'flickenland.html':['Flickenland','Leg dir deine Karte',2,re(12,17,32,32,4.5,E)+re(12,51,32,32,4.5,B)+re(46,51,32,32,4.5,E)+li('M28 17V49M28 51V60Q28 67 35 67H78','#fff',7)+li('M28 17V49M28 51V60Q28 67 35 67H78',S,4.5)+[[20,38],[37,30]].map(function(p){return pf('M'+(p[0]-5)+' '+(p[1]+6)+'L'+p[0]+' '+(p[1]-9)+'L'+(p[0]+5)+' '+(p[1]+6)+'Z',B)}).join(''),g(64,33,7,re(-16,-14,32,32,4.5,'#0005')+re(-16,-16,32,32,4.5,'#fffdf6'))+haus(64,34,.8),'h'],
'kiezkampf.html':['Kiezkampf','Erobere Magdeburg',2,[45,-45].map(function(a){return g(46,46,a,pf('M-4 18V-38L0 -46L4 -38V18Z',E)+li('M0 14V-38',S,1.5)+re(-12,17,24,5.5,2.7,T)+re(-3.2,22,6.4,15,3,R)+ci(0,38,4,T))}).join(''),pf('M46 27Q54 32 62 31V46Q62 59 46 67Q30 59 30 46V31Q38 32 46 27Z','#0005',' transform="translate(0 2)"')+pf('M46 27Q54 32 62 31V46Q62 59 46 67Q30 59 30 46V31Q38 32 46 27Z',R,' stroke="#fffaf0" stroke-width="3" stroke-linejoin="round"')+z('s',46,46,17,'#fffaf0'),'h'],
'elbland.html':['Elbland','Bauen an der Elbe',2,sechs(28.5,33,19,E)+sechs(62.5,33,19,B)+li('M50 36q4 -4 8 0t8 0t8 0M50 28q4 -4 8 0t8 0t8 0','#ffffff90',2.4)+sechs(45.5,62.5,19,E)+[[24,36],[33,33]].map(function(p){return pf('M'+(p[0]-6)+' '+(p[1]+7)+'L'+p[0]+' '+(p[1]-11)+'L'+(p[0]+6)+' '+(p[1]+7)+'Z',T)}).join(''),haus(45.5,61,.78),'h'],

/* ---------- Rätsel ---------- */
'sudoku.html':['Sudoku','Jeden Tag ein neues',4,re(13,15,66,66,7,'#0005')+re(13,13,66,66,7,E)+li('M35 15V77M57 15V77M15 35H77M15 57H77',S,2.4)+t('5',24,31,18)+t('3',46,53,18,R)+t('8',68,75,18)+t('1',68,31,18,'#a58f66')+t('7',24,75,18,'#a58f66')],
'wort.html':['Wort des Tages','Sechs Versuche',4,[['W',12,'#21935a'],['O',35,'#e0a526'],['R',58,T]].map(function(x){return re(x[1],22,21,21,4.5,'#0005')+re(x[1],20,21,21,4.5,x[2])+t(x[0],x[1]+10.5,36.5,16,'#fff')}).join('')+[12,35,58].map(function(x){return re(x,50,21,21,4.5,'#0005')+re(x,48,21,21,4.5,E)}).join('')+t('T',22.5,64.5,16)],
'block.html':['Blockpuzzle','Reihen voll machen',4,re(11,15,70,70,8,'#0005')+re(11,13,70,70,8,T)+[[0,3,R],[1,3,R],[2,3,E],[3,3,E],[0,2,R],[3,2,B]].map(function(k){var x=15+k[0]*15.700,y=17+k[1]*15.700;return re(x,y,14.700,14.700,3,k[2])+re(x+2,y+2,10.700,3.500,1.500,'#ffffff45')}).join(''),[[0,0],[1,0],[1,1]].map(function(k){var x=34+k[0]*17,y=20+k[1]*17;return re(x,y+2,16,16,3,'#0005')+re(x,y,16,16,3,'#e0a526')+re(x+2,y+2,12,4,1.500,'#ffffff60')}).join(''),'h'],
'tore.html':['Farbtore','Durch das richtige Tor',4,re(11,15,70,70,9,'#0005')+re(11,13,70,70,9,E)+re(18,20,56,56,4,T)+re(72,30,11,24,3,R)+re(28,11,20,11,3,B),re(24,44,34,17,4,'#0005')+re(24,42,34,17,4,R)+li('M34 50.500H47M42 46l5 4.500 -5 4.500','#fff',3),'w',re(26,24,16,16,4,B)],
'beat.html':['Beat Tapper','Tippen zu deiner Musik',4,re(13,11,66,74,8,'#0005')+re(13,9,66,74,8,T)+li('M29.500 9V83M46 9V83M62.500 9V83','#ffffff30',1.200)+re(15,14,13,22,3,E)+re(48,24,13,22,3,E)+re(31.500,40,13,22,3,R),li('M13 68H79','#e0a526',3)+ci(66,60,6,'#fffaf0')+li('M71.500 60V40L82 37','#fffaf0',3),'w'],
'zwei.html':['2048','Immer verdoppeln',4,[[13,15,E,'2',T],[48,15,'#ef8f4b','16','#fff'],[13,50,R,'64','#fff'],[48,50,'#e0a526','2048',T]].map(function(x){return re(x[0],x[1]+2,31,31,6,'#0005')+re(x[0],x[1],31,31,6,x[2])+t(x[3],x[0]+15.5,x[1]+(x[3].length>3?20:22),x[3].length>3?12:18,x[4])}).join('')],
'minenfeld.html':['Minenfeld','Denken statt raten',4,[0,1,2,3,4,5,6,7,8].map(function(i){var x=12+i%3*23,y=14+Math.floor(i/3)*23,o=i===4||i===7||i===8;return re(x,y+1.5,21.5,21.5,4,'#0005')+re(x,y,21.5,21.5,4,o?E:'#4f9a6a')}).join('')+t('2',45.5,54,16,'#1f7a3d')+t('1',45.5,77,16,'#1f5fbf')+t('1',68.500,77,16,'#1f5fbf')+li('M66 32V19',T,2.2)+pf('M66.500 18L76 21.500L66.500 25.500Z',R)],
'bilder.html':['Bilderrätsel','Zahlen werden Bilder',4,re(13,15,66,66,7,'#0005')+re(13,13,66,66,7,E)+['.#.#.','#####','#####','.###.','..#..'].map(function(z,j){return z.split('').map(function(c,i){return c==='#'?re(17+i*11.800,17+j*11.800,10.800,10.800,2,R):''}).join('')}).join('')],
'roehren.html':['Farbröhren','Gießen und sortieren',4,[[16,[R,'#2f7be0','#e0a526']],[38,['#2f7be0','#2f7be0']],[60,['#e0a526',R,'#2f7be0']]].map(function(r){var x=r[0];return pf('M'+x+' 16V66a8 8 0 0 0 16 0V16Z','#ffffff38')+r[1].map(function(f,i){return i?re(x+1.500,58-i*14.500,13,14.700,0,f):pf('M'+(x+1.500)+' 58V66a6.500 6.500 0 0 0 13 0V58Z',f)}).join('')+li('M'+x+' 16V66a8 8 0 0 0 16 0V16M'+(x-2)+' 15H'+(x+18),'#fffaf0',2.400)}).join('')],
'kisten.html':['Kistenschieber','Jede Kiste ans Ziel',4,ci(68,60,11,'none',' stroke="'+R+'" stroke-width="3" stroke-dasharray="6 3"')+ci(68,60,3.500,R),re(14,32,38,38,5,'#0005')+re(14,30,38,38,5,E)+re(19,35,28,28,2,S)+li('M21 61L45 37','#8a6a3c',6)+li('M21 61L45 37',E,3)+li('M58 46H74',R,4)+pf('M72 38L82 46L72 54Z',R),'h'],
'parken.html':['Ausparken','Mach den Weg frei',4,re(58,10,20,46,5,'#0005')+re(58,8,20,46,5,E)+re(61,40,14,8,2,T)+re(12,12,38,18,5,B)+re(36,14,7,14,2,T),re(10,46,42,22,6,'#0005')+re(10,44,42,22,6,R)+re(34,46,9,18,3,E)+re(16,46,6,18,2,E)+li('M60 66H76','#fffaf0',4)+pf('M74 58L85 66L74 74Z','#fffaf0'),'h'],
'eisweg.html':['Eisrutsche','Pinguin ohne Bremse',4,li('M8 76H84','#fffaf0',5)+li('M8 40H22M5 52H20M10 64H22','#ffffff90',3),'<ellipse cx="52" cy="50" rx="20" ry="26" fill="'+T+'"/><ellipse cx="52" cy="57" rx="13" ry="18" fill="#fffaf0"/><ellipse cx="47" cy="36" rx="6" ry="7" fill="#fffaf0"/><ellipse cx="57" cy="36" rx="6" ry="7" fill="#fffaf0"/>'+auge(48,36)+auge(56,36)+pf('M47 40H57L52 47Z','#f0a020')+li('M37 50Q52 57 67 50',R,5)+'<ellipse cx="44" cy="76" rx="7" ry="3.500" fill="#f0a020"/><ellipse cx="60" cy="76" rx="7" ry="3.500" fill="#f0a020"/>','w'],
'schieben.html':['Schiebebild','Kacheln sortieren',4,re(11,13,70,70,8,'#0005')+re(11,11,70,70,8,T)+[1,2,3,4,5,6,7].map(function(n,i){var x=15+i%3*21.300,y=15+Math.floor(i/3)*21.300;return re(x,y,19.500,19.500,4,i%2?E:R)+t(n,x+9.750,y+15,14,i%2?T:'#fff')}).join('')+re(36.300,57.600,19.500,19.500,4,B)+t(8,46,72.600,14,'#fff')],
'pfeile.html':['Pfeilflucht','Wer darf zuerst?',4,re(11,15,70,66,8,'#0005')+re(11,13,70,66,8,E)+li('M24 68V46H42V34',R,6)+pf('M33 35L42 21L51 35Z',R)+li('M58 68H46',T,6)+pf('M48 59L34 68L48 77Z',T)+li('M68 26V52',B,6)+pf('M59 50L68 64L77 50Z',B)],
'koenigin.html':['Königinnen','Immer mit Abstand',4,re(11,15,70,70,8,'#0005')+re(11,13,70,70,8,E)+pf('M16 18H46V33H31V63H16Z',R,' opacity=".25"')+pf('M46 18H76V48H46Z',B,' opacity=".4"')+li('M46 18V33H31V63H16M46 33V48H76M46 48V78',T,2)+krone(61,32,.62)+krone(24,42,.5,T),krone(56,66,.72,'#e0a526'),'h'],
'sonne.html':['Sonne und Mond','Nie drei in Reihe',4,pf('M70 50A20 20 0 1 1 52 28A16 16 0 0 0 70 50Z',E,' transform="translate(13 15)"'),g(32,34,0,[0,45,90,135,180,225,270,315].map(function(a){return pf('M-4 -17L0 -26L4 -17Z','#e0a526',' transform="rotate('+a+')"')}).join('')+ci(0,0,15,'#f3c545')),'d'],
'bruecken.html':['Brücken','Verbinde alle Inseln',4,li('M24 24H68M24 30H68','#fffaf0',3.500)+li('M24 27V68M68 27V68','#fffaf0',3.500)+[[24,27,3,E],[68,27,3,R],[24,68,1,B],[68,68,1,E]].map(function(p){return ci(p[0],p[1]+2,13,'#0005')+ci(p[0],p[1],13,p[3])+t(p[2],p[0],p[1]+6,17,p[3]===E?T:'#fff')}).join('')],
'zelte.html':['Zelte','Eins für jeden Baum',4,pf('M24 12L38 40H32L42 60H6L16 40H10Z','#21935a')+re(21,58,6,12,1,'#7a5230'),pf('M56 32L84 76H28Z','#0005')+pf('M56 30L84 74H28Z',E)+pf('M56 30L28 74H42Z',S)+pf('M56 44L66 74H46Z',R)+li('M56 30V23',T,2.400),'w'],
'rechnen.html':['Rechenkästchen','Rechnen statt raten',4,re(13,15,66,66,7,'#0005')+re(13,13,66,66,7,E)+li('M46 13V46H79M13 46H46V79',T,3)+t('2',30,40,20)+t('5',62,40,20,R)+t('3',30,73,20,R)+t('1',62,73,20)+t('6+',21,23,9,'#8a6a3c')+t('5+',54,23,9,'#8a6a3c')+t('3×',21,56,9,'#8a6a3c')],
'flaechen.html':['Flächen','Alles in Rechtecke',4,[[13,13,42,28,E,'6',T],[58,13,21,44,R,'3','#fff'],[13,44,42,35,B,'8','#fff'],[58,60,21,19,E,'1',T]].map(function(r){return re(r[0],r[1]+2,r[2],r[3],5,'#0005')+re(r[0],r[1],r[2],r[3],5,r[4])+t(r[5],r[0]+r[2]/2,r[1]+r[3]/2+6.500,18,r[6])}).join('')],
'faeden.html':['Farbfäden','Ohne zu kreuzen',4,re(10,13,72,70,9,T)+li('M22 70V26H46',R,8)+li('M36 70V44H70V26','#e0a526',8)+li('M52 70V60H70V70','#2f7be0',8)+kugel(22,70,7,R)+kugel(46,26,7,R)+kugel(36,70,7,'#e0a526')+kugel(70,26,7,'#e0a526')+kugel(52,70,7,'#2f7be0')+kugel(70,70,7,'#2f7be0')],
'leitung.html':['Wasserleitung','Bis es fließt',4,li('M6 62H30Q42 62 42 50V38Q42 26 54 26H86',E,17)+li('M6 62H30Q42 62 42 50V38Q42 26 54 26H86','#2f9fee',9),g(66,26,0,ci(0,0,13,T)+ci(0,0,11,R)+li('M-7 0H7M0 -7V7','#fffaf0',3.500)),'d',pf('M66 50Q78 66 66 72Q54 66 66 50Z','#2f9fee')],
'strich.html':['Ein Strich','Durch jedes Feld',4,re(11,15,70,66,8,'#0005')+re(11,13,70,66,8,E)+li('M24 27H68V46H24V66H68',R,10)+[[24,27,1],[68,46,2],[68,66,3]].map(function(p){return ci(p[0],p[1],8,T)+t(p[2],p[0],p[1]+4.500,12,'#fff')}).join('')],
'hoelzer.html':['Streichhölzer','Leg eins um',4,[['M16 26V62'],['M30 44H46'],['M58 38H76'],['M58 52H76']].map(function(d){return li(d[0],'#0005',6)+li(d[0],'#f3dcae',5)}).join('')+ci(16,24,4.500,R)+ci(48,44,4.500,R)+ci(78,38,4.500,R)+ci(78,52,4.500,R),li('M30 76L58 68','#f3dcae',5)+ci(60,67.500,4.500,R),'h'],
'lichter.html':['Lichter aus','Mach alles dunkel',4,re(11,15,70,70,10,'#0005')+re(11,13,70,70,10,T)+'010111010'.split('').map(function(c,i){var x=16+i%3*20.500,y=18+Math.floor(i/3)*20.500;return re(x,y,18.500,18.500,5,c==='1'?'#f3c545':'#3b3d47')+(c==='1'?re(x+2.500,y+2,13.500,6,3,'#fff',' opacity=".5"'):'')}).join('')],
'code.html':['Code knacken','Finde die Farben',4,re(9,15,74,66,8,'#0005')+re(9,13,74,66,8,E)+[[R,'#2f7be0','#e0a526',1],['#e0a526','#2f7be0',R,2],[R,'#e0a526','#2f7be0',3]].map(function(r,j){var y=26+j*20;return[0,1,2].map(function(i){return kugel(21+i*17,y,7,r[i])}).join('')+[0,1,2].map(function(i){return ci(67+(i%2)*8,y-4+Math.floor(i/2)*8,3,i<r[3]?'#21935a':S)}).join('')}).join('')],
'zielzahl.html':['Zielzahl','Rechne dich hin',4,re(22,12,48,30,8,'#0005')+re(22,10,48,30,8,E)+t('24',46,33,22)+re(12,50,28,28,7,'#0005')+re(12,48,28,28,7,R)+t('6',26,69,18,'#fff')+t('×',46,69,15,'#fffaf0')+re(52,50,28,28,7,'#0005')+re(52,48,28,28,7,B)+t('4',66,69,18,'#fff')],
'wortsuche.html':['Wortsuche','Wörter aufspüren',4,re(11,15,70,66,8,'#0005')+re(11,13,70,66,8,E)+re(16,38,60,16,8,'#f3c545')+['KMAR','WORT','ISEN'].map(function(w,j){return w.split('').map(function(c,i){return t(c,24+i*14.700,31+j*20.500,14,j===1?T:'#8a7a5c')}).join('')}).join('')],
'gluecksrad.html':['Glücksrad','Einmal täglich gratis',3,ci(46,51,34,'#0005'),g(46,49,0,ci(0,0,34,E)+rad(12,30,[R,'#fffaf0',T,'#fffaf0'])+ci(0,0,8,E)+z('s',0,0,10,R)),'d e',pf('M39 8H53L46 23Z',R,' stroke="#fffaf0" stroke-width="2.6" stroke-linejoin="round"')],
'pferde.html':['Pferderennen','Setz auf Sieg',3,li('M66 78V18','#fffaf0',3.2)+[0,1,2,3,4,5,6,7,8].map(function(i){return re(i%3*6.5+(i>8?0:67),18+Math.floor(i/3)*6.5,6.5,6.5,0,i%2?T:'#fffaf0')}).join(''),pf('M20 72C2 50 12 22 36 22S70 50 52 72L42 69C55 48 48 34 36 34S17 48 30 69Z','#0005',' transform="translate(0 2)"')+pf('M20 72C2 50 12 22 36 22S70 50 52 72L42 69C55 48 48 34 36 34S17 48 30 69Z',E)+[[17,58],[16,44],[24,32],[48,32],[56,44],[55,58]].map(function(p){return ci(p[0],p[1],2.3,R)}).join(''),'w'],
'poker.html':['Poker','Bluffen bis alles rein',3,kw(33,39,-10,'A','p',1.1)+kw(56,39,8,'A','h',1.1),g(60,65,0,chip(R)),'h'],
'abflug.html':['Abflug','Steig rechtzeitig aus',3,li('M12 80Q34 74 42 58','#ffffff70',3)+li('M10 68Q22 66 30 56','#ffffff45',3),g(52,38,42,pf('M-5 24L0 38L5 24Z','#f3c545')+pf('M-10 8L-19 24L-8 20ZM10 8L19 24L8 20Z',R)+pf('M0 -30Q14 -14 10 22H-10Q-14 -14 0 -30Z',E)+pf('M0 -30Q8 -21 10.3 -10H-10.300Q-8 -21 0 -30Z',R)+ci(0,1,5.5,T)+ci(0,1,3.3,B)),'h'],
'entenmarsch.html':['Entenmarsch','Sicher zum Teich',3,'',pf('M14 50Q24 56 34 50Q32 44 34 38A14 14 0 1 1 60 36Q61 42 58 47Q72 52 66 66Q60 76 40 76Q16 75 14 50Z','#0004',' transform="translate(0 2)"')+pf('M14 50Q24 56 34 50Q32 44 34 38A14 14 0 1 1 60 36Q61 42 58 47Q72 52 66 66Q60 76 40 76Q16 75 14 50Z',E)+pf('M59 30L75 34L59 40Z','#f3c545')+ci(51,29,2.5,T)+li('M35 47Q46 54 58 46',R,5)+pf('M37 49L31 60L42 58Z',R)+li('M26 62Q38 70 50 61',S,2.6),'w',li('M8 78q6.3 -5 12.6 0t12.6 0t12.6 0t12.6 0t12.6 0t12.6 0',B,4.5)],
'minen.html':['Minen','Diamant oder Bumm',3,g(60,57,0,[0,45,90,135].map(function(a){return '<path d="M0 -23V23" stroke="'+T+'" stroke-width="6" stroke-linecap="round" transform="rotate('+a+')"/>'}).join('')+ci(0,0,17,T)+'<ellipse cx="-6" cy="-7" rx="5" ry="3" fill="#fff" opacity=".3" transform="rotate(-35 -6 -7)"/>'+ci(0,0,5.5,R)),pf('M18 18H42L51 30L30 56L9 30Z','#0005',' transform="translate(0 2)"')+pf('M18 18H42L51 30L30 56L9 30Z',E)+li('M9 30H51M22 30L30 55L38 30L30 18Z',S,1.8),'h'],
'kugelfall.html':['Kugelfall','Kugeln regnen lassen',3,[[46],[34,58],[22,46,70]].map(function(r,i){return r.map(function(x){return ci(x,26+i*14,3.2,'#fffaf0')}).join('')}).join('')+[0,1,2,3].map(function(i){return re(11+i*18,67,16,13,3.5,i%3?E:R)+t(i%3?'2':'9',19+i*18,77.5,11,i%3?T:'#fff')}).join(''),kugel(39,14,7.5,R)+kugel(61,53,7.5,E),'h'],
'rubbellos.html':['Rubbellos','Drei gleiche gewinnen',3,g(44,45,-7,re(-34,-22,68,48,6,'#0005')+re(-34,-24,68,48,6,E)+re(-34,-24,68,13,6,R)+re(-34,-17,68,6,0,R)+[-21,0,21].map(function(x){return re(x-9,-5,18,20,4,'#d9c9a6')+z('s',x,5,14,R)}).join('')),g(70,64,0,ci(0,2,12,'#0005')+ci(0,0,12,E)+ci(0,0,8.5,'none',' stroke="'+S+'" stroke-width="1.5"')+t('1',0,5,13)),'h'],
'blackjack.html':['Blackjack','Näher an die 21',3,kw(34,47,-9,'A','p',1.250),kw(59,45,9,'K','h',1.250),'w'],
'roulette.html':['Roulette','Rot oder Schwarz?',3,ci(46,48,35,'#0005')+ci(46,46,35,E),g(46,46,0,rad(16,31,[R,T])+ci(0,0,20,E)+ci(0,0,16,B)+li('M-11 0H11M0 -11V11','#fffaf0',3.5)+ci(0,0,5,E)),'d',kugel(63,24,4.5,'#fff')],
'craps.html':['Craps','Kommt der Punkt?',3,wuerfel(33,55,-12,5,1.15),wuerfel(62,40,14,2,1.15),'h'],
'automat.html':['Automat','Drehen und hoffen',3,re(80,34,4,24,2,E)+ci(82,31,5.5,R)+re(74,54,8,5,2,E)+re(9,18,66,60,9,'#0005')+re(9,16,66,60,9,E)+re(14,29,56,33,5,T)+re(28,67,28,4,2,S)+li('M30 22.500H54',R,4)+[0,1,2].map(function(i){return re(16.5+i*17.8,32,15.5,27,2.5,'#fffaf0')}).join('')+t('7',24.2,52.5,20,R)+t('7',42,52.5,20,R),t('7',59.9,52.5,20,R),'h'],
'videopoker.html':['Video-Poker','Halten oder tauschen',3,re(8,15,76,56,8,'#0005')+re(8,13,76,56,8,E)+re(13,18,66,46,5,T)+re(36,69,20,6,0,S)+re(27,74,38,5,2.5,E)+kz(24,45,0,'p',.56)+kz(38.5,45,0,'p',.56)+kz(68,45,0,'h',.56),kz(53.2,40,0,'p',.56),'h'],
'baccarat.html':['Baccarat','Spieler oder Bank?',3,kw(27,53,-7,'9','p',1.150)+kw(65,53,7,'7','h',1.150)+li('M46 26V78','#ffffff50',2),krone(24,20,.75,'var(--akzent,#f3c545)'),'h'],
'hoehertiefer.html':['Höher, tiefer','Rate die nächste',3,kw(29,46,-7,'8','d',1.050)+rueck(54,46,5,1.050),pf('M78 15L88 29H82V41H74V29H68Z',E)+pf('M78 77L88 63H82V51H74V63H68Z',R),'h']
};
function chip(f){return ci(0,2.5,17,'#0005')+ci(0,0,17,E)+[0,60,120,180,240,300].map(function(a){return '<path d="M-4.5 -16.400A17 17 0 0 1 4.5 -16.400L3 -11.500H-3Z" fill="'+f+'" transform="rotate('+a+')"/>'}).join('')+ci(0,0,10.5,f)+z('p',0,0,11,'#fffaf0')}
/* die drei Ersten sind echte kleine Karten aus der Startseite */
function u(n){return '<svg><use href="#'+n+'"/></svg>'}
var ECHT={'tarneb.html':['t','<i>'+u('p')+'</i><i class="r">'+u('h')+'</i><i>'+u('p')+'</i><i class="r">'+u('h')+'</i>'],
  'luegner.html':['l','<i class="z"></i><i class="z"></i><i class="r">'+u('h')+'</i>'],
  'solitaer.html':['k','<i>'+u('p')+'</i><i class="r">'+u('h')+'</i><i>'+u('p')+'</i><i class="r">'+u('h')+'</i>']};
function lage(s,k){return s?'<svg class="lg'+(k?' b'+k:'')+'" viewBox="0 0 92 92">'+s+'</svg>':''}
/* lebt = der bewegte Teil liegt als eigene Ebene darüber und darf sich rühren */
function bild(d,lebt){
  if(ECHT[d])return '<div class="mini '+ECHT[d][0]+(lebt?'':' ruhig')+'" aria-hidden="true">'+ECHT[d][1]+'</div>';
  var s=L[d];
  return '<div class="mini g" aria-hidden="true">'+(lebt&&s[5]?lage(s[3])+lage(s[4],s[5])+lage(s[6]):lage((s[3]||'')+(s[4]||'')+(s[6]||'')))+'</div>';
}
/* ---------- gemerkte Wahl ---------- */
function gueltig(l){return Array.isArray(l)&&l.length===3&&l.every(function(d,i){return typeof d==='string'&&L.hasOwnProperty(d)&&l.indexOf(d)===i})}
function lies(){try{var l=JSON.parse(localStorage.getItem(SCHLUESSEL)||'null');if(gueltig(l))return l}catch(e){}return STANDARD.slice()}
var wahl=lies();
function merke(){try{if(wahl.join()===STANDARD.join())localStorage.removeItem(SCHLUESSEL);else localStorage.setItem(SCHLUESSEL,JSON.stringify(wahl))}catch(e){}try{window.dispatchEvent(new Event('einst'))}catch(e){}}
/* ein anderes Gerät hat andere Startspiele gewählt */
window.addEventListener('mit',function(){var n=lies();if(n.join()===wahl.join())return;wahl=n;zeige();if(seite){plaetze();markiere()}var p=document.querySelector('#pblatt .pstn');if(p)p.textContent=Startwahl.namen()});
function kacheln(){return document.querySelectorAll('#app>a')}
function passe(b){
  /* lange Namen werden etwas kleiner statt abgeschnitten */
  b.style.fontSize=b.style.whiteSpace='';var p=b.parentNode,g=parseFloat(getComputedStyle(b).fontSize),min=g*.7,w=p.clientWidth-parseFloat(getComputedStyle(p).paddingRight);
  while(b.scrollWidth>w&&g>min){g-=.5;b.style.fontSize=g+'px'}
  if(b.scrollWidth>w)b.style.whiteSpace='normal';
}
function zeige(){
  [].forEach.call(kacheln(),function(a,i){
    var d=wahl[i];if(a.dataset.spiel===d)return;a.dataset.spiel=d;a.setAttribute('href',d);
    a.innerHTML='<div><b>'+L[d][0]+'</b><span>'+L[d][1]+'</span></div>'+bild(d,true);passe(a.querySelector('b'));
  });
}
window.addEventListener('resize',function(){[].forEach.call(kacheln(),function(a){passe(a.querySelector('b'))})});

/* ---------- Seite zum Aussuchen ---------- */
var seite=null,app,platz=0,reiter=0,gebaut=-1,offen=false,p=0,lauf=null;
function baue(){
  if(seite)return;app=document.getElementById('app');
  seite=document.createElement('div');seite.id='wahl';seite.setAttribute('role','dialog');seite.setAttribute('aria-label','Deine Startspiele');
  seite.innerHTML='<div class="wo"><h2>Deine Startspiele</h2><button class="wf">Fertig</button></div><div class="wp"></div><p></p>'+
    '<div class="wr" role="tablist"><u></u>'+['Karten','Party','Brett','Casino','Rätsel'].map(function(n,i){return '<button role="tab" data-r="'+i+'">'+n+'</button>'}).join('')+'</div><div class="wl"></div>';
  document.body.appendChild(seite);
  seite.querySelector('.wf').onclick=function(){fahre(0)};
  seite.querySelector('.wp').onclick=function(e){var b=e.target.closest('button');if(!b)return;platz=+b.dataset.p;plaetze();markiere()};
  seite.querySelector('.wr').onclick=function(e){var b=e.target.closest('button');if(b&&+b.dataset.r!==reiter){reiter=+b.dataset.r;liste(true)}};
  seite.querySelector('.wl').onclick=function(e){
    var b=e.target.closest('button');if(!b)return;
    if(!b.dataset.d){wahl=STANDARD.slice();platz=0;fertig();return}
    nimm(b.dataset.d);
  };
  wische(seite);
}
/* Spiel auf den gewählten Platz. Steht es schon vorne, tauschen die beiden */
function nimm(d){
  var alt=wahl.indexOf(d);if(alt===platz){platz=(platz+1)%3;plaetze();markiere();return}
  if(alt>=0)wahl[alt]=wahl[platz];wahl[platz]=d;var neu=platz;platz=(platz+1)%3;fertig(neu);
}
function fertig(neu){
  merke();zeige();plaetze();markiere();
  var k=neu>=0&&seite.querySelectorAll('.wp .mini')[neu];
  if(k&&k.animate&&!Weich.RM)k.animate([{scale:.5,opacity:0},{scale:1,opacity:1}],{duration:450,easing:Weich.kurve()});
}
function plaetze(){
  seite.querySelector('.wp').innerHTML=wahl.map(function(d,i){return '<button data-p="'+i+'" class="'+(i===platz?'on':'')+'" aria-pressed="'+(i===platz)+'" aria-label="Platz '+(i+1)+': '+L[d][0]+'">'+bild(d)+'<b>'+L[d][0]+'</b></button>'}).join('');
  seite.querySelector('p').textContent='Platz '+(platz+1)+' ist dran. Tippe unten auf ein Spiel.';
}
function markiere(){
  [].forEach.call(seite.querySelectorAll('.wl button[data-d]'),function(b){var i=wahl.indexOf(b.dataset.d);b.classList.toggle('on',i>=0);b.querySelector('em').textContent=i>=0?i+1:'';b.setAttribute('aria-pressed',String(i>=0))});
}
function liste(weich){
  if(gebaut===reiter){markiere();return}gebaut=reiter;
  var r=seite.querySelector('.wr'),l=seite.querySelector('.wl');r.style.setProperty('--r',reiter);
  [].forEach.call(r.querySelectorAll('button'),function(b,i){b.setAttribute('aria-selected',String(i===reiter))});
  l.innerHTML=Object.keys(L).filter(function(d){return L[d][2]===reiter}).map(function(d){return '<button data-d="'+d+'">'+bild(d)+'<b>'+L[d][0]+'</b><em></em></button>'}).join('')+'<button class="wz">Zurück zu Tarneb, Lügner, Solitär</button>';
  l.scrollTop=0;markiere();if(weich)Weich.blende(l,{y:10});
}
/* ---------- Start und Auswahl liegen nebeneinander, nach links wischen geht zurück ---------- */
function setze(x){p=x;var b=innerWidth;app.style.transform=x?'translateX('+x*b+'px)':'';app.style.opacity=x?1-x:'';seite.style.transform='translateX('+(x-1)*b+'px)'}
function oeffne(){
  baue();platz=0;reiter=L[wahl[platz]][2];plaetze();liste();seite.classList.add('da');document.documentElement.classList.add('wahl');
}
function schliesse(){seite.classList.remove('da');document.documentElement.classList.remove('wahl');offen=false;app.style.transform='';app.style.opacity='';/* Fächer neu ausrichten */window.dispatchEvent(new Event('resize'))}
function fahre(ziel,v){
  var von=p;
  if(lauf){var m=new DOMMatrix(getComputedStyle(seite).transform);von=m.m41/innerWidth+1;lauf.forEach(function(a){a.onfinish=null;a.cancel()});lauf=null}
  offen=!!ziel;setze(ziel);document.documentElement.classList.toggle('wahl',offen);
  function ende(){lauf=null;if(!ziel)schliesse()}
  if(Weich.RM||!seite.animate||Math.abs(von-ziel)<.002){ende();return}
  var b=innerWidth,f=Weich.feder(von,ziel,v||0,.42,1),s1=Weich.rahmen(f,ziel,.0015,function(x){return{transform:'translateX('+((x-1)*b).toFixed(2)+'px)'}}),s2=Weich.rahmen(f,ziel,.0015,function(x){return{transform:'translateX('+(x*b).toFixed(2)+'px)',opacity:Math.max(0,Math.min(1,1-x))}}),o={duration:s1.T*1000,easing:'linear'};
  lauf=[seite.animate(s1.k,o),
    app.animate(s2.k,o)];
  lauf[0].onfinish=ende;
}
function wische(el){
  var s=null;
  el.addEventListener('dragstart',function(e){e.preventDefault()});
  el.addEventListener('pointerdown',function(e){
    if(e.button||s||!e.isPrimary||!offen)return;
    s={id:e.pointerId,x:e.clientX,y:e.clientY,l:[],an:false};
  });
  el.addEventListener('pointermove',function(e){
    if(!s||e.pointerId!==s.id)return;var dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.an){
      if(Math.abs(dx)<10&&Math.abs(dy)<10)return;
      if(Math.abs(dy)>=Math.abs(dx)||dx>0){s=null;return}
      s.an=true;s.x=e.clientX;dx=0;s.p=p;
      if(lauf){s.p=new DOMMatrix(getComputedStyle(seite).transform).m41/innerWidth+1;lauf.forEach(function(a){a.onfinish=null;a.cancel()});lauf=null}
      try{el.setPointerCapture(e.pointerId)}catch(x){}
    }
    s.l.push([e.timeStamp,e.clientX]);if(s.l.length>8)s.l.shift();
    setze(Math.min(1,Math.max(0,s.p+dx/innerWidth)));
  });
  function ende(e){
    if(!s||e.pointerId!==s.id)return;var q=s;s=null;if(!q.an)return;
    var v=Weich.tempo(q.l,e.timeStamp)[0]/1000;
    /* der Klick nach dem Wischen öffnet kein Spiel */
    var stumm=function(x){x.stopPropagation();x.preventDefault()};window.addEventListener('click',stumm,true);setTimeout(function(){window.removeEventListener('click',stumm,true)},60);
    var z=e.type!=='pointerup'?1:p+v*500/innerWidth<.6?0:1;
    fahre(z,v*1000/innerWidth);
  }
  el.addEventListener('pointerup',ende);el.addEventListener('pointercancel',ende);
}
function start(){
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&offen)fahre(0)});
  window.addEventListener('resize',function(){if(offen&&!lauf)setze(1)});
  window.addEventListener('pageshow',function(e){if(e.persisted){wahl=lies();zeige()}});
}
document.head.insertAdjacentHTML('beforeend','<style>'+
'#app>a>div:first-child{flex:1;min-width:0;padding-right:8px}#app>a b{white-space:nowrap}#app>a span{display:block;line-height:1.2;text-wrap:balance}'+
'.mini .lg{position:absolute;inset:0;width:92px;height:92px;fill:none}.mini text{font-family:-apple-system,system-ui,sans-serif;font-weight:800;text-anchor:middle;letter-spacing:-.04em}'+
'.mini.ruhig i{animation:none!important}.ruhig.t i:nth-child(1){transform:translate(0,15px) rotate(4deg)}.ruhig.t i:nth-child(2){transform:translate(18px,0) rotate(-6deg)}.ruhig.t i:nth-child(3){transform:translate(0,-15px) rotate(3deg)}.ruhig.t i:nth-child(4){transform:translate(-18px,0) rotate(-4deg)}.ruhig.l i:nth-child(3){transform:translateY(-7px) scale(1.2)}.ruhig.k i{transform:var(--b)}'+
'.bh{animation:swh 3.6s ease-in-out infinite}@keyframes swh{0%,46%,100%{transform:none}66%{transform:translateY(-5px)}80%{transform:none}88%{transform:translateY(-1.5px)}}'+
'.bw{animation:sww 4.2s ease-in-out infinite}@keyframes sww{0%,30%,100%{transform:none}55%,75%{transform:translate(1.5px,-2px) rotate(4deg)}}'+
'.lg.bd{animation:swd 7s cubic-bezier(.3,0,.2,1) infinite}@keyframes swd{0%,15%{transform:none}70%,100%{transform:rotate(360deg)}}'+
'.lg.e{transform-origin:50% 53.3%}.bf{transform-origin:78.3% 21.7%;animation:swf 1.7s ease-in-out infinite}@keyframes swf{0%,100%{transform:none}30%{transform:scale(1.25) rotate(24deg)}60%{transform:scale(.8) rotate(-12deg)}}'+
'@media(max-height:740px){#app>a .mini{scale:.86}}@media(max-height:600px){#app>a .mini{scale:.76}}@media(min-width:700px) and (min-height:900px){#app>a>div:first-child{padding-right:28px}}'+
'#app>a b[style*="normal"]+span{display:none}@media(max-width:350px){#wahl .wp button b{font-size:10.5px!important;letter-spacing:-.04em!important}}'+
'#wahl{position:fixed;inset:0;z-index:7;display:none;flex-direction:column;gap:12px;box-sizing:border-box;padding:calc(var(--kopf) + 4px) 16px 0;color:#fff;touch-action:none;transform:translateX(-100%)}#wahl.da{display:flex}#wahl>*{width:100%;max-width:560px;margin-inline:auto;flex:none;box-sizing:border-box}'+
'#wahl button{border:0;font:inherit;color:#fff;cursor:pointer;padding:0;background:none}'+
'#wahl .wo{display:flex;align-items:center;justify-content:space-between}#wahl h2{margin:0;font-size:25px;letter-spacing:-.025em}#wahl .wf{padding:10px 17px;border-radius:14px;font-weight:700;font-size:15px;background:linear-gradient(var(--akzent-a,#ffdc74),var(--akzent-b,#e5b02a));color:var(--akzent-text,#2a1a00)}'+
'#wahl .wp{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#wahl .wp button,#wahl .wl button[data-d]{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;border-radius:20px;background:linear-gradient(160deg,#ffffff24,#ffffff0d);box-shadow:inset 0 1px #ffffff38;padding:8px 5px 9px}'+
'#wahl .wp button{padding:13px 5px 12px}#wahl .wp button.on{box-shadow:inset 0 0 0 2px var(--akzent,#f3c545);background:linear-gradient(160deg,#ffffff33,#ffffff17)}'+
'#wahl .mini{margin:0}#wahl .wl .mini{zoom:.8}'+
'#wahl button b{display:grid;place-items:center;height:30px;margin-top:5px;font-size:13px;line-height:1.12;letter-spacing:-.015em;text-align:center;text-wrap:balance}'+
'#wahl p{margin-block:0;text-align:center;font-size:13.5px;opacity:.75}'+
'#wahl .wr{position:relative;display:grid;grid-template-columns:repeat(5,1fr);background:#0004;border-radius:14px;padding:3px}#wahl .wr u{position:absolute;left:3px;top:3px;bottom:3px;width:calc((100% - 6px)/5);border-radius:11px;background:#ffffff26;transform:translateX(calc(var(--r,0)*100%));transition:transform .5s var(--feder)}#wahl .wr button{position:relative;padding:10px 2px;font-weight:600;font-size:16px;opacity:.6}#wahl .wr button[aria-selected=true]{opacity:1}'+
'#wahl .wl{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;display:grid;grid-template-columns:repeat(3,1fr);gap:9px;align-content:start;border-radius:20px 20px 0 0;padding-bottom:calc(env(safe-area-inset-bottom) + 18px)}#wahl .wl *{touch-action:pan-y}#wahl .wl::-webkit-scrollbar{display:none}'+
'#wahl .wl em{position:absolute;right:8px;top:8px;width:22px;height:22px;border-radius:50%;display:none;place-items:center;font:800 13px -apple-system,system-ui,sans-serif;background:var(--akzent,#f3c545);color:var(--akzent-text,#2a1a00)}#wahl .wl .on em{display:grid}#wahl .wl .on{background:linear-gradient(160deg,#ffffff38,#ffffff1c)}'+
'#wahl .wz{grid-column:1/-1;padding:14px!important;border-radius:14px!important;background:#0003!important;font-size:14px!important;font-weight:600!important;opacity:.8}'+
'html.wahl #app *{animation-play-state:paused!important}'+
'#pknopf{transition:opacity .25s}html.wahl #pknopf{opacity:0!important;pointer-events:none}'+
'@media(min-width:700px){#wahl .wl{grid-template-columns:repeat(4,1fr)}#wahl>*{max-width:680px}}'+
'@media(max-height:600px){#wahl{gap:8px}#wahl .wp .mini{zoom:.6}#wahl .wp button{padding:6px 5px}#wahl .wp button b{height:27px;margin-top:2px;font-size:12px}#wahl p{display:none}#wahl .wl button b{font-size:12px}#wahl .wl{grid-template-columns:repeat(3,1fr)}}'+
'</style>');
document.addEventListener('DOMContentLoaded',start);
return{zeige:zeige,oeffne:function(){if(offen)return;oeffne();setze(0);fahre(1)},namen:function(){return wahl.map(function(d){return L[d][0]}).join(', ')},bild:bild,SPIELE:L,wahl:function(){return wahl.slice()}};
})();
