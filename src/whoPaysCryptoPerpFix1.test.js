/**
 * Who-Pays paper_crypto_perp fix1 (2026-11-30):
 * drop the old ~15 000 USDT book (killcheck + today's 15k tail) and start from
 * 10 000 USDT. paper_ru_eq / paper_forts keep today's 1 000 000 ₽ reset.
 * Retired paper_us_eq / paper_crypto_spot stay hidden.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildSeries,
  lastEquityValue,
  resolveChartBase,
  resolveEquityPoints,
} from "./equityChartModel.js";
import { PCT_BASE_FROM_FIRST_POINT } from "./feedValidate.js";
import { EQUITY_LIVE_DATA_BASE } from "./equityLiveData.js";
import { fetchCabinetSnapshot } from "./loadFeed.js";
import {
  mergeLatestIntoHistory,
  sanitizeCabinetSnapshot,
} from "./historyMerge.js";
import {
  HISTORY_RESETS,
  WHO_PAYS_CRYPTO_PERP_SERIES_KEY,
  WHO_PAYS_FIX1_RESET_EQUITY,
  WHO_PAYS_FIX1_RESET_FROM,
  WHO_PAYS_FIX1_RESET_LINE,
  WHO_PAYS_FORTS_SERIES_KEY,
  WHO_PAYS_PERP_FIX1_RESET_EQUITY,
  WHO_PAYS_PERP_FIX1_RESET_FROM,
  WHO_PAYS_PERP_FIX1_RESET_LINE,
  WHO_PAYS_RU_EQ_SERIES_KEY,
  applyFeedResets,
  applyHistoryResets,
  filterResetPoints,
  historyResetLine,
  shouldAppendHistoryPoint,
} from "./historyReset.js";
import { fromCapitalLine } from "./uiCopy.js";
import {
  WHO_PAYS_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  mergePortalAccounts,
} from "./strategyMeta.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const RU = WHO_PAYS_RU_EQ_SERIES_KEY;
const FORTS = WHO_PAYS_FORTS_SERIES_KEY;
const PERP = WHO_PAYS_CRYPTO_PERP_SERIES_KEY;

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body };
}

function staleLatest() {
  return {
    generated_at: "2026-11-30T11:56:58Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000.0",
        seed: "1000000",
        updated_utc: "2026-11-30T11:56:57.650000Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "1000000.0",
        seed: "1000000",
        updated_utc: "2026-11-30T11:56:57.652000Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "15000.0",
        updated_utc: "2026-11-30T11:56:57.655043Z",
        positions: [{ symbol: "BTC-USDT-SWAP", side: "long", qty: "0.1" }],
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_US_EQ_ACCOUNT_ID,
        venue: "US_EQ",
        currency: "USD",
        equity: "25000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
        venue: "CRYPTO_SPOT",
        currency: "USDT",
        equity: "12928.76",
      },
    ],
  };
}

function staleHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-11-30T11:56:58Z",
    series: {
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: 1_000_000,
        points: [
          { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
          { t: "2026-11-30T11:56:57.650000Z", equity: 1_000_000 },
        ],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: 1_000_000,
        points: [
          { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
          { t: "2026-11-30T11:56:57.652000Z", equity: 1_000_000 },
        ],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.622357Z", equity: 15000 },
          { t: "2026-10-06T12:00:00Z", equity: 14416.096504931995 },
          { t: "2026-11-30T09:34:04.313866Z", equity: 15000 },
          { t: "2026-11-30T11:56:57.655043Z", equity: 15000 },
        ],
      },
    },
  };
}

/** Live Pages pair after host 10 000 print: latest 10000 seed null, history still 15k from Sep. */
function livePagesLatest() {
  return {
    generated_at: "2026-11-30T12:11:33Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000.0",
        seed: "1000000",
        updated_utc: "2026-11-30T12:11:29.114805Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "1000000.0",
        seed: "1000000",
        updated_utc: "2026-11-30T12:11:29.117150Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "10000.0",
        updated_utc: "2026-11-30T12:11:29.120059Z",
      },
    ],
  };
}

function livePagesHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-11-30T12:11:33Z",
    series: {
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: 1_000_000,
        points: [
          { t: "2026-11-30T09:40:31.092405Z", equity: 1_000_000 },
          { t: "2026-11-30T12:11:29.114805Z", equity: 1_000_000 },
        ],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: 1_000_000,
        points: [
          { t: "2026-11-30T09:40:31.095834Z", equity: 1_000_000 },
          { t: "2026-11-30T12:11:29.117150Z", equity: 1_000_000 },
        ],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.622357Z", equity: 15000 },
          { t: "2026-10-06T12:00:00Z", equity: 14416.096504931995 },
          { t: "2026-11-30T00:01:58.064341Z", equity: 14416.096504931995 },
          { t: "2026-11-30T11:56:57.655043Z", equity: 15000 },
          { t: "2026-11-30T12:11:29.120059Z", equity: 10000 },
        ],
      },
    },
  };
}

