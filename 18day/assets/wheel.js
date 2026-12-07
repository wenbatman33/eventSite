/* 18day 新利會員日轉盤 — 三個版本共用的示意邏輯（靜態稿用假資料，正式版改接 getEventEvent0001 / postEventEvent0001） */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	const W = Object.assign({ sectors: [['#a11', '#600'], ['#fc6', '#c80']], text: ['#ffe9b0', '#5a1a08'], line: '#f3cf7a' }, CFG.wheel || {});

	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (n) => String(n).padStart(2, '0');

	// 轉盤 8 格，從正上方起順時針（與原頁相同的排列）
	const SLOTS = [
		{ key: 'cash', name: '礼金', img: 'prize-cash' },
		{ key: 'gourd', name: '周大福福禄双全', img: 'prize-gourd' },
		{ key: 'cash', name: '礼金', img: 'prize-cash' },
		{ key: 'necklace', name: '周大福金条项链', img: 'prize-necklace' },
		{ key: 'cash', name: '礼金', img: 'prize-cash' },
		{ key: 'brick', name: '周大福传承金砖', img: 'prize-brick' },
		{ key: 'cash', name: '礼金', img: 'prize-cash' },
		{ key: 'ingot', name: '周大福金元宝', img: 'prize-ingot' },
	];
	// 累計存款金額對應的抽獎次數
	const LADDER = [
		[1000, 1],
		[10000, 3],
		[100000, 5],
		[1000000, 10],
	];
	const MEMBER_DAYS = [8, 18, 28];

	// ---------- 示意資料（對應 API：list / lotteryTimes） ----------
	const SCENES = {
		guest: { login: false, memberDay: true, deposit: 0, times: 0, records: [] },
		ready: {
			login: true,
			memberDay: true,
			deposit: 12500,
			times: 3,
			records: [
				['2026-11-28', '礼金18.88'],
				['2026-11-28', '礼金8.88'],
				['2026-11-18', '周大福金元宝'],
				['2026-11-18', '礼金88.88'],
				['2026-11-08', '礼金18.88'],
				['2026-10-28', '礼金8.88'],
				['2026-10-28', '礼金188.88'],
				['2026-10-18', '礼金18.88'],
				['2026-10-08', '礼金8.88'],
				['2026-09-28', '周大福金条项链'],
				['2026-09-28', '礼金18.88'],
				['2026-09-18', '礼金8.88'],
			],
		},
		empty: {
			login: true,
			memberDay: true,
			deposit: 128000,
			times: 0,
			records: [
				['2026-12-08', '礼金88.88'],
				['2026-12-08', '周大福福禄双全'],
				['2026-12-08', '礼金18.88'],
				['2026-12-08', '礼金8.88'],
				['2026-12-08', '礼金188.88'],
			],
		},
		wait: { login: true, memberDay: false, deposit: 4200, times: 0, records: [['2026-11-28', '礼金18.88']] },
	};
	let scene = 'ready';
	let st = {};
	let page = 0;

	const money = (v) => '¥' + Number(v).toLocaleString('en-US');
	const timesOf = (deposit) => LADDER.reduce((n, [need, t]) => (deposit >= need ? t : n), 0);

	// ---------- 盤面繪製：扇形底色、獎品圖與名稱都由程式畫，圖只負責外框 ----------
	const canvas = $('[data-wheel]');
	const SIZE = 820;
	const seg = (Math.PI * 2) / SLOTS.length;
	const art = {};

	function drawWheel() {
		if (!canvas) return;
		canvas.width = canvas.height = SIZE;
		const ctx = canvas.getContext('2d');
		const R = SIZE / 2;
		SLOTS.forEach((slot, i) => {
			const a0 = -Math.PI / 2 + i * seg;
			const fill = W.sectors[i % 2];
			const g = ctx.createRadialGradient(R, R, R * 0.2, R, R, R);
			g.addColorStop(0, fill[0]);
			g.addColorStop(1, fill[1]);
			ctx.beginPath();
			ctx.moveTo(R, R);
			ctx.arc(R, R, R, a0, a0 + seg);
			ctx.closePath();
			ctx.fillStyle = g;
			ctx.fill();
			ctx.lineWidth = 3;
			ctx.strokeStyle = W.line;
			ctx.stroke();

			const mid = a0 + seg / 2;
			ctx.save();
			ctx.translate(R, R);
			ctx.rotate(mid + Math.PI / 2);
			// 獎品名稱（靠外圈，沿切線方向）
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillStyle = W.text[i % 2];
			ctx.font = `800 ${slot.name.length > 4 ? 30 : 40}px "PingFang SC","Microsoft YaHei",sans-serif`;
			ctx.fillText(slot.name, 0, -R * 0.84);
			// 獎品圖
			const img = art[slot.img];
			if (img) {
				const s = R * 0.36;
				ctx.shadowColor = 'rgba(0,0,0,.35)';
				ctx.shadowBlur = 12;
				ctx.shadowOffsetY = 6;
				ctx.drawImage(img, -s / 2, -R * 0.74, s, s);
			}
			ctx.restore();
		});
	}
	[...new Set(SLOTS.map((s) => s.img))].forEach((name) => {
		const img = new Image();
		img.onload = () => ((art[name] = img), drawWheel());
		img.src = `${IMG}/${name}.png`;
	});

	// ---------- 會員日日期牌與倒數 ----------
	function nextMemberDay(now) {
		// 回傳下一個會員日的日期（今天是會員日就回今天）
		for (let add = 0; add < 3; add++) {
			for (const d of MEMBER_DAYS) {
				const t = new Date(now.getFullYear(), now.getMonth() + add, d);
				if (t.getMonth() === (now.getMonth() + add) % 12 && t >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) return t;
			}
		}
	}
	function renderDays() {
		const now = new Date();
		// 示意：「可抽獎 / 次數用完 / 未登錄」視為今天就是會員日
		const target = st.memberDay ? new Date(now.getFullYear(), now.getMonth(), now.getDate()) : nextMemberDay(new Date(now.getTime() + 864e5));
		const day = st.memberDay ? MEMBER_DAYS.reduce((a, b) => (Math.abs(b - now.getDate()) < Math.abs(a - now.getDate()) ? b : a)) : target.getDate();
		$$('[data-day]').forEach((li) => li.classList.toggle('is-on', Number(li.dataset.day) === day));
		const el = $('[data-next]');
		if (st.memberDay) {
			el.innerHTML = '今天是<b>新利会员日</b>，转盘已开启';
		} else {
			const s = Math.max(0, Math.floor((target - now) / 1000));
			el.innerHTML = `距离下个会员日（${target.getMonth() + 1}月${target.getDate()}号）还有 <b class="num">${Math.floor(s / 86400)}</b> 天 <b class="num">${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}</b>`;
		}
	}

	// ---------- 抽獎次數階梯 ----------
	function renderLadder() {
		const times = timesOf(st.deposit);
		$('[data-ladder]').innerHTML = LADDER.map(([need, t]) => `<li class="${st.deposit >= need ? 'is-on' : ''}"><b>${t}<small>次</small></b><span>${money(need)}</span></li>`).join('');
		// 進度條以對數刻度呈現，四個門檻等距
		const p = st.login ? Math.min(Math.max((Math.log10(Math.max(st.deposit, 1)) - 3) / 3, 0), 1) : 0;
		$('[data-ladder-bar]').style.width = `${p * 100}%`;
		$('[data-mine]').innerHTML = st.login ? `本期累计存款 <b class="num">${money(st.deposit)}</b>　可抽 <b class="num">${times}</b> 次` : '登入后查看本期累计存款';
		const next = LADDER.find(([need]) => st.deposit < need);
		$('[data-ladder-tip]').innerHTML = !st.login ? '累计存款越高，会员日可抽次数越多' : next ? `再存 <b class="num">${money(next[0] - st.deposit)}</b> 即可升级为 <b class="num">${next[1]}</b> 次` : '已达最高档，每个会员日可抽 <b class="num">10</b> 次';
	}

	// ---------- 記錄（每頁 10 筆） ----------
	function renderRecords() {
		const list = st.records;
		const pagesN = Math.ceil(list.length / 10);
		page = Math.min(page, Math.max(pagesN - 1, 0));
		$('[data-rec]').innerHTML = list
			.slice(page * 10, page * 10 + 10)
			.map(([date, prize]) => `<li><span class="num">${date}</span><b>${prize}</b></li>`)
			.join('');
		const empty = $('[data-rec-empty]');
		empty.hidden = list.length > 0;
		empty.innerHTML = st.login ? '无抽奖记录' : '<p>请立即登录开始抽奖</p><button class="cta" data-login>立即登录</button>';
		$('[data-pages]').innerHTML = pagesN > 1 ? Array.from({ length: pagesN }, (_, i) => `<li><button class="${i === page ? 'is-on' : ''}" data-page="${i}">${i + 1}</button></li>`).join('') : '';
	}

	function renderStatus() {
		const cta = $('[data-cta]');
		const status = $('[data-status]');
		const live = st.login && st.memberDay && st.times > 0;
		cta.classList.toggle('is-live', live);
		cta.classList.toggle('is-off', st.login && !live);
		if (!st.login) {
			status.innerHTML = '登入后开始抽奖';
			cta.textContent = '立即登录';
		} else if (!st.memberDay) {
			status.innerHTML = '今天不是会员日，转盘尚未开启';
			cta.textContent = '敬请期待';
		} else {
			status.innerHTML = `今日剩余抽奖次数: <b class="num">${st.times}</b>次`;
			cta.textContent = st.times > 0 ? '立即抽奖' : '次数已用完';
		}
		document.body.dataset.state = scene;
	}

	function setScene(name) {
		scene = name;
		st = JSON.parse(JSON.stringify(SCENES[name]));
		page = 0;
		renderDays();
		renderLadder();
		renderRecords();
		renderStatus();
		$$('.demo-bar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === name)));
	}

	// ---------- 提示與彈窗 ----------
	const toast = $('[data-toast]');
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
	}
	const modal = $('[data-modal]');
	let onOk = null;
	function openModal({ title, amount = '', note = '', ok = '', art = 'prize-gift', then = null }) {
		$('[data-modal-title]').textContent = title;
		$('[data-modal-amount]').textContent = amount;
		$('[data-modal-amount]').hidden = !amount;
		$('[data-modal-note]').textContent = note;
		$('[data-modal-note]').hidden = !note;
		$('[data-modal-art]').src = `${IMG}/${art}.png`;
		const okBtn = $('[data-modal-ok]');
		okBtn.hidden = !ok;
		okBtn.textContent = ok;
		onOk = then;
		modal.hidden = false;
		(ok ? okBtn : $('[data-modal-close]')).focus();
	}
	const closeModal = () => (modal.hidden = true);

	// ---------- 抽獎流程：確認 → 轉動 → 結果 ----------
	let spinning = false;
	let turns = 0;
	function tryStart() {
		if (spinning) return;
		if (!st.login) return openModal({ title: '登入后开始抽奖', ok: '立即登录', then: () => showToast('示意：前往「登录」') });
		if (!st.memberDay) return openModal({ title: '转盘尚未开启', note: '每月8号、18号、28号为新利会员日', art: 'icon-calendar' });
		if (st.times < 1) return openModal({ title: '抽奖机会已用完', note: '累计存款越高，下个会员日可抽次数越多', art: 'icon-deposit' });
		openModal({ title: '确认抽奖', note: `您有 ${st.times} 次抽奖机会，是否抽奖？`, ok: '确认', art: 'icon-wheel', then: spin });
	}

	function spin() {
		if (spinning || st.times < 1) return;
		spinning = true;
		turns += 1;
		document.body.classList.add('is-spinning');
		// 示意用：隨機決定結果，多數是禮金（正式版以 API 回傳的 result 為準）
		const r = Math.random();
		const index = r < 0.8 ? [0, 2, 4, 6][Math.floor(Math.random() * 4)] : [1, 3, 5, 7][Math.floor(Math.random() * 4)];
		const slot = SLOTS[index];
		const result = slot.key === 'cash' ? `礼金${['8.88', '18.88', '88.88', '188.88'][Math.floor(Math.random() * 4)]}` : slot.name;
		const segDeg = 360 / SLOTS.length;
		const duration = reduceMotion ? 60 : 5200;
		canvas.style.transition = `transform ${duration}ms cubic-bezier(.17,.84,.2,1)`;
		canvas.style.transform = `rotate(${-(360 * 6 * turns) - (index + 0.5) * segDeg}deg)`;

		setTimeout(() => {
			spinning = false;
			document.body.classList.remove('is-spinning');
			st.times -= 1;
			const d = new Date();
			st.records.unshift([`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, result]);
			page = 0;
			renderRecords();
			renderStatus();
			openModal({
				title: '恭喜中奖',
				amount: result,
				note: slot.key === 'cash' ? '礼金将在2小时内派发至会员钱包' : '7个工作内将由VIP专员联络邮寄',
				ok: st.times > 0 ? '再抽一次' : '',
				art: slot.img,
				then: spin,
			});
			// 撒幣畫在彈窗卡片後方
			if (window.CoinFx) window.CoinFx.burst({ y: innerHeight * 0.55, count: slot.key === 'cash' ? 46 : 80, power: 1100, front: true });
		}, duration + 160);
	}

	// ---------- 事件 ----------
	$$('[data-spin]').forEach((b) => b.addEventListener('click', tryStart));
	$('[data-modal-close]').addEventListener('click', closeModal);
	$('[data-modal-ok]').addEventListener('click', () => {
		closeModal();
		if (onOk) onOk();
	});
	modal.addEventListener('click', (e) => e.target === modal && closeModal());
	document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());
	document.addEventListener('click', (e) => {
		const p = e.target.closest('[data-page]');
		if (p) {
			page = Number(p.dataset.page);
			renderRecords();
		}
		if (e.target.closest('[data-login]')) showToast('示意：前往「登录」');
	});
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar button').forEach((b) => b.addEventListener('click', () => setScene(b.dataset.s)));
	setInterval(renderDays, 1000);

	// ---------- 初始化 ----------
	drawWheel();
	// 初始讓指針對準第一格正中央
	canvas.style.transform = `rotate(${-180 / SLOTS.length}deg)`;
	setScene('ready');
})();
