/* biggift2020 超高返水 — 三個版本共用的示意邏輯（靜態稿用假資料，正式版改接 VIP 等級與返水比例 API） */
(function () {
	const IMG = (window.EVENT_CONFIG || {}).img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

	// 各遊戲類型在 VIP0~VIP10 的返水比例（%），與原頁的對照表相同
	const GAMES = [
		{ key: 'sport', name: '体育返水', short: '体育', rates: [0.4, 0.4, 0.4, 0.4, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 1.0] },
		{ key: 'lottery', name: '彩票返水', short: '彩票', rates: [0.6, 0.6, 0.6, 0.6, 0.6, 0.65, 0.7, 0.75, 0.8, 0.8, 0.8] },
		{ key: 'slot', name: '老虎机返水', short: '老虎机', rates: [0.8, 0.8, 0.8, 0.8, 0.8, 1.0, 1.0, 1.0, 1.2, 1.2, 1.2] },
		{ key: 'esport', name: '电竞返水', short: '电竞', rates: [0.4, 0.4, 0.4, 0.4, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0] },
	];
	const LEVELS = 11;
	const MAX_RATE = Math.max(...GAMES.flatMap((g) => g.rates));
	// 拉桿刻度：每一段等寬，對應 0 / 1万 / 10万 / 100万 / 1000万
	const STOPS = [0, 1e4, 1e5, 1e6, 1e7];

	const state = { vip: 3, my: 3, game: 0, bet: 0 };

	const pct = (v) => `${v.toFixed(2)}%`;
	function money(v) {
		const W = 10000;
		if (v >= 10 * W || (v >= W && v % W === 0)) return `${+(v / W).toFixed(2)}万`;
		return Math.round(v).toLocaleString('en-US');
	}
	function betFromRange(x) {
		const seg = 1000 / (STOPS.length - 1);
		const i = Math.min(Math.floor(x / seg), STOPS.length - 2);
		const raw = STOPS[i] + ((x - i * seg) / seg) * (STOPS[i + 1] - STOPS[i]);
		// 取整到好讀的單位
		const unit = raw < 1e4 ? 100 : raw < 1e5 ? 1000 : raw < 1e6 ? 1e4 : 1e5;
		return Math.round(raw / unit) * unit;
	}

	// ---------- 數字跳動 ----------
	const tweens = new WeakMap();
	function tween(el, to, fmt) {
		const from = tweens.get(el) ?? 0;
		tweens.set(el, to);
		if (reduceMotion || from === to) return (el.textContent = fmt(to));
		const t0 = performance.now();
		const tick = (t) => {
			if (tweens.get(el) !== to) return;
			const p = Math.min((t - t0) / 450, 1);
			el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - p, 3)));
			if (p < 1) requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	}

	// ---------- 遊戲類型與等級選擇 ----------
	const vipBadge = (n) => `<span class="vipchip"><img src="${IMG}/icon-vip.png" alt="" /><b class="num">${n}</b></span>`;
	function renderGames() {
		$('[data-games]').innerHTML = GAMES.map(
			(g, i) => `<button class="game${i === state.game ? ' is-on' : ''}" data-game="${i}"><img src="${IMG}/icon-${g.key}.png" alt="" /><span>${g.short}</span><b class="num">${pct(g.rates[state.vip])}</b></button>`
		).join('');
	}
	function renderRail() {
		$('[data-rail]').innerHTML = Array.from(
			{ length: LEVELS },
			(_, n) => `<button class="rank${n === state.vip ? ' is-on' : ''}" data-vip="${n}">${n === state.my ? '<i class="rank__me">我的等级</i>' : ''}${vipBadge(n)}VIP ${n}</button>`
		).join('');
		const on = $('.rank.is-on');
		// 手機上把選中的等級捲到中間
		if (on && on.parentElement.scrollWidth > on.parentElement.clientWidth) on.parentElement.scrollTo({ left: on.offsetLeft - on.parentElement.clientWidth / 2 + on.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
	}
	function renderBars() {
		$('[data-bars-title]').textContent = `VIP ${state.vip} 各类返水比例`;
		$('[data-bars]').innerHTML = GAMES.map((g, i) => `<div class="rebate${i === state.game ? ' is-on' : ''}" data-game="${i}">${g.short}<span class="rebate__bar"><i style="--w:${(g.rates[state.vip] / MAX_RATE) * 100}%"></i></span><b class="num">${pct(g.rates[state.vip])}</b></div>`).join('');
	}

	// ---------- 對照表：列是 VIP 等級、欄是遊戲類型，選中的列與欄高亮 ----------
	function renderTable() {
		const head = `<thead><tr><th>VIP等级</th>${GAMES.map((g, i) => `<th data-game="${i}" class="${i === state.game ? 'is-col' : ''}"><img src="${IMG}/icon-${g.key}.png" alt="" />${g.name}</th>`).join('')}</tr></thead>`;
		const body = Array.from({ length: LEVELS }, (_, n) => {
			const cells = GAMES.map((g, i) => `<td data-vip="${n}" data-game="${i}" class="${n === state.vip && i === state.game ? 'is-hit' : n === state.vip || i === state.game ? 'is-col' : ''}">${pct(g.rates[n])}</td>`).join('');
			return `<tr class="${n === state.vip ? 'is-row' : ''}"><th data-vip="${n}">VIP${n}${n === state.my ? '<i class="me">我</i>' : ''}</th>${cells}</tr>`;
		}).join('');
		$('[data-table]').innerHTML = head + `<tbody>${body}</tbody>`;
	}

	// ---------- 試算結果 ----------
	let lastRate = 0;
	function renderResult(celebrate) {
		const g = GAMES[state.game];
		const rate = g.rates[state.vip];
		const value = (state.bet * rate) / 100;
		$('[data-result-icon]').src = `${IMG}/icon-${g.key}.png`;
		$('[data-result-name]').textContent = g.name;
		$('[data-result-rate]').textContent = pct(rate);
		$('[data-amount]').textContent = `¥${money(state.bet)}`;
		tween($('[data-result]'), value, (v) => `¥${Math.round(v).toLocaleString('en-US')}`);
		// 提示：升到哪一級比例會更高
		const up = g.rates.findIndex((r, n) => n > state.vip && r > rate);
		$('[data-result-tip]').innerHTML = up > 0 ? `升到 <b>VIP ${up}</b> 返水提高到 <b class="num">${pct(g.rates[up])}</b>` : `已是${g.short}最高返水比例`;
		// 比例變高時撒幣慶祝
		if (celebrate && rate > lastRate && window.CoinFx) {
			const r = $('.rb__result').getBoundingClientRect();
			window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 26, power: 700 });
			$('.rb__result').classList.remove('is-pop');
			void $('.rb__result').offsetWidth;
			$('.rb__result').classList.add('is-pop');
		}
		lastRate = rate;
	}

	function renderAll(celebrate) {
		renderGames();
		renderRail();
		renderBars();
		renderTable();
		renderResult(celebrate);
	}

	// ---------- 提示 ----------
	const toast = $('[data-toast]');
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
	}

	// ---------- 事件 ----------
	document.addEventListener('click', (e) => {
		const el = e.target.closest('[data-vip], [data-game]');
		if (!el || el.closest('.demo-bar')) return;
		if (el.dataset.vip !== undefined) state.vip = Number(el.dataset.vip);
		if (el.dataset.game !== undefined) state.game = Number(el.dataset.game);
		renderAll(true);
		// 從對照表點選時，把試算區帶回畫面
		if (el.closest('[data-table]')) $('.calc').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
	});
	const range = $('[data-range]');
	range.addEventListener('input', () => {
		state.bet = betFromRange(Number(range.value));
		range.style.setProperty('--p', `${range.value / 10}%`);
		renderResult(false);
	});
	$('[data-go]').addEventListener('click', () => showToast('示意：前往「游戏大厅」'));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar button').forEach((b) =>
		b.addEventListener('click', () => {
			state.my = state.vip = Number(b.dataset.my);
			$$('.demo-bar button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
			renderAll(true);
		})
	);

	// ---------- 初始化 ----------
	$$('[data-max]').forEach((el) => (el.textContent = String(MAX_RATE)));
	$$('[data-max-text]').forEach((el) => (el.textContent = `${MAX_RATE}%`));
	state.bet = betFromRange(Number(range.value));
	range.style.setProperty('--p', `${range.value / 10}%`);
	$('.demo-bar [data-my="3"]').setAttribute('aria-pressed', 'true');
	renderAll(false);
})();
