/* 2026Crab 會走動的螃蟹：趴在面板上緣橫著走的小螃蟹（生成圖素材，三個版本共用 img/crab/）
 * - 只在面板之間的空隙走動，不蓋到文字與按鈕；經過標題牌匾時從牌匾後方穿過
 * - 滑鼠靠近會加速逃開；點到牠會舉螯、說一句話、噴幾枚金幣，然後落荒而逃
 * - 只有畫面上看得到的螃蟹才會動；「減少動態」時螃蟹原地不動，仍可點擊
 */
(function () {
	const DIR = (window.EVENT_CONFIG || {}).crab || 'img/crab';
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const LINES = ['蟹蟹有你！', '秋意情浓～', '别抓我，我横着走！', '夹你哦～', '阳澄湖的，鲜！', '礼金最高 8,888，一路发！'];
	const FRAMES = ['walk-1', 'walk-2', 'up', 'snap'];
	// 預先載入四個姿勢，換圖時不閃爍
	FRAMES.forEach((f) => (new Image().src = `${DIR}/${f}.png`));

	const crabs = [];
	let caught = 0;

	function make(panel, i) {
		const el = document.createElement('button');
		el.className = 'crawler';
		el.setAttribute('aria-label', '小螃蟹');
		el.innerHTML = `<img src="${DIR}/walk-1.png" alt="" /><span class="crawler__say" hidden></span>`;
		panel.prepend(el);
		const c = {
			el,
			img: el.firstChild,
			say: el.lastChild,
			panel,
			x: 0.12 + ((i * 0.37) % 0.7), // 起始位置（佔面板寬度的比例）
			dir: i % 2 ? -1 : 1,
			speed: 0,
			pause: 0.6 + i * 0.8, // 停留秒數
			pose: '', // 暫時固定的姿勢
			poseT: 0,
			step: 0,
			visible: false,
			flee: 0,
		};
		el.addEventListener('click', () => poke(c));
		crabs.push(c);
		place(c);
		return c;
	}
	function setFrame(c, name) {
		if (c.frame === name) return;
		c.frame = name;
		c.img.src = `${DIR}/${name}.png`;
	}
	function place(c) {
		c.el.style.left = `${c.x * 100}%`;
		c.el.style.setProperty('--tilt', `${c.speed ? c.dir * 5 : 0}deg`);
	}
	// 點到螃蟹：舉螯、說話、噴幾枚金幣，然後往反方向逃
	function poke(c) {
		caught++;
		c.pose = 'up';
		c.poseT = 0.7;
		c.pause = 0.7;
		c.flee = 2.2;
		c.dir = c.x > 0.5 ? -1 : 1;
		c.say.textContent = caught % 5 === 0 ? `被你抓到 ${caught} 次啦！` : LINES[(caught - 1) % LINES.length];
		c.say.hidden = false;
		c.say.classList.toggle('is-left', c.x > 0.7);
		c.say.classList.toggle('is-right', c.x < 0.3);
		clearTimeout(c.sayTimer);
		c.sayTimer = setTimeout(() => (c.say.hidden = true), 1900);
		if (!reduceMotion) {
			c.el.classList.remove('is-hop');
			void c.el.offsetWidth;
			c.el.classList.add('is-hop');
		}
		if (window.CoinFx) {
			const r = c.el.getBoundingClientRect();
			window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 10, power: 520 });
		}
	}

	// 滑鼠靠近時逃開
	let mouse = null;
	if (matchMedia('(hover: hover)').matches) {
		document.addEventListener('pointermove', (e) => (mouse = { x: e.clientX, y: e.clientY }));
		document.addEventListener('pointerleave', () => (mouse = null));
	}

	let last = 0;
	function tick(now) {
		const dt = Math.min(0.05, (now - last) / 1000 || 0);
		last = now;
		crabs.forEach((c) => {
			if (!c.visible) return;
			const w = c.panel.clientWidth;
			if (c.poseT > 0) c.poseT -= dt;
			else c.pose = '';
			if (c.flee > 0) c.flee -= dt;
			// 滑鼠在附近：往遠離滑鼠的方向跑
			if (mouse && c.flee <= 0 && !c.pose) {
				const r = c.el.getBoundingClientRect();
				const dx = r.left + r.width / 2 - mouse.x;
				const dy = r.top + r.height / 2 - mouse.y;
				if (Math.abs(dx) < 110 && Math.abs(dy) < 90) {
					c.dir = dx >= 0 ? 1 : -1;
					c.flee = 0.9;
					c.pause = 0;
				}
			}
			if (c.pause > 0) {
				c.pause -= dt;
				c.speed = 0;
				// 停下來時偶爾夾一下螯
				setFrame(c, c.pose || (c.pause % 1.6 < 0.28 ? 'snap' : 'walk-1'));
			} else {
				c.speed = (c.flee > 0 ? 250 : 62) / w; // 每秒走過的比例
				c.x += c.dir * c.speed * dt;
				c.step += dt * (c.flee > 0 ? 16 : 7);
				setFrame(c, c.pose || (Math.floor(c.step) % 2 ? 'walk-2' : 'walk-1'));
				// 走到兩端就掉頭；平常隨機停下來休息
				if (c.x < 0.04) (c.x = 0.04), (c.dir = 1), (c.pause = c.flee > 0 ? 0 : 0.8);
				else if (c.x > 0.96) (c.x = 0.96), (c.dir = -1), (c.pause = c.flee > 0 ? 0 : 0.8);
				else if (c.flee <= 0 && Math.random() < dt * 0.22) {
					c.pause = 0.9 + Math.random() * 1.8;
					if (Math.random() < 0.4) c.dir *= -1;
				}
			}
			place(c);
		});
		requestAnimationFrame(tick);
	}

	// 寬的面板各放一隻
	[...document.querySelectorAll('.panel.intro, .panel.flow-panel, .panel.terms-panel')].forEach(make);
	if (!crabs.length) return;
	if (reduceMotion) return crabs.forEach((c) => setFrame(c, 'snap'));
	const io = new IntersectionObserver((entries) => entries.forEach((e) => (crabs.find((c) => c.el === e.target).visible = e.isIntersecting)), { rootMargin: '80px' });
	crabs.forEach((c) => io.observe(c.el));
	requestAnimationFrame(tick);
})();
