#!/usr/bin/env python3
"""把 img/<主題>/raw/ 的生成原圖裁切、縮圖成網頁用素材，並量測版面需要的比例。
用法：python3 scripts/process_theme.py v2 v3     （v1 的輸出放在 img/ 根目錄）
量測結果寫入 scripts/metrics.json，build_pages.py 會讀取。
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
METRICS_FILE = os.path.join(HERE, 'metrics.json')
ICONS = ['calendar', 'phone', 'bank', 'checkin', 'wheel', 'voucher']


def content_box(im, thr=24):
    # 以 alpha 門檻取內容框，忽略極淡的雜點
    return im.getchannel('A').point(lambda v: 255 if v > thr else 0).getbbox()


def trim(im, maxw=None, square=False):
    box = content_box(im)
    if square:
        cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        half = max(box[2] - box[0], box[3] - box[1]) / 2
        box = tuple(round(v) for v in (cx - half, cy - half, cx + half, cy + half))
    im = im.crop(box)
    if maxw and im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    return im


def face_inset(wheel):
    # 沿水平中線由外往內找「顏色開始平坦」的位置，即外框結束、盤面開始處
    px = wheel.convert('RGB').load()
    y = wheel.height // 2
    w = wheel.width
    for x in range(4, w // 3):
        flat = all(max(abs(a - b) for a, b in zip(px[x, y], px[x + d, y])) < 14 for d in (8, 16, 24, 32, 40))
        if flat:
            return round((x + 2) / w * 100, 1)
    return 10.4


def process(key):
    raw = os.path.join(ROOT, 'img', key, 'raw')
    out = os.path.join(ROOT, 'img') if key == 'v1' else os.path.join(ROOT, 'img', key)
    rel = 'img' if key == 'v1' else f'img/{key}'
    m = {}
    src = lambda name: os.path.join(raw, f'{name}.png')
    has = lambda name: os.path.exists(src(name))
    load = lambda name: Image.open(src(name)).convert('RGBA')

    for name in ('bg', 'bg-h5'):
        if has(name):
            Image.open(src(name)).convert('RGB').save(os.path.join(out, f'{name}.jpg'), quality=88, optimize=True)
    for name, maxw in (('title', 1200), ('prize', 900)):
        if has(name):
            trim(load(name), maxw).save(os.path.join(out, f'{name}.png'), optimize=True)
    if has('wheel'):
        im = trim(load('wheel'), 900, square=True)
        im.save(os.path.join(out, 'wheel.png'), optimize=True)
        inset = face_inset(im)
        # 量測值不合理時（例如黑色盤面與外框暗部難以區分）退回預設值
        m['--face-inset'] = f'{inset if 6 <= inset <= 16 else 10.4}%'
    if has('go'):
        im = trim(load('go'), 420)
        im.save(os.path.join(out, 'go.png'), optimize=True)
        # 圓的直徑約等於圖寬，圓心在距底部半個圖寬處
        m['--go-ratio'] = f'{im.width} / {im.height}'
        m['--go-center'] = f'-{round((im.height - im.width / 2) / im.height * 100, 1)}%'
    for name, maxw, var in (('plaque', 800, '--plaque-ratio'), ('btn', 720, '--btn-ratio')):
        if has(name):
            im = trim(load(name), maxw)
            im.save(os.path.join(out, f'{name}.png'), optimize=True)
            m[var] = str(round(im.width / im.height, 2))
    if has('icons'):
        im = load('icons')
        w, h = im.size
        for i, name in enumerate(ICONS):
            c, r = i % 3, i // 3
            # 每格內縮 3%，避免切到隔壁圖示的邊
            mx, my = round(w / 3 * 0.03), round(h / 2 * 0.03)
            cell = im.crop((c * w // 3 + mx, r * h // 2 + my, (c + 1) * w // 3 - mx, (r + 1) * h // 2 - my))
            cell = cell.crop(content_box(cell))
            cell.thumbnail((240, 240), Image.LANCZOS)
            cell.save(os.path.join(out, f'icon-{name}.png'), optimize=True)
    print(key, m)
    return rel, m


metrics = json.load(open(METRICS_FILE, encoding='utf8')) if os.path.exists(METRICS_FILE) else {}
for key in sys.argv[1:]:
    rel, m = process(key)
    metrics.setdefault(rel, {}).update(m)
json.dump(metrics, open(METRICS_FILE, 'w', encoding='utf8'), ensure_ascii=False, indent='\t')
