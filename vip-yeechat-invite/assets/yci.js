/* vip-yeechat-invite 新利VIP会员 Letstalk 专属线下活动 — 三個版本共用的互動
 * 原頁動作：複製領取 ID、三個下載點
 * 兩張獎勵表原頁是畫死在圖裡的，這裡改由資料繪製，正式版可換成 API 或設定檔
 */
(function () {
	const $ = (s) => document.querySelector(s);
	const $$ = (s) => [...document.querySelectorAll(s)];

	// 一重禮：VIP 等級對應免費彩金
	const GIFT1 = {
		head: ['VIP等级', '免费彩金', '提款要求'],
		rows: [
			{ tier: 'VIP0-VIP2', bonus: 18 },
			{ tier: 'VIP3-VIP5', bonus: 28 },
			{ tier: 'VIP6-VIP10', bonus: 88 },
		],
		turnover: '彩金<br />2倍流水',
	};
	// 二重禮：被推薦人存款金額對應現金卷
	const GIFT2 = {
		head: ['被推荐人<br />首存、续存金额', '首存现金卷<small>（提款上限）</small>', '续存现金卷<small>（提款上限）</small>'],
		rows: [
			{ amount: '100以上', first: 58, next: 68 },
			{ amount: '500以上', first: 288, next: 388 },
			{ amount: '1000以上', first: 688, next: 888 },
		],
	};
	// 示意的會員等級：-1 未登入，0–2 對應一重禮的三個級距
	const state = { tier: 1 };

	function renderGift1() {
		const rows = GIFT1.rows
			.map(
				(r, i) => `
			<div class="gt__cell gt__name${i === state.tier ? ' is-me' : ''}" style="grid-row:${i + 2}">${r.tier}${i === state.tier ? '<em>我的等级</em>' : ''}</div>
			<div class="gt__cell gt__num num${i === state.tier ? ' is-me' : ''}" style="grid-row:${i + 2}">${r.bonus}</div>`
			)
			.join('');
		$('[data-gift1]').innerHTML = `
			<div class="gt gt--g1">
				${GIFT1.head.map((h) => `<div class="gt__cell gt__head">${h}</div>`).join('')}
				${rows}
				<div class="gt__cell gt__span" style="grid-row:2 / span ${GIFT1.rows.length}">${GIFT1.turnover}</div>
			</div>`;
	}
	function renderGift2() {
		$('[data-gift2]').innerHTML = `
			<div class="gt gt--g2">
				${GIFT2.head.map((h) => `<div class="gt__cell gt__head">${h}</div>`).join('')}
				${GIFT2.rows
					.map(
						(r) => `
				<div class="gt__cell gt__name">${r.amount}</div>
				<div class="gt__cell gt__num num">${r.first}</div>
				<div class="gt__cell gt__num num">${r.next}</div>`
					)
					.join('')}
			</div>`;
	}
	function renderAll() {
		renderGift1();
		renderGift2();
		$$('.demo-bar [data-tier]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.tier) === state.tier)));
	}

	const toast = $('[data-toast]');
	let timer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(timer);
		timer = setTimeout(() => toast.classList.remove('show'), 2200);
	}
	// 複製文字：優先用 Clipboard API，不支援時退回隱藏輸入框
	async function copyText(text) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch (e) {
			const ta = document.createElement('textarea');
			ta.value = text;
			ta.style.cssText = 'position:fixed;opacity:0';
			document.body.appendChild(ta);
			ta.select();
			let ok = false;
			try {
				ok = document.execCommand('copy');
			} catch (err) {}
			ta.remove();
			return ok;
		}
	}

	document.addEventListener('click', async (e) => {
		const t = e.target;
		const copyBtn = t.closest('[data-copy]');
		if (copyBtn) {
			const id = $('[data-account]').textContent.trim();
			const ok = await copyText(id);
			showToast(ok ? `已复制领取 ID ${id}` : `请手动复制领取 ID ${id}`);
			copyBtn.textContent = '已复制';
			setTimeout(() => (copyBtn.textContent = '复制 ID'), 1800);
			// 複製成功時撒一次金幣，畫在內容後方
			if (ok && window.CoinFx) {
				const r = copyBtn.getBoundingClientRect();
				window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 36, power: 900 });
			}
			return;
		}
		// 靜態稿不真的離開頁面，只提示會前往的位置
		const dl = t.closest('[data-dl]');
		if (dl) {
			e.preventDefault();
			return showToast(`示意：前往 ${dl.dataset.dl}`);
		}
		const tier = t.closest('[data-tier]');
		if (tier) {
			state.tier = Number(tier.dataset.tier);
			renderAll();
		}
	});

	renderAll();
})();
