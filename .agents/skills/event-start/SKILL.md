---
name: event-start
description: 活動網頁專案的開工準備。使用者說「開工」「開始今天的工作」「拿最新版」「檢查環境」「第一次使用」「打開預覽」時使用：取得最新版本、檢查這台電腦缺什麼、開好預覽。
---

# 開工準備

目標：讓使用者不用懂指令，就進入「檔案是最新的、工具都能用、預覽已打開」的狀態。

## 步驟

1. **看有沒有上次沒推版的修改**（`git status`）。有的話用活動名稱說明是什麼，不要列一長串檔名，也不要自行丟棄。
2. **確認連到公司的倉庫**：`git remote get-url origin` 要和 `guide/site.js` 的 `repo` 是同一個倉庫（結尾有沒有 `.git` 不用管）。不一樣就先停，請使用者找管理者。
3. **拿最新版**：`git fetch origin`。有未推版的修改時，先問要不要推版，不要為了更新蓋掉他的東西。
   - 人在 `main`：`git pull --ff-only origin main`。
   - 人在自己的分支：先看上次做的活動定稿了沒（併進 `main` 了沒）。還沒就 `git merge origin/main`，繼續做；已經定稿就切回 `main` 拿最新版。兩邊改到同一處時 `git merge --abort`，說明後讓使用者決定。
   - 用 `git branch -r --no-merged origin/main` 看誰正在做哪個活動，一起回報。
4. **檢查工具**，只回報缺的：
   | 工具 | 檢查 | 缺了會怎樣 |
   |---|---|---|
   | Git | `git --version` | 不能拿最新版、不能推版 |
   | Python | `python3 -V`（Windows 用 `python -V`，沒有再試 `py -V`） | 不能預覽、不能產生頁面 |
   | Pillow | `python3 -c "import PIL"`（Windows 用 `python`） | 不能裁切圖片 |
   | Node.js | `node -v` | Claude 不能批次生圖 |
   | Codex | `codex login status` | Claude 不能生圖（在 Codex 裡作業則不需要這項） |
   | 推版權限 | `git push --dry-run origin HEAD:refs/heads/test-access` | 可以做稿，但不能推版 |
5. **缺的東西**：說明要裝什麼、為什麼，徵得同意後再裝。需要登入的步驟請使用者自己在瀏覽器完成，不要代為輸入密碼。GitHub 還沒登入時，用 `gh auth login --web` 開網頁讓他自己登入（沒有 gh 就先徵得同意再裝），接著 `gh auth setup-git`。Pillow 若因系統限制裝不進去，在專案根目錄建 `.venv` 安裝（已排除，不會推版），之後用 `.venv` 裡的 python 跑切圖腳本。
6. **打開預覽**：先看 http://localhost:8791/ 是否已經開著，沒有才啟動本機伺服器。Mac 與 Windows 的指令不同，見 `AGENTS.md`「預覽與驗證」。啟動後確認總覽頁真的打得開再回報。
   - Windows 打 `python` 卻跳出 Microsoft Store，代表還沒安裝 Python：徵得同意後用 `winget install Python.Python.3.13` 安裝，裝完要重新打開 AI 才抓得到。

第一次使用的人要安裝或登入時，一次只帶一步，等他說好了再講下一步。

使用者要確認設計技能時，看 `.agents/skills/` 裡的六個資料夾（event-start、event-new、event-edit、event-style、event-check、event-publish）是否都有 `SKILL.md`，並確認現在打開的是專案根目錄；各用一句白話說明用途。技能跟著專案走，缺少時用「拿最新版」補回，不要從別處下載。

## 回報格式

> 已是最新版，最近的變更是「…」。小美正在做聖誕活動。工具都正常（或：還缺 …）。預覽在 http://localhost:8791/ 。今天要做新活動，還是修改現有的？
