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
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png'}

THEMES = [
    {
        'file': 'index.html',
        'name': '暗金圣殿',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#0a0806',
            '--ink': '#ffffff',
            '--soft': 'rgba(240, 228, 204, 0.84)',
            '--accent': '#f0c869',
            '--glow': 'rgba(240, 200, 105, 0.45)',
            '--panel-a': 'rgba(34, 28, 20, 0.94)',
            '--panel-b': 'rgba(14, 11, 8, 0.97)',
            '--sticky': '#1c1710',
            '--panel-line': 'rgba(240, 200, 105, 0.5)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.6), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.05)',
            '--tile-line': 'rgba(240, 200, 105, 0.24)',
            '--tile-today': 'rgba(240, 200, 105, 0.14)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #000000',
            '--cta-ink': '#3a2604',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#f6dc9a',
            '--cta2-shadow': '0 2px 0 #000000',
            '--me-ink': '#2a1c04',
            '--modal-bg': '#1c1710',
            '--modal-fg': '#f4e6c4',
            '--modal-accent': '#f0c869',
        },
    },
    {
        'file': 'v2-frost.html',
        'name': '冰霜符文',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#07142c',
            '--ink': '#ffffff',
            '--soft': 'rgba(220, 236, 255, 0.86)',
            '--accent': '#9fe4ff',
            '--glow': 'rgba(130, 220, 255, 0.5)',
            '--panel-a': 'rgba(20, 48, 92, 0.92)',
            '--panel-b': 'rgba(8, 20, 46, 0.97)',
            '--sticky': '#10284e',
            '--panel-line': 'rgba(170, 225, 255, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(170, 225, 255, 0.28)',
            '--tile-today': 'rgba(110, 200, 255, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #06122a',
            '--cta-ink': '#0a2a4a',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #06122a',
            '--me-ink': '#06203e',
            '--modal-bg': '#f2f9ff',
            '--modal-fg': '#10284e',
            '--modal-accent': '#1870b8',
        },
    },
    {
        'file': 'v3-forge.html',
        'name': '熔火神铸',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#120806',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 232, 214, 0.86)',
            '--accent': '#ffb347',
            '--glow': 'rgba(255, 140, 50, 0.55)',
            '--panel-a': 'rgba(58, 22, 14, 0.94)',
            '--panel-b': 'rgba(22, 10, 8, 0.97)',
            '--sticky': '#34140c',
            '--panel-line': 'rgba(255, 150, 60, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.6), inset 0 0 0 4px rgba(255, 120, 40, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(255, 150, 60, 0.3)',
            '--tile-today': 'rgba(255, 110, 30, 0.24)',
            '--plaque-ink': '#fff0d0',
            '--plaque-shadow': '0 2px 0 #1a0804',
            '--cta-ink': '#3a1604',
            '--cta-shadow': '0 1px 0 rgba(255, 236, 190, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #1a0804',
            '--me-ink': '#2a1004',
            '--modal-bg': '#22100a',
            '--modal-fg': '#ffe6cc',
            '--modal-accent': '#ffb347',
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
    config = {'img': img, 'items': 'img/items'}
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
