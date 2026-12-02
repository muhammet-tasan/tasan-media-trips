// TASAN Review Check — helper for reading public Google Maps reviews in the user's own browser
// (Claude in Chrome, `javascript_tool`). Paste the whole file once per tab, then call the
// functions below. Read-only: it scrolls the review list, expands "Mehr", and keeps the loaded
// reviews in page memory (window.__rc.R). Nothing is sent anywhere; no full names are kept
// (initials only). Method and rules: docs/PRODUCTION_STANDARDS.md §14, skill /my-review-check.
//
// Usage (Maps UI in German, place page -> tab "Rezensionen" opened first):
//   await __rc.sort('Neueste')            // 'Relevanteste' | 'Neueste' | 'Höchste Bewertung' | 'Niedrigste Bewertung'
//   await __rc.scroll('newest', 20)       // max ~20 iterations per call (javascript_tool times out after 45 s)
//   __rc.stats(r => r.tags.includes('newest'))
//   __rc.dump(r => r.stars <= 2, 0, 25, 350)   // compact lines for reading
//   __rc.find(/schatten|regen/i)          // matching reviews (full text)
//   __rc.lastDates()                      // relative dates of the last loaded rows (coverage check)
//   __rc.ranked('relevant', 0, 25, 600)   // reviews in the order of one sort (pos = rank in that list), with helpful count h<N>
//   __rc.topics()                         // Google's topic chips ("<topic>, in N Rezensionen erwähnt") — whole corpus
// Every record: stars, date, visited, lang (Google's guess, can be wrong: verify with "Original ansehen"),
// author (initials), helpful (number on the "Gefällt mir" button, 0 when none), pos[tag] = rank in that sort.
(() => {
	const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
	const rc = (window.__rc = window.__rc || { R: {} });
	const listSel = 'div[data-review-id].jftiEf';
	const scroller = () => document.querySelector('div.m6QErb.DxyBCb.kA9KIf.dS8AEf');
	const initials = (name) => (name || '').split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase() + '.').join(' ');

	rc.expand = () => document.querySelectorAll(`${listSel} button.w8nwRe`).forEach((b) => { try { b.click(); } catch (e) { /* ignore */ } });

	rc.extract = (tag) => {
		let added = 0;
		document.querySelectorAll(listSel).forEach((el, pos) => {
			const id = el.getAttribute('data-review-id');
			const starEl = el.querySelector('span[role=img][aria-label*="Stern"]');
			const stars = starEl ? parseInt(starEl.getAttribute('aria-label'), 10) : null;
			const date = ((el.querySelector('.rsqaWe') || {}).innerText || '').replace('Bearbeitet: ', '');
			const txtEl = el.querySelector('.MyEned .wiI7pd') || el.querySelector('.wiI7pd');
			const text = txtEl ? txtEl.innerText : '';
			const all = el.innerText;
			const visited = (all.match(/Besucht im ([^\n]+)/) || [])[1] || '';
			const lang = (all.match(/Original ansehen \(([^)]+)\)/) || [])[1] || (/Übersetzung ansehen/.test(all) ? 'original shown' : 'de');
			const author = initials((el.querySelector('.d4r55') || {}).innerText);
			const lb = el.querySelector('button.gllhef'); // "Gefällt mir" = Google's helpful marker; shows a number when > 0
			const helpful = parseInt(((lb ? lb.innerText : '').match(/(\d+)/) || [])[1] || '0', 10);
			const prev = rc.R[id];
			if (!prev) { rc.R[id] = { id, stars, date, visited, lang, author, text, helpful, tags: [tag], pos: { [tag]: pos } }; added++; }
			else {
				if (!prev.tags.includes(tag)) prev.tags.push(tag);
				if (prev.pos[tag] === undefined) prev.pos[tag] = pos;
				if (text.length > prev.text.length) prev.text = text;
				prev.helpful = Math.max(prev.helpful || 0, helpful);
			}
		});
		return added;
	};

	rc.sort = async (label) => {
		const sc = scroller(); if (sc) { sc.scrollTop = 0; await sleep(800); }
		const b = document.querySelector('button[aria-label="Rezensionen sortieren"]');
		if (!b) return { ok: false, why: 'sort button not found (open the reviews tab)' };
		b.click(); await sleep(800);
		const it = [...document.querySelectorAll('[role=menuitemradio]')].find((i) => i.innerText.trim() === label);
		if (!it) return { ok: false, why: 'menu item not found' };
		it.click(); await sleep(2500);
		return { ok: true };
	};

	rc.scroll = async (tag, iters = 20) => {
		const sc = scroller(); let last = 0, stall = 0;
		for (let i = 0; i < iters; i++) {
			sc.scrollTop = sc.scrollHeight; await sleep(1200);
			rc.expand(); await sleep(300); rc.extract(tag);
			const n = document.querySelectorAll(listSel).length;
			if (n === last) { if (++stall > 4) break; } else stall = 0;
			last = n;
		}
		rc.expand(); await sleep(400); rc.extract(tag);
		return { loaded: document.querySelectorAll(listSel).length, total: Object.keys(rc.R).length };
	};

	rc.lastDates = (k = 5) => [...document.querySelectorAll(listSel)].slice(-k).map((e) => (e.querySelector('.rsqaWe') || {}).innerText);
	const count = (arr, f) => arr.reduce((m, r) => { const key = f(r); m[key] = (m[key] || 0) + 1; return m; }, {});
	rc.stats = (filter = () => true) => {
		const v = Object.values(rc.R).filter(filter);
		return { n: v.length, withText: v.filter((r) => r.text.trim().length > 15).length, stars: count(v, (r) => r.stars), date: count(v, (r) => r.date), lang: count(v, (r) => r.lang) };
	};
	rc.dump = (filter = () => true, from = 0, to = 25, max = 350) => Object.values(rc.R).filter(filter).slice(from, to)
		.map((r, i) => `${from + i}|${r.stars}★|${r.date}|${r.visited}|${r.lang}|${r.author}|h${r.helpful}|${r.text.replace(/\s+/g, ' ').slice(0, max)}`);
	rc.ranked = (tag, from = 0, to = 25, max = 600) => Object.values(rc.R).filter((r) => r.pos[tag] !== undefined)
		.sort((a, b) => a.pos[tag] - b.pos[tag]).slice(from, to)
		.map((r) => `${r.pos[tag]}|${r.stars}★|${r.date}|${r.visited}|${r.lang}|${r.author}|h${r.helpful}|${r.text.replace(/\s+/g, ' ').slice(0, max)}`);
	rc.topics = () => [...document.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || '').filter((a) => /Rezensionen erwähnt/.test(a));
	rc.find = (re, filter = () => true) => Object.values(rc.R).filter((r) => filter(r) && re.test(r.text))
		.map((r) => ({ stars: r.stars, date: r.date, visited: r.visited, lang: r.lang, author: r.author, helpful: r.helpful, pos: r.pos, text: r.text }));
	return 'ok';
})();
