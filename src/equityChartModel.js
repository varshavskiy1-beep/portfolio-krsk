import {
  cnyMomHistoryPoints,
  cnyMomStoredPoints,
  isCnyJournalStoredSeries,
} from "./cnyMomCard.js";
import { cnyChartUnix, cnyFullHistoryPoints, cnyPointsHaveMixedClocks } from "./cnyPrefix.js";
import { ethOkxHistoryPoints } from "./ethOkxCard.js";
import { PCT_BASE_FROM_FIRST_POINT } from "./feedValidate.js";
import { filterResetPoints, seriesKey } from "./historyReset.js";
import { moexCryptoWaveHistoryPoints } from "./moexCryptoWaveCard.js";
import { moexMulti360HistoryPoints } from "./moexMulti360Card.js";
import { officeSignalsHistoryPoints } from "./officeSignalsComonCnyCard.js";
import { rateCycleHistoryPoints } from "./rateCycleCard.js";
import {
  hasAccountData,
  isCnyMomH360,
  isEthOkxMoex,
  isMoexCryptoWave,
  isMoexMulti360,
  isOfficeSignalsComonCny,
  isRfBondsRateCycle,
} from "./strategyMeta.js";

/**
 * Цвет графика = знак PnL от начального капитала (поле JSON `seed`).
 * Ряд — только фактические наблюдения; синтетическую точку за сутки до
 * первой не добавляем. Начальный капитал — горизонтальная справочная линия.
 * Одна точка рисуется маркером. Ось Y обязана включать уровень seed (в % — 0%).
 */

export const CHART_POS = {
  lineColor: "#1f7a4c",
  topColor: "rgba(31, 122, 76, 0.28)",
  bottomColor: "rgba(31, 122, 76, 0.02)",
  priceLineColor: "#1f7a4c",
};

export const CHART_NEG = {
  lineColor: "#a33",
  topColor: "rgba(170, 51, 51, 0.25)",
  bottomColor: "rgba(170, 51, 51, 0.02)",
  priceLineColor: "#a33",
};

export const DAY_SEC = 24 * 3600;

/**
 * Минимальный шаг между точками на оси времени, px.
 * В lightweight-charts по умолчанию 0,5 px: ряд из ~2800 точек (замер раз в 15 мин
 * за месяц) не помещается в карточку, и «Всё» показывает только последние дни.
 * С таким шагом в окно шириной 200 px влезает до 200 000 точек.
 */
export const TIME_SCALE_MIN_BAR_SPACING = 0.001;

/** Влезает ли весь ряд в ширину графика при заданном минимальном шаге. */
export function seriesFitsWidth(pointCount, widthPx, minBarSpacing = TIME_SCALE_MIN_BAR_SPACING) {
  if (!(pointCount > 1)) return true;
  if (!(widthPx > 0)) return false;
  return (pointCount - 1) * minBarSpacing <= widthPx;
}
export const RANGE_1M_SEC = 30 * DAY_SEC;

export function toUnix(t) {
  const ms = Date.parse(t);
  return Number.isNaN(ms) ? null : Math.floor(ms / 1000);
}

export function parseSeed(seed) {
  const seedN = seed == null || seed === "" ? NaN : Number(seed);
  return Number.isFinite(seedN) ? seedN : null;
}

/** В ленте нет поля seed (пустое / отсутствует) — не путать с seed=0. */
export function feedSeedMissing(account) {
  const s = account?.seed;
  return s == null || s === "";
}

/** Точка уже равна начальному капиталу — вторую на этом уровне не клеим. */
export function isAlreadySeed(equity, seedN) {
  if (!Number.isFinite(seedN) || !Number.isFinite(equity)) return false;
  return Math.abs(equity - seedN) <= Math.max(1e-6, Math.abs(seedN) * 1e-9);
}

function parsePoint(p, timeFn = toUnix) {
  const time = timeFn(p?.t);
  if (time == null) return null;
  const raw = p?.equity;
  if (typeof raw !== "number" && typeof raw !== "string") return null;
  if (typeof raw === "string" && raw.trim() === "") return null;
  const eq = Number(raw);
  if (!Number.isFinite(eq)) return null;
  return { time, eq };
}

export function normalizePoints(points) {
  const timeFn = cnyPointsHaveMixedClocks(points) ? cnyChartUnix : toUnix;
  const raw = [];
  for (const p of points || []) {
    const row = parsePoint(p, timeFn);
    if (row) raw.push(row);
  }
  raw.sort((a, b) => a.time - b.time);
  const dedup = [];
  for (const row of raw) {
    if (dedup.length && dedup[dedup.length - 1].time === row.time) dedup[dedup.length - 1] = row;
    else dedup.push(row);
  }
  return dedup;
}