test("perp cutoff is after the last 15k print and is not midnight UTC or Sep", () => {
  assert.equal(WHO_PAYS_PERP_FIX1_RESET_FROM, "2026-11-30T12:10:00Z");
  assert.equal(WHO_PAYS_PERP_FIX1_RESET_EQUITY, 10_000);
  assert.notEqual(WHO_PAYS_PERP_FIX1_RESET_FROM, "2026-11-30T00:00:00Z");
  assert.equal(HISTORY_RESETS[PERP].clampStaleEquity, true);
  assert.equal(HISTORY_RESETS[PERP].currency, "USDT");
  assert.equal(shouldAppendHistoryPoint(PERP, "2026-11-30T11:56:57.655043Z"), false);
  assert.equal(shouldAppendHistoryPoint(PERP, "2026-11-30T09:34:04.313866Z"), false);
  assert.equal(shouldAppendHistoryPoint(PERP, "2026-09-19T06:34:49.622357Z"), false);
  assert.equal(shouldAppendHistoryPoint(PERP, WHO_PAYS_PERP_FIX1_RESET_FROM), true);
  assert.equal(shouldAppendHistoryPoint(PERP, "2026-11-30T12:10:27.336777Z"), true);
  assert.equal(shouldAppendHistoryPoint(PERP, "2026-11-30T12:11:29.120059Z"), true);
  assert.deepEqual(filterResetPoints(PERP, staleHistory().series[PERP].points), []);
});

test("stale 15k book is replaced by 10 000; ru/forts and retired sleeves stay as they are", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  const ruBefore = JSON.stringify(hist.series[RU]);
  const fortsBefore = JSON.stringify(hist.series[FORTS]);
  sanitizeCabinetSnapshot(latest, hist);

  const cards = mergePortalAccounts(latest.accounts);
  assert.equal(cards.some((a) => a.account_id === "paper_crypto_perp"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_ru_eq"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_forts"), true);
  assert.equal(cards.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID), false);
  assert.equal(cards.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID), false);

  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  assert.equal(perp.venue, "CRYPTO_PERP");
  assert.equal(perp.currency, "USDT");
  assert.equal(Number(perp.seed), 10_000);
  assert.equal(Number(perp.equity), 10_000);
  assert.deepEqual(perp.positions, []);
  assert.equal(lastEquityValue(perp), 10_000);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);

  assert.deepEqual(hist.series[PERP].points, [
    { t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 },
  ]);
  assert.equal(hist.series[PERP].seed, 10_000);
  assert.equal(hist.series[PERP].currency, "USDT");
  assert.equal(
    hist.series[PERP].points.some((p) => Number(p.equity) === 15_000 || p.t.startsWith("2026-09") || p.t.startsWith("2026-10")),
    false,
  );
  assert.equal(JSON.stringify(hist.series[RU]), ruBefore);
  assert.equal(JSON.stringify(hist.series[FORTS]), fortsBefore);
});

test("live Pages 10k latest + old 15k history: unsanitized chart is -33%; sanitize hides it", () => {
  const rawLatest = livePagesLatest();
  const rawHist = livePagesHistory();
  const perpRaw = rawLatest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  const perpRawPts = rawHist.series[PERP].points;
  const perpRawBase = resolveChartBase(perpRaw, perpRawPts, { series: {} });
  assert.equal(perpRawBase.caption, PCT_BASE_FROM_FIRST_POINT);
  assert.equal(perpRawBase.base, 15_000);
  const perpRawPct = buildSeries(perpRawPts, perpRawBase.base, "pct");
  assert.ok(Math.abs(perpRawPct.at(-1).value - -100 / 3) < 1e-6);

  const latest = livePagesLatest();
  const hist = livePagesHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  assert.equal(Number(perp.seed), 10_000);
  assert.equal(Number(perp.equity), 10_000);
  assert.equal(perp.venue, "CRYPTO_PERP");
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);

  const pts = resolveEquityPoints(perp, hist);
  assert.equal(
    pts.some(
      (p) =>
        p.t.startsWith("2026-09") ||
        p.t.startsWith("2026-10") ||
        p.t.startsWith("2026-11-30T00") ||
        p.t.startsWith("2026-11-30T11:56") ||
        Number(p.equity) === 15_000 ||
        Number(p.equity) > 10_000.01,
    ),
    false,
  );
  assert.ok(pts.length >= 1);
  assert.ok(pts.every((p) => Math.abs(Number(p.equity) - 10_000) < 1e-6));
  const { base, caption } = resolveChartBase(perp, pts, { series: {} });
  assert.equal(base, 10_000);
  assert.equal(caption, null);
  const pct = buildSeries(pts, base, "pct");
  const money = buildSeries(pts, base, "money");
  assert.ok(pct.every((p) => Math.abs(p.value) < 1e-6));
  assert.ok(money.every((p) => Math.abs(p.value - 10_000) < 1e-6));
  assert.equal(historyResetLine(perp, pts), WHO_PAYS_PERP_FIX1_RESET_LINE);
  assert.match(
    fromCapitalLine({
      seed: Number(perp.seed),
      currency: "USDT",
      delta: Number(perp.equity) - Number(perp.seed),
      pct: 0,
    }),
    /от начального капитала 10\s?000: \+0(?:[,.]00)? \(\+0,00%\)/,
  );
  assert.equal(historyResetLine(ru, resolveEquityPoints(ru, hist)), WHO_PAYS_FIX1_RESET_LINE);
  assert.equal(historyResetLine(forts, resolveEquityPoints(forts, hist)), WHO_PAYS_FIX1_RESET_LINE);
});

