const branches = [
  "能源工程",
  "運算科技",
  "儲存科技",
  "材料工程",
  "自動化科技",
  "人格科技",
  "系統工程",
  "未知科技",
];
const effectLabels = {
  input: "核心產能 %",
  rate: "運算速率 %",
  charge: "電容容量",
  eff: "每單位能源的運算量 %",
  tap: "手動充能 %",
  stock: "能源容量 %",
  memory: "資料容量 %",
  offline: "離線耐久 %",
  science: "研究速度 %",
  bond: "互動成長",
  yield: "合成產量",
  focus: "專注結晶",
  bonus: "訊號獎勵倍率",
  link: "處理器每級的發電加成 %",
  relay: "核心每級的運算加成 %",
  craft: "每次合成節省的能源",
  cool: "脈衝冷卻縮短秒數",
  time: "增幅持續秒數",
  mass: "單次充放電量",
  study: "每完成一項研究獲得結晶",
  garden: "每朵花發電加成 %",
  power: "重構增益百分點",
  queue: "啟用自動接續研究及多項排程",
  upgrade: "啟用設備自動升級",
  balance: "啟用保留供電的能源平衡器",
  schedule: "啟用生產調度器",
  helper: "小芽可代管設備升級",
  night: "啟用離線調度",
  convert: "解鎖隱藏設備「折射鏡」",
  aura: "解鎖環繞星塵動畫",
  rare: "解鎖稀有訊號「星潮」",
  talk: "解鎖小芽的星空話題",
  autoCraft: "啟用自動合成",
  autoPulse: "啟用自動脈衝",
};
const oldBranches = [0, 1, 2, 1, 2, 6, 0, 0, 0, 0, 1, 3, 3, 3, 2, 6, 6, 5, 4, 4];
techs.forEach((t, id) => Object.assign(t, { id, branch: oldBranches[id], seconds: 0 }));
// Save IDs are permanent. Ordering within a branch defines the primary prerequisite.
function track(branch, root, list) {
  list.forEach(([id, name, effect, amount], i) => {
    techs[id] = {
      id,
      name,
      effect,
      amount: amount ?? 1,
      branch,
      deps: [i ? list[i - 1][0] : root],
      cost: Math.round(100 + balance.dataScale * i ** 2),
      seconds: Math.round(balance.firstSeconds + balance.researchSeconds * i ** 1.55),
      detail:
        effect === "bond"
          ? "有效互動成長 +" + amount / 10 + "，受每日上限限制"
          : effectLabels[effect] + (amount ? " +" + amount : ""),
    };
  });
}
track(0, 0, [
  [20, "薄膜光伏", "input", 12],
  [21, "介質分層", "charge", 300],
  [22, "感應整流", "tap", 35],
  [23, "低阻匯流", "input", 16],
  [24, "熱交換", "link", 0.4],
  [25, "高壓儲能", "stock", 25],
  [26, "恆溫增幅", "time", 20],
  [27, "微型渦輪", "input", 20],
  [28, "壓電回授", "tap", 60],
  [29, "超導環", "charge", 900],
  [30, "晶格耦合", "link", 0.6],
  [31, "雙相激發", "time", 30],
  [32, "電漿轉子", "input", 30],
  [33, "軌道匯流", "charge", 1800],
  [34, "人造恆星", "input", 50],
]);
track(1, 1, [
  [35, "向量預取", "rate", 10],
  [36, "指令融合", "eff", 8],
  [37, "時鐘同步", "relay", 0.3],
  [38, "分散編譯", "science", 3],
  [39, "並行通道", "rate", 12],
  [40, "快取命中", "eff", 10],
  [41, "亂序執行", "rate", 15],
  [42, "協定壓縮", "memory", 20],
  [43, "類神經網路", "science", 4],
  [44, "共享電路", "relay", 0.4],
  [45, "推測執行", "rate", 20],
  [46, "三值運算", "eff", 15],
  [47, "深度預測", "science", 4],
  [48, "光子匯流", "rate", 25],
  [49, "聯合時脈", "relay", 0.7],
  [50, "量子邏輯", "eff", 20],
  [51, "無窮陣列", "rate", 45],
]);
track(2, 2, [
  [52, "磁域排列", "memory", 25],
  [53, "穩壓槽", "stock", 30],
  [54, "休眠映像", "offline", 20],
  [55, "分頁壓縮", "memory", 40],
  [56, "多層電極", "stock", 35],
  [57, "記憶合金", "charge", 600],
  [58, "非揮發儲存", "offline", 35],
  [59, "分散卷宗", "memory", 60],
  [60, "時間膠囊", "offline", 50],
  [61, "遠端蓄能", "stock", 60],
  [62, "全像記憶", "memory", 80],
  [63, "真空密封", "stock", 90],
]);
track(3, 11, [
  [64, "微粒篩選", "craft", 3],
  [65, "種晶培養", "yield", 1],
  [66, "熱熔釋能", "mass", 100],
  [67, "奈米濾膜", "craft", 5],
  [68, "晶體栽培", "garden", 0.5],
  [69, "相分離", "yield", 1],
  [70, "實驗副產物", "study", 1],
  [71, "低溫燒結", "craft", 6],
  [72, "光合觸媒", "garden", 1],
  [73, "精密注入", "mass", 300],
  [74, "多晶分裂", "yield", 2],
  [75, "零損鑄造", "craft", 10],
]);
track(4, 0, [
  [76, "排程佇列", "queue"],
  [77, "智慧升級", "upgrade"],
  [78, "供需調節", "balance"],
  [79, "負載調度", "schedule"],
  [80, "離線託管", "night"],
  [81, "循環合成", "autoCraft"],
  [82, "定時脈衝", "autoPulse"],
  [83, "並行調研", "science", 4],
  [84, "節拍校準", "cool", 5],
  [85, "休眠中繼", "offline", 30],
  [86, "分流閘門", "mass", 500],
  [87, "脈衝同步", "cool", 10],
  [88, "預測調度", "science", 5],
]);
track(5, 0, [
  [89, "情緒辨識", "bond", 1],
  [90, "觀星日誌", "talk"],
  [91, "夥伴授權", "helper"],
  [92, "專注陪伴", "focus", 1],
  [93, "植物共鳴", "garden", 0.6],
  [94, "共感連線", "bond", 2],
  [95, "自然律動", "time", 15],
  [96, "禮物包裝", "bonus", 1],
  [97, "冥想空間", "focus", 2],
  [98, "記憶花園", "garden", 0.8],
  [99, "深層共感", "bond", 3],
  [100, "靈感採集", "study", 2],
  [101, "星光環繞", "aura"],
  [102, "心流同步", "science", 6],
]);
track(6, 0, [
  [103, "節能架構", "offline", 25],
  [104, "微核優化", "eff", 5],
  [105, "總線加速", "rate", 8],
  [106, "熱插拔", "cool", 5],
  [107, "分時復原", "offline", 45],
  [108, "全域同步", "science", 3],
  [109, "重構核心", "power", 3],
]);
track(7, 91, [
  [110, "失落訊號", "rare"],
  [111, "鏡面世界", "convert"],
  [112, "深空回聲", "bonus", 2],
  [113, "藍移", "link", 1],
  [114, "事件視界", "offline", 70],
  [115, "光錐", "relay", 1],
  [116, "暗物質", "yield", 3],
  [117, "潮汐鎖定", "cool", 5],
  [118, "奇點引力", "power", 5],
  [119, "宇宙種子", "garden", 2],
]);
for (const [id, dep] of [
  [26, 8],
  [37, 20],
  [42, 2],
  [58, 4],
  [66, 7],
  [81, 11],
  [82, 5],
  [87, 19],
  [92, 15],
  [109, 76],
  [110, 16],
  [111, 11],
])
  techs[id].deps.push(dep);
const techCache = new WeakMap();
function modifiers(ids) {
  if (techCache.has(ids)) return techCache.get(ids);
  const m = Object.fromEntries(Object.keys(effectLabels).map((k) => [k, 0]));
  for (const id of ids) {
    const t = techs[id];
    if (t?.effect) m[t.effect] += t.amount;
  }
  techCache.set(ids, m);
  return m;
}
