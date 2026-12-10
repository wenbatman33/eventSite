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
        'name': '枫红暖金',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#140a04',
            '--ink': '#fff6e4',
            '--soft': 'rgba(246, 226, 196, 0.88)',
            '--accent': '#ffc45a',
            '--glow': 'rgba(255, 170, 60, 0.5)',
            '--panel-a': 'rgba(72, 38, 14, 0.92)',
            '--panel-b': 'rgba(28, 13, 5, 0.96)',
            '--sticky': '#2c1608',
            '--panel-line': 'rgba(255, 196, 90, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(255, 196, 90, 0.24)',
            '--tile-today': 'rgba(255, 120, 40, 0.18)',
            '--plaque-ink': '#ffe9b8',
            '--plaque-shadow': '0 2px 0 #2a1204',
            '--cta-ink': '#4a2305',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.75)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #6a1408',
            '--me-ink': '#3a1a04',
            '--hero-shadow': '0 2px 0 #2a1204, 0 0 6px #2a1204, 0 0 16px rgba(20, 8, 2, 0.9)',
            '--env-ink': '#8a1d08',
        },
    },
    {
        'file': 'v2-moon.html',
        'name': '月夜青瓷',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#041c24',
            '--ink': '#f2fbf6',
            '--soft': 'rgba(214, 238, 228, 0.88)',
            '--accent': '#f3dc94',
            '--glow': 'rgba(243, 220, 148, 0.45)',
            '--panel-a': 'rgba(14, 76, 82, 0.9)',
            '--panel-b': 'rgba(5, 32, 42, 0.96)',
            '--sticky': '#083540',
            '--panel-line': 'rgba(176, 226, 204, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 12, 18, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(176, 226, 204, 0.26)',
            '--tile-today': 'rgba(243, 220, 148, 0.16)',
            '--plaque-ink': '#fff6d6',
            '--plaque-shadow': '0 2px 0 #04252c',
            '--cta-ink': '#3d3005',
            '--cta-shadow': '0 1px 0 rgba(255, 250, 220, 0.75)',
            '--cta2-ink': '#073a34',
            '--cta2-shadow': '0 1px 0 rgba(255, 255, 255, 0.6)',
            '--me-ink': '#2c2404',
            '--hero-shadow': '0 2px 0 #04252c, 0 0 6px #04252c, 0 0 16px rgba(2, 20, 26, 0.9)',
            '--env-ink': '#0d4a4c',
        },
    },
    {
        'file': 'v3-feast.html',
        'name': '朱漆喜宴',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#4a0806',
            '--ink': '#fff8e6',
            '--soft': 'rgba(255, 232, 204, 0.9)',
            '--accent': '#ffd86a',
            '--glow': 'rgba(255, 216, 106, 0.5)',
            '--panel-a': 'rgba(150, 24, 16, 0.92)',
            '--panel-b': 'rgba(84, 10, 8, 0.96)',
            '--sticky': '#6e100c',
            '--panel-line': 'rgba(255, 216, 106, 0.7)',
            '--panel-shadow': '0 18px 44px rgba(40, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.08)',
            '--tile-line': 'rgba(255, 216, 106, 0.3)',
            '--tile-today': 'rgba(255, 216, 106, 0.16)',
            '--plaque-ink': '#fff3c4',
            '--plaque-shadow': '0 2px 0 #5a0a06',
            '--cta-ink': '#5a1a05',
            '--cta-shadow': '0 1px 0 rgba(255, 246, 200, 0.75)',
            '--cta2-ink': '#fff3c4',
            '--cta2-shadow': '0 2px 0 #5a0a06',
            '--me-ink': '#4a1404',
            '--hero-shadow': '0 2px 0 #5a0a06, 0 0 6px #4a0806, 0 0 16px rgba(60, 4, 2, 0.9)',
            '--env-ink': '#a01808',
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
    config = {'img': img, 'crab': 'img/crab'}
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
