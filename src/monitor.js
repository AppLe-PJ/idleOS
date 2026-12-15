const sd = { cpu: null, ram: null };
const ho = (a) => (a == null || !Number.isFinite(a) ? "不可用" : Math.round(a) + "%");
