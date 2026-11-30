/* Service worker de ParqueoYa: guarda la app en el teléfono para abrirla sin internet.
   Sube el número de VERSION cada vez que publiques cambios importantes. */
var VERSION='parqueoya-v1';
var SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==VERSION}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
/* Responde al instante con lo guardado y actualiza en segundo plano (se ve en la siguiente apertura). */
self.addEventListener('fetch',function(e){
  var req=e.request; if(req.method!=='GET') return;
  e.respondWith(caches.open(VERSION).then(function(cache){
    return cache.match(req,{ignoreSearch:true}).then(function(hit){
      var net=fetch(req).then(function(res){
        if(res&&(res.ok||res.type==='opaque')) cache.put(req,res.clone());
        return res;
      }).catch(function(){return hit||(req.mode==='navigate'?cache.match('index.html'):undefined)});
      return hit||net;
    });
  }));
});
