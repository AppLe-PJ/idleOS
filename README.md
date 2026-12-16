# IDLE.OS 0.4.3 · Interaction Polish

[Windows x64 測試版](releases/0.4.3/IDLE.OS-0.4.3-Windows-x64.zip) · [HTML 遊戲與美術檢閱](releases/0.4.3/IDLE.OS-0.4.3-HTML.zip) · [桌面模式與存檔復原](releases/0.4.3/Desktop.md) · [QA 與未驗證項目](releases/0.4.3/QA.md) · [更新紀錄](CHANGELOG.md) · [數值與模擬](BALANCE.md)

Windows 11 請解壓後開啟 **idle-os.exe**，按「前往桌面」試用獨立視窗。按 **Ctrl + Alt + E** 編輯，按 **Ctrl + Alt + I** 回到主介面並解除目前配置的穿透。點系統匣圖示返回主介面，右鍵可完全結束。這份 Windows 測試版已交叉編譯，尚待實機驗證。升級前請完全關閉舊版並備份資料庫。

HTML ZIP 解壓後開啟 **IDLE.OS.html** 遊玩，或開啟 **IDLE.OS-Art.html** 檢閱元件。請先下載，GitHub Raw 可能只顯示程式碼。網頁的「精簡預覽」僅在同一頁切換佈局，沒有 Windows 視窗、系統匣或全域快捷鍵。若要接續舊 HTML 進度，請先看下方「存檔與相容性」。

### 磁吸群組

![群組控制條](releases/0.4.3/GroupBar.png)

在桌面拖動元件的非操作表面可移動整組。要拆出單件，拖右下角四點。按住 Alt 略過磁吸，按「返回」回到主介面。在工作台按「編輯佈局」，將一件拖到另一件上，出現兩個交換框後放開。保留 [0.4.2 測試包](releases/0.4.2/)。

### 從 0.4.0 升級

- 桌面可用浮動 Logo 或元件右鍵選單回到主介面。靜默模式可用返回快捷鍵或系統匣。
- 桌面預設智慧吸附。自由拖動時按住 Alt 可暫停吸附。桌面允許重疊，工作台若碰撞會退回原位。支援方向鍵、復原、重做、記住配置與尋回元件。
- 小芽可隨時互動，永久成長獎勵有冷卻與每日上限。開啟花園可查看今天的成長與下次獎勵。詳見 [平衡與模擬](BALANCE.md)。
- 保存 [V0.4.0 穩定版](releases/0.4.0/)。新版本首次讀取 0.4.0 舊進度會分別寫入 Windows 的 before_qol 表或網頁的 idle.os.before-qol。詳見[復原說明](releases/0.4.1/Desktop.md)。

![工作台與小芽](releases/0.3.2/Living.png)

在桌面上養成一套會發電、運算與研究的系統。等處理器累積 25 份資料，研究「高效發電」，再從科技樹搜尋「排程佇列」。點小芽就能聊天，想培育花園可先研究「結晶合成」。

## 外觀與佈局

- 「生活」是新版預設。將游標移到元件的「···」，或開啟「圖鑑 → 設備圖鑑」。選擇元件與階段後按「套用外觀」。尚未收藏的階段只供預覽，面板會提示解鎖條件。選「跟隨最高階」可恢復自動進化。
- 等級、研究數及小芽成長值沿用原有門檻。每個元件都有自己的外觀選擇。系統重構會保留已收藏的階段。沒有獨立等級的元件沿用下表的解鎖來源。
- 「偏好設定」可選擇三種動態強度、四個主題與五段縮放。舊「幾何」和「經典」可隨時切回。生活模式分開記錄網格位置，保留舊排列。兩者共用原 19 個元件的顯示清單。另有時鐘、自動化及系統重構，可從生活模式的元件庫加入。
- 檢閱頁提供 22 種元件。選擇單一元件可並列六階，點下方標題可返回總覽。頁內操作共用一份記憶體遊戲狀態，重整即重置，網頁無原生權限。

| 解鎖來源 | 共用該來源的元件 |
| --- | --- |
| 能源核心 | 電容、增幅器、脈衝 |
| 處理器 | 能源分配、系統監控 |
| 儲存空間 | 合成器、檔案分類、暫存分析、折射鏡 |
| 研究室 | 訊號、快速啟動、自動化、系統重構 |
| 小芽 | 時鐘、番茄鐘、待辦、快速筆記 |

[六階小芽](releases/0.3.2/Sprout.png) · [六款原型](releases/0.3.2-preview/) · [幾何版](releases/Geometry.png) · [經典版](releases/Classic.png)

