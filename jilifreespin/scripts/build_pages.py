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
    '--ink': '#ffffff',
    '--plaque-ratio': '7',
    '--btn-ratio': '4',
    '--btn2-ratio': '4',
    '--footer-ratio': '3.4',
    '--face-inset': '10.4%',
    '--go-ratio': '420 / 516',
    '--go-center': '-59.3%',
    '--tile': 'rgba(255, 255, 255, 0.07)',
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png', 'wheel': 'wheel.png', 'go': 'go.png'}

THEMES = [
    {
        'file': 'index.html',
        'name': '霓虹紫金',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#12041f',
            '--soft': 'rgba(236, 222, 255, 0.86)',
            '--accent': '#ffd66b',
            '--glow': 'rgba(255, 90, 220, 0.5)',
            '--panel-a': 'rgba(74, 22, 120, 0.88)',
            '--panel-b': 'rgba(24, 6, 44, 0.95)',
            '--sticky': '#2a0c48',
            '--panel-line': 'rgba(255, 214, 107, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile-line': 'rgba(255, 120, 230, 0.3)',
            '--tile-today': 'rgba(255, 90, 220, 0.18)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #2a0c48, 0 0 12px rgba(255, 90, 220, 0.5)',
            '--cta-ink': '#4a2305',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #4a0a5a',
            '--modal-bg': '#fbf4ff',
            '--modal-fg': '#3a1458',
            '--modal-accent': '#b0189c',
            '--me-ink': '#3a1a04',
        },
        # 盤面配色：兩種扇形交替（內、外漸層）與對應文字色
        'wheel': {'sectors': [['#ffe9a8', '#e2a83a'], ['#8a2bd0', '#3d0f72']], 'text': ['#4a1370', '#ffe9b0'], 'line': '#f6c453'},
    },
    {
        'file': 'v2-candy.html',
        'name': '糖果乐园',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#2f8fe0',
            '--soft': 'rgba(255, 255, 255, 0.92)',
            '--accent': '#ffe45c',
            '--glow': 'rgba(255, 228, 92, 0.5)',
            '--panel-a': 'rgba(52, 140, 232, 0.94)',
            '--panel-b': 'rgba(34, 96, 196, 0.96)',
            '--sticky': '#2a78d8',
            '--panel-line': 'rgba(255, 255, 255, 0.8)',
            '--panel-shadow': '0 18px 40px rgba(10, 50, 120, 0.35), inset 0 0 0 4px rgba(255, 255, 255, 0.08)',
            '--tile': 'rgba(255, 255, 255, 0.14)',
            '--tile-line': 'rgba(255, 255, 255, 0.4)',
            '--tile-today': 'rgba(255, 110, 170, 0.3)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #c2306c',
            '--cta-ink': '#7a3a00',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #1a52a8',
            '--modal-bg': '#ffffff',
            '--modal-fg': '#1e4c94',
            '--modal-accent': '#f0407e',
            '--me-ink': '#5a3a00',
            '--hero-shadow': '0 2px 0 #1a52a8, 0 0 6px #1a52a8, 0 0 14px rgba(20, 60, 140, 0.9)',
        },
        'wheel': {'sectors': [['#ffffff', '#ffd9e8'], ['#ff7eb0', '#f0407e']], 'text': ['#d02a68', '#ffffff'], 'line': '#ffffff'},
    },
    {
        'file': 'v3-jungle.html',
        'name': '丛林宝藏',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#04231a',
            '--soft': 'rgba(226, 244, 226, 0.88)',
            '--accent': '#f5cf6a',
            '--glow': 'rgba(60, 220, 190, 0.45)',
            '--panel-a': 'rgba(18, 86, 60, 0.9)',
            '--panel-b': 'rgba(5, 38, 28, 0.96)',
            '--sticky': '#0a4030',
            '--panel-line': 'rgba(245, 207, 106, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile-line': 'rgba(90, 220, 190, 0.3)',
            '--tile-today': 'rgba(60, 220, 190, 0.16)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #06281c',
            '--cta-ink': '#4a2f05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #06402c',
            '--modal-bg': '#f6fbf2',
            '--modal-fg': '#0d4030',
            '--modal-accent': '#0f8a5a',
            '--me-ink': '#3a2a04',
        },
        'wheel': {'sectors': [['#ffe9a8', '#dba63a'], ['#1c9a6c', '#0a4a34']], 'text': ['#0d4a34', '#ffe9b0'], 'line': '#f5cf6a'},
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
    # 交給腳本的設定：圖片目錄與盤面配色
    config = {'img': img, 'wheel': theme['wheel']}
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
