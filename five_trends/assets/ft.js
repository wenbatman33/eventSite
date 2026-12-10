/* five_trends 五大联赛 — 三個版本共用的示意邏輯
 * 靜態稿的賽事、比分、分析文章與活動橫幅皆為示意資料（正式版由 API 提供）
 * 欄位對應：news（homeTeamName / awayTeamName / eventTime / homeExplain / awayExplain / matchExplain）、
 *           schedule（isLive：1 進行中、2 未開始或已結束；homeScore / awayScore）、bannerBot（底部活動橫幅）
 */
(function () {
	const IMG = (window.EVENT_CONFIG || {}).img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (n) => String(n).padStart(2, '0');

	// 聯賽順序與原頁相同；隊名為示意，隊徽使用生成的通用徽章（不使用真實隊徽）
	const LEAGUES = [
		{ id: 3, name: '英超', teams: ['曼城', '阿森纳', '利物浦', '切尔西', '曼联', '热刺', '纽卡斯尔', '阿斯顿维拉', '布莱顿', '西汉姆联'] },
		{ id: 5, name: '意甲', teams: ['国际米兰', 'AC米兰', '尤文图斯', '那不勒斯', '罗马', '拉齐奥', '亚特兰大', '佛罗伦萨', '博洛尼亚', '都灵'] },
		{ id: 6, name: '德甲', teams: ['拜仁慕尼黑', '多特蒙德', '勒沃库森', '莱比锡', '法兰克福', '斯图加特', '沃尔夫斯堡', '弗赖堡', '门兴', '柏林联合'] },
		{ id: 4, name: '西甲', teams: ['皇家马德里', '巴塞罗那', '马德里竞技', '塞维利亚', '皇家社会', '比利亚雷亚尔', '皇家贝蒂斯', '毕尔巴鄂竞技', '瓦伦西亚', '赫罗纳'] },
		{ id: 7, name: '法甲', teams: ['巴黎圣日耳曼', '马赛', '摩纳哥', '里昂', '里尔', '尼斯', '朗斯', '雷恩', '斯特拉斯堡', '南特'] },
	];
	const PROMOS = [
		{ title: '首存豪礼', text: '新会员首次存款，立享专属红利', go: '首存优惠' },
		{ title: '串关加赔', text: '五大联赛串关投注，赔率额外加成', go: '串关加赔' },
		{ title: '周周返水', text: '体育投注每周结算，返水无上限', go: '体育返水' },
	];

	function rng(seed) {
		return () => {
			seed = (seed + 0x6d2b79f5) | 0;
			let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	const state = { league: 0, phase: 'live', news: 0, expanded: false, slide: 0 };
	let data = { matches: [], news: [] };

	const crest = (li, t) => `${IMG}/crest-${((t * 5 + li * 3) % 12) + 1}.png`;
	const fmtTime = (d) => `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

	// ---------- 產生示意賽程與分析 ----------
	function build() {
		if (state.phase === 'none') return { matches: [], news: [] };
		const li = state.league;
		const L = LEAGUES[li];
		const rand = rng(100 + L.id);
		const goals = () => [0, 0, 1, 1, 1, 2, 2, 3][Math.floor(rand() * 8)];
		const now = new Date();
		const at = (day, hour) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, hour, 30);
		const matches = [];
		// 三輪賽事：上一輪已結束、本輪進行中與即將開打、下一輪未開始
		[-3, 0, 4].forEach((base, r) => {
			const order = L.teams.map((_, i) => i);
			for (let i = order.length - 1; i > 0; i--) {
				const j = Math.floor(rand() * (i + 1));
				[order[i], order[j]] = [order[j], order[i]];
			}
			for (let k = 0; k < 5; k++) {
				const time = at(base + (k > 2 ? 1 : 0), [19, 21, 23, 20, 22][k]);
				const done = time < now;
				matches.push({ id: r * 10 + k, home: order[k * 2], away: order[k * 2 + 1], time, hs: done ? goals() : null, as: done ? goals() : null, live: false });
			}
		});
		matches.sort((a, b) => a.time - b.time);
		const ups = matches.filter((m) => m.hs === null);
		if (state.phase === 'live' && ups[0]) Object.assign(ups[0], { time: new Date(now.getTime() - 50 * 60000), live: true, hs: goals(), as: goals() });
		// 熱門賽事：進行中與即將開打的前四場
		const formOf = () => Array.from({ length: 5 }, () => '胜平负'[Math.floor(rand() * 3)]).join(' ');
		const news = matches
			.filter((m) => m.live || m.hs === null)
			.slice(0, 4)
			.map((m) => {
				const h = L.teams[m.home];
				const a = L.teams[m.away];
				const hf = formOf();
				const af = formOf();
				const pick = rand() < 0.5 ? h : a;
				return {
					m,
					home: `${h}近五场战绩为 ${hf}，主场进攻效率稳定，场均射门次数位居${L.name}前列。中场控制力是球队的最大优势，但后防线在定位球防守上仍有隐患，需要留意对手的高空球战术。`,
					away: `${a}近五场战绩为 ${af}，客场作战以防守反击为主，转换速度很快。锋线球员近期状态回升，不过连续作战后体能储备是一大考验，下半场的表现值得关注。`,
					match: `本场${L.name}焦点战，两队近年交手互有胜负。综合近期状态与阵容完整度，<b>${pick}</b>略占上风；预计比赛节奏偏快，双方都有进球机会，可关注大球方向。`,
				};
			});
		return { matches, news };
	}

	// ---------- 提示 ----------
	const toast = $('[data-toast]');
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
	}

	const teamHtml = (t, side) => `<span class="team team--${side}"><img src="${crest(state.league, t)}" alt="" /><b>${LEAGUES[state.league].teams[t]}</b></span>`;

	// ---------- 聯賽切換 ----------
	function renderLeagues() {
		$('[data-leagues]').innerHTML = LEAGUES.map((l, i) => `<button class="league${i === state.league ? ' is-on' : ''}" role="tab" aria-selected="${i === state.league}" data-league="${i}">${l.name}</button>`).join('');
	}

	// ---------- 熱門賽事 ----------
	function renderHot() {
		const has = data.news.length > 0;
		$('[data-hot-empty]').hidden = has;
		$$('.hot .hint, .hot__list, .hot__sides, .verdict').forEach((el) => (el.hidden = !has));
		if (!has) return;
		const L = LEAGUES[state.league];
		$('[data-hot]').innerHTML = data.news
			.map((n, i) => {
				const m = n.m;
				return `<button class="hotc${i === state.news ? ' is-on' : ''}" data-news="${i}" aria-pressed="${i === state.news}">${teamHtml(m.home, 'home')}<span class="hotc__mid"><small>${L.name}</small><b>VS</b><i class="num">${m.live ? '进行中' : fmtTime(m.time)}</i></span>${teamHtml(m.away, 'away')}</button>`;
			})
			.join('');
		const n = data.news[state.news];
		$('[data-home-text]').textContent = n.home;
		$('[data-away-text]').textContent = n.away;
		$('[data-match-text]').innerHTML = n.match;
		// 切換文章時輕輕淡入
		if (!reduceMotion)
			$$('.side, .verdict').forEach((el) => {
				el.classList.remove('is-in');
				void el.offsetWidth;
				el.classList.add('is-in');
			});
	}

	// ---------- 賽程分佈 ----------
	function matchHtml(m, i) {
		const L = LEAGUES[state.league];
		const done = m.hs !== null && !m.live;
		const mid = m.hs === null ? `<b class="match__vs">VS</b><span class="match__time num">${fmtTime(m.time)}</span>` : `<b class="match__score num"><i class="${m.hs > m.as ? 'is-win' : ''}">${m.hs}</i><em>VS</em><i class="${m.as > m.hs ? 'is-win' : ''}">${m.as}</i></b><span class="mflag ${m.live ? 'mflag--live' : 'mflag--done'}">${m.live ? '进行中' : '已结束'}</span>`;
		return `<div class="match${done ? ' is-done' : ''}${m.live ? ' is-live' : ''}" data-bet="${m.id}" style="--i:${i}" role="button" tabindex="0">${teamHtml(m.home, 'home')}<div class="match__mid"><span class="match__tag">${L.name}</span>${mid}</div>${teamHtml(m.away, 'away')}</div>`;
	}
	function renderSchedule() {
		$('#schedule').hidden = !data.matches.length;
		if (!data.matches.length) return;
		// 未展開時只顯示進行中與未開始的賽事；展開後依已結束、進行中、未開賽排列
		const list = state.expanded ? data.matches : data.matches.filter((m) => m.live || m.hs === null).slice(0, 6);
		$('[data-matches]').innerHTML = list.map(matchHtml).join('');
		$('[data-more]').classList.toggle('is-open', state.expanded);
		$('[data-more] span').textContent = state.expanded ? '收起赛事' : '更多精彩赛事';
	}

	// ---------- 專屬活動輪播 ----------
	let timer;
	function renderPromo() {
		$('[data-track]').innerHTML = PROMOS.map((p, i) => `<button class="slide" data-promo="${i}" style="background-image:url(${IMG}/promo-${i + 1}.png)"><span class="slide__text"><b>${p.title}</b><i>${p.text}</i><em>立即查看 ›</em></span></button>`).join('');
		$('[data-dots]').innerHTML = PROMOS.map((_, i) => `<button data-dot="${i}" aria-label="第 ${i + 1} 张"></button>`).join('');
		goSlide(0);
	}
	function goSlide(i) {
		state.slide = (i + PROMOS.length) % PROMOS.length;
		$('[data-track]').style.transform = `translateX(${-100 * state.slide}%)`;
		$$('[data-dot]').forEach((d, k) => d.classList.toggle('is-on', k === state.slide));
		clearInterval(timer);
		if (!reduceMotion) timer = setInterval(() => goSlide(state.slide + 1), 2500);
	}

	function renderAll() {
		data = build();
		state.news = 0;
		renderLeagues();
		renderHot();
		renderSchedule();
		$$('.demo-bar [data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === state.phase)));
	}

	// ---------- 事件 ----------
	document.addEventListener('click', (e) => {
		const t = e.target;
		const lg = t.closest('[data-league]');
		if (lg) {
			state.league = Number(lg.dataset.league);
			state.expanded = false;
			return renderAll();
		}
		const nw = t.closest('[data-news]');
		if (nw) {
			state.news = Number(nw.dataset.news);
			return renderHot();
		}
		if (t.closest('[data-go]')) {
			const n = data.news[state.news];
			const L = LEAGUES[state.league];
			if (window.CoinFx) {
				const r = t.closest('[data-go]').getBoundingClientRect();
				window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 36, power: 900 });
			}
			return showToast(`示意：前往投注「${L.teams[n.m.home]} VS ${L.teams[n.m.away]}」`);
		}
		const bet = t.closest('[data-bet]');
		if (bet) {
			const m = data.matches.find((x) => String(x.id) === bet.dataset.bet);
			const L = LEAGUES[state.league];
			return showToast(`示意：前往投注「${L.teams[m.home]} VS ${L.teams[m.away]}」`);
		}
		if (t.closest('[data-more]')) {
			state.expanded = !state.expanded;
			return renderSchedule();
		}
		const dot = t.closest('[data-dot]');
		if (dot) return goSlide(Number(dot.dataset.dot));
		const promo = t.closest('[data-promo]');
		if (promo) return showToast(`示意：前往「${PROMOS[promo.dataset.promo].go}」活动页`);
		const jump = t.closest('[data-jump]');
		if (jump) {
			const id = jump.dataset.jump;
			const top = id === 'top' ? 0 : document.getElementById(id).getBoundingClientRect().top + scrollY - 40;
			return window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
		}
		const phase = t.closest('[data-phase]');
		if (phase) {
			state.phase = phase.dataset.phase;
			state.expanded = false;
			renderAll();
		}
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' && e.target.matches('.match')) e.target.click();
	});
	// 滑鼠停在輪播上時暫停
	const car = $('[data-carousel]');
	car.addEventListener('pointerenter', () => clearInterval(timer));
	car.addEventListener('pointerleave', () => goSlide(state.slide));

	renderPromo();
	renderAll();
})();
