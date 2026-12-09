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
        'name': '朱红鎏金',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#fbeedb',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 240, 220, 0.9)',
            '--accent': '#ffe08a',
            '--glow': 'rgba(255, 215, 120, 0.5)',
            '--panel-a': 'rgba(190, 32, 28, 0.96)',
            '--panel-b': 'rgba(130, 14, 18, 0.98)',
            '--sticky': '#a81a1c',
            '--panel-line': 'rgba(255, 214, 130, 0.75)',
            '--panel-shadow': '0 18px 40px rgba(90, 20, 10, 0.35), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.1)',
            '--tile-line': 'rgba(255, 220, 150, 0.32)',
            '--tile-today': 'rgba(255, 200, 90, 0.22)',
            '--plaque-ink': '#fff3c8',
            '--plaque-shadow': '0 2px 0 #6a0a0c',
            '--cta-ink': '#5a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #6a0a0c',
            '--me-ink': '#5a1a08',
            '--hero-ink': '#8a1410', '--slogan-bg': 'rgba(168, 20, 22, 0.92)', '--slogan-line': 'rgba(255, 214, 130, 0.8)', '--slogan-ink': '#fff3c8', '--top-num': '#d01a1c', '--top-stroke': '#ffffff', '--chip-bg': 'rgba(120, 12, 14, 0.85)',
            '--hero-shadow': '0 1px 0 rgba(255, 255, 255, 0.8), 0 0 10px rgba(255, 250, 235, 0.95)',
            '--modal-bg': '#fffaf0',
            '--modal-fg': '#4a1a12',
            '--modal-accent': '#c01a1c',
        },
    },
    {
        'file': 'v2-blossom.html',
        'name': '桃花春晓',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#fbe6e2',
            '--ink': '#5a1f2e',
            '--soft': 'rgba(90, 40, 52, 0.86)',
            '--accent': '#c2264a',
            '--glow': 'rgba(240, 120, 150, 0.4)',
            '--panel-a': 'rgba(255, 250, 246, 0.96)',
            '--panel-b': 'rgba(255, 236, 232, 0.97)',
            '--sticky': '#fff1ec',
            '--panel-line': 'rgba(226, 150, 160, 0.85)',
            '--panel-shadow': '0 16px 36px rgba(160, 70, 90, 0.2), inset 0 0 0 4px rgba(255, 255, 255, 0.6)',
            '--tile': 'rgba(255, 255, 255, 0.75)',
            '--tile-line': 'rgba(226, 150, 160, 0.5)',
            '--tile-today': 'rgba(255, 214, 220, 0.85)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #a8304e',
            '--cta-ink': '#6a3a10',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #1e6a4a',
            '--me-ink': '#ffffff',
            '--hero-ink': '#7a1a34', '--slogan-bg': 'rgba(255, 255, 255, 0.88)', '--slogan-line': 'rgba(226, 150, 160, 0.9)', '--slogan-ink': '#7a1a34', '--top-num': '#c2264a', '--top-stroke': '#ffffff', '--chip-bg': 'rgba(255, 255, 255, 0.85)', '--chip-ink': '#a01a3c',
            '--hero-shadow': '0 1px 0 rgba(255, 255, 255, 0.9), 0 0 10px rgba(255, 255, 255, 0.95)',
            '--modal-bg': '#fffaf8',
            '--modal-fg': '#5a1f2e',
            '--modal-accent': '#c2264a',
        },
    },
    {
        'file': 'v3-lantern.html',
        'name': '灯会夜色',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#0c0c2c',
            '--ink': '#ffffff',
            '--soft': 'rgba(236, 228, 255, 0.88)',
            '--accent': '#ffcf6a',
            '--glow': 'rgba(255, 190, 90, 0.5)',
            '--panel-a': 'rgba(40, 28, 92, 0.92)',
            '--panel-b': 'rgba(16, 12, 52, 0.97)',
            '--sticky': '#221a5a',
            '--panel-line': 'rgba(255, 200, 110, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 200, 110, 0.28)',
            '--tile-today': 'rgba(200, 40, 50, 0.42)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #0a0830',
            '--cta-ink': '#5a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #5a0a12',
            '--me-ink': '#3a2204',
            '--slogan-bg': 'rgba(14, 10, 48, 0.72)', '--slogan-line': 'rgba(255, 200, 110, 0.6)', '--top-stroke': '#1a0a3a',
            '--modal-bg': '#fffaf0',
            '--modal-fg': '#2a1a4a',
            '--modal-accent': '#c01a2c',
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
