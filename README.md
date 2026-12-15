> **V0.3.2 · Living Widgets**　[下載六款 Widget 試玩 ZIP](releases/0.3.2-preview/IDLE.OS-V0.3.2-Preview.zip) · [操作說明與畫面](releases/0.3.2-preview/)
>
> 此分支保留以下 V0.3.1 完整版。新原型單獨開啟，不讀寫正式存檔。

# IDLE.OS 0.3.1 · 幾何外觀

在桌面上養成一套會發電、運算與研究的系統。先讓處理器累積 25 份資料，研究「高效發電」，再從「科技樹」搜尋「排程佇列」。想先認識小芽，可以點它聊天，或研究「結晶合成」培育花園。

[獨立 HTML](releases/IDLE.OS-V0.3.1.html) · [Windows x64](releases/IDLE.OS-0.3.1-Windows-x64.zip) · [更新與限制](CHANGELOG.md) · [數值與模擬](BALANCE.md)

![測試存檔中展示 19 個元件](releases/Geometry.png)

## 比較外觀

在「偏好設定 → 設備外觀」或「圖鑑 → 設備圖鑑」切換幾何與經典。共用同一份存檔、設備等級、收藏與固定外觀，切換不會觸發重構。幾何版預設啟用，圖鑑可預覽五種設備的六個階段。圖鑑中的鎖定圖形只能預覽。

[經典版對照](releases/Classic.png) · [六階幾何圖鑑](releases/GeometryCatalog.png) · [HTML 壓縮檔](releases/IDLE.OS-0.3.1-HTML.zip)

完成全部研究後，可在「生產調度」開啟「溢出轉換」。資料滿倉後使用即時發電處理額外資料，不扣已存資料。每 21,600 份換一顆結晶。預設關閉，停用後保留本輪進度。詢問小芽「回收」可查看進度。

## 試玩

- 若瀏覽器顯示原始碼，請下載上方 HTML 壓縮檔並解壓縮。HTML 可用 Edge 或 Chrome 開啟。若瀏覽器限制本機檔案，請使用下方的本機伺服器方式。遊戲執行不需連網。
- Windows 11 x64 請解壓縮整個 ZIP，保留同層的 WebView2Loader.dll，啟動 idle-os.exe。需要 Microsoft Edge WebView2 Evergreen Runtime。這是從 Linux 交叉編譯的未簽章測試版，尚未在 Windows 真機驗證。無須以系統管理員執行。
- 「偏好設定」→「開發者模式」→「進入測試存檔」可以展示全部 19 個元件，或模擬 1 小時、1 天、7 天、30 天。模擬會重設測試遊戲的進度，正式進度獨立。介面與音量偏好共用。
- 「編輯佈局」可拖曳、縮放與隱藏元件。從「元件庫」加回。桌面模式與管理模式分別記憶佈局。原生版也會記憶視窗位置。偏好設定可儲存一組佈局與效能模式。
- 研究後到「生產調度」開啟需要的自動化。離線排程須另外解鎖及開啟。圖鑑可固定已取得的外觀，再點選一次恢復自動進化。
- 重構需二次確認，會清除本輪資源、等級、研究與自動化，詳見數值文件。請先在測試存檔體驗。

## 建置

使用 Node.js 24 與 npm，在專案根目錄執行。安裝工具與相依套件時需要網路。

```sh
npm ci
npm run build
```

網頁輸出為 dist/IDLE.OS.html。若 Windows 已裝 Python，可執行以下命令，開啟 http://127.0.0.1:8000/IDLE.OS.html 。固定主機名與連接埠，讓瀏覽器找到同一份存檔。

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Windows 原生版另需 Visual Studio 2022 Build Tools 的「使用 C++ 的桌面開發」、Windows SDK、Rust stable MSVC x64 與 WebView2。完成 npm ci 後執行以下命令。

```powershell
rustup target add x86_64-pc-windows-msvc
npm run windows
```

Tauri 2 會重新建置前端，嵌入 dist/desktop 的 HTML、JS、CSS，產出 src-tauri/target/release/idle-os.exe。此命令使用主機原生工具鏈，不製作安裝包。本次附帶的免安裝包使用 x86_64-pc-windows-gnullvm 與 LLVM-MinGW 交叉編譯，動態載入隨附的 WebView2Loader.dll。

## 存檔與相容性

- HTML 依序尋找同一瀏覽器來源的 idle.os.v3、idle.os.v2、idle.os.v1，只寫入 v3。保留舊鍵。個人進度不在 HTML 檔案內。不同瀏覽器、網址來源或變更本機檔案路徑時可能讀不到原進度。請保留舊版及原瀏覽器資料，避免同時開啟多個分頁。
- Windows 使用 %LOCALAPPDATA%\com.applepj.idleos\idle.sqlite3。請在關閉遊戲後先備份舊資料庫。可讀取 saves 表內 id=1 的相容 JSON，第一次讀取版本 1 或 2 時另存至 legacy 表。無原版 Rust 專案及實體資料庫可比對，無法保證不同路徑或結構的舊資料庫能自動匯入。原生與網頁進度分開。
- 桌面、下載與暫存預覽只統計名稱及大小，預覽清單不寫入存檔。網頁版只處理手動選取的檔案。硬體資訊無法取得時顯示「不可用」。

## 開發與測試

```sh
npm run build
npx playwright install chromium
npm test
npm run simulate
cargo test --locked --manifest-path src-tauri/Cargo.toml
```

已安裝 Chromium 時可用環境變數 CHROMIUM_PATH 指定執行檔。測試用瀏覽器攔截本機網址，載入建置結果。原生通訊測試使用模擬回應，Windows 作業系統整合仍須真機測試。

| 目錄或模組 | 職責 |
| --- | --- |
| src/engine.js、balance.js、research.js、automation.js | 資源、科技、調度、時間推進與模擬 |
| src/growth.js、geometry.jsx、geometry.css、chassis.jsx、feedback.js、companion.js | 進化、外觀、音效與小芽 |
| src/tree.jsx、control.jsx、board.js、flow.js、display.jsx | 研究、調度、工作台、連線與顯示偏好 |
| src/save.js、store.js、window.js、monitor.js、preview.jsx | 存檔、視窗、監控與檔案預覽 |
| src-tauri/src | Rust 命令、唯讀分析、CPU 與 RAM 採樣、SQLite |
| scripts/build.mjs、src/order.json | 依序合併共用作用域的 JS 與轉譯後的 JSX，產出兩種前端 |

## 復原來源

[復原分支](https://github.com/AppLe-PJ/idleOS/tree/recovery/v0.2) 保存 [V0.2 原檔](releases/IDLE.OS-V0.2.html)，SHA-256 為 `3eea62bc936d6e4c5c1cfd284899cfc3f3628e956df91ea9509c50606c867bde`。

附件僅有打包後的 JavaScript 與 CSS。復原工具 scripts/recover.mjs 校驗備份及區段重組，用語法樹還原主要函式名並排版。只供在復原分支的空白來源目錄重現 V0.2，有 src 時會停止。日常開發請直接編輯 src。保留原本打包的 React 等依賴，部分區域變數仍為短名。V0.3 延續這份 JS 加上 JSX，另依附件的呼叫介面補回 Tauri 2、Rust 與 SQLite 後端。未找回遺失的原始 TypeScript 或舊 V0.3 建置檔。
