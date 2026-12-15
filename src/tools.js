function classify(a) {
  const i = a.split(".").pop()?.toLowerCase() ?? "";
  if (/\.(tmp|temp|part|crdownload)$/i.test(a) || a.startsWith("~$")) return "暫存候選";
  if (!a.includes(".")) return "其他";
  for (const [r, o] of Object.entries({
    圖片: "jpg jpeg webp png gif svg avif heic",
    文件: "doc docx md txt xlsx pptx pdf csv",
    影音: "wav mp3 mp4 m4a flac mkv mov",
    壓縮檔: "7z zip tar rar gz",
    創作與專案: "aep aepx psd ai blend prproj fig procreate c4d",
  }))
    if (o.split(" ").includes(i)) return r;
  return "其他";
}
function inspect(a, i) {
  const r = a
    .map(({ name: o, size: f }) => ({ name: o, size: f, group: classify(o) }))
    .filter((o) => !i || o.group === "暫存候選");
  return {
    items: r.sort((o, f) => o.group.localeCompare(f.group) || f.size - o.size),
    total: r.reduce((o, f) => o + f.size, 0),
  };
}
const ds = {
    task: "任務",
    note: "快速筆記",
    launcher: "快速啟動",
    sorter: "檔案分類",
    recycler: "暫存分析",
  },
  cg = { task: eg, note: og, launcher: IS, sorter: Ip, recycler: rg };
