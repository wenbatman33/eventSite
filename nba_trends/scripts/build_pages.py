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
        'name': '硬木球场',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#170d06',
            '--ink': '#ffffff',
            '--soft': 'rgba(246, 232, 214, 0.86)',
            '--accent': '#ff9a2e',
            '--glow': 'rgba(255, 140, 30, 0.45)',
            '--panel-a': 'rgba(66, 38, 18, 0.93)',
            '--panel-b': 'rgba(26, 14, 6, 0.97)',
            '--sticky': '#3a2110',
            '--panel-line': 'rgba(255, 176, 80, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(255, 176, 80, 0.26)',
            '--tile-today': 'rgba(255, 140, 30, 0.18)',
            '--plaque-ink': '#fff1d6',
            '--plaque-shadow': '0 2px 0 #1a0c04',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 rgba(120, 50, 0, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #1a0c04',
            '--me-ink': '#2a1200',
            '--hero-shadow': '0 2px 0 #1a0c04, 0 0 12px rgba(20, 8, 0, 0.95)',
            '--hero-en-bg': 'rgba(26, 12, 4, 0.7)',
        },
    },
    {
        'file': 'v2-neon.html',
        'name': '霓虹街球',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#0a0620',
            '--ink': '#ffffff',
            '--soft': 'rgba(232, 224, 255, 0.86)',
            '--accent': '#3ff0e0',
            '--glow': 'rgba(255, 60, 190, 0.5)',
            '--panel-a': 'rgba(34, 16, 78, 0.92)',
            '--panel-b': 'rgba(10, 6, 34, 0.97)',
            '--sticky': '#1c0d46',
            '--panel-line': 'rgba(255, 80, 200, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), 0 0 22px rgba(255, 60, 190, 0.16), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(80, 240, 225, 0.28)',
            '--tile-today': 'rgba(255, 60, 190, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #0a0420',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 rgba(110, 0, 80, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #0a0420',
            '--me-ink': '#04262a',
            '--hero-shadow': '0 2px 0 #0a0420, 0 0 12px rgba(8, 2, 30, 0.95)',
            '--hero-en-bg': 'rgba(10, 4, 34, 0.7)',
        },
    },
    {
        'file': 'v3-sky.html',
        'name': '晴空蓝白',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#e6f2fc',
            '--ink': '#0f2247',
            '--soft': 'rgba(20, 40, 80, 0.82)',
            '--accent': '#1c4fd8',
            '--glow': 'rgba(28, 79, 216, 0.28)',
            '--panel-a': 'rgba(255, 255, 255, 0.96)',
            '--panel-b': 'rgba(240, 247, 255, 0.97)',
            '--sticky': '#ffffff',
            '--panel-line': 'rgba(28, 79, 216, 0.5)',
            '--panel-shadow': '0 14px 34px rgba(20, 60, 140, 0.18)',
            '--tile': 'rgba(28, 79, 216, 0.06)',
            '--tile-line': 'rgba(28, 79, 216, 0.28)',
            '--tile-today': 'rgba(255, 200, 60, 0.3)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #0f2a78',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #0f2a78',
            '--cta2-ink': '#1c4fd8',
            '--cta2-shadow': 'none',
            '--me-ink': '#ffffff',
            '--hero-shadow': 'none',
            '--hero-en-bg': 'rgba(255, 255, 255, 0.8)',
        },
    },
]

# 尺寸量測結果（process_theme.py 產生），有的話覆蓋上面的預設值
METRICS_FILE = os.path.join(HERE, 'metrics.json')
metrics = json.load(open(METRICS_FILE, encoding='utf8')) if os.path.exists(METRICS_FILE) else {}
template = open(os.path.join(HERE, 'page_template.html'), encoding='utf8').read()

with open(os.path.join(HERE, 'real-players.json'), encoding='utf8') as file:
    featured_photo = json.load(file)['featured_photo']

for theme in THEMES:
    img = theme['img']
    v = dict(COMMON)
    v.update(theme['vars'])
    v.update(metrics.get(img, {}))
    for key, name in IMAGES.items():
        v[f'--img-{key}'] = f'url({img}/{name})'
    lines = '\n'.join(f'\t\t\t\t{k}: {val};' for k, val in v.items())
    photo = featured_photo
    photo_html = (
        f'<img class="action-photo" src="{photo["image"]}" alt="{escape(photo["alt"], quote=True)}" '
        f'width="{photo["width"]}" height="{photo["height"]}" fetchpriority="high" />'
    )
    # 交給腳本的設定：圖片目錄
    config = {'img': img}
    html = (
        template.replace('{{NAME}}', theme['name'])
        .replace('{{VARS}}', lines)
        .replace('{{IMG}}', img)
        .replace('{{ACTION_PHOTO}}', photo_html)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{HERO}}', theme['hero'])
        .replace('{{CONFIG}}', json.dumps(config, ensure_ascii=False))
    )
    html = html.replace(' class=""', '').replace('class="hero "', 'class="hero"')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
