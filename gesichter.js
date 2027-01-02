/* Gesichter der Computergegner. Jeder Name hat sein eigenes Aussehen und vier Launen:
   '' ruhig, 'f' freut sich, 's' ist sauer, 'd' denkt nach.
   Gesicht.svg(name, laune) gibt das Bild, Gesicht.laune(element, laune, ms) ändert sie, mit ms nur kurz.
   Wer in einem Kasten mit .turn, .dran oder .think sitzt, schaut von selbst nachdenklich. */
var Gesicht=(function(){
/* vorne: über dem Gesicht, hinten: dahinter */
var L={
  Karim:{f:'#f2c879',haut:'#c98f63',hemd:'#c0392f',kragen:'#8e241d',haar:'#241712',
    v:'<path d="M27 42Q24 17 50 15Q77 17 73 42Q70 32 62 30Q46 33 35 28Q29 33 27 42Z"/><path d="M28 50Q30 76 50 78Q70 76 72 50Q69 62 60 62Q50 57 40 62Q31 62 28 50Z"/>',bart:1},
  Yara:{f:'#8fdcd2',haut:'#eab994',hemd:'#16857d',kragen:'#0d5f59',haar:'#3b2018',
    h:'<path d="M22 92Q14 60 24 38Q32 13 52 14Q74 15 78 40Q86 64 78 92Z"/>',v:'<path d="M27 47Q25 20 50 18Q75 20 73 47Q70 34 58 27Q46 40 30 40Q28 43 27 47Z"/><circle cx="27" cy="60" r="2.600" fill="#f3c545"/><circle cx="73" cy="60" r="2.600" fill="#f3c545"/>'},
  Sami:{f:'#f3a9a9',haut:'#a86d45',hemd:'#3a56b0',kragen:'#263b80',haar:'#15100e',
    v:'<path d="M27 43Q23 12 50 14Q77 12 73 43L70 33Q50 27 30 33Z"/><g fill="none" stroke="#1b1b22" stroke-width="2.400"><circle cx="40.500" cy="48" r="8"/><circle cx="59.500" cy="48" r="8"/><path d="M48.500 47Q50 45.500 51.500 47"/></g>'},
  Nour:{f:'#cdb6f5',haut:'#f2cba6',hemd:'#6b45bd',kragen:'#4a2c8c',haar:'#8a4520',
    v:'<path d="M27 46Q18 40 24 31Q21 21 32 20Q36 9 47 13Q56 6 64 14Q76 13 76 25Q84 33 75 41Q76 45 73 47Q72 36 64 33Q56 37 49 32Q40 38 34 34Q28 38 27 46Z"/><g fill="#c9835a"><circle cx="35" cy="57" r="1"/><circle cx="38.500" cy="59" r="1"/><circle cx="65" cy="57" r="1"/><circle cx="61.500" cy="59" r="1"/></g>'},
  Lina:{f:'#f6cf8a',haut:'#f6d3b3',hemd:'#d9567f',kragen:'#a5365b',haar:'#d79a35',
    h:'<circle cx="50" cy="14" r="11"/><path d="M26 60Q20 30 50 19Q80 30 74 60Z"/>',v:'<path d="M27 48Q26 21 50 20Q74 21 73 48Q68 36 50 27Q32 36 27 48Z"/><path d="M40 18.500Q50 23 60 18.500" fill="none" stroke="#d9567f" stroke-width="3.500" stroke-linecap="round"/>'},
  Omar:{f:'#a9cdf3',haut:'#8b5a3a',hemd:'#e08a1e',kragen:'#a86010',haar:'#1b1310',
    v:'<path d="M26 38Q27 14 50 13Q73 14 74 38Q50 29 26 38Z" fill="#1f6f54"/><path d="M25 38Q50 26 75 38L75 43Q50 32 25 43Z" fill="#2c9470"/><path d="M39 67Q50 79 61 67Q60 75 50 77Q40 75 39 67Z"/>'}
};
var N=Object.keys(L);
function wer(name){name=String(name||'');if(L[name])return L[name];var h=0,i;for(i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))>>>0;return L[N[h%N.length]]}
function svg(name,laune){
  var g=wer(name),d='#24130f',br=g.haar==='#d79a35'?'#a06c1c':g.haar,takt=(String(name).length*1.3%4).toFixed(1);
  function brauen(a){return'<path d="'+a+'" fill="none" stroke="'+br+'" stroke-width="2.800" stroke-linecap="round"/>'}
  return'<svg class="ges" data-l="'+(laune||'')+'" viewBox="0 0 100 100" aria-hidden="true" style="--takt:-'+takt+'s"><rect width="100" height="100" fill="'+g.f+'"/><ellipse cx="50" cy="28" rx="52" ry="34" fill="#fff" opacity=".22"/>'+
    '<g class="gk">'+(g.h?'<g fill="'+g.haar+'">'+g.h+'</g>':'')+
    '<path d="M12 104Q14 80 38 77H62Q86 80 88 104Z" fill="'+g.hemd+'"/><path d="M37 77Q50 90 63 77L66 80Q50 98 34 80Z" fill="'+g.kragen+'"/><path d="M42 64H58V78Q50 86 42 78Z" fill="'+g.haut+'"/><path d="M42 70Q50 78 58 70V74Q50 81 42 74Z" opacity=".16"/>'+
    '<circle cx="27" cy="51" r="5" fill="'+g.haut+'"/><circle cx="73" cy="51" r="5" fill="'+g.haut+'"/><path d="M28 44Q28 22 50 22Q72 22 72 44Q73 72 50 75Q27 72 28 44Z" fill="'+g.haut+'"/>'+
    '<path d="M50 49Q47 56 49 57.500H52" fill="none" stroke="'+d+'" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>'+
    (g.bart?'<g fill="'+g.haar+'">'+g.v+'</g>':'')+
    /* ruhig */
    '<g class="gn"><g class="ga" fill="'+d+'"><circle cx="40.500" cy="48" r="3.600"/><circle cx="59.500" cy="48" r="3.600"/></g>'+brauen('M35.500 40Q40 37.500 45 39.500M55 39.500Q60 37.500 64.500 40')+'<path d="M43 64Q50 69 57 64" fill="none" stroke="'+(g.bart?'#f0b9a0':'#8a3226')+'" stroke-width="2.800" stroke-linecap="round"/></g>'+
    '<g class="gf"><path d="M36 49Q40.500 42.500 45 49M55 49Q59.500 42.500 64 49" fill="none" stroke="'+d+'" stroke-width="3.400" stroke-linecap="round"/>'+brauen('M35 38Q40 34 45 37M55 37Q60 34 65 38')+'<path d="M39 60.500H61Q60 72 50 72Q40 72 39 60.500Z" fill="#7a1f22"/><path d="M40.500 60.500H59.500L58.500 64.500H41.500Z" fill="#fff"/><g fill="#ff6f61" opacity=".38"><circle cx="34" cy="57" r="4.500"/><circle cx="66" cy="57" r="4.500"/></g></g>'+
    '<g class="gs"><g fill="'+d+'"><circle cx="41.500" cy="49" r="3.400"/><circle cx="58.500" cy="49" r="3.400"/></g><path d="M34 38L46 43.500M66 38L54 43.500" fill="none" stroke="'+br+'" stroke-width="3.600" stroke-linecap="round"/><path d="M42 68Q50 60 58 68" fill="none" stroke="'+(g.bart?'#f0b9a0':'#8a3226')+'" stroke-width="3.200" stroke-linecap="round"/></g>'+
    '<g class="gd"><g fill="#fff"><circle cx="40.500" cy="48" r="5.200"/><circle cx="59.500" cy="48" r="5.200"/></g><g fill="'+d+'"><circle cx="42.200" cy="45.600" r="2.900"/><circle cx="61.200" cy="45.600" r="2.900"/></g>'+brauen('M35 40.500H45M55 36.500Q60 33.500 65 37')+'<path d="M46 66Q51 64 56 65.500" fill="none" stroke="'+(g.bart?'#f0b9a0':'#8a3226')+'" stroke-width="2.800" stroke-linecap="round"/></g>'+
    (g.bart?'':'<g fill="'+g.haar+'">'+g.v+'</g>')+'</g></svg>';
}
function laune(e,l,ms){
  e=e&&(e.matches&&e.matches('.ges')?e:e.querySelector('.ges'));if(!e)return;
  if(ms){e.dataset.kurz=l;clearTimeout(e._kt);e._kt=setTimeout(function(){delete e.dataset.kurz},ms)}
  else if(e.dataset.l!==(l||''))e.dataset.l=l||'';
}
if(typeof document!=='undefined'&&document.head)document.head.insertAdjacentHTML('beforeend','<style>'+
'svg.ges{width:100%!important;height:100%!important;opacity:1!important;border-radius:50%;display:block;overflow:hidden;stroke:none;fill:#000}'+
'.ges .gf,.ges .gs,.ges .gd,.ges[data-l=f] .gn,.ges[data-l=s] .gn,.ges[data-l=d] .gn{display:none}.ges[data-l=f] .gf,.ges[data-l=s] .gs,.ges[data-l=d] .gd{display:inline}'+
':is(.turn,.dran,.think) .ges[data-l=""] .gn{display:none}:is(.turn,.dran,.think) .ges[data-l=""] .gd{display:inline}'+
'.ges[data-kurz] .gn,.ges[data-kurz] .gf,.ges[data-kurz] .gs,.ges[data-kurz] .gd{display:none!important}.ges[data-kurz=f] .gf,.ges[data-kurz=s] .gs,.ges[data-kurz=d] .gd{display:inline!important}'+
'@media(prefers-reduced-motion:no-preference){.ges .ga{transform-origin:50px 48px;animation:gblink 4.600s var(--takt) infinite}@keyframes gblink{0%,95%,100%{transform:none}97.500%{transform:scaleY(.1)}}'+
'.ges[data-l=f] .gk,.ges[data-kurz=f] .gk{animation:ghops .5s ease-in-out 3}@keyframes ghops{50%{transform:translateY(-5px)}}.ges[data-l=s] .gk,.ges[data-kurz=s] .gk{animation:gnein .32s ease-in-out 2}@keyframes gnein{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}}'+
/* die Kreise, in denen vorher der Roboter saß */
'.zs.bot i{padding:3px;box-sizing:border-box}.zs.bot i svg.ges+em{z-index:1}.av:has(.ges){padding:0}.av span:has(>.ges){display:block;width:100%;height:100%;border-radius:50%}'+
'</style>');
return{svg:svg,laune:laune,NAMEN:N};
})();
