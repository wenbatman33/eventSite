/* lottery01 進球紅包活動 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的資料來源為 lottery01-store：
 * 賽事卡片 getRedpacketList、資格 getLotteryVerifyData、紀錄 getLotteryLogList、搶紅包 getRedpackResult。
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (v) => String(v).padStart(2, '0');
	const comma = (v) => Math.round(v).toLocaleString('en-US');

	// 示意用賽程（對應 API：homeName / awayName / matchTime / endTime；隊徽 homeLogo / awayLogo 由後台提供，這裡用通用隊徽）
	const MATCHES = [
		{ home: '巴西', away: '德国', time: '2026/06/12 开赛', left: 2 * 3600 + 1125 },
		{ home: '美国', away: '加拿大', time: '2026/06/13 开赛', left: 26 * 3600 + 2040 },
		{ home: '阿根廷', away: '西班牙', time: '2026/06/14 开赛', left: 51 * 3600 + 610 },
	];
	// 示意用的紅包金額與機率（正式版由 API 回傳 bonus；0 代表沒搶到）
	const PRIZES = [
		[0, 16],
		[8, 26],
		[18, 22],
		[38, 16],
		[88, 10],
		[188, 6],
		[388, 3],
		[888, 1],
	];
	const LOG = [
		['2026-06-11 22:47:13', 38],
		['2026-06-11 21:12:05', 8],
		['2026-06-11 03:31:40', 188],
	];
	// 各狀態的文案沿用原頁
	const PHASES = {
		guest: { login: false, ok: false, state: '', btn: '登录检查资格' },
		no: { login: true, ok: false, state: '尚未符合资格', btn: '前往存款' },
		ok: { login: true, ok: true, state: '已达成', btn: '已达成' },
		rain: { login: true, ok: true, state: '已达成', btn: '抢红包' },
	};

	const state = { phase: 'ok', start: Date.now(), rainEnd: 0, log: [], busy: false, bonus: 0 };

	// ---------- 賽事卡片與倒數 ----------
	function renderMatches() {
		const elapsed = Math.floor((Date.now() - state.start) / 1000);
		$('[data-matches]').innerHTML = MATCHES.map((m, i) => {
			const left = Math.max(0, m.left - elapsed);
			const h = Math.floor(left / 3600);
			const mm = Math.floor((left % 3600) / 60);
			const s = left % 60;
			return `<li class="match${i === 0 ? ' is-next' : ''}">
				<div class="match__team"><img src="${IMG}/badge-home.png" alt="" /><b>${m.home}</b></div>
				<div class="match__mid">
					<span class="match__time num">${m.time}</span>
					<small>抢红包活动倒数</small>
					<p class="match__count num"><i>${pad(h)}</i>:<i>${pad(mm)}</i>:<i>${pad(s)}</i></p>
				</div>
				<div class="match__team"><img src="${IMG}/badge-away.png" alt="" /><b>${m.away}</b></div>
			</li>`;
		}).join('');
	}

	// ---------- 紅包雨：紅包從上方落下，點到就搶 ----------
	const rainLayer = $('[data-rain-layer]');
	let rainTimer = null;
	function spawnEnvelope() {
		// 手機螢幕窄：紅包縮小、同時數量減半，避免蓋住內容
		const narrow = innerWidth < 600;
		if (rainLayer.children.length >= (narrow ? 6 : 12)) return;
		const size = narrow ? 44 + Math.random() * 28 : 58 + Math.random() * 46;
		const b = document.createElement('button');
		b.className = 'rain-env';
		b.setAttribute('aria-label', '抢红包');
		b.innerHTML = `<img src="${IMG}/envelope-closed.png" alt="" />`;
		b.style.width = `${size}px`;
		b.style.left = `${Math.random() * Math.max(0, innerWidth - size)}px`;
		b.style.setProperty('--dur', `${3.6 + Math.random() * 2.6}s`);
		b.style.setProperty('--drift', `${Math.round((Math.random() - 0.5) * 120)}px`);
		b.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 40)}deg`);
		b.addEventListener('animationend', (e) => e.target === b && b.remove());
		b.addEventListener('click', () => {
			// 點到落下的紅包：直接進入搖晃、開啟
			openEntrance();
			grab();
		});
		rainLayer.appendChild(b);
	}
	function syncRain(on) {
		// 減少動態時不下雨，保留右下角的入口按鈕
		on = on && !reduceMotion;
		rainLayer.hidden = !on;
		if (on && !rainTimer) {
			spawnEnvelope();
			rainTimer = setInterval(spawnEnvelope, innerWidth < 600 ? 700 : 430);
		} else if (!on && rainTimer) {
			clearInterval(rainTimer);
			rainTimer = null;
			rainLayer.innerHTML = '';
		}
	}

	// ---------- 資格、紀錄、入口 ----------
	function renderRain() {
		const btn = $('[data-rain]');
		const on = state.phase === 'rain' && state.rainEnd > Date.now();
		btn.hidden = !on;
		// 彈窗開著時先停雨，關掉後若紅包雨還沒結束就繼續下
		syncRain(on && modal.hidden);
		if (!on) {
			if (state.phase === 'rain') setPhase('ok');
			return;
		}
		const left = Math.max(0, Math.round((state.rainEnd - Date.now()) / 1000));
		$('[data-rain-left]').textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
	}
	function renderLog() {
		const p = PHASES[state.phase];
		$('[data-rec]').innerHTML = p.login ? state.log.map(([at, bonus]) => `<li><span class="num">${at}</span><b class="num">${comma(bonus)}</b></li>`).join('') : '';
		const empty = $('[data-rec-empty]');
		empty.hidden = p.login && state.log.length > 0;
		empty.textContent = p.login ? '您还没有抢过红包' : '登录后查看记录';
		$('[data-rec-hint]').hidden = !p.login;
	}
	function render() {
		const p = PHASES[state.phase];
		const btn = $('[data-verify]');
		btn.textContent = p.btn;
		btn.disabled = state.phase === 'ok';
		btn.classList.toggle('is-live', state.phase !== 'ok');
		const text = $('[data-state-text]');
		text.textContent = state.phase === 'rain' ? '已达成 · 红包雨进行中' : p.state;
		text.hidden = !p.state;
		text.classList.toggle('is-ok', p.ok);
		$$('[data-tick]').forEach((t) => t.classList.toggle('is-on', p.ok));
		document.body.dataset.state = state.phase;
		$$('.demo-bar [data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === state.phase)));
		renderLog();
		renderRain();
	}
	function setPhase(phase) {
		state.phase = phase;
		// 示意：未符合資格的會員沒有紀錄
		state.log = phase === 'no' || phase === 'guest' ? [] : state.log.length ? state.log : LOG.slice();
		if (phase === 'rain') state.rainEnd = Date.now() + 180 * 1000;
		render();
	}

	// ---------- 提示 ----------
	const toast = $('[data-toast]');
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
	}

	// ---------- 搶紅包：入口 → 搖晃 → 開啟、金額跳動、撒幣一次 ----------
	const modal = $('[data-modal]');
	const env = $('[data-env]');
	const bonusEl = $('[data-bonus]');
	function pickPrize() {
		let r = Math.random() * PRIZES.reduce((s, p) => s + p[1], 0);
		for (const [amount, weight] of PRIZES) if ((r -= weight) < 0) return amount;
		return 0;
	}
	function countUp(to) {
		if (reduceMotion) return (bonusEl.textContent = comma(to));
		const t0 = performance.now();
		const step = (now) => {
			const k = Math.min((now - t0) / 900, 1);
			bonusEl.textContent = comma(to * (1 - Math.pow(1 - k, 3)));
			if (k < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}
	function openEntrance() {
		env.className = 'env is-entrance';
		modal.hidden = false;
		renderRain();
	}
	function endRain() {
		modal.hidden = true;
		state.rainEnd = 0;
		setPhase('ok');
	}
	function grab() {
		if (state.busy || !env.classList.contains('is-entrance')) return;
		state.busy = true;
		state.bonus = pickPrize();
		bonusEl.textContent = '0';
		env.className = 'env is-closed';
		setTimeout(
			() => {
				state.busy = false;
				if (!state.bonus) {
					// 沒搶到：沿用原頁的提示文案
					endRain();
					return showToast('可惜~差点就抢到了！ 再接再历，下一次进球再努力');
				}
				env.className = 'env is-opened';
				countUp(state.bonus);
				const d = new Date();
				state.log.unshift([`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`, state.bonus]);
				if (window.CoinFx) {
					const b = env.getBoundingClientRect();
					const big = state.bonus >= 188;
					window.CoinFx.burst({ x: b.left + b.width / 2, y: b.top + b.height * 0.4, count: big ? 90 : 46, power: big ? 1200 : 900, front: true });
				}
			},
			reduceMotion ? 0 : 1300
		);
	}

	// ---------- 事件 ----------
	$('[data-verify]').addEventListener('click', () => {
		if (state.phase === 'guest') return showToast('示意：前往「登录」，登录后回到本活动检查资格');
		if (state.phase === 'no') return showToast('示意：前往「存款」');
		if (state.phase === 'rain') openEntrance();
	});
	$('[data-rain]').addEventListener('click', openEntrance);
	$$('[data-grab]').forEach((b) => b.addEventListener('click', grab));
	$('[data-leave]').addEventListener('click', () => env.classList.add('is-leaving'));
	$('[data-leave-no]').addEventListener('click', () => env.classList.remove('is-leaving'));
	$('[data-leave-yes]').addEventListener('click', () => {
		modal.hidden = true;
		renderRain();
	});
	$('[data-close]').addEventListener('click', endRain);
	$('[data-schedule]').addEventListener('click', () => showToast('示意：前往世界杯专区「完整赛程」'));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-phase]').forEach((b) => b.addEventListener('click', () => setPhase(b.dataset.phase)));
	setInterval(() => {
		renderMatches();
		renderRain();
	}, 1000);

	// ---------- 初始化 ----------
	renderMatches();
	setPhase('ok');
})();
