/* Monopoly: alle Zeichnungen, selbst entworfen (Magdeburg an der Elbe, Abendlicht). Nur Bilder, keine Logik.
   Vor dem Anzeigeteil in monopoly.html laden. */
var MOBILD=(function(){
  /* Farben der acht Straßengruppen auf dem Brett */
  var GRUPPE=['#74869c','#36a9d1','#a04fae','#f08c34','#d8315a','#b9cb33','#22915f','#3f56c8'];
  function mix(c,z,t){
    function p(x){return[1,3,5].map(function(i){return parseInt(x.substr(i,2),16)})}
    var a=p(c),b=p(z);return '#'+a.map(function(v,i){return ('0'+Math.round(v+(b[i]-v)*t).toString(16)).slice(-2)}).join('');
  }
  function hell(c,t){return mix(c,'#ffffff',t)}
  function tief(c,t){return mix(c,'#120a20',t)}
  function r(x,y,w,h,f,rx,m){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+(rx?' rx="'+rx+'"':'')+(m||'')+'/>'}
  function p(d,f,m){return '<path d="'+d+'" fill="'+(f||'none')+'"'+(m||'')+'/>'}
  function k(x,y,q,f,m){return '<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+f+'"'+(m||'')+'/>'}
  function el(x,y,a,b,f,m){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"'+(m||'')+'/>'}
  function st(c,w,m){return ' stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(m||'')}
  function svg(b,inh,kl){return '<svg'+(kl?' class="'+kl+'"':'')+' viewBox="0 0 '+b+'" aria-hidden="true">'+inh+'</svg>'}
  function verlauf(id,l,quer){return '<linearGradient id="'+id+'" x2="'+(quer?1:0)+'" y2="'+(quer?0:1)+'">'+l.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!==undefined?' stop-opacity="'+s[2]+'"':'')+'/>'}).join('')+'</linearGradient>'}
  function schein(id,l){return '<radialGradient id="'+id+'">'+l.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!==undefined?' stop-opacity="'+s[2]+'"':'')+'/>'}).join('')+'</radialGradient>'}

  /* ---------- Mitte des Bretts, 736 x 736 ---------- */
  /* Spitzbogenfenster */
  function bogen(x,y,b,h,f){return p('M'+x+' '+(y+h)+'V'+(y+b*.8)+'Q'+x+' '+(y+b*.25)+' '+(x+b/2)+' '+y+'Q'+(x+b)+' '+(y+b*.25)+' '+(x+b)+' '+(y+b*.8)+'V'+(y+h)+'Z',f)}
  function turm(x){
    var l='#8d5a72',s='#e9ab82',o='';
    o+=r(x,268,34,204,l)+r(x+34,268,20,204,s);
    [268,322,376].forEach(function(y){o+=r(x-3,y,40,6,'#a87086')+r(x+34,y,23,6,'#ffd2a0')});
    o+=bogen(x+6,284,9,32,'#3d2447')+bogen(x+19,284,9,32,'#3d2447')+bogen(x+39,284,9,32,'#8f5350');
    o+=bogen(x+6,338,9,32,'#ffcf73')+bogen(x+19,338,9,32,'#ffcf73')+bogen(x+39,338,9,32,'#8f5350');
    o+=bogen(x+9,394,16,48,'#3d2447')+bogen(x+39,394,9,48,'#8f5350');
    /* achteckiges Obergeschoss, Ecktürmchen, Helm */
    o+=r(x+6,238,28,30,'#7b4c67')+r(x+34,238,14,30,'#d9966f')+bogen(x+12,244,7,20,'#2f1c3c')+bogen(x+23,244,7,20,'#2f1c3c')+bogen(x+37,244,7,20,'#7d4649');
    o+=p('M'+(x+3)+' 239L'+(x+27)+' 164L'+(x+34)+' 239Z','#3f6470')+p('M'+(x+27)+' 164L'+(x+51)+' 239H'+(x+34)+'Z','#7fb0a4');
    o+=p('M'+(x+15)+' 206h20M'+(x+10)+' 222h31','none',st('#2c4a58',2,' opacity=".55"'));
    [x-2,x+44].forEach(function(q,i){o+=r(q,246,9,24,i?s:l)+p('M'+(q-1)+' 247L'+(q+4.5)+' 224L'+(q+10)+' 247Z',i?'#6fa097':'#3f6470')});
    return o+p('M'+(x+27)+' 166V148M'+(x+21.5)+' 154h11','none',st('#ffe0a0',2.6));
  }
  function dom(){
    var o='',i,x;
    /* Langhaus mit Strebepfeilern */
    o+=p('M330 352H520L538 400H330Z','#4b7079')+p('M330 352H520L524 362H330Z','#7fb0a4')+r(330,400,212,72,'#c98a74')+r(330,400,212,7,'#ffd2a0');
    for(i=0;i<5;i++){x=374+i*34;o+=bogen(x+6,412,15,44,'#ffcf73')+p('M'+(x+13.5)+' 416V456M'+(x+6)+' 432h15','none',st('#a5613f',1.6))+r(x-5,404,8,68,'#8d5a72')+r(x+1,404,3,68,'#f0b58b')+p('M'+(x-6)+' 405L'+(x-1)+' 388L'+(x+5)+' 405Z','#3f6470')}
    o+=p('M542 400L556 408V472H542Z','#8d5a72');
    o+=r(410,322,9,32,'#8d5a72')+p('M407 324L414.500 292L422 324Z','#3f6470');
    o+=turm(228)+turm(320);
    /* Mittelbau mit Rosette und Portal */
    o+=r(280,300,42,172,'#a4697b')+p('M276 302L301 262L326 302Z','#3f6470')+p('M301 262L326 302H314Z','#7fb0a4');
    o+=k(301,328,15,'#54304f')+k(301,328,12,'#ffcf73')+p('M301 316V340M289 328H313M292.500 319.500L309.500 336.500M309.500 319.500L292.500 336.500','none',st('#a5613f',1.8))+k(301,328,3.6,'#a5613f');
    o+=bogen(288,356,11,40,'#ffcf73')+bogen(303,356,11,40,'#ffcf73')+bogen(284,412,34,60,'#54304f')+bogen(289,420,24,52,'#ffb85c')+p('M301 424V472','none',st('#a5613f',2.4));
    return o;
  }
  /* Bürgerhäuser am Ufer: x, Breite, Höhe, Farbe, Giebelart */
  function haus(x,b,h,c,art){
    var y=478-h,d=tief(c,.38),o='',i,j,n=Math.max(2,Math.floor(b/17)),dx=(b-8)/n;
    if(art===0)o+=p('M'+(x-3)+' '+y+'L'+(x+b/2)+' '+(y-b*.62)+'L'+(x+b+3)+' '+y+'Z','#7a2e3c')+p('M'+(x+b/2)+' '+(y-b*.62)+'L'+(x+b+3)+' '+y+'H'+(x+b/2+5)+'Z','#b5524b');
    if(art===1)o+=p('M'+x+' '+(y+1)+'V'+(y-10)+'h'+(b*.18)+'v-10h'+(b*.17)+'v-9h'+(b*.3)+'v9h'+(b*.17)+'v10H'+(x+b)+'V'+(y+1)+'Z',c)+p('M'+(x+b*.65)+' '+(y-29)+'v9h'+(b*.17)+'v10H'+(x+b)+'V'+(y+1)+'h-'+(b*.35)+'Z',hell(c,.25));
    if(art===2)o+=p('M'+(x-3)+' '+y+'L'+(x+7)+' '+(y-22)+'H'+(x+b-7)+'L'+(x+b+3)+' '+y+'Z','#43355f')+p('M'+(x+b-22)+' '+(y-22)+'h15L'+(x+b+3)+' '+y+'h-14Z','#6d548a')+r(x+b/2-6,y-17,12,17,hell(c,.2))+r(x+b/2-3.500,y-13,7,9,'#ffd98a');
    o+=r(x,y,b,h,c)+r(x+b*.72,y,b*.28,h,hell(c,.22))+r(x-1.500,y,b+3,4,hell(c,.4));
    for(j=0;j<Math.floor((h-26)/21);j++)for(i=0;i<n;i++)o+=r((x+4+i*dx+(dx-9)/2).toFixed(1),y+11+j*21,9,12,(i*3+j*5+x)%4?'#ffd98a':d,1.5);
    return o+r(x+4,458,b-8,20,d,2)+r(x+7,461,b/2-9,14,'#ffc766',1)+r(x+2,452,b-4,7,(x%3?'#e4485c':'#2f9a94'),2);
  }
  function baum(x,y,s,c){c=c||'#2b6a57';return '<g transform="translate('+x+' '+y+') scale('+s+')">'+r(-3,-20,6,22,'#4a2b34',2)+el(0,-42,22,26,tief(c,.35))+k(-9,-34,14,c)+k(9,-36,14,c)+k(0,-52,15,c)+k(7,-50,9,hell(c,.22))+k(12,-36,7,hell(c,.18))+'</g>'}
  function laterne(x,y){return el(x,y-74,34,34,'url(#moLicht)')+r(x-2,y-66,4,68,'#241a3a',2)+p('M'+(x-7)+' '+(y-66)+'h14l-3-16h-8Z','#ffe6a6')+p('M'+(x-9)+' '+(y-82)+'h18l-9-8Z','#241a3a')+r(x-6,y-2,12,5,'#241a3a',2)}
  function stapel(x,y,oben,seite,bild){
    var o=el(x+2,y+24,66,22,'#0a0820',' opacity=".45"'),i;
    for(i=0;i<6;i++)o+=p('M'+(x-54)+' '+(y+14-i*3)+'L'+(x-38)+' '+(y-24-i*3)+'H'+(x+38)+'L'+(x+54)+' '+(y+14-i*3)+'Z',i===5?oben:i%2?'#fff6e2':seite,st(i===5?'#fff6e2':'none',2.5));
    return o+'<g transform="translate('+x+' '+(y-20)+') scale(1.05 .72)">'+bild+'</g>';
  }
  var STADT=(function(){
    var o='<defs>'+verlauf('moHim',[[0,'#141a48'],[.26,'#3a2f74'],[.46,'#9a4a80'],[.58,'#ee7f6a'],[.65,'#ffc98a']])+
      verlauf('moFlu',[[0,'#f0906e'],[.22,'#a4577f'],[.6,'#46397c'],[1,'#1e2557']])+verlauf('moKai',[[0,'#40376e'],[1,'#1a1a42']])+
      verlauf('moSchild',[[0,'#2f63c4'],[.5,'#1d489f'],[1,'#143377']])+verlauf('moGold',[[0,'#fff0b0'],[.45,'#f6c64a'],[1,'#b9791c']])+
      schein('moSonne',[[0,'#fff1c4',.95],[.35,'#ffd08a',.5],[1,'#ffb070',0]])+schein('moLicht',[[0,'#ffe9a8',.75],[1,'#ffd27a',0]])+
      schein('moPlatz',[[0,'#6a5aa6'],[.7,'#4a4080'],[1,'#383068']])+'</defs>';
    o+=r(0,0,736,500,'url(#moHim)');
    [[60,40,2],[130,96,1.4],[34,150,1.6],[96,214,1.2],[684,46,2.200],[640,132,1.4],[706,196,1.600],[610,30,1.300],[172,24,1.4],[560,164,1.2],[420,158,1.3],[180,176,1.5]].forEach(function(s){o+=k(s[0],s[1],s[2],'#fff',' opacity=".85"')});
    o+=k(604,408,190,'url(#moSonne)')+k(604,408,46,'#fff0c2');
    /* Wolkenbänder */
    [['#ffb48c',.5,480,300,210],['#ff9f8a',.42,40,330,190],['#c96a92',.55,520,238,180],['#b05c94',.5,20,254,150]].forEach(function(w){o+='<g fill="'+w[0]+'" opacity="'+w[1]+'">'+r(w[2],w[3],w[4],12,w[0],6)+r(w[2]+34,w[3]-10,w[4]*.5,13,w[0],6)+r(w[2]-22,w[3]+9,w[4]*.7,9,w[0],5)+'</g>'});
    o+=p('M128 290q7-8 13 0q7-8 13 0M158 272q6-7 11 0q6-7 11 0M112 268q5-6 9 0q5-6 9 0','none',st('#2c2456',2.6));
    /* ferne Stadt */
    o+=p('M0 478V424h28v-18h26v24h20v-34h30v26h22v-14h34v28h40V400h30v36h300V420h26v-22h22v26h34v-16h26v28h30v-40l15-12 15 12v40h38V478Z','#8e4c7e',' opacity=".75"');
    /* schiefer Holzturm im Elbauenpark */
    o+=p('M64 478L92 306Q100 292 108 306L142 478Z','#6b3f78')+p('M100 296Q106 298 108 306L142 478H112Z','#d58a78')+p('M88 332Q104 340 113 326M82 366Q104 378 120 356M76 402Q106 418 128 390M70 440Q108 458 136 426','none',st('#ffd2a0',5))+p('M100 298V276','none',st('#ffe0a0',3))+p('M100 277l14 5-14 5Z','#e4485c');
    /* Straßenbahnbrücke rechts mit Hubtürmen */
    o+=dom();
    o+=haus(0,46,72,'#c9705f',0)+haus(46,40,92,'#5f8fa3',1)+haus(128,50,84,'#d9a05b',2)+haus(178,44,66,'#a65a86',0)+haus(546,46,82,'#d9a05b',1)+haus(592,42,60,'#6a9a8a',0)+haus(634,54,94,'#b7587a',2)+haus(688,48,74,'#5f86b0',0);
    o+=baum(108,480,.62)+baum(238,482,.4)+baum(536,482,.5)+baum(396,482,.36)+baum(446,482,.4)+baum(496,482,.34);
    /* Ufermauer, Fluss */
    o+=r(0,476,736,12,'#5a3b66')+r(0,476,736,3,'#ffc9a0')+r(0,488,736,136,'url(#moFlu)');
    /* Spiegelungen */
    o+='<g opacity=".34">'+p('M232 488h50l-6 74h-38ZM324 488h50l-8 74h-36Z','#3a2350')+p('M380 488h160l-10 34H388Z','#7b3f5c')+p('M4 488h80l-6 40H10ZM130 488h90l-8 34h-74ZM548 488h38l-4 38h-30ZM634 488h100l-6 44h-88Z','#6a3560')+'</g>';
    [[604,500,96],[600,514,74],[608,530,86],[598,548,54],[606,568,64],[602,588,36]].forEach(function(w,i){o+=r(w[0]-w[2]/2,w[1],w[2],5,'#ffe2a6',2.5,' opacity="'+(.85-i*.1)+'"')});
    [[40,520,46],[120,546,60],[210,528,34],[300,566,58],[420,530,44],[470,574,66],[70,590,50],[690,560,40],[230,600,44],[380,602,40],[540,604,30]].forEach(function(w){o+=r(w[0],w[1],w[2],3.4,'#ffc2a0',1.700,' opacity=".42"')});
    /* Ausflugsschiff */
    o+='<g transform="translate(118 516)">'+el(74,46,92,8,'#141437',' opacity=".45"')+p('M-12 22H168L150 46H12Q-4 40-12 22Z','#f7ecd8')+p('M-7 32H160L150 46H12Q0 42-7 32Z','#c5334d')+r(14,2,118,20,'#fffaf0',4)+r(30,-15,76,17,'#ffe9c4',4)+r(8,-1,130,4,'#1f6f78',2)+r(24,-18,90,4,'#1f6f78',2);
    [0,1,2,3,4,5].forEach(function(i){o+=r(21+i*18,7,12,9,'#35538a',2)+(i<4?r(37+i*17,-10,10,8,'#ffc766',1.5):'')});
    o+=p('M148 22V-10','none',st('#4a2b34',2.6))+p('M148-10l18 6-18 6Z','#2f9a94')+r(116,-14,10,16,'#e0a53c',2)+p('M-26 50h30M150 52h36M20 56h70','none',st('#ffe8cf',3,' opacity=".6"'))+'</g>';
    /* Kai mit Platz für die Würfel */
    o+=p('M0 620Q368 588 736 620V736H0Z','url(#moKai)')+p('M0 620Q368 588 736 620V628Q368 596 0 628Z','#8a74b8');
    o+=el(368,672,206,56,'#1b1846')+el(368,667,206,56,'url(#moPlatz)')+el(368,667,188,49,'none',st('#f6c64a',2.5,' opacity=".75"'))+el(368,667,150,38,'none',st('#fff',1.5,' opacity=".16"'));
    o+=baum(18,650,1.05,'#255f56')+baum(722,650,1.05,'#255f56')+laterne(186,640)+laterne(550,640);
    o+=stapel(88,690,'#2f6fd0','#bcd2f2',POSTZ)+stapel(648,690,'#1f8f6a','#bfe6d4',KASSEZ);
    /* Ortsschild */
    o+='<g>'+r(176,18,384,104,'#0a0a2a',20,' opacity=".35" transform="translate(0 7)"')+r(176,18,384,104,'url(#moSchild)',18)+r(183,25,370,90,'none',12,st('#fff',4))+
      [[196,38],[540,38],[196,102],[540,102]].map(function(q){return k(q[0],q[1],4.500,'#c9d6ee')+p('M'+(q[0]-2.5)+' '+(q[1]+2.5)+'l5-5','none',st('#5b6d92',1.5))}).join('')+
      '<text x="368" y="92" text-anchor="middle" font-size="70" font-weight="800" letter-spacing="-1.5" fill="#fff">Monopoly</text>'+
      r(270,116,196,34,'#0a0a2a',9,' opacity=".3" transform="translate(0 4)"')+r(270,116,196,34,'#fff',8)+r(273,119,190,28,'none',6,st('#1d489f',2))+'<text x="368" y="140.500" text-anchor="middle" font-size="21" font-weight="800" letter-spacing="1.5" fill="#1d489f">Magdeburg</text></g>';
    return o;
  });
  /* Zeichen auf den Kartenstapeln, um 0/0 */
  var POSTZ=r(-20,-13,40,27,'#fff6e2',4)+p('M-19-11L0 4L19-11','none',st('#2f6fd0',3)),
      KASSEZ=k(0,0,17,'url(#moGold)',st('#8a5710',2))+'<text y="8" text-anchor="middle" font-size="23" font-weight="800" fill="#7a4a0c">€</text>';

  /* ---------- Symbole der Felder, 48 x 48 ---------- */
  var ICO={
    halt:p('M17 8L24 3L31 8','none',st('#f4d48a',2.4))+r(9,8,30,32,'#d8315a',8)+p('M31 8q8 0 8 8v16q0 8-8 8Z','#a81d43')+r(9,24,30,5,'#fff6e2')+r(13,14,22,12,'#2a3563',3)+p('M15 24l6-9h6l-6 9Z','#fff',' opacity=".35"')+r(17,9.5,14,3.4,'#ffd766',1.5)+k(15,34,3,'#fff1b8')+k(33,34,3,'#fff1b8')+r(20,33,8,3,'#5e0f27',1.5)+p('M12 41L9 46M36 41L39 46M5 46H43','none',st('#c7cbe0',2.6)),
    strom:p('M5 44V24l9 6v-6l9 6v-6l9 6V44Z','#596a9e')+p('M23 30l9-0V44H23Z','#7587bd')+r(34,10,8,34,'#d98a4a')+r(38,10,4,34,'#f2b272')+r(34,15,8,4,'#d8315a')+k(37,6,4,'#c7cbe0',' opacity=".8"')+k(31,3.500,3,'#c7cbe0',' opacity=".5"')+r(9,34,5,5,'#ffd766',1)+r(18,34,5,5,'#ffd766',1)+p('M24 8L10 27h8l-4 14L30 20h-9Z','#ffd23f',st('#5a3a06',2)),
    wasser:p('M13 26L10 45M35 26L38 45M24 28V45M12 36H36','none',st('#a9b4d8',3))+p('M8 13H40V24Q40 30 24 30Q8 30 8 24Z','#3aa0dd')+p('M28 13H40V24Q40 28 28 29.700Z','#2476b4')+p('M6 14Q24-6 42 14Z','#d8315a')+p('M24 4Q34 5 42 14H29Z','#a81d43')+p('M11 21q4-4 8 0t8 0t8 0','none',st('#d9f2ff',2.4))+p('M24 32q5 6 5 9a5 5 0 0 1-10 0q0-3 5-9Z','#8fdcff',st('#17507c',1.6)),
    post:p('M8 20Q8 8 20 8H36Q44 8 44 19V34H8Z','#2f6fd0')+p('M8 20Q8 8 19 8Q30 8 30 20V34H8Z','#5b95ec')+r(12,18,14,3.500,'#173a78',1.7)+p('M13 19.500h12v11H13Z','#fff6e2')+p('M13 20l6 5 6-5','none',st('#d8315a',1.800))+r(23,34,6,12,'#a9763f')+r(27,34,2,12,'#7d5126')+p('M38 19V9h7v5h-7','#ffd23f')+p('M38 21V9','none',st('#fff6e2',2.4)),
    kasse:p('M12 18Q3 27 6 37Q9 45 24 45Q39 45 42 37Q45 27 36 18Z','#22915f')+p('M30 18h6Q45 27 42 37Q39 45 24 45Q38 38 30 18Z','#156744')+p('M13 18Q18 10 14 5Q24 9 34 5Q30 10 35 18Z','#34b57a')+r(11,15,26,5,'#ffd23f',2.5)+k(24,31,9,'url(#moGold)',st('#8a5710',1.600))+'<text x="24" y="36" text-anchor="middle" font-size="14" font-weight="800" fill="#7a4a0c">€</text>',
    steuer:p('M8 3H32L40 11V45H8Z','#fff6e2')+p('M32 3V11H40Z','#d9c8a2')+p('M13 13h13M13 19h21M13 25h21','none',st('#8f86a8',2.4))+'<g transform="rotate(-14 28 35)">'+k(28,35,10,'none',st('#d8315a',2.6))+'<text x="28" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#d8315a">§</text></g>'
  };
  function ico(n,kl){return svg('48 48',ICO[n],kl||'mo-ico')}

  /* Haus einer Straßengruppe, 48 x 40: jede Farbe hat ihre eigene Bauart */
  function bau(g){
    var c=GRUPPE[g],d=tief(c,.42),h=hell(c,.35),w='#ffd98a',o='';
    function wf(l){return l.map(function(q){return r(q[0],q[1],q[2]||4,q[3]||5,w,1)}).join('')}
    if(g===0)o=r(8,18,32,20,c)+r(30,18,10,20,h)+p('M5 19L14 9H34L43 19Z',d)+wf([[12,23],[20,23],[33,23],[12,31]])+r(21,30,6,8,d)+r(31,6,4,8,d);
    if(g===1)o=r(5,14,38,24,c)+r(33,14,10,24,h)+r(3,11,42,4,d,1)+wf([[9,18],[16,18],[23,18],[36,18],[9,26],[16,26],[36,26]])+r(23,27,7,11,d);
    if(g===2)o=p('M8 38V18L16 8L24 18V38Z',c)+p('M24 38V14L33 4L42 14V38Z',h)+p('M6 19L16 7L26 19M22 15L33 2L44 15','none',st(d,3))+wf([[14,19],[11,27],[17,27],[31,14],[28,22],[35,22],[28,30],[35,30]]);
    if(g===3)o=p('M10 38V14h5V9h5V4h8v5h5v5h5V38Z',c)+p('M28 4v5h5v5h5V38H29Z',h)+wf([[22,9],[16,17],[22,17],[31,17],[16,25],[31,25]])+r(21,27,6,11,d);
    if(g===4)o=r(4,16,18,22,c)+r(22,10,22,28,h)+p('M2 17L7 9H20L22 17Z',d)+r(20,7,26,4,d,1)+wf([[8,21],[14,21],[8,29],[14,29],[26,15],[32,15],[38,15],[26,23],[32,23],[38,23]])+r(30,30,7,8,d);
    if(g===5)o=r(6,14,36,24,c)+p('M4 15Q24-6 44 15Z',d)+r(31,14,11,24,h)+r(22,3,4,5,h)+wf([[10,19],[17,19],[34,19],[10,28],[34,28],[26,19]])+p('M19 38v-7a4 4 0 0 1 8 0v7Z',d);
    if(g===6)o=r(3,20,42,18,c)+r(17,6,14,32,h)+p('M15 7L24-1L33 7Z',d)+r(1,17,15,4,d,1)+r(32,17,15,4,d,1)+wf([[6,24],[11,24],[34,24],[39,24],[20,11],[25,11],[20,19],[25,19]])+r(21,28,6,10,d);
    if(g===7)o=r(7,20,34,18,c)+r(7,12,8,26,h)+r(33,12,8,26,h)+p('M5 13L11 1L17 13ZM31 13L37 1L43 13Z',d)+p('M15 21L24 11L33 21Z',d)+wf([[9,17],[35,17],[18,24],[26,24],[9,26],[35,26]])+p('M20 38v-5a4 4 0 0 1 8 0v5Z',d);
    return svg('48 40',o,'mo-bau');
  }
  /* Spielhäuser auf dem Farbstreifen */
  var HAUS=svg('22 22',p('M2 11L11 3L20 11V21H2Z','#120a20',' opacity=".55" transform="translate(1 1)"')+r(4,10,9,10,'#fff6e2')+r(13,10,5,10,'#d9c39a')+p('M2 11.500L8.500 3H15L20 11.500Z','#c5334d')+p('M15 3L20 11.500H13L8.500 3Z','#8e1d36')+r(6.500,13,4,7,'#6b4a5e',.8),'mo-h');
  var HOTEL=svg('44 24',p('M4 6h36v18H4Z','#120a20',' opacity=".5" transform="translate(1 1)"')+r(5,6,26,17,'url(#moGold)')+r(31,6,8,17,'#a86a16')+r(3,4,38,4,'#fff1b8',1.5)+[9,15,21,26].map(function(x){return r(x,10,3,4,'#6b3f0a',.6)}).join('')+[9,26].map(function(x){return r(x,16,3,4,'#6b3f0a',.6)}).join('')+r(15.500,16,7,7,'#6b3f0a',1)+p('M22 4V0l7 1.800-7 2Z','#d8315a'),'mo-h gross');

  /* ---------- Ecken, 132 x 132 ---------- */
  function schrift(t,y,g,f,x){return '<text x="'+(x||66)+'" y="'+y+'" text-anchor="middle" font-size="'+g+'" font-weight="800" fill="'+(f||'#fff')+'">'+t+'</text>'}
  var ECKEN=[
    /* Start: Zielbogen am Fluss */
    function(){
      var o=r(0,0,132,132,'#12635f')+k(66,96,84,'#1b8a80')+k(66,96,56,'#2fae9d'),i;
      o+=p('M0 104Q66 88 132 104V132H0Z','#0d4745')+p('M46 132L58 96H74L86 132Z','#f4e3bd')+p('M66 100V108M66 114V124','none',st('#b08c4e',3));
      o+=r(16,30,9,78,'#fff6e2',3)+r(107,30,9,78,'#d9c39a',3)+el(20.500,108,11,4,'#083331')+el(111.500,108,11,4,'#083331');
      o+=r(8,22,116,34,'#d8315a',7)+r(8,48,116,8,'#fff6e2');for(i=0;i<14;i++)if(i%2)o+=r(8+i*8.300,48,8.300,4,'#241a3a');else o+=r(8+i*8.300,52,8.300,4,'#241a3a');
      o+=schrift('START',45,27)+p('M20 22V10l12 4-12 4M112 22V10l12 4-12 4','#ffd23f',st('#ffd23f',2));
      o+=r(24,72,84,26,'#0b3b3a',13)+k(38,85,9,'url(#moGold)',st('#8a5710',1.500))+schrift('€',89.500,12,'#7a4a0c',38)+schrift('+200',92,20,'#ffe08a',75);
      return o;
    },
    /* Knast: Zelle, außen der Weg für Besucher */
    function(){
      var o=r(0,0,132,132,'#c98f54'),i,j;
      for(i=0;i<5;i++)o+=r(4,2+i*27,22,24,i%2?'#dba768':'#d39c5d',3);for(i=1;i<5;i++)o+=r(4+i*26,106,23,22,i%2?'#dba768':'#d39c5d',3);
      o+=r(30,0,102,102,'#5c2f45');
      for(j=0;j<8;j++)for(i=0;i<6;i++)o+=r(30+i*20-(j%2)*10,j*13,18.500,11.500,(i+j)%3?'#8a4558':'#9d5262',1.500);
      o+=r(20,0,10,132,'#c98f54')+r(4,2,22,24,'#d39c5d',3)+r(4,29,22,24,'#dba768',3)+r(4,56,22,24,'#d39c5d',3)+r(4,83,22,24,'#dba768',3)+r(26.500,0,3.500,105,'#3a1c30')+r(27,102,105,4,'#3a1c30');
      o+=r(46,34,70,56,'#2a1630',8)+r(50,38,62,48,'#1c2a5e',5)+k(94,52,9,'#ffe6a6')+k(90,49.500,8,'#1c2a5e')+k(62,48,1.500,'#fff')+k(74,58,1.200,'#fff')+k(66,66,1.200,'#fff');
      o+=[58,70,82,94,106].map(function(x){return r(x-3,36,6,52,'#8e9abf',2)+r(x-2,36,2,52,'#dfe6fa',1)}).join('')+r(44,86,74,8,'#c8a27a',3)+r(44,86,74,3,'#f0d0a4',1.500);
      o+='<g transform="translate(70 78)">'+el(0,2,9,7,'#e0a53c')+k(7,-4,5.500,'#f2c04e')+p('M12-5l6 2-6 2Z','#e4632b')+k(8.500,-5,1.200,'#241a3a')+p('M-8 1l-9-4 3 8Z','#b97e22')+'</g>';
      o+=r(40,7,82,22,'#241a3a',6)+schrift('KNAST',24.500,19,'#ffe08a',81)+'<text x="80" y="121" text-anchor="middle" font-size="12.500" font-weight="800" fill="#4a2508">nur Besuch</text>';
      return o;
    },
    /* Elbpause: Liegestuhl am Strand */
    function(){
      var o=r(0,0,132,132,'#ffb487')+r(0,0,132,40,'#ff9a86')+k(98,42,34,'#ffd59a')+k(98,42,19,'#fff3c8');
      o+=p('M0 58L18 48 34 56 52 44 70 58H132V74H0Z','#a95f8c')+r(0,66,132,30,'#2f86b8')+p('M0 74q8-6 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0','none',st('#9fe0f2',2.500))+p('M10 85q8-6 16 0t16 0M74 86q8-6 16 0t16 0t16 0','none',st('#9fe0f2',2.200));
      o+=p('M0 94Q40 84 76 92T132 90V132H0Z','#f3cf8f')+p('M0 100Q40 90 76 98T132 96V100Q100 100 76 102T0 104Z','#ffe6b6');
      o+=el(56,116,42,5,'#b98a4e',' opacity=".6"')+p('M58 114L50 34','none',st('#fff6e2',4))+p('M12 48Q22 22 48 26Q76 24 90 40Q74 38 68 43Q58 36 50 43Q40 38 32 45Q22 42 12 48Z','#d8315a')+p('M32 45Q34 30 48 26Q50 34 50 43Q40 38 32 45ZM68 43Q66 30 48 26Q74 24 90 40Q74 38 68 43Z','#fff6e2');
      o+=p('M34 114L78 84M78 114L44 96','none',st('#7d4a26',5))+p('M32 98Q44 106 58 98L80 74L88 79L64 106Q44 116 28 104Z','#2f9a94')+p('M42 103L48 108M56 100L62 106M66 90L73 96M75 80L82 86','none',st('#fff6e2',3.500));
      o+=r(0,0,132,24,'#241a3a',0,' opacity=".82"')+schrift('ELBPAUSE',18.500,19,'#ffe08a');
      return o;
    },
    /* Ab in den Knast: Blaulicht */
    function(){
      var o=r(0,0,132,132,'#17205a'),i;
      for(i=0;i<12;i++)o+='<path d="M66 64L58-60H74Z" fill="'+(i%2?'#2f4cc0':'#24399a')+'" transform="rotate('+(i*30+15)+' 66 64)"/>';
      o+=k(66,62,46,'#4d8dff',' opacity=".35"')+k(66,62,34,'#7db4ff',' opacity=".4"');
      o+=el(66,90,36,7,'#0b1038')+p('M42 80V60a24 24 0 0 1 48 0V80Z','#2f7bff')+p('M70 36a24 24 0 0 1 20 24V80H74Q82 56 70 36Z','#1c55cc')+p('M50 74V60a16 16 0 0 1 10-14','none',st('#fff',5,' opacity=".8"'))+k(66,62,9,'#eaf4ff')+r(36,78,60,12,'#c8d2ea',4)+r(36,85,60,5,'#7f8bb0',2);
      o+=r(0,98,132,34,'#0d1238',0,' opacity=".9"')+schrift('AB IN DEN',112,14)+schrift('KNAST',128,17,'#ffe08a')+r(0,0,132,10,'#ffd23f');
      for(i=0;i<9;i++)o+=p('M'+(i*17-6)+' 0h8l-7 10h-8Z','#241a3a');
      return o;
    }].map(function(f){return svg('132 132',f(),'mo-eck')});

  /* ---------- Spielfiguren, 64 x 64 ---------- */
  function figur(s,c){
    var d=tief(c,.45),dd=tief(c,.68),h=hell(c,.45),o=el(33,58,25,5.500,'#05030f',' opacity=".5"');
    o+=p('M10 49V54Q10 61 32 61Q54 61 54 54V49Z',dd)+el(32,49,22,7.500,d)+el(32,47.500,22,7.500,c,st(h,1.200))+el(32,47.500,16,5,d,' opacity=".55"');
    if(s===0){/* Magdeburger Halbkugeln */
      o+=p('M25 47Q32 42 39 47L42 51H22Z',dd)+k(32,27,17.500,dd)+k(32,27,16.200,c)+p('M32 10.800A16.200 16.200 0 0 1 32 43.200Q46 40 44 24Q42 13 32 10.800Z',d)+r(28.500,7.500,7,39,dd,2.500)+r(29.700,8.500,2.400,37,h,1.200)+
        k(11,27,5,'none',st(dd,4.600))+k(11,27,5,'none',st(h,2.400))+k(53,27,5,'none',st(dd,4.600))+k(53,27,5,'none',st(c,2.400))+el(23,19.500,3.200,5.500,'#fff',' opacity=".8" transform="rotate(28 23 19.500)"');
    }else if(s===1){/* Straßenbahn */
      o+=p('M25 9L32 3L39 9','none',st(dd,3.200))+r(14,8,36,41,dd,10)+r(15.500,9.500,33,38,c,9)+p('M40 9.500q8.500 0 8.500 9v20q0 9-8.500 9Z',d)+r(19,17,26,14,dd,4)+r(20.200,18.200,23.600,11.600,'#bfe9ff',3)+p('M23 29.800l7-11.600h6l-7 11.600Z','#fff')+r(23,11.500,18,4,'#fff1b8',2)+k(21.500,38.500,3.400,'#fff6c8',st(dd,1.400))+k(42.500,38.500,3.400,'#fff6c8',st(dd,1.400))+r(27,37,10,3.400,dd,1.700)+r(17,43.500,30,2.400,h,1.200);
    }else if(s===2){/* Segelboot */
      o+=p('M10 36H54Q52 49 41 50H23Q12 49 10 36Z',dd)+p('M12.500 37.500H51.500Q49 47.500 40 48.500H24Q15 47.500 12.500 37.500Z',c)+p('M12.500 37.500H51.500L50.500 41H13.500Z',h)+r(30.500,3,3.400,35,dd,1.500)+p('M35 6Q51 18 51 33.500H35Z','#fff',st(dd,1.800))+p('M29.500 11Q17 21 15.500 33.500H29.500Z','#fff1d6',st(dd,1.800))+p('M35 22Q43 21 48.500 24.500L51 33.500H35Z',c,' opacity=".85"');
    }else{/* Holzturm mit Wendelweg */
      o+=p('M15 49L27 9Q32 2 37 9L49 49Q32 55 15 49Z',dd)+p('M17 48L28.300 10Q32 4.500 35.700 10L47 48Q32 53 17 48Z',c)+p('M33 6.500Q35 7.500 35.700 10L47 48Q41 50.500 34 51Z',d)+p('M26.500 17Q33 21 37.500 16M23.500 27Q33 33 40.500 25.500M20.500 37.500Q33 45 43.700 36','none',st('#fff',3.600))+p('M32 6V0','none',st(dd,2.400))+p('M32 0l8 2.500-8 2.500Z','#fff');
    }
    return svg('64 64',o);
  }
  return{GRUPPE:GRUPPE,stadt:svg('736 736',STADT(),'mo-stadt'),ico:ico,bau:bau,HAUS:HAUS,HOTEL:HOTEL,ecken:ECKEN,figur:figur,hell:hell,tief:tief};
})();