function So() {
  const { save: a, lab: i } = useApp();
  return (i ? a.lab : a.main).tools;
}
function fg() {
  const { tasks: a } = So();
  return c.jsxs("form", {
    onSubmit: (i) => {
      i.preventDefault();
      const r = i.currentTarget.elements.namedItem("task"),
        o = r.value.trim();
      o && a.length < 100 && (saveTools({ tasks: [...a, { text: o, done: !1 }] }), (r.value = ""));
    },
    children: [
      c.jsx("input", {
        name: "task",
        disabled: a.length >= 100,
        maxLength: 120,
        placeholder: a.length >= 100 ? "任務已滿" : "新增任務…",
        autoComplete: "off",
      }),
      c.jsx("button", { title: "新增任務", children: c.jsx(fs, { size: 15 }) }),
    ],
  });
}
function dg({ index: a }) {
  const { tasks: i } = So(),
    r = i[a];
  return c.jsxs("button", {
    className: "todo",
    role: "checkbox",
    "aria-checked": r.done,
    onClick: () => saveTools({ tasks: i.map((o, f) => (f === a ? { ...o, done: !o.done } : o)) }),
    children: [
      c.jsx("span", { children: r.done && c.jsx(Da, { size: 12 }) }),
      c.jsx("b", { children: r.text }),
    ],
  });
}
function ToolTile({ id: a, open: i }) {
  const { tasks: r, note: o } = So();
  if (!(a in ds)) return null;
  if (a === "task") {
    const m = r.findIndex((p) => !p.done);
    return c.jsxs(c.Fragment, {
      children: [
        c.jsxs("div", {
          className: "line between",
          children: [
            m >= 0
              ? c.jsx(dg, { index: m })
              : c.jsx("small", { children: r.length ? "任務全數完成" : "今天想完成什麼？" }),
            c.jsxs("button", {
              className: "soft",
              onClick: () => i("task"),
              children: ["全部 ", r.length],
            }),
          ],
        }),
        c.jsx(fg, {}),
      ],
    });
  }
  const f = a,
    h = cg[f];
  return c.jsxs("button", {
    className: "micro",
    title: ds[f],
    onClick: () => i(f),
    children: [c.jsx(h, { size: 22 }), a === "note" && !!o && c.jsx("i", {})],
  });
}
function Utilities({ panel: a, open: i, close: r }) {
  const { tasks: o, note: f } = So(),
    [h, m] = k.useState(f),
    [p, g] = k.useState(""),
    [v, x] = k.useState();
  async function b(A) {
    try {
      (await W("start_tool", { app: A }), r());
    } catch {
      g("無法啟動此 Windows 應用程式。");
    }
  }
  if (a === "task")
    return c.jsxs(c.Fragment, {
      children: [
        c.jsxs("p", { children: ["已完成 ", o.filter((A) => A.done).length, " / ", o.length] }),
        c.jsx(fg, {}),
        o.map((A, _) =>
          c.jsxs(
            "div",
            {
              className: "row",
              children: [
                c.jsx(dg, { index: _ }),
                c.jsx("span", { className: "spacer" }),
                c.jsx("button", {
                  title: "移除任務",
                  onClick: () => saveTools({ tasks: o.filter((j, L) => L !== _) }),
                  children: c.jsx(Jd, { size: 15 }),
                }),
              ],
            },
            _,
          ),
        ),
      ],
    });
  if (a === "note")
    return c.jsxs(c.Fragment, {
      children: [
        c.jsx("p", { children: "僅在按下儲存後寫入目前的本機存檔。關閉將捨棄本次修改。" }),
        c.jsx("textarea", {
          placeholder: "寫下靈感…",
          maxLength: 6e3,
          value: h,
          onChange: (A) => m(A.target.value),
        }),
        c.jsx("button", {
          className: "wide dark",
          onClick: () => {
            (saveTools({ note: h }), r());
          },
          children: "儲存筆記",
        }),
      ],
    });
  if (a === "launcher")
    return c.jsxs(c.Fragment, {
      children: [
        c.jsx("p", {
          children: native
            ? "Windows · 只可開啟指定的系統工具"
            : "網頁版可開啟內建工具。系統應用程式限 Windows 版。",
        }),
        c.jsxs("div", {
          className: "shortcuts",
          children: [
            c.jsxs("button", { onClick: () => i("task"), children: [c.jsx(eg, {}), "任務"] }),
            c.jsxs("button", { onClick: () => i("note"), children: [c.jsx(og, {}), "筆記"] }),
            c.jsxs("button", { onClick: () => i("timer"), children: [c.jsx(Fp, {}), "番茄鐘"] }),
            c.jsxs("button", { onClick: () => i("tree"), children: [c.jsx(bo, {}), "科技樹"] }),
            c.jsxs("button", { onClick: () => i("sorter"), children: [c.jsx(Ip, {}), "檔案分類"] }),
            c.jsxs("button", {
              onClick: () => i("recycler"),
              children: [c.jsx(rg, {}), "暫存分析"],
            }),
            c.jsxs("button", {
              disabled: !native,
              onClick: () => b("calc"),
              children: [c.jsx(Kx, {}), "小算盤"],
            }),
            c.jsxs("button", {
              disabled: !native,
              onClick: () => b("notepad"),
              children: [c.jsx(GS, {}), "記事本"],
            }),
          ],
        }),
        c.jsx("p", { children: p }),
      ],
    });
  const z = a === "recycler";
  function E(A) {
    if (A) {
      if (A.length > 5e3) {
        (g("單次最多 5,000 個檔案，請選擇較小的範圍。"), x(void 0));
        return;
      }
      (g(""), x(inspect(Array.from(A), z)));
    }
  }
  return c.jsxs(c.Fragment, {
    children: [
      c.jsx("p", {
        children:
          "僅預覽所選範圍的名稱及大小，不讀取檔案內容、不上傳或保存清單，也不會移動或刪除檔案。",
      }),
      c.jsx("div", {
        className: "shortcuts",
        children: ["選擇檔案", "選擇資料夾"].map((A, _) =>
          c.jsxs(
            "label",
            {
              className: "soft",
              children: [
                A,
                c.jsx("input", {
                  type: "file",
                  hidden: !0,
                  multiple: !0,
                  ...(_ ? { webkitdirectory: "" } : {}),
                  onChange: (j) => {
                    (E(j.target.files), (j.target.value = ""));
                  },
                }),
              ],
            },
            A,
          ),
        ),
      }),
      p && c.jsx("p", { children: p }),
      z &&
        c.jsx("p", {
          children:
            "僅標記 .tmp、.temp、.part、.crdownload 或 ~$ 開頭的候選檔。可能仍在使用，並非刪除建議。",
        }),
      v &&
        c.jsxs(c.Fragment, {
          children: [
            c.jsxs("p", {
              children: [
                v.items.length,
                " 項 · ",
                (v.total / 1048576).toFixed(2),
                " MB · 最多顯示前 100 項",
              ],
            }),
            v.items
              .slice(0, 100)
              .map((A, _) =>
                c.jsxs(
                  "div",
                  {
                    className: "row",
                    children: [
                      c.jsx("small", { children: A.group }),
                      c.jsx("span", { className: "spacer filename", children: A.name }),
                      c.jsxs("small", { children: [A.size.toLocaleString(), " B"] }),
                    ],
                  },
                  _,
                ),
              ),
          ],
        }),
    ],
  });
}
