/**
 * Отсечки сохранённой истории. Старые точки до reset_from не рисуем
 * и не возвращаем при синке в public/data/history.json.
 */

export const PAPER_BLOCK2_SERIES_KEY = "three_robots_okx_nasdaq_1h::paper_block2";

export const V6B1_SERIES_KEY = "v6b1::v6b1";
export const V6B1_RESET_FROM = "2026-10-15T17:27:12Z";
export const V6B1_RESET_EQUITY = 10000;
export const V6B1_RESET_LINE =
  "Счёт обнулён 15.10 после исправления, история копится.";

/** Индекс богатства ~2,44 до перевода книги в рубли. Первая рублёвая точка ≈ 300 000. */
export const RATE_CYCLE_SERIES_KEY = "rf_bonds_rate_cycle::rf_bonds_rate_cycle";
export const RATE_CYCLE_RESET_FROM = "2026-10-10T08:13:19Z";
export const RATE_CYCLE_RESET_EQUITY = 300000;
export const RATE_CYCLE_RESET_LINE =
  "Индексная точка до перевода книги в рубли скрыта; дальше учёт в рублях.";

/**
 * Who-Pays RU_EQ / FORTS fix1: owner reset 2026-11-30, книга с 1 000 000 ₽.
 * Cutoff after the last old 2.0M / 1.5M killcheck print (2026-11-30T09:34:04Z).
 * Do not backdate the seed to Sep 19.
 */
export const WHO_PAYS_RU_EQ_SERIES_KEY = "who_pays::paper_ru_eq";
export const WHO_PAYS_FORTS_SERIES_KEY = "who_pays::paper_forts";
export const WHO_PAYS_FIX1_RESET_FROM = "2026-11-30T09:38:00Z";
export const WHO_PAYS_FIX1_RESET_EQUITY = 1_000_000;
export const WHO_PAYS_FIX1_RESET_LINE =
  "Счёт обнулён 30.11 (fix1), история с 1 000 000 ₽.";

/**
 * Who-Pays CRYPTO_PERP fix1: owner reset 2026-11-30, книга с 10 000 USDT.
 * Cutoff after the last old 15 000 print (2026-11-30T11:56:57.655043Z)
 * and at/before the first host 10 000 print (2026-11-30T12:10:27.336777Z).
 * Do not backdate the seed to Sep 19. Do not keep today's 15 000 tail.
 */
export const WHO_PAYS_CRYPTO_PERP_SERIES_KEY = "who_pays::paper_crypto_perp";
export const WHO_PAYS_PERP_FIX1_RESET_FROM = "2026-11-30T12:10:00Z";
export const WHO_PAYS_PERP_FIX1_RESET_EQUITY = 10_000;
export const WHO_PAYS_PERP_FIX1_RESET_LINE =
  "Счёт обнулён 30.11 (fix1), история с 10 000 USDT.";

/**
 * Десятка Earn paper: owner seed reset 2026-12-02 after auditor CODE_GO
 * paper tip 21fcf523 (cash/restore, paper only). Cutoff after the last old
 * 8878.9825 print (2026-12-02T03:05:01Z) and before the first host 10000
 * print (2026-12-02T07:16:06Z). Do not backdate to 00:00:00Z — that would
 * keep today's 01:10Z–03:05Z tail at 8878.9825.
 */
export const DESYATKA_EARN_SERIES_KEY = "desyatka_earn_paper::desyatka_earn_paper";
export const DESYATKA_EARN_RESET_FROM = "2026-12-02T07:15:00Z";
export const DESYATKA_EARN_RESET_EQUITY = 10_000;
export const DESYATKA_EARN_RESET_LINE =
  "Счёт обнулён 02.12, история с 10 000 USD.";

export const HISTORY_RESETS = {
  [V6B1_SERIES_KEY]: {
    resetFrom: V6B1_RESET_FROM,
    seedPoint: { t: V6B1_RESET_FROM, equity: V6B1_RESET_EQUITY },
    caption: V6B1_RESET_LINE,
  },
  [RATE_CYCLE_SERIES_KEY]: {
    resetFrom: RATE_CYCLE_RESET_FROM,
    seedPoint: { t: RATE_CYCLE_RESET_FROM, equity: RATE_CYCLE_RESET_EQUITY },
    caption: RATE_CYCLE_RESET_LINE,
  },
  [WHO_PAYS_RU_EQ_SERIES_KEY]: {
    resetFrom: WHO_PAYS_FIX1_RESET_FROM,
    seedPoint: { t: WHO_PAYS_FIX1_RESET_FROM, equity: WHO_PAYS_FIX1_RESET_EQUITY },
    caption: WHO_PAYS_FIX1_RESET_LINE,
    clampStaleEquity: true,
    currency: "RUB",
  },
  [WHO_PAYS_FORTS_SERIES_KEY]: {
    resetFrom: WHO_PAYS_FIX1_RESET_FROM,
    seedPoint: { t: WHO_PAYS_FIX1_RESET_FROM, equity: WHO_PAYS_FIX1_RESET_EQUITY },
    caption: WHO_PAYS_FIX1_RESET_LINE,
    clampStaleEquity: true,
    currency: "RUB",
  },
  [WHO_PAYS_CRYPTO_PERP_SERIES_KEY]: {
    resetFrom: WHO_PAYS_PERP_FIX1_RESET_FROM,
    seedPoint: { t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: WHO_PAYS_PERP_FIX1_RESET_EQUITY },
    caption: WHO_PAYS_PERP_FIX1_RESET_LINE,
    clampStaleEquity: true,
    currency: "USDT",
  },
  [DESYATKA_EARN_SERIES_KEY]: {
    resetFrom: DESYATKA_EARN_RESET_FROM,
    seedPoint: { t: DESYATKA_EARN_RESET_FROM, equity: DESYATKA_EARN_RESET_EQUITY },
    caption: DESYATKA_EARN_RESET_LINE,
    clampStaleEquity: true,
    currency: "USD",
  },
};

