# 0.4.3 測試報告

原始碼 80ca6fb，基準 5d12319。環境為 Linux、Chromium 與模擬 Tauri IPC。Windows x64 版本為未簽章的交叉編譯測試包。

## 自動化結果

- 前端及整合套件 169 項通過，另跑 tests/dpi-magnet.test.mjs 1 項通過。Rust 5 項通過。重跑可用 npm run pretest、node --test --test-concurrency=3 tests/*.test.mjs，以及在 src-tauri 執行 cargo test --locked。Chromium 路徑由 CHROMIUM_PATH 指定。
- 1920 × 1080 工作台驗證雙落點、交換、其餘十件位置不變及一次復原。另驗證核心與較矮處理器互換時若會擠到儲存空間則拒絕。
- 多頁面測試驗證表面拖動、四點單件、按鈕與小芽互動、鎖定、合併、交換碰撞、Alt、重啟、穿透復原、設定及佈局入口。模擬 100%、125%、150% 縮放並核對實際傳給原生層的預覽座標及釋放座標。

## 拖曳量測

舊版第一次量測延遲 45 ms，接著每次等待量測 IPC 完成再等 40 ms。兩個 Widget 重播約一秒時，記錄 22 次 measure_tile 和 22 次 sync_windows，後者的呼叫紀錄序列化後為 81,423 bytes。原來的發布路徑會建構所有視窗快照並傳遞給各 React 頁面。

新版由 Rust 在手勢期間約每 15 ms 取樣位置，位置或 Alt 改變及放開時才回報。原生邊界縮放仍有獨立量測備援。群組跟隨只傳幾何，預覽由獨立且穿透滑鼠的 Win32 圖層繪製。遊戲計時、定期保存及正常更新仍依原有排程運作。Quality 省去動畫啟動時的逐項查詢，從限幀模式切回會恢復原始緩動。

執行 node scripts/measure-drag.mjs，在 Quality 下用約 984 ms 注入 60 筆移動訊息。收到 60 批 drag_frame，序列化呼叫紀錄 10,021 bytes。拖動期間 measure_tile、sync_windows、write_state 均為零。兩個元件頁面均無 DOM 變動。這些數字只計前端送出的模擬呼叫紀錄，未計入原生回報與底層傳輸成本。

約 1.1 秒觀測中，核心及小芽分別有 68、67 次 requestAnimationFrame 回呼，最長間隔約 16.8 ms。另一次背景頁曾出現約一秒間隔。瀏覽器焦點與排程會影響數據，回呼次數不能用來證明 Windows 顯示幀率。

## Windows 11 尚待實機驗證

僅完成 x86_64-pc-windows-gnullvm release 編譯與 PE、DLL、壓縮檔檢查。未在 Windows 執行。請實測快速折返拖曳的跟隨與放開時序、混合 DPI 跨螢幕、預覽透明度與層級、原生視窗邊界縮放、系統匣子選單、全域快捷鍵及 WebView2 幀時間。尚無 Windows GPU、CPU 或端到端延遲數據。
