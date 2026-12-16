# 0.4.2 測試報告

程式提交 9981775，基準 ab9c6b3。測試環境為 Linux、Chromium 及 Tauri 視窗模擬介面。

|檢查|結果|
|---|---|
|npm run pretest 後執行 node --test --test-concurrency=3 tests/*.test.mjs|167 通過，0 失敗，0 跳過|
|cargo test --offline --locked|5 通過，含 SQLite 備份與升級|
|1920 × 1080 模擬桌面，工作區高 1040|核心 (1596, 60)，小芽 (1596, 374)，間隔 8，控制條 (1596, 20)|
|tests/magnetic.test.mjs|控制條鎖定、返回、留白整組拖動、小芽點擊、小幅移動、拆出不推擠、Alt、放開才吸附、交換、不同尺寸第三方碰撞拒絕、重載保存通過|
|既有回歸|工作空間、混合 DPI 模擬、穿透復原、共用生產與存檔、靜默運作、科技、養成、HTML 離線試玩通過|
|Windows x64|交叉編譯 x86_64-pc-windows-gnullvm release，檢查 PE 架構與 WebView2Loader.dll 相依性。未簽章|

## 尚待 Windows 11 真機驗證

模擬測試執行打包的前端程式，透過模擬 IPC 回報座標和滑鼠狀態。尚未在 Windows 執行 EXE。需確認透明視窗與控制條層級、原生拖曳時游標跟隨及輔助線延遲、Alt 和放開判定、系統匣與全域快捷鍵、跨螢幕 100%／125%／150% DPI、重啟還原與大量群組的記憶體用量。每個群組額外使用一個控制條視窗。
