#!/usr/bin/env python3
"""把 img/<主題>/raw/ 的生成原圖裁切、縮圖成網頁用素材，並量測版面需要的比例。
用法：python3 scripts/process_theme.py [v1 v2 v3]   （不帶參數處理全部主題）
輸出放在 img/<主題>/，量測結果寫入 scripts/metrics.json，build_pages.py 會讀取。
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageFilter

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


def square(im, size):
    # 放到正方形畫布正中央再縮圖
    side = max(im.width, im.height)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return canvas.resize((size, size), Image.LANCZOS)


def face_inset(wheel):
    # 沿水平中線由外往內找「顏色開始平坦」的位置，即外框結束、盤面開始處
    px = wheel.convert('RGB').load()
    y = wheel.height // 2
    w = wheel.width
    for x in range(4, w // 3):
        if all(max(abs(a - b) for a, b in zip(px[x, y], px[x + d, y])) < 14 for d in (8, 16, 24, 32, 40)):
            return round((x + 2) / w * 100, 1)
    return 10.4


def process(key):
    # 每個項目怎麼處理寫在 theme_manifest.json 的 proc 欄位
    raw = os.path.join(ROOT, 'img', key, 'raw')
    out = os.path.join(ROOT, 'img', key)
    m = {}
    for item in MANIFEST['items']:
        # 環境變數 ONLY=btns,icons 時只處理指定項目，避免重切時蓋掉手動修過的圖
        if os.environ.get('ONLY') and item['id'] not in os.environ['ONLY'].split(','):
            continue
        src = os.path.join(raw, f"{item['id']}.png")
        if not os.path.exists(src):
            continue
        p = item.get('proc', {})
        t = p.get('t')

        def save(im, name):
            path = os.path.join(out, name)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            im.save(path, optimize=True)

        if t == 'jpg':
            # 背景轉成 JPG
            Image.open(src).convert('RGB').save(os.path.join(out, f"{item['id']}.jpg"), quality=88, optimize=True)
            continue
        im = Image.open(src).convert('RGBA')
        if t == 'trim':
            im = trim(im, p.get('w'))
            save(im, f"{p.get('out', item['id'])}.png")
            if p.get('ratio'):
                m[p['ratio']] = str(round(im.width / im.height, 2))
        elif t == 'glow':
            # 黑底光效：用亮度當透明度、顏色還原成未乘透明度的值，疊在任何背景上都像發光
            rgb = im.convert('RGB')
            if p.get('w') and rgb.width > p['w']:
                rgb = rgb.resize((p['w'], round(rgb.height * p['w'] / rgb.width)), Image.LANCZOS)
            r, g, b = rgb.split()
            a = ImageChops.lighter(ImageChops.lighter(r, g), b)
            # 壓掉接近全黑的雜訊，避免整張圖罩一層灰
            a = a.point(lambda v: 0 if v < 10 else min(255, round((v - 10) * 255 / 245)))
            un = [Image.eval(c, lambda v: v) for c in (r, g, b)]
            px = [c.load() for c in un]
            ap = a.load()
            for y in range(rgb.height):
                for x in range(rgb.width):
                    k = ap[x, y]
                    if k and k < 255:
                        for c in px:
                            c[x, y] = min(255, c[x, y] * 255 // k)
            save(Image.merge('RGBA', (*un, a)), f"{item['id']}.png")
        elif t == 'grid':
            # 多個小物件一次生成，依連通區域切開
            pieces = cells(im, p['cols'], p['rows'])
            for i, (piece, name) in enumerate(zip(pieces, p['names'])):
                if p.get('square'):
                    piece = square(piece, p['square'])
                elif p.get('thumb'):
                    piece.thumbnail((p['thumb'], p['thumb']), Image.LANCZOS)
                elif p.get('w') and piece.width > p['w']:
                    piece = piece.resize((p['w'], round(piece.height * p['w'] / piece.width)), Image.LANCZOS)
                save(piece, f'{name}.png')
                if p.get('ratios'):
                    m[p['ratios'][i]] = str(round(piece.width / piece.height, 2))
        elif t == 'wheel':
            # 轉盤外框：裁成正方形，量測外框厚度（盤面由程式畫在框內）
            box = content_box(im)
            cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
            half = max(box[2] - box[0], box[3] - box[1]) / 2
            im = im.crop(tuple(round(v) for v in (cx - half, cy - half, cx + half, cy + half))).resize((900, 900), Image.LANCZOS)
            save(im, 'wheel.png')
            inset = face_inset(im)
            m['--face-inset'] = f'{inset if 6 <= inset <= 16 else 10.4}%'
        elif t == 'go':
            # 中央按鈕：圓的直徑約等於圖寬，圓心在距底部半個圖寬處
            im = trim(im, 420)
            save(im, 'go.png')
            m['--go-ratio'] = f'{im.width} / {im.height}'
            m['--go-center'] = f'-{round((im.height - im.width / 2) / im.height * 100, 1)}%'
    print(key, m)
    return f'img/{key}', m


MANIFEST = json.load(open(os.path.join(HERE, 'theme_manifest.json'), encoding='utf8'))
metrics = json.load(open(METRICS_FILE, encoding='utf8')) if os.path.exists(METRICS_FILE) else {}
for key in sys.argv[1:] or list(MANIFEST['themes']):
    rel, m = process(key)
    metrics.setdefault(rel, {}).update(m)
json.dump(metrics, open(METRICS_FILE, 'w', encoding='utf8'), ensure_ascii=False, indent='\t')
