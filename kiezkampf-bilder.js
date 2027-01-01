/* Kiezkampf: alle Zeichnungen (Karte, Wahrzeichen, Fanfiguren, Würfel, Aktionskarten). Licht kommt von oben links. */
var KIE_BILDER=(function(){
  var K=KIE_KARTE,BREIT=364,HOCH=576,SY=1.1;
  var TEAM=[
    {hell:'#f2b93b',o:'#f8cd60',u:'#c98a1d',seite:'#7a4e0c',dunkel:'#6d4306'},
    {hell:'#ee6a7c',o:'#ee7282',u:'#b8324b',seite:'#701528',dunkel:'#74162b'},
    {hell:'#37b9b4',o:'#3cbab2',u:'#14777a',seite:'#08474b',dunkel:'#06464b'},
    {hell:'#a98bff',o:'#a58cf0',u:'#6a4cc0',seite:'#3b2778',dunkel:'#38236f'}];
  /* wo die Figuren stehen, und wo der Name steht */
  var TOKEN=[[180,245],[184,181],[165,311],[245,254],[176,124],[146,62],[92,87],[217,66],[40,139],[100,151],[36,224],[86,221],[132,209],[105,281],[92,337],[35,336],[158,368],[108,406],[204,327],[212,397],[204,447],[224,494],[292,92],[292,188],[304,263],[304,345],[310,421],[314,486]];
  var NAME=[[180,218],[185,155],[164,285],[245,228],[178,98],[146,37],[92,62],[217,38],[40,113],[100,125],[36,200],[86,195],[132,183],[105,256],[93,313],[35,311],[158,345],[106,383],[203,304],[209,375],[204,424],[222,474],[292,66],[288,161],[301,238],[304,321],[310,397],[314,464]];
  [TOKEN,NAME].forEach(function(l){l.forEach(function(a){a[1]=Math.round(a[1]*SY)})});
  var ZWEI={1:['Alte','Neustadt'],2:['Leipziger','Straße'],4:['Neue','Neustadt'],5:['Neustädter','See'],9:['Neu','Olvenstedt'],11:['Stadtfeld','West'],12:['Stadtfeld','Ost'],23:['Berliner','Chaussee']};

  /* ---------- Wahrzeichen (um 0,0, etwa 26 breit) ---------- */
  var DOM='<ellipse cx="3" cy="11" rx="15" ry="4" fill="#000" opacity=".35"/>'+
    '<path d="M-3 11V-1L2-6L13-1V11Z" fill="url(#kkStein)" stroke="#4a3320" stroke-width=".7"/><path d="M-4-1L2-7L14-1L12 1L2-4L-2 1Z" fill="#5d7f78"/>'+
    '<path d="M-13 11V-7H-7V11ZM-7 11V-7H-1V11Z" fill="url(#kkStein)" stroke="#4a3320" stroke-width=".7"/><path d="M-13.5-7L-10-19L-6.5-7ZM-7.5-7L-4-19L-.5-7Z" fill="#4f6e69" stroke="#26403c" stroke-width=".6"/>'+
    '<path d="M-10-19v-3M-4-19v-3" stroke="#f3d27a" stroke-width="1"/><path d="M-10 11V5Q-7 1-4 5V11Z" fill="#3a2415"/><path d="M-10-4v4M-4-4v4M4 2v4M8 3v4" stroke="#3a2415" stroke-width="1.4"/>';
  var ZITA='<ellipse cx="2" cy="9" rx="13" ry="3.5" fill="#000" opacity=".35"/>'+
    '<path d="M-12 9V-4Q-9-8-5-5Q-1-11 3-6Q7-9 11-5V9Z" fill="url(#kkRosa)" stroke="#8a2f47" stroke-width=".7"/>'+
    '<path d="M-12-4Q-9-8-5-5Q-1-11 3-6Q7-9 11-5V-2.5Q7-6 3-3Q-1-8-5-2Q-9-5-12-1.5Z" fill="#4e8a4a"/>'+
    '<circle cx="-5" cy="-7.5" r="2.2" fill="url(#kkGold)"/><circle cx="3" cy="-9" r="2.6" fill="url(#kkGold)"/><path d="M3-11.5v-3" stroke="#e8c25a" stroke-width="1"/>'+
    '<path d="M-9 1h2v3h-2zM-4 0h2.4v3.4H-4zM2 1.5h2v3H2zM6.5 0h2v3h-2z" fill="#3b1a2e"/><path d="M-2 9V6Q0 4 2 6V9Z" fill="#5a2338"/>';
  var BAHN='<ellipse cx="2" cy="9" rx="14" ry="3.5" fill="#000" opacity=".35"/>'+
    '<path d="M-13 9V-1Q0-13 13-1V9Z" fill="url(#kkStein)" stroke="#4a3320" stroke-width=".7"/><path d="M-13-1Q0-13 13-1L11 .5Q0-9.5-11 .5Z" fill="#6c5348"/>'+
    '<path d="M-7 3V9M-2.5 3V9M2.5 3V9M7 3V9" stroke="#3a2a22" stroke-width="2.4"/><circle cy="-3.4" r="3.2" fill="#fff8e6" stroke="#3a2a22" stroke-width=".9"/><path d="M0-3.4V-5.6M0-3.4H1.8" stroke="#3a2a22" stroke-width=".8" fill="none"/>';
  var TURM='<ellipse cx="3" cy="14" rx="12" ry="3.5" fill="#000" opacity=".35"/>'+
    '<path d="M-9 14L2-18L5-18L9 14Z" fill="url(#kkHolz)" stroke="#4d2d10" stroke-width=".8"/><path d="M-7.6 10Q0 13 8.6 8M-5.8 4.5Q1 7.5 7.6 2M-3.8-1Q2 1.5 6.8-4M-1.8-7Q3-5 6-9.5" fill="none" stroke="#f6dca8" stroke-width="1.3" stroke-linecap="round"/><circle cx="3.5" cy="-19.5" r="2" fill="url(#kkGold)"/>';
  var PARK='<ellipse cx="0" cy="7" rx="15" ry="6" fill="#3f8a45"/><ellipse cx="3" cy="8" rx="8" ry="3.2" fill="#5fc4e0"/><path d="M-1 7.5h5M2 9.5h5" stroke="#fff" stroke-width=".7" opacity=".8"/>'+
    '<path d="M-9 6v-5M9 3v-5" stroke="#6b4424" stroke-width="1.6"/><circle cx="-9" cy="-2" r="5" fill="url(#kkLaub)"/><circle cx="9" cy="-4" r="4.4" fill="url(#kkLaub)"/>'+
    '<g transform="translate(0 -5) rotate(-12)"><path d="M0 0C-4-6-9-3-6 0C-8 4-3 5 0 1C3 5 8 4 6 0C9-3 4-6 0 0Z" fill="#ffb02e" stroke="#7a3d00" stroke-width=".7"/><path d="M0-2V3" stroke="#3a1c00" stroke-width="1.3" stroke-linecap="round"/></g>';
  var STADION='<ellipse cx="2" cy="8" rx="15" ry="6" fill="#000" opacity=".35"/>'+
    '<ellipse cy="3" rx="14" ry="8.5" fill="#aeb9c6" stroke="#46525f" stroke-width=".8"/><ellipse cy="2" rx="11" ry="6" fill="#34495e"/><ellipse cy="2.5" rx="7.5" ry="3.8" fill="#4fae52"/><path d="M0-1.2V6.2" stroke="#fff" stroke-width=".7"/><ellipse cy="2.5" rx="2" ry="1.1" fill="none" stroke="#fff" stroke-width=".6"/>'+
    '<path d="M-13 1V-9M13 1V-9M-6-4V-12M6-4V-12" stroke="#dfe6ee" stroke-width="1.1"/><path d="M-15.5-11h5v3h-5zM10.5-11h5v3h-5zM-8.5-14h5v3h-5zM3.5-14h5v3h-5z" fill="#fff3bd"/>';
  /* wo sie stehen */
  var WORT={dom:[202,234],zita:[156,244],bahn:[121,232],turm:[332,82],park:[330,192],stadion:[334,266]};
  Object.keys(WORT).forEach(function(k){WORT[k][1]=Math.round(WORT[k][1]*SY)});
  var ZEICH={dom:DOM,zita:ZITA,bahn:BAHN,turm:TURM,park:PARK,stadion:STADION};

  /* ---------- Fanfiguren ---------- */
  var MUETZE=[
    function(t){return '<path d="M-4.6-8.6Q-4.6-14.6 0-14.6Q4.6-14.6 4.6-8.6Z" fill="'+t+'"/><circle cy="-15.2" r="2.1" fill="#fff4dc"/><path d="M-4.9-9.6H4.9V-7.8H-4.9Z" fill="#fff4dc"/>'},
    function(t){return '<path d="M-4.6-9Q-4.4-14 0-14Q4.4-14 4.6-9Z" fill="'+t+'"/><path d="M-1-9.6H8Q7-7.6 3-8H-1Z" fill="'+t+'"/><circle cy="-13.8" r="1.1" fill="#fff4dc"/>'},
    function(t){return '<path d="M-4.6-8.8Q-5-14 0-14Q5-14 4.6-8.8Z" fill="'+t+'"/><path d="M-5.6-9Q-6.4-15.4 0-15.4Q6.4-15.4 5.6-9" fill="none" stroke="#fff4dc" stroke-width="1.4"/><rect x="-7" y="-10.6" width="3" height="5" rx="1.4" fill="#fff4dc"/><rect x="4" y="-10.6" width="3" height="5" rx="1.4" fill="#fff4dc"/>'},
    function(t){return '<path d="M-5-8.6L-6.4-16L-2-11.6L0-17L2-11.6L6.4-16L5-8.6Z" fill="'+t+'"/><circle cx="-6.4" cy="-16" r="1.3" fill="#fff4dc"/><circle cy="-17" r="1.3" fill="#fff4dc"/><circle cx="6.4" cy="-16" r="1.3" fill="#fff4dc"/>'}];
  function figur(p,x,y,g){
    var t=TEAM[p];
    return '<g transform="translate('+x+' '+y+') scale('+g+')"><ellipse cx="1.5" cy="8.5" rx="7.5" ry="2.6" fill="#000" opacity=".4"/>'+
      '<path d="M-6.6 8.4Q-7.4-3 0-3Q7.4-3 6.6 8.4Q0 10.4-6.6 8.4Z" fill="'+t.dunkel+'" stroke="#fff4dc" stroke-width="1.1"/>'+
      '<circle cy="-7.6" r="4.6" fill="#f2c79d" stroke="#5c3418" stroke-width=".6"/><circle cx="-1.6" cy="-7.4" r=".75" fill="#2b1406"/><circle cx="1.8" cy="-7.4" r=".75" fill="#2b1406"/><path d="M-1.4-5.5Q.1-4.3 1.6-5.5" fill="none" stroke="#7a3b22" stroke-width=".7" stroke-linecap="round"/>'+
      '<path d="M-4.8-3.4Q0-.9 4.8-3.4L5 -1.2Q0 1.4-5-1.2Z" fill="'+t.hell+'"/><path d="M1.6-.6L4.6 5L2 5.6L.2 .2Z" fill="'+t.hell+'"/><path d="M-2-1.9v2M2.6-.2l1.8-.6M3.4 2l1.8-.5" stroke="#fff4dc" stroke-width=".9"/>'+
      MUETZE[p](t.hell)+'</g>';
  }
  /* Grüppchen mit Zahl: ab 4 zwei Figuren, ab 8 drei */
  function trupp(p,f){
    var h='';
    if(f>=8)h+=figur(p,-12,-2,.82)+figur(p,3,-3,.82)+figur(p,-5,1,.95);
    else if(f>=4)h+=figur(p,-10,-1,.85)+figur(p,-3,1,.95);
    else h+=figur(p,-5,1,.95);
    return '<g class="kk-trupp">'+h+'<g transform="translate(9.5 3)"><circle cx=".8" cy="1.2" r="8" fill="#000" opacity=".45"/><circle r="8" fill="#22100f" stroke="'+TEAM[p].hell+'" stroke-width="1.8"/><text class="kk-zahl" y="3.6">'+f+'</text></g></g>';
  }

  /* ---------- Karte ---------- */
  function segmente(d){var p=d.slice(1,-1).split('L');return p.map(function(a,i){return[a,p[(i+1)%p.length]]})}
  /* Linien zwischen zwei Bezirken */
  function bezirksGrenzen(){
    var seen={},h='';
    K.g.forEach(function(g,i){segmente(g.d).forEach(function(s){var k=s[0]<s[1]?s[0]+'|'+s[1]:s[1]+'|'+s[0];
      if(seen[k]!==undefined){if(REGELN.BEZ[seen[k]]!==REGELN.BEZ[i])h+='M'+s[0]+'L'+s[1]}else seen[k]=i})});
    return h;
  }
  function hash(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
  function umland(){
    var h='<rect x="-8" y="-8" width="380" height="600" fill="url(#kkLand)"/>',i,j;
    for(i=0;i<8;i++)for(j=0;j<12;j++){var x=i*48-6+hash(i,j)*14,y=j*50-8+hash(j,i)*12,r=hash(i+3,j+7);
      h+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(34+r*16).toFixed(1)+'" height="'+(28+hash(j,i+2)*18).toFixed(1)+'" rx="5" fill="'+['#2f4a2a','#3c4a24','#4a4326','#27422f'][Math.floor(r*4)]+'" opacity=".75" transform="rotate('+(r*16-8).toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1)+')"/>'}
    [[18,20],[30,30],[44,14],[60,32],[20,46],[14,430],[30,446],[48,424],[22,466],[120,474],[134,490],[150,478],[140,504],[350,14],[338,26],[60,470]].forEach(function(t){h+=baum(t[0],t[1]*SY,1)});
    return h;
  }
  function baum(x,y,g){return '<g transform="translate('+x+' '+y+') scale('+g+')"><ellipse cx="3" cy="5" rx="6" ry="3" fill="#000" opacity=".3"/><circle r="6" fill="url(#kkLaub)"/></g>'}
  function fluss(){
    var h='<g class="kk-elbe" fill="none" stroke-linecap="round">';
    [[K.fluss,17],[K.alte,11]].forEach(function(f){
      h+='<path d="'+f[0]+'" stroke="#c9b27a" stroke-width="'+(f[1]+4)+'"/><path d="'+f[0]+'" stroke="#12466c" stroke-width="'+(f[1]+1)+'"/><path d="'+f[0]+'" stroke="url(#kkWasser)" stroke-width="'+(f[1]-2.5)+'"/>';
    });
    return h+'</g>';
  }
  /* Alles, was sich dauernd bewegt, liegt in eigenen kleinen Bildern über oder unter der Karte:
     Sonst müsste das Handy die ganze Karte in jedem Bild neu malen. */
  var BLATT='viewBox="-2 -1 '+BREIT+' '+HOCH+'" aria-hidden="true"';
  function glanz(){
    var a='" fill="none" stroke-linecap="round" stroke="#d9f4ff" stroke-width="';
    function f(kl,i){return '<svg class="kk-glanz'+kl+'" viewBox="210 -1 78 '+HOCH+'" aria-hidden="true">'+i+'</svg>'}
    return f('','<path d="'+K.fluss+a+'1.6" stroke-dasharray="3 26 9 31" transform="translate(-3 0)"/>')+
      f(' b','<path d="'+K.fluss+a+'1" stroke-dasharray="6 41 2 17" transform="translate(3.5 2)"/><path d="'+K.alte+a+'.9" stroke-dasharray="4 29"/>');
  }
  /* kleines Bild, dessen Nullpunkt bei x, y auf der Karte liegt */
  function klein(kl,x,y,l,o,b,h,inhalt){return '<svg class="'+kl+'" viewBox="'+l+' '+o+' '+b+' '+h+'" aria-hidden="true" style="left:'+((x+2+l)/BREIT*100).toFixed(3)+'%;top:'+((y+1+o)/HOCH*100).toFixed(3)+'%;width:'+(b/BREIT*100).toFixed(3)+'%">'+inhalt+'</svg>'}
  function boot(){
    var b=K.bruecken.filter(function(x){return x.faehre})[0];if(!b)return'';
    return klein('kk-boot',(b.x1+b.x2)/2,b.y,-15,-12,30,24,'<ellipse cx="1.5" cy="4" rx="11" ry="3" fill="#000" opacity=".3"/><path d="M-11-2H11L7 4H-7Z" fill="url(#kkHolz)" stroke="#3c220c" stroke-width=".8"/><rect x="-4" y="-8" width="9" height="6" rx="1" fill="#f4ead2" stroke="#3c220c" stroke-width=".7"/><path d="M-2-6h2v2h-2zM2-6h2v2H2z" fill="#3b7fa8"/>');
  }
  function bruecken(){
    return K.bruecken.map(function(b){
      var x1=b.x1,x2=b.x2,y=b.y,w=x2-x1;
      if(b.faehre)return '<g class="kk-faehre"><path d="M'+(x1-6)+' '+y+'H'+(x2+8)+'" stroke="#f4e8c8" stroke-width="2" stroke-dasharray="3.5 3"/></g>';
      var m=(x1+x2)/2,pfosten='',i;for(i=1;i<8;i++)pfosten+='M'+(x1+w*i/8)+' '+(y-9)+'v3.5M'+(x1+w*i/8)+' '+(y+2.5)+'v3.5';
      function pfeiler(x){return '<path d="M'+(x-2.6)+' '+(y+2)+'h5.2l.8 9q-3.4 2-6.8 0z" fill="#8a6b45" stroke="#3c2a16" stroke-width=".7"/><path d="M'+(x-5)+' '+(y+12)+'q5 3 10 0" fill="none" stroke="#d9f4ff" stroke-width=".8" opacity=".8"/>'}
      return '<g><path d="M'+(x1-1)+' '+(y+8)+'Q'+m+' '+(y+1)+' '+(x2+3)+' '+(y+8)+'l0 4Q'+m+' '+(y+7)+' '+(x1-1)+' '+(y+12)+'Z" fill="#000" opacity=".3"/>'+pfeiler(x1+w*.3)+pfeiler(x1+w*.7)+
        '<path d="M'+(x1-3)+' '+(y+4)+'Q'+m+' '+(y-9)+' '+(x2+3)+' '+(y+4)+'V'+(y-3)+'Q'+m+' '+(y-16)+' '+(x1-3)+' '+(y-3)+'Z" fill="url(#kkStein)" stroke="#4a3320" stroke-width=".8"/>'+
        '<path d="M'+(x1-2)+' '+(y+.5)+'Q'+m+' '+(y-12.5)+' '+(x2+2)+' '+(y+.5)+'" fill="none" stroke="#7d5f3e" stroke-width="3.2"/>'+
        '<path d="M'+(x1-3)+' '+(y-6)+'Q'+m+' '+(y-19)+' '+(x2+3)+' '+(y-6)+'M'+(x1-3)+' '+(y-6)+'v4M'+(x2+3)+' '+(y-6)+'v4M'+m+' '+(y-12.5)+'v4" fill="none" stroke="#fff0c8" stroke-width="1.4" stroke-linecap="round"/></g>';
    }).join('');
  }
  function etikett(i){
    var n=NAME[i],z=ZWEI[i],kl=i===15||i===3?' eng':'';
    if(z)return '<text class="kk-ort'+kl+'" x="'+n[0]+'" y="'+(n[1]-2)+'">'+z[0]+'</text><text class="kk-ort'+kl+'" x="'+n[0]+'" y="'+(n[1]+7.5)+'">'+z[1]+'</text>';
    return '<text class="kk-ort'+kl+'" x="'+n[0]+'" y="'+(n[1]+3)+'">'+REGELN.GEBIETE[i]+'</text>';
  }
  function grad(id,a,b,x2,y2){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2===undefined?0:x2)+'" y2="'+(y2===undefined?1:y2)+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'}
  function defs(){
    var h='<defs>';
    TEAM.forEach(function(t,i){h+='<linearGradient id="kkT'+i+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="364" y2="576"><stop offset="0" stop-color="'+t.o+'"/><stop offset="1" stop-color="'+t.u+'"/></linearGradient>'});
    h+='<linearGradient id="kkLicht" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>';
    h+=grad('kkLand','#35502f','#22301f',.6,1)+grad('kkWasser','#57b4dd','#1d6596')+grad('kkStein','#f1dcae','#a9845a',1,1)+grad('kkRosa','#f7a2b4','#cc5570')+grad('kkHolz','#e0a860','#8a5424',1,0)+grad('kkGold','#ffeca6','#c58a1e',1,1);
    h+='<radialGradient id="kkLaub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8cc75c"/><stop offset="1" stop-color="#2b5c2a"/></radialGradient>';
    /* Dächer und Straßen als feines Muster */
    h+='<pattern id="kkHaus" width="23" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><g fill="#fff" fill-opacity=".13"><rect x="2" y="2" width="5" height="4" rx=".8"/><rect x="9" y="3" width="3.5" height="3.5" rx=".8"/><rect x="14" y="11" width="6" height="4" rx=".8"/><rect x="4" y="12" width="4" height="3" rx=".8"/></g><g fill="#000" fill-opacity=".13"><rect x="2" y="6" width="5" height="1.6"/><rect x="14" y="15" width="6" height="1.6"/><rect x="9" y="6.5" width="3.5" height="1.4"/></g><path d="M0 9.5H23M17 0V9.5" stroke="#fff" stroke-opacity=".09" stroke-width="1"/></pattern>';
    K.g.forEach(function(g,i){h+='<clipPath id="kkc'+i+'"><path d="'+g.d+'"/></clipPath>'});
    return h+'</defs>';
  }
  function karte(){
    var h='<svg class="kk-lage kk-grund" '+BLATT+'>'+defs()+umland();
    /* Schatten der ganzen Stadt */
    h+='<g fill="#000" opacity=".4" transform="translate(3 7)">'+K.g.map(function(g){return '<path d="'+g.d+'"/>'}).join('')+'</g>'+fluss()+'</svg>'+glanz()+'<svg class="kk-svg" viewBox="-2 -1 '+BREIT+' '+HOCH+'" role="group" aria-label="Karte von Magdeburg">';
    K.g.forEach(function(g,i){
      h+='<g class="kk-g" data-g="'+i+'" role="button" aria-label="'+REGELN.GEBIETE[i]+'"><path class="kk-seite" d="'+g.d+'" transform="translate(0 3.6)"/><path class="kk-top" d="'+g.d+'"/><g class="kk-fuell" clip-path="url(#kkc'+i+')"></g>'+
        '<path d="'+g.d+'" fill="url(#kkHaus)"/><path d="'+g.d+'" fill="url(#kkLicht)"/>'+
        '<g clip-path="url(#kkc'+i+')" fill="none" stroke-width="5"><path d="'+g.d+'" stroke="#fff" opacity=".34" transform="translate(1.4 1.8)"/><path d="'+g.d+'" stroke="#000" opacity=".26" transform="translate(-1.4 -1.8)"/></g>'+
        '<path class="kk-rand" d="'+g.d+'"/></g>';
    });
    h+='<g pointer-events="none">';
    h+='<path class="kk-bgrenze" d="'+bezirksGrenzen()+'"/>';
    h+=bruecken();
    /* kleiner See und Bäume als Kennzeichen */
    
    [[262,30],[274,36],[268,45],[338,315],[346,330],[276,405],[268,418],[128,418],[120,428],[58,238],[340,440],[282,500]].forEach(function(t){h+=baum(t[0],t[1]*SY,.75)});
    Object.keys(WORT).forEach(function(k){h+='<g class="kk-wahr" data-w="'+k+'" transform="translate('+WORT[k][0]+' '+WORT[k][1]+')">'+ZEICH[k]+'</g>'});
    h+='</g></svg><div class="kk-lage kk-fahnen"></div>'+boot()+'<svg class="kk-lage kk-ziele" '+BLATT+'></svg><svg class="kk-lage kk-oben" '+BLATT+'><g class="kk-marken"></g><g class="kk-namen">';
    K.g.forEach(function(g,i){h+=etikett(i)});
    h+='</g>';
    TOKEN.forEach(function(t,i){h+='<g class="kk-fig" data-f="'+i+'" transform="translate('+t[0]+' '+t[1]+')"></g>'});
    h+='<g class="kk-schilde"></g>';
    /* Namensschild der Stadt */
    h+='<g transform="translate(72 545)"><path d="M-62-14H62L55 0L62 14H-62L-55 0Z" fill="#000" opacity=".35" transform="translate(2 3)"/><path d="M-62-14H62L55 0L62 14H-62L-55 0Z" fill="#f3e3bb" stroke="#8a6128" stroke-width="1.4"/><path d="M-52-10H52M-52 10H52" stroke="#8a6128" stroke-width=".7"/><text class="kk-titel" y="5">MAGDEBURG</text></g>';
    h+='<g transform="translate(345 20)"><circle r="12" fill="#0005"/><path d="M0-11L3 0L0 2L-3 0Z" fill="#f4d27a"/><path d="M0 11L3 0L0 2L-3 0Z" fill="#8a6a3a"/><text class="kk-n" y="-13">N</text></g>';
    h+='<g class="kk-bezirke">';
    var farbe=['#c9a227','#2f6fd0','#2e9e52','#c8641e','#7a3aa8','#b51f4a'],lage=[[194,226],[140,80],[72,200],[92,394],[207,462],[306,330]];
    REGELN.BEZIRKE.forEach(function(z,i){z.g.forEach(function(g){h+='<path d="'+K.g[g].d+'" fill="'+farbe[i]+'" fill-opacity=".88" stroke="'+farbe[i]+'"/>'})});
    REGELN.BEZIRKE.forEach(function(z,i){var l=lage[i];h+='<g transform="translate('+l[0]+' '+l[1]+')"><rect x="-37" y="-19" width="74" height="38" rx="9" fill="#1d0c10" stroke="#f3d27a" stroke-width="1.4"/><text class="kk-bn" y="-2">'+z.n+'</text><text class="kk-bb" y="13">+'+z.b+' Figuren</text></g>'});
    h+='</g><g class="kk-flug"></g></svg>';
    return h;
  }
  /* Fahne über einem ganzen Bezirk */
  var FAHNE=[[154,240],[106,46],[62,179],[72,402],[180,490],[345,333]];
  function fahne(i,p){
    var x=FAHNE[i][0],y=FAHNE[i][1];
    return klein('',x,y,-3,-20,10,24,'<ellipse cx="2" cy="1" rx="4" ry="1.6" fill="#000" opacity=".4"/><path d="M0 0V-17" stroke="#f4ead2" stroke-width="1.6"/>')+
      klein('kk-tuch',x,y,-1,-21,19,15,'<path d="M0-17Q5-19 8-16.5T16-16V-8Q12-7 8-9T0-8Z" fill="'+TEAM[p].hell+'" stroke="#24070f" stroke-width=".8"/>')+
      klein('',x,y,-3,-21,6,6,'<circle cy="-18" r="1.7" fill="url(#kkGold)"/>');
  }

  var SCHILD='<path d="M0-8L7-5V1Q6 7 0 9Q-6 7-7 1V-5Z" fill="#dfe8f2" stroke="#2b3a52" stroke-width="1.2"/><path d="M0-5.5L4.5-3.6V1Q4 4.6 0 6Z" fill="#5d7fb0"/>';
  function wuerfel(){return '<span class="kk-w" data-z="1"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>'}

  var ICON={
    bezirke:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5L9 3V12L3 14Z" fill="#e2617a"/><path d="M9 3L21 6V11L9 12Z" fill="#f2b93b"/><path d="M3 14L9 12L14 21L5 20Z" fill="#37b9b4"/><path d="M9 12L21 11L19 19L14 21Z" fill="#a98bff"/></svg>',
    karten:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="11" height="15" rx="2.2" transform="rotate(-12 8 12)" fill="#c9a86a"/><rect x="9" y="4" width="11" height="15" rx="2.2" transform="rotate(9 14 12)" fill="#f6ead0" stroke="#7a5420" stroke-width=".8"/><path d="M15 8l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.4-2.5 1.4.5-2.8-2-2 2.8-.4z" fill="#d2495f"/></svg>'};

  function bild(h,a,b){return '<svg viewBox="0 0 80 60" aria-hidden="true">'+h+'</svg>'}
  var BILD=[
    /* Eisdielenrunde */
    bild('<rect width="80" height="60" rx="6" fill="#8fd3e8"/><path d="M0 46H80V60H0Z" fill="#c98a52"/><path d="M29 28L40 55L51 28Z" fill="#d99a4e" stroke="#7a4a1c" stroke-width="1.2"/><path d="M33 34l12 8M47 34l-11 9" stroke="#8a5420" stroke-width="1"/><circle cx="33" cy="25" r="10" fill="#f48ca5"/><circle cx="47" cy="25" r="10" fill="#8ed081"/><circle cx="40" cy="15" r="10" fill="#fff0c2"/><circle cx="36" cy="11" r="3" fill="#fff" opacity=".7"/><circle cx="43" cy="5" r="3.4" fill="#d62c48"/><path d="M66 12h8M70 8v8M9 20h6M12 17v6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'),
    /* Nachtbahn */
    bild('<rect width="80" height="60" rx="6" fill="#1d2352"/><circle cx="66" cy="12" r="6" fill="#ffe9a8"/><circle cx="63" cy="10" r="6" fill="#1d2352"/><path d="M10 10h1M26 6h1M44 14h1M16 22h1" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M0 50H80" stroke="#8a8fa8" stroke-width="2"/><path d="M40 20L46 9M34 9h24" stroke="#c9cde0" stroke-width="1.3" fill="none"/><rect x="12" y="20" width="56" height="26" rx="7" fill="#3f9e57" stroke="#14401f" stroke-width="1.4"/><path d="M12 36h56" stroke="#f4ead2" stroke-width="4"/><g fill="#ffdf83"><rect x="17" y="24" width="10" height="9" rx="2"/><rect x="30" y="24" width="10" height="9" rx="2"/><rect x="43" y="24" width="10" height="9" rx="2"/><rect x="56" y="24" width="8" height="9" rx="2"/></g><circle cx="24" cy="47" r="4.5" fill="#222"/><circle cx="56" cy="47" r="4.5" fill="#222"/><circle cx="65" cy="41" r="2" fill="#fff6c8"/>'),
    /* Glücksschal */
    bild('<rect width="80" height="60" rx="6" fill="#7b2f45"/><g fill="#f3c545" opacity=".5"><path d="M14 12l2 4 4 .6-3 3 .7 4.4-3.7-2.2-3.8 2.2.8-4.400-3-3 4-.6z"/><path d="M67 40l1.6 3 3.4.5-2.4 2.400.6 3.3-3.2-1.700-3 1.700.6-3.3-2.400-2.400 3.400-.5z"/></g><path d="M8 24Q26 10 44 22T74 20L72 34Q56 40 42 34T10 38Z" fill="#f3c545" stroke="#7a4e0c" stroke-width="1.2"/><path d="M20 19l-2 17M33 18l-2 16M46 23l-2 13M59 25l-2 12" stroke="#1d6f72" stroke-width="5"/><path d="M10 38l-3 10M14 38l-1 11M19 37l1 10M72 34l4 9M68 35l1 11M64 36l-1 10" stroke="#f4ead2" stroke-width="1.8" stroke-linecap="round"/>'),
    /* Regenschauer */
    bild('<rect width="80" height="60" rx="6" fill="#56708f"/><g fill="#e8eef6"><circle cx="26" cy="21" r="11"/><circle cx="40" cy="15" r="13"/><circle cx="54" cy="22" r="10"/><rect x="24" y="20" width="32" height="12" rx="6"/></g><path d="M22 32h36" stroke="#b9c6d8" stroke-width="2"/><path d="M26 38l-4 9M38 38l-4 9M50 38l-4 9M62 36l-4 9M32 48l-3 7M46 48l-3 7" stroke="#9fdcff" stroke-width="2.6" stroke-linecap="round"/>'),
    /* Türsteher */
    bild('<rect width="80" height="60" rx="6" fill="#3a2a5e"/><path d="M46 58V14Q58 4 70 14V58Z" fill="#8a5424" stroke="#3c220c" stroke-width="1.4"/><path d="M50 18h16v14H50zM50 36h16v16H50z" fill="none" stroke="#5a3414" stroke-width="1.6"/><circle cx="52" cy="35" r="1.8" fill="#f3c545"/><path d="M11 58Q9 32 27 32Q45 32 43 58Z" fill="#20242e"/><circle cx="27" cy="21" r="10" fill="#f2c79d"/><path d="M17 18Q18 9 27 9Q36 9 37 18Z" fill="#20242e"/><path d="M20 21h6M28 21h6" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><path d="M23 27h8" stroke="#8a4a2a" stroke-width="1.4"/><path d="M14 46Q28 40 40 47" stroke="#f2c79d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M27 33l-3 9 3 4 3-4z" fill="#d2495f"/>')
  ];

  return{BREIT:BREIT,HOCH:HOCH,TEAM:TEAM,TOKEN:TOKEN,karte:karte,figur:figur,trupp:trupp,fahne:fahne,schild:SCHILD,wuerfel:wuerfel,ICON:ICON,BILD:BILD,WAHR:ZEICH};
})();
