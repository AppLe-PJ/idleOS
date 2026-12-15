function DisplaySettings({ prefs }) {
  function group(key, label, values, labels) {
    return (
      <>
        <p>{label}</p>
        <div className="seg">
          {values.map((v, i) => (
            <button
              key={v}
              aria-pressed={prefs[key] === v}
              onClick={() => preference({ [key]: v })}
            >
              {labels?.[i] ?? v + "%"}
            </button>
          ))}
        </div>
      </>
    );
  }
  const { save, lab } = useApp(),
    slot = lab ? save.lab : save.main,
    workspace = slot.tools.workspace;
  return (
    <>
      <p>設備外觀</p>
      <AppearanceSwitch />
      <p>動態效果</p>
      <div className="seg">
        {["完整", "輕量", "關閉"].map((label, i) => (
          <button
            key={label}
            aria-pressed={(prefs.reduced ? 2 : prefs.lightMotion ? 1 : 0) === i}
            onClick={() => preference({ reduced: i === 2, lightMotion: i === 1 })}
          >
            {label}
          </button>
        ))}
      </div>
      {group("scale", "介面縮放", [75, 85, 100, 115, 125])}
      {group("density", "介面密度", [0, 1, 2], ["緊湊", "標準", "舒適"])}
      {group("hue", "玻璃主題", [211, 159, 267, 28], ["瓷白", "薄荷", "暮紫", "杏桃"])}
      <label className="row">
        自訂色相
        <input
          type="range"
          min="0"
          max="359"
          value={prefs.hue}
          onChange={(e) => preference({ hue: +e.target.value })}
        />
        {prefs.hue}°
      </label>
      <p>{isHost ? "工作台預設 · 桌面配置另存於工作空間" : "工作環境 · 兩種佈局與效能模式"}</p>
      <div className="seg">
        <button
          onClick={() => {
            saveTools({
              workspace: {
                boards: slot.boards,
                mode: save.mode,
                power: save.power,
              },
            });
            toast("已保存預設");
          }}
        >
          儲存目前預設
        </button>
        <button
          disabled={!workspace}
          onClick={() => {
            modify({ boards: workspace.boards });
            if (!isHost) settings({ mode: workspace.mode, power: workspace.power });
            toast("已套用預設");
          }}
        >
          套用預設
        </button>
      </div>
    </>
  );
}
