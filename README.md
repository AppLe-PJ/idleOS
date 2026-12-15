# IDLE.OS · V0.2 復原版

以使用者提供的獨立 HTML 復原，原檔保存在 [releases/IDLE.OS-V0.2.html](releases/IDLE.OS-V0.2.html)。SHA-256 為 `3eea62bc936d6e4c5c1cfd284899cfc3f3628e956df91ea9509c50606c867bde`。下載後可用 Chrome 或 Edge 開啟。原檔不含個人存檔，讀取同一瀏覽器來源的 idle.os.v2 或 idle.os.v1。

## 建置與驗證

使用 Node.js 24，在儲存庫根目錄執行以下命令。

```sh
npm ci
npm run build
npx playwright install chromium
npm test
```

若已安裝 Chromium，可設定環境變數 CHROMIUM_PATH 指向執行檔。產物為 dist/IDLE.OS.html。測試驗證備份雜湊、生產、升級、科技條件，並在封鎖其他網路請求的瀏覽器中以原版建立存檔，切換復原版後驗證正式及測試進度、18 個元件、20 項研究與花園。

## 復原範圍

原檔只有打包後的 JavaScript 與 CSS。scripts/recover.mjs 先核對原檔與區段重組結果，再用語法樹解析綁定、還原主要函式名並排版。只供從零解開備份之用，若 src 已存在會停止。一般編輯直接修改 src，執行 npm run build。排版與改名後的產物和附件位元組不同。

- src/order.json 定義各區段合併順序，共用一個 ES 模組作用域。vendor 保留原版已打包依賴，部分區域變數仍為短名。
- engine 負責連續生產、離線結算與動作。growth、discovery、companion 管理進化、科技、花園及本機對話。
- feedback、machines、art 與 style.css 保留 Web Audio、SVG 與動畫。layout、board、cards、flow、devices、tools 管理元件與連線。
- store、save 保存正式與測試存檔、偏好及佈局。window、monitor 保留前端 Tauri 呼叫。附件沒有原始 TypeScript、Rust、SQLite 後端與 Windows 建置專案，網頁版無法直接讀取硬體或啟動系統程式。
