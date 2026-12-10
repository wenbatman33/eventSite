#!/usr/bin/env python3
"""由 page_template.html 產生三個版本的頁面。
用法：python3 scripts/build_pages.py
版面與文案改 page_template.html，配色與圖片比例改下方 THEMES，改完重跑即可。
"""
from html import escape
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# 三個版本共用的變數（量測值會由 metrics.json 覆蓋）
COMMON = {
    '--plaque-ratio': '7',
    '--btn-ratio': '4',
    '--btn2-ratio': '4',
    '--footer-ratio': '3.4',
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png'}


THEMES = [
    {
        'file': 'index.html',
        'name': '绿茵金杯',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#04160d',
            '--ink': '#ffffff',
            '--soft': 'rgba(232, 240, 226, 0.86)',
            '--accent': '#ffd56a',
            '--glow': 'rgba(255, 205, 90, 0.45)',
            '--panel-a': 'rgba(12, 58, 36, 0.93)',
            '--panel-b': 'rgba(4, 24, 14, 0.97)',
            '--sticky': '#0a3220',
            '--panel-line': 'rgba(255, 213, 106, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 213, 106, 0.24)',
            '--tile-today': 'rgba(255, 205, 90, 0.16)',
            '--plaque-ink': '#fff3cc',
            '--plaque-shadow': '0 2px 0 #02140a',
            '--cta-ink': '#3a2400',
            '--cta-shadow': '0 1px 0 rgba(255, 250, 220, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #02140a',
            '--me-ink': '#2a1c00',
            '--hero-shadow': '0 2px 0 #02140a, 0 0 12px rgba(0, 20, 10, 0.95)',
            '--hero-en-bg': 'rgba(2, 20, 10, 0.7)',
        },
    },
    {
        'file': 'v2-ice.html',
        'name': '冰蓝钢铁',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#040d22',
            '--ink': '#ffffff',
            '--soft': 'rgba(220, 232, 250, 0.86)',
            '--accent': '#6fdcff',
            '--glow': 'rgba(90, 210, 255, 0.5)',
            '--panel-a': 'rgba(16, 38, 84, 0.92)',
            '--panel-b': 'rgba(5, 13, 36, 0.97)',
            '--sticky': '#0c1f4a',
            '--panel-line': 'rgba(170, 215, 255, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), 0 0 20px rgba(80, 190, 255, 0.12), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(150, 210, 255, 0.26)',
            '--tile-today': 'rgba(90, 200, 255, 0.18)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #030a1e',
            '--cta-ink': '#04203a',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #030a1e',
            '--me-ink': '#04203a',
            '--hero-shadow': '0 2px 0 #030a1e, 0 0 12px rgba(2, 8, 30, 0.95)',
            '--hero-en-bg': 'rgba(3, 10, 30, 0.7)',
        },
    },
    {
        'file': 'v3-poster.html',
        'name': '画报红白',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#f4ecd8',
            '--ink': '#1b1512',
            '--soft': 'rgba(40, 30, 24, 0.82)',
            '--accent': '#d3211c',
            '--glow': 'rgba(211, 33, 28, 0.3)',
            '--panel-a': 'rgba(255, 252, 243, 0.96)',
            '--panel-b': 'rgba(248, 240, 222, 0.97)',
            '--sticky': '#fffaf0',
            '--panel-line': 'rgba(27, 21, 18, 0.85)',
            '--panel-shadow': '6px 6px 0 rgba(27, 21, 18, 0.9)',
            '--tile': 'rgba(27, 21, 18, 0.05)',
            '--tile-line': 'rgba(27, 21, 18, 0.35)',
            '--tile-today': 'rgba(232, 178, 40, 0.3)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #1b1512',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #1b1512',
            '--cta2-ink': '#b01712',
            '--cta2-shadow': 'none',
            '--me-ink': '#ffffff',
            '--hero-shadow': 'none',
            '--hero-en-bg': 'rgba(255, 250, 240, 0.8)',
        },
    },
]

# 尺寸量測結果（process_theme.py 產生），有的話覆蓋上面的預設值
METRICS_FILE = os.path.join(HERE, 'metrics.json')
metrics = json.load(open(METRICS_FILE, encoding='utf8')) if os.path.exists(METRICS_FILE) else {}
template = open(os.path.join(HERE, 'page_template.html'), encoding='utf8').read()

with open(os.path.join(HERE, 'real-players.json'), encoding='utf8') as file:
    featured_photo = json.load(file)['featured_photo']

for theme in THEMES:
    img = theme['img']
    v = dict(COMMON)
    v.update(theme['vars'])
    v.update(metrics.get(img, {}))
    for key, name in IMAGES.items():
        v[f'--img-{key}'] = f'url({img}/{name})'
    lines = '\n'.join(f'\t\t\t\t{k}: {val};' for k, val in v.items())
    photo = featured_photo
    photo_html = (
        f'<img class="action-photo" src="{photo["image"]}" alt="{escape(photo["alt"], quote=True)}" '
        f'width="{photo["width"]}" height="{photo["height"]}" fetchpriority="high" />'
    )
    # 交給腳本的設定：圖片目錄
    config = {'img': img}
    html = (
        template.replace('{{NAME}}', theme['name'])
        .replace('{{VARS}}', lines)
        .replace('{{IMG}}', img)
        .replace('{{ACTION_PHOTO}}', photo_html)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{HERO}}', theme['hero'])
        .replace('{{CONFIG}}', json.dumps(config, ensure_ascii=False))
    )
    html = html.replace(' class=""', '').replace('class="hero "', 'class="hero"')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
