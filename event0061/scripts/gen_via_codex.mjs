// 依 asset_manifest.json 逐項呼叫 codex exec 生圖
// 用法：node scripts/gen_via_codex.mjs [id ...]   （不帶 id 則跑全部；已存在的檔案會跳過）
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'img');
const manifest = JSON.parse(readFileSync(join(here, 'asset_manifest.json'), 'utf8'));
const only = process.argv.slice(2);

const CONCURRENCY = 2; // 同時最多 2 個 codex 程序
const TIMEOUT_MS = 8 * 60 * 1000; // 單張逾時

mkdirSync(outDir, { recursive: true });

const children = new Set();
// 任何結束路徑都把子程序關掉
const killAll = () => children.forEach((c) => c.kill('SIGKILL'));
process.on('SIGINT', () => (killAll(), process.exit(130)));
process.on('SIGTERM', () => (killAll(), process.exit(143)));
process.on('uncaughtException', (e) => (console.error(e), killAll(), process.exit(1)));
process.on('unhandledRejection', (e) => (console.error(e), killAll(), process.exit(1)));

function buildPrompt(item, target) {
	const bg = item.transparent
		? '背景必須是透明的（PNG 要有 alpha 通道，主體以外完全透明，不可有白底、棋盤格或色塊）。若 image_gen 產出不是透明背景，請自行用 Python 去背，並確認邊緣乾淨無白邊。'
		: '不需要透明背景，畫面要填滿整張圖。';
	return [
		`請用內建 image_gen 工具產一張 ${item.size} 的 PNG。`,
		`主題：${item.prompt}`,
		manifest.style,
		bg,
		`完成後把產出複製到絕對路徑 ${target}。除了這個檔案以外不要建立或修改任何其他檔案。回報 OK 即可。`,
	].join('\n');
}

function run(item) {
	const target = join(outDir, item.file);
	if (existsSync(target)) {
		console.log(`[跳過] ${item.id} 已存在`);
		return Promise.resolve(true);
	}
	console.log(`[開始] ${item.id}`);
	const t0 = Date.now();
	return new Promise((resolve) => {
		const child = spawn('codex', ['exec', '--skip-git-repo-check', buildPrompt(item, target)], {
			stdio: ['ignore', 'ignore', 'pipe'],
		});
		children.add(child);
		let err = '';
		child.stderr.on('data', (d) => (err = (err + d).slice(-2000)));
		const timer = setTimeout(() => {
			console.log(`[逾時] ${item.id}`);
			child.kill('SIGKILL');
		}, TIMEOUT_MS);
		const done = () => {
			clearTimeout(timer);
			children.delete(child);
			const ok = existsSync(target);
			const sec = Math.round((Date.now() - t0) / 1000);
			console.log(`[${ok ? '完成' : '失敗'}] ${item.id}（${sec} 秒）${ok ? '' : '\n' + err.slice(-600)}`);
			resolve(ok);
		};
		child.on('error', done);
		child.on('close', done);
	});
}

const queue = manifest.items.filter((i) => only.length === 0 || only.includes(i.id));
let failed = 0;
async function worker() {
	while (queue.length) {
		const item = queue.shift();
		if (!(await run(item))) failed += 1;
	}
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`全部結束，失敗 ${failed} 張`);
process.exit(failed ? 1 : 0);
