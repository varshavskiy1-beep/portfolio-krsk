/**
 * Who-Pays paper_ru_eq / paper_forts fix1 (2026-11-30):
 * drop the old ~2.0M / ~1.5M books (including killcheck) and start from
 * 1 000 000 RUB. paper_crypto_perp has a later cutoff (12:10Z / 10 000 USDT).
 * Retired sleeves stay hidden.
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
  WHO_PAYS_FIX1_RESET_EQUITY,
  WHO_PAYS_FIX1_RESET_FROM,
  WHO_PAYS_FIX1_RESET_LINE,
  WHO_PAYS_FORTS_SERIES_KEY,
  WHO_PAYS_RU_EQ_SERIES_KEY,
  applyFeedResets,
  applyHistoryResets,
  filterResetPoints,
  historyResetLine,
  shouldAppendHistoryPoint,
} from "./historyReset.js";
import { pickOgWinner } from "./ogWinner.js";
import {
  WHO_PAYS_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  mergePortalAccounts,
} from "./strategyMeta.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const RU = WHO_PAYS_RU_EQ_SERIES_KEY;
const FORTS = WHO_PAYS_FORTS_SERIES_KEY;
const PERP = "who_pays::paper_crypto_perp";

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body };
}

function staleLatest() {
  return {
    generated_at: "2026-11-30T09:34:06Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "2000000.0",
        updated_utc: "2026-11-30T09:34:04.309325Z",
        positions: [{ symbol: "GMKN", side: "long", qty: "1" }],
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "1500000.0",
        updated_utc: "2026-11-30T09:34:04.311637Z",
        positions: [{ symbol: "SiZ6", side: "short", qty: "4" }],
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "14416.096504931995",
        updated_utc: "2026-11-30T09:34:04.313866Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_US_EQ_ACCOUNT_ID,
        venue: "US_EQ",
        currency: "USD",
        equity: "24197.63",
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
    updated_at: "2026-11-30T09:34:06Z",
    series: {
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.611227Z", equity: 2000000 },
          { t: "2026-11-20T12:00:00Z", equity: 1811756.59 },
          { t: "2026-11-30T09:34:04.309325Z", equity: 2000000 },
        ],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.614300Z", equity: 1500000 },
          { t: "2026-11-20T12:00:00Z", equity: 1439364.64 },
          { t: "2026-11-30T09:34:04.311637Z", equity: 1500000 },
        ],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.622357Z", equity: 15000 },
          { t: "2026-11-30T09:34:04.313866Z", equity: 14416.096504931995 },
        ],
      },
    },
  };
}

test("fix1 cutoff is after the 09:34 killcheck prints and is not backdated to Sep", () => {
  assert.equal(WHO_PAYS_FIX1_RESET_FROM, "2026-11-30T09:38:00Z");
  assert.equal(WHO_PAYS_FIX1_RESET_EQUITY, 1_000_000);
  assert.equal(HISTORY_RESETS[RU].clampStaleEquity, true);
  assert.equal(HISTORY_RESETS[FORTS].clampStaleEquity, true);
  assert.equal(shouldAppendHistoryPoint(RU, "2026-11-30T09:34:04.309325Z"), false);
  assert.equal(shouldAppendHistoryPoint(FORTS, "2026-11-30T09:34:04.311637Z"), false);
  assert.equal(shouldAppendHistoryPoint(RU, WHO_PAYS_FIX1_RESET_FROM), true);
  assert.equal(shouldAppendHistoryPoint(PERP, "2026-09-19T06:34:49Z"), false);
  const kept = filterResetPoints(RU, staleHistory().series[RU].points);
  assert.deepEqual(kept, []);
});

test("stale 2.0M / 1.5M books are replaced by 1 000 000; perp card stays", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);

  const cards = mergePortalAccounts(latest.accounts);
  assert.equal(cards.some((a) => a.account_id === "paper_ru_eq"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_forts"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_crypto_perp"), true);
  assert.equal(cards.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID), false);
  assert.equal(cards.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID), false);

  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.deepEqual(ru.positions, []);
  assert.deepEqual(forts.positions, []);
  assert.equal(lastEquityValue(ru), 1_000_000);

  assert.deepEqual(hist.series[RU].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.deepEqual(hist.series[FORTS].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.equal(hist.series[RU].seed, 1_000_000);
  assert.equal(hist.series[FORTS].seed, 1_000_000);
  assert.equal(
    hist.series[RU].points.some((p) => p.equity >= 1_500_000),
    false,
  );
  assert.ok(hist.series[PERP]);
  assert.equal(
    hist.series[PERP].points.some((p) => p.t.startsWith("2026-09") || Number(p.equity) === 15_000),
    false,
  );
});

function livePagesLatest() {
  return {
    generated_at: "2026-11-30T09:56:46Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000.0",
        updated_utc: "2026-11-30T09:56:42.275827Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "1000000.0",
        updated_utc: "2026-11-30T09:56:42.278263Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "15000.0",
        updated_utc: "2026-11-30T09:56:42.280558Z",
      },
    ],
  };
}

function livePagesHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-11-30T09:56:46Z",
    series: {
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.611227Z", equity: 2000000 },
          { t: "2026-10-06T12:00:00Z", equity: 1800000 },
          { t: "2026-11-30T09:34:04.309325Z", equity: 2000000 },
          { t: "2026-11-30T09:56:42.275827Z", equity: 1000000 },
        ],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.614300Z", equity: 1500000 },
          { t: "2026-10-06T12:00:00Z", equity: 1450000 },
          { t: "2026-11-30T09:34:04.311637Z", equity: 1500000 },
          { t: "2026-11-30T09:56:42.278263Z", equity: 1000000 },
        ],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: null,
        points: [
          { t: "2026-09-19T06:34:49.622357Z", equity: 15000 },
          { t: "2026-11-30T09:56:42.280558Z", equity: 15000 },
        ],
      },
    },
  };
}

test("live Pages 1M latest + old 2.0M/1.5M history: unsanitized chart is -50/-33; sanitize hides it", () => {
  const rawLatest = livePagesLatest();
  const rawHist = livePagesHistory();
  const ruRaw = rawLatest.accounts[0];
  const fortsRaw = rawLatest.accounts[1];
  // Production JS has no HISTORY_RESETS: chart uses the raw series as-is.
  const ruRawPts = rawHist.series[RU].points;
  const fortsRawPts = rawHist.series[FORTS].points;
  const ruRawBase = resolveChartBase(ruRaw, ruRawPts, { series: {} });
  const fortsRawBase = resolveChartBase(fortsRaw, fortsRawPts, { series: {} });
  assert.equal(ruRawBase.caption, PCT_BASE_FROM_FIRST_POINT);
  assert.equal(fortsRawBase.caption, PCT_BASE_FROM_FIRST_POINT);
  assert.equal(ruRawBase.base, 2_000_000);
  assert.equal(fortsRawBase.base, 1_500_000);
  const ruRawPct = buildSeries(ruRawPts, ruRawBase.base, "pct");
  const fortsRawPct = buildSeries(fortsRawPts, fortsRawBase.base, "pct");
  assert.ok(Math.abs(ruRawPct.at(-1).value - -50) < 1e-6);
  assert.ok(Math.abs(fortsRawPct.at(-1).value - -100 / 3) < 1e-6);

  const latest = livePagesLatest();
  const hist = livePagesHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.ok(perp);
  assert.equal(perp.venue, "CRYPTO_PERP");
  assert.equal(Number(perp.seed), 10_000);

  const ruPts = resolveEquityPoints(ru, hist);
  const fortsPts = resolveEquityPoints(forts, hist);
  assert.equal(
    ruPts.some((p) => p.t.startsWith("2026-10") || Number(p.equity) >= 1_500_000),
    false,
  );
  assert.equal(
    fortsPts.some((p) => p.t.startsWith("2026-10") || Number(p.equity) >= 1_400_000),
    false,
  );
  assert.equal(ruPts[0].equity, 1_000_000);
  assert.equal(fortsPts[0].equity, 1_000_000);
  const ruBase = resolveChartBase(ru, ruPts, { series: {} });
  const fortsBase = resolveChartBase(forts, fortsPts, { series: {} });
  assert.equal(ruBase.base, 1_000_000);
  assert.equal(fortsBase.base, 1_000_000);
  assert.equal(ruBase.caption, null);
  assert.equal(fortsBase.caption, null);
  const ruPct = buildSeries(ruPts, ruBase.base, "pct");
  const fortsPct = buildSeries(fortsPts, fortsBase.base, "pct");
  const ruMoney = buildSeries(ruPts, ruBase.base, "money");
  const fortsMoney = buildSeries(fortsPts, fortsBase.base, "money");
  assert.ok(ruPct.every((p) => Math.abs(p.value) < 1e-6));
  assert.ok(fortsPct.every((p) => Math.abs(p.value) < 1e-6));
  assert.ok(ruMoney.every((p) => Math.abs(p.value - 1_000_000) < 1e-6));
  assert.ok(fortsMoney.every((p) => Math.abs(p.value - 1_000_000) < 1e-6));
  assert.equal(historyResetLine(ru, ruPts), WHO_PAYS_FIX1_RESET_LINE);
  assert.equal(historyResetLine(forts, fortsPts), WHO_PAYS_FIX1_RESET_LINE);
});

test("chart % base is 1 000 000 from the reset, not old 2.0M / 1.5M points", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const pts = resolveEquityPoints(ru, hist);
  assert.equal(pts.length, 1);
  assert.equal(pts[0].equity, 1_000_000);
  assert.equal(pts[0].t, WHO_PAYS_FIX1_RESET_FROM);
  const { base, caption } = resolveChartBase(ru, pts, { series: {} });
  assert.equal(base, 1_000_000);
  assert.equal(caption, null);
});

test("sync cannot re-append the 09:34 2.0M / 1.5M prints; post-reset 1M is kept", () => {
  const hist = staleHistory();
  mergeLatestIntoHistory(hist, staleLatest());
  assert.deepEqual(hist.series[RU].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.deepEqual(hist.series[FORTS].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.equal(
    hist.series[PERP].points.some((p) => Number(p.equity) === 15_000 || Number(p.equity) > 14_000),
    false,
  );

  const live1m = {
    generated_at: "2026-11-30T10:00:00Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000100",
        seed: "1000000",
        updated_utc: "2026-11-30T10:00:00Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "999900",
        seed: "1000000",
        updated_utc: "2026-11-30T10:00:00Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "14416.096504931995",
        updated_utc: "2026-11-30T10:00:00Z",
      },
    ],
  };
  applyFeedResets(live1m);
  assert.equal(Number(live1m.accounts[0].equity), 1_000_100);
  assert.equal(Number(live1m.accounts[1].equity), 999_900);
  mergeLatestIntoHistory(hist, live1m);
  assert.equal(hist.series[RU].points.at(-1).equity, 1_000_100);
  assert.equal(hist.series[FORTS].points.at(-1).equity, 999_900);
  assert.equal(hist.series[RU].points[0].equity, 1_000_000);
  assert.equal(
    hist.series[RU].points.some((p) => p.equity === 2_000_000),
    false,
  );
});

test("OG skip does not pick old 2.0M ru sleeve after sanitize", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const winner = pickOgWinner(latest, hist);
  if (winner?.account?.account_id === "paper_ru_eq") {
    assert.ok(Math.abs(winner.seed - 1_000_000) < 1e-6);
    assert.ok(Math.abs(winner.equity - 1_000_000) < 1e-6);
  }
});

test("stale live JSON: fetchCabinetSnapshot shows 1M ru/forts; perp and retired ids unchanged", async () => {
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
    const ru = snap.latest.accounts.find((a) => a.account_id === "paper_ru_eq");
    const forts = snap.latest.accounts.find((a) => a.account_id === "paper_forts");
    const perp = snap.latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
    assert.equal(Number(ru.equity), 1_000_000);
    assert.equal(Number(ru.seed), 1_000_000);
    assert.equal(Number(forts.equity), 1_000_000);
    assert.ok(perp);
    assert.equal(perp.venue, "CRYPTO_PERP");
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
      false,
    );
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID),
      false,
    );
    assert.deepEqual(snap.history.series[RU].points, [
      { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
    ]);
    assert.ok(snap.history.series[PERP]);
    assert.equal(
      snap.history.series[PERP].points.some((p) => p.t.startsWith("2026-09")),
      false,
    );
  } finally {
    globalThis.fetch = prev;
  }
});

test("tracked latest.json / history.json ru and forts start at 1 000 000; perp card remains", () => {
  const latest = JSON.parse(readFileSync(join(root, "public/data/latest.json"), "utf8"));
  const history = JSON.parse(readFileSync(join(root, "public/data/history.json"), "utf8"));
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  assert.ok(ru);
  assert.ok(forts);
  assert.ok(perp);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.notEqual(Number(perp.equity), 1_000_000);
  assert.equal(perp.venue, "CRYPTO_PERP");
  assert.deepEqual(history.series[RU].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.deepEqual(history.series[FORTS].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.ok(history.series[PERP]);
  assert.equal(
    history.series[PERP].points.some((p) => p.t.startsWith("2026-09")),
    false,
  );
  applyHistoryResets(history);
  assert.equal(history.series[RU].points.length, 1);
  assert.equal(history.series[FORTS].points.length, 1);
});

test("sync-equity applies feed resets so the next Pages write cannot restore 2.0M / 1.5M", () => {
  const src = readFileSync(join(root, "scripts/sync-equity.mjs"), "utf8");
  assert.match(src, /applyFeedResets\(latest\)/);
  assert.match(src, /mergeLatestIntoHistory/);
});
