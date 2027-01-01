/* Rechnet die Klänge neben dem Spiel aus (eigener Faden), damit dabei kein Bild ausfällt. Gestartet von ton.js,
   das die zu ladenden Dateien in der Adresse mitgibt: ton-arbeiter.js?v=1&d=ton.js?v=7,casino-ton.js?v=2 */
self.window=self;self.document={hidden:true,addEventListener:function(){}};
importScripts.apply(self,decodeURIComponent(/[?&]d=([^&]+)/.exec(location.search)[1]).split(','));
/* Alles ohne .hell läuft beim Abspielen durch einen Höhenfilter bei 4200 Hz: dafür reicht die halbe Abtastrate, das spart den halben Speicher */
function halb(a){var n=a.length>>1,b=new Float32Array(n),i;for(i=0;i<n;i++)b[i]=(i?a[2*i-1]:0)*.25+a[2*i]*.5+a[2*i+1]*.25;return b}
onmessage=function(e){
  var n=e.data,f=Ton.BAU[n],a=f?f():null,r=Ton.SR;if(a&&!f.hell){a=halb(a);r/=2}
  postMessage({n:n,a:a,r:r},a?[a.buffer]:[]);
};
