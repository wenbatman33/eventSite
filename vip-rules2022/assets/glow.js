/* vip-rules2022 金光效果：取代飄落物，整頁金光熠熠
 * - 一律畫在內容後方，不遮擋文字、徽章與按鈕
 * - 平常：金粉微光緩緩上浮、星芒隨機閃爍
 * - 進場與升級：光環擴散 + 火花迸射
 * 對外介面沿用 window.CoinFx.burst({ x, y, count, power })，vip.js 不用改
 */
(function () {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const page = document.querySelector('.page') || document.body;
	const canvas = document.createElement('canvas');
	canvas.className = 'fx-canvas';
	canvas.setAttribute('aria-hidden', 'true');
	Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '0' });
	page.prepend(canvas);
	const ctx = canvas.getContext('2d');

	let W = 0;
	let H = 0;
	function resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		W = window.innerWidth;
		H = window.innerHeight;
		canvas.width = W * dpr;
		canvas.height = H * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}
	resize();
	window.addEventListener('resize', resize);

	const rand = (a, b) => a + Math.random() * (b - a);

	// ---------- 預先畫好兩種光點，逐格只需貼圖 ----------
	// 柔光點：金粉
	function makeDot() {
		const c = document.createElement('canvas');
		c.width = c.height = 64;
		const g = c.getContext('2d');
		const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
		grad.addColorStop(0, 'rgba(255, 250, 225, 1)');
		grad.addColorStop(0.25, 'rgba(255, 214, 120, 0.75)');
		grad.addColorStop(1, 'rgba(255, 180, 60, 0)');
		g.fillStyle = grad;
		g.fillRect(0, 0, 64, 64);
		return c;
	}
	// 十字星芒：中心亮點加上兩道細長的光
	function makeStar() {
		const S = 128;
		const c = document.createElement('canvas');
		c.width = c.height = S;
		const g = c.getContext('2d');
		g.translate(S / 2, S / 2);
		for (const [sx, sy] of [
			[1, 0.07],
			[0.07, 1],
			[0.45, 0.04],
		]) {
			g.save();
			if (sx === 0.45) g.rotate(Math.PI / 4);
			g.scale(sx, sy);
			const grad = g.createRadialGradient(0, 0, 0, 0, 0, S / 2);
			grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
			grad.addColorStop(0.3, 'rgba(255, 226, 150, 0.8)');
			grad.addColorStop(1, 'rgba(255, 190, 70, 0)');
			g.fillStyle = grad;
			g.beginPath();
			g.arc(0, 0, S / 2, 0, Math.PI * 2);
			g.fill();
			g.restore();
		}
		const core = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.16);
		core.addColorStop(0, 'rgba(255, 255, 255, 1)');
		core.addColorStop(1, 'rgba(255, 220, 140, 0)');
		g.fillStyle = core;
		g.beginPath();
		g.arc(0, 0, S * 0.16, 0, Math.PI * 2);
		g.fill();
		return c;
	}
	const DOT = makeDot();
	const STAR = makeStar();

	const dust = []; // 金粉
	const stars = []; // 星芒
	const sparks = []; // 迸射的火花
	const rings = []; // 擴散的光環

	function addDust(initial) {
		const depth = rand(0.4, 1);
		dust.push({
			x: rand(0, W),
			y: initial ? rand(0, H) : H + 10,
			r: rand(1.5, 4.5) * depth,
			vy: -rand(10, 34) * depth,
			sway: rand(0, 6.28),
			amp: rand(6, 20),
			tw: rand(0, 6.28),
			tws: rand(1.2, 3.2),
			a: rand(0.35, 0.9) * depth,
		});
	}
	function addStar() {
		stars.push({ x: rand(0, W), y: rand(0, H), size: rand(18, 54), life: 0, dur: rand(0.9, 1.7), rot: rand(-0.3, 0.3) });
	}

	// 光環擴散 + 火花迸射
	function burst(opts) {
		const o = Object.assign({ x: W / 2, y: H / 2, count: 24, power: 700 }, opts);
		rings.push({ x: o.x, y: o.y, life: 0, dur: 0.7, max: 60 + o.power * 0.22 });
		const n = Math.min(o.count, 70);
		for (let i = 0; i < n && sparks.length < 260; i++) {
			const a = rand(0, Math.PI * 2);
			const v = o.power * rand(0.25, 0.7);
			sparks.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: rand(10, 30), life: 0, dur: rand(0.6, 1.2), star: Math.random() < 0.55 });
		}
	}

	let last = 0;
	function frame(t) {
		const dt = Math.min((t - last) / 1000 || 0, 0.05);
		last = t;
		ctx.clearRect(0, 0, W, H);
		ctx.globalCompositeOperation = 'lighter';

		const dustTarget = W < 768 ? 26 : 54;
		if (dust.length < dustTarget && Math.random() < 0.3) addDust(false);
		const starTarget = W < 768 ? 4 : 8;
		if (stars.length < starTarget && Math.random() < 0.06) addStar();

		for (let i = dust.length - 1; i >= 0; i--) {
			const p = dust[i];
			p.y += p.vy * dt;
			p.sway += dt * 0.9;
			p.tw += dt * p.tws;
			if (p.y < -20) {
				dust.splice(i, 1);
				continue;
			}
			const x = p.x + Math.cos(p.sway) * p.amp;
			ctx.globalAlpha = p.a * (0.45 + 0.55 * Math.sin(p.tw) ** 2);
			const d = p.r * 6;
			ctx.drawImage(DOT, x - d / 2, p.y - d / 2, d, d);
		}

		for (let i = stars.length - 1; i >= 0; i--) {
			const s = stars[i];
			s.life += dt;
			const k = s.life / s.dur;
			if (k >= 1) {
				stars.splice(i, 1);
				continue;
			}
			// 先放大再淡出
			const e = Math.sin(k * Math.PI);
			const d = s.size * (0.4 + e);
			ctx.globalAlpha = e * 0.9;
			ctx.save();
			ctx.translate(s.x, s.y);
			ctx.rotate(s.rot + k * 0.5);
			ctx.drawImage(STAR, -d / 2, -d / 2, d, d);
			ctx.restore();
		}

		for (let i = rings.length - 1; i >= 0; i--) {
			const r = rings[i];
			r.life += dt;
			const k = r.life / r.dur;
			if (k >= 1) {
				rings.splice(i, 1);
				continue;
			}
			const e = 1 - Math.pow(1 - k, 3);
			ctx.globalAlpha = (1 - k) * 0.8;
			ctx.strokeStyle = 'rgba(255, 224, 140, 1)';
			ctx.lineWidth = 10 * (1 - k) + 1;
			ctx.beginPath();
			ctx.arc(r.x, r.y, r.max * e, 0, Math.PI * 2);
			ctx.stroke();
		}

		for (let i = sparks.length - 1; i >= 0; i--) {
			const p = sparks[i];
			p.life += dt;
			const k = p.life / p.dur;
			if (k >= 1) {
				sparks.splice(i, 1);
				continue;
			}
			// 快速減速，像光點往外散開後停住淡出
			p.vx *= 1 - 3.2 * dt;
			p.vy *= 1 - 3.2 * dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			ctx.globalAlpha = (1 - k) * (0.6 + 0.4 * Math.sin(p.life * 30));
			const d = p.size * (1 - k * 0.5);
			ctx.drawImage(p.star ? STAR : DOT, p.x - d / 2, p.y - d / 2, d, d);
		}

		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = 'source-over';
		requestAnimationFrame(frame);
	}

	for (let i = 0; i < (W < 768 ? 18 : 38); i++) addDust(true);
	requestAnimationFrame(frame);

	// 進場：標題後方一圈金光
	setTimeout(() => {
		const el = document.querySelector('.hero__title');
		if (!el) return;
		const r = el.getBoundingClientRect();
		burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: W < 768 ? 26 : 46, power: 1100 });
	}, 500);

	window.CoinFx = { burst };
})();
