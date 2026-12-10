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

# 主視覺人物：以原合照編輯四位球員姿勢；原照保留於 img/cast-official.png。
# 編輯提示詞與原圖記錄於 scripts/player-poses.json，並非實拍的新姿勢。
CAST = 'img/cast-celebration.png'

THEMES = [
    {
        'file': 'index.html',
        'name': '暗夜橙焰',
        'img': 'img/v1',
        'layout': '',
        'hero': '',
        'vars': {
            '--base': '#11181f',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 232, 240, 0.84)',
            '--accent': '#ff8a1f',
            '--glow': 'rgba(255, 119, 1, 0.5)',
            '--panel-a': 'rgba(34, 42, 52, 0.92)',
            '--panel-b': 'rgba(14, 19, 25, 0.97)',
            '--sticky': '#1d1e22',
            '--panel-line': 'rgba(255, 138, 31, 0.55)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.55), inset 0 0 0 4px rgba(255, 255, 255, 0.03)',
            '--tile': 'rgba(255, 255, 255, 0.06)',
            '--tile-line': 'rgba(255, 255, 255, 0.16)',
            '--tile-today': 'rgba(255, 119, 1, 0.2)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #000',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 rgba(140, 60, 0, 0.8)',
            '--cta2-ink': '#ffb066',
            '--cta2-shadow': '0 2px 0 #000',
            '--me-ink': '#2a1400',
            '--hero-shadow': '0 2px 0 #000, 0 0 12px rgba(0, 0, 0, 0.9)',
            '--hero-en-bg': 'rgba(0, 0, 0, 0.6)',
        },
    },
    {
        'file': 'v2-glory.html',
        'name': '烈红荣耀',
        'img': 'img/v2',
        'layout': 'layout-center',
        'hero': 'hero--flip',
        'vars': {
            '--base': '#2a0508',
            '--ink': '#ffffff',
            '--soft': 'rgba(255, 236, 214, 0.86)',
            '--accent': '#ffd56a',
            '--glow': 'rgba(255, 205, 90, 0.5)',
            '--panel-a': 'rgba(112, 16, 24, 0.93)',
            '--panel-b': 'rgba(48, 6, 10, 0.97)',
            '--sticky': '#5a0c14',
            '--panel-line': 'rgba(255, 213, 106, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.08)',
            '--tile-line': 'rgba(255, 213, 106, 0.26)',
            '--tile-today': 'rgba(255, 205, 90, 0.2)',
            '--plaque-ink': '#fff3cc',
            '--plaque-shadow': '0 2px 0 #3a0408',
            '--cta-ink': '#4a2a00',
            '--cta-shadow': '0 1px 0 rgba(255, 250, 220, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #3a0408',
            '--me-ink': '#3a2000',
            '--hero-shadow': '0 2px 0 #3a0408, 0 0 12px rgba(40, 0, 6, 0.95)',
            '--hero-en-bg': 'rgba(60, 4, 10, 0.7)',
        },
    },
    {
        'file': 'v3-aurora.html',
        'name': '极光紫电',
        'img': 'img/v3',
        'layout': 'layout-mirror',
        'hero': '',
        'vars': {
            '--base': '#0c0630',
            '--ink': '#ffffff',
            '--soft': 'rgba(226, 222, 255, 0.86)',
            '--accent': '#4fe8ff',
            '--glow': 'rgba(80, 220, 255, 0.5)',
            '--panel-a': 'rgba(46, 22, 120, 0.9)',
            '--panel-b': 'rgba(14, 8, 54, 0.97)',
            '--sticky': '#22105e',
            '--panel-line': 'rgba(110, 220, 255, 0.6)',
            '--panel-shadow': '0 18px 44px rgba(0, 0, 0, 0.5), 0 0 22px rgba(200, 70, 255, 0.16), inset 0 0 0 4px rgba(255, 255, 255, 0.04)',
            '--tile': 'rgba(255, 255, 255, 0.07)',
            '--tile-line': 'rgba(110, 220, 255, 0.28)',
            '--tile-today': 'rgba(230, 60, 220, 0.24)',
            '--plaque-ink': '#ffffff',
            '--plaque-shadow': '0 2px 0 #10063a',
            '--cta-ink': '#ffffff',
            '--cta-shadow': '0 2px 0 rgba(0, 50, 120, 0.8)',
            '--cta2-ink': '#ffffff',
            '--cta2-shadow': '0 2px 0 #3a0660',
            '--me-ink': '#06203a',
            '--hero-shadow': '0 2px 0 #10063a, 0 0 12px rgba(10, 4, 50, 0.95)',
            '--hero-en-bg': 'rgba(16, 6, 58, 0.7)',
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
