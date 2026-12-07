/* rebate 老虎機與捕魚返利 — 三個版本共用的示意邏輯（靜態稿用假資料，正式版改接 vipStore.levelList 的 slotRefund / fishRefund） */
(function () {
	const IMG = (window.EVENT_CONFIG || {}).img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

	// 各等級的返利比例（%），對應 API：levelList[].slotRefund / fishRefund
	const GAMES = {
		slot: { name: '老虎机返利', short: '老虎机', cap: 50000, rates: [0.8, 0.8, 0.8, 0.8, 0.8, 1, 1, 1, 1.2, 1.2, 1.2, 0] },
		fish: { name: '捕鱼返利', short: '捕鱼', cap: 10000, rates: [0, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0] },
	};
	const LEVELS = GAMES.slot.rates.length;
	const STOPS = [0, 1e4, 1e5, 1e6, 1e7];
	const DIGITS = 6; // 顯示幕位數（上限 50,000，留一位餘裕）

	const state = { game: 'slot', vip: 3, my: 3, bet: 0 };

	const pct = (v) => `${v}%`;
	const comma = (v) => Math.round(v).toLocaleString('en-US');
	function betFromRange(x) {
		const seg = 1000 / (STOPS.length - 1);
		const i = Math.min(Math.floor(x / seg), STOPS.length - 2);
		const raw = STOPS[i] + ((x - i * seg) / seg) * (STOPS[i + 1] - STOPS[i]);
		const unit = raw < 1e4 ? 100 : raw < 1e5 ? 1000 : raw < 1e6 ? 1e4 : 1e5;
		return Math.round(raw / unit) * unit;
	}
	function result() {
		const g = GAMES[state.game];
		const raw = (state.bet * g.rates[state.vip]) / 100;
		return { raw, value: Math.min(raw, g.cap), capped: raw >= g.cap, cap: g.cap, rate: g.rates[state.vip] };
	}

	// ---------- 顯示幕：每一位數是一條 0~9 的滾輪 ----------
	const reels = $('[data-reels]');
	reels.innerHTML = Array.from({ length: DIGITS }, (_, i) => `${i === DIGITS - 3 ? '<em>,</em>' : ''}<span class="reel"><i>${'0123456789'.repeat(2).split('').join('<br>')}</i></span>`).join('');
	const strips = $$('.reel i', reels);
	const shown = Array(DIGITS).fill(0);
	function setReels(value, roll) {
		const text = String(Math.round(value)).padStart(DIGITS, '0').slice(-DIGITS);
		$('[data-reels-text]').textContent = `₱${comma(value)}`;
		reels.classList.toggle('no-comma', value < 1000);
		strips.forEach((strip, i) => {
			const d = Number(text[i]);
			const reel = strip.parentElement;
			// 前面補的 0 變淡
			reel.classList.toggle('is-dim', i < DIGITS - String(Math.round(value)).length);
			if (roll && !reduceMotion) {
				// 先瞬間回到上半段目前的數字，再往下滾一整圈到新數字
				strip.style.transition = 'none';
				strip.style.transform = `translateY(${-shown[i] * 5}%)`;
				void strip.offsetWidth;
				strip.style.transition = `transform ${0.9 + i * 0.16}s cubic-bezier(.2,.9,.3,1)`;
				strip.style.transform = `translateY(${-(10 + d) * 5}%)`;
			} else {
				strip.style.transition = reduceMotion ? 'none' : 'transform .25s ease-out';
				strip.style.transform = `translateY(${-(10 + d) * 5}%)`;
			}
			shown[i] = d;
		});
	}

	// ---------- 畫面更新 ----------
	function renderPicks() {
		$$('.pick').forEach((b) => b.classList.toggle('is-on', b.dataset.game === state.game));
		$$('[data-rate]').forEach((el) => (el.textContent = pct(GAMES[el.dataset.rate].rates[state.vip])));
	}
	function renderRail() {
		$('[data-rail]').innerHTML = Array.from(
			{ length: LEVELS },
			(_, n) => `<button class="rank${n === state.vip ? ' is-on' : ''}" data-vip="${n}">${n === state.my ? '<i class="rank__me">我的等级</i>' : ''}<small>VIP</small><b class="num">${n}</b></button>`
		).join('');
		const on = $('.rank.is-on');
		if (on && on.parentElement.scrollWidth > on.parentElement.clientWidth) on.parentElement.scrollTo({ left: on.offsetLeft - on.parentElement.clientWidth / 2 + on.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
	}
	function renderTable() {
		const head = `<thead><tr><th>VIP等级</th>${Object.entries(GAMES)
			.map(([k, g]) => `<th data-game="${k}" class="${k === state.game ? 'is-col' : ''}"><img src="${IMG}/icon-${k}.png" alt="" />${g.name}</th>`)
			.join('')}</tr></thead>`;
		const body = Array.from({ length: LEVELS }, (_, n) => {
			const cells = Object.entries(GAMES)
				.map(([k, g]) => `<td data-vip="${n}" data-game="${k}" class="${n === state.vip && k === state.game ? 'is-hit' : n === state.vip || k === state.game ? 'is-col' : ''}">${pct(g.rates[n])}</td>`)
				.join('');
			return `<tr class="${n === state.vip ? 'is-row' : ''}"><th data-vip="${n}">VIP ${n}${n === state.my ? '<i class="me">我</i>' : ''}</th>${cells}</tr>`;
		}).join('');
		$('[data-table]').innerHTML = head + `<tbody>${body}</tbody>`;
	}
	function renderResult(roll) {
		const g = GAMES[state.game];
		const r = result();
		setReels(r.value, roll);
		$('[data-amount]').textContent = `₱${comma(state.bet)}`;
		$('[data-cap]').textContent = `₱${comma(r.cap)}`;
		$('[data-cap-bar]').style.width = `${Math.min(r.raw / r.cap, 1) * 100}%`;
		$('.cap').classList.toggle('is-full', r.capped);
		$('[data-note]').innerHTML =
			r.rate === 0
				? `VIP ${state.vip} 暂无${g.short}返利`
				: r.capped
				? `已达${g.short}每日返利上限 <b class="num">₱${comma(r.cap)}</b>`
				: `VIP ${state.vip} · ${g.name} <b class="num">${pct(r.rate)}</b>，次日下午 4:00 派发`;
		return r;
	}
	function renderAll(roll) {
		renderPicks();
		renderRail();
		renderTable();
		return renderResult(roll);
	}

	// ---------- 拉一下：滾輪轉動、吉祥物跳一下、撒幣 ----------
	function pull() {
		const r = renderResult(true);
		const pick = $('.pick.is-on');
		pick.classList.remove('is-cheer');
		void pick.offsetWidth;
		pick.classList.add('is-cheer');
		const screen = $('[data-screen]');
		screen.classList.remove('is-win');
		setTimeout(
			() => {
				if (r.value <= 0) return;
				screen.classList.add('is-win');
				if (window.CoinFx) {
					const b = screen.getBoundingClientRect();
					window.CoinFx.burst({ x: b.left + b.width / 2, y: b.top + b.height / 2, count: r.capped ? 70 : 34, power: r.capped ? 1100 : 800 });
				}
			},
			reduceMotion ? 0 : 1700
		);
	}

	// ---------- 派發時間範例：依今天日期算出 ----------
	function renderExample() {
		const d = new Date();
		const n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
		const f = (x) => `${x.getMonth() + 1}月${x.getDate()}日`;
		$('[data-eg]').innerHTML = `例如：今天（<b>${f(d)}</b>）的投注，将在 <b>${f(n)}下午 4:00</b> 分发`;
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
		if (el.dataset.game !== undefined) state.game = el.dataset.game;
		renderAll(true);
		if (el.closest('[data-table]')) $('.calc').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
	});
	const range = $('[data-range]');
	range.addEventListener('input', () => {
		state.bet = betFromRange(Number(range.value));
		range.style.setProperty('--p', `${range.value / 10}%`);
		renderResult(false);
	});
	$('[data-pull]').addEventListener('click', pull);
	$('[data-go]').addEventListener('click', () => showToast(`示意：前往「${GAMES[state.game].short}」游戏大厅`));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar button').forEach((b) =>
		b.addEventListener('click', () => {
			state.my = state.vip = Number(b.dataset.my);
			$$('.demo-bar button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
			renderAll(true);
		})
	);

	// ---------- 初始化 ----------
	$$('[data-max]').forEach((el) => (el.textContent = pct(Math.max(...Object.values(GAMES).flatMap((g) => g.rates)))));
	state.bet = betFromRange(Number(range.value));
	range.style.setProperty('--p', `${range.value / 10}%`);
	$('.demo-bar [data-my="3"]').setAttribute('aria-pressed', 'true');
	renderExample();
	renderAll(false);
	// 進場先滾一次
	setTimeout(() => renderResult(true), 600);
})();
