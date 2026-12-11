/* christmas-event 18 聖誕樹 — 三個版本共用的示意邏輯
 * 靜態稿用假資料；正式版的資料來自 christmas-event-store：
 * 裝飾物清單（name / image / bonus / sort / status）、終極獎勵圖與活動規則皆由後台提供。
 * 每日尋禮：點擊主視覺的聖誕樹，樹上會掉下一份禮物，打開得到一款裝飾物（示意列的「寻获今日礼物」是同一個動作）。
 */
(function () {
	const CFG = window.EVENT_CONFIG || {};
	const IMG = CFG.img || 'img/v1';
	// 裝飾物圖為後台資料，三個版本共用同一套示意圖
	const ORN = CFG.items || 'img/items';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (v) => String(v).padStart(2, '0');

	// 名稱與彩金沿用原頁（對應 API：name / bonus / sort）
	const ITEMS = [
		['拐杖糖', 5],
		['守护之盾', 8],
		['红色彩球', 10],
		['干橙片挂饰', 15],
		['银色小玲铛', 18],
		['六角雪花片', 20],
		['圣诞袜挂饰', 26],
		['圣诞水晶球', 32],
		['金色小铃铛', 38],
		['金色彩球', 46],
		['蝴蝶结挂饰', 56],
		['圣诞小手套', 66],
		['麋鹿挂饰', 72],
		['雪人挂件', 78],
		['迷你礼物盒', 86],
		['姜饼人挂饰', 96],
		['小天使挂饰', 106],
		['圣诞老人', 118],
	].map(([name, bonus], i) => ({ id: i, no: pad(i + 1), name, bonus, img: `${ORN}/o${pad(i + 1)}.png` }));
	// 已收藏的裝飾物掛在樹上的位置（相對於樹圖的百分比，由上而下排成樹形）
	const SPOTS = [
		[50, 24],
		[42, 33],
		[59, 34],
		[50, 42],
		[35, 45],
		[65, 46],
		[44, 53],
		[57, 54],
		[30, 57],
		[70, 58],
		[50, 62],
		[38, 65],
		[62, 66],
		[26, 69],
		[74, 70],
		[46, 73],
		[56, 74],
		[34, 76],
	];
	const SCENES = {
		guest: { login: false, owned: [] },
		some: { login: true, owned: [0, 2, 4, 5, 8, 10, 14] },
		almost: { login: true, owned: ITEMS.map((i) => i.id).filter((i) => i !== 16) },
		full: { login: true, owned: ITEMS.map((i) => i.id) },
	};
	const state = { scene: 'some', login: true, owned: new Set(), filter: 'all', found: false, redeemed: false };

	// ---------- 畫面更新 ----------
	function renderTree() {
		$('[data-hang]').innerHTML = [...state.owned]
			.sort((a, b) => a - b)
			.map((id) => `<img src="${ITEMS[id].img}" alt="" style="left:${SPOTS[id][0]}%;top:${SPOTS[id][1]}%" />`)
			.join('');
	}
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
		$('[data-status]').textContent = full ? '已集齐18种装饰物' : `尚差 ${ITEMS.length - n} 种装饰物`;
		$('[data-star]').classList.toggle('is-on', full);
		const cta = $('[data-cta]');
		cta.textContent = !state.login ? '登录查看收藏' : state.redeemed ? '已兑换18璀璨之星' : full ? '兑换18璀璨之星' : '点击圣诞树寻礼';
		cta.disabled = state.redeemed;
		cta.classList.toggle('is-live', !state.redeemed);
		document.body.dataset.state = full ? 'full' : state.login ? 'some' : 'guest';
		$$('.demo-bar [data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === state.scene)));
		const canFind = state.login && !full && !state.found;
		$('[data-find]').disabled = !canFind;
		$('[data-tip]').hidden = !canFind;
		renderTree();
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
		openModal({ eyebrow: 'THE CHRISTMAS COLLECTION', art: i.img, title: i.name, note: `${own ? '已收入收藏册' : '尚未收藏'} · 对应奖励 RMB ${i.bonus}` });
	}
	// 點擊聖誕樹：樹與掛飾一起抖動，甩出好幾份禮物散落在樹下（每次點都會，純粹好玩）
	let shaking = false;
	function shakeTree() {
		if (reduceMotion || shaking) return;
		shaking = true;
		setTimeout(() => (shaking = false), 700);
		const tree = $('[data-tree]');
		// 以樹根為軸左右搖，幅度逐漸變小
		const swing = [0, -5, 4.5, -4, 3, -2, 1, 0].map((d) => ({ transform: `rotate(${d}deg)` }));
		[tree.querySelector('.hero__art'), $('[data-hang]')].forEach((el) => {
			el.style.transformOrigin = '50% 92%';
			el.animate(swing, { duration: 650, easing: 'ease-in-out' });
		});
		const rnd = (a, b) => a + Math.random() * (b - a);
		const count = 9;
		// 落點往樹的兩側散開，但不超出畫面左右邊界
		const box = tree.getBoundingClientRect();
		const minX = Math.max(-45, ((24 - box.left) / box.width) * 100 + 10);
		const maxX = Math.min(145, ((innerWidth - 24 - box.left) / box.width) * 100 - 10);
		for (let k = 0; k < count; k++) {
			const gift = document.createElement('img');
			gift.className = 'tree__gift tree__gift--scatter';
			gift.src = `${IMG}/gift.png`;
			gift.alt = '';
			gift.style.width = `${rnd(15, 23)}%`;
			tree.appendChild(gift);
			// 從樹身隨機位置甩出，左右平均散開，落在樹下彈一下
			const sx = rnd(32, 68);
			const sy = rnd(26, 62);
			const ex = Math.min(maxX, Math.max(minX, minX + ((maxX - minX) / (count - 1)) * k + rnd(-6, 6)));
			const ey = rnd(84, 98);
			const spin = rnd(-40, 40);
			const pos = (x, y) => ({ left: `${x}%`, top: `${y}%` });
			const fly = gift.animate(
				[
					{ ...pos(sx, sy), scale: 0.2, rotate: `${-spin}deg`, opacity: 0, easing: 'ease-out' },
					{ ...pos(sx + (ex - sx) * 0.45, sy - 14), scale: 0.8, rotate: '0deg', opacity: 1, offset: 0.3, easing: 'ease-in' },
					{ ...pos(ex, ey), scale: 1, rotate: `${spin}deg`, opacity: 1, offset: 0.62, easing: 'ease-out' },
					{ ...pos(ex + (ex - sx) * 0.06, ey - 7), scale: 1, rotate: `${spin * 0.6}deg`, opacity: 1, offset: 0.74, easing: 'ease-in' },
					{ ...pos(ex + (ex - sx) * 0.1, ey), scale: 1, rotate: `${spin * 0.5}deg`, opacity: 1, offset: 0.84 },
					{ ...pos(ex + (ex - sx) * 0.1, ey), scale: 0.9, rotate: `${spin * 0.5}deg`, opacity: 0 },
				],
				{ duration: 1700, delay: k * 45 + rnd(0, 60), fill: 'both' }
			);
			fly.onfinish = () => gift.remove();
		}
	}
	let dropping = false;
	function findToday() {
		if (dropping) return;
		shakeTree();
		if (!state.login) return showToast('示意：前往「登录」');
		const missing = ITEMS.filter((i) => !state.owned.has(i.id));
		if (!missing.length) return showToast('已集齐18种装饰物');
		if (state.found) return showToast('今日的礼物已经找到了，明天再来');
		const got = missing[Math.floor(Math.random() * missing.length)];
		const reveal = () => {
			dropping = false;
			state.owned.add(got.id);
			state.found = true;
			render();
			openModal({ eyebrow: '今日寻礼', art: got.img, title: `获得「${got.name}」`, note: `已收入收藏册 · 对应奖励 RMB ${got.bonus}` });
			burst(state.owned.size >= ITEMS.length ? 90 : 40);
		};
		if (reduceMotion) return reveal();
		// 禮物從這款裝飾物將要掛上的位置掉下來
		dropping = true;
		$('[data-tip]').hidden = true;
		const gift = document.createElement('img');
		gift.className = 'tree__gift';
		gift.src = `${IMG}/gift.png`;
		gift.alt = '';
		gift.style.left = `${SPOTS[got.id][0]}%`;
		gift.style.setProperty('--from-y', `${SPOTS[got.id][1]}%`);
		$('[data-tree]').appendChild(gift);
		setTimeout(() => {
			gift.remove();
			reveal();
		}, 1350);
	}
	function onCta() {
		if (!state.login) return showToast('示意：前往「登录」');
		if (state.owned.size < ITEMS.length) return showToast(state.found ? '今日的礼物已经找到了，明天再来' : '点击上方的圣诞树，寻找今日礼物');
		state.redeemed = true;
		render();
		openModal({ eyebrow: 'FINAL REWARD', art: `${IMG}/star.png`, title: '18璀璨之星', note: '已兑换终极彩金 RMB 18,888，请至会员中心「现金券」领取', ok: '确认' });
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
	$('[data-find]').addEventListener('click', () => {
		// 從示意列觸發時先捲回樹的位置，才看得到禮物掉落
		window.scrollTo({ top: 0, behavior: 'auto' });
		findToday();
	});
	$('[data-tree]').addEventListener('click', findToday);
	$('[data-tree]').addEventListener('keydown', (e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			findToday();
		}
	});
	$('[data-modal-ok]').addEventListener('click', closeModal);
	modal.addEventListener('click', (e) => e.target === modal && closeModal());
	document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());
	$('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
	$$('.demo-bar [data-s]').forEach((b) => b.addEventListener('click', () => setScene(b.dataset.s)));

	// ---------- 初始化 ----------
	setScene('some');
})();