export function seriesKey(account) {
  if (!account) return "";
  return `${account.bot_id}::${account.account_id}`;
}

export function pointTimeMs(t) {
  if (t == null || t === "") return null;
  if (typeof t === "number") {
    const ms = t > 1e12 ? t : t * 1000;
    return Number.isFinite(ms) ? ms : null;
  }
  const s = String(t);
  const ms = Date.parse(s.length === 10 ? `${s}T00:00:00Z` : s);
  return Number.isNaN(ms) ? null : ms;
}

export function isBeforeReset(t, resetFrom) {
  const a = pointTimeMs(t);
  const b = pointTimeMs(resetFrom);
  if (a == null || b == null) return false;
  return a < b;
}

export function filterResetPoints(key, points, { ensureSeed = false } = {}) {
  const spec = HISTORY_RESETS[key];
  if (!spec) return Array.isArray(points) ? points : [];
  const kept = (points || []).filter((p) => {
    if (!p) return false;
    const t = p.t ?? p.time;
    return !isBeforeReset(t, spec.resetFrom);
  });
  if (!kept.length && ensureSeed) return [{ ...spec.seedPoint }];
  return kept;
}

/** Чистит hist.series на месте. Возвращает сводку по затронутым ключам. */
export function applyHistoryResets(hist) {
  const report = [];
  if (!hist?.series) return report;
  for (const [key, spec] of Object.entries(HISTORY_RESETS)) {
    const series = hist.series[key];
    if (!series) {
      const row = {
        bot_id: key.split("::")[0],
        account_id: key.split("::")[1],
        points: [{ ...spec.seedPoint }],
      };
      if (spec.clampStaleEquity && spec.seedPoint?.equity != null) {
        row.seed = spec.seedPoint.equity;
        if (spec.currency) row.currency = spec.currency;
      }
      hist.series[key] = row;
      report.push({ key, removed: 0, kept: 1, seeded: true });
      continue;
    }
    const before = Array.isArray(series.points) ? series.points.length : 0;
    series.points = filterResetPoints(key, series.points, { ensureSeed: true });
    if (spec.clampStaleEquity && spec.seedPoint?.equity != null) {
      series.seed = spec.seedPoint.equity;
    }
    report.push({
      key,
      removed: Math.max(0, before - series.points.length),
      kept: series.points.length,
      seeded: before === 0 || (before > 0 && series.points.length === 1 && before !== 1),
    });
  }
  return report;
}

/**
 * Stale pre-reset latest rows: force seed/base from HISTORY_RESETS and drop old equity.
 * Post-reset prints (updated_utc ≥ resetFrom) keep live equity; seed stays the reset book.
 */
export function applyFeedResets(latest) {
  if (!Array.isArray(latest?.accounts)) return latest;
  for (const a of latest.accounts) {
    if (!a || typeof a !== "object") continue;
    const key = seriesKey(a);
    const spec = HISTORY_RESETS[key];
    if (!spec?.clampStaleEquity || spec.seedPoint?.equity == null) continue;
    const book = spec.seedPoint.equity;
    a.seed = String(book);
    const ts = a.updated_utc || latest.generated_at;
    if (!ts || !isBeforeReset(ts, spec.resetFrom)) continue;
    a.equity = String(book);
    a.updated_utc = spec.resetFrom;
    a.positions = [];
    if (Array.isArray(a.equity_curve)) {
      a.equity_curve = [{ t: spec.resetFrom, equity: String(book) }];
    }
  }
  return latest;
}

export function shouldAppendHistoryPoint(key, ts) {
  const spec = HISTORY_RESETS[key];
  if (!spec) return true;
  return !isBeforeReset(ts, spec.resetFrom);
}

export function historyResetLine(account, historyPoints) {
  const key = seriesKey(account);
  const spec = HISTORY_RESETS[key];
  if (!spec) return "";
  const pts = filterResetPoints(key, historyPoints || []);
  const days = new Set();
  for (const p of pts) {
    const t = p?.t ?? p?.time;
    if (!t) continue;
    days.add(String(t).slice(0, 10));
  }
  if (days.size > 1) return "";
  return spec.caption || V6B1_RESET_LINE;
}

export function robot2ResetLine() {
  return "";
}
