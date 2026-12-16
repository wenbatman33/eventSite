"""把網站需要的檔案整理到 dist/，給 Cloudflare Pages 發布用。

只複製網頁會用到的檔案；生圖原圖（raw/）、腳本、規則與技能都不會放上網。
Cloudflare 設定：Build command 填 python3 scripts/build_site.py，Build output directory 填 dist
"""

import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist"
KEEP = {".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".mp3", ".mp4", ".woff2"}
SKIP = {"raw", "scripts", "dist", "node_modules"}
LIMIT = 25 * 1024 * 1024  # Cloudflare Pages 單一檔案上限

NOT_FOUND = """<!doctype html>
<html lang="zh-Hant">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>找不到這一頁</title>
<body style="display:grid;place-content:center;min-height:100vh;margin:0;font:20px/1.7 sans-serif;text-align:center">
<p>找不到這一頁。<br /><a href="/">回到活動總覽</a></p>
</body>
</html>
"""


def main():
    # 舊的 dist 不自動刪除，避免誤刪；Cloudflare 每次都是全新的環境
    if OUT.exists():
        sys.exit("dist 已經存在，請先確認內容並移走，再重新執行")
    count = size = 0
    for folder, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP and not d.startswith(".")]
        for name in files:
            src = Path(folder) / name
            if name.startswith(".") or src.suffix.lower() not in KEEP:
                continue
            if src.stat().st_size > LIMIT:
                sys.exit(f"檔案超過 25MB，無法發布：{src.relative_to(ROOT)}")
            dst = OUT / src.relative_to(ROOT)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)
            count += 1
            size += src.stat().st_size
    (OUT / "404.html").write_text(NOT_FOUND, encoding="utf-8")
    # 設計稿不給搜尋引擎收錄
    (OUT / "_headers").write_text("/*\n  X-Robots-Tag: noindex\n", encoding="utf-8")
    print(f"完成：{count} 個檔案，{size / 1e6:.0f} MB")


if __name__ == "__main__":
    main()
