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
        'name': '黑金盛典',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#0a0906',
            '--ink': '#ffffff',
            '--soft': 'rgba(240, 232, 214, 0.84)',
            '--accent': '#f5cd7a',
            '--glow': 'rgba(245, 205, 122, 0.45)',
            '--panel-a': 'rgba(44, 36, 20, 0.92)',
            '--panel-b': 'rgba(12, 10, 6, 0.97)',
            '--sticky': '#1e1a10',
            '--panel-line': 'rgba(245, 205, 122, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.6), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(245, 205, 122, 0.26)',
            '--tile-today': 'rgba(245, 205, 122, 0.14)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #000',
            '--cta-ink': '#3a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#f5cd7a',
            '--cta2-shadow': '0 2px 0 #000',
            '--me-ink': '#2a1e04',
        },
    },
    {
        'file': 'v2-garden.html',
        'name': '春日花园',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#3f9c4c',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 255, 255, 0.94)',
            '--accent': '#fff07a',
            '--glow': 'rgba(255, 240, 122, 0.5)',
            '--panel-a': 'rgba(56, 150, 76, 0.95)',
            '--panel-b': 'rgba(34, 110, 62, 0.97)',
            '--sticky': '#2f8a48',
            '--panel-line': 'rgba(255, 255, 255, 0.85)',
            '--panel-shadow': '0 18px 40px rgba(16, 70, 30, 0.35), inset 0 0 0 4px rgba(255, 255, 255, 0.08)',
            '--tile': 'rgba(255, 255, 255, 0.16)',
            '--tile-line': 'rgba(255, 255, 255, 0.42)',
            '--tile-today': 'rgba(255, 150, 190, 0.34)',
            '--plaque-ink': '#8a1450',
            '--plaque-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
            '--cta-ink': '#7a3a00',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #1e6a30',
            '--me-ink': '#4a3a00',
            '--hero-shadow': '0 2px 0 #1e6a30, 0 0 6px #1e6a30, 0 0 14px rgba(20, 80, 40, 0.9)',
        },
    },
    {
        'file': 'v3-starry.html',
        'name': '幻彩星夜',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#0e0a2e',
            '--ink': '#ffffff',
            '--soft': 'rgba(228, 222, 255, 0.86)',
            '--accent': '#ffd97a',
            '--glow': 'rgba(120, 230, 220, 0.45)',
            '--panel-a': 'rgba(52, 32, 118, 0.9)',
            '--panel-b': 'rgba(16, 10, 52, 0.96)',
            '--sticky': '#22164e',
            '--panel-line': 'rgba(255, 217, 122, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(120, 230, 220, 0.3)',
            '--tile-today': 'rgba(200, 90, 230, 0.2)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #1a0f44',
            '--cta-ink': '#3a2305',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #2a0f5a',
            '--me-ink': '#2a1a04',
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
