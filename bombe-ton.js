/* Bombe: Ticken, Zischen, Flug und Knall, alles im Gerät ausgerechnet (WebAudio). Nutzt den Tonkontext aus ton.js. */
var BoTon=(function(){
var raus=null,rausch=null,knallBuf=null;
function auf(){
  if(document.hidden||!window.Ton)return null;var c=Ton.auf();if(!c||c.state!=='running')return null;
  if(!raus){
    var d=c.createDynamicsCompressor();d.threshold.value=-12;d.ratio.value=6;d.attack.value=.003;d.release.value=.2;d.connect(c.destination);
    raus=c.createGain();raus.gain.value=.8;raus.connect(d);
    rausch=c.createBuffer(1,c.sampleRate*2,c.sampleRate);var a=rausch.getChannelData(0),i;for(i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  }
  return c;
}
function huelle(c,t,laut,an,ab){var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(laut,t+an);g.gain.exponentialRampToValueAtTime(.0001,t+an+ab);g.connect(raus);return g}
function ton(c,t,art,von,bis,laut,an,ab){var o=c.createOscillator();o.type=art;o.frequency.setValueAtTime(von,t);o.frequency.exponentialRampToValueAtTime(bis,t+an+ab);o.connect(huelle(c,t,laut,an,ab));o.start(t);o.stop(t+an+ab+.05)}
function zisch(c,t,typ,von,bis,q,laut,an,ab){
  var s=c.createBufferSource();s.buffer=rausch;s.loop=true;var f=c.createBiquadFilter();f.type=typ;f.Q.value=q;f.frequency.setValueAtTime(von,t);f.frequency.exponentialRampToValueAtTime(bis,t+an+ab);
  s.connect(f);f.connect(huelle(c,t,laut,an,ab));s.start(t,Math.random());s.stop(t+an+ab+.05);
}
return{
  /* tick und tack abwechselnd, mit steigender Nervosität heller und härter */
  tick:function(gerade,n){var c=auf();if(!c)return;var t=c.currentTime,f=(gerade?2100:1550)*(1+n*.35),l=.16+n*.2;
    zisch(c,t,'bandpass',f,f*.8,9,l*1.8,.001,.028);ton(c,t,'triangle',f*.5,f*.4,l*.6,.001,.035);if(n>.7)ton(c,t,'sine',150,70,(n-.6)*.7,.004,.1)},
  anzuenden:function(){var c=auf();if(!c)return;var t=c.currentTime;zisch(c,t,'highpass',900,5200,.7,.3,.02,.55);zisch(c,t,'bandpass',600,2400,2,.25,.01,.25)},
  flug:function(){var c=auf();if(!c)return;var t=c.currentTime;zisch(c,t,'bandpass',420,2600,3,.32,.07,.2);ton(c,t+.2,'sine',190,90,.25,.005,.11)},
  dreh:function(){var c=auf();if(!c)return;var t=c.currentTime;ton(c,t,'square',880,440,.09,.01,.16);ton(c,t+.17,'square',440,900,.09,.01,.18)},
  knall:function(){var c=auf();if(!c)return;var t=c.currentTime,i;
    zisch(c,t,'lowpass',9000,140,.6,1.5,.004,1.5);zisch(c,t,'highpass',2500,900,.5,.7,.001,.16);
    ton(c,t,'sine',130,28,1.4,.006,1.3);ton(c,t,'triangle',80,30,.8,.01,.9);
    zisch(c,t+.12,'lowpass',700,70,1,.7,.08,1.9);
    for(i=0;i<14;i++)zisch(c,t+.18+Math.random()*1.1,'bandpass',1200+Math.random()*3800,600,8,.12+Math.random()*.16,.001,.03+Math.random()*.05);
  }
};
})();
