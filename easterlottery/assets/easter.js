/* easterlottery 復活節彩蛋活動 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的活動狀態來自 lottery03-store（WebSocket 推送的場次狀態），
 * 砸蛋為 postApply，回傳三顆蛋各自的 reward 與被選中的那顆。
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (v) => String(v).padStart(2, '0');
	const comma = (v) => Math.round(v).toLocaleString('en-US');

	// 示意用的獎金與機率（正式版由 API 回傳）
	const PRIZES = [
		[5, 30],
		[18, 24],
		[58, 18],
		[188, 12],
		[588, 8],
		[1888, 5],
		[5555, 2],
		[55555, 1],
	];
	// 各狀態：left 為距下一階段的秒數，bet 為本場累計投注
	const PHASES = {
		soon: { state: '活动即将开始', at: 'bet', timer: '距本场开始', left: 14 * 60 + 26, bet: 0, cta: '活动即将开始', off: true, hint: '活动期间每两小时进行一场，自偶数整点开始' },
		bet: { state: '活动进行中', at: 'bet', timer: '距投注截止', left: 17 * 60 + 42, bet: 420, cta: '前往投注', off: false, hint: '活动开始后 30 分钟内累计投注满 1000 即可获得抽选资格' },
		wait: { state: '活动进行中', at: 'wait', timer: '距砸彩蛋开启', left: 11 * 60 + 8, bet: 1260, cta: '已达标 · 等待抽奖', off: true, hint: '系统将自动从达标玩家中抽出幸运玩家，被抽中才会出现彩蛋' },
		smash: { state: '点击砸彩蛋！', at: 'smash', timer: '距本场结束', left: 7 * 60 + 35, bet: 1260, cta: '点击砸彩蛋！', off: false, hint: '若被抽中但不在线，将以站内信的方式进行抽奖，有效期为2天' },
	};
	const ORDER = ['bet', 'wait', 'smash', 'end'];
	const state = { phase: 'smash', until: 0, busy: false, done: false };

	// 本場時間：以目前時間往前找最近的偶數整點（示意）
	function roundHour() {
		const h = new Date().getHours();
		const base = h - (h % 2);
		return state.phase === 'soon' ? (base + 2) % 24 : base;
	}
	function renderTimes() {
		const h = roundHour();
		$('[data-t-start]').textContent = `${pad(h)}:00`;
		$('[data-t-close]').textContent = `${pad(h)}:30`;
		$('[data-t-smash]').textContent = `${pad(h)}:50`;
		$('[data-t-end]').textContent = `${pad((h + 1) % 24)}:00`;
	}
	function renderTimer() {
		const p = PHASES[state.phase];
		const left = Math.max(0, Math.round((state.until - Date.now()) / 1000));
		$('[data-timer]').innerHTML = `<span>${p.timer}</span><b class="num"><i>${pad(Math.floor(left / 60))}</i>:<i>${pad(left % 60)}</i></b>`;
	}
	function render() {
		const p = PHASES[state.phase];
		const live = state.phase === 'smash' && !state.done;
		$('[data-state-text]').textContent = state.done ? '本场已砸过彩蛋' : p.state;
		$('[data-state-text]').classList.toggle('is-live', live);
		const at = ORDER.indexOf(p.at);
		$$('[data-phases] li').forEach((li, i) => {
			li.classList.toggle('is-done', state.phase !== 'soon' && i < at);
			li.classList.toggle('is-on', state.phase !== 'soon' && i === at);
		});
		const pct = Math.min(p.bet / 1000, 1);
		$('[data-bet-bar]').style.width = `${pct * 100}%`;
		$('[data-bet-text]').innerHTML = `本场累计投注 <b class="num">${comma(p.bet)}</b> / 1,000${pct >= 1 ? '<em>已达标</em>' : ''}`;
		const cta = $('[data-cta]');
		cta.textContent = state.done ? '已砸彩蛋' : p.cta;
		cta.disabled = p.off || state.done;
		cta.classList.toggle('is-live', !cta.disabled);
		$('[data-hint]').textContent = p.hint;
		$('[data-nest]').classList.toggle('is-live', live);
		$$('[data-open]').forEach((b) => (b.disabled = !live));
		document.body.dataset.state = state.phase;
		$$('.demo-bar [data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === state.phase)));
		renderTimes();
		renderTimer();
	}
	function setPhase(phase) {
		state.phase = phase;
		state.done = false;
		state.until = Date.now() + PHASES[phase].left * 1000;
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

	// ---------- 砸彩蛋：選一顆 → 搖晃 → 三顆同時破開、撒幣一次 ----------
	const modal = $('[data-modal]');
	const box = $('[data-smash]');
	const eggsEl = $('[data-eggs]');
	function pickPrize() {
		let r = Math.random() * PRIZES.reduce((s, p) => s + p[1], 0);
		for (const [amount, weight] of PRIZES) if ((r -= weight) < 0) return amount;
		return PRIZES[0][0];
	}
	function openSmash() {
		if (state.phase !== 'smash' || state.done) return;
		box.className = 'smash';
		eggsEl.innerHTML = [0, 1, 2].map((i) => `<li><button data-egg="${i}" aria-label="第 ${i + 1} 个彩蛋"><img src="${IMG}/egg.png" alt="" /></button></li>`).join('');
		modal.hidden = false;
	}
	function smash(index) {
		if (state.busy) return;
		state.busy = true;
		const rewards = [pickPrize(), pickPrize(), pickPrize()];
		$$('[data-egg]', eggsEl)[index].classList.add('is-shaking');
		setTimeout(
			() => {
				eggsEl.innerHTML = rewards
					.map((reward, i) => `<li class="${i === index ? 'is-mine' : 'is-other'}"><img src="${IMG}/egg-broken.png" alt="" /><small>${i === index ? '获得' : ''}</small><p><b class="num">${comma(reward)}</b>奖金</p></li>`)
					.join('');
				box.className = 'smash is-broken';
				state.busy = false;
				state.done = true;
				if (window.CoinFx) {
					const b = eggsEl.children[index].getBoundingClientRect();
					const big = rewards[index] >= 588;
					window.CoinFx.burst({ x: b.left + b.width / 2, y: b.top + b.height * 0.4, count: big ? 90 : 46, power: big ? 1200 : 900, front: true });
				}
			},
			reduceMotion ? 0 : 1100
		);
	}

	// ---------- 事件 ----------
	$('[data-cta]').addEventListener('click', () => {
		if (state.phase === 'bet') return showToast('示意：前往游戏大厅投注');
		openSmash();
	});
	$$('[data-open]').forEach((b) => b.addEventListener('click', openSmash));
	eggsEl.addEventListener('click', (e) => {
		const b = e.target.closest('[data-egg]');
		if (b) smash(Number(b.dataset.egg));
	});
	$('[data-confirm]').addEventListener('click', () => {
		modal.hidden = true;
		render();
	});
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-phase]').forEach((b) => b.addEventListener('click', () => setPhase(b.dataset.phase)));
	setInterval(renderTimer, 1000);

	// ---------- 初始化 ----------
	setPhase('smash');
})();
