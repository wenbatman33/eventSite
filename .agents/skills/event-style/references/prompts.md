# 實際用過的生圖提示詞

依序是：共用段落、一般圖片、按鈕造型參考、完整的風格設定範例、特殊道具（轉盤、簽到、紅包、砸蛋、收集、隊徽、等級徽章）。特殊道具很長，先看該段開頭的玩法對照表，只讀需要的。

一般圖片出自 `vip-yeechat-invite/scripts/theme_manifest.json`。`{…}` 會換成該主題的設定。提示詞用英文寫，圖上的中文字逐字列出。每一張圖最後都會接上「共用段落」。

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

## 完整的風格設定範例

出自 `vip-specialist` 版本 2「午夜蓝钻」。每個版本都要像這樣**每一欄都填滿**，再代入上面的 `{…}`。看的是寫法：每一欄都點名具體物件、顏色和材質，而且全部出自同一套配色。內容要換成這次的主題，不要照抄。

| 欄位 | 用在 | 內容 |
|---|---|---|
| `style` | 整體配色與氣氛 | Palette: deep midnight navy and sapphire blue, platinum silver, icy white diamond sparkle. Cool refined high-jewellery mood. |
| `bg` | 背景 | An elegant midnight-blue ballroom with no people: tall dark navy velvet curtains at the two sides, a crystal chandelier glow at the top, tiny diamond-like sparkles, soft silver light rays at the two top corners; below it fades into deep midnight navy. |
| `title` | 標題字 | Refined high-contrast serif custom display lettering, platinum silver metal faces with an icy white rim light and a sapphire blue extrusion below, one tiny diamond sparkle. |
| `hero` | 主視覺 | Platinum crown with sapphires on navy velvet, pale champagne, a navy and silver card, a navy gift box with silver ribbon, silver coins, diamond sparkles. |
| `icon_style` | 圖示 | Rendered in sapphire blue and platinum silver with icy white highlights. |
| `plaque` | 標題牌 | A sapphire blue velvet banner bar with a platinum silver bevelled border, pointed ends and one small cut diamond ornament at the left end and the right end. |
| `btn` | 主要按鈕 | Glossy sapphire blue button face with a platinum silver bevelled rim. |
| `btn2` | 次要按鈕 | Glossy platinum silver button face with a sapphire blue bevelled rim. |
| `btn_shape` | 按鈕外形 | a faceted gemstone bar: a wide elongated hexagon whose left and right ends come to a point, with crisp angular cut facets along the rim like a cut jewel, set in a thin metal bezel. |
| `footer` | 頁尾裝飾 | A ballroom table edge in cool blue light: crystal flutes, navy gift boxes with silver ribbons, scattered diamonds, silver coins, white orchids, at both sides. |
| `fx_a` | 掉落物：主要的一種 | a plain shiny round silver coin with a simple embossed crown pattern, no characters. |
| `fx_b` | 掉落物：另外四種 | one silver star, one blue confetti streamer, one small diamond, one silver crown charm. |

## 特殊道具

有特別玩法時才用。每一段都是實際做過、成品沒問題的提示詞，最後一樣要接「共用段落」。

- `{…}` 換成該版本的道具設定，每段下面附一個填好的例子。三個版本的材質和造型都要不同。
- 數字、金額、獎項名稱由網頁疊上去，圖上對應的位置要留空。只有「獎金緞帶」和「GO」的字畫在圖裡。
- 切圖方式多半寫在清單的 `proc`，把來源活動的那一項整段複製過來。`event0061`、`event0067`、`vip-rules2022` 較早做，清單沒有 `proc`，切法寫在它們自己的 `scripts/process_theme.py`，要把對應那一段一起搬過來。

| 玩法 | 要生的道具 |
|---|---|
| 轉盤抽獎 | `wheel`、`go`、`prizes` |
| 每天簽到 | `days`、`chest`，或 `tile`、`coins` |
| 開紅包 | `envelopes` |
| 砸蛋 | `eggs`、`hammer` |
| 收集兌換 | `orn1`、`gift`、`star` |
| 賽事、競猜 | `crests`、`badges` |
| 會員等級 | `badges`（十二個） |
| 試算返利 | `screen` |
| 標題下的獎金 | `prize` |

### 轉盤外框（`wheel`）

出自 `event0061`，1024x1024，透明背景。中間是空的，格線和獎項由程式畫。

```text
Top-down, perfectly front-facing, perfectly circular prize wheel FRAME with NO numbers and NO text. {wheel} Everything inside the ring is one completely flat, empty, uniform disc: no sector lines, no segments, no pattern, no numbers, no centre hub, no button, no pointer, no arrow, no stand. The wheel is centred and nearly fills the square canvas with a small even margin.
```

