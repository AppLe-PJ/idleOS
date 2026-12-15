const sd = { cpu: null, ram: null };
function useMonitor(a) {
  const [i, r] = k.useState(sd);
  return (
    k.useEffect(() => {
      if (!native || a === "gaming") {
        r(sd);
        return;
      }
      let o = !0;
      async function f() {
        const p = await W("metrics").catch(() => sd);
        o && r(p);
      }
      const h = setTimeout(f, 500),
        m = setInterval(f, a === "eco" ? 15e3 : 3e3);
      return () => {
        ((o = !1), clearTimeout(h), clearInterval(m));
      };
    }, [a]),
    i
  );
}
const ho = (a) => (a == null || !Number.isFinite(a) ? "不可用" : Math.round(a) + "%");
