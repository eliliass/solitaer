/* Eisrutsche: Der Pinguin rutscht, bis ihn etwas aufhält. # Fels, o Schnee (hält an), f Fisch, S Start, G Loch */
var Eisweg=(function(){
function lies(t){var z=t.split('/'),b=z[0].length,h=z.length,f=z.join('').split(''),p={b:b,h:h,f:f,s:f.indexOf('S'),g:f.indexOf('G'),fi:[]};f.forEach(function(c,i){if(c==='f')p.fi.push(i)});return p}
/* ein Rutsch: gibt Weg, Ende und neue Fische zurück. m = Bits der schon gefressenen Fische */
function rutsch(p,a,m,dx,dy){var x=a%p.b,y=Math.floor(a/p.b),l=[a],voll=(1<<p.fi.length)-1;for(;;){var u=x+dx,v=y+dy;if(u<0||v<0||u>=p.b||v>=p.h||p.f[v*p.b+u]==='#')break;x=u;y=v;var i=y*p.b+x;l.push(i);var k=p.fi.indexOf(i);if(k>=0)m|=1<<k;if(i===p.g&&m===voll)return{l:l,e:i,m:m,ziel:true};if(p.f[i]==='o')break}return{l:l,e:y*p.b+x,m:m,ziel:false}}
var D=[[1,0],[0,1],[-1,0],[0,-1]];
function loese(p,a,m){var war={},q=[{a:a,m:m,v:null}],i=0;war[a+':'+m]=1;while(i<q.length){var z=q[i++];for(var j=0;j<4;j++){var r=rutsch(p,z.a,z.m,D[j][0],D[j][1]);if(r.ziel){var l=[j];for(;z.v;z=z.v)l.push(z.d);return l.reverse()}var k=r.e+':'+r.m;if(war[k])continue;war[k]=1;q.push({a:r.e,m:r.m,v:z,d:j})}}return null}
return{lies:lies,rutsch:rutsch,loese:loese,D:D};
})();
if(typeof module!=='undefined')module.exports=Eisweg;else(function(){
var R=Raetsel,G=R.G,E=Eisweg,Z=40,pin,fisch=[],loch;
function pinguin(){return'<ellipse cx="20" cy="36" rx="11" ry="3" fill="#1b4a7a" opacity=".35"/><g class="pk"><path d="M7 24q-4 5 -2 9q4 -1 5 -5M33 24q4 5 2 9q-4 -1 -5 -5" fill="#1b2433"/><path d="M20 4C30 4 32 14 32 23C32 32 27 36 20 36S8 32 8 23C8 14 10 4 20 4Z" fill="#26324a"/><path d="M20 11C26 9 28.500 14 27.500 19C29 29 25 34.500 20 34.500S11 29 12.500 19C11.500 14 14 9 20 11Z" fill="#fff"/><circle cx="16.500" cy="15" r="2" fill="#17181d"/><circle cx="23.500" cy="15" r="2" fill="#17181d"/><circle cx="17.100" cy="14.300" r=".7" fill="#fff"/><circle cx="24.100" cy="14.300" r=".7" fill="#fff"/><path d="M16.500 18.500H23.500L20 23Z" fill="#f59a1f"/><path d="M12 36q3 -4 6.500 0ZM21.500 36q3 -4 6.500 0Z" fill="#f59a1f"/><path d="M9.500 24.500Q20 30 30.500 24.500L30 28Q20 33 10 28Z" fill="#d8324a"/><path d="M26 28l4.500 7h-5Z" fill="#b3203a"/></g>'}
function fischbild(){return'<g class="fi"><path d="M9 20C13 12 23 12 27 20C23 28 13 28 9 20Z" fill="#ff8a3d"/><path d="M26 20L34 13.500V26.500Z" fill="#ef6a1c"/><path d="M12 17Q18 13.500 23 17" stroke="#ffd0a8" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="14" cy="19" r="1.800" fill="#17181d"/></g>'}
function fels(x,y,i){var v=i%3;return'<g transform="translate('+x+' '+y+')"><path d="M4 35Q2 20 10 '+(9+v)+'Q20 1 30 '+(8+v*2)+'Q39 20 36 35Z" fill="#4d6f96"/><path d="M6 30Q6 19 12 '+(11+v)+'Q20 4 28 '+(10+v*2)+'Q33 17 33 27Q26 24 20 27T6 30Z" fill="#7d9fc4"/><path d="M8 20Q8 15 12 '+(10+v)+'Q20 3 28 '+(9+v*2)+'Q31 13 32 18Q27 15 24 18T16 17T8 20Z" fill="#fff"/></g>'}
document.head.insertAdjacentHTML('beforeend','<style>.rt-eisweg .fi{animation:fi 2.4s ease-in-out infinite;transform-origin:20px 20px}@keyframes fi{50%{transform:translateY(-3px) rotate(-6deg)}}.fort>*{opacity:0!important;animation:none!important}.ep>*,.fz>g{transition:opacity .2s}.rt-eisweg .au{opacity:0}@media(prefers-reduced-motion:reduce){.rt-eisweg .fi{animation:none}}</style>');
function ort(i){return'translate('+i%G.p.b*Z+'px,'+Math.floor(i/G.p.b)*Z+'px)'}
var alt=null;
function los(dx,dy){
  var p=G.p,st=G.st,r=E.rutsch(p,st.a,st.m,dx,dy);if(r.l.length<2){R.bewege(pin.querySelector('.pk'),[{transform:'none'},{transform:'translate('+dx*4+'px,'+dy*4+'px)'},{transform:'none'}],180);return}
  G.busy=true;var ms=R.RM?1:90+r.l.length*42,von=st.a,m0=st.m;Ton.spiel('zisch',{laut:.18});G.merk();
  var an=pin.animate([{transform:ort(von)},{transform:ort(r.e)}],{duration:ms,easing:r.ziel?'linear':'cubic-bezier(.3,.2,.6,1)',fill:'forwards'});
  pin.querySelector('.pk').style.transform='rotate('+dx*10+'deg)';
  r.l.forEach(function(i,n){var k=p.fi.indexOf(i);if(k>=0&&!(m0>>k&1))setTimeout(function(){if(G.p!==p)return;fisch[k].classList.add('fort');Ton.spiel('gut',{laut:.5})},ms*n/r.l.length)});
  setTimeout(function(){if(G.p!==p||G.st!==st)return;st.a=r.e;st.m=r.m;st.z=r.ziel;pin.style.transform=ort(r.e);an.cancel();pin.querySelector('.pk').style.transform='';G.busy=false;G.nach()},ms);
}
R.level({id:'eisweg',name:'Eisrutsche',satz:'Der Pinguin rutscht, bis ihn etwas aufhält. Bring ihn ins Eisloch.',
  neu:function(n){return E.lies(R.zeile(LEVEL,n))},start:function(p){return{a:p.s,m:0,z:false}},
  groesse:function(n){var k=(R.zeile(LEVEL,n).match(/f/g)||[]).length;return k?k+(k>1?' Fische':' Fisch'):'direkt ins Loch'},
  bau:function(p){
    G.svg(p.b*Z+20,p.h*Z+20,1.5);var h='<defs><linearGradient id="eis" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9f8ff"/><stop offset=".5" stop-color="#bfe6fa"/><stop offset="1" stop-color="#98cfee"/></linearGradient></defs><rect x="0" y="4" width="'+(p.b*Z+20)+'" height="'+(p.h*Z+20)+'" rx="18" fill="#0005"/><rect width="'+(p.b*Z+20)+'" height="'+(p.h*Z+20)+'" rx="18" fill="#fff"/><rect x="2" y="2" width="'+(p.b*Z+16)+'" height="'+(p.h*Z+18)+'" rx="16" fill="none" stroke="#b9d6ea" stroke-width="3"/><rect x="10" y="10" width="'+p.b*Z+'" height="'+p.h*Z+'" rx="6" fill="url(#eis)"/><g transform="translate(10 10)">';
    for(var i=0;i<p.f.length;i++){var x=i%p.b*Z,y=Math.floor(i/p.b)*Z,c=p.f[i];if((i*7+Math.floor(i/p.b)*3)%5===0&&c!=='#')h+='<path d="M'+(x+10)+' '+(y+26)+'l12 -12M'+(x+20)+' '+(y+28)+'l7 -7" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>';
      if(c==='o')h+='<path d="M'+(x+5)+' '+(y+23)+'q-3 -8 6 -11q5 -9 13 -4q11 -1 11 8q4 8 -5 13q-9 6 -17 3q-8 0 -8 -9Z" fill="#fff"/><path d="M'+(x+11)+' '+(y+29)+'q9 5 19 -2" stroke="#bcd8ea" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="'+(x+15)+'" cy="'+(y+18)+'" r="1.500" fill="#cfe4f2"/><circle cx="'+(x+25)+'" cy="'+(y+15)+'" r="1.500" fill="#cfe4f2"/>'}
    for(i=1;i<p.b;i++)h+='<path d="M'+i*Z+' 0V'+p.h*Z+'" stroke="#fff" stroke-opacity=".4"/>';for(i=1;i<p.h;i++)h+='<path d="M0 '+i*Z+'H'+p.b*Z+'" stroke="#fff" stroke-opacity=".4"/>';
    x=p.g%p.b*Z+20;y=Math.floor(p.g/p.b)*Z+20;h+='<ellipse cx="'+x+'" cy="'+(y+1)+'" rx="17" ry="15" fill="#fff"/><ellipse cx="'+x+'" cy="'+(y+2)+'" rx="14" ry="12" fill="#135a96"/><ellipse cx="'+x+'" cy="'+(y+4.5)+'" rx="12" ry="9" fill="#1f7cc2"/><path d="M'+(x-7)+' '+(y+5)+'q3.500 -3 7 0t7 0" stroke="#bfe6fa" stroke-width="2" fill="none" stroke-linecap="round"/>';
    for(i=0;i<p.f.length;i++)if(p.f[i]==='#')h+=fels(i%p.b*Z,Math.floor(i/p.b)*Z,i);
    G.fest.innerHTML=h+'</g>';G.bew.setAttribute('transform','translate(10 10)');
    loch=G.el('<g transform="translate('+(x-20)+' '+(y-20)+')"><path d="M5 12L35 30M5 30L35 12" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M5 11L35 29M5 29L35 11" stroke="#c98d52" stroke-width="3.500" stroke-linecap="round"/></g>');loch.setAttribute('class','fz');
    fisch=p.fi.map(function(i){var g=G.el('<g transform="translate('+i%p.b*Z+' '+Math.floor(i/p.b)*Z+')">'+fischbild()+'</g>');g.setAttribute('class','fz');return g});
    pin=G.el(pinguin());pin.setAttribute('class','ep');G.wisch(los,function(x,y){var a=G.st.a,dx=(x-10)/Z-a%p.b-.5,dy=(y-10)/Z-Math.floor(a/p.b)-.5;if(Math.abs(dx)<.5&&Math.abs(dy)<.5)return;if(Math.abs(dx)>Math.abs(dy))los(dx>0?1:-1,0);else los(0,dy>0?1:-1)})},
  male:function(st,p){pin.style.transform=ort(st.a);pin.classList.toggle('fort',st.z);fisch.forEach(function(f,k){f.classList.toggle('fort',!!(st.m>>k&1))});loch.classList.toggle('fort',st.m===(1<<p.fi.length)-1)},
  fertig:function(p,st){return st.z},info:function(st,p,S){var l=[['Züge',S.z]];if(p.fi.length)l.unshift(['Fische',p.fi.filter(function(x,k){return st.m>>k&1}).length+'/'+p.fi.length]);return l},
  werte:function(st,p,S){return[['Züge',S.z],['Geht in',E.loese(p,p.s,0).length]]},
  tipp:function(p,st){var l=E.loese(p,st.a,st.m);if(!l){R.sage('Hier kommst du nicht mehr weg. Geh zurück',true);return}R.sage('Noch '+l.length+(l.length>1?' Züge':' Zug'));los(E.D[l[0]][0],E.D[l[0]][1])}
});
})();
