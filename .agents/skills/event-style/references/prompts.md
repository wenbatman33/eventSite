# 實際用過的生圖提示詞

出自 `vip-yeechat-invite/scripts/theme_manifest.json`。`{…}` 會換成該主題的設定。提示詞用英文寫，圖上的中文字逐字列出。每一張圖最後都會接上「共用段落」。

## 共用段落

依活動改第一句的主題，**「Avoid the typical AI-generated look」之後要原樣保留**：

```text
Polished commercial promotion key art for a VIP members reward campaign on a messaging app, made by a professional game studio art team. Hand-painted digital illustration with clean confident shapes, crisp edges, believable materials and controlled lighting, cheerful rewarding mood. Avoid the typical AI-generated look: no plastic over-smooth surfaces, no random meaningless ornaments, no warped or melted details, no garbled glyphs, no excessive lens flares. No watermark, no signature, no extra text, no brand logos, no app store logos. No people, no faces, no hands.
```

## 桌機背景（`bg`）

1536x1024，不透明。

```text
Wide landscape background plate for a VIP members reward campaign web page. {bg} The lower half is calm, even and uncluttered so that body text stays readable on top of it. Absolutely no text, no letters, no people, no objects in the centre.
```

## 手機背景（`bg-h5`）

1024x1536，不透明。

```text
Tall portrait background plate for the mobile version of a VIP members reward campaign web page. {bg} From the middle downward it becomes calm, even and uncluttered so that body text stays readable. Absolutely no text, no letters, no people, no objects in the centre.
```

## 標題字（`title`）

1536x1024，透明背景。把引號裡的字換成這次的標題，後面逐字列出並寫對字數。

```text
Game logo lettering in one centred line: the Simplified Chinese text「专属线下活动」. It must contain exactly these six glyphs in this order: 专 属 线 下 活 动, each Chinese character written correctly with standard strokes. {title} Nothing else in the image: no subtitle, no other words, no English, no digits, no objects. The lettering fills about 92% of the width, centred.
```

## 主視覺（`hero`）

1536x1024，透明背景。把手機、氣泡等物件換成這次活動的主角，逐一點名。

```text
Key visual illustration for a messaging-app reward campaign, one compact composition, centred, filling about 90% of the canvas. A modern smartphone standing upright in the centre whose screen shows only one big simple generic rounded speech bubble shape (a plain chat bubble, not any real app logo), with shiny coins bursting out around it, two ribboned gift boxes at the sides and one blank reward coupon ticket in front. {hero} The coins carry only a plain embossed star, the coupon is blank: no text, no letters, no digits, no currency symbols anywhere. No people, no faces, no hands, no logos.
```

## 圖示（一次六個）（`icons`）

1536x1024，透明背景。六個圖示換成這次需要的內容，順序要和清單的 `names` 一致。

```text
6 separate game UI icons arranged in a strict grid of 3 columns and 2 rows, each fully inside the centre of its own cell with clear empty gaps between them and from the edges, never touching, same scale, chunky readable 3D shapes, same lighting. {icon_style} Read left to right, top to bottom: (1) a smartphone with a downward arrow; (2) a simple person bust silhouette badge with a plus sign; (3) a gift box with gold coins; (4) a blank reward coupon ticket with a star; (5) a globe with a cursor arrow; (6) two overlapping blank sheets (a copy symbol). No text, no letters, no digits on any icon.
```

## 區塊標題牌（`plaque`）

1536x1024，透明背景。

```text
One blank horizontal section-heading plaque for a game promotion page. {plaque} The central area of the plaque is a completely empty smooth surface reserved for a heading, with absolutely no text, no letters and no symbols. Wide and slim proportions (about 7:1), centred, filling about 85% of the image width.
```

## 按鈕（主、次各一）（`btns`）

1024x1024，透明背景。`{btn_shape}` 一定要每個主題各寫一個。

