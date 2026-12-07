/* vip-rules2022 VIP 俱樂部：靜態稿的互動邏輯
 * - 等級探索器：點徽章、左右鍵、滑動切換等級；大徽章翻轉、數字跳動、特權解鎖
 * - 升級試算：拖動累計有效投注額，即時顯示可達等級，跨過門檻時迸出金光
 * - 完整對照表：由這裡的資料繪製，選中的等級整欄高亮
 * 等級資料來自原頁的對照表圖；正式版可改由 API 或設定檔提供。
 */
(function () {
	const CFG = Object.assign({ img: 'img/v1' }, window.EVENT_CONFIG);
	const $ = (sel, root) => (root || document).querySelector(sel);
	const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
	const fx = (o) => window.CoinFx && window.CoinFx.burst(o);
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

	// ---------- 等級資料（索引 0~10 對應 VIP0~VIP10；null 表示該等級沒有） ----------
	const W = 1e4;
	const Y = 1e8;
	const N = null;
	const DATA = {
		need: [0, 2000, 12000, 10 * W, 50 * W, 120 * W, 500 * W, 1500 * W, 5000 * W, 1 * Y, 2 * Y],
		keep: [0, 1200, 4800, 4 * W, 20 * W, 48 * W, 200 * W, 600 * W, 2000 * W, 4000 * W, 8000 * W],
		upgrade: [0, 8, 18, 38, 58, 188, 588, 1688, 3888, 5888, 8888],
		anniv: [0, N, N, 38, 58, 188, 588, 1688, 3888, 5888, 8888],
		month: [0, N, N, N, N, 58, 188, 588, 1688, 3888, 5888],
		lottery: [0.6, 0.6, 0.6, 0.6, 0.6, 0.65, 0.7, 0.75, 0.8, 0.8, 0.8],
		sport: [0.4, 0.4, 0.4, 0.4, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 1],
		esport: [0.4, 0.4, 0.4, 0.4, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
		slot: [0.8, 0.8, 0.8, 0.8, 0.8, 1, 1, 1, 1.2, 1.2, 1.2],
		wdAmount: [20, 20, 20, 25, 25, 30, 30, 40, 40, 40, 40].map((v) => v * W),
		wdTimes: [5, 5, 5, 5, 8, 8, 10, 10, 15, 15, 20],
		birthday: [N, N, N, N, N, N, 300, 500, 2000, 3000, 6500],
		butler: [N, N, N, N, N, N, N, 1, 1, 1, 1],
		domain: [N, N, N, N, N, N, N, N, 1, 1, 1],
		invite: [N, N, N, N, N, N, N, N, N, 1, 1],
	};
	const MAX = DATA.need.length - 1;

	// 金額：滿億用「亿」；整萬或 10 萬以上用「万」（原頁 12000 不寫成 1.2万）
	const trim = (v) => String(Math.round(v * 100) / 100);
	const money = (v) => (v >= Y ? `${trim(v / Y)}亿` : v >= 10 * W || (v >= W && v % W === 0) ? `${trim(v / W)}万` : String(Math.round(v)));
	const pct = (v) => `${v.toFixed(2)}%`;
	const FMT = {
		need: money,
		keep: money,
		upgrade: (v) => String(Math.round(v)),
		anniv: (v) => String(Math.round(v)),
		month: (v) => String(Math.round(v)),
		lottery: pct,
		sport: pct,
		esport: pct,
		slot: pct,
		wdAmount: money,
		wdTimes: (v) => `${Math.round(v)}次`,
		birthday: (v) => `${Math.round(v)}礼金`,
		butler: () => '√',
		domain: () => '√',
		invite: () => '√',
	};
	// 對照表的列（文案沿用原頁）
	const ROWS = [
		['need', '累计有效投注额'],
		['keep', '保级有效投注额'],
		['upgrade', 'VIP晋级礼金', true],
		['anniv', 'VIP周年礼金'],
		['month', 'VIP月度礼金'],
		['lottery', '彩票返水比例', true],
		['sport', '体育返水比例'],
		['esport', '电竞返水比例'],
		['slot', '老虎机返水比例'],
		['wdAmount', '单日提款额度上限', true],
		['wdTimes', '单日提款次数上限'],
		['birthday', '专属生日好礼', true],
		['butler', '私人客服管家'],
		['domain', '私人订制域名'],
		['invite', '新利品牌特邀'],
	];

	// 徽章：圖是空白圓盤，數字依量測到的圓盤位置疊上（CFG.badges 由切圖腳本量測）
	const badgeHtml = (n) => {
		const d = (CFG.badges || [])[n];
		const pos = d ? ` style="left:${d[0]}%;top:${d[1]}%;font-size:${Math.round(d[2] * 0.62)}cqw"` : '';
		return `<span class="badge shine" style="--mask: url(${CFG.img}/badge-${n}.png)"><img src="${CFG.img}/badge-${n}.png" alt="" /><span class="badge__num num"${pos}>${n}</span></span>`;
	};

	const el = {
		rail: $('[data-rail]'),
		stageBadge: $('[data-stage-badge]'),
		name: $('[data-name]'),
		state: $('[data-state]'),
		prev: $('[data-prev]'),
		next: $('[data-next]'),
		table: $('[data-table]'),
		range: $('[data-range]'),
		amount: $('[data-amount]'),
		calcBadge: $('[data-calc-badge]'),
		calcMsg: $('[data-calc-msg]'),
		calcGo: $('[data-calc-go]'),
		ticks: $('[data-ticks]'),
		toast: $('[data-toast]'),
	};
	let sel = -1; // 目前查看的等級
	let my = 3; // 示意：會員自己的等級
	let calcLevel = -1;

	// ---------- 建立靜態結構 ----------
	el.rail.innerHTML = DATA.need.map((_, n) => `<button class="rank" data-level="${n}" aria-label="VIP ${n}">${badgeHtml(n)}VIP ${n}</button>`).join('');
	el.ticks.innerHTML = DATA.need.map((_, n) => `<li>V${n}</li>`).join('');
	el.table.innerHTML =
		`<thead><tr><th>VIP等级</th>${DATA.need.map((_, n) => `<th data-col="${n}">${badgeHtml(n)}VIP ${n}</th>`).join('')}</tr></thead><tbody>` +
		ROWS.map(
			([key, label, sep]) =>
				`<tr${sep ? ' class="sep"' : ''}><th>${label}</th>${DATA[key].map((v, n) => `<td data-col="${n}" class="${v == null ? 'no' : ''}">${v == null ? 'X' : FMT[key](v)}</td>`).join('')}</tr>`
		).join('') +
		'</tbody>';

	// ---------- 數字跳動 ----------
	const tweens = new WeakMap();
	function tween(node, from, to, fmt) {
		cancelAnimationFrame(tweens.get(node));
		if (reduced || from === to || from == null) {
			node.textContent = fmt(to);
			return;
		}
		const start = performance.now();
		const step = (t) => {
			const k = Math.min((t - start) / 520, 1);
			const e = 1 - Math.pow(1 - k, 3);
			node.textContent = fmt(from + (to - from) * e);
			if (k < 1) tweens.set(node, requestAnimationFrame(step));
		};
		tweens.set(node, requestAnimationFrame(step));
	}

	let toastTimer;
	function toast(text) {
		el.toast.textContent = text;
		el.toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2000);
	}
	const centerOf = (node) => {
		const r = node.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
	};

	// ---------- 切換等級 ----------
	function select(n, opts) {
		n = Math.max(0, Math.min(MAX, n));
		const prev = sel;
		if (n === prev && !(opts && opts.force)) return;
		sel = n;

		// 等級列
		$$('.rank', el.rail).forEach((b, i) => b.classList.toggle('is-on', i === n));
		const btn = $(`[data-level="${n}"]`, el.rail);
		el.rail.scrollTo({ left: btn.offsetLeft - (el.rail.clientWidth - btn.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });

		// 大徽章翻轉登場
		el.stageBadge.innerHTML = badgeHtml(n);
		el.stageBadge.classList.remove('is-flip');
		void el.stageBadge.offsetWidth;
		el.stageBadge.classList.add('is-flip');
		el.name.textContent = `VIP ${n}`;
		el.prev.disabled = n === 0;
		el.next.disabled = n === MAX;
		renderState();

		// 權益卡：數字跳動、特權解鎖
		$$('[data-k]').forEach((node) => {
			const key = node.dataset.k;
			const v = DATA[key][n];
			const pv = prev >= 0 ? DATA[key][prev] : null;
			const box = node.closest('.stat');
			if (box) {
				const wasOff = box.classList.contains('is-off');
				box.classList.toggle('is-off', v == null);
				box.classList.remove('just-on');
				if (v != null && wasOff && prev >= 0) {
					void box.offsetWidth;
					box.classList.add('just-on');
				}
			}
			if (v == null) node.textContent = '未解锁';
			else if (key === 'butler' || key === 'domain' || key === 'invite') node.textContent = '已开通';
			else tween(node, pv, v, FMT[key]);
			const bar = node.closest('.rebate');
			if (bar) $('i', bar).style.setProperty('--w', `${(v / 1.2) * 100}%`);
		});

		// 對照表整欄高亮
		$$('[data-col]', el.table).forEach((c) => c.classList.toggle('is-col', Number(c.dataset.col) === n));

		// 往上升級時在徽章後方迸出金光
		if (prev >= 0 && n > prev && !(opts && opts.quiet)) {
			const c = centerOf(el.stageBadge);
			fx({ x: c.x, y: c.y, count: 14 + n * 3, power: 620 + n * 40, spread: Math.PI * 2, coinRatio: 0.6 });
		}
	}

	function renderState() {
		const n = sel;
		let text;
		if (n === my) text = '<b>当前等级</b> · 继续投注即可向下一级迈进';
		else if (n < my) text = '已达成 · 该等级礼遇您都已拥有';
		else text = `再累计有效投注 <b class="num">${money(DATA.need[n] - DATA.need[my])}</b> 即可晋级`;
		el.state.innerHTML = text;
		$$('.rank__me').forEach((m) => m.remove());
		$(`[data-level="${my}"]`, el.rail).insertAdjacentHTML('beforeend', '<span class="rank__me">我的等级</span>');
	}

	// ---------- 升級試算 ----------
	// 拉桿 0~1000，每 100 為一個等級區間，區間內金額線性內插
	const STEP = 1000 / MAX;
	function amountAt(pos) {
		const i = Math.min(MAX - 1, Math.floor(pos / STEP));
		const f = (pos - i * STEP) / STEP;
		const v = DATA.need[i] + (DATA.need[i + 1] - DATA.need[i]) * f;
		// 取三位有效數字，數字看起來比較整齊
		const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(v, 1))) - 2));
		return pos >= 1000 ? DATA.need[MAX] : Math.round(v / mag) * mag;
	}
	function renderCalc(silent) {
		const pos = Number(el.range.value);
		const amount = amountAt(pos);
		let lv = 0;
		DATA.need.forEach((need, i) => {
			if (amount >= need) lv = i;
		});
		el.range.style.setProperty('--p', `${pos / 10}%`);
		el.amount.textContent = `¥${money(amount)}`;
		$$('li', el.ticks).forEach((li, i) => li.classList.toggle('is-on', i <= lv));
		el.calcMsg.innerHTML =
			lv >= MAX
				? `已达到最高等级 <b>VIP ${MAX}</b>，尊享全部礼遇！`
				: `可达 <b>VIP ${lv}</b>，距离 <b>VIP ${lv + 1}</b> 还需有效投注 <b class="num">${money(DATA.need[lv + 1] - amount)}</b>`;
		el.calcGo.textContent = `查看 VIP ${lv} 礼遇`;
		if (lv !== calcLevel) {
			const up = lv > calcLevel && calcLevel >= 0;
			calcLevel = lv;
			el.calcBadge.innerHTML = `${badgeHtml(lv)}VIP ${lv}`;
			if (up && !silent) {
				el.calcBadge.classList.remove('is-up');
				void el.calcBadge.offsetWidth;
				el.calcBadge.classList.add('is-up');
				const host = $('.calc__host');
				if (host) {
					host.classList.remove('is-cheer');
					void host.offsetWidth;
					host.classList.add('is-cheer');
				}
				const c = centerOf(el.calcBadge);
				fx({ x: c.x, y: c.y, count: 12 + lv * 3, power: 600 + lv * 40, spread: Math.PI * 2, coinRatio: 0.6 });
				toast(`升级！达到 VIP ${lv}，晋级礼金 ¥${DATA.upgrade[lv]}`);
			}
		}
	}

	// ---------- 事件 ----------
	el.rail.addEventListener('click', (e) => {
		const b = e.target.closest('[data-level]');
		if (b) select(Number(b.dataset.level));
	});
	el.prev.addEventListener('click', () => select(sel - 1));
	el.next.addEventListener('click', () => select(sel + 1));
	document.addEventListener('keydown', (e) => {
		if (e.target === el.range) return;
		if (e.key === 'ArrowLeft') select(sel - 1);
		if (e.key === 'ArrowRight') select(sel + 1);
	});
	// 在大徽章上左右滑動切換
	let touchX = null;
	el.stageBadge.addEventListener('touchstart', (e) => (touchX = e.touches[0].clientX), { passive: true });
	el.stageBadge.addEventListener('touchend', (e) => {
		if (touchX == null) return;
		const dx = e.changedTouches[0].clientX - touchX;
		touchX = null;
		if (Math.abs(dx) > 36) select(sel + (dx < 0 ? 1 : -1));
	});
	el.stageBadge.addEventListener('click', () => select(sel === MAX ? 0 : sel + 1));
	el.table.addEventListener('click', (e) => {
		const c = e.target.closest('[data-col]');
		if (c) select(Number(c.dataset.col));
	});
	el.range.addEventListener('input', () => renderCalc(false));
	el.calcGo.addEventListener('click', () => {
		select(calcLevel);
		$('.explorer').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
	});
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
	// 示意：切換會員自己的等級
	$$('[data-my]').forEach((b) =>
		b.addEventListener('click', () => {
			my = Number(b.dataset.my);
			$$('[data-my]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
			select(my, { force: true, quiet: true });
			el.range.value = my * STEP;
			renderCalc(true);
		})
	);

	$(`[data-my="${my}"]`).setAttribute('aria-pressed', 'true');
	select(my, { quiet: true });
	el.range.value = my * STEP;
	renderCalc(true);
})();
