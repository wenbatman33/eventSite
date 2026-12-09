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
        'name': '星河金库',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#070d24',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 232, 255, 0.86)',
            '--accent': '#ffd066',
            '--glow': 'rgba(255, 200, 90, 0.5)',
            '--panel-a': 'rgba(22, 34, 78, 0.94)',
            '--panel-b': 'rgba(9, 15, 40, 0.97)',
            '--sticky': '#121c44',
            '--panel-line': 'rgba(255, 208, 102, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(255, 208, 102, 0.26)',
            '--tile-today': 'rgba(255, 200, 90, 0.16)',
            '--plaque-ink': '#fff1c4',
            '--plaque-shadow': '0 2px 0 #050a1e',
            '--cta-ink': '#3a2604',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #050a1e',
            '--me-ink': '#2a1c04',
            '--slogan-bg': 'rgba(8, 14, 40, 0.72)',
            '--slogan-line': 'rgba(255, 208, 102, 0.6)',
            '--top-stroke': '#050a1e',
            '--modal-bg': '#121c44',
            '--modal-fg': '#f4ecd0',
            '--modal-accent': '#ffd066',
        },
    },
    {
        'file': 'v2-island.html',
        'name': '晴空海岛',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#eef9fb',
            '--ink': '#0f4250',
            '--soft': 'rgba(20, 70, 84, 0.86)',
            '--accent': '#0a8f9c',
            '--glow': 'rgba(40, 190, 200, 0.4)',
            '--panel-a': 'rgba(255, 255, 255, 0.96)',
            '--panel-b': 'rgba(236, 250, 250, 0.97)',
            '--sticky': '#f2fbfb',
            '--panel-line': 'rgba(60, 180, 190, 0.75)',
            '--panel-shadow': '0 16px 36px rgba(20, 110, 130, 0.2), inset 0 0 0 4px rgba(255, 255, 255, 0.7)',
            '--tile': 'rgba(226, 246, 248, 0.85)',
            '--tile-line': 'rgba(60, 180, 190, 0.4)',
            '--tile-today': 'rgba(255, 232, 150, 0.75)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #0b5c68',
            '--cta-ink': '#6a3206',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #0b5c68',
            '--me-ink': '#ffffff',
            '--hero-ink': '#0b4a58',
            '--hero-shadow': '0 1px 0 rgba(255, 255, 255, 0.9), 0 0 10px rgba(255, 255, 255, 0.95)',
            '--slogan-bg': 'rgba(255, 255, 255, 0.9)',
            '--slogan-line': 'rgba(60, 180, 190, 0.85)',
            '--slogan-ink': '#0b4a58',
            '--top-num': '#f06a1e',
            '--top-stroke': '#ffffff',
            '--chip-bg': 'rgba(255, 255, 255, 0.88)',
            '--chip-ink': '#0b6a78',
            '--modal-bg': '#ffffff',
            '--modal-fg': '#0f4250',
            '--modal-accent': '#0a8f9c',
        },
    },
    {
        'file': 'v3-neon.html',
        'name': '霓虹街机',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#12052a',
            '--ink': '#ffffff',
            '--soft': 'rgba(236, 222, 255, 0.86)',
            '--accent': '#5ef2ff',
            '--glow': 'rgba(255, 70, 190, 0.55)',
            '--panel-a': 'rgba(48, 16, 92, 0.94)',
            '--panel-b': 'rgba(18, 6, 44, 0.97)',
            '--sticky': '#2a0e52',
            '--panel-line': 'rgba(255, 90, 200, 0.7)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), 0 0 22px rgba(255, 70, 190, 0.18), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(94, 242, 255, 0.3)',
            '--tile-today': 'rgba(255, 70, 190, 0.24)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #1a062e',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 rgba(120, 0, 80, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #06305a',
            '--me-ink': '#12052a',
            '--slogan-bg': 'rgba(20, 6, 48, 0.74)',
            '--slogan-line': 'rgba(255, 90, 200, 0.7)',
            '--top-num': '#ffe45e',
            '--top-stroke': '#1a062e',
            '--modal-bg': '#2a0e52',
            '--modal-fg': '#f2e6ff',
            '--modal-accent': '#5ef2ff',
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
