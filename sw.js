// Prima la rete, cosi' non resta mai una prova vecchia; senza rete si usa l'ultima copia scaricata.
const COPIA = 'oddaboard-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

async function tieni(richiesta, risposta) {
	const copia = await caches.open(COPIA);
	const qui = new URL(richiesta.url).pathname;
	for (const vecchia of await copia.keys()) { // index.pck?v=... cambia a ogni prova: si tiene solo l'ultimo
		if (new URL(vecchia.url).pathname === qui && vecchia.url !== richiesta.url) await copia.delete(vecchia);
	}
	await copia.put(richiesta, risposta);
}

self.addEventListener('fetch', (e) => {
	const r = e.request;
	if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
	e.respondWith((async () => {
		try {
			const risposta = await fetch(r, { cache: 'no-cache' });
			if (risposta.status === 200) e.waitUntil(tieni(r, risposta.clone()).catch(() => {}));
			return risposta;
		} catch (errore) {
			const salvata = await caches.match(r, { ignoreSearch: r.mode === 'navigate' });
			if (salvata) return salvata;
			throw errore;
		}
	})());
});
