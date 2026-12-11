const CACHE = 'champions-log-pwa-2.8.9.3';
const PAGE = new URL('./champions-log-preview.html', self.location).href;
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
const assets = ['./battle-data-emerald.json','./battle-data-rs.json','./battle-data-gs.json','./battle-data-crystal.json','./battle-data-hgss.json','./battle-data-rb.json','./battle-data-yellow.json','./champions-log-preview.html','./champions-log.webmanifest','./champions-icon-192.png','./champions-icon-512.png','./champions-logo.png','./champions-favicon.png'];
self.addEventListener('install', event => {event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.add(new Request(PAGE,{cache:'reload'}));await Promise.allSettled(assets.filter(a=>!a.endsWith('champions-log-preview.html')).map(a=>c.add(new Request(a,{cache:'reload'}))));try{await c.add(new Request(LIB,{mode:'cors',credentials:'omit',cache:'reload'}));}catch{}await self.skipWaiting();})());});
self.addEventListener('activate', event => {event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('champions-log-pwa-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch', event => {
 const r=event.request,u=new URL(r.url);if(r.method!=='GET')return;
 // Only intercept this preview page. Never cache authentication, API responses or recovery URLs.
 if(r.mode==='navigate'&&u.origin===self.location.origin&&u.pathname===new URL(PAGE).pathname){
  if(u.searchParams.has('recovery')||u.searchParams.has('code')||u.searchParams.has('token')||u.searchParams.has('error'))return;
  event.respondWith((async()=>{const c=await caches.open(CACHE);try{const response=await fetch(r,{cache:'no-cache'});if(response.ok&&!response.redirected)try{await c.put(PAGE,response.clone());}catch{}return response;}catch{return await c.match(PAGE)||Response.error();}})());return;
 }
 const local=u.origin===self.location.origin&&u.pathname.startsWith(new URL('./',self.location).pathname)&&(/\/battle-data-(?:hgss|rb|yellow|gs|crystal|rs|emerald)\.json$/.test(u.pathname)||/\.csv$/.test(u.pathname)||/champions-(icon-(192|512)\.png|logo\.png|favicon\.png|log\.webmanifest)$/.test(u.pathname));
 const remote=u.href===LIB||(u.hostname==='raw.githubusercontent.com'&&(/^\/PokeAPI\/(sprites\/master\/sprites\/pokemon\/|pokeapi\/master\/data\/v2\/csv\/)/.test(u.pathname)))||(u.hostname==='play.pokemonshowdown.com'&&u.pathname.startsWith('/sprites/'))||(u.hostname==='cdn.jsdelivr.net'&&u.pathname.startsWith('/gh/PokeAPI/pokeapi@master/data/v2/csv/'));
 if(!local&&!remote)return;
 event.respondWith((async()=>{const c=await caches.open(CACHE);try{const response=await fetch(r);if(response.ok||response.type==='opaque')try{await c.put(r,response.clone());}catch{}return response;}catch{return await c.match(r)||Response.error();}})());
});
