/* Elbland: alle Zeichnungen als SVG. Licht kommt von oben links. */
var ELBBILD=(function(){
  var G=REGELN.GEO;
  function n(x){return Math.round(x*10)/10}
  function pfad(p){return 'M'+p.map(function(a){return n(a[0])+' '+n(a[1])}).join('L')+'Z'}
  function sechs(x,y,r){var p=[],i;for(i=0;i<6;i++){var a=(-90+60*i)*Math.PI/180;p.push([x+r*Math.cos(a),y+r*Math.sin(a)])}return pfad(p)}
  function mischF(c,d,t){
    var a=[1,3,5].map(function(i){return parseInt(c.substr(i,2),16)}),b=[1,3,5].map(function(i){return parseInt(d.substr(i,2),16)});
    return '#'+a.map(function(v,i){return ('0'+Math.round(v+(b[i]-v)*t).toString(16)).slice(-2)}).join('');
  }
  function hell(c,t){return mischF(c,'#ffffff',t)}
  function dunkel(c,t){return mischF(c,'#14080a',t)}
  /* fester Zufall je Feld, damit nach dem Neuladen alles gleich steht */
  function saat(s){var a=s*9301+49297;return function(){a=(a*9301+49297)%233280;return a/233280}}

  function verlauf(id,a,b,c){return '<linearGradient id="'+id+'" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="'+a+'"/>'+(c?'<stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/>':'<stop offset="1" stop-color="'+b+'"/>')+'</linearGradient>'}
  var DEFS='<defs>'+verlauf('eg0','#4f9049','#2f6a38','#1d4a2b')+verlauf('eg1','#d88c5a','#bb6a3f','#8d4228')+verlauf('eg2','#8fc26a','#62a150','#3f7c43')+
    verlauf('eg3','#f7d977','#e3b446','#b98425')+verlauf('eg4','#a9aeb8','#7c818f','#545869')+verlauf('eg5','#a5cf6c','#74ac52','#4b8844')+
    verlauf('ewasser','#63c3e6','#2a86c4','#1c5f9e')+verlauf('eteich','#7fd3e8','#2f8fbe','#1d5f8d')+verlauf('estamm','#8a5a33','#4f2f1a')+
    '<radialGradient id="echip" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf4"/><stop offset=".7" stop-color="#f2e3bd"/><stop offset="1" stop-color="#d3b983"/></radialGradient>'+
    '<radialGradient id="eschatten"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>';

  function schatten(x,y,rx,ry){return '<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+rx+'" ry="'+ry+'" fill="url(#eschatten)"/>'}
  function tanne(x,y,s){
    var h='<g transform="translate('+n(x)+' '+n(y)+') scale('+n(s*100)/100+')">'+schatten(6,1,17,6)+'<rect x="-3" y="-8" width="6" height="9" fill="url(#estamm)"/>',i,
      st=[[-6,19,-27],[-17,16,-35],[-27,12,-45]];
    for(i=0;i<3;i++){var b=st[i];h+='<path d="M0 '+b[2]+'L'+(-b[1])+' '+b[0]+'Q0 '+(b[0]+5)+' 0 '+(b[0]+3)+'Z" fill="'+['#47924a','#54a352','#66b45a'][i]+'"/><path d="M0 '+b[2]+'L'+b[1]+' '+b[0]+'Q0 '+(b[0]+5)+' 0 '+(b[0]+3)+'Z" fill="'+['#245c34','#2b6a39','#347a40'][i]+'"/>'}
    return h+'</g>';
  }
  function laubbaum(x,y,s){
    return '<g transform="translate('+n(x)+' '+n(y)+') scale('+s+')">'+schatten(6,1,18,6)+'<path d="M-3 0L-2 -14H3L4 0Z" fill="url(#estamm)"/><circle cx="0" cy="-23" r="15" fill="#2f7038"/><circle cx="-6" cy="-27" r="11" fill="#4d9a48"/><circle cx="-8" cy="-31" r="6" fill="#77bd5a"/><circle cx="8" cy="-20" r="9" fill="#3d843f"/></g>';
  }
  /* ein kleiner Quader: Front, Seite, Deckel */
  function klotz(x,y,b,h,t,farbe){
    return '<path d="M'+x+' '+y+'h'+b+'v'+(-h)+'h'+(-b)+'Z" fill="'+farbe+'"/><path d="M'+(x+b)+' '+y+'l'+t+' '+(-t*.6)+'v'+(-h)+'l'+(-t)+' '+(t*.6)+'Z" fill="'+dunkel(farbe,.35)+'"/><path d="M'+x+' '+(y-h)+'l'+t+' '+(-t*.6)+'h'+b+'l'+(-t)+' '+(t*.6)+'Z" fill="'+hell(farbe,.3)+'"/>';
  }
  function stapel(x,y){
    var h=schatten(x+16,y+1,28,8),i;
    for(i=0;i<3;i++)h+=klotz(x+i*13-4,y,12,7,5,'#c5553a');
    for(i=0;i<2;i++)h+=klotz(x+i*13+2,y-7,12,7,5,'#d0643f');
    return h+klotz(x+8,y-14,12,7,5,'#da704a');
  }
  function aehre(x,y,s){
    var h='<g transform="translate('+n(x)+' '+n(y)+') scale('+s+')">'+schatten(4,1,14,5),i;
    for(i=-2;i<=2;i++)h+='<path d="M'+i*2+' 0Q'+i*2.5+' -10 '+i*5+' -23" stroke="#a87a1d" stroke-width="2.4" fill="none"/><ellipse cx="'+i*5.4+'" cy="-27" rx="3.2" ry="7" transform="rotate('+i*12+' '+i*5.4+' -27)" fill="'+(i<0?'#ffe58f':'#eec04a')+'" stroke="#a87a1d" stroke-width=".8"/>';
    return h+'<path d="M-7 -8Q0 -5 7 -8" stroke="#8a4f1c" stroke-width="4" fill="none" stroke-linecap="round"/></g>';
  }
  function schilf(x,y){
    return '<g stroke-linecap="round" fill="none"><path d="M'+n(x)+' '+n(y)+'q-1 -12 -5 -20M'+n(x+4)+' '+n(y)+'q1 -14 1 -26M'+n(x+8)+' '+n(y)+'q2 -10 6 -17" stroke="#2f6b34" stroke-width="3"/><path d="M'+n(x+5)+' '+n(y-19)+'v-8" stroke="#7a4a24" stroke-width="5.5"/></g>';
  }
  function fischbild(x,y,s,dreh){
    return '<g transform="translate('+n(x)+' '+n(y)+') rotate('+dreh+') scale('+s+')"><path d="M-14 0Q-4 -11 9 -3L17 -10Q14 0 17 10L9 3Q-4 11 -14 0Z" fill="#f4a04b" stroke="#a8541f" stroke-width="1.5"/><path d="M-12 -1Q-3 -8 7 -3Q-3 -4 -12 -1Z" fill="#ffd28c"/><circle cx="-8" cy="-2" r="1.8" fill="#3a1b10"/></g>';
  }
  function berg(x,y,b,h,schnee){
    var s='<path d="M'+(x-b)+' '+y+'L'+(x-b*.12)+' '+(y-h)+'L'+(x+b*.18)+' '+(y-h*.55)+'L'+(x+b)+' '+y+'Z" fill="#8d92a2"/>';
    s+='<path d="M'+(x-b*.12)+' '+(y-h)+'L'+(x+b*.18)+' '+(y-h*.55)+'L'+(x+b)+' '+y+'L'+(x+b*.05)+' '+y+'L'+(x+b*.2)+' '+(y-h*.35)+'Z" fill="#4c5063"/>';
    s+='<path d="M'+(x-b)+' '+y+'L'+(x-b*.12)+' '+(y-h)+'L'+(x-b*.3)+' '+(y-h*.4)+'Z" fill="#c3c7d2"/>';
    if(schnee)s+='<path d="M'+(x-b*.35)+' '+(y-h*.74)+'L'+(x-b*.12)+' '+(y-h)+'L'+(x+b*.1)+' '+(y-h*.68)+'L'+(x-b*.06)+' '+(y-h*.74)+'L'+(x-b*.17)+' '+(y-h*.64)+'Z" fill="#f4f7ff"/>';
    return s;
  }
  function erz(x,y){return '<path d="M'+x+' '+y+'l7 -8 8 2 4 8 -6 5 -10 -1z" fill="#b0603a"/><path d="M'+x+' '+y+'l7 -8 8 2 -6 4z" fill="#f0a466"/><path d="M'+(x+6)+' '+(y-3)+'l2 -4 2 4 4 2 -4 2 -2 4 -2 -4 -4 -2z" fill="#fff" opacity=".9"/>'}

  var DEKO=[
    function(x,y,z){ /* Wald */
      var h='',l=[[-44,-30],[-18,-45],[14,-47],[43,-31],[-61,8],[60,7],[-50,40],[49,41],[-19,62],[14,65],[-30,47],[31,50]];
      l.sort(function(a,b){return a[1]-b[1]});
      l.forEach(function(p,i){h+=(z()<.22?laubbaum:tanne)(x+p[0]+z()*7-3,y+p[1]+12+z()*6-3,n((.78+z()*.25)*10)/10)});
      return h;
    },
    function(x,y,z){ /* Lehmgrube */
      var h='<ellipse cx="'+(x-2)+'" cy="'+(y+4)+'" rx="62" ry="50" fill="#a9552f"/><ellipse cx="'+(x-2)+'" cy="'+(y+8)+'" rx="50" ry="39" fill="#86401f"/><ellipse cx="'+(x-2)+'" cy="'+(y+12)+'" rx="38" ry="28" fill="#6f3118"/><path d="M'+(x-62)+' '+(y+6)+'q18 46 64 48q44 -2 60 -46" fill="none" stroke="#eab083" stroke-width="3" opacity=".7"/>';
      /* Brennofen mit Rauch */
      h+=schatten(x-30,y-36,28,9)+'<path d="M'+(x-52)+' '+(y-36)+'v-16q18 -26 36 0v16z" fill="#b7452f"/><path d="M'+(x-52)+' '+(y-52)+'q18 -26 36 0q-18 -10 -36 0z" fill="#e06d4c"/><path d="M'+(x-40)+' '+(y-36)+'v-9q6 -9 12 0v9z" fill="#2c0f08"/><path d="M'+(x-37)+' '+(y-37)+'q3 -10 6 0z" fill="#ffb13d"/>'+klotz(x-28,y-60,8,14,4,'#8c3a26');
      h+='<g fill="#efe6dc"><circle cx="'+(x-23)+'" cy="'+(y-80)+'" r="6" opacity=".85"/><circle cx="'+(x-15)+'" cy="'+(y-87)+'" r="7.500" opacity=".6"/><circle cx="'+(x-4)+'" cy="'+(y-90)+'" r="6" opacity=".35"/></g>';
      return h+stapel(x+22,y-26)+stapel(x-18,y+60);
    },
    function(x,y,z){ /* Fischteich */
      var teich='M'+(x-62)+' '+(y-6)+'C'+(x-70)+' '+(y-48)+' '+(x-20)+' '+(y-62)+' '+(x+14)+' '+(y-52)+'C'+(x+56)+' '+(y-54)+' '+(x+74)+' '+(y-10)+' '+(x+60)+' '+(y+22)+'C'+(x+52)+' '+(y+62)+' '+(x-2)+' '+(y+64)+' '+(x-32)+' '+(y+52)+'C'+(x-66)+' '+(y+44)+' '+(x-58)+' '+(y+14)+' '+(x-62)+' '+(y-6)+'Z';
      var h='<path d="'+teich+'" fill="none" stroke="#cfb375" stroke-width="10"/><path d="'+teich+'" fill="url(#eteich)"/><path d="'+teich+'" fill="none" stroke="#0e3d5e" stroke-width="3" opacity=".45"/>';
      h+='<g fill="none" stroke="#e7fbff" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M'+(x-42)+' '+(y-30)+'q12 -10 28 -9"/><path d="M'+(x+22)+' '+(y+40)+'q12 0 20 -9"/></g>';
      h+=fischbild(x-28,y+35,.95,-12)+fischbild(x+32,y-32,.85,160);
      h+='<g fill="#4f9a3f"><path d="M'+(x+44)+' '+(y+8)+'a11 7 0 1 0 1 0l-4 5z"/><path d="M'+(x-48)+' '+(y+4)+'a8 5 0 1 0 1 0l-3 4z"/></g><circle cx="'+(x+40)+'" cy="'+(y+9)+'" r="3.500" fill="#ffd6e6"/>';
      /* Steg */
      h+=klotz(x+2,y+66,24,6,7,'#a9713d')+'<path d="M'+(x+9)+' '+(y+66)+'v-6M'+(x+18)+' '+(y+66)+'v-6" stroke="#5f3a1c" stroke-width="2"/>';
      return h+schilf(x-70,y+24)+schilf(x+52,y-40)+schilf(x-38,y+62);
    },
    function(x,y,z){ /* Kornfeld */
      var h='',i;
      for(i=-3;i<=3;i++){var yy=y+i*22;h+='<path d="M'+(x-72+Math.abs(i)*9)+' '+(yy+8)+'Q'+x+' '+(yy-12)+' '+(x+72-Math.abs(i)*9)+' '+(yy+8)+'" fill="none" stroke="#a56f1c" stroke-width="7" opacity=".45"/><path d="M'+(x-72+Math.abs(i)*9)+' '+(yy+3)+'Q'+x+' '+(yy-17)+' '+(x+72-Math.abs(i)*9)+' '+(yy+3)+'" fill="none" stroke="#ffe79a" stroke-width="4" stroke-dasharray="3 5" opacity=".8"/>'}
      return h+aehre(x-30,y-34,1)+aehre(x+34,y-28,.95)+aehre(x-52,y+28,.9)+aehre(x+52,y+34,.9)+aehre(x-12,y+66,1.05)+aehre(x+20,y+68,.85);
    },
    function(x,y,z){ /* Erzhügel */
      var h=schatten(x+4,y-20,76,16)+berg(x+26,y-20,44,52,true)+berg(x-24,y-22,46,66,true);
      h+=schatten(x-20,y+58,56,13)+berg(x+42,y+46,30,34)+berg(x-40,y+55,34,38);
      /* Stollen */
      h+='<path d="M'+(x-52)+' '+(y+55)+'v-12q11 -13 22 0v12z" fill="#1d1a22"/><path d="M'+(x-55)+' '+(y+55)+'v-18h28v18M'+(x-57)+' '+(y+37)+'h32" fill="none" stroke="#a9713d" stroke-width="5"/>';
      return h+erz(x+6,y+58)+erz(x+24,y+66)+erz(x-18,y+66)+erz(x+52,y+8);
    },
    function(x,y,z){ /* Ufer: Wiese mit Büschen und Steinen, der Fluss kommt darüber */
      var h='',i;
      [[-62,-30],[60,-34],[-66,28],[62,30],[-42,54],[44,-56]].forEach(function(p,i){
        var a=x+p[0]+z()*8-4,b=y+p[1]+z()*8-4;
        if(i%3===0)h+=laubbaum(a,b+10,.7);else if(i%3===1)h+=schatten(a+3,b+3,13,5)+'<ellipse cx="'+n(a)+'" cy="'+n(b)+'" rx="9" ry="7" fill="#9aa0a8"/><ellipse cx="'+n(a-2)+'" cy="'+n(b-2)+'" rx="5" ry="3.500" fill="#d4d8de"/>';
        else h+=schilf(a-5,b+8);
      });
      for(i=0;i<7;i++){var a=x+z()*120-60,b=y+z()*120-60;h+='<circle cx="'+n(a)+'" cy="'+n(b)+'" r="2.600" fill="'+(i%2?'#fff3a8':'#ffffff')+'" opacity=".85"/>'}
      return h;
    }
  ];

  /* eine Kurve weich durch alle Punkte */
  function kurve(p){
    var d='M'+n(p[0][0])+' '+n(p[0][1]),i;
    for(i=0;i<p.length-1;i++){
      var a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||p[i+1];
      d+='C'+n(b[0]+(c[0]-a[0])/6)+' '+n(b[1]+(c[1]-a[1])/6)+' '+n(c[0]-(e[0]-b[0])/6)+' '+n(c[1]-(e[1]-b[1])/6)+' '+n(c[0])+' '+n(c[1]);
    }
    return d;
  }
  function flussPunkte(S){
    var p=[],l=S.fluss.map(function(i){return G.F[i]});
    p.push([l[0].x+(l[0].x<l[1].x?-22:22),l[0].y-93]);
    l.forEach(function(f,i){p.push([f.x,f.y]);if(l[i+1])p.push([(f.x+l[i+1].x)/2,(f.y+l[i+1].y)/2])});
    var e=l[l.length-1];p.push([e.x+(e.x<l[l.length-2].x?-22:22),e.y+93]);
    return p;
  }
  function chip(x,y,z){
    var rot=z===6||z===8,p=REGELN.pips(z),h=schatten(x+4,y+7,38,32)+'<circle cx="'+x+'" cy="'+(y+3)+'" r="31" fill="#9b7c46"/><circle cx="'+x+'" cy="'+y+'" r="31" fill="url(#echip)"/><circle cx="'+x+'" cy="'+y+'" r="26" fill="none" stroke="#b99a62" stroke-width="1.500"/>';
    h+='<text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" font-size="'+(rot?38:34)+'" font-weight="800" fill="'+(rot?'#c01f2f':'#3a2414')+'" font-family="Georgia,serif">'+z+'</text>';
    for(var i=0;i<p;i++)h+='<circle cx="'+n(x+(i-(p-1)/2)*7.5)+'" cy="'+(y+18)+'" r="3" fill="'+(rot?'#c01f2f':'#3a2414')+'"/>';
    return h;
  }
  /* die ganze Landschaft: Sockel, Felder, Fluss, Zahlen */
  function karte(S){
    var h='',chips='',clip='';
    G.F.forEach(function(f,i){h+='<path d="'+sechs(f.x+5,f.y+19,101)+'" fill="#000" opacity=".28"/>'});
    G.F.forEach(function(f,i){h+='<path d="'+sechs(f.x,f.y+11,100)+'" fill="'+['#173a22','#66301d','#2c5530','#8a601a','#383b49','#35602f'][S.felder[i].t]+'"/>'});
    G.F.forEach(function(f,i){
      var t=S.felder[i].t,z=saat(i+S.fluss[0]*31+7);
      h+='<g clip-path="url(#ehex'+i+')"><path d="'+sechs(f.x,f.y,100)+'" fill="url(#eg'+t+')"/>'+(t===5?DEKO[5](f.x,f.y,z):'')+'</g>';
      clip+='<clipPath id="ehex'+i+'"><path d="'+sechs(f.x,f.y,100)+'"/></clipPath>';
    });
    /* Fluss: Sandufer, tiefes Wasser, Strömung, Glanz */
    var d=kurve(flussPunkte(S));
    var fl='<g fill="none" stroke-linejoin="round"><path d="'+d+'" stroke="#2f5c2c" stroke-width="100" opacity=".45"/><path d="'+d+'" stroke="#e2cd93" stroke-width="88"/><path d="'+d+'" stroke="#1a5788" stroke-width="72"/><path d="'+d+'" stroke="url(#ewasser)" stroke-width="62"/>'+
      '<path d="'+d+'" stroke="#8fdcf5" stroke-width="34" opacity=".25"/><path d="'+d+'" stroke="#e6fbff" stroke-width="3" stroke-dasharray="16 34 5 46" opacity=".75" transform="translate(-14 2)"/><path d="'+d+'" stroke="#e6fbff" stroke-width="2.500" stroke-dasharray="8 52 22 30" opacity=".5" transform="translate(15 -3)"/></g>';
    var alle='';S.fluss.forEach(function(i){alle+=sechs(G.F[i].x,G.F[i].y,100.5)});
    clip+='<clipPath id="eflussclip"><path d="'+alle+'"/></clipPath>';
    h+='<g clip-path="url(#eflussclip)">'+fl+'</g>';
    G.F.forEach(function(f,i){
      var t=S.felder[i].t,z=saat(i*7+S.fluss[0]+3);
      if(t!==5){h+=DEKO[t](f.x,f.y,z);chips+=chip(f.x,f.y,S.felder[i].z)}
      /* Kante des Plättchens mit Licht von oben links */
      h+='<path d="'+sechs(f.x,f.y,98.5)+'" fill="none" stroke="#000" stroke-width="3" opacity=".22"/><path d="M'+n(f.x-85)+' '+n(f.y+47)+'L'+n(f.x-85)+' '+n(f.y-49)+'L'+f.x+' '+(f.y-98)+'L'+n(f.x+85)+' '+n(f.y-49)+'" fill="none" stroke="#fff" stroke-width="2.500" opacity=".38"/>';
    });
    /* Anlegepfähle: hier passt eine Fähre hin */
    G.K.forEach(function(k,i){
      if(!REGELN.istFaehre(S,i))return;var a=G.E[k.a],b=G.E[k.b];
      h+='<path d="M'+a.x+' '+a.y+'L'+b.x+' '+b.y+'" stroke="#f6e8c4" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round" opacity=".85"/>';
      [a,b].forEach(function(e){h+=schatten(e.x+4,e.y+6,13,6)+'<circle cx="'+e.x+'" cy="'+(e.y+3)+'" r="8" fill="#5f3a1c"/><circle cx="'+e.x+'" cy="'+e.y+'" r="8" fill="#b9854c" stroke="#5f3a1c" stroke-width="2"/><circle cx="'+e.x+'" cy="'+e.y+'" r="3" fill="#7d5127"/>'});
    });
    return DEFS+'<defs>'+clip+'</defs>'+h+chips;
  }

  /* ---------- Bauten in Spielerfarbe ---------- */
  function huette(c){
    var w=hell(c,.45),s=dunkel(c,.28),d=dunkel(c,.55);
    return schatten(8,14,36,13)+'<g stroke="'+d+'" stroke-width="2" stroke-linejoin="round"><path d="M-21 15V-5L-7 -18L7 -5V15Z" fill="'+w+'"/><path d="M7 15L23 6V-13L7 -5Z" fill="'+mischF(w,'#3a1a10',.3)+'"/>'+
      '<path d="M-7 -22L9 -31L27 -11L10 -2Z" fill="'+s+'"/><path d="M-26 -3L-7 -22L9 -31L-10 -12Z" fill="'+hell(c,.12)+'"/><path d="M-26 -3L-7 -22L10 -2" fill="none" stroke="'+c+'" stroke-width="5"/></g>'+
      '<path d="M-12 15V4Q-7 -2 -2 4V15Z" fill="#5a3217"/><rect x="11" y="-1" width="7" height="7" transform="skewY(-28) translate(0 8)" fill="#ffe27a"/>';
  }
  function hof(c){
    var w=hell(c,.45),s=dunkel(c,.28),d=dunkel(c,.55),ws=mischF(w,'#3a1a10',.3);
    return schatten(8,18,52,17)+'<g stroke="'+d+'" stroke-width="2" stroke-linejoin="round">'+
      /* Turm hinten rechts */
      '<path d="M14 8V-28h16V8Z" fill="'+w+'"/><path d="M30 8l8 -5v-35l-8 4Z" fill="'+ws+'"/><path d="M11 -27L24 -50L33 -27Z" fill="'+hell(c,.1)+'"/><path d="M24 -50L41 -33L33 -27Z" fill="'+s+'"/><path d="M24 -50v-10l13 4l-13 4" fill="'+c+'"/>'+
      /* Scheune */
      '<path d="M-33 20V-1L-25 -13L-13 -20L-1 -13L7 -1V20Z" fill="'+w+'"/><path d="M7 20L27 9V-12L7 -1Z" fill="'+ws+'"/>'+
      '<path d="M-13 -24L7 -35L21 -27L-1 -15Z" fill="'+hell(c,.2)+'"/><path d="M-1 -15L21 -27L30 -13L8 -1Z" fill="'+s+'"/><path d="M-37 1L-27 -15L-13 -24L-1 -15L10 1" fill="none" stroke="'+d+'" stroke-width="8"/><path d="M-37 1L-27 -15L-13 -24L-1 -15L10 1" fill="none" stroke="'+c+'" stroke-width="4.500"/></g>'+
      '<path d="M-22 20V4h18v16Z" fill="#6b3d1c"/><path d="M-22 4l18 16M-4 4l-18 16M-13 4v16" stroke="#e8c48a" stroke-width="1.800"/><circle cx="-13" cy="-9" r="4" fill="#ffe27a" stroke="'+d+'" stroke-width="1.500"/><rect x="19" y="-17" width="6" height="8" rx="1" fill="#ffe27a"/>';
  }
  function weg(a,b,c){
    var dx=b.x-a.x,dy=b.y-a.y,x1=a.x+dx*.11,y1=a.y+dy*.11,x2=b.x-dx*.11,y2=b.y-dy*.11,l='M'+n(x1)+' '+n(y1)+'L'+n(x2)+' '+n(y2);
    return '<g fill="none" stroke-linecap="round"><path d="'+l+'" stroke="#000" stroke-width="28" opacity=".3" transform="translate(3 7)"/><path d="'+l+'" stroke="'+dunkel(c,.65)+'" stroke-width="30"/><path d="'+l+'" stroke="'+dunkel(c,.28)+'" stroke-width="22" transform="translate(0 2)"/><path d="'+l+'" stroke="'+c+'" stroke-width="20" transform="translate(0 -1.500)"/><path d="'+l+'" stroke="'+dunkel(c,.4)+'" stroke-width="20" stroke-dasharray="2.500 12" stroke-linecap="butt" opacity=".65" transform="translate(0 -1.500)"/><path d="'+l+'" stroke="#fff" stroke-width="4" opacity=".45" transform="translate(-2 -6)"/></g>';
  }
  function faehre(a,b,c){
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2,l='M'+a.x+' '+a.y+'L'+b.x+' '+b.y,d=dunkel(c,.55);
    return '<path d="'+l+'" stroke="'+d+'" stroke-width="9" fill="none"/><path d="'+l+'" stroke="'+c+'" stroke-width="5" fill="none"/><g transform="translate('+n(mx)+' '+n(my)+')">'+
      '<ellipse cx="4" cy="16" rx="40" ry="13" fill="#06243a" opacity=".4"/><path d="M-36 0H36L25 17H-25Z" fill="#7a4a24" stroke="#3b210f" stroke-width="2.500"/><path d="M-36 0L-24 -9H24L36 0L24 7H-24Z" fill="#c89458" stroke="#3b210f" stroke-width="2.500"/><path d="M-14 -8v14M2 -9v15M18 -8v14" stroke="#8b5a2c" stroke-width="2"/>'+
      '<path d="M-2 -4V-40" stroke="#4a2a12" stroke-width="4" stroke-linecap="round"/><path d="M0 -39Q26 -32 24 -15Q12 -20 0 -15Z" fill="'+c+'" stroke="'+d+'" stroke-width="2"/><path d="M3 -35Q15 -31 19 -23" stroke="#fff" stroke-width="2.500" opacity=".6" fill="none"/></g>';
  }
  function hochwasser(f){
    var h='<path d="'+sechs(f.x,f.y,97)+'" fill="#2470b8" opacity=".55"/><path d="'+sechs(f.x,f.y,92)+'" fill="none" stroke="#bfeaff" stroke-width="5" opacity=".9"/><g fill="none" stroke="#e8f8ff" stroke-width="5" stroke-linecap="round" opacity=".9">';
    [[-58,-40],[14,-56],[-22,48],[30,40],[-62,14],[34,-18]].forEach(function(p){h+='<path d="M'+(f.x+p[0])+' '+(f.y+p[1])+'q8 -9 15 0t15 0"/>'});
    /* Treibholz */
    return h+'</g><g transform="translate('+(f.x-36)+' '+(f.y+30)+') rotate(-18)"><rect width="34" height="11" rx="5" fill="#8a5a33"/><ellipse cx="33" cy="5.500" rx="4" ry="5.500" fill="#d3a46b"/></g>';
  }

  /* ---------- Rohstoffe als kleine Bilder ---------- */
  var ICO=[
    '<g stroke="#3f220e" stroke-width="1.600"><rect x="4" y="21" width="30" height="11" rx="5" fill="#8a5a33"/><ellipse cx="33" cy="26.500" rx="4.500" ry="5.500" fill="#e2b77c"/><rect x="7" y="10" width="28" height="11" rx="5" fill="#a26c3d"/><ellipse cx="34" cy="15.500" rx="4.500" ry="5.500" fill="#efca91"/></g><path d="M10 13h18M8 24h18" stroke="#d5a368" stroke-width="1.600" stroke-linecap="round"/><ellipse cx="34" cy="15.500" rx="1.800" ry="2.400" fill="none" stroke="#a06c3a"/>',
    '<g stroke="#5a1d10" stroke-width="1.400" stroke-linejoin="round"><path d="M3 24h19v10H3zM22 24l5-4v10l-5 4z" fill="#c4523a"/><path d="M3 24l5-4h19l-5 4z" fill="#e8785a"/><path d="M14 14h19v10H14zM33 14l5-4v10l-5 4z" fill="#d05d40"/><path d="M14 14l5-4h19l-5 4z" fill="#f08a68"/></g>',
    '<path d="M4 20Q14 6 28 15L37 8Q33 20 37 32L28 25Q14 34 4 20Z" fill="#57b7d8" stroke="#144a66" stroke-width="1.800" stroke-linejoin="round"/><path d="M8 19Q15 12 25 16Q16 17 8 19Z" fill="#d6f4ff"/><circle cx="11" cy="18.500" r="2" fill="#0d2b3d"/><path d="M19 14q-4 6 0 12" fill="none" stroke="#144a66" stroke-width="1.500"/>',
    '<path d="M20 37V14" stroke="#9a6d14" stroke-width="2.600" stroke-linecap="round"/><g fill="#f4c542" stroke="#8a5d0c" stroke-width="1.200"><ellipse cx="20" cy="9" rx="4.500" ry="7"/><ellipse cx="13" cy="16" rx="4" ry="7" transform="rotate(-36 13 16)"/><ellipse cx="27" cy="16" rx="4" ry="7" transform="rotate(36 27 16)"/><ellipse cx="13" cy="26" rx="4" ry="7" transform="rotate(-36 13 26)"/><ellipse cx="27" cy="26" rx="4" ry="7" transform="rotate(36 27 26)"/></g>',
    '<g stroke="#2a2d3a" stroke-width="1.500" stroke-linejoin="round"><path d="M9 30l5-11h17l5 11z" fill="#8e94a6"/><path d="M14 19l3-5h11l3 5z" fill="#c9ced9"/><path d="M4 33h32l-2 5H6zM9 30h27v3H4z" fill="#676c7f"/></g><path d="M16 22h9" stroke="#eef2fa" stroke-width="2.400" stroke-linecap="round"/><path d="M29 6l1.600 4 4 1.600-4 1.600-1.600 4-1.600-4-4-1.600 4-1.600z" fill="#fff"/>'
  ];
  function ico(r){return '<svg class="elb-ico" viewBox="0 0 40 40" aria-hidden="true">'+ICO[r]+'</svg>'}
  var STERN='<svg viewBox="0 0 24 24" class="elb-stern" aria-hidden="true"><path d="M12 1.800l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.600l-6.300 3.600 1.500-7.100L1.800 9.200 9 8.400z" fill="#ffd45a" stroke="#8a5a0c" stroke-width="1.400" stroke-linejoin="round"/></svg>';
  var BLATT='<svg viewBox="0 0 24 24" class="elb-blatt-ico" aria-hidden="true"><rect x="3" y="5" width="12" height="17" rx="2" transform="rotate(-12 9 13)" fill="#d9c49a" stroke="#6b4a22"/><rect x="9" y="3" width="12" height="17" rx="2" transform="rotate(8 15 11)" fill="#fbf2da" stroke="#6b4a22"/><path d="M12 10q3 -3 6 1" fill="none" stroke="#2a7fbf" stroke-width="1.800"/></svg>';
  function figur(art,c){return '<svg viewBox="-42 -46 88 74" aria-hidden="true">'+(art==='hof'?hof(c):huette(c))+'</svg>'}
  function bauBild(art,c){
    if(art==='weg')return '<svg viewBox="0 0 88 74">'+weg({x:4,y:60},{x:84,y:14},c)+'</svg>';
    if(art==='faehre')return '<svg viewBox="-44 -48 88 74">'+faehre({x:-38,y:12},{x:38,y:-6},c).replace(/<path d="M-38[^>]*>/g,'')+'</svg>';
    if(art==='karte')return '<svg viewBox="0 0 24 24">'+BLATT.replace(/<\/?svg[^>]*>/g,'')+'</svg>';
    return figur(art,c);
  }
  /* die fünf Aktionskarten: ein kleines Bild je Karte */
  var KARTENBILD=[
    /* Deichwache: Deich, Laterne, Welle */
    ['#2b3f66','<path d="M0 62Q30 30 62 50L90 64V70H0Z" fill="#6f9a48"/><path d="M0 62Q30 30 62 50" fill="none" stroke="#b9dc85" stroke-width="3"/><path d="M44 70q8 -12 16 -3t14 -6t16 2v7z" fill="#46a6d6"/><path d="M28 44V18" stroke="#4a2a12" stroke-width="3"/><rect x="22" y="8" width="13" height="15" rx="3" fill="#ffdf6b" stroke="#3b210f" stroke-width="2"/><circle cx="28.500" cy="15" r="17" fill="#ffdf6b" opacity=".22"/><circle cx="70" cy="14" r="7" fill="#eef3ff"/>'],
    /* Treidelkahn: Kahn mit zwei Säcken */
    ['#3d6b7a','<rect y="48" width="90" height="22" fill="#2d88bd"/><path d="M6 58h14M62 62h18M34 66h12" stroke="#bfeaff" stroke-width="2"/><path d="M14 42H76L66 56H24Z" fill="#9a6130" stroke="#3b210f" stroke-width="2"/><path d="M28 42q-4 -16 8 -20l3 -5 3 5q12 4 8 20z" fill="#d9b77a" stroke="#6b4a22" stroke-width="1.500"/><path d="M50 42q-3 -13 7 -16l2 -4 3 4q10 3 7 16z" fill="#c69d5c" stroke="#6b4a22" stroke-width="1.500"/><path d="M76 42L90 20" stroke="#f0e2bd" stroke-width="1.500"/>'],
    /* Marktschreier: Trichter und Stand */
    ['#7a3b4a','<path d="M20 30L58 12V56L20 40Z" fill="#f0c14a" stroke="#6b4210" stroke-width="2"/><ellipse cx="58" cy="34" rx="7" ry="22" fill="#b98018" stroke="#6b4210" stroke-width="2"/><rect x="10" y="29" width="12" height="12" rx="3" fill="#8a5a33"/><path d="M23 30l30 -14" stroke="#fff3bd" stroke-width="3" stroke-linecap="round"/><path d="M70 22q8 4 10 -2M72 34h13M70 46q8 -2 11 5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'],
    /* Zimmerleute: Säge, Balken, Hammer */
    ['#4c5a3a','<path d="M8 52H82V62H8Z" fill="#b07c46" stroke="#4a2a12" stroke-width="2"/><path d="M16 57h24M50 57h20" stroke="#7d5127" stroke-width="1.500"/><path d="M22 44L60 16L66 24L32 50l-3-4-2 5-3-4-2 4z" fill="#cfd6e2" stroke="#3c4252" stroke-width="1.500"/><path d="M58 12l14 -2 4 10 -9 8z" fill="#c4523a" stroke="#5a1d10" stroke-width="1.500"/><path d="M28 12L52 44" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><rect x="17" y="6" width="22" height="11" rx="3" transform="rotate(-20 28 12)" fill="#8e94a6" stroke="#2a2d3a" stroke-width="1.500"/>'],
    /* Chronik: offenes Buch mit Stern */
    ['#5b3d6e','<path d="M8 20Q28 10 45 22Q62 10 82 20V56Q62 48 45 60Q28 48 8 56Z" fill="#fbf0d4" stroke="#6b4a22" stroke-width="2.500"/><path d="M45 22V60" stroke="#6b4a22" stroke-width="2"/><path d="M15 27q11 -4 22 2M15 35q11 -4 22 2M15 43q11 -4 22 2" stroke="#a48a5c" stroke-width="2" fill="none"/><path d="M63 24l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd45a" stroke="#8a5a0c" stroke-width="1.500"/>']
  ];
  function kartenbild(k){var b=KARTENBILD[k];return '<svg class="elb-kbild" viewBox="0 0 90 70" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="90" height="70" fill="'+b[0]+'"/>'+b[1]+'</svg>'}
  return{karte:karte,huette:huette,hof:hof,weg:weg,faehre:faehre,hochwasser:hochwasser,ico:ico,ICO:ICO,STERN:STERN,BLATT:BLATT,bauBild:bauBild,kartenbild:kartenbild,sechs:sechs,hell:hell,dunkel:dunkel};
})();
