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
        'name': '黑金私人会所',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--host-flip': '-1',
            '--base': '#0d0907',
            '--ink': '#ffffff',
            '--soft': 'rgba(245, 232, 208, 0.84)',
            '--accent': '#f3cf7a',
            '--glow': 'rgba(243, 190, 90, 0.55)',
            '--panel-a': 'rgba(46, 32, 22, 0.88)',
            '--panel-b': 'rgba(14, 10, 8, 0.95)',
            '--sticky': '#1c140e',
            '--panel-line': 'rgba(243, 207, 122, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(243, 207, 122, 0.22)',
            '--tile-today': 'rgba(243, 207, 122, 0.18)',
            '--plaque-ink': '#f8e2a8',
            '--plaque-shadow': '0 2px 0 #000, 0 0 12px rgba(243, 190, 90, 0.45)',
            '--cta-ink': '#3a2504',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#f8e2a8',
            '--cta2-shadow': '0 2px 0 #000',
        },
    },
    {
        'file': 'v2-royal.html',
        'name': '皇家紫晶宫殿',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#1a0838',
            '--ink': '#ffffff',
            '--soft': 'rgba(238, 226, 255, 0.86)',
            '--accent': '#ffd98a',
            '--glow': 'rgba(214, 130, 255, 0.55)',
            '--panel-a': 'rgba(78, 32, 140, 0.84)',
            '--panel-b': 'rgba(30, 10, 66, 0.94)',
            '--sticky': '#2b1160',
            '--panel-line': 'rgba(255, 217, 138, 0.62)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.45), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 217, 138, 0.24)',
            '--tile-today': 'rgba(255, 217, 138, 0.2)',
            '--plaque-ink': '#ffe7a8',
            '--plaque-shadow': '0 2px 0 #2a0b55, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#4a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 rgba(40, 8, 80, 0.9)',
        },
    },
    {
        'file': 'v3-sky.html',
        'name': '蔚蓝云端头等舱',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#061433',
            '--ink': '#ffffff',
            '--soft': 'rgba(224, 236, 255, 0.86)',
            '--accent': '#ffd66b',
            '--glow': 'rgba(90, 180, 255, 0.55)',
            '--panel-a': 'rgba(20, 54, 120, 0.84)',
            '--panel-b': 'rgba(6, 18, 52, 0.94)',
            '--sticky': '#0c2152',
            '--panel-line': 'rgba(200, 220, 255, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.45), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(200, 220, 255, 0.22)',
            '--tile-today': 'rgba(255, 214, 107, 0.18)',
            '--plaque-ink': '#eaf3ff',
            '--plaque-shadow': '0 2px 0 #020a22, 0 0 12px rgba(120, 190, 255, 0.5)',
            '--cta-ink': '#3a2504',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#06224f',
            '--cta2-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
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
    # 徽章圓盤位置交給 vip.js，用來對位等級數字
    badges = v.pop('badges', [])
    for key, name in [('bg', 'bg.jpg'), ('bg-h5', 'bg-h5.jpg'), ('plaque', 'plaque.png'), ('btn', 'btn.png'), ('btn2', 'btn2.png'), ('footer', 'footer.png'), ('coin', 'fx/coin-1.png')]:
        v[f'--img-{key}'] = f'url({img}/{name})'
    lines = '\n'.join(f'\t\t\t\t{k}: {val};' for k, val in v.items())
    html = (
        template.replace('{{NAME}}', theme['name'])
        .replace('{{VARS}}', lines)
        .replace('{{IMG}}', img)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{HERO}}', theme['hero'])
        .replace('{{BADGES}}', json.dumps(badges))
    )
    html = html.replace(' class=""', '').replace('class="hero "', 'class="hero"')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
