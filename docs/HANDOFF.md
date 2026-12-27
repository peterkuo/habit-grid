# 專案交接（habit-grid）

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**

## 目標與使用情境

- 產品名稱：**習慣熱力圖 Habit Grid**（9 人陪審團公投榜 #046｜生產力與商業辦公）
- 對標：Habitify / Streaks / Habitica
- 80/20 純淨核心：免除「免費版限 3 個習慣＋訂閱彈窗」，提供不限習慣數量、GitHub 風格年度熱力圖、連勝／最佳／累計統計、一鍵 JSON 備份／匯入與離線 PWA 打卡。
- 目標裝置：全裝置 RWD（桌面 `1280×800` 與手機 `390×844` 優先驗證）。
- 產品類別：(C) 可泛化全球工具（無硬地區限定 `data-region`）。

## 施工前查核與適用條件

- 查核日期：2026-12-26
- 依據：已讀 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`docs/TASTE.md`、`languages.md`、`legal.md` 與範本工具鏈。
- 當次授權：使用者明確授權直接依專業判斷完成實作、自動化驗收、本機 Git 首次提交、填妥多語目錄名稱與交接文件（標註待 GH 發布）、登記 Local 清單並釋放鎖；**嚴禁**本對話執行 `gh repo create`、空等 `gh-throttle.mjs` 或修改 `webApps`。
- 適用／特例說明：
  - 版號採 `v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首低調顯示 `v001 · Beta`）。
  - R053 分享歸類：屬純個人日常紀錄工具，主頁維持極簡，不放社群分享按鈕；意見回饋與單檔下載收進「？」說明頁。
  - 無 40MB+ AI 模型、無 COOP/COEP FFmpeg.wasm，純原生 HTML/CSS/JS，零外部執行期 CDN，避開 iOS Safari 記憶體與相容性風險。
  - 待轉正（移除 `Beta`）前須執行 5 角色黑盒假人驗貨（Persona QA）。

## 檔案分工、資料保存、版本與快取機制

- `index.html`：主畫面（KPI 摘要、日期切換、Undo、53×7 年度熱力圖、習慣清單與 12 週迷你條帶、JSON 備份／匯入與重設列、4 個原生 `<dialog>`：`#habitDialog` / `#importDialog` / `#dataDialog` / `#helpDialog`、`popover="manual"` `#toast`）。
- `style.css`：暖紙＋森林綠極簡設計系統、安全區 `--top-gap`、等寬數字（`tabular-nums`）、手機 `≥44px` 觸控區、`de` 長字換行與 `ar` RTL 鏡像。
- `app.js`：本機狀態管理（儲存鍵 `habit-grid.data.v1`、`habit-grid.language`）、本地時區安全日期運算、5 筆範例資料自動播種、連勝計算、熱力圖互動與篩選、Undo 復原、JSON 匯出與驗證匯入（合併／覆蓋）、損毀儲存容錯。
- `locales.js`：18 語系完整翻譯（保留範本全部標準說明字串＋Habit Grid 全介面文案，繁中與英文完整打磨）。
- `site.js`：Service Worker 註冊、瀏覽器／獨立安裝版快取隔離、`canApplyUpdate()` 改為 `!document.querySelector('dialog[open]')`、GoatCounter 統計限定 `https://peterkuo.github.io/habit-grid/`。
- `sw.js` / `download.js` / `versions.js` / `history/index.json`：沿用 `webapp-kit` 範本標準離線與歷史版本機制（首版 `history/index.json` 為 `[]`）。
- `tools/icons.mjs`：自繪 3×3 圓角熱力圖方格圖示（已產生 `icons/app-180.png`、`192.png`、`512.png`）。
- `tools/directory-names.json`：18 語系公開清單名稱皆已填妥並通過 `validateDirectoryNames`。

## 單檔離線版產生與驗收、授權和素材來源

- 執行 `node tools/prepare-preview.mjs` 確認 `version.js` 為 `v001` 並重建 `offline.html`。
- 授權與素材：100% 自寫程式與自繪 PNG/SVG 圖示，使用系統字型，MIT License（`© 2026 TaiOne`），詳見 `docs/RIGHTS.md`。

## 共用測試清單與 GitHub 公開目錄狀態

- Local 測試清單（`webapp-kit/webApps.html`）：已執行 `catalog.mjs --add habit-grid` 與 `--refresh` 登記（見完成回報）。
- GitHub 公開目錄（`webApps`）：**待 GH 發布員單線建倉、推送與啟用 Pages 後，投遞 `directory-queue` 同步**。

## 預覽、測試與發布規格（供 GH 發布員使用）

- 本機資料夾：`C:\projects\webApp\habit-grid`
- 預計儲存庫：`peterkuo/habit-grid`（Public，分支 `main`，Pages 來源 `main` 根目錄）
- 預計正式網址：`https://peterkuo.github.io/habit-grid/`
- 預計英文 About：`Unlimited habits with a GitHub-style annual heatmap, streak tracking, JSON backup, and offline PWA check-in.`
- 預計 Beta 狀態：首版標記 `Beta`（公開清單同步加註低調 `Beta` 標籤）
- 常用指令：
  - `node tools/prepare-preview.mjs`
  - `node --test tools/verify.mjs`
  - `node tools/preview.mjs`

## 正式站瀏覽統計

- 端點：`https://taione.goatcounter.com/count`
- 路徑：`/habit-grid/`（標題 `habit-grid`），僅正式站連線頂層可見時送一次；本機預覽與離線單檔不觸發。

## 已測項目與結果、實機待測項目

- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，重建 `offline.html`）。
- `node --test tools/verify.mjs`：PASS（19/19，含 18 語系完整翻譯與 `directory-names.json`、單檔離線版與授權、GoatCounter 隱私隔離、歷史封存隔離、無孤兒互動控件、安全區間距）。
- `node tools/stability-lint.mjs habit-grid`：PASS（0 error, 0 warn）。
- `node tools/stability-smoke.mjs habit-grid`：PASS（5/5 關）。
- JS 語法（`node --check *.js`）：PASS。
- 無頭 Edge CDP 端到端驗收（暫存腳本已刪除）：PASS（0 重複 ID／寫死根路徑／非白名單外部 URL、桌面 `1280×800` 與手機 `390×844` 無水平溢位、主按鈕 ≥ 44px 且 Hit-Test 通過、`en`/`zh-TW`/`de`/`ar` RTL 切換無爆版、打卡＋重載持久化＋復原＋補打＋新增＋篩選熱力圖＋兩段式刪除＋JSON 匯出驗證＋損毀儲存容錯恢復＋`file://offline.html` 運作正常、0 `console.error` / `pageerror` / HTTP ≥ 400）。
- 實機待測：iOS Safari / Android Chrome 加入主畫面實機圖示名稱、頂端安全區、直橫向捲動與離線重開（待 GH 發布後於實機補測）。

## 已知限制與下一步

- 目前為 `v001 · Beta` 本機已驗收首次提交，尚無 GitHub 遠端倉與 Pages 部署。
- 下一步：由常駐窗口「**GH 發布員**」依單線佇列執行建倉 `peterkuo/habit-grid`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T14:35:33.562Z
- **GitHub 儲存庫**：https://github.com/peterkuo/habit-grid（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/habit-grid/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs habit-grid --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
