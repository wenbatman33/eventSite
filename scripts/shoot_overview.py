"""替總覽頁的每張卡片截圖，存到 thumbs/。

用法（在專案根目錄，預覽伺服器要先開著）：
    python3 scripts/shoot_overview.py              只拍還沒有圖的
    python3 scripts/shoot_overview.py 2026Crab     重拍指定活動（改過頁面後用）
    python3 scripts/shoot_overview.py --all        全部重拍

一次只開一個瀏覽器，整台電腦同時也只允許一個本工具在跑；
正常結束、逾時、出錯或被中斷，都會關掉瀏覽器並清掉暫存資料。
"""
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'thumbs')
BASE = os.environ.get('BASE_URL', 'http://localhost:8791/')
TIMEOUT = float(os.environ.get('SHOT_TIMEOUT', '40'))  # 單張上限秒數
LOCK = os.path.join(tempfile.gettempdir(), 'event-pages-shoot.lock')
# 視窗拍高一點再裁掉下緣，避開右下角的示意狀態切換列
WIDTH, HEIGHT, KEEP = 1440, 1000, 900


def find_browser():
    env = os.environ
    paths = [
        env.get('CHROME', ''),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ]
    for base in (env.get('PROGRAMFILES', ''), env.get('PROGRAMFILES(X86)', ''), env.get('LOCALAPPDATA', '')):
        if base:
            paths += [os.path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'), os.path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]
    return next((p for p in paths if p and os.path.exists(p)), None) or shutil.which('google-chrome') or shutil.which('chromium')


def stop(proc):
    """連同瀏覽器自己開的子程序一起關掉"""
    if os.name == 'nt':
        subprocess.run(['taskkill', '/F', '/T', '/PID', str(proc.pid)], capture_output=True)
    else:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
    try:
        proc.wait(timeout=10)
    except subprocess.TimeoutExpired:
        pass


def shoot(browser, url, target):
    with tempfile.TemporaryDirectory(prefix='event-shot-', ignore_cleanup_errors=True) as tmp:
        png = os.path.join(tmp, 'shot.png')
        # 關閉動態，才不會拍到進場動畫的中途
        cmd = [browser, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--mute-audio', f'--user-data-dir={os.path.join(tmp, "profile")}', f'--window-size={WIDTH},{HEIGHT}', '--force-prefers-reduced-motion', '--run-all-compositor-stages-before-draw', '--virtual-time-budget=12000', f'--screenshot={png}', url]
        proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        try:
            end = time.time() + TIMEOUT
            size = -1
            while time.time() < end:
                time.sleep(0.3)
                now = os.path.getsize(png) if os.path.exists(png) else 0
                # 檔案寫完（大小不再變動）就收工，不等瀏覽器自己結束
                if now and now == size:
                    break
                size = now
                if proc.poll() is not None and not now:
                    return '瀏覽器沒有產生圖片'
            else:
                return f'超過 {TIMEOUT:g} 秒'
        finally:
            stop(proc)
        im = Image.open(png).convert('RGB').crop((0, 0, WIDTH, KEEP))
        im.resize((960, 600), Image.LANCZOS).save(target, quality=82, method=6)
    return None


def main():
    args = sys.argv[1:]
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
    cards = re.findall(r'<a class="card" href="([^"]+)">\s*<img[^>]*src="thumbs/([^"]+)"', html)
    if '--all' not in args:
        cards = [(h, t) for h, t in cards if (h.split('/')[0] in args if args else not os.path.exists(os.path.join(OUT, t)))]
    if not cards:
        print('沒有需要拍的卡片')
        return 0
    browser = find_browser()
    if not browser:
        print('找不到 Chrome 或 Edge')
        return 1
    try:
        urllib.request.urlopen(BASE, timeout=5).close()
    except OSError:
        print(f'打不開 {BASE}，請先啟動預覽')
        return 1
    try:
        os.close(os.open(LOCK, os.O_CREAT | os.O_EXCL))
    except FileExistsError:
        print(f'另一個截圖工作正在進行。確定沒有的話，刪掉 {LOCK} 再試')
        return 1
    failed = 0
    try:
        os.makedirs(OUT, exist_ok=True)
        for i, (href, name) in enumerate(cards, 1):
            error = shoot(browser, BASE + href, os.path.join(OUT, name))
            failed += bool(error)
            print(f'[{i}/{len(cards)}] {href} {"失敗：" + error if error else "完成"}', flush=True)
    finally:
        os.remove(LOCK)
    print(f'結束，失敗 {failed} 張')
    return 1 if failed else 0


if __name__ == '__main__':
    # 被要求結束時轉成例外，讓上面的 finally 有機會關掉瀏覽器
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    sys.exit(main())
