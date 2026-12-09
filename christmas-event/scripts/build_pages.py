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
        'name': '壁炉红金',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#1c0508',
            '--ink': '#ffffff',
            '--soft': 'rgba(250, 236, 216, 0.86)',
            '--accent': '#f6d38a',
            '--glow': 'rgba(246, 211, 138, 0.45)',
            '--panel-a': 'rgba(22, 62, 42, 0.92)',
            '--panel-b': 'rgba(8, 30, 20, 0.97)',
            '--sticky': '#0f3422',
            '--panel-line': 'rgba(246, 211, 138, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(246, 211, 138, 0.26)',
            '--tile-today': 'rgba(170, 30, 40, 0.42)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #4a0a12',
            '--cta-ink': '#4a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #4a0a12',
            '--me-ink': '#3a2204',
            '--modal-bg': '#fffaf0',
            '--modal-fg': '#3a1a12',
            '--modal-accent': '#a8141e',
        },
    },
    {
        'file': 'v2-frost.html',
        'name': '冰雪银蓝',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#081a3a',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 238, 255, 0.88)',
            '--accent': '#bfe6ff',
            '--glow': 'rgba(150, 215, 255, 0.5)',
            '--panel-a': 'rgba(26, 62, 122, 0.9)',
            '--panel-b': 'rgba(8, 24, 60, 0.96)',
            '--sticky': '#12305e',
            '--panel-line': 'rgba(200, 230, 255, 0.65)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.08)',
            '--tile-line': 'rgba(190, 228, 255, 0.3)',
            '--tile-today': 'rgba(120, 190, 255, 0.24)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #0a2048',
            '--cta-ink': '#3a3005',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#0a2a5a',
            '--cta2-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
            '--me-ink': '#0a2a5a',
            '--modal-bg': '#f4faff',
            '--modal-fg': '#12305e',
            '--modal-accent': '#1a6ac0',
        },
    },
    {
        'file': 'v3-candy.html',
        'name': '糖果工坊',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#2f8f7c',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 255, 255, 0.94)',
            '--accent': '#fff2a8',
            '--glow': 'rgba(255, 242, 168, 0.5)',
            '--panel-a': 'rgba(214, 78, 110, 0.95)',
            '--panel-b': 'rgba(168, 44, 80, 0.97)',
            '--sticky': '#c03e68',
            '--panel-line': 'rgba(255, 255, 255, 0.85)',
            '--panel-shadow': '0 18px 40px rgba(60, 20, 30, 0.35), inset 0 0 0 4px rgba(255, 255, 255, 0.08)',
            '--tile': 'rgba(255, 255, 255, 0.16)',
            '--tile-line': 'rgba(255, 255, 255, 0.42)',
            '--tile-today': 'rgba(90, 210, 180, 0.38)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #7a1024',
            '--cta-ink': '#6a3a10',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #7a1024',
            '--me-ink': '#6a2a10',
            '--hero-shadow': '0 2px 0 #7a1024, 0 0 6px #7a1024, 0 0 14px rgba(90, 10, 30, 0.95)',
            '--modal-bg': '#fffaf2',
            '--modal-fg': '#7a2a3a',
            '--modal-accent': '#d0405e',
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
