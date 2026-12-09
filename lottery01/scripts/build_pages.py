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
    '--env-closed-ratio': '0.7',
    '--env-open-ratio': '0.7',
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png'}

THEMES = [
    {
        'file': 'index.html',
        'name': '绿茵金夜',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#04160f',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 244, 230, 0.86)',
            '--accent': '#ffd66b',
            '--glow': 'rgba(255, 214, 107, 0.45)',
            '--panel-a': 'rgba(14, 70, 46, 0.9)',
            '--panel-b': 'rgba(4, 28, 20, 0.96)',
            '--sticky': '#0a3a26',
            '--panel-line': 'rgba(255, 214, 107, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 214, 107, 0.26)',
            '--tile-today': 'rgba(255, 214, 107, 0.16)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #06281a',
            '--cta-ink': '#4a2f05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #6b0a0f',
            '--me-ink': '#3a2a04',
            '--env-ink': '#8a1d08',
        },
    },
    {
        'file': 'v2-carnival.html',
        'name': '热力嘉年华',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#2a8ee6',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 255, 255, 0.93)',
            '--accent': '#ffe45c',
            '--glow': 'rgba(255, 228, 92, 0.5)',
            '--panel-a': 'rgba(40, 132, 232, 0.95)',
            '--panel-b': 'rgba(24, 88, 196, 0.97)',
            '--sticky': '#2374d8',
            '--panel-line': 'rgba(255, 255, 255, 0.85)',
            '--panel-shadow': '0 18px 40px rgba(10, 50, 120, 0.35), inset 0 0 0 4px rgba(255, 255, 255, 0.08)',
            '--tile': 'rgba(255, 255, 255, 0.15)',
            '--tile-line': 'rgba(255, 255, 255, 0.42)',
            '--tile-today': 'rgba(255, 140, 40, 0.32)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #b84a08',
            '--cta-ink': '#7a3a00',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #1a52a8',
            '--me-ink': '#5a3a00',
            '--env-ink': '#c02a10',
            '--hero-shadow': '0 2px 0 #1a52a8, 0 0 6px #1a52a8, 0 0 14px rgba(20, 60, 140, 0.9)',
        },
    },
    {
        'file': 'v3-blaze.html',
        'name': '烈焰红金',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#2a0408',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 236, 220, 0.88)',
            '--accent': '#ffd27a',
            '--glow': 'rgba(255, 130, 40, 0.5)',
            '--panel-a': 'rgba(140, 20, 24, 0.9)',
            '--panel-b': 'rgba(52, 6, 12, 0.96)',
            '--sticky': '#5a0a10',
            '--panel-line': 'rgba(255, 210, 122, 0.62)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 210, 122, 0.28)',
            '--tile-today': 'rgba(255, 150, 50, 0.2)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #5a0a10',
            '--cta-ink': '#5a2305',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #5a0a10',
            '--me-ink': '#3a1a04',
            '--env-ink': '#8a1408',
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
