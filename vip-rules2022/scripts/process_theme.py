#!/usr/bin/env python3
"""把 img/<主題>/raw/ 的生成原圖裁切、縮圖成網頁用素材，並量測版面需要的比例。
用法：python3 scripts/process_theme.py v1 v2 v3
輸出放在 img/<主題>/，量測結果寫入 scripts/metrics.json，build_pages.py 會讀取。
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
METRICS_FILE = os.path.join(HERE, 'metrics.json')
ICONS = ['upgrade', 'anniv', 'month', 'rebate', 'withdraw', 'birthday', 'butler', 'domain', 'invite']


def content_box(im, thr=24):
    # 以 alpha 門檻取內容框，忽略極淡的雜點
    return im.getchannel('A').point(lambda v: 255 if v > thr else 0).getbbox()


def trim(im, maxw=None):
    im = im.crop(content_box(im))
    if maxw and im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    return im


def cells(im, cols, rows, scale=4, inset=0.03):
    # 依「實際連在一起的圖形」切開，而不是照格線硬切：
    # 生成的物件常常比格子大，照格線切會把超出的部分切掉，還會混進隔壁伸過來的碎片。
    # 做法：縮小後找出每塊相連的不透明區域，依重心歸到對應的格子，再只取屬於該格的像素。
    w, h = im.size
    sw, sh = w // scale, h // scale
    alpha = im.getchannel('A')
    small = alpha.resize((sw, sh), Image.BOX).point(lambda v: 255 if v > 20 else 0)
    px = small.load()
    label = [[0] * sw for _ in range(sh)]
    comps = []  # 每塊：[面積, x 總和, y 總和]
    for y0 in range(sh):
        for x0 in range(sw):
            if not px[x0, y0] or label[y0][x0]:
                continue
            idx = len(comps) + 1
            label[y0][x0] = idx
            stack, area, sx, sy = [(x0, y0)], 0, 0, 0
            while stack:
                x, y = stack.pop()
                area += 1
                sx += x
                sy += y
                for nx in (x - 1, x, x + 1):
                    for ny in (y - 1, y, y + 1):
                        if 0 <= nx < sw and 0 <= ny < sh and px[nx, ny] and not label[ny][nx]:
                            label[ny][nx] = idx
                            stack.append((nx, ny))
            comps.append((area, sx / area, sy / area))
    out = []
    for r in range(rows):
        for c in range(cols):
            mine = [i + 1 for i, (a, cx, cy) in enumerate(comps) if int(cx * cols / sw) == c and int(cy * rows / sh) == r]
            biggest = max((comps[i - 1][0] for i in mine), default=0)
            # 太小的雜點不要
            keep = {i for i in mine if comps[i - 1][0] >= biggest * 0.004}
            if not keep:
                # 找不到獨立圖形（例如兩個物件黏在一起）時退回照格線切
                mx, my = round(w / cols * inset), round(h / rows * inset)
                cell = im.crop((c * w // cols + mx, r * h // rows + my, (c + 1) * w // cols - mx, (r + 1) * h // rows - my))
                print(f'  注意：第 {r + 1} 列第 {c + 1} 格找不到獨立圖形，改照格線切')
                out.append(cell.crop(content_box(cell)))
                continue
            mask = Image.new('L', (sw, sh), 0)
            mp = mask.load()
            for y in range(sh):
                row = label[y]
                for x in range(sw):
                    if row[x] in keep:
                        mp[x, y] = 255
            # 稍微外擴再放大回原尺寸，邊緣的半透明像素才不會被吃掉
            mask = mask.filter(ImageFilter.MaxFilter(5)).resize((w, h), Image.BILINEAR)
            piece = im.copy()
            piece.putalpha(ImageChops.darker(alpha, mask))
            out.append(piece.crop(content_box(piece)))
    return out

def find_disc(im, n=160):
    # 找徽章中央圓盤的圓心與直徑（佔圖寬的百分比），數字要疊在這裡
    # 做法：圓盤外圍是一整圈金屬邊框，沿著候選圓的圓周取邊緣強度，
    # 一整圈都有邊緣的就是邊框；不用圓盤內部的平滑區域，因為反光會讓它偏掉。
    import math

    small = im.resize((n, n), Image.LANCZOS)
    bg = Image.new('RGB', (n, n), (128, 128, 128))
    bg.paste(small, (0, 0), small)
    edges = bg.convert('L').filter(ImageFilter.GaussianBlur(0.6)).filter(ImageFilter.FIND_EDGES).load()
    ring = [(math.cos(i * math.pi / 30), math.sin(i * math.pi / 30)) for i in range(60)]

    def score(cx, cy, r):
        # 用中位數附近的值而不是平均：要「整圈」都有邊緣，不是只有一小段很強
        vals = sorted(edges[min(n - 1, max(0, round(cx + r * c))), min(n - 1, max(0, round(cy + r * s)))] for c, s in ring)
        return vals[len(vals) // 4]

    best = (-1, n / 2, n / 2, n * 0.2)
    for cx in (n / 2 - 1, n / 2, n / 2 + 1):  # 徽章左右對稱，圓心就在水平中線
        for cy10 in range(int(n * 3.2), int(n * 6.8), 5):
            cy = cy10 / 10
            for r in range(int(n * 0.15), int(n * 0.47)):
                sc = score(cx, cy, r)
                if sc > best[0]:
                    best = (sc, cx, cy, r)
    top, cx, cy, _ = best
    # 同一個圓心上，最內圈夠明顯的那一圈才是圓盤面的邊界
    inner = next(r for r in range(int(n * 0.15), int(n * 0.47)) if score(cx, cy, r) >= top * 0.6)
    pc = lambda v: round(v / n * 100, 1)
    return [50, pc(cy + 0.5), pc(inner * 2)]


def square(im, size):
    # 放到正方形畫布正中央再縮圖
    side = max(im.width, im.height)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return canvas.resize((size, size), Image.LANCZOS)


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
    for name, maxw in (('title', 1100), ('prize', 900), ('hero', 760), ('cast', 1200), ('host', 560)):
        if has(name):
            save(trim(load(name), maxw), f'{name}.png')
    if has('plaque'):
        im = trim(load('plaque'), 800)
        save(im, 'plaque.png')
        m['--plaque-ratio'] = str(round(im.width / im.height, 2))
    if has('badges'):
        # 4 欄 3 列：前 11 格是 VIP0~VIP10 徽章，最後一格是鎖頭
        items = cells(load('badges'), 4, 3)
        discs = []
        for n, im in enumerate(items[:11]):
            im = square(im, 260)
            save(im, f'badge-{n}.png')
            discs.append(find_disc(im))
        # 每枚徽章圓盤的位置，數字由程式疊在這裡
        m['badges'] = discs
        save(square(items[11], 96), 'lock.png')
    if has('icons'):
        for im, name in zip(cells(load('icons'), 3, 3), ICONS):
            save(square(im, 160), f'icon-{name}.png')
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