test("chart % base is 10 000 from the reset, not old 15k points", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  const pts = resolveEquityPoints(perp, hist);
  assert.equal(pts.length, 1);
  assert.equal(pts[0].equity, 10_000);
  assert.equal(pts[0].t, WHO_PAYS_PERP_FIX1_RESET_FROM);
  const { base, caption } = resolveChartBase(perp, pts, { series: {} });
  assert.equal(base, 10_000);
  assert.equal(caption, null);
});

test("sync cannot re-append pre-cutoff 15k prints; post-reset 10k is kept", () => {
  const hist = staleHistory();
  mergeLatestIntoHistory(hist, staleLatest());
  assert.deepEqual(hist.series[PERP].points, [
    { t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 },
  ]);
  assert.deepEqual(hist.series[RU].points[0], {
    t: WHO_PAYS_FIX1_RESET_FROM,
    equity: WHO_PAYS_FIX1_RESET_EQUITY,
  });

  const live10k = {
    generated_at: "2026-11-30T12:20:00Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "10010",
        seed: "10000",
        updated_utc: "2026-11-30T12:20:00Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000",
        seed: "1000000",
        updated_utc: "2026-11-30T12:20:00Z",
      },
    ],
  };
  applyFeedResets(live10k);
  assert.equal(Number(live10k.accounts[0].equity), 10_010);
  assert.equal(Number(live10k.accounts[0].seed), 10_000);
  mergeLatestIntoHistory(hist, live10k);
  assert.equal(hist.series[PERP].points.at(-1).equity, 10_010);
  assert.equal(hist.series[PERP].points[0].equity, 10_000);
  assert.equal(
    hist.series[PERP].points.some((p) => p.equity === 15_000),
    false,
  );
});

test("stale live JSON: fetchCabinetSnapshot shows 10k perp; ru/forts 1M; retired ids stay gone", async () => {
  const prev = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.includes("history")) return jsonResponse(staleHistory());
      if (u.includes("latest.json") || u.startsWith(EQUITY_LIVE_DATA_BASE)) {
        return jsonResponse(staleLatest());
      }
      return jsonResponse({}, false);
    };
    const snap = await fetchCabinetSnapshot();
    const perp = snap.latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
    const ru = snap.latest.accounts.find((a) => a.account_id === "paper_ru_eq");
    const forts = snap.latest.accounts.find((a) => a.account_id === "paper_forts");
    assert.equal(Number(perp.equity), 10_000);
    assert.equal(Number(perp.seed), 10_000);
    assert.equal(perp.venue, "CRYPTO_PERP");
    assert.equal(Number(ru.equity), 1_000_000);
    assert.equal(Number(forts.equity), 1_000_000);
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
      false,
    );
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID),
      false,
    );
    assert.deepEqual(snap.history.series[PERP].points, [
      { t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 },
    ]);
    assert.equal(snap.history.series[RU].seed, 1_000_000);
  } finally {
    globalThis.fetch = prev;
  }
});

test("tracked latest.json / history.json perp starts at 10 000; ru/forts stay 1 000 000", () => {
  const latest = JSON.parse(readFileSync(join(root, "public/data/latest.json"), "utf8"));
  const history = JSON.parse(readFileSync(join(root, "public/data/history.json"), "utf8"));
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  assert.ok(perp);
  assert.ok(ru);
  assert.ok(forts);
  assert.equal(perp.venue, "CRYPTO_PERP");
  assert.equal(Number(perp.equity), 10_000);
  assert.equal(Number(perp.seed), 10_000);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID),
    false,
  );
  assert.deepEqual(history.series[PERP].points, [
    { t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 },
  ]);
  assert.equal(history.series[PERP].seed, 10_000);
  assert.deepEqual(history.series[RU].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.deepEqual(history.series[FORTS].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  applyHistoryResets(history);
  assert.equal(history.series[PERP].points.length, 1);
  assert.equal(history.series[RU].points.length, 1);
});

test("sync-equity still applies feed resets before the next Pages write", () => {
  const src = readFileSync(join(root, "scripts/sync-equity.mjs"), "utf8");
  assert.match(src, /applyFeedResets\(latest\)/);
  assert.match(src, /mergeLatestIntoHistory/);
});