function pointEquity(p) {
  if (p == null) return null;
  if (typeof p === "number" || typeof p === "string") {
    const n = Number(p);
    return Number.isFinite(n) ? n : null;
  }
  const v = p.equity ?? p.value;
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Текущая эквити: скаляр `equity` или последняя точка ряда. */
export function lastEquityValue(account) {
  if (!account) return null;
  const eq = account.equity;
  if (Array.isArray(eq)) {
    for (let i = eq.length - 1; i >= 0; i--) {
      const v = pointEquity(eq[i]);
      if (v != null) return v;
    }
    return null;
  }
  return pointEquity(eq);
}

/**
 * Кривая для карточки: ряд в поле `equity`, иначе equity_curve,
 * иначе history.series[bot::account], иначе одна точка из скаляра.
 * error + пустой ряд → [] (не рисуем нулевую линию).
 * Теневые поля sit / earn_boxx / qqq_x14 / qqq / spy / nav_model / nav_lqdt на линию не идут.
 */
export function resolveEquityPoints(account, history) {
  if (isRfBondsRateCycle(account)) return rateCycleHistoryPoints(account);
  if (isCnyMomH360(account)) {
    const full = cnyFullHistoryPoints(account, history);
    if (full) return full;
    const key = `${account.bot_id}::${account.account_id}`;
    if (isCnyJournalStoredSeries(history?.series?.[key])) {
      return cnyMomStoredPoints(account, history);
    }
    return mergeStoredAndFeedHistory(cnyMomStoredPoints(account, history), cnyMomHistoryPoints(account));
  }
  if (isEthOkxMoex(account)) return ethOkxHistoryPoints(account);
  if (isOfficeSignalsComonCny(account)) return officeSignalsHistoryPoints(account);
  if (isMoexMulti360(account)) return moexMulti360HistoryPoints(account, history);
  if (isMoexCryptoWave(account)) return moexCryptoWaveHistoryPoints(account, history);
  if (!hasAccountData(account)) return [];
  let points = [];
  if (Array.isArray(account.equity) && account.equity.length) {
    points = account.equity;
  } else if (Array.isArray(account.equity_curve) && account.equity_curve.length) {
    points = account.equity_curve;
  } else {
    const key = `${account.bot_id}::${account.account_id}`;
    const hist = history?.series?.[key]?.points || [];
    if (hist.length) points = hist;
    else {
      const v = lastEquityValue(account);
      const t = account.updated_utc || account.as_of;
      if (v != null && t) points = [{ t, equity: v }];
    }
  }
  return filterResetPoints(seriesKey(account), points);
}

function pointMs(p) {
  const t = p?.t ?? p?.time;
  if (t == null || t === "") return null;
  const s = String(t);
  const ms = Date.parse(s.length === 10 ? `${s}T00:00:00Z` : s);
  return Number.isNaN(ms) ? null : ms;
}

function isDateOnly(p) {
  const t = p?.t ?? p?.time;
  return typeof t === "string" && t.length === 10;
}

/**
 * Накопленный ряд history.json + точки поля history из снимка.
 * Совпадающее время — одна точка (берём точку снимка). Точка снимка с одной датой
 * без часа не клеится, если в history.json уже есть точки за этот день или позже:
 * иначе дневная метка встала бы на полночь с вечерним значением.
 * Результат отсортирован по времени. Новых значений не придумываем.
 */
export function mergeStoredAndFeedHistory(stored, feed) {
  const byMs = new Map();
  let lastStoredMs = null;
  for (const p of stored || []) {
    const ms = pointMs(p);
    if (ms == null) continue;
    byMs.set(ms, p);
    if (lastStoredMs == null || ms > lastStoredMs) lastStoredMs = ms;
  }
  const lastStoredDay = lastStoredMs == null ? null : new Date(lastStoredMs).toISOString().slice(0, 10);
  for (const p of feed || []) {
    const ms = pointMs(p);
    if (ms == null) continue;
    if (isDateOnly(p) && lastStoredDay != null && String(p.t ?? p.time) <= lastStoredDay) continue;
    byMs.set(ms, p);
  }
  return [...byMs.entries()].sort((a, b) => a[0] - b[0]).map(([, p]) => p);
}

/** В режиме «В %» нужна строго положительная база. */
export function pctModeUnavailable(seed, mode) {
  if (mode !== "pct") return false;
  const seedN = parseSeed(seed);
  return !(seedN > 0);
}

/**
 * База для «В %»: seed из ленты, если поле есть (включая 0 / не число → P03);
 * иначе initial_equity ряда бэктеста, если > 0 (без подписи);
 * иначе первая реальная точка истории, если > 0 (с серой подписью).
 * Синтетическую точку и сдвиг на день не добавляем.
 */
export function resolveChartBase(account, points, backtests) {
  if (!feedSeedMissing(account)) {
    const seedN = parseSeed(account.seed);
    return { base: seedN != null && seedN > 0 ? seedN : null, caption: null };
  }
  const initial = parseSeed(backtests?.series?.[seriesKey(account)]?.initial_equity);
  if (initial != null && initial > 0) {
    return { base: initial, caption: null };
  }
  const first = normalizePoints(points)[0];
  if (first && first.eq > 0) {
    return { base: first.eq, caption: PCT_BASE_FROM_FIRST_POINT };
  }
  return { base: null, caption: null };
}

/** Горизонтальная справочная линия начального капитала, без выдуманной даты. */
export function seedPriceLineSpec(seed, mode) {
  const price = seedAxisValue(seed, mode);
  if (price == null) return null;
  return { price, title: "начальный капитал" };
}

/** Уровень начального капитала на оси: 0% или сумма seed. */
export function seedAxisValue(seed, mode) {
  const seedN = parseSeed(seed);
  if (seedN == null) return null;
  return mode === "pct" ? 0 : seedN;
}

function padFlatRange(minValue, maxValue, mode) {
  if (minValue !== maxValue) return { minValue, maxValue };
  const pad = mode === "pct" ? 1 : Math.max(Math.abs(minValue) * 0.01, 1);
  return { minValue: minValue - pad, maxValue: maxValue + pad };
}

/** Ось Y всегда захватывает начальный капитал, не только пик окна. */
export function expandPriceRange(range, seed, mode) {
  if (!range || !Number.isFinite(range.minValue) || !Number.isFinite(range.maxValue)) return range;
  const anchor = seedAxisValue(seed, mode);
  let minValue = range.minValue;
  let maxValue = range.maxValue;
  if (anchor != null) {
    minValue = Math.min(minValue, anchor);
    maxValue = Math.max(maxValue, anchor);
  }
  return padFlatRange(minValue, maxValue, mode);
}

export function priceRangeIncludingSeed(series, seed, mode) {
  const vals = (series || []).map((p) => p.value).filter((v) => Number.isFinite(v));
  if (!vals.length) {
    const anchor = seedAxisValue(seed, mode);
    if (anchor == null) return null;
    return padFlatRange(anchor, anchor, mode);
  }
  return expandPriceRange(
    { minValue: Math.min(...vals), maxValue: Math.max(...vals) },
    seed,
    mode,
  );
}

/** Подпись оси в режиме «В %»: русская запятая, без слова seed. */
export function formatChartPctLabel(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return "";
  try {
    const txt = new Intl.NumberFormat("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
    return `${n >= 0 ? "+" : ""}${txt}%`;
  } catch {
    const abs = Math.abs(n).toFixed(2).replace(".", ",");
    const sign = n > 0 ? "+" : n < 0 ? "−" : "";
    return `${sign}${abs}%`;
  }
}

export function buildSeries(points, seed, mode) {
  if (pctModeUnavailable(seed, mode)) return [];
  const seedN = parseSeed(seed);
  const dedup = normalizePoints(points);
  if (!dedup.length) return [];
  return dedup.map(({ time, eq }) => ({
    time,
    value: mode === "pct" ? ((eq - seedN) / seedN) * 100 : eq,
  }));
}

/**
 * По умолчанию период «Всё»: доходность за всё время видна сразу.
 * Кнопки 1Д/1Н/1М/1Г остаются. Ручной выбор после v2 читает chartPrefs.
 */
export function defaultChartRange(series) {
  if (!series || series.length < 2) return "all";
  return "all";
}

/**
 * @param {{ value: number }[]} series — уже через buildSeries
 * @param {number|string|null|undefined} seed
 * @param {"pct"|"money"} mode
 * @returns {boolean} true → зелёный (текущая эквити ≥ seed)
 */
export function isChartUpVsSeed(series, seed, mode) {
  if (!series.length) return true;
  const last = series[series.length - 1].value;
  if (!Number.isFinite(last)) return true;
  if (mode === "pct") return last >= 0;
  const seedN = parseSeed(seed);
  if (seedN != null) return last >= seedN;
  return last >= series[0].value;
}

export function chartSeriesColors(up) {
  return up ? CHART_POS : CHART_NEG;
}
