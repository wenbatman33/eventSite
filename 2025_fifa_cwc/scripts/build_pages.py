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
IMAGES = {'bg': 'bg.jpg', 'bg-h5': 'bg-h5.jpg', 'plaque': 'plaque.png', 'btn': 'btn.png', 'btn2': 'btn2.png', 'footer': 'footer.png', 'coin': 'fx/coin-1.png', 'aura': 'aura.png', 'fore': 'fore.png'}

# 主視覺人物：以原合照編輯四位球員姿勢；原照保留於 img/cast-official.png。
# 編輯提示詞與原圖記錄於 scripts/player-poses.json，並非實拍的新姿勢。
CAST = 'img/cast-celebration.png'

THEMES = [
    {
        'file': 'index.html',
        'name': '黑金之夜',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#050505',
            '--ink': '#ffffff',
            '--soft': 'rgba(240, 230, 208, 0.84)',
            '--accent': '#f1cf7c',
            '--glow': 'rgba(241, 200, 100, 0.5)',
            '--panel-a': 'rgba(44, 34, 18, 0.9)',
            '--panel-b': 'rgba(10, 8, 6, 0.96)',
            '--sticky': '#17120a',
            '--panel-line': 'rgba(241, 207, 124, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(241, 207, 124, 0.22)',
            '--tile-today': 'rgba(241, 207, 124, 0.16)',
            '--plaque-ink': '#ffe9b0',
            '--plaque-shadow': '0 2px 0 #000, 0 0 12px rgba(241, 200, 100, 0.45)',
            '--cta-ink': '#3a2605',
            '--cta-shadow': '0 1px 0 rgba(255, 244, 200, 0.75)',
            '--cta2-ink': '#f1cf7c',
            '--cta2-shadow': '0 2px 0 #000',
            '--me-ink': '#2a1a05',
        },
    },
    {
        'file': 'v2-pitch.html',
        'name': '绿茵晴空',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#0b5a2c',
            '--ink': '#ffffff',
            '--soft': 'rgba(236, 250, 238, 0.9)',
            '--accent': '#ffe14a',
            '--glow': 'rgba(255, 225, 74, 0.45)',
            '--panel-a': 'rgba(18, 122, 62, 0.92)',
            '--panel-b': 'rgba(8, 78, 38, 0.96)',
            '--sticky': '#0d6a34',
            '--panel-line': 'rgba(255, 255, 255, 0.65)',
            '--panel-shadow': '0 18px 40px rgba(0, 40, 14, 0.4), inset 0 0 0 4px rgba(255, 255, 255, 0.05)',
            '--tile': 'rgba(255, 255, 255, 0.1)',
            '--tile-line': 'rgba(255, 255, 255, 0.28)',
            '--tile-today': 'rgba(255, 225, 74, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #06421e',
            '--cta-ink': '#3a3000',
            '--cta-shadow': '0 1px 0 rgba(255, 255, 255, 0.7)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #06421e',
            '--me-ink': '#2a2400',
            '--hero-shadow': '0 1px 0 #06361a, 0 0 5px #06361a, 0 0 14px rgba(4, 44, 20, 0.95)',
            '--hero-en-bg': 'rgba(4, 44, 20, 0.72)',
        },
    },
    {
        'file': 'v3-volt.html',
        'name': '蓝红电光',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#040a24',
            '--ink': '#ffffff',
            '--soft': 'rgba(220, 230, 255, 0.86)',
            '--accent': '#ff4a52',
            '--glow': 'rgba(255, 74, 82, 0.5)',
            '--panel-a': 'rgba(18, 40, 120, 0.88)',
            '--panel-b': 'rgba(6, 12, 44, 0.96)',
            '--sticky': '#0c1a52',
            '--panel-line': 'rgba(110, 160, 255, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(110, 160, 255, 0.28)',
            '--tile-today': 'rgba(255, 74, 82, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #040a24, 0 0 10px rgba(80, 140, 255, 0.8)',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 #8a0a12',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #0a1a5a',
            '--me-ink': '#ffffff',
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
        .replace('{{CAST}}', theme.get('cast', CAST))
        .replace('{{IMG}}', img)
        .replace('{{LAYOUT}}', theme['layout'])
        .replace('{{HERO}}', theme['hero'])
        .replace('{{CONFIG}}', json.dumps(config, ensure_ascii=False))
    )
    html = html.replace(' class=""', '').replace('class="hero "', 'class="hero"')
    open(os.path.join(ROOT, theme['file']), 'w', encoding='utf8').write(html)
    print('已產生', theme['file'])
