/* jilifreespin JILI 免費旋轉 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版改接 getEvent0068（awardList / awardID / playNum / jiliFreeSpin / jiliFreeSpinExpireAt）、
 * postReceive 與 getEvent0068Log。
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	const W = Object.assign({ sectors: [['#a11', '#600'], ['#fc6', '#c80']], text: ['#ffe9b0', '#5a1a08'], line: '#f3cf7a' }, CFG.wheel || {});

	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (n) => String(n).padStart(2, '0');

	// 示意用獎項表（對應 API：awardList[].awardID / awardName），盤面與獎項表都由它繪製
	const SPINS = [5, 10, 15, 20, 30, 50, 80, 100];
	const AWARDS = SPINS.map((n, i) => ({ awardID: i + 1, awardName: `${n}次免费旋转`, spins: n, img: n <= 15 ? 'prize-s' : n <= 50 ? 'prize-m' : 'prize-l' }));
	// 示意用中獎機率：次數越多越難中
	const WEIGHTS = [30, 24, 16, 12, 8, 5, 3, 2];

	// ---------- 示意資料 ----------
	const SCENES = {
		guest: { login: false, playNum: 0, free: 0, expire: '', log: [] },
		ready: {
			login: true,
			playNum: 2,
			free: 15,
			expire: '2026-12-16 23:59:59',
			log: [
				[2, '10次免费旋转', '2026-12-08 21:14:06'],
				[1, '5次免费旋转', '2026-12-06 13:02:41'],
				[4, '20次免费旋转', '2026-12-01 19:47:12'],
			],
		},
		empty: {
			login: true,
			playNum: 0,
			free: 30,
			expire: '2026-12-16 23:59:59',
			log: [
				[5, '30次免费旋转', '2026-12-09 10:21:55'],
				[2, '10次免费旋转', '2026-12-08 21:14:06'],
			],
		},
		none: { login: true, playNum: 0, free: 0, expire: '', log: [] },
	};
	let scene = 'ready';
	let st = {};

	// ---------- 盤面繪製：扇形底色、獎品圖與名稱都由程式畫，圖只負責外框 ----------
	const canvas = $('[data-wheel]');
	const SIZE = 820;
	const seg = (Math.PI * 2) / AWARDS.length;
	const art = {};
	function drawWheel() {
		canvas.width = canvas.height = SIZE;
		const ctx = canvas.getContext('2d');
		const R = SIZE / 2;
		AWARDS.forEach((award, i) => {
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

			ctx.save();
			ctx.translate(R, R);
			ctx.rotate(a0 + seg / 2 + Math.PI / 2);
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillStyle = W.text[i % 2];
			// 次數大字、單位小字（靠外圈，沿切線方向）
			ctx.font = '900 62px "DIN Alternate","Arial Narrow",sans-serif';
			ctx.fillText(String(award.spins), 0, -R * 0.85);
			ctx.font = '800 30px "PingFang SC","Microsoft YaHei",sans-serif';
			ctx.fillText('次免费旋转', 0, -R * 0.73);
			const img = art[award.img];
			if (img) {
				// 獎品圖縮小並靠外，避免擠到中央按鈕
				const s = R * 0.22;
				ctx.shadowColor = 'rgba(0,0,0,.35)';
				ctx.shadowBlur = 12;
				ctx.shadowOffsetY = 6;
				ctx.drawImage(img, -s / 2, -R * 0.67, s, s);
			}
			ctx.restore();
		});
	}
	[...new Set(AWARDS.map((a) => a.img))].forEach((name) => {
		const img = new Image();
		img.onload = () => ((art[name] = img), drawWheel());
		img.src = `${IMG}/${name}.png`;
	});

	// ---------- 畫面更新 ----------
	function renderAwards() {
		$('[data-awards]').innerHTML = AWARDS.map((a) => `<li><img src="${IMG}/${a.img}.png" alt="" /><small>奖项 <i class="num">${a.awardID}</i></small><b>${a.awardName}</b></li>`).join('');
	}
	function renderLog() {
		$('[data-rec]').innerHTML = st.log.map(([id, name, at]) => `<li><span class="num">${id}</span><b>${name}</b><span class="num">${at}</span></li>`).join('');
		const empty = $('[data-rec-empty]');
		empty.hidden = st.log.length > 0;
		empty.innerHTML = st.login ? '暂无奖励记录' : '<p>登录后查看奖励记录</p><button class="cta" data-login>立即登录</button>';
	}
	function renderStatus() {
		const cta = $('[data-cta]');
		const live = st.login && st.playNum > 0;
		cta.classList.toggle('is-live', live || !st.login);
		cta.classList.toggle('is-off', st.login && !live);
		cta.textContent = st.login ? '开始抽奖' : '立即登录';
		$('[data-status]').textContent = !st.login ? '登录后开始抽奖' : live ? '点击“开始抽奖”按钮' : '单笔存款≥300，即可获得一次抽奖机会';
		$('[data-play]').textContent = st.playNum;
		$('[data-free]').textContent = st.free;
		$('[data-expire]').textContent = st.free > 0 && st.expire ? `使用期限 ${st.expire}` : '';
		const play = $('[data-play-now]');
		play.disabled = st.free <= 0;
		play.classList.toggle('is-live', st.free > 0 && !live);
		// 沒有抽獎次數時輪盤變暗
		document.body.dataset.state = live ? 'ready' : st.login ? 'off' : 'guest';
		$$('.demo-bar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === scene)));
	}
	function setScene(name) {
		scene = name;
		st = JSON.parse(JSON.stringify(SCENES[name]));
		renderLog();
		renderStatus();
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
	function openModal({ title, sub = '', amount = '', note = '', ok = '', art: pic = 'prize-m', then = null }) {
		$('[data-modal-title]').textContent = title;
		for (const [key, value] of Object.entries({ sub, amount, note })) {
			const el = $(`[data-modal-${key}]`);
			el.textContent = value;
			el.hidden = !value;
		}
		$('[data-modal-art]').src = `${IMG}/${pic}.png`;
		const okBtn = $('[data-modal-ok]');
		okBtn.hidden = !ok;
		okBtn.textContent = ok;
		onOk = then;
		modal.hidden = false;
		(ok ? okBtn : $('[data-modal-close]')).focus();
	}
	const closeModal = () => (modal.hidden = true);
	const playNow = () => showToast('示意：打开 JILI 老虎机游戏列表');

	// ---------- 抽獎流程：轉動 → 結果 ----------
	let spinning = false;
	let turns = 0;
	function pickIndex() {
		let r = Math.random() * WEIGHTS.reduce((a, b) => a + b, 0);
		return WEIGHTS.findIndex((w) => (r -= w) < 0);
	}
	function tryStart() {
		if (spinning) return;
		if (!st.login) return openModal({ title: '登录后开始抽奖', ok: '立即登录', art: 'icon-wheel', then: () => showToast('示意：前往「登录」') });
		if (st.playNum < 1) return openModal({ title: '暂无抽奖次数', note: '单笔存款≥300，就获得一次转轮盘机会', ok: '立即存款', art: 'icon-deposit', then: () => showToast('示意：前往「存款」') });
		spin();
	}
	function spin() {
		if (spinning || st.playNum < 1) return;
		spinning = true;
		turns += 1;
		document.body.classList.add('is-spinning');
		// 示意用：隨機決定結果（正式版以 API 回傳的 awardID 為準）
		const index = pickIndex();
		const award = AWARDS[index];
		const segDeg = 360 / AWARDS.length;
		const duration = reduceMotion ? 60 : 4200;
		canvas.style.transition = `transform ${duration}ms cubic-bezier(.17,.84,.2,1)`;
		canvas.style.transform = `rotate(${-(360 * 6 * turns) - (index + 0.5) * segDeg}deg)`;

		setTimeout(() => {
			spinning = false;
			document.body.classList.remove('is-spinning');
			st.playNum -= 1;
			st.free += award.spins;
			if (!st.expire) st.expire = '2026-12-16 23:59:59';
			const d = new Date();
			st.log.unshift([award.awardID, award.awardName, `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`]);
			renderLog();
			renderStatus();
			openModal({ title: '恭喜', sub: '领取奖金', amount: award.awardName, note: '中奖奖金为现金，提款前需完成奖金1倍投注额。', ok: '立即玩', art: award.img, then: playNow });
			// 撒幣畫在彈窗卡片後方
			if (window.CoinFx) window.CoinFx.burst({ y: innerHeight * 0.55, count: award.spins >= 50 ? 84 : 46, power: 1100, front: true });
		}, duration + 160);
	}

	// ---------- 事件 ----------
	$$('[data-spin]').forEach((b) => b.addEventListener('click', tryStart));
	$('[data-play-now]').addEventListener('click', playNow);
	$('[data-to-log]').addEventListener('click', () => $('[data-log-panel]').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }));
	$('[data-modal-close]').addEventListener('click', closeModal);
	$('[data-modal-ok]').addEventListener('click', () => {
		closeModal();
		if (onOk) onOk();
	});
	modal.addEventListener('click', (e) => e.target === modal && closeModal());
	document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());
	document.addEventListener('click', (e) => e.target.closest('[data-login]') && showToast('示意：前往「登录」'));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar button').forEach((b) => b.addEventListener('click', () => setScene(b.dataset.s)));

	// ---------- 初始化 ----------
	drawWheel();
	renderAwards();
	// 初始讓指針對準第一格正中央
	canvas.style.transform = `rotate(${-180 / AWARDS.length}deg)`;
	setScene('ready');
})();
