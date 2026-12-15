const policies = [
  ["research", 76, "排程清空後接續最短研究"],
  ["upgrade", 77, "升級可負擔的設備"],
  ["balance", 78, "限制運算，保留供電"],
  ["schedule", 79, "工作時段外降低至 35% 負載"],
  ["night", 80, "離線時繼續執行排程及自動操作"],
  ["autoCraft", 81, "資料過半時自動合成"],
  ["autoPulse", 82, "脈衝就緒即啟動"],
  ["helper", 91, "小芽代管，依容量與供電優先升級"],
];
function Control({ g, rebuildOnly = false }) {
  const [confirm, ask] = k.useState(false),
    m = modifiers(g.tech);
  return (
    <>
      {!rebuildOnly && (
        <>
          <p>
            每 {balance.autoSeconds / 60} 分鐘檢查一次 · 待研究 {g.queue.length} 項
          </p>
          {policies.map(([key, id, label]) => (
            <button
              key={key}
              className="row"
              role="switch"
              aria-checked={g.policy[key]}
              disabled={!g.tech.includes(id)}
              onClick={() => patchGame({ policy: { ...g.policy, [key]: !g.policy[key] } })}
            >
              <div className="spacer">
                {techs[id].name}
                <small>{label}</small>
              </div>
              {g.tech.includes(id) ? (
                <span className="switch" aria-checked={g.policy[key]}>
                  <span />
                </span>
              ) : (
                "待研究"
              )}
            </button>
          ))}
          <label className="row">
            優先升級
            <select value={g.priority} onChange={(e) => patchGame({ priority: e.target.value })}>
              <option value="equal">最低花費</option>
              {Object.entries(units).map(([key, v]) => (
                <option key={key} value={key}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="row">
            保留能源
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={g.reservePct}
              onChange={(e) => patchGame({ reservePct: +e.target.value })}
            />
            {g.reservePct}%
          </label>
          <small>自動升級保留庫存，平衡器保留每秒發電。小芽代管時優先處理瓶頸。</small>
          <div className="row">
            工作時段
            {["scheduleStart", "scheduleEnd"].map((key, i) => (
              <label key={key}>
                {i ? "至 " : "從 "}
                <select value={g[key]} onChange={(e) => patchGame({ [key]: +e.target.value })}>
                  {Array.from({ length: 25 }, (_, h) => h)
                    .filter((h) => (i ? h > g.scheduleStart : h < g.scheduleEnd))
                    .map((h) => (
                      <option key={h} value={h}>
                        {h} 時
                      </option>
                    ))}
                </select>
              </label>
            ))}
          </div>
          <p>
            最近離線 {Math.round(g.lastAway / 60)} 分 · 折算生產 {Math.round(g.lastEffective / 60)}{" "}
            分
          </p>
          <small>第一小時全速，之後逐漸遞減。研究及專注依實際時間完成。</small>
          <div className="row">
            <div className="spacer">
              溢出轉換
              <small>
                {g.tech.length === techs.length
                  ? "本輪回收 " +
                    g.recovered +
                    " 結晶 · 下一顆 " +
                    Math.floor((100 * g.surplus) / balance.overflowSeconds) +
                    "%"
                  : "完成全部研究後開放"}
              </small>
            </div>
            <Op
              name="溢出轉換"
              on={g.overflow}
              disabled={g.tech.length !== techs.length}
              click={() => patchGame({ overflow: !g.overflow })}
            />
          </div>
          <small>
            資料滿倉後，運轉中的處理器按正常耗能從即時發電回收溢出資料。需接通合成器兩條輸入，每秒最多回收
            1 份，每 {balance.overflowSeconds.toLocaleString()} 份換 1
            結晶。離線依有效生產時間計算。
          </small>
          {!!m.convert && (
            <button
              className="wide soft"
              disabled={g.crystals < 3 || g.data >= stats(g).dataCap}
              onClick={() => dispatch({ type: "mirror" })}
            >
              折射鏡 · 3 結晶換取至多 5,000 資料
            </button>
          )}
        </>
      )}
      <h3 className="line">
        <GeometricOnly kind="rebuild" extra={confirm ? "geoScatter" : ""} />
        系統重構 · {g.cycles} 次
      </h3>
      <p>
        永久產能 +{Math.round(g.permanent * 100)}% · 研究滿 {balance.prestigeAt} 項可重構
      </p>
      {!confirm ? (
        <button
          className="wide soft"
          disabled={g.tech.length < balance.prestigeAt}
          onClick={() => ask(true)}
        >
          預覽重構 · 永久 +{balance.permanent * 100 + m.power}%
        </button>
      ) : (
        <>
          <p>
            將清空資源、設備等級、研究、排程與線路設定。保留花園、小芽、圖鑑、專注與工具。此操作無法復原。
          </p>
          <div className="seg">
            <button onClick={() => ask(false)}>取消</button>
            <button
              className="dark"
              onClick={() => {
                modify({ game: reconstruct(refreshGame()) });
                feedback("evolve", "core");
                ask(false);
              }}
            >
              確認重構
            </button>
          </div>
        </>
      )}
      <h3>無限研究 · Lv.{g.infinite}</h3>
      <button
        className="soft wide"
        disabled={g.tech.length !== techs.length || g.data < infiniteCost(g)}
        onClick={() => dispatch({ type: "endless" })}
      >
        {g.tech.length < techs.length
          ? "完成全部研究後開放"
          : "產能 +2.5% · " + fmt(infiniteCost(g)) + " 資料"}
      </button>
    </>
  );
}
function Simulation() {
  return (
    <>
      <p>重設測試進度，模擬每 30 分鐘回訪</p>
      <div className="seg">
        {[1, 24, 168, 720].map((h) => (
          <button
            key={h}
            onClick={() => {
              if (_e.lab) modify({ game: simulate(h).game });
            }}
          >
            {h === 1 ? "1 小時" : h / 24 + " 天"}
          </button>
        ))}
      </div>
    </>
  );
}
