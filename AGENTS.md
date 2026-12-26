# habit-grid 專案規則

此為獨立的 GitHub Pages 靜態 Web App（習慣熱力圖 Habit Grid，Top 100 #046）。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新，再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 與 Git 工作區。
- 討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點；使用者說「`收尾`」時依共用庫標準收尾 SOP 處理。
- App 交付內容修改後，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置離線單檔，再跑 `node --test tools/verify.mjs`。
- 發布採 GH 單線發布解耦模式：首發建倉、推送、啟用 Pages 與投遞 `directory-queue` 統一由常駐窗口「GH 發布員」單線執行。

## 本專案特有需求

- 產品分類：(C) 可泛化全球生產力工具（不標記硬地區限定 `data-region`），預設介面支援 18 語系（以 `en` 與 `zh-TW` 為主打完整打磨，其餘 16 語系均已填入自然譯文並通過 `verify.mjs`）。
- 目前為 `v001 · Beta` 試作首版：`version.js` 維持三位數 `const RELEASE = 'v001';`，頁首低調顯示 `v001 · Beta` 並附純文字不可點擊 `by TaiOne`。
- 核心定位：不限習慣數量、GitHub 風格年度熱力圖（53×7）、連勝／最佳／累計統計、補打任意過往日期、一鍵復原（Undo）、一鍵 JSON 備份／匯入（支援合併與覆蓋預覽）、離線單檔 HTML（`offline.html`）與 PWA 加入主畫面引導。
- 隱私紅線：100% 純前端靜態網頁、零後端、零登入、零廣告、零外部執行期 CDN；資料僅存於瀏覽器本機儲存空間。
- 統計：僅正式站 `https://peterkuo.github.io/habit-grid/`（及 `index.html`）在頂層可見且連網時送一次 GoatCounter 計數至 `https://taione.goatcounter.com/count`，固定路徑 `/habit-grid/`，不帶任何使用者資料。
- 歷史封存相容（`tools/history.mjs`）：`app.js` / `index.html` / `locales.js` 內禁止在註解或字串中出現非 `localStorage.(getItem|setItem|removeItem)(` 的儲存關鍵字或 `href=` / `src=` / `fetch(` 等字串，以維持隔離封存能力。
