function FilePreview({ temp }) {
  const [result, setResult] = k.useState(null),
    [disk, setDisk] = k.useState(null),
    [error, report] = k.useState(""),
    [busy, wait] = k.useState(false);
  const scopes = temp
    ? [["temp", "使用者暫存"]]
    : [
        ["desktop", "桌面分析"],
        ["downloads", "下載分類"],
        ["disk", "系統磁碟"],
      ];
  async function nativePreview(scope, label) {
    report("");
    wait(true);
    try {
      if (scope === "disk") {
        setDisk(null);
        setDisk(await W("disk_space"));
        return;
      }
      setResult(null);
      const { items, skipped, truncated } = await W("preview_files", { scope });
      setResult({
        ...inspect(items, temp),
        source:
          label +
          " · 略過 " +
          skipped +
          " 項目錄或不可用項目" +
          (truncated ? " · 只掃描前 5,000 項" : ""),
      });
    } catch {
      report("系統資訊不可用，請確認位置與讀取權限。");
    } finally {
      wait(false);
    }
  }
  function pick(e) {
    const input = e.currentTarget;
    const files = input.files;
    if (!files?.length) return;
    report("");
    setResult(null);
    if (files.length > 5000) report("單次最多 5,000 個檔案，請選擇較小範圍。");
    else setResult({ ...inspect(Array.from(files), temp), source: "手動選取" });
    input.value = "";
  }
  return (
    <>
      <p>僅預覽所選範圍的名稱及大小，不讀取檔案內容、不上傳或保存清單，也不會移動或刪除檔案。</p>
      <div className="shortcuts">
        {scopes.map(([key, label]) => (
          <button
            key={key}
            className="soft"
            disabled={!native || busy}
            onClick={() => nativePreview(key, label)}
          >
            {label}
          </button>
        ))}
      </div>
      <p>
        {native
          ? "內建掃描僅限第一層，最多 5,000 項。"
          : "網頁版無法直接掃描系統位置及查詢磁碟，請手動選取檔案或資料夾。"}
      </p>
      {disk && (
        <p>
          系統磁碟可用 {(disk[0] / 2 ** 30).toFixed(1)} / {(disk[1] / 2 ** 30).toFixed(1)} GiB{" "}
          <progress value={disk[0]} max={disk[1]} />
        </p>
      )}
      <div className="shortcuts">
        {["選擇檔案", "選擇資料夾"].map((label, i) => (
          <label className="soft" key={label}>
            {label}
            <input
              type="file"
              hidden
              multiple
              disabled={busy}
              {...(i ? { webkitdirectory: "" } : {})}
              onChange={pick}
            />
          </label>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {temp && (
        <p>
          僅標記 .tmp、.temp、.part、.crdownload 或 ~$ 開頭的候選檔。可能仍在使用，並非刪除建議。
        </p>
      )}
      {result && (
        <>
          <p>
            {result.source} · {result.items.length} 項 · {(result.total / 1048576).toFixed(2)} MiB ·
            最多顯示前 100 項
          </p>
          {[...new Set(result.items.map((f) => f.group))].map((group) => {
            const entries = result.items.filter((f) => f.group === group),
              bytes = entries.reduce((sum, f) => sum + f.size, 0);
            return (
              <div className="row" key={group}>
                <b className="spacer">
                  {group} · {entries.length}
                </b>
                <progress value={bytes} max={result.total || 1} />
                {(bytes / 1048576).toFixed(2)} MiB
              </div>
            );
          })}
          {result.items.slice(0, 100).map((file, i) => (
            <div key={i} className="row">
              <small>{file.group}</small>
              <span className="spacer filename">{file.name}</span>
              <small>{file.size.toLocaleString()} B</small>
            </div>
          ))}
        </>
      )}
    </>
  );
}
