// Keep preview progress in this tab only. The build excludes save.js and native APIs.
const persist = async () => {};
const WidgetGrid = t5,
  SoundOn = d3,
  SoundOff = m3,
  Tune = Xy,
  Check = Da;
const exhibits = [
  ["core", Cell, 4, 3, "能源核心"],
  ["processor", ProcessorSurface, 3, 2, "處理器"],
  ["companion", FriendSurface, 4, 3, "小芽"],
  ["storage", StorageSurface, 3, 3, "儲存空間"],
  ["capacitor", ReserveSurface, 2, 2, "電容器"],
  ["clock", FocusSurface, 2, 2, "番茄鐘"],
];
function initialStage() {
  const game = fresh(Date.now());
  return {
    ...game,
    core: 7,
    processor: 7,
    storage: 5,
    bond: 16,
    energy: 4860,
    data: 1340,
    charge: 180,
    timer: { ...game.timer, left: 1038 },
  };
}
function arrangeStage(cols) {
  const heights = Array(cols / 4).fill(0);
  return exhibits.map(([i, , h, minH]) => {
    const y = Math.min(...heights),
      column = heights.indexOf(y);
    heights[column] += h;
    return { i, x: column * 4, y, w: 4, h, minW: cols === 4 ? 4 : 3, minH, maxH: 7 };
  });
}
function Stage() {
  const { save, notice } = useApp(),
    g = save.main.game,
    s = stats(g);
  const [edit, editing] = k.useState(false),
    [rank, choose] = k.useState(0),
    [zoom, magnify] = k.useState(100),
    [width, measure] = k.useState(0),
    [layouts, keep] = k.useState({}),
    [hidden, hide] = k.useState([]),
    motion = save.sound.reduced;
  const board = k.useRef();
  k.useLayoutEffect(() => {
    const obs = new ResizeObserver(([e]) => measure(Math.floor(e.contentRect.width)));
    obs.observe(board.current);
    return () => obs.disconnect();
  }, []);
  const cols = width >= 894 ? 12 : width >= 580 ? 8 : 4,
    gap = cols === 12 ? 24 : 18;
  const row = Math.max(48, Math.round((width + gap) / cols - gap));
  const layout = layouts[cols] || arrangeStage(cols);
  function remember(next) {
    // Preserve hidden slots and keep responsive arrangements independent.
    keep((old) => ({
      ...old,
      [cols]: layout.map((cell) => next.find((l) => l.i === cell.i) ?? cell),
    }));
  }
  function cycle(i) {
    if (rank !== i) {
      choose(i);
      playCue("evolve");
    }
  }
  return (
    <div
      className={"living normal" + (motion ? " reduced" : "")}
      style={{ zoom: zoom / 100, "--scale": zoom / 100 }}
    >
      <header className="topShelf">
        <div className="identity">
          <img
            src={document.querySelector('link[rel="icon"]').href}
            alt=""
            width="28"
            height="28"
          />
          IDLE.OS<span>Living Widgets</span>
        </div>
        <div className="utilities">
          <button
            title={save.sound.mute ? "取消靜音" : "靜音"}
            onClick={() => preference({ mute: !save.sound.mute })}
          >
            {save.sound.mute ? <SoundOff size={17} /> : <SoundOn size={17} />}
          </button>
          <button
            aria-pressed={motion}
            title="減少動態效果"
            onClick={() => preference({ reduced: !motion })}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
            >
              <path d="M2 12h4l3-8 5 16 3-8h5" />
              {motion && <path d="M3 3L21 21" />}
            </svg>
          </button>
          <select aria-label="介面縮放" value={zoom} onChange={(e) => magnify(+e.target.value)}>
            {[75, 85, 100, 115, 125].map((x) => (
              <option key={x} value={x}>
                {x}%
              </option>
            ))}
          </select>
          <button className="arranger" aria-pressed={edit} onClick={() => editing(!edit)}>
            {edit ? <Check size={16} /> : <Tune size={16} />}
            {edit ? "完成" : "編輯佈局"}
          </button>
        </div>
      </header>
      <div className="displayArea">
        <div className="previewLine">
          <div>
            <b>外觀預覽</b>
            <span>{rank ? editions[rank - 1] : ""}</span>
          </div>
          <div className="stages" role="group" aria-label="外觀預覽">
            {["跟隨等級", ...marks].map((m, i) => (
              <button
                key={m}
                title={i ? editions[i - 1] : "跟隨等級"}
                aria-pressed={i === rank}
                onClick={() => cycle(i)}
              >
                {i ? "MK." + m : m}
              </button>
            ))}
          </div>
        </div>
        {edit && (
          <div className="layoutHelp">
            拖曳移動，拉動右下角調整大小
            <button
              onClick={() => {
                keep({});
                hide([]);
              }}
            >
              自動排列
            </button>
            {hidden.map((id) => (
              <button key={id} onClick={() => hide(hidden.filter((x) => x !== id))}>
                ＋ {exhibits.find((d) => d[0] === id)[4]}
              </button>
            ))}
          </div>
        )}
        <div ref={board} className={"exhibit" + (edit ? " moving" : "")}>
          {width > 0 && (
            <WidgetGrid
              key={cols}
              width={width}
              cols={cols}
              layout={layout.filter((l) => !hidden.includes(l.i))}
              rowHeight={row}
              margin={[gap, gap]}
              containerPadding={[0, 0]}
              compactType={null}
              transformScale={zoom / 100}
              isDraggable={edit}
              isResizable={edit}
              draggableCancel="button,input,select"
              onDragStop={remember}
              onResizeStop={remember}
            >
              {exhibits
                .filter(([id]) => !hidden.includes(id))
                .map(([id, Widget, , , label]) => {
                  const linked = id === "capacitor" ? "core" : id === "clock" ? "companion" : id;
                  const n = rank || tier(g, linked);
                  return (
                    <div key={id}>
                      <article
                        data-testid={id}
                        className={"ex ex-" + id}
                        data-mk={n}
                        aria-label={label}
                        style={{ "--stage": n }}
                      >
                        <div
                          className="piece"
                          ref={(el) => {
                            if (el) el.inert = edit;
                          }}
                        >
                          <Widget g={g} s={s} n={n} />
                        </div>
                        {edit && (
                          <div className="cover">
                            {label}
                            <button title={"隱藏" + label} onClick={() => hide([...hidden, id])}>
                              −
                            </button>
                          </div>
                        )}
                      </article>
                    </div>
                  );
                })}
            </WidgetGrid>
          )}
          {!edit && hidden.length === exhibits.length && (
            <button onClick={() => editing(true)}>顯示元件</button>
          )}
        </div>
        <div className="caption">
          <span>V0.3.2　·　試玩進度僅限本頁</span>
          <button
            onClick={() => {
              modify({ game: initialStage() });
              choose(0);
              toast("已重設試玩數值");
            }}
          >
            <Reset size={14} />
            重設試玩
          </button>
        </div>
      </div>
      {!save.sound.quiet && notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
const stageSound = { ...preferences, events: false };
_e = {
  save: { main: { game: initialStage() }, power: "normal", sound: stageSound },
  lab: false,
  notice: "",
};
configureAudio(stageSound);
document.addEventListener("click", clicks);
Jp();
J2.createRoot(document.getElementById("root")).render(<Stage />);
