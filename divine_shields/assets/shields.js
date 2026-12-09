/* divine_shields 18 神之盾現世 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的資料來自 divine-shields-store：
 * 盾牌清單（name / image / bonus / sort / status）、終極獎勵圖與活動規則皆由後台提供。
 * 每日尋禮實際發生在首頁，這裡用示意列的「寻获今日盾牌」模擬。
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	// 盾牌圖為後台資料，三個版本共用同一套示意圖
	const ORN = CFG.items || 'img/items';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (v) => String(v).padStart(2, '0');

	// 測試站後台尚未設定盾牌資料，以下名稱與彩金皆為示意（對應 API：name / bonus / sort）
	const ITEMS = [
		['黎明之盾', 5],
		['青铜卫盾', 8],
		['铁壁之盾', 10],
		['苍狼之盾', 15],
		['荆棘之盾', 18],
		['疾风之盾', 20],
		['寒霜之盾', 26],
		['烈焰之盾', 32],
		['雷霆之盾', 38],
		['大地之盾', 46],
		['潮汐之盾', 56],
		['月影之盾', 66],
		['烈日之盾', 72],
		['星辰之盾', 78],
		['狮心之盾', 86],
		['巨龙之盾', 96],
		['凤凰之盾', 106],
		['圣光之盾', 118],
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
					<span class="orn__bonus"><small>彩金</small><b class="num">${i.bonus}</b></span>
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
		$('[data-status]').textContent = full ? '已集满 18 面神圣之盾' : `尚差 ${ITEMS.length - n} 面神圣之盾`;
		$('[data-star]').classList.toggle('is-on', full);
		const cta = $('[data-cta]');
		cta.textContent = !state.login ? '登录查看收藏' : state.redeemed ? '已召唤 18神之盾' : full ? '召唤 18神之盾' : '前往官网寻盾';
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
		openModal({ eyebrow: 'DIVINE SHIELDS', art: i.img, title: i.name, note: `${own ? '已收入收藏册' : '尚未收藏'} · 彩金 ${i.bonus}` });
	}
	// 示意：今天在官網找到一面盾牌，獲得一面還沒有的盾牌
	function findToday() {
		if (!state.login || state.found) return;
		const missing = ITEMS.filter((i) => !state.owned.has(i.id));
		if (!missing.length) return;
		const got = missing[Math.floor(Math.random() * missing.length)];
		state.owned.add(got.id);
		state.found = true;
		render();
		openModal({ eyebrow: '今日寻盾', art: got.img, title: `获得「${got.name}」`, note: `已收入收藏册 · 彩金 ${got.bonus}` });
		burst(state.owned.size >= ITEMS.length ? 90 : 40);
	}
	function onCta() {
		if (!state.login) return showToast('示意：前往「登录」');
		if (state.owned.size < ITEMS.length) return showToast('示意：前往官网寻找神圣之盾（每日 1 次）');
		state.redeemed = true;
		render();
		openModal({ eyebrow: 'FINAL REWARD', art: `${IMG}/star.png`, title: '18神之盾', note: '已兑换终极彩金 18,888，请至会员中心「现金券」领取', ok: '确认' });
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
	$$('[data-go]').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })));
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-s]').forEach((b) => b.addEventListener('click', () => setScene(b.dataset.s)));

	// ---------- 初始化 ----------
	setScene('some');
})();
