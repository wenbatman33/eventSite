#!/usr/bin/env python3
"""由 page_template.html 產生三個版本的頁面。
用法：python3 scripts/build_pages.py
版面與文案改 page_template.html，配色與圖片比例改下方 THEMES，改完重跑即可。
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# 三個版本共用的變數
COMMON = {
    '--plaque-ratio': '7',
    '--btn-ratio': '4',
    '--btn2-ratio': '4',
    '--footer-ratio': '3.4',
}

THEMES = [
    {
        'file': 'index.html',
        'name': '红金礼物派对',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#ffe9d2',
            '--ink': '#5a1a10',
            '--soft': '#8a4530',
            '--accent': '#d81e2c',
            '--glow': 'rgba(255, 168, 40, 0.65)',
            '--panel-a': 'rgba(255, 253, 247, 0.92)',
            '--panel-b': 'rgba(255, 238, 214, 0.95)',
            '--panel-line': 'rgba(214, 150, 40, 0.75)',
            '--panel-shadow': '0 16px 40px rgba(170, 70, 20, 0.18), inset 0 0 0 4px rgba(255, 255, 255, 0.6)',
            '--tile': 'rgba(255, 222, 186, 0.55)',
            '--tile-line': 'rgba(214, 150, 40, 0.4)',
            '--tile-today': '#fff6cf',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #8a0f14, 0 0 10px rgba(120, 10, 5, 0.5)',
            '--cta-ink': '#fff6dc',
            '--cta-shadow': '0 2px 0 #8a120c, 0 0 10px rgba(120, 10, 5, 0.6)',
            '--cta2-ink': '#b3151c',
            '--cta2-shadow': '0 1px 0 rgba(255, 255, 255, 0.9)',
            '--modal-bg': '#fffaf0',
            '--modal-fg': '#4a1a12',
            '--modal-accent': '#d81e2c',
        },
    },
    {
        'file': 'v2-night.html',
        'name': '星夜寻宝',
        'img': 'img/v2',
        'layout': 'layout-path',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#0b1238',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 232, 255, 0.86)',
            '--accent': '#ffd66b',
            '--glow': 'rgba(255, 206, 96, 0.6)',
            '--panel-a': 'rgba(30, 46, 120, 0.82)',
            '--panel-b': 'rgba(10, 16, 58, 0.92)',
            '--panel-line': 'rgba(255, 214, 107, 0.65)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.4), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 214, 107, 0.25)',
            '--tile-today': 'rgba(255, 214, 107, 0.18)',
            '--plaque-ink': '#ffe7a8',
            '--plaque-shadow': '0 2px 0 #060b2a, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#4a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 rgba(0, 40, 60, 0.8)',
            '--modal-bg': '#141c52',
            '--modal-fg': '#f2f4ff',
            '--modal-accent': '#ffd66b',
        },
    },
    {
        'file': 'v3-pitch.html',
        'name': '绿茵冠军',
        'img': 'img/v3',
        'layout': 'layout-split',
        'hero': '',
        'vars': {
            '--base': '#06281a',
            '--ink': '#ffffff',
            '--soft': 'rgba(232, 248, 238, 0.86)',
            '--accent': '#ffd66b',
            '--glow': 'rgba(255, 214, 107, 0.6)',
            '--panel-a': 'rgba(16, 92, 56, 0.84)',
            '--panel-b': 'rgba(5, 42, 26, 0.94)',
            '--panel-line': 'rgba(255, 214, 107, 0.65)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.4), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 255, 255, 0.2)',
            '--tile-today': 'rgba(255, 214, 107, 0.18)',
            '--plaque-ink': '#fff3c4',
            '--plaque-shadow': '0 2px 0 #03170e, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#3a2504',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#0b5a34',
            '--cta2-shadow': '0 1px 0 rgba(255, 255, 255, 0.9)',
            '--modal-bg': '#0b3a25',
            '--modal-fg': '#f1fbf4',
            '--modal-accent': '#ffd66b',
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
    for key, name in [('bg', 'bg.jpg'), ('bg-h5', 'bg-h5.jpg'), ('plaque', 'plaque.png'), ('btn', 'btn.png'), ('btn2', 'btn2.png'), ('footer', 'footer.png'), ('coin', 'fx/coin-1.png')]:
        v[f'--img-{key}'] = f'url({img}/{name})'
    lines = '\n'.join(f'\t\t\t\t{k}: {val};' for k, val in v.items())
    html = (
        template.replace('{{NAME}}', theme['name'])
        .replace('{{VARS}}', lines)
        .replace('{{IMG}}', img)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{HERO}}', theme['hero'])
    )
    html = html.replace(' class=""', '').replace('class="hero "', 'class="hero"')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
