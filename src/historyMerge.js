/**
 * Слияние снимка ленты в history.json (без файлов и сети — для sync-equity и тестов).
 * Счёт с непустым equity_curve: ряд ключа заменяется этой кривой целиком
 * (капитал — число). ETH по сигналу OKX — так же, если history пришёл с часами.
 * Юань 360 при history_mode=replace / generation=cny-journal-capital-v1 —
 * канон journal.capital заменяет хвост; валидный prefix с 12 Oct 300000
 * (198 точек, cutoff 2026-10-23T06:21:01Z) сохраняется и не срезается
 * повторным sync. Неизвестный будущий generation v1 prefix не наследует.
 * Остальные счета только дописываются.
 * Снятый / исчезнувший из ленты account_id не держим в series и не создаём заново.
 */
import { canonicalCurrency } from "./cashCurrency.js";
import {
  CNY_JOURNAL_CAPITAL_GENERATION,
  isCnyJournalReplaceSignal,
  isCnyJournalStoredSeries,
  isStaleBundledCnyAccount,
} from "./cnyMomCard.js";
import {
  CNY_BOOK_PREFIX_GENERATION,
  CNY_PREFIX_EXCLUDE_FROM,
  CNY_PREFIX_SCHEMA,
  cnyPrefixCompatibleGeneration,
  cnyPublisherPoints,
} from "./cnyPrefix.js";
import { equityCurvePoints, hasEquityCurve } from "./equityCurve.js";
import { ethOkxTimedSeries } from "./ethOkxCard.js";
import { applyHistoryResets, filterResetPoints, shouldAppendHistoryPoint } from "./historyReset.js";
import {
  dropOrphanHistorySeries,
  dropHiddenFeedRows,
  isDroppedEquitySeries,
  sanitizeCabinetSnapshot,
} from "./equitySanitize.js";
import { capHistoryPoints } from "./historyStore.js";
import { isHiddenPortalAccount } from "./strategyMeta.js";

export { dropHiddenFeedRows, dropOrphanHistorySeries, isDroppedEquitySeries, sanitizeCabinetSnapshot };

function keyOf(a) {
  return `${a.bot_id}::${a.account_id}`;
}

export function mergeLatestIntoHistory(hist, latest) {
  const gen = latest.generated_at || new Date().toISOString();
  hist.updated_at = gen;
  // v6b1 reset_from 2026-10-15T17:27:12Z;
  // rf_bonds_rate_cycle reset_from 2026-10-10T08:13:19Z (drop wealth-index 2.44).
  // who_pays paper_ru_eq / paper_forts fix1 reset_from 2026-11-30T09:38:00Z (drop 2.0M / 1.5M).
  // who_pays paper_crypto_perp fix1 reset_from 2026-11-30T12:10:00Z (drop 15k / killcheck).
  // desyatka_earn_paper reset_from 2026-12-02T07:15:00Z (drop 8878.9825 tail / CODE_GO 21fcf523).
  // Drop the old books even if this history.json (or a merge with master) still has them.
  applyHistoryResets(hist);
  for (const a of latest.accounts || []) {
    if (isHiddenPortalAccount(a)) continue;
    const k = keyOf(a);
    if (isStaleBundledCnyAccount(a)) continue;
    if (isCnyJournalReplaceSignal(a)) {
      const prev = hist.series[k] || {};
      const curve = cnyPublisherPoints(a, prev.points);
      // Пустой journal не затирает валидный ряд (ни journal v1, ни prefix).
      if (!curve) continue;
      const compatible = cnyPrefixCompatibleGeneration(a.generation || prev.generation);
      const next = {
        ...prev,
        bot_id: a.bot_id,
        account_id: a.account_id,
        currency: canonicalCurrency(a),
        seed: a.seed == null || a.seed === "" ? prev.seed ?? null : Number(a.seed),
        generation: compatible
          ? CNY_JOURNAL_CAPITAL_GENERATION
          : String(a.generation || prev.generation || "").trim(),
        history_mode: "replace",
        points: capHistoryPoints(filterResetPoints(k, curve)),
      };
      if (compatible) {
        next.prefix_generation = CNY_BOOK_PREFIX_GENERATION;
        next.prefix_schema = CNY_PREFIX_SCHEMA;
        next.prefix_exclude_from = CNY_PREFIX_EXCLUDE_FROM;
      } else {
        delete next.prefix_generation;
        delete next.prefix_schema;
        delete next.prefix_exclude_from;
      }
      hist.series[k] = next;
      continue;
    }
    if (isCnyJournalStoredSeries(hist.series[k])) continue;
    // ETH по сигналу OKX: ряд с часами (equity_curve или history с UTC) заменяет ключ так же.
    const timedEth = ethOkxTimedSeries(a);
    if (hasEquityCurve(a) || timedEth.length) {
      const curve = timedEth.length ? timedEth : equityCurvePoints(a);
      if (curve.length) {
        const prev = hist.series[k] || {};
        hist.series[k] = {
          ...prev,
          bot_id: a.bot_id,
          account_id: a.account_id,
          currency: canonicalCurrency(a),
          seed: a.seed == null || a.seed === "" ? prev.seed ?? null : Number(a.seed),
          points: capHistoryPoints(filterResetPoints(k, curve)),
        };
        continue;
      }
    }
    const eq = a.equity == null || a.equity === "" ? null : Number(a.equity);
    const ts = a.updated_utc || gen;
    const currency = canonicalCurrency(a);
    if (!shouldAppendHistoryPoint(k, ts)) continue;
    if (!hist.series[k]) {
      hist.series[k] = {
        bot_id: a.bot_id,
        account_id: a.account_id,
        currency,
        seed: a.seed == null || a.seed === "" ? null : Number(a.seed),
        points: [],
      };
    }
    const s = hist.series[k];
    if (a.seed != null && a.seed !== "") s.seed = Number(a.seed);
    s.currency = currency;
    if (eq == null || Number.isNaN(eq)) continue;
    const pts = s.points;
    const last = pts[pts.length - 1];
    // skip duplicate identical consecutive points (same minute + same equity)
    if (last && last.t === ts && Math.abs(last.equity - eq) < 1e-9) continue;
    // if last point same second window within 50s and same equity — skip
    if (last && Math.abs(last.equity - eq) < 1e-9) {
      const t0 = Date.parse(last.t);
      const t1 = Date.parse(ts);
      if (!Number.isNaN(t0) && !Number.isNaN(t1) && Math.abs(t1 - t0) < 50_000) continue;
    }
    pts.push({ t: ts, equity: eq });
    s.points = capHistoryPoints(pts);
  }
  applyHistoryResets(hist);
  dropOrphanHistorySeries(hist, latest);
  return hist;
}
