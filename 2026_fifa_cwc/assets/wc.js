/* 2026_fifa_cwc 2026 世界杯 — 三個版本共用的示意邏輯
 * 靜態稿的賽程、比分、積分、推單與競猜皆為程式產生的示意資料（正式版改接 2026-fifa-cwc-store）
 * 欄位對應：schedule（homeTeamName / awayTeamName / eventTime / homeScore / awayScore / matchType / matchGroup /
 *           sportEventIsLive / isRedPacket）、news（matchExplain）、quiz（matchQuizMemberHomeScore / AwayScore）、
 *           rankTeam（rank / teamName / totalMatches / winCount / drawCount / lossCount / goalDiff / points）
 */
(function () {
	const IMG = (window.EVENT_CONFIG || {}).img || 'img/v1';
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const pad = (n) => String(n).padStart(2, '0');

	// 48 支參賽球隊，每 4 支一組（A~L）；分組為示意
	const TEAMS = [
		'墨西哥', '韩国', '南非', '丹麦',
		'加拿大', '瑞士', '卡塔尔', '意大利',
		'巴西', '摩洛哥', '苏格兰', '海地',
		'美国', '澳大利亚', '巴拉圭', '土耳其',
		'德国', '厄瓜多尔', '科特迪瓦', '库拉索',
		'荷兰', '日本', '突尼斯', '波兰',
		'比利时', '伊朗', '埃及', '新西兰',
		'西班牙', '乌拉圭', '沙特阿拉伯', '佛得角',
		'法国', '塞内加尔', '挪威', '伊拉克',
		'阿根廷', '奥地利', '阿尔及利亚', '约旦',
		'葡萄牙', '哥伦比亚', '乌兹别克斯坦', '牙买加',
		'英格兰', '克罗地亚', '加纳', '巴拿马',
	];
	const GROUPS = 'ABCDEFGHIJKL'.split('');
	// 隊徽為生成的通用徽章（不使用真實國旗與隊徽），同組四隊各不相同
	const crest = (t) => `${IMG}/crest-${((t * 5) % 12) + 1}.png`;
	const SLOTS = [0, 3, 6, 9];
	const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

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
		const rand = rng(2026);
		const goals = () => [0, 0, 1, 1, 1, 2, 2, 3, 4][Math.floor(rand() * 9)];
		const now = new Date();
		const at = (day, slot) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, SLOTS[slot % 4]);
		const matches = [];
		let id = 1;
		const ROUNDS = [
			[[0, 1], [2, 3]],
			[[0, 2], [3, 1]],
			[[3, 0], [1, 2]],
		];
		// 各輪相對今天的起始日：小組賽進行中時第三輪尚未開打
		const startDay = phase === 'group' ? [-8, -4, 0] : [-16, -12, -8];
		ROUNDS.forEach((round, r) => {
			GROUPS.forEach((g, gi) => {
				round.forEach(([a, b], k) => {
					const time = at(startDay[r] + Math.floor(gi / 3), gi * 2 + k);
					const done = time < now;
					matches.push({ id: id++, type: '小组赛', gid: gi + 1, label: `${g}组`, home: gi * 4 + a, away: gi * 4 + b, time, hs: done ? goals() : null, as: done ? goals() : null });
				});
			});
		});

		// 積分榜由已完賽的小組賽算出
		const board = TEAMS.map((team, t) => ({ t, team, group: t >> 2, total: 0, win: 0, draw: 0, loss: 0, gf: 0, diff: 0, points: 0 }));
		matches.forEach((m) => {
			if (m.hs === null) return;
			[[m.home, m.hs, m.as], [m.away, m.as, m.hs]].forEach(([t, f, a]) => {
				const row = board[t];
				row.total += 1;
				row.gf += f;
				row.diff += f - a;
				if (f > a) (row.win += 1), (row.points += 3);
				else if (f === a) (row.draw += 1), (row.points += 1);
				else row.loss += 1;
			});
		});
		const ranked = GROUPS.map((_, gi) => board.filter((r) => r.group === gi).sort((x, y) => y.points - x.points || y.diff - x.diff || y.gf - x.gf));
		ranked.forEach((rows) => rows.forEach((r, i) => (r.rank = i + 1)));

		// 淘汰賽：本屆多一輪 32 強；小組賽階段全部待定，淘汰賽階段 32 強已完賽、16 強待開打
		const ko = phase === 'ko';
		const pairs = [...GROUPS.map((_, i) => [ranked[i][0].t, ranked[(i + 1) % 12][1].t]), ...[0, 1, 2, 3].map((i) => [ranked[i][2].t, ranked[i + 6][2].t])];
		const r32 = pairs.map(([h, a], i) => {
			const m = { id: id++, type: '淘汰赛', gid: 13, label: '32强赛', home: ko ? h : null, away: ko ? a : null, time: at(ko ? -5 + Math.floor(i / 4) : 5 + Math.floor(i / 4), i), hs: null, as: null };
			if (ko) {
				m.hs = goals();
				m.as = goals();
				if (m.hs === m.as) m.hs += 1; // 淘汰賽不留平手
			}
			return m;
		});
		const winner = (m) => (m.hs === null ? null : m.hs > m.as ? m.home : m.away);
		const r16 = [0, 2, 4, 6, 8, 10, 12, 14].map((i, k) => ({ id: id++, type: '淘汰赛', gid: 14, label: '16强赛', home: winner(r32[i]), away: winner(r32[i + 1]), time: at(ko ? Math.floor(k / 3) : 10 + Math.floor(k / 3), k + 1), hs: null, as: null }));
		const rest = [
			...[0, 1, 2, 3].map((k) => ({ label: '1/4决赛', gid: 15, day: (ko ? 4 : 14) + Math.floor(k / 2), slot: k })),
			...[0, 1].map((k) => ({ label: '半决赛', gid: 16, day: (ko ? 7 : 17) + k, slot: 1 })),
			{ label: '决赛', gid: 17, day: ko ? 11 : 21, slot: 1 },
		].map((x) => ({ id: id++, type: '淘汰赛', gid: x.gid, label: x.label, home: null, away: null, time: at(x.day, x.slot), hs: null, as: null }));
		matches.push(...r32, ...r16, ...rest);
		matches.sort((a, b) => a.time - b.time || a.id - b.id);

		// 示意：挑一場正在滾球（有直播），下一場開放競猜，再下一場為「即將登場」
		const ups = matches.filter((m) => m.time > now && m.home !== null);
		if (ups[0]) Object.assign(ups[0], { time: new Date(now.getTime() - 40 * 60000), live: true, hs: 1, as: 0 });
		if (ups[1]) Object.assign(ups[1], { time: new Date(now.getTime() + 95 * 60000), quiz: 'now' });
		if (ups[2]) ups[2].quiz = 'next';
		ups.forEach((m, i) => (m.packet = i % 3 === 1));
		matches.sort((a, b) => a.time - b.time || a.id - b.id);
		return { matches, board: ranked };
	}

	// ---------- 狀態 ----------
	const state = { phase: 'group', day: '', expanded: false, boardGroup: 0, quiz: 'open', editing: false, guess: null, records: [], f: { type: '', group: '', status: '', event: '' } };
	let data = build('group');

	const fmtTime = (d) => `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
	const dayKey = (d) => `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
	const isDone = (m) => m.hs !== null && !m.live;
	const teamHtml = (t, side) =>
		t === null ? `<span class="team team--${side} is-tbd"><i class="team__q">?</i><b>待定</b></span>` : `<span class="team team--${side}"><img src="${crest(t)}" alt="" /><b>${TEAMS[t]}</b></span>`;

	// ---------- 提示與彈窗 ----------
	const toast = $('[data-toast]');
	let toastTimer;
	function showToast(msg) {
		toast.textContent = msg;
		toast.classList.add('show');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
	}
	const pop = $('[data-pop]');
	function openPop(html) {
		$('[data-pop-body]').innerHTML = html;
		pop.hidden = false;
		$('[data-pop-close]').focus();
	}
	const closePop = () => (pop.hidden = true);

	// ---------- 錨點導覽 ----------
	function renderAnchors() {
		const secs = $$('[data-sec]').filter((s) => !s.hidden);
		$('[data-anchors]').innerHTML = `<div class="anchors__pill"><button data-anchor="home" class="is-on">首页</button>${secs.map((s) => `<button data-anchor="${s.id}">${s.dataset.sec}</button>`).join('')}<button data-anchor="deposit">存款</button></div>`;
	}
	function syncAnchor() {
		const line = innerHeight * 0.35;
		let cur = 'home';
		$$('[data-sec]').forEach((s) => {
			if (!s.hidden && s.getBoundingClientRect().top < line) cur = s.id;
		});
		$$('[data-anchor]').forEach((b) => b.classList.toggle('is-on', b.dataset.anchor === cur));
		$('[data-anchors]').classList.toggle('is-stuck', scrollY > 80);
	}

	// ---------- 下一場比賽與倒數 ----------
	function renderNext() {
		const el = $('[data-next]');
		const m = data.matches.find((x) => x.time > new Date() && x.home !== null);
		if (!m) return (el.innerHTML = '<p class="next__empty">赛程即将公布，敬请期待</p>');
		el.innerHTML = `<p class="next__tag">下一场 · ${m.label}<span class="num">${fmtTime(m.time)}</span></p>
			<div class="next__vs">${teamHtml(m.home, 'home')}<i>VS</i>${teamHtml(m.away, 'away')}</div>
			<p class="next__count num" data-count></p>`;
		el.dataset.match = m.id;
	}
	function tick() {
		const el = $('[data-count]');
		const m = data.matches.find((x) => String(x.id) === $('[data-next]').dataset.match);
		if (el && m) {
			const s = Math.max(0, Math.floor((m.time - new Date()) / 1000));
			el.innerHTML = `距开赛 <b>${Math.floor(s / 86400)}</b>天 <b>${pad(Math.floor((s % 86400) / 3600))}</b>:<b>${pad(Math.floor((s % 3600) / 60))}</b>:<b>${pad(s % 60)}</b>`;
		}
		const left = $('[data-quiz-left]');
		const q = quizMatch();
		if (left && q) left.textContent = Math.max(0, Math.ceil((q.time - new Date()) / 60000));
	}

	// ---------- 推單（對應 API 的 news：matchExplain） ----------
	function explainOf(m) {
		const rankOf = (t) => data.board[t >> 2].find((r) => r.t === t);
		const h = rankOf(m.home);
		const a = rankOf(m.away);
		const better = h.points === a.points ? null : h.points > a.points ? m.home : m.away;
		return `${TEAMS[m.home]}小组赛 ${h.win} 胜 ${h.draw} 平 ${h.loss} 负，积 ${h.points} 分，净胜球 ${h.diff > 0 ? '+' : ''}${h.diff}；${TEAMS[m.away]} ${a.win} 胜 ${a.draw} 平 ${a.loss} 负，积 ${a.points} 分，净胜球 ${a.diff > 0 ? '+' : ''}${a.diff}。${better === null ? '两队势均力敌，胜负难料，可关注平局与小球方向。' : `${TEAMS[better]}近期状态更佳，攻防两端都更稳定，本场值得重点关注。`}`;
	}
	function renderNews() {
		const list = data.matches.filter((m) => m.time > new Date() && m.home !== null).slice(0, 4);
		$('#news').hidden = !list.length;
		$('[data-news]').innerHTML = list
			.map(
				(m) =>
					`<div class="newsc" data-bet="${m.id}" role="button" tabindex="0"><span class="newsc__tag">${m.label}<i class="num">${fmtTime(m.time)}</i></span><span class="newsc__vs"><img src="${crest(m.home)}" alt="" /><b>${TEAMS[m.home]}</b><em>VS</em><b>${TEAMS[m.away]}</b><img src="${crest(m.away)}" alt="" /></span><span class="newsc__text">${explainOf(m)}</span><button class="newsc__go" data-full="${m.id}">完整内容 ›</button></div>`
			)
			.join('');
	}

	// ---------- 賽程 ----------
	const statusOf = (m) => (m.live ? '滚球中' : isDone(m) ? '已结束' : '未开始');
	function matchHtml(m, i) {
		const mid = m.hs !== null ? `<b class="match__score num"><i class="${m.hs > m.as ? 'is-win' : ''}">${m.hs}</i><em>:</em><i class="${m.as > m.hs ? 'is-win' : ''}">${m.as}</i></b>` : '<b class="match__vs">VS</b>';
		const st = statusOf(m);
		const flags = `${m.live ? '<i class="mflag mflag--live">LIVE · 前往观看</i>' : ''}${st !== '已结束' ? `<i class="mflag${m.live ? ' mflag--roll' : ''}">${st}</i>` : ''}${m.quiz ? '<i class="mflag mflag--quiz">竞猜</i>' : ''}`;
		return `<div class="match${isDone(m) ? ' is-done' : ''}${m.live ? ' is-live' : ''}" data-bet="${m.id}" style="--i:${i}" role="button" tabindex="0">${teamHtml(m.home, 'home')}<div class="match__mid"><span class="match__tag">${m.label}</span>${mid}<span class="match__time num">${fmtTime(m.time)}</span></div>${teamHtml(m.away, 'away')}<span class="match__flags">${flags}</span>${m.packet ? `<button class="match__packet" data-packet aria-label="抢红包"><img src="${IMG}/icon-packet.png" alt="" /></button>` : ''}</div>`;
	}
	function renderDays() {
		const days = [];
		data.matches.forEach((m) => {
			const k = dayKey(m.time);
			let d = days.find((x) => x.k === k);
			if (!d) days.push((d = { k, w: WEEK[m.time.getDay()], labels: [] }));
			if (!d.labels.includes(m.label)) d.labels.push(m.label);
		});
		if (!days.find((d) => d.k === state.day)) {
			// 預設選今天或之後最近的比賽日
			const today = new Date(new Date().setHours(0, 0, 0, 0));
			const first = data.matches.find((m) => m.time >= today);
			state.day = first ? dayKey(first.time) : days.length ? days[days.length - 1].k : '';
		}
		$('[data-days]').innerHTML = days.map((d) => `<button class="dayc${d.k === state.day ? ' is-on' : ''}" data-day="${d.k}"><b class="num">${d.k}</b><span>${d.w}</span><small>${d.labels.length > 3 ? d.labels.slice(0, 3).join(' ') + '…' : d.labels.join(' ')}</small></button>`).join('');
		const on = $('.dayc.is-on');
		if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.clientWidth / 2 + on.clientWidth / 2;
	}
	function renderFilters() {
		const opts = {
			type: ['未选择', '小组赛', '淘汰赛'],
			group: ['未选择', ...GROUPS.map((g) => `${g}组`), '32强赛', '16强赛', '1/4决赛', '半决赛', '决赛'],
			status: ['未选择', '滚球中', '今日', '已结束', '未开始'],
			event: ['未选择', '抢红包', '竞猜'],
		};
		$$('[data-f]').forEach((sel) => {
			sel.innerHTML = opts[sel.dataset.f].map((o) => `<option value="${o === '未选择' ? '' : o}">${o}</option>`).join('');
			sel.value = state.f[sel.dataset.f];
		});
	}
	function renderSchedule() {
		$('#schedule').hidden = !data.matches.length;
		$('#road').hidden = !data.matches.length;
		if (!data.matches.length) return;
		renderDays();
		$('[data-days]').hidden = state.expanded;
		$('[data-filters]').hidden = !state.expanded;
		const f = state.f;
		const todayKey = dayKey(new Date());
		const list = state.expanded
			? data.matches.filter(
					(m) =>
						(!f.type || m.type === f.type) &&
						(!f.group || m.label === f.group) &&
						(!f.status || (f.status === '今日' ? dayKey(m.time) === todayKey : statusOf(m) === f.status)) &&
						(!f.event || (f.event === '抢红包' ? m.packet : !!m.quiz))
				)
			: data.matches.filter((m) => dayKey(m.time) === state.day);
		$('[data-matches]').innerHTML = list.length ? list.map(matchHtml).join('') : '<p class="empty">暂无符合条件的赛事</p>';
		$('[data-more] span').textContent = state.expanded ? '收起，回到每日赛程' : '点击更多精彩赛事';
		$('[data-more]').classList.toggle('is-open', state.expanded);
	}

	// ---------- 競猜 ----------
	const quizMatch = () => data.matches.find((m) => m.quiz === 'now');
	function renderQuiz() {
		const m = quizMatch();
		$('#quiz').hidden = !m;
		if (!m) return;
		const open = state.quiz === 'open';
		// 已結束的示意：實際比分 2:1，猜中時預測相同
		const real = open ? null : [2, 1];
		const mine = open ? state.guess : state.quiz === 'win' ? [2, 1] : [1, 1];
		const box = (i) =>
			open && state.editing ? `<input class="quiz__in num" type="number" inputmode="numeric" min="0" max="999" value="${state.guess ? state.guess[i] : 0}" data-score="${i}" aria-label="${i ? '客队' : '主队'}比分" />` : `<b class="quiz__num num">${mine ? mine[i] : '?'}</b>`;
		const head = open
			? `<p class="quiz__state">活动将在 <b class="num" data-quiz-left></b> 分钟后结束</p>`
			: `<p class="quiz__state quiz__state--${state.quiz}">${state.quiz === 'win' ? '恭喜您 · 预测成功' : '感谢参与 · 本次未命中'}</p>`;
		const foot = open
			? state.guess && !state.editing
				? `<p class="quiz__tip">您已提交预测 <b class="num">${state.guess[0]} : ${state.guess[1]}</b>，开赛后公布结果</p>`
				: `<button class="cta is-live" data-quiz-btn>${state.editing ? '确认竞猜比分' : '参加竞猜活动'}</button><p class="quiz__tip">${state.editing ? '请输入您的比分' : '猜中本场比分即可获得奖励'}</p>`
			: `<p class="quiz__msg">${state.quiz === 'win' ? '恭喜！您在猜比分活动中预测成功！<br />奖励已自动入账，请进入账户查看。' : '感谢参与！很遗憾本次未命中比分。<br />下一场活动即将开启，欢迎再次参加赢取奖金！'}</p>`;
		$('[data-quiz]').innerHTML = `<div class="quiz__match"><span class="quiz__team"><img src="${crest(m.home)}" alt="" /><b>${TEAMS[m.home]}</b></span>
				<div class="quiz__mid">${head}<p class="quiz__real num">${real ? `实际比分 ${real[0]} : ${real[1]}` : `${m.label} · ${fmtTime(m.time)}`}</p></div>
				<span class="quiz__team"><img src="${crest(m.away)}" alt="" /><b>${TEAMS[m.away]}</b></span></div>
			<div class="quiz__guess"><small>${open ? '您的预测' : '您的预测'}</small><div class="quiz__boxes">${box(0)}<i>:</i>${box(1)}</div></div>
			<div class="quiz__act">${foot}</div>`;
		const next = data.matches.find((x) => x.quiz === 'next');
		$('[data-upcoming]').innerHTML = next ? `<small>即将登场</small><span class="num">${fmtTime(next.time)}</span><img src="${crest(next.home)}" alt="" /><b>${TEAMS[next.home]}</b><i>vs</i><img src="${crest(next.away)}" alt="" /><b>${TEAMS[next.away]}</b>` : '';
		$('[data-record]').hidden = !records().length;
		$$('[data-quiz-state]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.quizState === state.quiz)));
		tick();
	}
	// 競猜記錄：過去兩場為示意資料，加上本頁剛送出的預測
	function records() {
		const done = data.matches.filter((m) => isDone(m)).slice(-2);
		const past = done.map((m, i) => ({ m, real: `${m.hs}:${m.as}`, mine: i ? `${m.hs}:${m.as}` : `${m.as + 1}:${m.hs}` }));
		const q = quizMatch();
		const cur = q && (state.quiz !== 'open' ? [{ m: q, real: '2:1', mine: state.quiz === 'win' ? '2:1' : '1:1' }] : state.guess ? [{ m: q, real: '-', mine: state.guess.join(':') }] : []);
		return [...(cur || []), ...past.reverse()];
	}
	function onQuizBtn() {
		if (!state.editing) {
			state.editing = true;
			renderQuiz();
			const first = $('[data-score="0"]');
			if (first) first.select();
			return;
		}
		const v = $$('[data-score]').map((i) => Math.min(999, Math.max(0, Math.floor(Number(i.value) || 0))));
		state.guess = v;
		state.editing = false;
		renderQuiz();
		showToast('竞猜提交成功');
		if (window.CoinFx) {
			const r = $('.quiz__boxes').getBoundingClientRect();
			window.CoinFx.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 40, power: 900 });
		}
	}

	// ---------- 賽果路子 ----------
	function renderRoad() {
		const res = (m) => (m.hs === null || m.live ? 'none' : m.hs > m.as ? 'home' : m.hs < m.as ? 'away' : 'tie');
		const all = data.matches.filter((m) => m.home !== null).map(res);
		const ROWS = 6;
		const bead = (r, title = '') => `<img src="${IMG}/bead-${r}.png" alt="${title}" />`;
		// 珠路：依開賽順序由上而下、由左而右排
		const cols = Math.max(14, Math.ceil(all.length / ROWS));
		$('[data-bead]').style.setProperty('--cols', cols);
		$('[data-bead]').innerHTML = Array.from({ length: cols * ROWS }, (_, i) => {
			const r = all[i];
			return `<i style="grid-column:${Math.floor(i / ROWS) + 1};grid-row:${(i % ROWS) + 1}">${r ? bead(r) : ''}</i>`;
		}).join('');
		// 大路：同樣結果往下排，結果改變就換到下一行；平局記在前一顆上
		const big = [];
		all.filter((r) => r !== 'none').forEach((r) => {
			const last = big[big.length - 1];
			if (r === 'tie') {
				if (last) last[last.length - 1].tie += 1;
				return;
			}
			if (last && last[0].r === r && last.length < ROWS) last.push({ r, tie: 0 });
			else big.push([{ r, tie: 0 }]);
		});
		const bcols = Math.max(20, big.length + 2);
		$('[data-big]').style.setProperty('--cols', bcols);
		$('[data-big]').innerHTML = Array.from({ length: bcols * ROWS }, (_, i) => {
			const c = big[Math.floor(i / ROWS)];
			const cell = c && c[i % ROWS];
			return `<i style="grid-column:${Math.floor(i / ROWS) + 1};grid-row:${(i % ROWS) + 1}">${cell ? bead(cell.r) + (cell.tie ? `<b class="num">${cell.tie}</b>` : '') : ''}</i>`;
		}).join('');
	}

	// ---------- 積分榜 ----------
	function renderBoard() {
		$('#rank').hidden = false;
		$('[data-board-chips]').innerHTML = GROUPS.map((g, i) => `<button class="chip${i === state.boardGroup ? ' is-on' : ''}" data-board-group="${i}">${g}组</button>`).join('');
		const rows = data.board[state.boardGroup] || [];
		const head = '<thead><tr><th>排名</th><th class="l">国家</th><th>场次</th><th>胜</th><th>平</th><th>输</th><th>净胜球</th><th>积分</th></tr></thead>';
		$('[data-board]').innerHTML = rows.length
			? `${head}<tbody>${rows
					.map((r, i) => `<tr class="${r.rank <= 2 ? 'is-top' : ''}" style="--i:${i}"><td><i class="rk">${r.rank}</i></td><td class="l"><span class="team"><img src="${crest(r.t)}" alt="" /><b>${r.team}</b></span></td><td>${r.total}</td><td>${r.win}</td><td>${r.draw}</td><td>${r.loss}</td><td>${r.diff > 0 ? '+' : ''}${r.diff}</td><td><b class="pts">${r.points}</b></td></tr>`)
					.join('')}</tbody>`
			: `${head}<tbody><tr><td class="empty" colspan="8">暂无积分榜数据</td></tr></tbody>`;
	}

	function renderAll() {
		renderNext();
		renderNews();
		renderSchedule();
		renderQuiz();
		renderRoad();
		renderBoard();
		renderAnchors();
		syncAnchor();
		tick();
	}
	function setPhase(phase) {
		state.phase = phase;
		data = build(phase);
		Object.assign(state, { day: '', expanded: false, editing: false, guess: null, f: { type: '', group: '', status: '', event: '' } });
		$$('.demo-bar [data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === phase)));
		renderFilters();
		renderAll();
	}

	// ---------- 事件 ----------
	document.addEventListener('click', (e) => {
		const t = e.target;
		const anchor = t.closest('[data-anchor]');
		if (anchor) {
			const id = anchor.dataset.anchor;
			if (id === 'deposit') return showToast('示意：前往「存款」');
			const el = document.getElementById(id);
			const top = id === 'home' ? 0 : el.getBoundingClientRect().top + scrollY - 96;
			return window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
		}
		const full = t.closest('[data-full]');
		if (full) {
			const m = data.matches.find((x) => String(x.id) === full.dataset.full);
			return openPop(`<p class="pop__tag">${m.label} · ${fmtTime(m.time)}</p><div class="pop__vs"><img src="${crest(m.home)}" alt="" /><b>${TEAMS[m.home]}</b><i>VS</i><b>${TEAMS[m.away]}</b><img src="${crest(m.away)}" alt="" /></div><p class="pop__text">${explainOf(m)}</p><p class="pop__text">本场推荐仅供参考，请以开赛前的最新盘口为准，理性投注。</p>`);
		}
		if (t.closest('[data-packet]')) return showToast('示意：前往「进球红包雨」活动页');
		const day = t.closest('[data-day]');
		if (day) {
			state.day = day.dataset.day;
			return renderSchedule();
		}
		if (t.closest('[data-more]')) {
			state.expanded = !state.expanded;
			renderSchedule();
			return $('#schedule').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
		}
		if (t.closest('[data-quiz-btn]')) return onQuizBtn();
		if (t.closest('[data-promo]')) return showToast('示意：前往「优惠活动」');
		if (t.closest('[data-record]')) {
			return openPop(`<h3 class="pop__title">竞猜记录</h3><div class="table-wrap"><table class="bt num"><thead><tr><th>日期</th><th>主队</th><th>客队</th><th>实际比分</th><th>您的预测</th></tr></thead><tbody>${records()
				.map((r) => `<tr><td>${dayKey(r.m.time)}</td><td>${TEAMS[r.m.home]}</td><td>${TEAMS[r.m.away]}</td><td>${r.real}</td><td><b class="pts">${r.mine}</b></td></tr>`)
				.join('')}</tbody></table></div>`);
		}
		const bg = t.closest('[data-board-group]');
		if (bg) {
			state.boardGroup = Number(bg.dataset.boardGroup);
			return renderBoard();
		}
		if (t.closest('[data-pop-close]') || t === pop) return closePop();
		if (t.closest('.quiz__in')) return;
		const bet = t.closest('[data-bet]');
		if (bet) {
			const m = data.matches.find((x) => String(x.id) === bet.dataset.bet);
			return showToast(m && m.home !== null ? `示意：前往投注「${TEAMS[m.home]} VS ${TEAMS[m.away]}」` : '示意：对阵待定，敬请期待');
		}
		if (t.closest('[data-top]')) return window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
		const phase = t.closest('[data-phase]');
		if (phase) return setPhase(phase.dataset.phase);
		const qs = t.closest('[data-quiz-state]');
		if (qs) {
			state.quiz = qs.dataset.quizState;
			state.editing = false;
			renderQuiz();
		}
	});
	$$('[data-f]').forEach((sel) =>
		sel.addEventListener('change', () => {
			state.f[sel.dataset.f] = sel.value;
			renderSchedule();
		})
	);
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') closePop();
		if (e.key === 'Enter' && e.target.matches('.match, .newsc')) e.target.click();
		if (e.key === 'Enter' && e.target.matches('.quiz__in')) onQuizBtn();
	});
	window.addEventListener('scroll', syncAnchor, { passive: true });
	setInterval(tick, 1000);

	// ---------- 初始化 ----------
	setPhase('group');
})();