完成全部研究後，可在「生產調度」開啟「溢出轉換」。資料滿倉後使用即時發電處理額外資料，不扣已存資料。每 21,600 份換一顆結晶。預設關閉，停用後保留本輪進度。詢問小芽「回收」可查看進度。

## 試玩

- 若瀏覽器顯示原始碼，請下載上方 HTML 壓縮檔並解壓縮。HTML 可用 Edge 或 Chrome 開啟。若瀏覽器限制本機檔案，請使用下方的本機伺服器方式。遊戲執行不需連網。
- Windows 11 x64 請解壓縮整個 ZIP，保留同層的 WebView2Loader.dll，啟動 idle-os.exe。需要 Microsoft Edge WebView2 Evergreen Runtime。這是從 Linux 交叉編譯的未簽章測試版，尚未在 Windows 真機驗證。無須以系統管理員執行。
- 「偏好設定」→「開發者模式」→「進入測試存檔」可以展示全部 19 個元件，或模擬 1 小時、1 天、7 天、30 天。模擬會重設測試遊戲的進度，正式進度獨立。介面與音量偏好共用。
- 「編輯佈局」可拖曳、縮放與隱藏元件。從「元件庫」加回。Windows 獨立桌面另有六組內建工作空間，能儲存多組自訂配置。網頁的精簡預覽與管理模式分別記憶佈局。
- 研究後到「生產調度」開啟需要的自動化。離線排程須另外解鎖及開啟。
- 重構需二次確認，會清除本輪資源、等級、研究與自動化，詳見數值文件。請先在測試存檔體驗。

## 建置

使用 Node.js 24 與 npm，在專案根目錄執行。安裝工具與相依套件時需要網路。

```sh
npm ci
npm run build
```

網頁輸出為 dist/IDLE.OS.html 與 dist/IDLE.OS-Art.html。若 Windows 已裝 Python，可執行以下命令，開啟 http://127.0.0.1:8000/IDLE.OS.html 。固定主機名與連接埠，讓瀏覽器找到同一份存檔。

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

- HTML 依序尋找同一瀏覽器來源的 idle.os.v3、idle.os.v2、idle.os.v1，進度寫入 v3，首次遷移時將舊進度另存 idle.os.before-desktop。保留舊鍵。個人進度不在 HTML 檔案內。不同瀏覽器、網址來源或變更本機檔案路徑時可能讀不到原進度。請保留舊版及原瀏覽器資料，避免同時開啟多個分頁。
- Windows 使用 %LOCALAPPDATA%\com.applepj.idleos\idle.sqlite3。請在關閉遊戲後先備份舊資料庫。可讀取 saves 表內 id=1 的相容 JSON，第一次讀取版本 1 或 2 時另存至 legacy 表。升級前會把首份舊版 JSON 備份到 before_desktop 表。不會搜尋其他資料庫路徑。原生與網頁進度分開。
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
| src/desktop/ | 常駐核心、視窗同步、桌面編輯、配置、螢幕定位、更新頻率 |
| src/full/ | 生活模式的六款原型整合、擴充元件、收藏與獨立檢閱入口 |
| src/engine.js、balance.js、research.js、automation.js | 資源、科技、調度、時間推進與模擬 |
| src/growth.js、geometry.jsx、geometry.css、chassis.jsx、feedback.js、companion.js | 進化、外觀、音效與小芽 |
| src/tree.jsx、control.jsx、board.js、flow.js、display.jsx | 研究、調度、工作台、連線與顯示偏好 |
| src/save.js、store.js、window.js、monitor.js、preview.jsx | 存檔、視窗、監控與檔案預覽 |
| src-tauri/src | Rust 命令、唯讀分析、CPU 與 RAM 採樣、SQLite、單一實例、原生視窗、系統匣、快捷鍵 |
| scripts/build.mjs、src/order.json | 依序合併共用作用域的 JS 與轉譯後的 JSX，產出遊戲、檢閱頁和桌面資產 |

## 復原來源

[復原分支](https://github.com/AppLe-PJ/idleOS/tree/recovery/v0.2) 保存 [V0.2 原檔](releases/IDLE.OS-V0.2.html)，SHA-256 為 `3eea62bc936d6e4c5c1cfd284899cfc3f3628e956df91ea9509c50606c867bde`。

附件僅有打包後的 JavaScript 與 CSS。復原工具 scripts/recover.mjs 校驗備份及區段重組，用語法樹還原主要函式名並排版。只供在復原分支的空白來源目錄重現 V0.2，有 src 時會停止。日常開發請直接編輯 src。保留原本打包的 React 等依賴，部分區域變數仍為短名。V0.3 延續這份 JS 加上 JSX，另依附件的呼叫介面補回 Tauri 2、Rust 與 SQLite 後端。未找回遺失的原始 TypeScript 或舊 V0.3 建置檔。
