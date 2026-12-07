#!/usr/bin/env python3
"""把 img/<主題>/raw/ 的生成原圖裁切、縮圖成網頁用素材，並量測版面需要的比例。
用法：python3 scripts/process_theme.py v1 v2 v3
輸出放在 img/<主題>/，量測結果寫入 scripts/metrics.json，build_pages.py 會讀取。
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
METRICS_FILE = os.path.join(HERE, 'metrics.json')


def content_box(im, thr=24):
    # 以 alpha 門檻取內容框，忽略極淡的雜點
    return im.getchannel('A').point(lambda v: 255 if v > thr else 0).getbbox()


def trim(im, maxw=None):
    im = im.crop(content_box(im))
    if maxw and im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    return im


def cells(im, cols, rows, inset=0.03):
    # 依網格切開，每格內縮一點避免切到隔壁，再裁掉透明邊
    w, h = im.size
    out = []
    for r in range(rows):
        for c in range(cols):
            mx, my = round(w / cols * inset), round(h / rows * inset)
            cell = im.crop((c * w // cols + mx, r * h // rows + my, (c + 1) * w // cols - mx, (r + 1) * h // rows - my))
            out.append(cell.crop(content_box(cell)))
    return out


def same_canvas(images, size):
    # 把同一道具的各狀態放到同樣大小的正方形畫布（水平置中、貼底），切換狀態時大小才一致
    side = max(max(i.width, i.height) for i in images)
    result = []
    for im in images:
        canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        canvas.paste(im, ((side - im.width) // 2, side - im.height))
        result.append(canvas.resize((size, size), Image.LANCZOS))
    return result


def process(key):
    raw = os.path.join(ROOT, 'img', key, 'raw')
    out = os.path.join(ROOT, 'img', key)
    m = {}
    src = lambda name: os.path.join(raw, f'{name}.png')
    has = lambda name: os.path.exists(src(name))
    load = lambda name: Image.open(src(name)).convert('RGBA')
    save = lambda im, name: im.save(os.path.join(out, name), optimize=True)

    for name in ('bg', 'bg-h5'):
        if has(name):
            Image.open(src(name)).convert('RGB').save(os.path.join(out, f'{name}.jpg'), quality=88, optimize=True)
    for name, maxw in (('title', 1100), ('prize', 900), ('hero', 760)):
        if has(name):
            save(trim(load(name), maxw), f'{name}.png')
    if has('plaque'):
        im = trim(load('plaque'), 800)
        save(im, 'plaque.png')
        m['--plaque-ratio'] = str(round(im.width / im.height, 2))
    if has('days'):
        closed, ready, opened, seal = cells(load('days'), 2, 2)
        for im, name in zip(same_canvas([closed, ready, opened], 300), ('day-closed', 'day-ready', 'day-open')):
            save(im, f'{name}.png')
        seal.thumbnail((220, 220), Image.LANCZOS)
        save(seal, 'seal.png')
    if has('chest'):
        for im, name in zip(same_canvas(cells(load('chest'), 2, 1), 560), ('chest-closed', 'chest-open')):
            save(im, f'{name}.png')
    if has('btns'):
        for im, name, var in zip(cells(load('btns'), 1, 2), ('btn', 'btn2'), ('--btn-ratio', '--btn2-ratio')):
            if im.width > 640:
                im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
            save(im, f'{name}.png')
            m[var] = str(round(im.width / im.height, 2))
    if has('footer'):
        # 底部裝飾：每個主題一張專屬的橫幅，不重複拼接
        im = trim(load('footer'), 1920)
        save(im, 'footer.png')
        m['--footer-ratio'] = str(round(im.width / im.height, 2))
    if has('fx'):
        # 掉落物：上排 4 個金幣類、下排 4 個彩帶類
        os.makedirs(os.path.join(out, 'fx'), exist_ok=True)
        names = [f'coin-{i}' for i in range(1, 5)] + [f'ribbon-{i}' for i in range(1, 5)]
        for im, name in zip(cells(load('fx'), 4, 2), names):
            im.thumbnail((160, 160), Image.LANCZOS)
            save(im, f'fx/{name}.png')
    print(key, m)
    return f'img/{key}', m


metrics = json.load(open(METRICS_FILE, encoding='utf8')) if os.path.exists(METRICS_FILE) else {}
for key in sys.argv[1:]:
    rel, m = process(key)
    metrics.setdefault(rel, {}).update(m)
json.dump(metrics, open(METRICS_FILE, 'w', encoding='utf8'), ensure_ascii=False, indent='\t')
