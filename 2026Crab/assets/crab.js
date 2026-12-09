/* 2026Crab 深秋賞蟹 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的領取流程為 postApplyPromotion → postPromotionReceived → getPromotionBonusSetting，
 * 領取鈕狀態依活動時間（10.10 ~ 10.17）、登入狀態與是否已領取決定。
 */
(function () {
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

	// 示意用的禮金金額與機率（正式版由 API 回傳 bonus）
	const PRIZES = [
		[18, 30],
		[28, 24],
		[58, 18],
		[88, 12],
		[188, 8],
		[288, 5],
		[888, 2],
		[8888, 1],
	];
	// 各狀態的按鈕文案沿用原頁
	const PHASES = {
		soon: { label: '活动尚未开始', disabled: true, hint: '『中秋好礼二』须于 10.10 后前往本页面领取', timer: '距开放领取', offset: 2 * 86400 + 5 * 3600 + 1260 },
		guest: { label: '登入会员领彩金', disabled: false, hint: '登入会员后即可随机领取中秋礼金一份', timer: '距领取截止', offset: 5 * 86400 + 9 * 3600 + 2520 },
		ready: { label: '我要领取彩金', disabled: false, hint: '最晚需要于 10.17 前领取完成，否则视同放弃', timer: '距领取截止', offset: 5 * 86400 + 9 * 3600 + 2520 },
		done: { label: '已领取彩金', disabled: true, hint: '领取之『现金券』奖励，完成任意产品20倍流水可转至中心钱包', timer: '', offset: 0 },
	};

	const state = { phase: 'ready', bonus: 0, deadline: 0, busy: false };
	const comma = (v) => Math.round(v).toLocaleString('en-US');
	const pad = (v) => String(v).padStart(2, '0');

	function pickPrize() {
		const total = PRIZES.reduce((s, p) => s + p[1], 0);
		let r = Math.random() * total;
		for (const [amount, weight] of PRIZES) {
			r -= weight;
			if (r < 0) return amount;
		}
		return PRIZES[0][0];
	}

	// ---------- 畫面更新 ----------
	const btn = $('[data-claim]');
	const art = $('[data-claim-art]');
	function renderTimer() {
		const p = PHASES[state.phase];
		const el = $('[data-timer]');
		if (state.phase === 'done') {
			el.innerHTML = `<span>已领取中秋礼金</span><b class="num timer__won">${comma(state.bonus)}</b>`;
			return;
		}
		const left = Math.max(0, Math.round((state.deadline - Date.now()) / 1000));
		const d = Math.floor(left / 86400);
		const h = Math.floor((left % 86400) / 3600);
		const m = Math.floor((left % 3600) / 60);
		const s = left % 60;
		el.innerHTML = `<span>${p.timer}</span><b class="num"><i>${d}</i>天<i>${pad(h)}</i>:<i>${pad(m)}</i>:<i>${pad(s)}</i></b>`;
	}
	function render() {
		const p = PHASES[state.phase];
		btn.textContent = p.label;
		btn.disabled = p.disabled;
		btn.classList.toggle('is-live', !p.disabled);
		art.disabled = p.disabled;
		art.classList.toggle('is-live', state.phase === 'ready');
		art.classList.toggle('is-done', state.phase === 'done');
		$('[data-claim-hint]').textContent = p.hint;
		$$('.demo-bar [data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === state.phase)));
		renderTimer();
	}
	function setPhase(phase) {
		state.phase = phase;
		state.deadline = Date.now() + PHASES[phase].offset * 1000;
		if (phase === 'done' && !state.bonus) state.bonus = 88;
		if (phase !== 'done') state.bonus = 0;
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

	// ---------- 領取：紅包先搖晃、再開啟、金額跳動、撒幣一次 ----------
	const modal = $('[data-modal]');
	const env = $('[data-env]');
	const bonusEl = $('[data-bonus]');
	function countUp(to) {
		if (reduceMotion) return (bonusEl.textContent = comma(to));
		const t0 = performance.now();
		const dur = 900;
		const step = (now) => {
			const k = Math.min((now - t0) / dur, 1);
			bonusEl.textContent = comma(to * (1 - Math.pow(1 - k, 3)));
			if (k < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}
	function claim() {
		if (state.busy || PHASES[state.phase].disabled) return;
		if (state.phase === 'guest') return showToast('示意：前往登入页，登入后回到本活动');
		state.busy = true;
		state.bonus = pickPrize();
		bonusEl.textContent = '0';
		env.className = 'env is-closed';
		modal.hidden = false;
		setTimeout(
			() => {
				env.className = 'env is-opened';
				countUp(state.bonus);
				if (window.CoinFx) {
					const b = env.getBoundingClientRect();
					const big = state.bonus >= 888;
					window.CoinFx.burst({ x: b.left + b.width / 2, y: b.top + b.height * 0.4, count: big ? 90 : 46, power: big ? 1200 : 900, front: true });
				}
				state.busy = false;
			},
			reduceMotion ? 0 : 1300
		);
	}
	function closeModal() {
		modal.hidden = true;
		state.phase = 'done';
		render();
	}

	// ---------- 事件 ----------
	btn.addEventListener('click', claim);
	art.addEventListener('click', claim);
	$('[data-close]').addEventListener('click', closeModal);
	$('[data-view]').addEventListener('click', () => {
		closeModal();
		showToast('示意：前往「我的现金券」');
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !modal.hidden && !state.busy) closeModal();
	});
	$('[data-service]').addEventListener('click', () => showToast('示意：开启在线客服'));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-phase]').forEach((b) => b.addEventListener('click', () => setPhase(b.dataset.phase)));
	setInterval(renderTimer, 1000);

	// ---------- 初始化 ----------
	setPhase('ready');
})();
