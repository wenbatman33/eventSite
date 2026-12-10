/* vip-specialist VIP 尊享线下特邀 — 三個版本共用的互動
 * 原頁只有兩個動作：複製客服帳號、前往 YeeChat 下載頁
 */
(function () {
	const $ = (s) => document.querySelector(s);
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
	$('[data-copy]').addEventListener('click', async (e) => {
		const btn = e.currentTarget;
		const account = $('[data-account]').textContent.trim();
		const ok = await copyText(account);
		showToast(ok ? `已复制客服账号 ${account}` : `请手动复制客服账号 ${account}`);
		btn.textContent = '已复制';
		setTimeout(() => (btn.textContent = '复制账号'), 1800);
		// 複製成功時撒一次金幣，畫在內容後方
		if (ok && window.CoinFx) {
			const r = btn.getBoundingClientRect();
			window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 36, power: 900 });
		}
	});
	// 靜態稿不真的離開頁面，只提示會前往的位置
	$('[data-download]').addEventListener('click', (e) => {
		e.preventDefault();
		showToast('示意：前往 YeeChat 下载页（yeechat1.cc）');
	});
})();