填寫範例（紅金喜慶）：

- `wheel`：Thick ornate polished gold outer ring decorated with a narrow lucky-red enamel band, with 24 evenly spaced round warm-white glowing light bulbs set into it, and a thin darker gold inner bevel. The inner disc is flat deep crimson red.

### 轉盤中心按鈕（`go`）

出自 `event0061`，1024x1024，透明背景。尖端朝上當指針，疊在轉盤正中央。

```text
Top-down front-facing centre hub button for a prize wheel, shaped like a round button with a short triangular pointer tip rising from its top edge and pointing straight up (a rounded map-pin silhouette pointing up). {go} In the middle of the dome the bold capital letters GO. Exactly the two letters G and O, nothing else. Centred, fills about 80% of the canvas height.
```

填寫範例（紅金喜慶）：

- `go`：Polished gold dome with a darker gold bevelled rim and gold pointer tip; the letters GO are bold deep red with a thin cream outline.

### 獎品圖示（六個）（`prizes`）

出自 `18day`，1536x1024，透明背景。獎品換成這次的內容，順序要和 `names` 一致。

```text
6 separate game UI icons arranged in a strict grid of 3 columns and 2 rows, each fully inside the centre of its own cell with clear empty gaps between them and from the edges, never touching, same scale, chunky readable 3D shapes, same lighting. {icon_style} Read left to right, top to bottom: (1) a plump cloth money pouch tied with a cord, overflowing with gold coins; (2) a classic Chinese gold yuanbao boat-shaped ingot; (3) a gold double-gourd pendant charm on a short red cord; (4) a slim gold bar pendant hanging on a fine gold necklace chain; (5) a heavy thick rectangular solid gold brick; (6) a closed gift box with a ribbon bow. No text, no letters, no digits on any icon.
```

填寫範例（朱紅金殿）：

- `icon_style`：Rendered in polished gold with lucky-red and cream accents.

### 簽到禮盒三種狀態加印章（`days`）

出自 `event0067`，1024x1024，透明背景。四格分別是未到、可領、已領、已簽印章。

```text
Four separate game UI sprites arranged in a strict 2x2 grid, each sprite fully inside the centre of its own quadrant with clear empty gaps between sprites and from the edges, never touching. They are three states of the same daily check-in reward item plus one stamp, all drawn at the same scale and viewing angle. Top-left (waiting state): {day_closed} Top-right (ready-to-claim state): {day_ready} Bottom-left (claimed state): {day_open} Bottom-right: a round rubber-stamp seal mark with a slightly rough inked edge, tilted about 12 degrees, containing exactly the two Simplified Chinese characters「已签」written correctly and nothing else. {seal}
```

填寫範例（紅金禮物派對）：

- `day_closed`：A cute chunky red gift box with a gold ribbon bow, lid closed, sitting still.
- `day_ready`：The same red gift box with gold bow, lid closed, tilted as if bouncing, surrounded by a warm golden glow and small sparkle stars.
- `day_open`：The same red gift box with its lid flipped open and gold coins popping up out of it.
- `seal`：The stamp is lucky red ink.

### 寶箱（鎖住、打開）（`chest`）

出自 `event0067`，1536x1024，透明背景。連續簽到或最後大獎用。

```text
Two separate game UI sprites side by side in a strict grid of 2 columns and 1 row, each fully inside the centre of its own half with a clear empty gap between them, never touching, same scale and viewing angle. Left (locked state): {chest_closed} Right (claimed state): {chest_open} No text.
```

填寫範例（紅金禮物派對）：

- `chest_closed`：A large luxurious red treasure gift chest with polished gold trim and a big gold bow, lid firmly closed with a gold lock.
- `chest_open`：The same large red and gold treasure gift chest with its lid wide open, overflowing with gold coins and red envelopes, confetti bursting upward.

### 日曆牌（`tile`）

出自 `18day`，1024x1024，透明背景。日期數字由網頁疊上去。

```text
One single blank flip-calendar date tile seen straight from the front, a slightly tall rounded rectangle with a thin horizontal split line across its middle and two small ring binders on top. {tile} Its face is a completely empty smooth surface reserved for a number: absolutely no digits, no text, no symbols. Centred, filling about 70% of the canvas height.
```

填寫範例（朱紅金殿）：

- `tile`：Polished gold frame with a cream-white upper face and lower face, red ring binders.

