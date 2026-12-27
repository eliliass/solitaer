/* Nur für Benachrichtigungen: zeigt Einladungen an, auch wenn die App zu ist. Speichert nichts zwischen. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titel||'Spieleabend',{body:d.text||'',icon:'icon-180.png',tag:'einladung',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var url=new URL(e.notification.data.url,self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(a){
    var f=a.filter(function(c){return c.url.indexOf(self.registration.scope)===0})[0];
    if(!f)return self.clients.openWindow(url);
    return f.focus().then(function(c){return (c||f).navigate(url)}).catch(function(){return self.clients.openWindow(url)});
  }));
});
