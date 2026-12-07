/* 2025_fifa_cwc 世俱杯專區 — 三個版本共用的示意邏輯
 * 靜態稿的賽程、比分、積分皆為程式產生的示意資料（正式版改接 2025-fifa-cwc-store 的 news / schedule / board）
 * 欄位對應：homeTeamName、awayTeamName、eventTime、homeScore、awayScore、matchGroup、matchExplain；
 *           積分榜 rank、team、matchTimes、win、tie、lose、difference、score
 */
(function () {
	const IMG = (window.EVENT_CONFIG || {}).img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (n) => String(n).padStart(2, '0');

	// 32 支參賽球隊，每 4 支一組（A~H）
	const TEAMS = [
		'帕尔梅拉斯', '波尔图', '开罗国民', '迈阿密国际',
		'巴黎圣日耳曼', '马德里竞技', '博塔弗戈', '西雅图海湾人',
		'拜仁慕尼黑', '奥克兰城', '博卡青年', '本菲卡',
		'弗拉门戈', '突尼斯希望', '切尔西', '洛杉矶FC',
		'河床', '浦和红钻', '蒙特雷', '国际米兰',
		'弗鲁米嫩塞', '多特蒙德', '蔚山现代', '马梅洛迪日落',
		'曼城', '维达德', '艾因', '尤文图斯',
		'皇家马德里', '利雅得新月', '帕丘卡', '萨尔茨堡红牛',
	];
	const GROUPS = 'ABCDEFGH'.split('');
	// 隊徽為生成的通用徽章（不使用真實球會標誌），同組四隊各不相同
	const crest = (t) => `${IMG}/crest-${((t * 5) % 12) + 1}.png`;
	// 淘汰賽階段（對應 API 的 matchGroup 9~12）
	const KO = [
		{ id: 9, name: '16强赛' },
		{ id: 10, name: '1/4决赛' },
		{ id: 11, name: '半决赛' },
		{ id: 12, name: '总决赛' },
	];
	const SLOTS = [0, 3, 6, 9]; // 開賽時刻（時）

	// 固定種子的亂數，示意資料每次載入都一樣
	function rng(seed) {
		return () => {
			seed = (seed + 0x6d2b79f5) | 0;
			let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	// ---------- 產生示意賽程 ----------
	function build(phase) {
		if (phase === 'none') return { matches: [], board: [] };
		const rand = rng(2025);
		const goals = () => [0, 0, 1, 1, 1, 2, 2, 3, 4][Math.floor(rand() * 9)];
		const today = new Date();
		const at = (day, slot) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + day, SLOTS[slot % 4]);
		const matches = [];
		let id = 1;
		// 小組賽：每組三輪、每輪兩場
		const ROUNDS = [
			[[0, 1], [2, 3]],
			[[0, 2], [3, 1]],
			[[3, 0], [1, 2]],
		];
		// 各輪相對今天的起始日：小組賽進行中時第三輪尚未開打
		const startDay = phase === 'group' ? [-6, -3, 1] : [-13, -10, -7];
		ROUNDS.forEach((round, r) => {
			GROUPS.forEach((g, gi) => {
				round.forEach(([a, b], k) => {
					const time = at(startDay[r] + Math.floor(gi / 3), gi * 2 + k);
					const done = time < today;
					matches.push({ id: id++, stage: 'group', gid: gi + 1, label: `${g}组`, home: gi * 4 + a, away: gi * 4 + b, time, hs: done ? goals() : null, as: done ? goals() : null });
				});
			});
		});

		// 積分榜由已完賽的小組賽算出
		const board = TEAMS.map((team, t) => ({ t, team, group: t >> 2, matchTimes: 0, win: 0, tie: 0, lose: 0, gf: 0, difference: 0, score: 0 }));
		matches.forEach((m) => {
			if (m.hs === null) return;
			[[m.home, m.hs, m.as], [m.away, m.as, m.hs]].forEach(([t, f, a]) => {
				const row = board[t];
				row.matchTimes += 1;
				row.gf += f;
				row.difference += f - a;
				if (f > a) (row.win += 1), (row.score += 3);
				else if (f === a) (row.tie += 1), (row.score += 1);
				else row.lose += 1;
			});
		});
		const ranked = GROUPS.map((_, gi) => board.filter((r) => r.group === gi).sort((x, y) => y.score - x.score || y.difference - x.difference || y.gf - x.gf));
		ranked.forEach((rows) => rows.forEach((r, i) => (r.rank = i + 1)));

		// 淘汰賽：小組賽階段全部待定；淘汰賽階段 16 強已完賽、1/4 決賽待開打
		const ko = phase === 'ko';
		const r16 = [[0, 1], [2, 3], [4, 5], [6, 7], [1, 0], [3, 2], [5, 4], [7, 6]].map(([g1, g2], i) => {
			const m = { id: id++, stage: 'ko', gid: 9, label: '16强赛', home: ko ? ranked[g1][0].t : null, away: ko ? ranked[g2][1].t : null, time: at(ko ? -4 + Math.floor(i / 3) : 5 + Math.floor(i / 3), i), hs: null, as: null };
			if (ko) {
				m.hs = goals();
				m.as = goals();
				if (m.hs === m.as) m.hs += 1; // 淘汰賽不留平手
			}
			return m;
		});
		const winner = (m) => (m.hs === null ? null : m.hs > m.as ? m.home : m.away);
		const qf = [0, 2, 4, 6].map((i, k) => ({ id: id++, stage: 'ko', gid: 10, label: '1/4决赛', home: winner(r16[i]), away: winner(r16[i + 1]), time: at(ko ? 1 + Math.floor(k / 2) : 10 + Math.floor(k / 2), k + 1), hs: null, as: null }));
		const sf = [0, 1].map((k) => ({ id: id++, stage: 'ko', gid: 11, label: '半决赛', home: null, away: null, time: at(ko ? 5 + k : 14 + k, 1), hs: null, as: null }));
		const final = { id: id++, stage: 'ko', gid: 12, label: '总决赛', home: null, away: null, time: at(ko ? 9 : 18, 1), hs: null, as: null };
		matches.push(...r16, ...qf, ...sf, final);
		matches.sort((a, b) => a.time - b.time || a.id - b.id);
		return { matches, board: ranked };
	}

	// ---------- 狀態 ----------
	const state = { phase: 'group', stage: 'group', gid: 0, boardGroup: 0, fav: null, expanded: false };
	let data = build('group');
	const LIMIT = 8; // 收合時顯示的場數

	const fmtTime = (d) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
	const teamHtml = (t, side) =>
		t === null
			? `<span class="team team--${side} is-tbd"><i class="team__q">?</i><b>待定</b></span>`
			: `<button class="team team--${side}${t === state.fav ? ' is-fav' : ''}" data-team="${t}"><img src="${crest(t)}" alt="" /><b>${TEAMS[t]}</b></button>`;

	// ---------- 提示 ----------
	const toast = $('[data-toast]');
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
	}

	// ---------- 下一場比賽與倒數 ----------
	function nextMatch() {
		const now = new Date();
		const ups = data.matches.filter((m) => m.time > now && m.home !== null);
		// 有主隊時優先顯示主隊的下一場
		return ups.find((m) => state.fav !== null && (m.home === state.fav || m.away === state.fav)) || ups[0];
	}
	function renderNext() {
		const el = $('[data-next]');
		const m = nextMatch();
		if (!m) return (el.innerHTML = '<p class="next__empty">赛程即将公布，敬请期待</p>');
		el.innerHTML = `<p class="next__tag">${state.fav !== null && (m.home === state.fav || m.away === state.fav) ? '主队下一场' : '下一场'} · ${m.label}<span class="num">${fmtTime(m.time)}</span></p>
			<div class="next__vs">${teamHtml(m.home, 'home')}<i>VS</i>${teamHtml(m.away, 'away')}</div>
			<p class="next__count num" data-count></p>`;
		el.dataset.match = m.id;
		tick();
	}
	function tick() {
		const el = $('[data-count]');
		const m = data.matches.find((x) => String(x.id) === $('[data-next]').dataset.match);
		if (!el || !m) return;
		const s = Math.max(0, Math.floor((m.time - new Date()) / 1000));
		el.innerHTML = `距开赛 <b>${Math.floor(s / 86400)}</b>天 <b>${pad(Math.floor((s % 86400) / 3600))}</b>:<b>${pad(Math.floor((s % 3600) / 60))}</b>:<b>${pad(s % 60)}</b>`;
	}

	// ---------- 賽事前瞻卡片（對應 API 的 news：matchExplain） ----------
	function renderNews() {
		const now = new Date();
		const rankOf = (t) => data.board[t >> 2].find((r) => r.t === t);
		const list = data.matches.filter((m) => m.time > now && m.home !== null).slice(0, 4);
		$('[data-news]').innerHTML = list.length
			? list
					.map((m) => {
						const h = rankOf(m.home);
						const a = rankOf(m.away);
						const explain = `${TEAMS[m.home]}小组赛${h.win}胜${h.tie}平${h.lose}负，积${h.score}分；${TEAMS[m.away]}${a.win}胜${a.tie}平${a.lose}负，积${a.score}分。${h.score === a.score ? '两队势均力敌，胜负难料。' : (h.score > a.score ? TEAMS[m.home] : TEAMS[m.away]) + '状态更佳，值得关注。'}`;
						return `<button class="newsc" data-bet="${m.id}"><span class="newsc__tag">${m.label}<i class="num">${fmtTime(m.time)}</i></span><span class="newsc__vs"><img src="${crest(m.home)}" alt="" /><b>${TEAMS[m.home]}</b><em>VS</em><b>${TEAMS[m.away]}</b><img src="${crest(m.away)}" alt="" /></span><span class="newsc__text">${explain}</span><span class="newsc__go">前往投注 ›</span></button>`;
					})
					.join('')
			: '<p class="empty">暂无赛事前瞻</p>';
	}

	// ---------- 賽程 ----------
	function renderSchedule() {
		$$('[data-stage]').forEach((b) => b.classList.toggle('is-on', b.dataset.stage === state.stage));
		const chips = state.stage === 'group' ? [{ id: 0, name: '全部' }, ...GROUPS.map((g, i) => ({ id: i + 1, name: `${g}组` }))] : [{ id: 0, name: '全部' }, ...KO];
		const favChip = state.fav !== null ? `<button class="chip chip--fav${state.gid === -1 ? ' is-on' : ''}" data-gid="-1"><img src="${crest(state.fav)}" alt="" />只看${TEAMS[state.fav]}</button>` : '';
		$('[data-chips]').innerHTML = chips.map((c) => `<button class="chip${c.id === state.gid ? ' is-on' : ''}" data-gid="${c.id}">${c.name}</button>`).join('') + favChip;

		let list = data.matches.filter((m) => m.stage === state.stage);
		if (state.gid === -1) list = data.matches.filter((m) => m.home === state.fav || m.away === state.fav);
		else if (state.gid) list = list.filter((m) => m.gid === state.gid);
		const shown = state.expanded ? list : list.slice(0, LIMIT);
		$('[data-matches]').innerHTML = shown.length
			? shown
					.map((m, i) => {
						const done = m.hs !== null;
						const fav = state.fav !== null && (m.home === state.fav || m.away === state.fav);
						const mid = done ? `<b class="match__score num"><i class="${m.hs > m.as ? 'is-win' : ''}">${m.hs}</i><em>:</em><i class="${m.as > m.hs ? 'is-win' : ''}">${m.as}</i></b>` : '<b class="match__vs">VS</b>';
						return `<div class="match${done ? ' is-done' : ''}${fav ? ' is-fav' : ''}" data-bet="${m.id}" style="--i:${i}" role="button" tabindex="0">${teamHtml(m.home, 'home')}<div class="match__mid"><span class="match__tag">${m.label}</span>${mid}<span class="match__time num">${fmtTime(m.time)}</span></div>${teamHtml(m.away, 'away')}</div>`;
					})
					.join('')
			: '<p class="empty">暂无赛程</p>';
		const more = $('[data-more]');
		more.hidden = list.length <= LIMIT;
		$('span', more).textContent = state.expanded ? '收起赛事' : '显示全部赛事';
		more.classList.toggle('is-open', state.expanded);
	}

	// ---------- 積分榜 ----------
	function renderBoard() {
		$('[data-board-chips]').innerHTML = GROUPS.map((g, i) => `<button class="chip${i === state.boardGroup ? ' is-on' : ''}" data-board-group="${i}">${g}组</button>`).join('');
		const rows = data.board[state.boardGroup] || [];
		$('[data-board]').innerHTML = rows.length
			? `<thead><tr><th>排名</th><th class="l">球队</th><th>场次</th><th>胜</th><th>平</th><th>负</th><th>净胜球</th><th>积分</th></tr></thead><tbody>${rows
					.map(
						(r, i) =>
							`<tr class="${r.rank <= 2 ? 'is-top' : ''}${r.t === state.fav ? ' is-fav' : ''}" style="--i:${i}"><td><i class="rk">${r.rank}</i></td><td class="l"><button class="team${r.t === state.fav ? ' is-fav' : ''}" data-team="${r.t}"><img src="${crest(r.t)}" alt="" /><b>${r.team}</b></button></td><td>${r.matchTimes}</td><td>${r.win}</td><td>${r.tie}</td><td>${r.lose}</td><td>${r.difference > 0 ? '+' : ''}${r.difference}</td><td><b class="pts">${r.score}</b></td></tr>`
					)
					.join('')}</tbody>`
			: '<tbody><tr><td class="empty">暂无积分榜</td></tr></tbody>';
	}

	function renderFavText() {
		$('[data-fav-text]').innerHTML = state.fav !== null ? `你的主队：<b>${TEAMS[state.fav]}</b>，赛程与积分榜已为你标出它的每一场比赛` : '选一支主队，赛程与积分榜会为你标出它的每一场比赛';
	}
	function renderAll() {
		renderNext();
		renderNews();
		renderSchedule();
		renderBoard();
		renderFavText();
	}

	function setPhase(phase) {
		state.phase = phase;
		data = build(phase);
		state.stage = phase === 'ko' ? 'ko' : 'group';
		state.gid = 0;
		state.expanded = false;
		if (phase === 'none') state.fav = null;
		$$('.demo-bar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === phase)));
		renderAll();
	}

	// ---------- 事件 ----------
	document.addEventListener('click', (e) => {
		const team = e.target.closest('[data-team]');
		if (team) {
			// 點球隊：設為（或取消）我的主隊
			const t = Number(team.dataset.team);
			state.fav = state.fav === t ? null : t;
			if (state.fav === null && state.gid === -1) state.gid = 0;
			if (state.fav !== null) {
				state.boardGroup = t >> 2;
				showToast(`已将「${TEAMS[t]}」设为我的主队`);
				if (window.CoinFx) {
					const r = team.getBoundingClientRect();
					window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 22, power: 650 });
				}
			} else showToast('已取消主队');
			return renderAll();
		}
		const stage = e.target.closest('[data-stage]');
		if (stage) {
			state.stage = stage.dataset.stage;
			state.gid = 0;
			state.expanded = false;
			return renderSchedule();
		}
		const chip = e.target.closest('[data-gid]');
		if (chip) {
			state.gid = Number(chip.dataset.gid);
			state.expanded = state.gid !== 0;
			return renderSchedule();
		}
		const bg = e.target.closest('[data-board-group]');
		if (bg) {
			state.boardGroup = Number(bg.dataset.boardGroup);
			return renderBoard();
		}
		if (e.target.closest('[data-more]')) {
			state.expanded = !state.expanded;
			return renderSchedule();
		}
		const bet = e.target.closest('[data-bet]');
		if (bet) {
			const m = data.matches.find((x) => String(x.id) === bet.dataset.bet);
			return showToast(m && m.home !== null ? `示意：前往投注「${TEAMS[m.home]} VS ${TEAMS[m.away]}」` : '示意：对阵待定，敬请期待');
		}
		if (e.target.closest('[data-go]')) return showToast('示意：前往「体育投注」');
		if (e.target.closest('[data-top]')) return window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
		const phase = e.target.closest('[data-phase]');
		if (phase) setPhase(phase.dataset.phase);
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' && e.target.matches('.match')) e.target.click();
	});
	setInterval(tick, 1000);

	// ---------- 初始化 ----------
	setPhase('group');
})();
