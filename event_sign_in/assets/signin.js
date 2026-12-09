/* event_sign_in 簽到月曆 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的資料來自 getPromotionGroup({ code })：
 * list[]（date / status / bonus / receiveCehck / promotionId）、bonusSetting[]（signIn / bonus / status）、
 * startTime / endTime / description。簽到與領獎都是 postApplyPromotion({ promotionID })。
 * 每日狀態：1 已過期、2 未簽到（可簽）、3 完成簽到、4 待簽到（未到）
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (v) => String(v).padStart(2, '0');

	// 示意資料：活動期間兩個月，今天固定為 2026-12-10
	const TODAY = { y: 2026, m: 12, d: 10 };
	const MONTHS = [
		{ y: 2026, m: 12, days: 31 },
		{ y: 2027, m: 1, days: 31 },
	];
	const WEEK_BONUS = [2, 2, 3, 3, 5, 5, 8];
	const CUM = [
		{ id: 1, signIn: 3, bonus: 18 },
		{ id: 2, signIn: 7, bonus: 58 },
		{ id: 3, signIn: 15, bonus: 128 },
		{ id: 4, signIn: 30, bonus: 388 },
	];
	// 各示意狀態：本月已簽到的日期、已領取的累計獎勵
	const SCENES = {
		guest: { login: false, signed: [], claimed: [] },
		can: { login: true, signed: [1, 3, 4, 6, 8, 9], claimed: [] },
		done: { login: true, signed: [1, 3, 4, 6, 8, 9, 10], claimed: [] },
		streak: { login: true, signed: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], claimed: [1] },
	};
	const state = { scene: 'can', login: true, signed: new Set(), claimed: new Set(), month: 0, tab: 1 };

	const bonusOf = (m, d) => WEEK_BONUS[(d - 1) % 7] + (m.m === 1 ? 1 : 0);
	const isToday = (m, d) => m.y === TODAY.y && m.m === TODAY.m && d === TODAY.d;
	// 換算成 API 的每日狀態
	function statusOf(m, d) {
		if (m.m !== TODAY.m || d > TODAY.d) return 4;
		if (state.signed.has(d)) return 3;
		return d === TODAY.d ? 2 : 1;
	}
	// 連續簽到天數：從今天（今天還沒簽就從昨天）往回數
	function streak() {
		let d = state.signed.has(TODAY.d) ? TODAY.d : TODAY.d - 1;
		let n = 0;
		while (d >= 1 && state.signed.has(d)) {
			n++;
			d--;
		}
		return n;
	}
	// 累計獎勵狀態：1 未達成、2 可領取、3 已領取
	const cumStatus = (c) => (state.claimed.has(c.id) ? 3 : state.login && streak() >= c.signIn ? 2 : 1);
	const canSign = () => state.login && !state.signed.has(TODAY.d);

	// ---------- 畫面更新 ----------
	function renderCalendar() {
		const m = MONTHS[state.month];
		$('[data-month]').textContent = `${m.y} - ${pad(m.m)}`;
		$('[data-signed]').textContent = m.m === TODAY.m ? state.signed.size : 0;
		$('[data-prev]').disabled = state.month === 0;
		$('[data-next]').disabled = state.month === MONTHS.length - 1;
		const coin = { 1: 'coin-miss', 2: 'coin-can', 3: 'coin-done', 4: 'coin-can' };
		const label = { 1: '已过期', 2: '可签到', 3: '已签到', 4: '待签到' };
		$('[data-days]').innerHTML = Array.from({ length: m.days }, (_, i) => {
			const d = i + 1;
			const s = statusOf(m, d);
			const live = s === 2 && state.login;
			return `<li><button class="day is-s${s}${isToday(m, d) ? ' is-today' : ''}${live ? ' is-live' : ''}" data-day="${d}" aria-label="${m.m} 月 ${d} 日，${label[s]}，奖励 ${bonusOf(m, d)}">
				<span class="day__no num">${pad(d)}</span>
				<img src="${IMG}/${coin[s]}.png" alt="" />
				<b class="day__bonus num">$ ${bonusOf(m, d)}</b>
			</button></li>`;
		}).join('');
	}
	function renderCum() {
		const n = streak();
		$('[data-tabs]').innerHTML = CUM.map((c) => {
			const s = cumStatus(c);
			return `<button role="tab" aria-selected="${c.id === state.tab}" class="${s === 2 ? 'has-dot' : s === 3 ? 'is-got' : ''}" data-tab="${c.id}"><b class="num">${c.signIn}</b> 天</button>`;
		}).join('');
		const c = CUM.find((x) => x.id === state.tab);
		const s = cumStatus(c);
		$('[data-cum-title]').textContent = `连续签到 ${c.signIn} 天`;
		$('[data-cum-desc]').textContent = `连续签到 ${c.signIn} 天并获得额外 $ ${c.bonus}!`;
		$('[data-streak]').textContent = Math.min(n, c.signIn);
		$('[data-cum-days]').textContent = c.signIn;
		$('[data-bar]').style.width = `${Math.min(1, n / c.signIn) * 100}%`;
		const bar = $('.cum [role=progressbar]');
		bar.setAttribute('aria-valuemax', c.signIn);
		bar.setAttribute('aria-valuenow', Math.min(n, c.signIn));
		const btn = $('[data-claim]');
		btn.innerHTML = s === 3 ? '已领取' : `<img src="${IMG}/coin-can.png" alt="" />+ ${c.bonus}`;
		btn.disabled = s === 3;
		btn.classList.toggle('is-live', s === 2);
		btn.classList.toggle('is-off', s !== 2);
		$('[data-gift]').classList.toggle('is-on', s === 2);
	}
	function render() {
		const sign = $('[data-sign]');
		sign.textContent = !state.login ? '登录后签到' : canSign() ? '立即签到' : '今日已签到';
		sign.disabled = state.login && !canSign();
		sign.classList.toggle('is-live', !sign.disabled);
		sign.classList.toggle('is-off', sign.disabled);
		$('[data-today-bonus]').textContent = `$ ${bonusOf(MONTHS[0], TODAY.d)}`;
		$('[data-range]').textContent = '2026.12.01 — 2027.01.31';
		$$('.demo-bar [data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === state.scene)));
		renderCalendar();
		renderCum();
	}
	function setScene(name) {
		state.scene = name;
		state.login = SCENES[name].login;
		state.signed = new Set(SCENES[name].signed);
		state.claimed = new Set(SCENES[name].claimed);
		state.month = 0;
		// 預設停在第一個還沒領的累計獎勵
		state.tab = (CUM.find((c) => cumStatus(c) !== 3) || CUM[0]).id;
		render();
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
	// 通知卡：停留 3 秒（與原頁相同）
	const notice = $('[data-notice]');
	let noticeTimer;
	function showNotice(title) {
		$('[data-notice-title]').textContent = title;
		notice.hidden = false;
		clearTimeout(noticeTimer);
		noticeTimer = setTimeout(() => (notice.hidden = true), 3000);
	}
	// 從指定元素的位置撒一次金幣（畫在內容後方）
	function burstFrom(el, count) {
		if (!window.CoinFx || !el) return;
		const r = el.getBoundingClientRect();
		window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count, power: 900 });
	}

	// ---------- 動作 ----------
	function signToday() {
		if (!state.login) return showToast('示意：前往「登录」');
		if (!canSign()) return showToast('今日已完成签到，明天再来');
		state.signed.add(TODAY.d);
		state.month = 0;
		render();
		showNotice('签到完成！');
		const cell = $(`[data-day="${TODAY.d}"]`);
		if (cell && !reduceMotion) cell.classList.add('is-pop');
		burstFrom(cell, 36);
		// 簽到後剛好達成累計獎勵時，切到那一個
		const ready = CUM.find((c) => cumStatus(c) === 2);
		if (ready) {
			state.tab = ready.id;
			renderCum();
		}
	}
	function onDay(d) {
		const m = MONTHS[state.month];
		const s = statusOf(m, d);
		if (s === 2) return signToday();
		showToast(s === 3 ? '这一天已完成签到' : s === 1 ? '这一天已过期，无法补签' : '尚未到签到日期');
	}
	function claim() {
		const c = CUM.find((x) => x.id === state.tab);
		const s = cumStatus(c);
		if (!state.login) return showToast('示意：前往「登录」');
		if (s === 1) return showToast(`再连续签到 ${c.signIn - streak()} 天即可领取`);
		if (s !== 2) return;
		state.claimed.add(c.id);
		renderCum();
		showNotice('获得奖励！');
		burstFrom($('[data-gift]'), 70);
	}

	// ---------- 事件 ----------
	$('[data-days]').addEventListener('click', (e) => {
		const b = e.target.closest('[data-day]');
		if (b) onDay(Number(b.dataset.day));
	});
	$('[data-tabs]').addEventListener('click', (e) => {
		const b = e.target.closest('[data-tab]');
		if (!b) return;
		state.tab = Number(b.dataset.tab);
		renderCum();
	});
	$('[data-prev]').addEventListener('click', () => {
		state.month = Math.max(0, state.month - 1);
		renderCalendar();
	});
	$('[data-next]').addEventListener('click', () => {
		state.month = Math.min(MONTHS.length - 1, state.month + 1);
		renderCalendar();
	});
	$('[data-sign]').addEventListener('click', signToday);
	$('[data-claim]').addEventListener('click', claim);
	$$('[data-go]').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-s]').forEach((b) => b.addEventListener('click', () => setScene(b.dataset.s)));

	// ---------- 初始化 ----------
	setScene('can');
})();
