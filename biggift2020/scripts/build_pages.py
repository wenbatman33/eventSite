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
    '--burst-ratio': '1',
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png', 'burst': 'burst.png'}

THEMES = [
    {
        'file': 'index.html',
        'name': '蔚蓝球场',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#dff1ff',
            '--ink': '#0b2a4a',
            '--soft': 'rgba(11, 42, 74, 0.78)',
            '--accent': '#ff6a00',
            '--glow': 'rgba(255, 140, 40, 0.45)',
            '--panel-a': 'rgba(255, 255, 255, 0.94)',
            '--panel-b': 'rgba(232, 245, 255, 0.96)',
            '--sticky': '#eaf5ff',
            '--panel-line': 'rgba(30, 140, 230, 0.55)',
            '--panel-shadow': '0 18px 40px rgba(20, 90, 160, 0.22)',
            '--tile': 'rgba(20, 120, 220, 0.07)',
            '--tile-line': 'rgba(20, 120, 220, 0.2)',
            '--tile-today': 'rgba(255, 140, 40, 0.16)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #0b4f9c',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #b54400',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #0b4f9c',
            '--burst-ink': '#b3260a',
            '--num-ink': '#0b2a4a',
            '--me-ink': '#ffffff',
            '--hero-ink': '#0b2a4a',
            '--hero-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
        },
    },
    {
        'file': 'v2-neon.html',
        'name': '霓虹电竞夜',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#0b0620',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 220, 255, 0.84)',
            '--accent': '#39e6ff',
            '--glow': 'rgba(57, 230, 255, 0.5)',
            '--panel-a': 'rgba(44, 24, 96, 0.88)',
            '--panel-b': 'rgba(12, 6, 34, 0.95)',
            '--sticky': '#1a0f3d',
            '--panel-line': 'rgba(57, 230, 255, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(160, 140, 255, 0.25)',
            '--tile-today': 'rgba(255, 60, 200, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 0 10px #ff3cc8, 0 2px 0 #1a0f3d',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #5a0a66',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #0b0620',
            '--burst-ink': '#ffffff',
            '--num-ink': '#ffffff',
            '--me-ink': '#04121a',
            '--hero-shadow': '0 2px 0 rgba(0, 0, 0, 0.5)',
        },
    },
    {
        'file': 'v3-champion.html',
        'name': '金色颁奖台',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#3a0d08',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 238, 214, 0.86)',
            '--accent': '#ffd27a',
            '--glow': 'rgba(255, 190, 90, 0.5)',
            '--panel-a': 'rgba(140, 34, 20, 0.88)',
            '--panel-b': 'rgba(58, 12, 8, 0.95)',
            '--sticky': '#5a160c',
            '--panel-line': 'rgba(255, 210, 122, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.45), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 210, 122, 0.25)',
            '--tile-today': 'rgba(255, 210, 122, 0.2)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #5a0d08, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#6a1a06',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#fff0c2',
            '--cta2-shadow': '0 2px 0 #5a0d08',
            '--burst-ink': '#ffe9a8',
            '--num-ink': '#4a1a06',
            '--me-ink': '#4a1a06',
            '--hero-shadow': '0 2px 0 rgba(0, 0, 0, 0.5)',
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
