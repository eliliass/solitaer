/* Messanzeige: eine Seite mit ?messen=1 öffnen, aus mit ?messen=0 oder langem Druck auf die Anzeige. weich.js lädt diese Datei nur dann.
   Zeigt Bilder pro Sekunde, Aussetzer, die längste Lücke, wie schnell der letzte Tipp zu sehen war, und die Sparstufe.
   Achtung: Solange die Anzeige läuft, arbeitet das Handy durchgehend. Akku und Ruhe misst man ohne sie. */
(function(){
var roh=Weich.takt,d=document.createElement('div'),z=[],luecken=0,lang=0,letzt=0,mal=0,tipp='–',wann=0,start=0;
d.id='messen';d.setAttribute('aria-hidden','true');
d.style.cssText='position:fixed;left:6px;bottom:calc(env(safe-area-inset-bottom) + 6px);z-index:9999;width:172px;padding:6px 9px 7px;border-radius:10px;background:#000d;color:#9dffb0;font:600 11px/1.45 ui-monospace,Menlo,monospace;white-space:pre;contain:strict;height:96px;box-sizing:border-box;will-change:transform;pointer-events:auto';
var t=document.createTextNode('misst …');d.appendChild(t);document.body.appendChild(d);
function mitte(l){return l.slice().sort(function(a,b){return a-b})[l.length>>1]||16.7}
function neu(){z=[];luecken=lang=0;letzt=0;start=0}
function bild(n){
  roh(bild);
  if(letzt&&n-letzt<1000){
    var a=n-letzt;z.push(a);if(z.length>240)z.shift();
    /* Aussetzer: mindestens ein Bild fehlt, gemessen am Takt des Handys (60, 120 oder 30 im Energiesparmodus) */
    var m=takt;if(a>m*1.6){luecken+=Math.max(1,Math.round(a/m)-1);if(a>lang)lang=a}
  }else start=n;
  if(!start)start=n;letzt=n;
  if(wann){var w=wann;wann=0;tipp=Math.max(0,Math.round(performance.timeOrigin?echt()-w:0))+' ms'}
  if(n-mal>500){mal=n;takt=mitte(z);var s=0,l=z.slice(-60);l.forEach(function(x){s+=x});
    t.nodeValue='Bilder/s   '+(s?(l.length/s*1000).toFixed(0):'–')+' (Takt '+(1000/takt).toFixed(0)+')\nAussetzer  '+luecken+' in '+((n-start)/1000).toFixed(0)+' s\nlängste    '+(lang?lang.toFixed(0)+' ms':'–')+'\nTipp       '+tipp+'\nSparstufe  '+Weich.spar+'\n(tippen: neu)'}
}
var takt=16.7,echt=Weich.uhr;
document.addEventListener('pointerdown',function(e){if(!d.contains(e.target))wann=Math.min(e.timeStamp,echt())},{capture:true,passive:true});
var hold=0;d.addEventListener('pointerdown',function(e){e.stopPropagation();clearTimeout(hold);hold=setTimeout(function(){try{sessionStorage.removeItem('messen')}catch(x){}d.remove();roh=function(){}},700)});
d.addEventListener('pointerup',function(){clearTimeout(hold);neu()});d.addEventListener('click',function(e){e.stopPropagation()});
document.addEventListener('visibilitychange',neu);
roh(bild);
})();
