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
    '--tile-ratio': '0.85',
    '--face-inset': '10.4%',
    '--go-ratio': '420 / 516',
    '--go-center': '-59.3%',
    '--tile': 'rgba(255, 255, 255, 0.07)',
}
# 以圖片當底的變數：變數名 → 檔名
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png', 'wheel': 'wheel.png', 'go': 'go.png', 'tile': 'tile.png'}

THEMES = [
    {
        'file': 'index.html',
        'name': '朱红金殿',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#3a0508',
            '--soft': 'rgba(255, 240, 220, 0.86)',
            '--accent': '#ffd98a',
            '--glow': 'rgba(255, 190, 90, 0.55)',
            '--panel-a': 'rgba(150, 22, 26, 0.86)',
            '--panel-b': 'rgba(70, 8, 14, 0.94)',
            '--sticky': '#5a0a10',
            '--panel-line': 'rgba(255, 217, 138, 0.65)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.45), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile-line': 'rgba(255, 217, 138, 0.25)',
            '--tile-today': 'rgba(255, 217, 138, 0.2)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #6b0a0f, 0 0 12px rgba(255, 200, 90, 0.5)',
            '--cta-ink': '#7a1208',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#fff0c2',
            '--cta2-shadow': '0 2px 0 #6b0a0f',
            '--modal-bg': '#fffaf0',
            '--modal-fg': '#4a1a12',
            '--modal-accent': '#c9151e',
            '--day-ink': '#b01018',
        },
        # 盤面配色：兩種扇形交替（內、外漸層）與對應文字色
        'wheel': {'sectors': [['#ffe9a8', '#e2a83a'], ['#c9202a', '#7d0b12']], 'text': ['#7a1208', '#ffe9b0'], 'line': '#f6c453'},
    },
    {
        'file': 'v2-vault.html',
        'name': '午夜金库',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#060b18',
            '--soft': 'rgba(226, 234, 250, 0.84)',
            '--accent': '#f5cf6b',
            '--glow': 'rgba(245, 200, 90, 0.5)',
            '--panel-a': 'rgba(28, 42, 74, 0.88)',
            '--panel-b': 'rgba(8, 14, 30, 0.95)',
            '--sticky': '#0f1a33',
            '--panel-line': 'rgba(245, 207, 107, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile-line': 'rgba(180, 200, 240, 0.22)',
            '--tile-today': 'rgba(245, 207, 107, 0.16)',
            '--plaque-ink': '#ffe9b0',
            '--plaque-shadow': '0 2px 0 #050a16, 0 0 12px rgba(245, 200, 90, 0.45)',
            '--cta-ink': '#3a2605',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.75)',
            '--cta2-ink': '#eaf2ff',
            '--cta2-shadow': '0 2px 0 #050a16',
            '--modal-bg': '#101a30',
            '--modal-fg': '#eaf0ff',
            '--modal-accent': '#f5cf6b',
            '--day-ink': '#f5cf6b',
        },
        'wheel': {'sectors': [['#f6dc8c', '#c9952e'], ['#22386a', '#0b1630']], 'text': ['#1a2440', '#f6dc8c'], 'line': '#e8c66a'},
    },
    {
        'file': 'v3-jade.html',
        'name': '翡翠金楼',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#04261c',
            '--soft': 'rgba(232, 246, 236, 0.86)',
            '--accent': '#f3d48a',
            '--glow': 'rgba(243, 200, 100, 0.5)',
            '--panel-a': 'rgba(16, 96, 70, 0.86)',
            '--panel-b': 'rgba(4, 40, 30, 0.95)',
            '--sticky': '#0a3b2b',
            '--panel-line': 'rgba(243, 212, 138, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.45), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile-line': 'rgba(243, 212, 138, 0.24)',
            '--tile-today': 'rgba(243, 212, 138, 0.18)',
            '--plaque-ink': '#fff0c2',
            '--plaque-shadow': '0 2px 0 #06301f, 0 0 12px rgba(243, 200, 100, 0.45)',
            '--cta-ink': '#4a2a05',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.8)',
            '--cta2-ink': '#fff0c2',
            '--cta2-shadow': '0 2px 0 #06301f',
            '--modal-bg': '#fbfff8',
            '--modal-fg': '#12392b',
            '--modal-accent': '#0f7a54',
            '--day-ink': '#fff3c4',
        },
        'wheel': {'sectors': [['#fff0b8', '#dcab45'], ['#138a62', '#075038']], 'text': ['#0a4a33', '#fff0c2'], 'line': '#e9c56c'},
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
