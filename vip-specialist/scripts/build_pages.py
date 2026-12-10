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
        'name': '黑金酒会',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#0c0704',
            '--ink': '#ffffff',
            '--soft': 'rgba(246, 234, 210, 0.86)',
            '--accent': '#ffd56a',
            '--glow': 'rgba(255, 205, 90, 0.45)',
            '--panel-a': 'rgba(52, 32, 14, 0.93)',
            '--panel-b': 'rgba(16, 9, 4, 0.97)',
            '--sticky': '#2a190a',
            '--panel-line': 'rgba(255, 213, 106, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 213, 106, 0.3)',
            '--tile-today': 'rgba(255, 205, 90, 0.16)',
            '--plaque-ink': '#fff3cc',
            '--plaque-shadow': '0 2px 0 #0c0704',
            '--cta-ink': '#3a2400',
            '--cta-shadow': '0 1px 0 rgba(255, 250, 220, 0.8)',
            '--cta2-ink': '#ffe7a8',
            '--cta2-shadow': '0 2px 0 #000',
            '--me-ink': '#2a1c00',
            '--hero-shadow': '0 2px 0 #0c0704',
            '--hero-en-bg': 'rgba(16, 9, 4, 0.72)',
        },
    },
    {
        'file': 'v2-sapphire.html',
        'name': '午夜蓝钻',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#040a22',
            '--ink': '#ffffff',
            '--soft': 'rgba(222, 232, 252, 0.86)',
            '--accent': '#bfe2ff',
            '--glow': 'rgba(150, 205, 255, 0.45)',
            '--panel-a': 'rgba(16, 34, 86, 0.92)',
            '--panel-b': 'rgba(5, 11, 36, 0.97)',
            '--sticky': '#0c1c4c',
            '--panel-line': 'rgba(200, 222, 255, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), 0 0 20px rgba(120, 180, 255, 0.12), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(180, 215, 255, 0.3)',
            '--tile-today': 'rgba(120, 180, 255, 0.18)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #030820',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 rgba(4, 20, 80, 0.8)',
            '--cta2-ink': '#0c2466',
            '--cta2-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
            '--me-ink': '#06184a',
            '--hero-shadow': '0 2px 0 #030820',
            '--hero-en-bg': 'rgba(4, 10, 34, 0.72)',
        },
    },
    {
        'file': 'v3-rose.html',
        'name': '香槟玫瑰',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#f7efe4',
            '--ink': '#3a2420',
            '--soft': 'rgba(70, 44, 38, 0.82)',
            '--accent': '#b4574e',
            '--glow': 'rgba(200, 120, 110, 0.3)',
            '--panel-a': 'rgba(255, 252, 247, 0.96)',
            '--panel-b': 'rgba(250, 240, 230, 0.97)',
            '--sticky': '#fffaf4',
            '--panel-line': 'rgba(190, 120, 100, 0.55)',
            '--panel-shadow': '0 14px 34px rgba(150, 90, 70, 0.18)',
            '--tile': 'rgba(190, 120, 100, 0.07)',
            '--tile-line': 'rgba(190, 120, 100, 0.32)',
            '--tile-today': 'rgba(240, 190, 170, 0.35)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #8a4038',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #8a4038',
            '--cta2-ink': '#a04a40',
            '--cta2-shadow': 'none',
            '--me-ink': '#ffffff',
            '--hero-shadow': 'none',
            '--hero-en-bg': 'rgba(255, 252, 247, 0.82)',
        },
    },
]

# 尺寸量測結果（process_theme.py 產生），有的話覆蓋上面的預設值
METRICS_FILE = os.path.join(HERE, 'metrics.json')
metrics = json.load(open(METRICS_FILE, encoding='utf8')) if os.path.exists(METRICS_FILE) else {}
template = open(os.path.join(HERE, 'page_template.html'), encoding='utf8').read()

for theme in THEMES:
    img = theme['img']
    v = dict(COMMON)
    v.update(theme['vars'])
    v.update(metrics.get(img, {}))
    for key, name in IMAGES.items():
        v[f'--img-{key}'] = f'url({img}/{name})'
    lines = '\n'.join(f'\t\t\t\t{k}: {val};' for k, val in v.items())
    # 交給腳本的設定：圖片目錄
    config = {'img': img}
    html = (
        template.replace('{{NAME}}', theme['name'])
        .replace('{{VARS}}', lines)
        .replace('{{IMG}}', img)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{HERO}}', theme['hero'])
        .replace('{{CONFIG}}', json.dumps(config, ensure_ascii=False))
    )
    html = html.replace(' class=""', '').replace('class="hero "', 'class="hero"')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
