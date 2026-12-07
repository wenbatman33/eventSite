/* event0061 每日轉盤 — 三個方案共用的示意邏輯（靜態稿用假資料，正式版改接 store / API） */
(function () {
	// 各方案在載入本檔前以 window.WHEEL_THEME 指定盤面配色
	const cfg = Object.assign(
		{
			awards: [8, 18, 38, 58, 88, 888, 1888], // 對應 API awardList[].bonus
			sectors: [
				['#fff', '#ddd'],
				['#eee', '#bbb'],
			],
			text: ['#333', '#333'],
			jackpot: null, // 最高獎專屬配色 { fill: [內, 外], text }
			line: 'rgba(0,0,0,.25)',
			duration: 5000,
		},
		window.WHEEL_THEME || {}
	);

	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

	// ---------- 盤面繪製 ----------
	const canvas = $('[data-wheel]');
	const SIZE = 760;
	const seg = (Math.PI * 2) / cfg.awards.length;

	function drawWheel() {
		if (!canvas) return;
		canvas.width = canvas.height = SIZE;
		const ctx = canvas.getContext('2d');
		const R = SIZE / 2;
		const maxAward = Math.max(...cfg.awards);

		cfg.awards.forEach((bonus, i) => {
			// 第 0 格從正上方開始，順時針排列
			const a0 = -Math.PI / 2 + i * seg;
			const isJackpot = cfg.jackpot && bonus === maxAward;
			const fill = isJackpot ? cfg.jackpot.fill : cfg.sectors[i % cfg.sectors.length];

			// 扇形底色（由內到外漸層）
			const g = ctx.createRadialGradient(R, R, R * 0.25, R, R, R);
			g.addColorStop(0, fill[0]);
			g.addColorStop(1, fill[1]);
			ctx.beginPath();
			ctx.moveTo(R, R);
			ctx.arc(R, R, R, a0, a0 + seg);
			ctx.closePath();
			ctx.fillStyle = g;
			ctx.fill();
			ctx.lineWidth = 3;
			ctx.strokeStyle = cfg.line;
			ctx.stroke();

			// 獎金文字（沿切線方向）
			const mid = a0 + seg / 2;
			const text = String(bonus);
			ctx.save();
			ctx.translate(R + Math.cos(mid) * R * 0.7, R + Math.sin(mid) * R * 0.7);
			ctx.rotate(mid + Math.PI / 2);
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillStyle = isJackpot ? cfg.jackpot.text : cfg.text[i % cfg.text.length];
			ctx.font = `900 ${text.length >= 4 ? 62 : 72}px "DIN Alternate","Bahnschrift","Arial Narrow",sans-serif`;
			ctx.fillText(text, 0, 0);
			ctx.font = '700 24px "PingFang SC","Microsoft YaHei",sans-serif';
			ctx.globalAlpha = 0.75;
			ctx.fillText('元', 0, 54);
			ctx.restore();
		});
	}

	// ---------- 燈泡 ----------
	$$('[data-bulbs]').forEach((box) => {
		const n = Number(box.dataset.bulbs) || 24;
		for (let i = 0; i < n; i++) {
			const b = document.createElement('i');
			b.style.setProperty('--a', `${(360 / n) * i}deg`);
			box.appendChild(b);
		}
	});

	// ---------- 狀態（對應 API：isReceive / isReceiveCnt） ----------
	// available = 可抽獎、used = 今日已抽完、locked = 未符合資格
	function setState(state) {
		document.body.dataset.state = state;
		$$('.req[data-req]').forEach((li) => {
			const todo = state === 'locked' && li.dataset.req !== 'days';
			li.classList.toggle('todo', todo);
			li.classList.toggle('done', !todo);
		});
		$$('.demo-bar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === state)));
	}

	// ---------- 提示 ----------
	const toast = document.createElement('div');
	toast.className = 'toast';
	toast.setAttribute('role', 'status');
	document.body.appendChild(toast);
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
	}

	// ---------- 中獎記錄（對應 log API：amount / receiveAt） ----------
	const logs = [
		{ amount: 18, receiveAt: '12-06 09:12' },
		{ amount: 8, receiveAt: '12-05 21:40' },
		{ amount: 58, receiveAt: '12-04 08:03' },
	];
	function renderLogs() {
		$$('[data-log]').forEach((ul) => {
			ul.innerHTML = logs
				.slice(0, 5)
				.map((l) => `<li><span>${l.receiveAt}</span><b class="num">+¥${l.amount}</b></li>`)
				.join('');
		});
	}

	// ---------- 抽獎 ----------
	const modal = $('[data-modal]');
	let spins = 0;
	let spinning = false;

	function spin() {
		const state = document.body.dataset.state;
		if (spinning) return;
		if (state === 'used') return showToast('今日次数已用完，明日 0 点刷新');
		if (state === 'locked') return showToast('请先完成手机及银行卡绑定');

		spinning = true;
		spins += 1;
		document.body.classList.add('is-spinning');
		document.dispatchEvent(new CustomEvent('wheel:spin'));

		// 示意用：隨機抽一格（正式版以 API 回傳的 awardID 決定）
		const index = Math.floor(Math.random() * cfg.awards.length);
		const segDeg = 360 / cfg.awards.length;
		const target = -(360 * 6 * spins) - (index + 0.5) * segDeg;
		const duration = reduceMotion ? 50 : cfg.duration;

		canvas.style.transition = `transform ${duration}ms cubic-bezier(.17,.84,.2,1)`;
		canvas.style.transform = `rotate(${target}deg)`;

		setTimeout(() => {
			spinning = false;
			document.body.classList.remove('is-spinning');
			const amount = cfg.awards[index];
			const d = new Date();
			const pad = (n) => String(n).padStart(2, '0');
			logs.unshift({
				amount,
				receiveAt: `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
			});
			renderLogs();
			setState('used');
			openModal(amount);
		}, duration + 150);
	}

	function openModal(amount) {
		if (!modal) return;
		const el = $('[data-modal-amount]', modal);
		modal.hidden = false;
		document.dispatchEvent(new CustomEvent('wheel:win', { detail: { amount } }));
		$('[data-modal-close]', modal).focus();
		// 金額跳動
		const t0 = performance.now();
		const tick = (t) => {
			const p = reduceMotion ? 1 : Math.min((t - t0) / 700, 1);
			el.textContent = Math.round(amount * (1 - Math.pow(1 - p, 3)));
			if (p < 1) requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	}

	$$('[data-spin]').forEach((b) => b.addEventListener('click', spin));
	$$('[data-modal-close]').forEach((b) => b.addEventListener('click', () => (modal.hidden = true)));
	modal && modal.addEventListener('click', (e) => e.target === modal && (modal.hidden = true));
	document.addEventListener('keydown', (e) => e.key === 'Escape' && modal && (modal.hidden = true));
	$$('.req__btn, [data-fake-link]').forEach((b) =>
		b.addEventListener('click', () => showToast(`示意：前往「${b.dataset.to || b.textContent.trim()}」`))
	);

	// ---------- 倒數到每日 0 點 ----------
	function tickCountdown() {
		const now = new Date();
		const next = new Date(now);
		next.setHours(24, 0, 0, 0);
		const s = Math.floor((next - now) / 1000);
		const pad = (n) => String(n).padStart(2, '0');
		const text = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
		$$('[data-countdown]').forEach((el) => (el.textContent = text));
	}
	setInterval(tickCountdown, 1000);

	// ---------- 示意用狀態切換列 ----------
	const bar = document.createElement('div');
	bar.className = 'demo-bar';
	bar.innerHTML =
		'<span>示意状态</span>' +
		'<button data-s="available">可抽奖</button>' +
		'<button data-s="used">今日已抽</button>' +
		'<button data-s="locked">未符合资格</button>' +
		'<a href="../index.html">← 活动列表</a>';
	document.body.appendChild(bar);
	$$('button', bar).forEach((b) => b.addEventListener('click', () => setState(b.dataset.s)));

	// ---------- 初始化 ----------
	drawWheel();
	// 初始讓指針對準第一格正中央，而不是格線
	if (canvas) canvas.style.transform = `rotate(${-180 / cfg.awards.length}deg)`;
	renderLogs();
	tickCountdown();
	setState('available');
})();
