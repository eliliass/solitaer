/* Kartenphysik und Effekte: jede Karte hängt an Federn, dadurch ist jede Bewegung jederzeit umlenkbar. */
var REDUCE=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
/* Alle 52 Karten liegen fertig gemalt in einem Bild. Das Handy muss beim Fliegen nichts neu zeichnen. */
var CARD_FACES={};(function(){for(var s=0;s<4;s++)for(var r=1;r<14;r++)CARD_FACES[s+'_'+r]='<i style="background-position:'+((r-1)/12*100).toFixed(3)+'% '+(s/3*100).toFixed(3)+'%"></i>'})();
var CARD_DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="s0" viewBox="0 0 100 100"><path d="M50 3C50 3 7 38 7 62C7 76 18 85 30 85C38 85 44 81 47 75C46 87 42 93 33 97L67 97C58 93 54 87 53 75C56 81 62 85 70 85C82 85 93 76 93 62C93 38 50 3 50 3Z"></path></symbol><symbol id="s1" viewBox="0 0 100 100"><path d="M50 94C20 68 4 50 4 31C4 16 16 6 29 6C39 6 47 12 50 21C53 12 61 6 71 6C84 6 96 16 96 31C96 50 80 68 50 94Z"></path></symbol><symbol id="s2" viewBox="0 0 100 100"><path d="M50 2C60 22 76 38 90 50C76 62 60 78 50 98C40 78 24 62 10 50C24 38 40 22 50 2Z"></path></symbol><symbol id="s3" viewBox="0 0 100 100"><circle cx="50" cy="27" r="22"></circle><circle cx="26" cy="62" r="22"></circle><circle cx="74" cy="62" r="22"></circle><path d="M50 45L40 97L60 97Z"></path><rect x="38" y="50" width="24" height="22"></rect></symbol></svg>';
function Stage(layer,canvas){
  var S={cards:[],parts:[],w:0,h:0,q:window.Weich&&Weich.spar?.5:1},ctx=canvas.getContext('2d'),last=0,slow=0,running=false,PR=['x','y','r','s','f','h','o'],dirty=false;
  S.size=function(){
    S.w=layer.clientWidth;S.h=layer.clientHeight;var d=Math.min(window.Weich&&Weich.spar>1?1:1.5,window.devicePixelRatio||1);
    canvas.width=S.w*d;canvas.height=S.h*d;canvas.style.width=S.w+'px';canvas.style.height=S.h+'px';ctx.setTransform(d,0,0,d,0,0);
  };
  function wake(){if(!running){running=true;last=performance.now();requestAnimationFrame(tick)}}
  S.wake=wake;
  /* z = Dämpfung (1 = kein Nachfedern), R = Reaktionszeit in Sekunden */
  function feel(c,R,z){c.k=Math.pow(2*Math.PI/R,2);c.c=4*Math.PI*z/R}
  S.add=function(face,at){
    var e=document.createElement('div');e.className='c';
    e.innerHTML='<div class="sh"></div><div class="fa">'+(face||'')+'</div><div class="bk"></div>';
    layer.appendChild(e);
    var c={el:e,sh:e.children[0],fa:e.children[1],bk:e.children[2],p:{x:0,y:0,r:0,s:1,f:0,h:0,o:1},v:{},t:{},wait:0,z:0,back:null};
    for(var k in at)c.p[k]=at[k];
    PR.forEach(function(k){c.v[k]=0;c.t[k]=c.p[k]});
    feel(c,.4,.85);S.cards.push(c);draw(c);wake();return c;
  };
  S.to=function(c,t,o){
    o=o||{};for(var k in t)c.t[k]=t[k];
    if(o.R||o.z)feel(c,o.R||.4,o.z||.85);
    if(o.v)for(k in o.v)c.v[k]=o.v[k];
    c.wait=o.wait||0;
    if(o.zi!==undefined)S.z(c,o.zi);
    if(REDUCE&&!c.wait){for(k in t)if(k!=='o'){c.p[k]=t[k];c.v[k]=0}}
    c.awake=true;wake();
  };
  S.z=function(c,z){if(c.z!==z){c.z=z;c.el.style.zIndex=z}};
  S.kill=function(c){var i=S.cards.indexOf(c);if(i>=0)S.cards.splice(i,1);c.el.remove();c.dead=true};
  S.clear=function(){S.cards.slice().forEach(S.kill);S.parts=[];dirty=true;wake()};
  function lim(x,m){return x>m?m:x<-m?-m:x}
  function draw(c){
    var p=c.p,v=c.v,tx=REDUCE?0:lim(-v.y*.018,28),ty=REDUCE?0:lim(v.x*.018,28),back=Math.cos(p.f*Math.PI/180)<0;
    c.el.style.transform='translate3d('+p.x.toFixed(2)+'px,'+(p.y-p.h).toFixed(2)+'px,0) perspective(620px) rotateX('+tx.toFixed(2)+'deg) rotateY('+(p.f+ty).toFixed(2)+'deg) rotate('+p.r.toFixed(2)+'deg) scale('+(Math.max(0,p.s)*(1+Math.max(0,p.h)*.0035)).toFixed(4)+')';
    if(back!==c.back){c.back=back;c.fa.style.visibility=back?'hidden':'visible';c.bk.style.visibility=back?'visible':'hidden'}
    var o=Math.max(0,Math.min(1,p.o));if(o!==c.lo){c.lo=o;c.el.style.opacity=o}
    /* Der Schatten hat nur zwei Stufen: jede Änderung würde die Karte neu malen. */
    var up=p.h>(c.up?5:11);if(up!==!!c.up){c.up=up;c.sh.className=up?'sh hoch':'sh'}
  }
  function step(c,dt){
    if(c.wait>0){c.wait-=dt;return true}
    var n=Math.ceil(dt*180),d=dt/n,i,j,k,moving=false;
    for(j=0;j<PR.length;j++){
      k=PR[j];if(c.drag&&(k==='x'||k==='y'))continue;
      var x=c.p[k],v=c.v[k],t=c.t[k],ks=c.k,cs=c.c;
      if(k==='h'){ks=130;cs=20}
      for(i=0;i<n;i++){v+=(-ks*(x-t)-cs*v)*d;x+=v*d}
      var fine=(k==='s'||k==='o')?.002:.08;
      if(Math.abs(x-t)<fine&&Math.abs(v)<fine*12){x=t;v=0}else moving=true;
      c.p[k]=x;c.v[k]=v;
    }
    draw(c);return moving||c.drag;
  }
  function tick(now){
    /* im Schnellgang des Casinos kleine Schritte hintereinander, damit die Federn trotzdem richtig ankommen */
    var ganz=now-last,mal=window.Casino&&Casino.gang>1?Math.min(14,Math.ceil(ganz/30)):1,m;last=now;
    for(m=1;m<mal;m++)schritt(ganz/mal,true);
    schritt(ganz/mal,false);
  }
  function schritt(roh,still){
    var dt=Math.min(.034,Math.max(.001,roh/1000)),busy=false;
    /* Kommt das Handy nicht mit, werden es weniger Funken. Die Bewegungen bleiben gleich. */
    slow=slow*.93+(roh<200?roh:16)*.07;if(slow>24&&S.q>.4){S.q=Math.max(.4,S.q-.2);slow=16}
    S.cards.slice().forEach(function(c){if(c.awake||c.drag){c.awake=step(c,dt);if(c.awake)busy=true}});
    if(still){S.parts.forEach(function(q){q.a+=dt});return}
    if(S.parts.length||dirty){
      ctx.clearRect(0,0,S.w,S.h);dirty=S.parts.length>0;
      S.parts=S.parts.filter(function(q){return paint(q,dt)});if(S.parts.length)busy=true;else if(dirty)busy=true;
    }
    if(busy)requestAnimationFrame(tick);else{running=false;canvas.style.display='none'}
  }
  /* ---- Funken, Ringe, Konfetti ---- */
  function paint(q,dt){
    if(q.wait>0){q.wait-=dt;return true}
    q.a+=dt;var u=q.a/q.life;if(u>=1)return false;
    ctx.save();
    if(q.type==='ring'){
      var e=1-Math.pow(1-u,3);ctx.globalAlpha=(1-u)*q.al;ctx.strokeStyle=q.col;ctx.lineWidth=q.lw*(1-u)+.5;
      ctx.beginPath();ctx.arc(q.x,q.y,q.r0+(q.r1-q.r0)*e,0,7);ctx.stroke();
    }else{
      var dr=Math.pow(q.drag,dt*60);q.vx*=dr;q.vy=q.vy*dr+q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      ctx.globalAlpha=Math.min(1,(1-u)*2.2);
      if(q.type==='spark'){
        ctx.strokeStyle=q.col;ctx.lineWidth=q.sz*(1-u*.6);ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
        ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-q.vx*.035,q.y-q.vy*.035);ctx.stroke();
      }else{
        q.rot+=q.vr*dt;q.sw+=q.vs*dt;ctx.translate(q.x+Math.sin(q.sw)*6,q.y);ctx.rotate(q.rot);
        if(q.type==='suit'){ctx.fillStyle=q.col;ctx.font=q.sz+'px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.ch,0,0)}
        else{ctx.scale(1,Math.cos(q.sw*1.7));ctx.fillStyle=q.col;ctx.fillRect(-q.sz/2,-q.sz*.3,q.sz,q.sz*.6)}
      }
    }
    ctx.restore();return true;
  }
  function put(q){if(REDUCE||(q.type!=='ring'&&Math.random()>S.q))return;q.a=0;canvas.style.display='block';S.parts.push(q);wake()}
  S.ring=function(x,y,r0,r1,col,o){o=o||{};put({type:'ring',x:x,y:y,r0:r0,r1:r1,col:col,lw:o.lw||4,al:o.al||.8,life:o.life||.55,wait:o.wait||0})};
  S.sparks=function(x,y,n,col,sp,wait){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=sp*(.35+Math.random()*.65);
    put({type:'spark',x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:260,drag:.94,col:col,sz:1.2+Math.random()*2,life:.35+Math.random()*.45,wait:wait||0})}};
  S.confetti=function(x,y,n,cols,sp,up,wait){for(var i=0;i<n;i++){var a=(up?-Math.PI/2+(Math.random()-.5)*1.7:Math.random()*6.283),v=sp*(.3+Math.random()*.7),su=Math.random()<.22;
    put({type:su?'suit':'conf',ch:'♠♥♦♣'[i%4]+'\uFE0E',x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,drag:.965,col:cols[i%cols.length],sz:su?18:7+Math.random()*6,rot:Math.random()*6,vr:(Math.random()-.5)*9,sw:Math.random()*6,vs:3+Math.random()*5,life:1.7+Math.random()*1.5,wait:(wait||0)+Math.random()*.06})}};
  S.size();return S;
}
