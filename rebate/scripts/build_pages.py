#!/usr/bin/env python3
"""由 page_template.html 產生三個版本的頁面。
用法：python3 scripts/build_pages.py
版面與文案改 page_template.html，配色與圖片比例改下方 THEMES，改完重跑即可。
"""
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
    '--screen-ratio': '3.2',
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png', 'screen': 'screen.png'}

THEMES = [
    {
        'file': 'index.html',
        'name': '深海霓虹',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#04103a',
            '--ink': '#ffffff',
            '--soft': 'rgba(214, 236, 255, 0.86)',
            '--accent': '#3fe9ff',
            '--glow': 'rgba(63, 233, 255, 0.5)',
            '--panel-a': 'rgba(14, 52, 128, 0.86)',
            '--panel-b': 'rgba(4, 14, 52, 0.95)',
            '--sticky': '#0a1f5c',
            '--panel-line': 'rgba(63, 233, 255, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(120, 200, 255, 0.25)',
            '--tile-today': 'rgba(63, 233, 255, 0.16)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 0 10px #18c8ff, 0 2px 0 #04103a',
            '--cta-ink': '#3a2605',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #0a3c7a',
            '--screen-ink': '#7ff3ff',
            '--screen-glow': 'rgba(63, 233, 255, 0.9)',
            '--me-ink': '#04121a',
        },
    },
    {
        'file': 'v2-casino.html',
        'name': '赌城金红',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#2a0508',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 236, 214, 0.86)',
            '--accent': '#ffd27a',
            '--glow': 'rgba(255, 190, 90, 0.55)',
            '--panel-a': 'rgba(132, 18, 26, 0.88)',
            '--panel-b': 'rgba(48, 6, 12, 0.95)',
            '--sticky': '#4a0a12',
            '--panel-line': 'rgba(255, 210, 122, 0.62)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 210, 122, 0.25)',
            '--tile-today': 'rgba(255, 210, 122, 0.2)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #5a0810, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#6a1a06',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#fff0c2',
            '--cta2-shadow': '0 2px 0 #5a0810',
            '--screen-ink': '#ffe08a',
            '--screen-glow': 'rgba(255, 170, 40, 0.9)',
            '--me-ink': '#4a1a06',
        },
    },
    {
        'file': 'v3-lagoon.html',
        'name': '珊瑚晴海',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#06505c',
            '--ink': '#ffffff',
            '--soft': 'rgba(232, 252, 250, 0.9)',
            '--accent': '#ffd84a',
            '--glow': 'rgba(255, 216, 74, 0.5)',
            '--panel-a': 'rgba(10, 132, 146, 0.88)',
            '--panel-b': 'rgba(4, 74, 88, 0.95)',
            '--sticky': '#0a6a78',
            '--panel-line': 'rgba(255, 255, 255, 0.6)',
            '--panel-shadow': '0 18px 40px rgba(0, 50, 60, 0.4), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.1)',
            '--tile-line': 'rgba(255, 255, 255, 0.28)',
            '--tile-today': 'rgba(255, 216, 74, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #06505c',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #b4500a',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #06505c',
            '--hero-shadow': '0 2px 0 #07424a, 0 0 4px #04343c, 0 0 14px rgba(4, 52, 60, 0.95)',
            '--screen-ink': '#fff6c8',
            '--screen-glow': 'rgba(255, 216, 74, 0.8)',
            '--me-ink': '#3a2a04',
            '--hero-shadow': '0 2px 0 #053840, 0 0 5px #042e36, 0 0 16px rgba(4, 46, 54, 0.95)',
            '--slogan-veil': 'rgba(0, 62, 74, 0.72)',
            '--slogan-stroke': '#06343c',
            '--slogan-num': '#ffe14a',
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
