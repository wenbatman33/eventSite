/* lunar-new-year-playful 18 新利喜氣羊羊 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的資料來自 lunar-new-year-playful-store：
 * 紅包清單（name / image / bonus / sort / status）、終極獎勵圖與活動規則皆由後台提供。
 * 每日尋禮實際發生在首頁，這裡用示意列的「寻获今日红包」模擬。
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	// 紅包圖為後台資料，三個版本共用同一套示意圖
	const ORN = CFG.items || 'img/items';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (v) => String(v).padStart(2, '0');

	// 名稱與彩金沿用原頁（對應 API：name / bonus / sort）
	const ITEMS = [
		['羊年大吉', 5],
		['羊羊得意', 8],
		['金羊献瑞', 10],
		['羊眉吐气', 15],
		['喜气羊羊', 18],
		['三羊开泰', 20],
		['吉羊如意', 26],
		['迎春接福', 32],
		['群羊献瑞', 38],
		['万事如意', 46],
		['花开富贵', 56],
		['福寿安康', 66],
		['五福临门', 72],
		['招财进宝', 78],
		['心想事成', 86],
		['财源广进', 96],
		['大吉大利', 106],
		['大展宏图', 118],
	].map(([name, bonus], i) => ({ id: i, no: pad(i + 1), name, bonus, img: `${ORN}/o${pad(i + 1)}.png` }));
	const SCENES = {
		guest: { login: false, owned: [] },
		some: { login: true, owned: [0, 2, 4, 5, 8, 10, 14] },
		almost: { login: true, owned: ITEMS.map((i) => i.id).filter((i) => i !== 16) },
		full: { login: true, owned: ITEMS.map((i) => i.id) },
	};
	const state = { scene: 'some', login: true, owned: new Set(), filter: 'all', found: false, redeemed: false };

	// ---------- 畫面更新 ----------
	function renderAlbum() {
		const list = ITEMS.filter((i) => (state.filter === 'owned' ? state.owned.has(i.id) : state.filter === 'missing' ? !state.owned.has(i.id) : true));
		$('[data-orns]').innerHTML = list
			.map((i) => {
				const own = state.owned.has(i.id);
				return `<li><button class="orn ${own ? 'is-owned' : 'is-missing'}" data-item="${i.id}">
					<img src="${i.img}" alt="${i.name}" />
					<span class="orn__no num">${i.no}</span>
					<h3>${i.name}</h3>
					<span class="orn__bonus"><small>彩金 RMB</small><b class="num">${i.bonus}</b></span>
					<span class="orn__badge">${own ? '✓ 已收藏' : '尚未收藏'}</span>
				</button></li>`;
			})
			.join('');
		$('[data-empty]').hidden = list.length > 0;
		$$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === state.filter)));
	}
	function render() {
		const n = state.owned.size;
		const full = n >= ITEMS.length;
		$('[data-count]').textContent = n;
		$('[data-bar]').style.width = `${(n / ITEMS.length) * 100}%`;
		$('[role=progressbar]').setAttribute('aria-valuenow', n);
		$('[data-status]').textContent = full ? '已集齐18种红包' : `尚差 ${ITEMS.length - n} 种红包`;
		$('[data-star]').classList.toggle('is-on', full);
		const cta = $('[data-cta]');
		cta.textContent = !state.login ? '登录查看收藏' : state.redeemed ? '已兑换18新利大红包' : full ? '兑换18新利大红包' : '前往首页寻红包';
		cta.disabled = state.redeemed;
		cta.classList.toggle('is-live', !state.redeemed);
		document.body.dataset.state = full ? 'full' : state.login ? 'some' : 'guest';
		$$('.demo-bar [data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === state.scene)));
		$('[data-find]').disabled = !state.login || full || state.found;
		renderAlbum();
	}
	function setScene(name) {
		state.scene = name;
		state.login = SCENES[name].login;
		state.owned = new Set(SCENES[name].owned);
		state.found = false;
		state.redeemed = false;
		state.filter = 'all';
		render();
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
	function openModal({ eyebrow, art, title, note, ok = '继续收藏' }) {
		$('[data-modal-eyebrow]').textContent = eyebrow;
		$('[data-modal-art]').src = art;
		$('[data-modal-title]').textContent = title;
		$('[data-modal-note]').textContent = note;
		$('[data-modal-ok]').textContent = ok;
		modal.hidden = false;
		$('[data-modal-ok]').focus();
	}
	const closeModal = () => (modal.hidden = true);
	function burst(count) {
		if (window.CoinFx) window.CoinFx.burst({ y: innerHeight * 0.5, count, power: 1000, front: true });
	}

	// ---------- 動作 ----------
	function preview(id) {
		const i = ITEMS[id];
		const own = state.owned.has(id);
		openModal({ eyebrow: 'THE LUNAR NEW YEAR COLLECTION', art: i.img, title: i.name, note: `${own ? '已收入收藏册' : '尚未收藏'} · 对应奖励 RMB ${i.bonus}` });
	}
	// 示意：今天在首頁找到一個紅包，獲得一款還沒有的紅包
	function findToday() {
		if (!state.login || state.found) return;
		const missing = ITEMS.filter((i) => !state.owned.has(i.id));
		if (!missing.length) return;
		const got = missing[Math.floor(Math.random() * missing.length)];
		state.owned.add(got.id);
		state.found = true;
		render();
		openModal({ eyebrow: '今日红包', art: got.img, title: `获得「${got.name}」`, note: `已收入收藏册 · 对应奖励 RMB ${got.bonus}` });
		burst(state.owned.size >= ITEMS.length ? 90 : 40);
	}
	function onCta() {
		if (!state.login) return showToast('示意：前往「登录」');
		if (state.owned.size < ITEMS.length) return showToast('示意：前往首页寻找羊年新春红包（每日限一次）');
		state.redeemed = true;
		render();
		openModal({ eyebrow: 'FINAL REWARD', art: `${IMG}/star.png`, title: '18新利大红包', note: '已兑换终极彩金 RMB 18,888，请至会员中心「现金券」领取', ok: '确认' });
		burst(100);
	}

	// ---------- 事件 ----------
	$('[data-orns]').addEventListener('click', (e) => {
		const b = e.target.closest('[data-item]');
		if (b) preview(Number(b.dataset.item));
	});
	$$('[data-filter]').forEach((b) =>
		b.addEventListener('click', () => {
			state.filter = b.dataset.filter;
			renderAlbum();
		})
	);
	$('[data-cta]').addEventListener('click', onCta);
	$('[data-find]').addEventListener('click', findToday);
	$('[data-modal-ok]').addEventListener('click', closeModal);
	modal.addEventListener('click', (e) => e.target === modal && closeModal());
	document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-s]').forEach((b) => b.addEventListener('click', () => setScene(b.dataset.s)));

	// ---------- 初始化 ----------
	setScene('some');
})();
