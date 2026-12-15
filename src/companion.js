function mood(a) {
  return a.timer.end
    ? "focused"
    : stats(a).input
      ? a.boostUntil > a.at
        ? "happy"
        : "idle"
      : "sleepy";
}
function advice(a) {
  const i = stats(a);
  if (a.paused || !a.mix) return "處理器休息中，能源會先存起來。";
  if (!i.input || !i.rate) return "線路斷開了，去看看連接設定吧！";
  if (a.timer.end) return "我會安靜陪你，專心做眼前的事吧。";
  if (a.energy >= i.energyCap || a.data >= i.dataCap) return "倉庫滿了，要不要擴充空間？";
  if (a.energy < 1 && i.output < i.rate) return "能源不太夠，先升級核心吧！";
  if (a.job)
    return (
      "正在研究「" +
      techs[a.job.id].name +
      "」，還要 " +
      Math.ceil((a.job.end - a.at) / 60000) +
      " 分。"
    );
  const r = techs.findIndex((o, f) => available(a, f) && a.data >= techs[f].cost);
  return r >= 0 ? "可以研究「" + techs[r].name + "」了！" : "今天也一起，慢慢累積能量吧！";
}
function reply(a, i) {
  if (i.tech.includes(90) && /星|宇宙/.test(a))
    return i.rareCount
      ? "一起看過 " + i.rareCount + " 次星潮了！"
      : "研究失落訊號，就能一起守候星潮。";
  return /花|結晶/.test(a)
    ? "我們已經種了 " + i.blooms + " 朵花，還有 " + i.crystals + " 顆結晶。"
    : /長大|成長/.test(a)
      ? "我的成長值是 " + i.bond + "，一起種花會長得更快！"
      : /能源|電力|發電/.test(a)
        ? "目前有 " + fmt(i.energy) + " 能源，每秒發電 " + stats(i).input + "。"
        : /資料|運算/.test(a)
          ? "每秒產出 " + stats(i).output + " 資料，記得留點空間。"
          : /專注|時間|番茄/.test(a)
            ? "完成 " + i.timer.done + " 回專注了，別忘了伸個懶腰。"
            : /辛苦|累|疲|難過/.test(a)
              ? "先休息一下吧，我來幫你守著。"
              : /你好|嗨|早安|hi|hello/i.test(a)
                ? "嗨，我是小芽。可以問我下一步喔！"
                : /晚安|睡/.test(a)
                  ? "晚安，明天見！記得先清出倉庫。"
                  : advice(i);
}