```text
Two separate blank call-to-action game UI buttons stacked vertically in a strict grid of 1 column and 2 rows, seen straight from the front, each fully inside the centre of its own half with a clear empty gap between them, same size and same silhouette. Button shape (important, NOT a plain rounded pill or capsule): {btn_shape} Top (primary button): {btn} Bottom (secondary button): {btn2} Both look like real crafted 3D game buttons: thick bevelled rim, slightly convex face with a soft highlight across the upper half and a darker lower edge. The centre of both faces is completely empty: absolutely no text, no letters, no icons, no symbols in the middle. Wide proportions (about 3.6:1), each filling about 80% of the image width.
```

## 頁尾裝飾（`footer`）

1536x1024，透明背景。

```text
A wide panoramic foreground decoration strip for the very bottom of a game promotion web page. {footer} The arrangement spans the full image width, running off the left edge, the right edge and the bottom edge. Its top silhouette is irregular and natural: tallest near the left and right sides, lowest in the middle. It occupies only the lower 45% of the image; everything above it is completely empty and transparent. Every object is individually drawn and unique: no repeated, cloned, tiled or mirrored objects, no left-right symmetry. No text, no letters, no currency symbols.
```

## 掉落物（`fx`）

1536x1024，透明背景。

```text
Eight separate small game particle sprites arranged in a strict grid of 4 columns and 2 rows, each sprite fully inside the centre of its own cell with clear empty gaps between sprites and from the edges, never touching, all at a similar size. Top row, four variations seen from slightly different angles: {fx_a} Bottom row, four different pieces: {fx_b} No glow halos, no shadows, no text, no letters.
```

## 真人照片的共用段落

只有活動確實需要人物、而且使用者同意時才用，取代上面的共用段落。人物一律虛構。

```text
Photorealistic high-end commercial advertising photograph for an international club football tournament campaign, as if shot by a professional photographer on a full-frame camera with an 85mm lens. All people are East Asian (Chinese) adult models in their late twenties to thirties with natural, believable looks: real skin texture with fine pores, realistic individual hair strands, natural makeup, relaxed genuine expressions, natural body proportions. Every person has a clearly different face, hairstyle and build. Soft key light with a gentle rim light, realistic fabric with natural wrinkles and weight, accurate shadows, subtle film grain, true-to-life colours. Tasteful, modest styling. Avoid the typical AI-generated look: no waxy airbrushed skin, no doll-like or identical faces, no oversized eyes, no exaggerated body proportions, no painterly or illustrated rendering, no over-saturated colours, no glowing outlines. They are original fictional people who do not resemble any real person, athlete or celebrity. Correct anatomy, natural hands with five fingers. No watermark, no signature, no text, no logos.
```

## 按鈕造型參考

| 主題 | `btn_shape` |
|---|---|
| 冰蓝钢铁（`five_trends`） | a brushed steel plate: a wide rectangle with diagonally clipped corners, a bolted rim and one hex bolt in each of the four corners. The face is a plain smooth surface: no ball, no star emblem, no chart, no pictogram, no pattern of any kind on it. |
| 朱漆喜宴（`2026Crab`） | a Chinese lacquer signboard: a wide rectangle with inward stepped notched corners (traditional indented corners) and a thick lacquered frame. |
| 糖果工坊（`christmas-event`） | a gingerbread biscuit plaque: a wide rounded rectangle biscuit with a wavy white icing scalloped border piped around the rim. |
| 热力嘉年华（`lottery01`） | a carnival admission ticket: a wide rectangle with a semicircular notch bitten out of the middle of the left edge and the right edge, and a dotted perforation line inside the rim. |
| 晴空海岛（`event_sign_in`） | a beach wooden signboard: a wide plank shape with slightly uneven rounded ends and a playful wavy bottom edge like a small ocean wave, with a thick rim. |
| 午夜蓝钻（`vip-specialist`） | a faceted gemstone bar: a wide elongated hexagon whose left and right ends come to a point, with crisp angular cut facets along the rim like a cut jewel, set in a thin metal bezel. |
| 灯会夜色（`lunar-new-year-playful`） | a horizontal festival lantern: a wide barrel shape that bulges gently in the middle, with flat metal end caps at left and right and thin vertical rib lines only near the caps. |
| 丛林宝藏（`jilifreespin`） | a carved temple stone tablet: a wide slab with rough chipped uneven corners, a carved border groove and tiny jungle vines creeping at the two ends. |
