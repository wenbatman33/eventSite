/* event0061 掉落與撒幣效果：金幣、彩帶皆為生成圖素材（img/fx/）
 * - 一律畫在內容後方，不遮擋文字、轉盤與按鈕
 * - 平常：少量金幣與彩帶持續飄落
 * - 進場、按下抽獎：撒幣噴發（同樣在內容後方）
 * - 中獎：撒幣畫在彈窗遮罩上、彈窗卡片後方
 * 對外介面：window.CoinFx.burst({ x, y, count, power, spread, angle, coinRatio })
 */
(function () {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const SPRITES = {
		coin: ['coin-1', 'coin-2', 'coin-3', 'coin-4'],
		ribbon: ['ribbon-1', 'ribbon-2', 'ribbon-3', 'ribbon-4'],
	};
	const GRAVITY = 1400; // 噴發粒子的重力（px/s²）
	const MAX_PARTICLES = 260;

	// ---------- 畫布（back：頁面內容後方；front：彈窗卡片後方） ----------
	function makeCanvas(parent, zIndex) {
		const c = document.createElement('canvas');
		c.className = 'fx-canvas';
		c.setAttribute('aria-hidden', 'true');
		Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex });
		parent.prepend(c);
		return { el: c, ctx: c.getContext('2d') };
	}
	const layers = { back: makeCanvas(document.querySelector('.page') || document.body, '0') };
	const modal = document.querySelector('[data-modal]');
	if (modal) {
		layers.front = makeCanvas(modal, '0');
		// 彈窗卡片疊在撒幣上方
		const card = modal.querySelector('.modal__card');
		if (card) Object.assign(card.style, { position: 'relative', zIndex: '1' });
	}
	let W = 0;
	let H = 0;
	function resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		W = window.innerWidth;
		H = window.innerHeight;
		for (const l of Object.values(layers)) {
			l.el.width = W * dpr;
			l.el.height = H * dpr;
			l.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
	}
	resize();
	window.addEventListener('resize', resize);

	// ---------- 載入圖片 ----------
	const images = { coin: [], ribbon: [] };
	const load = (name) =>
		new Promise((resolve) => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = () => resolve(null);
			img.src = `img/fx/${name}.png`;
		});

	const rand = (a, b) => a + Math.random() * (b - a);
	const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
	const particles = [];

	// ---------- 產生粒子 ----------
	function makeParticle(kind, burst) {
		const img = pick(images[kind]);
		if (!img) return null;
		// depth 越小越遠：尺寸小、較透明、掉得慢
		const depth = rand(0.45, 1);
		const base = kind === 'coin' ? rand(26, 46) : rand(34, 64);
		return {
			img,
			kind,
			burst,
			size: base * depth * (W < 768 ? 0.8 : 1),
			alpha: burst ? 1 : 0.5 + depth * 0.5,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			rot: rand(0, Math.PI * 2),
			vr: rand(-2.4, 2.4),
			// 翻轉相位：用水平縮放模擬金幣、彩帶在空中翻面
			flip: rand(0, Math.PI * 2),
			vflip: kind === 'coin' ? rand(3, 7) : rand(1.5, 3.5),
			sway: rand(0, Math.PI * 2),
			swayAmp: rand(12, 36),
			depth,
		};
	}

	function spawnAmbient(initial) {
		const p = makeParticle(Math.random() < 0.45 ? 'coin' : 'ribbon', false);
		if (!p) return;
		p.x = rand(0, W);
		p.y = initial ? rand(-H * 0.2, H) : -p.size;
		p.vy = (p.kind === 'coin' ? rand(110, 190) : rand(60, 120)) * p.depth;
		particles.push(p);
	}

	function burst(opts) {
		const o = Object.assign({ x: W / 2, y: H / 2, count: 40, power: 900, spread: Math.PI * 0.9, angle: -Math.PI / 2, coinRatio: 0.8, front: false }, opts);
		for (let i = 0; i < o.count && particles.length < MAX_PARTICLES; i++) {
			const p = makeParticle(Math.random() < o.coinRatio ? 'coin' : 'ribbon', true);
			if (!p) continue;
			const a = o.angle + rand(-o.spread / 2, o.spread / 2);
			const v = o.power * rand(0.45, 1);
			p.x = o.x + rand(-12, 12);
			p.y = o.y + rand(-12, 12);
			p.vx = Math.cos(a) * v;
			p.vy = Math.sin(a) * v;
			p.vr = rand(-8, 8);
			p.front = o.front && !!layers.front;
			particles.push(p);
		}
	}

	// ---------- 逐格更新 ----------
	let last = 0;
	function frame(t) {
		const dt = Math.min((t - last) / 1000 || 0, 0.05);
		last = t;
		for (const l of Object.values(layers)) l.ctx.clearRect(0, 0, W, H);

		// 補足平常飄落的數量
		const ambientTarget = W < 768 ? 14 : 28;
		let ambient = 0;
		for (const p of particles) if (!p.burst) ambient += 1;
		if (ambient < ambientTarget && Math.random() < 0.2) spawnAmbient(false);

		for (let i = particles.length - 1; i >= 0; i--) {
			const p = particles[i];
			if (p.burst) {
				p.vy += GRAVITY * dt;
				p.vx *= 1 - 0.6 * dt; // 空氣阻力
				p.x += p.vx * dt;
			} else {
				p.sway += dt * 1.6;
				p.x += Math.cos(p.sway) * p.swayAmp * dt;
			}
			p.y += p.vy * dt;
			p.rot += p.vr * dt;
			p.flip += p.vflip * dt;

			if (p.y > H + p.size * 2 || p.x < -200 || p.x > W + 200) {
				particles.splice(i, 1);
				continue;
			}

			const sx = p.kind === 'coin' ? 0.25 + 0.75 * Math.abs(Math.cos(p.flip)) : 0.55 + 0.45 * Math.cos(p.flip);
			const k = p.size / Math.max(p.img.width, p.img.height);
			const dw = p.img.width * k;
			const dh = p.img.height * k;
			const ctx = (p.front ? layers.front : layers.back).ctx;
			ctx.save();
			ctx.globalAlpha = p.alpha;
			ctx.translate(p.x, p.y);
			ctx.rotate(p.rot);
			ctx.scale(sx, 1);
			ctx.drawImage(p.img, -dw / 2, -dh / 2, dw, dh);
			ctx.restore();
		}
		requestAnimationFrame(frame);
	}

	// ---------- 觸發時機 ----------
	function centerOf(sel) {
		const el = document.querySelector(sel);
		if (!el) return { x: W / 2, y: H / 2 };
		const r = el.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
	}

	Promise.all([...SPRITES.coin.map(load), ...SPRITES.ribbon.map(load)]).then((list) => {
		images.coin = list.slice(0, SPRITES.coin.length).filter(Boolean);
		images.ribbon = list.slice(SPRITES.coin.length).filter(Boolean);
		if (!images.coin.length && !images.ribbon.length) return;

		for (let i = 0; i < (W < 768 ? 10 : 20); i++) spawnAmbient(true);
		requestAnimationFrame(frame);

		// 進場：標題後方撒幣 + 兩側彩帶
		setTimeout(() => {
			const c = centerOf('.hero__title');
			burst({ x: c.x, y: c.y, count: W < 768 ? 28 : 46, power: 950, spread: Math.PI * 1.1 });
			burst({ x: 0, y: H * 0.45, count: 14, power: 1000, angle: -Math.PI / 3, spread: 0.7, coinRatio: 0.15 });
			burst({ x: W, y: H * 0.45, count: 14, power: 1000, angle: (-Math.PI * 2) / 3, spread: 0.7, coinRatio: 0.15 });
		}, 500);
	});

	// 按下抽獎：轉盤中心小撒一把
	document.addEventListener('wheel:spin', () => {
		const c = centerOf('.wheel');
		burst({ x: c.x, y: c.y, count: 18, power: 700, spread: Math.PI * 2 });
	});

	// 中獎：畫面下方兩側往上狂撒（在彈窗卡片後方）
	document.addEventListener('wheel:win', () => {
		const n = W < 768 ? 40 : 70;
		burst({ x: W * 0.15, y: H + 20, count: n, power: 1500, angle: -Math.PI / 2 + 0.25, spread: 0.9, coinRatio: 0.75, front: true });
		burst({ x: W * 0.85, y: H + 20, count: n, power: 1500, angle: -Math.PI / 2 - 0.25, spread: 0.9, coinRatio: 0.75, front: true });
	});

	window.CoinFx = { burst };
})();
