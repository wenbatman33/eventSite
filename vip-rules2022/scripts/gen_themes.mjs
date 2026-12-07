// 依 theme_manifest.json 為各主題生圖，原圖存到 img/<主題>/raw/<id>.png
// 用法：node scripts/gen_themes.mjs [主題 ...]   （不帶參數跑全部；已存在的檔案會跳過）
// codex 的沙箱是唯讀，無法自行寫入專案，所以由本腳本從 ~/.codex/generated_images/<session id>/ 取回圖檔
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(join(here, 'theme_manifest.json'), 'utf8'));
const only = process.argv.slice(2);
const genRoot = join(homedir(), '.codex', 'generated_images');

const CONCURRENCY = 2; // 同時最多 2 個 codex 程序
const TIMEOUT_MS = 7 * 60 * 1000; // 單張逾時

const children = new Set();
// 任何結束路徑都把子程序關掉
const killAll = () => children.forEach((c) => c.kill('SIGKILL'));
process.on('SIGINT', () => (killAll(), process.exit(130)));
process.on('SIGTERM', () => (killAll(), process.exit(143)));
process.on('uncaughtException', (e) => (console.error(e), killAll(), process.exit(1)));
process.on('unhandledRejection', (e) => (console.error(e), killAll(), process.exit(1)));

function buildPrompt(theme, item) {
	const bg = item.transparent
		? '背景必須是透明的（PNG 要有 alpha 通道，主體以外完全透明，不可有白底、棋盤格或色塊），不要陰影、不要地面。'
		: '不需要透明背景，畫面要填滿整張圖。';
	// 人物圖：把共用提示裡「不要人物」那句換成人物的要求
	const common = item.people
		? manifest.common.replace(
				'No people, no faces, no hands.',
				'All characters are original fictional adults who do not resemble any real person or celebrity, with correct anatomy, natural hands with five fingers and well-drawn faces.'
			)
		: manifest.common;
	const subject = item.prompt.replace(/\{(\w+)\}/g, (_, k) => theme[k] || '');
	return [
		`請用內建 image_gen 工具產一張 ${item.size} 的 PNG。`,
		`主題：${subject}`,
		theme.style,
		common,
		bg,
		'只需生成圖片，不要寫入或修改任何檔案，回報 OK 即可。',
	].join('\n');
}

// 取出該 session 最新生成的圖
function newestImage(sessionId) {
	const dir = join(genRoot, sessionId);
	if (!existsSync(dir)) return null;
	const files = readdirSync(dir)
		.filter((f) => f.endsWith('.png'))
		.map((f) => join(dir, f))
		.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
	return files[0] || null;
}

function run(job) {
	const { key, theme, item } = job;
	const rawDir = join(here, '..', 'img', key, 'raw');
	const target = join(rawDir, `${item.id}.png`);
	const label = `${key}/${item.id}`;
	mkdirSync(rawDir, { recursive: true });
	if (existsSync(target)) {
		console.log(`[跳過] ${label} 已存在`);
		return Promise.resolve(true);
	}
	console.log(`[開始] ${label}`);
	const t0 = Date.now();
	return new Promise((resolve) => {
		const child = spawn('codex', ['exec', '--skip-git-repo-check', buildPrompt(theme, item)], {
			stdio: ['ignore', 'pipe', 'pipe'],
		});
		children.add(child);
		let out = '';
		const collect = (d) => (out = (out + d).slice(-20000));
		let head = '';
		const collectHead = (d) => {
			if (head.length < 4000) head += d;
			collect(d);
		};
		child.stdout.on('data', collectHead);
		child.stderr.on('data', collectHead);
		const timer = setTimeout(() => {
			console.log(`[逾時] ${label}`);
			child.kill('SIGKILL');
		}, TIMEOUT_MS);
		let finished = false;
		const done = () => {
			if (finished) return;
			finished = true;
			clearTimeout(timer);
			children.delete(child);
			const id = (head.match(/session id: ([0-9a-f-]{36})/) || [])[1];
			const src = id && newestImage(id);
			if (src) copyFileSync(src, target);
			const sec = Math.round((Date.now() - t0) / 1000);
			console.log(`[${src ? '完成' : '失敗'}] ${label}（${sec} 秒）${src ? '' : '\n' + out.slice(-500)}`);
			resolve(Boolean(src));
		};
		child.on('error', done);
		child.on('close', done);
	});
}

const queue = [];
for (const [key, theme] of Object.entries(manifest.themes)) {
	if (only.length && !only.includes(key)) continue;
	// 主題可用 only 指定只生部分項目
	for (const item of manifest.items) if (!theme.only || theme.only.includes(item.id)) queue.push({ key, theme, item });
}
let failed = 0;
async function worker() {
	while (queue.length) {
		if (!(await run(queue.shift()))) failed += 1;
	}
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`全部結束，失敗 ${failed} 張`);
process.exit(failed ? 1 : 0);
