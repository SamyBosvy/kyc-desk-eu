export async function registerAppWorker(){
 if(!('serviceWorker' in navigator))return;
 const host=window.location.hostname.toLowerCase();
 const preview=/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(host.split('.')[0]??'')&&['.lovable.app','.gpt-eng.com','.gptengineer.run'].some(s=>host.endsWith(s));
 const refused=!import.meta.env.PROD||window.self!==window.top||preview||/^project--.+-dev\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)||['lovableproject.com','lovableproject-dev.com','beta.lovable.dev'].some(s=>host===s||host.endsWith('.'+s))||new URLSearchParams(window.location.search).get('sw')==='off';
 if(refused){for(const r of await navigator.serviceWorker.getRegistrations())if(new URL(r.active?.scriptURL??r.installing?.scriptURL??r.waiting?.scriptURL??window.location.href).pathname==='/sw.js')await r.unregister();return;}
 try{const registration=await navigator.serviceWorker.register('/sw.js');registration.update();}catch{ /* Installation remains available through platform instructions. */ }
}
