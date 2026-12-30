// App installabile: installazione, uso senza rete, musica ferma quando l'app va dietro.
(function () {
	let invito = null;
	const daApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
	const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	if (ios) document.querySelector('link[rel=manifest]')?.remove(); // col manifesto iPhone aprirebbe l'indirizzo senza codice
	addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invito = e; });
	addEventListener('appinstalled', () => { invito = null; });
	// Il link di una sfida e' ...?s=corsa-punti. Si legge subito e si toglie dall'indirizzo: ricaricando non deve ripartire.
	let sfida = new URLSearchParams(location.search).get('s') || '';
	if (sfida) history.replaceState(null, '', location.pathname);
	if (!/^\d{1,4}-\d{1,6}$/.test(sfida)) sfida = '';
	window.bordo = {
		sfida: () => { const s = sfida; sfida = ''; return s; },
		condividi: (testo, s) => {
			const url = location.origin + location.pathname + '?s=' + s;
			if (!navigator.share) return testo + ' ' + url;
			navigator.share({ text: testo, url }).catch(() => {});
			return '';
		},
		daApp,
		installabile: () => (daApp() ? '' : invito ? 'tasto' : ios ? 'ios' : ''),
		dove: () => (/^(localhost|127\.)/.test(location.hostname) ? 'locale ' : '') + (ios ? 'iPhone o iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'computer'),
		// Su iPhone l'app installata non vede la memoria di Safari: il codice viaggia nell'indirizzo salvato sulla schermata Home.
		portaCodice: (codice) => { if (ios && !daApp()) history.replaceState(null, '', '?g=' + codice); return ''; },
		codicePortato: () => (daApp() && new URLSearchParams(location.search).get('g')) || '',
		installa: () => { if (invito) { invito.prompt(); invito = null; } return ''; },
	};

	const contesti = [];
	for (const nome of ['AudioContext', 'webkitAudioContext']) {
		const Vero = window[nome];
		if (Vero) window[nome] = class extends Vero { constructor(...a) { super(...a); contesti.push(this); } };
	}
	document.addEventListener('visibilitychange', () => {
		for (const c of contesti) (document.hidden ? c.suspend() : c.resume()).catch(() => {});
	});

	if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('senza rete non si potra\' giocare:', e));
})();