### 簽到代幣三種狀態（`coins`）

出自 `event_sign_in`，1536x1024，透明背景。可領、已領、錯過。

```text
3 separate round game reward coin tokens arranged in a strict grid of 3 columns and 1 row, each fully inside the centre of its own cell with clear empty gaps between them and from the edges, never touching, same size, each seen straight from the front, chunky readable 3D shapes with a thick rim. {coin_style} Left to right: (1) a bright shiny reward coin with a simple embossed star, ready to be collected; (2) the same coin stamped with a big bold check mark in a contrasting colour, meaning collected; (3) the same coin but dull flat grey stone-like and slightly cracked with no shine, meaning missed. No glow halos, no shadows, no text, no letters, no digits, no currency symbols.
```

填寫範例（星河金库）：

- `coin_style`：Rich gold coins; the check mark is deep sapphire blue.

### 紅包（封口、打開）（`envelopes`）

出自 `lottery01`，1536x1024，透明背景。打開的那張卡片留空，金額由網頁疊上去。

```text
Two separate lucky money envelopes side by side in a strict grid of 2 columns and 1 row, each fully inside the centre of its own half with a wide empty gap between them, never touching, same scale, seen straight from the front, upright portrait format. Left: a sealed envelope with its flap closed by a round blank gold seal. Right: the same envelope with its flap open and a large blank cream-coloured card rising halfway out of it; the card face is a completely empty smooth surface reserved for a number. {envelope} Absolutely no text, no letters, no characters, no symbols on either envelope, the seal or the card.
```

填寫範例（绿茵金夜）：

- `envelope`：Rich red paper envelopes with embossed gold football and laurel patterns and gold trim.

### 彩蛋（完整、敲開）（`eggs`）

出自 `easterlottery`，1536x1024，透明背景。兩顆要同一個花紋，敲開才連得起來。

```text
Two separate game prop illustrations side by side in a strict grid of 2 columns and 1 row, each fully inside the centre of its own half with a wide empty gap between them, never touching, same scale, seen straight from the front. Left: one whole intact upright decorated egg. Right: the same egg smashed open, its lower half standing like a jagged cup with a few shell fragments beside it and a soft glow with plain gold coins rising out of it. {egg} No text, no letters, no digits, no symbols on the egg or the coins.
```

填寫範例（黑金盛典）：

- `egg`：The egg is polished gold with fine engraved bands and a dark bronze base ring.

### 槌子（`hammer`）

出自 `easterlottery`，1024x1024，透明背景。和彩蛋一起生，材質要配得上。

```text
One single small mallet hammer game prop seen from the front, tilted about 30 degrees as if about to strike, centred, filling about 75% of the canvas. {hammer} No text, no letters, no hands.
```

填寫範例（黑金盛典）：

- `hammer`：Polished gold mallet head with a black lacquer handle and gold bands.

### 收集物（六個）（`orn1`）

出自 `christmas-event`，1536x1024，透明背景。這一段沒有 `{…}`，三個版本共用同一組。物件換成這次的主題。

```text
6 separate Christmas tree hanging ornaments arranged in a strict grid of 3 columns and 2 rows, each fully inside the centre of its own cell with clear empty gaps between them and from the edges, never touching, same scale, each with a small gold cap and hanging loop on top, seen straight from the front, finely hand-painted with believable glass, metal, felt and wood materials and soft studio lighting, classic red, green, gold and white colours. Read left to right, top to bottom: (1) a red and white striped candy cane; (2) a small heraldic guardian shield ornament in red enamel and gold with a holly sprig; (3) a glossy red glass bauble ball; (4) a dried orange slice ornament tied with twine; (5) a small silver jingle bell; (6) a six-pointed white and silver snowflake. No text, no letters, no digits on any ornament.
```

### 禮物盒（`gift`）

出自 `christmas-event`，1024x1024，透明背景。點擊掉落或兌換用。

```text
One single small wrapped Christmas gift box with a big ribbon bow, slightly open lid with a warm glow escaping, seen from a three-quarter front view, centred, filling about 75% of the canvas. {gift} No text, no letters, no tags with writing.
```

填寫範例（壁炉红金）：

- `gift`：Deep red wrapping paper with a gold ribbon.

### 最終大獎（`star`）

出自 `christmas-event`，1024x1024，透明背景。物件換成這次的大獎。

```text
One single magnificent five-pointed Christmas tree topper star emblem seen from the front, a grand final reward trophy ornament with radiating light rays and a small wreath of holly behind it, centred, filling about 80% of the canvas. {star} No text, no letters, no digits.
```

