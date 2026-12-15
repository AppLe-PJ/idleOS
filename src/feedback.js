const preferences = {
  appearance: "geometry",
  living: true,
  lightMotion: false,
  scale: 100,
  density: 1,
  hue: 211,
  master: 55,
  effects: 65,
  mute: !1,
  quiet: !1,
  reduced: !1,
  events: !0,
};
let ei = preferences,
  W2,
  jy = -1e3;
function configureAudio(a) {
  ei = a;
}
const $2 = {
  click: [640],
  switch: [490, 690],
  gain: [740, 990],
  upgrade: [523, 659, 784],
  evolve: [392, 523, 659, 784, 1046, 1318],
  research: [659, 987, 1175],
  unlock: [784, 1046, 1568],
  friend: [660, 880, 784],
};
function playCue(a) {
  if (
    !(ei.mute || ei.quiet || !ei.master || !ei.effects || !window.AudioContext) &&
    !(a === "click" && performance.now() - jy < 45)
  ) {
    jy = performance.now();
    try {
      const i = (W2 ??= new AudioContext());
      i.state === "suspended" && i.resume();
      const r = a === "click" || a === "switch",
        o = r ? 0.065 : 0.34;
      $2[a].forEach((f, h) => {
        const m = i.createOscillator(),
          p = i.createGain(),
          g = i.currentTime + h * (r ? 0.04 : 0.08);
        m.frequency.setValueAtTime(f * 1.012, g);
        m.frequency.exponentialRampToValueAtTime(f, g + 0.03);
        if (!r) {
          const body = i.createOscillator(),
            level = i.createGain();
          body.frequency.value = f * 0.501;
          level.gain.value = 0.42;
          body.connect(level).connect(p);
          body.start(g);
          body.stop(g + o + 0.01);
        }
        (p.gain.setValueAtTime(0, g),
          p.gain.linearRampToValueAtTime(
            ((ei.master * ei.effects) / 1e4) * (r ? 0.1 : 0.155),
            g + 0.009,
          ),
          p.gain.exponentialRampToValueAtTime(1e-4, g + o),
          m.connect(p).connect(i.destination),
          m.start(g),
          m.stop(g + o + 0.01));
      });
    } catch {}
  }
}
function feedback(a, i, r) {
  if ((playCue(a), !i)) return;
  if (typeof shareEffect !== "undefined") shareEffect(a, i, r);
  visualCue(a, i, r);
}
function visualCue(a, i, r) {
  const o = document.querySelector('[data-testid="' + i + '"]');
  if (
    o &&
    a === "evolve" &&
    !ei.reduced &&
    !ei.lightMotion &&
    !o.closest(".gaming,.eco") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    for (let k = 0; k < 12; k++) {
      const el = document.createElement("i"),
        angle = (k * Math.PI) / 6;
      el.className = "spark";
      o.append(el);
      const far = "translate(" + Math.cos(angle) * 72 + "px," + Math.sin(angle) * 63 + "px)";
      const anim = el.animate(
        [
          { transform: "scale(0)" },
          { transform: far, opacity: 1, offset: 0.4 },
          { transform: "scale(.1)", opacity: 0 },
        ],
        { duration: 950, delay: k * 14 },
      );
      anim.onfinish = anim.oncancel = () => el.remove();
    }
  }
  if (!o) return;
  const effect = a === "evolve" ? "rebuild" : "flash";
  o.classList.remove("flash", "rebuild");
  if (!ei.reduced) {
    void o.offsetWidth;
    o.classList.add(effect);
    // Release the one-shot animation so the companion can breathe again.
    clearTimeout(o.feedbackTimer);
    o.feedbackTimer = setTimeout(() => o.classList.remove(effect), 1150);
  }
  if (r) {
    const f = document.createElement("span");
    ((f.className = "gainText"),
      (f.textContent = r),
      o.append(f),
      setTimeout(() => f.remove(), 950));
  }
}
function clicks(a) {
  const i = a.target.closest("button");
  i && !i.disabled && playCue(i.role === "switch" ? "switch" : "click");
}
