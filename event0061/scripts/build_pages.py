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
    '--ink': '#ffffff',
    '--wheel-size': '440px',
    '--go-size': '30%',
    '--img-coin': 'url(img/fx/coin-1.png)',
    '--img-coins': 'url(img/coins-tile.png)',
}

THEMES = [
    {
        'file': 'index.html',
        'name': '紫金舞台',
        'img': 'img',
        'layout': '',
        'vars': {
            '--base': '#1f0a3a',
            '--soft': 'rgba(255, 255, 255, 0.82)',
            '--gold': '#ffd98a',
            '--focus': '#ffd98a',
            # 盤面（canvas）相對轉盤圖的內縮比例，依生成圖外框厚度
            '--face-inset': '10.4%',
            # GO 圖的寬高比，與圓心在圖高的位置（負值）
            '--go-ratio': '420 / 516',
            '--go-center': '-59.3%',
            '--plaque-ratio': '7',
            '--btn-ratio': '4.5',
            '--panel-a': 'rgba(74, 28, 132, 0.78)',
            '--panel-b': 'rgba(32, 9, 66, 0.88)',
            '--panel-line': 'rgba(255, 217, 138, 0.6)',
            '--plaque-ink': '#ffe7a8',
            '--plaque-shadow': '0 2px 0 #3a0f63, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#fff6dc',
            '--cta-shadow': '0 2px 0 #8a120c, 0 0 10px rgba(120, 10, 5, 0.6)',
            '--modal-bg': '#fff',
            '--modal-fg': '#3a1a12',
            '--modal-accent': '#e23a30',
        },
        'wheel': {
            'sectors': [['#5b2a94', '#35135f'], ['#7a3fb8', '#4a1f80']],
            'text': ['#ffe9b0', '#ffe9b0'],
            'jackpot': {'fill': ['#ffe9a8', '#e0a030'], 'text': '#5a1a08'},
            'line': '#f3cf7a',
        },
    },
    {
        'file': 'v2-red.html',
        'name': '红金喜庆',
        'img': 'img/v2',
        'layout': 'layout-center',
        'vars': {
            '--base': '#4a0609',
            '--soft': 'rgba(255, 246, 228, 0.88)',
            '--gold': '#ffdc8c',
            '--focus': '#ffdc8c',
            '--wheel-size': '480px',
            '--face-inset': '10.4%',
            '--go-ratio': '420 / 516',
            '--go-center': '-59.3%',
            '--plaque-ratio': '7',
            '--btn-ratio': '4.5',
            '--panel-a': 'rgba(158, 22, 26, 0.84)',
            '--panel-b': 'rgba(88, 8, 14, 0.92)',
            '--panel-line': 'rgba(255, 220, 140, 0.7)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #6b0a0f, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#7a1208',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--modal-bg': '#fffaf0',
            '--modal-fg': '#4a1a12',
            '--modal-accent': '#c9151e',
        },
        'wheel': {
            'sectors': [['#fffaf0', '#ffe2a6'], ['#e8323a', '#a8121a']],
            'text': ['#a8121a', '#fff3c4'],
            'jackpot': {'fill': ['#fff0a8', '#f0a92a'], 'text': '#7a1208'},
            'line': '#f6c453',
        },
    },
    {
        'file': 'v3-black.html',
        'name': '黑金尊爵',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'vars': {
            '--base': '#09090b',
            '--soft': 'rgba(245, 238, 222, 0.82)',
            '--gold': '#ecca85',
            '--focus': '#ecca85',
            '--face-inset': '10.4%',
            '--go-ratio': '420 / 516',
            '--go-center': '-59.3%',
            '--plaque-ratio': '7',
            '--btn-ratio': '4.5',
            '--panel-a': 'rgba(38, 38, 42, 0.88)',
            '--panel-b': 'rgba(12, 12, 14, 0.94)',
            '--panel-line': 'rgba(236, 202, 133, 0.6)',
            '--plaque-ink': '#f5dfa6',
            '--plaque-shadow': '0 2px 0 #000, 0 0 12px rgba(236, 202, 133, 0.45)',
            '--cta-ink': '#2a1c05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.75)',
            '--modal-bg': '#17171a',
            '--modal-fg': '#f3ead6',
            '--modal-accent': '#ecca85',
        },
        'wheel': {
            'sectors': [['#2c2c31', '#0d0d0f'], ['#1b5a48', '#0a2b22']],
            'text': ['#f0d089', '#f0d089'],
            'jackpot': {'fill': ['#fff0b8', '#d9a23a'], 'text': '#2a1c05'},
            'line': '#d9b56a',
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
    for key, name in [('bg', 'bg.jpg'), ('bg-h5', 'bg-h5.jpg'), ('wheel', 'wheel.png'), ('go', 'go.png'), ('plaque', 'plaque.png'), ('btn', 'btn.png')]:
        v[f'--img-{key}'] = f'url({img}/{name})'
    lines = '\n'.join(f'\t\t\t\t{k}: {val};' for k, val in v.items())
    html = (
        template.replace('{{NAME}}', theme['name'])
        .replace('{{VARS}}', lines)
        .replace('{{IMG}}', img)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{WHEEL}}', json.dumps(theme['wheel'], ensure_ascii=False))
    )
    html = html.replace(' class=""', '')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