填寫範例（壁炉红金）：

- `star`：Polished warm gold with ruby red gem inlays.

### 虛構隊徽（十二個）（`crests`）

出自 `nba_trends`，1536x1024，透明背景。只能用虛構圖案，生成後要確認不像任何真實球隊。

```text
12 separate game UI icons arranged in a strict grid of 4 columns and 3 rows, each fully inside the centre of its own cell with clear empty gaps between them and from the edges, never touching, same scale, chunky readable 3D shapes, same lighting. {icon_style} Read left to right, top to bottom: twelve different invented basketball team crest badges, each a different shield or roundel shape and a different two-colour scheme (red and white, royal blue, sky blue, black and gold, green and white, claret, orange, navy and red, purple, yellow and black, teal, burgundy and gold), each with a simple abstract emblem such as a star, a stripe pattern, a ball, a tower, a wave, a geometric bird silhouette, a crown or a chevron. No text, no letters, no digits on any icon.
```

填寫範例（硬木球场）：

- `icon_style`：Rendered in basketball orange, dark brown and cream with amber rims.

### 對戰雙方徽章（`badges`）

出自 `lottery01`，1536x1024，透明背景。主隊、客隊各一。

```text
Two separate blank football team crest badges side by side in a strict grid of 2 columns and 1 row, each fully inside the centre of its own half with a wide empty gap between them, never touching, same scale, seen straight from the front. Each is a simple heraldic shield with a bevelled metal rim and a small plain star on top; the shield face shows only a small football emblem. {badge} These are generic placeholder crests, not any real club or country. No text, no letters, no digits, no flags.
```

填寫範例（绿茵金夜）：

- `badge`：The left shield is lucky red with a gold rim, the right shield is deep green with a gold rim.

### 會員等級徽章（十一級加鎖頭）（`badges`）

出自 `vip-rules2022`，1536x1024，透明背景。中間留空，等級數字由網頁疊上去。

```text
Twelve separate game UI sprites arranged in a strict grid of 4 columns and 3 rows, each sprite fully inside the centre of its own cell with clear empty gaps between sprites and from the edges, never touching, all seen straight from the front at the same scale. The first eleven are VIP rank medal badges that get progressively more precious and more ornate from first to last, read left to right, top to bottom. Every medal has a smooth round centre disc that is completely empty (reserved for a number): absolutely no digits, no letters, no symbols on any medal. {badge_shape} Row 1: (1) plain dull bronze medal with no ornaments; (2) bronze medal with one small pair of wings; (3) polished bronze medal with wings and a small red ribbon; (4) rich bronze medal with larger red-enamel wings. Row 2: (5) silver medal with small blue-enamel wings; (6) silver medal with wider blue wings and one small star on top; (7) bright silver medal with layered blue wings and a small blue gem on top; (8) gold medal with purple-enamel wings and a small crown on top. Row 3: (9) gold medal with larger wings, a crown and two gems; (10) radiant gold medal with grand layered wings, a jewelled crown and laurel leaves; (11) the ultimate medal of platinum and gold set with diamonds, the grandest wings, a big jewelled crown and a sunburst behind it; (12) not a medal: a single small golden padlock icon, closed.
```

填寫範例（黑金私人會所）：

- `badge_shape`：All medals share a pentagonal shield-like silhouette.

### 數字顯示面板（`screen`）

出自 `rebate`，1536x1024，透明背景。數字由程式跳動，面板裡要全空。

```text
One blank wide slot-machine style display panel seen straight from the front, a horizontal rounded rectangle about 3.2:1. {screen} Its window is one completely empty, flat, dark glass surface reserved for digits: absolutely no digits, no reels, no divider lines, no text, no symbols. Centred, filling about 88% of the image width.
```

填寫範例（深海霓虹）：

- `screen`：Chunky neon-blue metal frame with glowing cyan edge lights and small gold corner bolts.

### 獎金緞帶（`prize`）

出自 `event0061`，1536x1024，透明背景。字畫在圖裡，換成這次的字並逐字檢查。金額會變動時不要用這個，改由網頁顯示。

```text
A single horizontal banner label carrying the Simplified Chinese text「最高奖金 1888」on one line. {prize} The digits 1888 are noticeably larger than the four characters 最高奖金. Exactly this text, written correctly, nothing else. The banner is centred and fills about 85% of the width.
```

填寫範例（紅金喜慶）：

- `prize`：A polished gold framed plaque banner with folded swallow-tail ends and a deep crimson enamel centre; the four characters are cream-white bold lettering and the digits are bold polished gold with a dark outline.
