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
        'name': '金橙礼遇',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#ffe9c2',
            '--ink': '#4a1f0a',
            '--soft': 'rgba(90, 44, 16, 0.84)',
            '--accent': '#e0401a',
            '--glow': 'rgba(255, 150, 40, 0.35)',
            '--panel-a': 'rgba(255, 253, 246, 0.96)',
            '--panel-b': 'rgba(255, 243, 220, 0.97)',
            '--sticky': '#fff8ea',
            '--panel-line': 'rgba(240, 140, 40, 0.6)',
            '--panel-shadow': '0 14px 34px rgba(200, 100, 20, 0.22)',
            '--tile': 'rgba(255, 170, 60, 0.1)',
            '--tile-line': 'rgba(235, 130, 40, 0.38)',
            '--tile-today': 'rgba(255, 205, 100, 0.42)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #a52a10',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #a52a10',
            '--cta2-ink': '#c8430f',
            '--cta2-shadow': 'none',
            '--me-ink': '#ffffff',
            '--hero-shadow': 'none',
            '--hero-en-bg': 'rgba(255, 252, 244, 0.86)',
        },
    },
    {
        'file': 'v2-night.html',
        'name': '深蓝星讯',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#05103a',
            '--ink': '#ffffff',
            '--soft': 'rgba(214, 232, 255, 0.86)',
            '--accent': '#5fe4ff',
            '--glow': 'rgba(80, 210, 255, 0.45)',
            '--panel-a': 'rgba(14, 40, 104, 0.92)',
            '--panel-b': 'rgba(5, 14, 48, 0.97)',
            '--sticky': '#0b2060',
            '--panel-line': 'rgba(110, 220, 255, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), 0 0 22px rgba(80, 200, 255, 0.14), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(110, 220, 255, 0.32)',
            '--tile-today': 'rgba(80, 200, 255, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #031040',
            '--cta-ink': '#04204e',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.6)',
            '--cta2-ink': '#bff3ff',
            '--cta2-shadow': '0 2px 0 #020a2a',
            '--me-ink': '#04204e',
            '--hero-shadow': '0 2px 0 #031040',
            '--hero-en-bg': 'rgba(5, 14, 48, 0.72)',
        },
    },
    {
        'file': 'v3-mint.html',
        'name': '薄荷清风',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#e4f7ef',
            '--ink': '#0f3b33',
            '--soft': 'rgba(22, 74, 64, 0.84)',
            '--accent': '#0e8a72',
            '--glow': 'rgba(60, 200, 160, 0.3)',
            '--panel-a': 'rgba(255, 255, 255, 0.96)',
            '--panel-b': 'rgba(238, 250, 245, 0.97)',
            '--sticky': '#f6fffb',
            '--panel-line': 'rgba(40, 170, 140, 0.55)',
            '--panel-shadow': '0 14px 34px rgba(20, 120, 100, 0.18)',
            '--tile': 'rgba(40, 170, 140, 0.08)',
            '--tile-line': 'rgba(40, 170, 140, 0.34)',
            '--tile-today': 'rgba(255, 224, 120, 0.45)',
            '--plaque-ink': '#0a4d40',
            '--plaque-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #075a4a',
            '--cta2-ink': '#0c7a64',
            '--cta2-shadow': 'none',
            '--me-ink': '#ffffff',
            '--hero-shadow': 'none',
            '--hero-en-bg': 'rgba(255, 255, 255, 0.84)',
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
