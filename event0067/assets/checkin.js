/* event0067 每日簽到：靜態稿的互動邏輯（假資料）
 * - 七天道具依狀態顯示：done 已簽、today 今日可簽、future 未到、missed 已錯過
 * - 簽到：道具搖晃 → 打開 → 蓋章 → 噴金幣 → 飄字 → 點亮進度 → 彈窗
 * - 累計獎：簽滿 need 天後寶箱可開
 * 金額、天數、次數都由這裡繪製，圖只負責道具本身；正式版改接 API 即可。
 */
(function () {
	const CFG = Object.assign({ img: 'img/v1', dayAmount: 8, bonusAmount: 58, need: 5, total: 7 }, window.EVENT_CONFIG);
	const $ = (sel, root) => (root || document).querySelector(sel);
	const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
	const fx = (o) => window.CoinFx && window.CoinFx.burst(o);
	const wait = (ms) => new Promise((r) => setTimeout(r, ms));

	// ---------- 示意情境 ----------
	const D = 'done';
	const T = 'today';
	const F = 'future';
	const M = 'missed';
	const SCENARIOS = {
		new: { label: '新用户', days: [T, F, F, F, F, F, F], deposited: true, claimed: false },
		mid: { label: '进行中', days: [D, M, D, T, F, F, F], deposited: true, claimed: false },
		nodeposit: { label: '未存款', days: [D, D, T, F, F, F, F], deposited: false, claimed: false },
		bonus: { label: '可领累计奖', days: [D, D, D, D, D, F, F], deposited: true, claimed: false },
		done: { label: '已领完', days: [D, D, D, D, D, D, D], deposited: true, claimed: true },
	};
	let state;
	let busy = false;

	const el = {
		days: $('[data-days]'),
		status: $('[data-status]'),
		sign: $('[data-sign]'),
		chest: $('[data-chest]'),
		claim: $('[data-claim]'),
		count: $('[data-count]'),
		tokens: $('[data-tokens]'),
		toast: $('[data-toast]'),
		modal: $('[data-modal]'),
	};

	const count = () => state.days.filter((d) => d === D).length;
	const todayIndex = () => state.days.indexOf(T);
	const centerOf = (node) => {
		const r = node.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
	};

	// ---------- 繪製 ----------
	function renderDays() {
		el.days.innerHTML = state.days
			.map(
				(st, i) => `
			<li class="day is-${st}" data-day="${i}">
				<div class="day__item">
					<img class="day__img day__img--closed" src="${CFG.img}/day-closed.png" alt="" />
					<img class="day__img day__img--ready" src="${CFG.img}/day-ready.png" alt="" />
					<img class="day__img day__img--open" src="${CFG.img}/day-open.png" alt="" />
					<img class="day__seal" src="${CFG.img}/seal.png" alt="已签" />
				</div>
				<p class="day__amount num">¥${CFG.dayAmount}</p>
				<p class="day__label">${st === T ? '今天' : st === M ? '已错过' : `第${i + 1}天`}</p>
			</li>`
			)
			.join('');
	}

	function renderInfo(justLit) {
		const n = count();
		const hasToday = todayIndex() >= 0;
		// 簽到按鈕
		el.sign.textContent = hasToday ? '立即签到' : n >= CFG.total ? '已全部签完' : '今日已签';
		el.sign.classList.toggle('is-live', hasToday);
		el.sign.classList.toggle('is-off', !hasToday);
		// 累計獎
		const ready = n >= CFG.need && !state.claimed;
		el.count.textContent = `${Math.min(n, CFG.need)}/${CFG.need}`;
		el.tokens.innerHTML = Array.from({ length: CFG.need }, (_, i) => `<li class="${i < n ? 'is-on' : ''}${justLit && i === n - 1 ? ' just-on' : ''}"></li>`).join('');
		el.chest.classList.toggle('is-ready', ready);
		el.chest.classList.toggle('is-open', state.claimed);
		el.claim.textContent = state.claimed ? '已领取' : '领取';
		el.claim.classList.toggle('is-live', ready);
		el.claim.classList.toggle('is-off', state.claimed);
		renderStatus();
	}

	function renderStatus() {
		const n = count();
		let text;
		if (todayIndex() >= 0) {
			// 倒數到當天結束
			const now = new Date();
			const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
			const s = Math.max(0, Math.floor((end - now) / 1000));
			const p = (v) => String(v).padStart(2, '0');
			text = `已签到<b class="num">${n}</b>天 · 今日签到剩余<b class="num">${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}</b>`;
		} else if (n >= CFG.total) {
			text = `已签满<b class="num">${CFG.total}</b>天，太棒了！`;
		} else {
			text = `已签到<b class="num">${n}</b>天 · 今日已签，明天继续领<b class="num">¥${CFG.dayAmount}</b>`;
		}
		el.status.innerHTML = text;
	}

	function setScenario(key) {
		const sc = SCENARIOS[key];
		state = { days: sc.days.slice(), deposited: sc.deposited, claimed: sc.claimed };
		busy = false;
		closeModal();
		renderDays();
		renderInfo(false);
		$$('[data-scenario]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scenario === key)));
	}

	// ---------- 提示、飄字、彈窗 ----------
	let toastTimer;
	function toast(text) {
		el.toast.textContent = text;
		el.toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200);
	}

	function fly(node, text) {
		const c = centerOf(node);
		const f = document.createElement('div');
		f.className = 'fly num';
		f.textContent = text;
		f.style.left = `${c.x}px`;
		f.style.top = `${c.y}px`;
		document.body.appendChild(f);
		setTimeout(() => f.remove(), 1200);
	}

	function openModal({ art, title, amount, note, buttons }) {
		$('[data-modal-art]').src = `${CFG.img}/${art}.png`;
		$('[data-modal-title]').textContent = title;
		const amt = $('[data-modal-amount]');
		amt.hidden = amount == null;
		if (amount != null) amt.innerHTML = `${amount}<small>元</small>`;
		const noteEl = $('[data-modal-note]');
		noteEl.hidden = !note;
		noteEl.textContent = note || '';
		const box = $('[data-modal-actions]');
		box.innerHTML = '';
		buttons.forEach((b) => {
			const btn = document.createElement('button');
			btn.className = `cta${b.alt ? ' cta--alt' : ''}`;
			btn.textContent = b.text;
			btn.addEventListener('click', () => {
				closeModal();
				if (b.onClick) b.onClick();
			});
			box.appendChild(btn);
		});
		el.modal.hidden = false;
		box.firstElementChild.focus();
	}
	function closeModal() {
		el.modal.hidden = true;
	}
	// 中獎時從畫面下方兩側往上撒（畫在彈窗卡片後方）
	function celebrate(n) {
		const W = window.innerWidth;
		const H = window.innerHeight;
		fx({ x: W * 0.15, y: H + 20, count: n, power: 1500, angle: -Math.PI / 2 + 0.25, spread: 0.9, coinRatio: 0.75, front: true });
		fx({ x: W * 0.85, y: H + 20, count: n, power: 1500, angle: -Math.PI / 2 - 0.25, spread: 0.9, coinRatio: 0.75, front: true });
	}

	// ---------- 簽到 ----------
	async function sign() {
		if (busy) return;
		const i = todayIndex();
		if (i < 0) {
			toast(count() >= CFG.total ? '7 天已全部签完' : '今日已签到，明天再来');
			return;
		}
		if (!state.deposited) {
			openModal({
				art: 'day-closed',
				title: '完成存款即可点击签到',
				note: `今日存款满 100 元，即可领取 ¥${CFG.dayAmount} 现金券`,
				buttons: [
					{
						text: '立即存款',
						onClick: () => {
							// 示意：假裝已完成存款，回來就能簽到
							state.deposited = true;
							toast('示意：已完成今日存款，可以签到了');
						},
					},
					{ text: '关闭', alt: true },
				],
			});
			return;
		}
		busy = true;
		const tile = $(`[data-day="${i}"]`);
		const item = $('.day__item', tile);
		tile.classList.add('is-opening');
		await wait(700);
		state.days[i] = D;
		tile.className = 'day is-done just-done';
		$('.day__label', tile).textContent = `第${i + 1}天`;
		const c = centerOf(item);
		fx({ x: c.x, y: c.y, count: 26, power: 760, spread: Math.PI * 1.2 });
		fly(item, `+¥${CFG.dayAmount}`);
		renderInfo(true);
		await wait(1000);
		openModal({
			art: 'day-open',
			title: '恭喜获得现金券',
			amount: CFG.dayAmount,
			note: count() === CFG.need ? `已签满 ${CFG.need} 天，快去开启 ¥${CFG.bonusAmount} 积极参与奖！` : '现金券已发放，可在「查看现金券」中使用',
			buttons: [{ text: '知道了' }],
		});
		celebrate(window.innerWidth < 768 ? 24 : 44);
		busy = false;
	}

	// ---------- 累計獎 ----------
	async function claim() {
		if (busy) return;
		if (state.claimed) {
			toast('积极参与奖已领取');
			return;
		}
		if (count() < CFG.need) {
			el.chest.classList.remove('is-nudge');
			void el.chest.offsetWidth; // 重新觸發動畫
			el.chest.classList.add('is-nudge');
			openModal({
				art: 'chest-closed',
				title: `完成${CFG.need}日签到即可点击领取`,
				note: `还差 ${CFG.need - count()} 天，加油！`,
				buttons: [{ text: '关闭' }],
			});
			return;
		}
		busy = true;
		el.chest.classList.remove('is-ready', 'is-nudge');
		el.chest.classList.add('is-opening');
		await wait(800);
		state.claimed = true;
		el.chest.classList.remove('is-opening');
		el.chest.classList.add('just-open');
		renderInfo(false);
		const c = centerOf(el.chest);
		fx({ x: c.x, y: c.y, count: 50, power: 1000, spread: Math.PI * 1.1, coinRatio: 0.7 });
		fly(el.chest, `+¥${CFG.bonusAmount}`);
		await wait(1000);
		el.chest.classList.remove('just-open');
		openModal({
			art: 'chest-open',
			title: '恭喜获得现金券',
			amount: CFG.bonusAmount,
			note: '积极参与奖已发放，可在「查看现金券」中使用',
			buttons: [{ text: '知道了' }],
		});
		celebrate(window.innerWidth < 768 ? 40 : 70);
		busy = false;
	}

	// 示意：跳到下一天（今天沒簽就變成已錯過）
	function nextDay() {
		if (busy) return;
		const next = state.days.indexOf(F);
		if (next < 0) {
			toast('示意：7 天周期已结束');
			return;
		}
		const i = todayIndex();
		if (i >= 0) state.days[i] = M;
		state.days[next] = T;
		state.deposited = true;
		renderDays();
		renderInfo(false);
		$$('[data-scenario]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
		toast(`示意：已来到第 ${next + 1} 天`);
	}

	// ---------- 事件 ----------
	el.sign.addEventListener('click', sign);
	el.days.addEventListener('click', (e) => {
		const tile = e.target.closest('.day');
		if (!tile) return;
		if (tile.classList.contains('is-today')) sign();
		else if (tile.classList.contains('is-future')) toast('还没到这一天，记得每天来签到');
		else if (tile.classList.contains('is-missed')) toast('这一天已错过');
		else toast(`这一天已签到，获得 ¥${CFG.dayAmount} 现金券`);
	});
	el.chest.addEventListener('click', claim);
	el.claim.addEventListener('click', claim);
	$$('[data-voucher]').forEach((b) => b.addEventListener('click', () => toast('示意：前往「我的现金券」页面')));
	el.modal.addEventListener('click', (e) => {
		if (e.target === el.modal) closeModal();
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') closeModal();
	});
	$$('[data-scenario]').forEach((b) => b.addEventListener('click', () => setScenario(b.dataset.scenario)));
	$('[data-next]').addEventListener('click', nextDay);

	setScenario('mid');
	setInterval(renderStatus, 1000);
})();
