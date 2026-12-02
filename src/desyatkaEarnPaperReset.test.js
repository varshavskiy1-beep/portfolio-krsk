/**
 * Десятка Earn paper seed reset (2026-12-02):
 * drop the old ~8878.9825 USD book (today's morning tail) and start from
 * 10 000 USD. who_pays ru/forts/perp keep their own cutoffs. Retired ids stay hidden.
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
  DESYATKA_EARN_RESET_EQUITY,
  DESYATKA_EARN_RESET_FROM,
  DESYATKA_EARN_RESET_LINE,
  DESYATKA_EARN_SERIES_KEY,
  HISTORY_RESETS,
  WHO_PAYS_CRYPTO_PERP_SERIES_KEY,
  WHO_PAYS_FIX1_RESET_EQUITY,
  WHO_PAYS_FIX1_RESET_FROM,
  WHO_PAYS_FORTS_SERIES_KEY,
  WHO_PAYS_PERP_FIX1_RESET_EQUITY,
  WHO_PAYS_PERP_FIX1_RESET_FROM,
  WHO_PAYS_RU_EQ_SERIES_KEY,
  applyFeedResets,
  applyHistoryResets,
  filterResetPoints,
  historyResetLine,
  shouldAppendHistoryPoint,
} from "./historyReset.js";
import { fromCapitalLine } from "./uiCopy.js";
import {
  DESYATKA_EARN_ACCOUNT_ID,
  DESYATKA_EARN_BOT_ID,
  OAC_PAPER_BOT_ID,
  V6B1_BOT_ID,
  WHO_PAYS_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
  mergePortalAccounts,
  showsPaperBadge,
} from "./strategyMeta.js";
import { canonicalCurrency } from "./cashCurrency.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DES = DESYATKA_EARN_SERIES_KEY;
const RU = WHO_PAYS_RU_EQ_SERIES_KEY;
const FORTS = WHO_PAYS_FORTS_SERIES_KEY;
const PERP = WHO_PAYS_CRYPTO_PERP_SERIES_KEY;
const LAST_OLD = "2026-12-02T03:05:01Z";
const FIRST_NEW = "2026-12-02T07:16:06Z";
const OLD_EQUITY = 8878.9825;

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body };
}

function staleLatest() {
  return {
    generated_at: LAST_OLD,
    accounts: [
      {
        bot_id: DESYATKA_EARN_BOT_ID,
        account_id: DESYATKA_EARN_ACCOUNT_ID,
        currency: "USD",
        equity: String(OLD_EQUITY),
        seed: "10000",
        cash: "74.66",
        updated_utc: LAST_OLD,
        positions: [{ symbol: "AAPL", side: "long", qty: "2.98" }],
      },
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
        seed: "10000",
        updated_utc: "2026-11-30T12:11:29.120059Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_US_EQ_ACCOUNT_ID,
        venue: "US_EQ",
        currency: "USD",
        equity: "25000",
      },
      {
        bot_id: OAC_PAPER_BOT_ID,
        account_id: OAC_PAPER_BOT_ID,
        currency: "USD",
        equity: "8829",
      },
      {
        bot_id: YOUNG_BOUNCE_BOT_ID,
        account_id: YOUNG_BOUNCE_BOT_ID,
        currency: "USDT",
        equity: "9738",
      },
      {
        bot_id: V6B1_BOT_ID,
        account_id: V6B1_BOT_ID,
        currency: "USDT",
        equity: "10112",
      },
    ],
  };
}

function staleHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: LAST_OLD,
    series: {
      [DES]: {
        bot_id: DESYATKA_EARN_BOT_ID,
        account_id: DESYATKA_EARN_ACCOUNT_ID,
        currency: "USD",
        seed: 10000,
        points: [
          { t: "2026-09-30T05:07:39Z", equity: 10000 },
          { t: "2026-12-02T01:10:00Z", equity: OLD_EQUITY },
          { t: LAST_OLD, equity: OLD_EQUITY },
        ],
      },
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 }],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 }],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: 10_000,
        points: [{ t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 }],
      },
    },
  };
}

/** Live Pages pair after host 10 000 print: latest 10000, history still 8878 from morning. */
function livePagesLatest() {
  return {
    generated_at: FIRST_NEW,
    accounts: [
      {
        bot_id: DESYATKA_EARN_BOT_ID,
        account_id: DESYATKA_EARN_ACCOUNT_ID,
        currency: "USD",
        equity: "10000.0",
        cash: "10000.0",
        seed: "10000",
        updated_utc: FIRST_NEW,
        positions: [],
      },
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
        seed: "10000",
        updated_utc: "2026-11-30T12:11:29.120059Z",
      },
    ],
  };
}

function livePagesHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: FIRST_NEW,
    series: {
      [DES]: {
        bot_id: DESYATKA_EARN_BOT_ID,
        account_id: DESYATKA_EARN_ACCOUNT_ID,
        currency: "USD",
        seed: null,
        points: [
          { t: "2026-09-30T05:07:39Z", equity: 10000 },
          { t: "2026-12-02T01:10:00Z", equity: OLD_EQUITY },
          { t: LAST_OLD, equity: OLD_EQUITY },
          { t: FIRST_NEW, equity: 10000 },
        ],
      },
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 }],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 }],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: 10_000,
        points: [{ t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 }],
      },
    },
  };
}

test("desyatka cutoff is after the last 8878 print and is not midnight UTC", () => {
  assert.equal(DESYATKA_EARN_RESET_FROM, "2026-12-02T07:15:00Z");
  assert.equal(DESYATKA_EARN_RESET_EQUITY, 10_000);
  assert.notEqual(DESYATKA_EARN_RESET_FROM, "2026-12-02T00:00:00Z");
  assert.equal(HISTORY_RESETS[DES].clampStaleEquity, true);
  assert.equal(HISTORY_RESETS[DES].currency, "USD");
  assert.equal(HISTORY_RESETS[DES].caption, DESYATKA_EARN_RESET_LINE);
  assert.match(DESYATKA_EARN_RESET_LINE, /10 000 USD/);
  assert.doesNotMatch(DESYATKA_EARN_RESET_LINE, /начальный капитал в ленте не указан/);
  assert.equal(shouldAppendHistoryPoint(DES, LAST_OLD), false);
  assert.equal(shouldAppendHistoryPoint(DES, "2026-12-02T01:10:00Z"), false);
  assert.equal(shouldAppendHistoryPoint(DES, "2026-09-30T05:07:39Z"), false);
  assert.equal(shouldAppendHistoryPoint(DES, DESYATKA_EARN_RESET_FROM), true);
  assert.equal(shouldAppendHistoryPoint(DES, FIRST_NEW), true);
  assert.deepEqual(filterResetPoints(DES, staleHistory().series[DES].points), []);
  assert.deepEqual(
    filterResetPoints(DES, [{ t: LAST_OLD, equity: OLD_EQUITY }, { t: FIRST_NEW, equity: 10000 }]),
    [{ t: FIRST_NEW, equity: 10000 }],
  );
});

test("stale 8878 book is replaced by 10 000; who_pays and retired sleeves stay as they are", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  const ruBefore = JSON.stringify(hist.series[RU]);
  const fortsBefore = JSON.stringify(hist.series[FORTS]);
  const perpBefore = JSON.stringify(hist.series[PERP]);
  sanitizeCabinetSnapshot(latest, hist);

  const cards = mergePortalAccounts(latest.accounts);
  assert.equal(cards.some((a) => a.bot_id === DESYATKA_EARN_BOT_ID), true);
  assert.equal(cards.some((a) => a.account_id === "paper_crypto_perp"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_ru_eq"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_forts"), true);
  assert.equal(cards.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID), false);
  assert.equal(cards.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID), false);
  assert.equal(cards.some((a) => a.bot_id === OAC_PAPER_BOT_ID), false);
  assert.equal(cards.some((a) => a.bot_id === YOUNG_BOUNCE_BOT_ID), false);
  assert.equal(cards.some((a) => a.bot_id === V6B1_BOT_ID), false);

  const des = latest.accounts.find((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  assert.equal(des.bot_id, DESYATKA_EARN_BOT_ID);
  assert.equal(des.account_id, DESYATKA_EARN_ACCOUNT_ID);
  assert.equal(canonicalCurrency(des), "USD");
  assert.equal(showsPaperBadge(des), true);
  assert.equal(Number(des.seed), 10_000);
  assert.equal(Number(des.equity), 10_000);
  assert.deepEqual(des.positions, []);
  assert.equal(lastEquityValue(des), 10_000);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.equal(Number(perp.equity), 10_000);
  assert.equal(Number(perp.seed), 10_000);

  assert.deepEqual(hist.series[DES].points, [
    { t: DESYATKA_EARN_RESET_FROM, equity: 10_000 },
  ]);
  assert.equal(hist.series[DES].seed, 10_000);
  assert.equal(hist.series[DES].currency, "USD");
  assert.equal(
    hist.series[DES].points.some(
      (p) =>
        Number(p.equity) === OLD_EQUITY ||
        p.t.startsWith("2026-09") ||
        p.t.startsWith("2026-12-02T01") ||
        p.t.startsWith("2026-12-02T03"),
    ),
    false,
  );
  assert.equal(JSON.stringify(hist.series[RU]), ruBefore);
  assert.equal(JSON.stringify(hist.series[FORTS]), fortsBefore);
  assert.equal(JSON.stringify(hist.series[PERP]), perpBefore);
});

test("live Pages 10k latest + old 8878 history: unsanitized chart is -11%; sanitize hides it", () => {
  const rawLatest = livePagesLatest();
  const rawHist = livePagesHistory();
  const desRaw = { ...rawLatest.accounts[0], seed: null };
  const desRawPts = rawHist.series[DES].points;
  const desRawBase = resolveChartBase(desRaw, desRawPts, { series: {} });
  assert.equal(desRawBase.caption, PCT_BASE_FROM_FIRST_POINT);
  assert.equal(desRawBase.base, 10_000);
  const desRawPct = buildSeries(desRawPts, desRawBase.base, "pct");
  assert.ok(Math.abs(desRawPct.at(-2).value - ((OLD_EQUITY - 10_000) / 10_000) * 100) < 1e-6);

  const latest = livePagesLatest();
  const hist = livePagesHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const des = latest.accounts.find((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  assert.equal(Number(des.seed), 10_000);
  assert.equal(Number(des.equity), 10_000);
  assert.equal(canonicalCurrency(des), "USD");
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.equal(Number(perp.seed), 10_000);
  assert.equal(Number(perp.equity), 10_000);

  const pts = resolveEquityPoints(des, hist);
  assert.equal(
    pts.some(
      (p) =>
        p.t.startsWith("2026-09") ||
        p.t.startsWith("2026-10") ||
        p.t.startsWith("2026-11") ||
        p.t.startsWith("2026-12-02T01") ||
        p.t.startsWith("2026-12-02T03") ||
        Number(p.equity) === OLD_EQUITY ||
        Number(p.equity) < 9999.99,
    ),
    false,
  );
  assert.ok(pts.length >= 1);
  assert.ok(pts.every((p) => Math.abs(Number(p.equity) - 10_000) < 1e-6));
  const { base, caption } = resolveChartBase(des, pts, { series: {} });
  assert.equal(base, 10_000);
  assert.equal(caption, null);
  const pct = buildSeries(pts, base, "pct");
  const money = buildSeries(pts, base, "money");
  assert.ok(pct.every((p) => Math.abs(p.value) < 1e-6));
  assert.ok(money.every((p) => Math.abs(p.value - 10_000) < 1e-6));
  assert.equal(historyResetLine(des, pts), DESYATKA_EARN_RESET_LINE);
  assert.match(
    fromCapitalLine({
      seed: Number(des.seed),
      currency: "USD",
      delta: Number(des.equity) - Number(des.seed),
      pct: 0,
    }),
    /от начального капитала 10\s?000: \+0(?:[,.]00)? \(\+0,00%\)/,
  );
});

test("chart % base is 10 000 from the reset, not old 8878 points", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);
  const des = latest.accounts.find((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
  const pts = resolveEquityPoints(des, hist);
  assert.equal(pts.length, 1);
  assert.equal(pts[0].equity, 10_000);
  assert.equal(pts[0].t, DESYATKA_EARN_RESET_FROM);
  const { base, caption } = resolveChartBase(des, pts, { series: {} });
  assert.equal(base, 10_000);
  assert.equal(caption, null);
});

test("sync cannot re-append pre-cutoff 8878 prints; post-reset 10k is kept", () => {
  const hist = staleHistory();
  mergeLatestIntoHistory(hist, staleLatest());
  assert.deepEqual(hist.series[DES].points, [
    { t: DESYATKA_EARN_RESET_FROM, equity: 10_000 },
  ]);
  assert.deepEqual(hist.series[RU].points[0], {
    t: WHO_PAYS_FIX1_RESET_FROM,
    equity: WHO_PAYS_FIX1_RESET_EQUITY,
  });
  assert.deepEqual(hist.series[PERP].points[0], {
    t: WHO_PAYS_PERP_FIX1_RESET_FROM,
    equity: WHO_PAYS_PERP_FIX1_RESET_EQUITY,
  });

  const live10k = {
    generated_at: "2026-12-02T08:00:00Z",
    accounts: [
      {
        bot_id: DESYATKA_EARN_BOT_ID,
        account_id: DESYATKA_EARN_ACCOUNT_ID,
        currency: "USD",
        equity: "10010",
        seed: "10000",
        updated_utc: "2026-12-02T08:00:00Z",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000",
        seed: "1000000",
        updated_utc: "2026-12-02T08:00:00Z",
      },
    ],
  };
  applyFeedResets(live10k);
  assert.equal(Number(live10k.accounts[0].equity), 10_010);
  assert.equal(Number(live10k.accounts[0].seed), 10_000);
  mergeLatestIntoHistory(hist, live10k);
  assert.equal(hist.series[DES].points.at(-1).equity, 10_010);
  assert.equal(hist.series[DES].points[0].equity, 10_000);
  assert.equal(
    hist.series[DES].points.some((p) => p.equity === OLD_EQUITY),
    false,
  );
});

test("stale live JSON: fetchCabinetSnapshot shows 10k desyatka; who_pays stay; retired ids stay gone", async () => {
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
    const des = snap.latest.accounts.find((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
    const ru = snap.latest.accounts.find((a) => a.account_id === "paper_ru_eq");
    const forts = snap.latest.accounts.find((a) => a.account_id === "paper_forts");
    const perp = snap.latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
    assert.equal(Number(des.equity), 10_000);
    assert.equal(Number(des.seed), 10_000);
    assert.equal(canonicalCurrency(des), "USD");
    assert.equal(Number(ru.equity), 1_000_000);
    assert.equal(Number(forts.equity), 1_000_000);
    assert.equal(Number(perp.equity), 10_000);
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
      false,
    );
    assert.equal(
      snap.latest.accounts.some((a) => a.bot_id === OAC_PAPER_BOT_ID),
      false,
    );
    assert.deepEqual(snap.history.series[DES].points, [
      { t: DESYATKA_EARN_RESET_FROM, equity: 10_000 },
    ]);
    assert.equal(snap.history.series[RU].seed, 1_000_000);
  } finally {
    globalThis.fetch = prev;
  }
});

test("tracked latest.json / history.json desyatka starts at 10 000; who_pays stay", () => {
  const latest = JSON.parse(readFileSync(join(root, "public/data/latest.json"), "utf8"));
  const history = JSON.parse(readFileSync(join(root, "public/data/history.json"), "utf8"));
  const des = latest.accounts.find((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
  const ru = latest.accounts.find((a) => a.account_id === "paper_ru_eq");
  const forts = latest.accounts.find((a) => a.account_id === "paper_forts");
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  assert.ok(des);
  assert.ok(ru);
  assert.ok(forts);
  assert.ok(perp);
  assert.equal(des.bot_id, DESYATKA_EARN_BOT_ID);
  assert.equal(des.account_id, DESYATKA_EARN_ACCOUNT_ID);
  assert.equal(canonicalCurrency(des), "USD");
  assert.equal(Number(des.equity), 10_000);
  assert.equal(Number(des.cash), 10_000);
  assert.equal(Number(des.seed), 10_000);
  assert.deepEqual(des.positions, []);
  assert.equal(des.updated_utc, FIRST_NEW);
  assert.equal(Number(ru.equity), 1_000_000);
  assert.equal(Number(ru.seed), 1_000_000);
  assert.equal(Number(forts.equity), 1_000_000);
  assert.equal(Number(forts.seed), 1_000_000);
  assert.equal(Number(perp.equity), 10_000);
  assert.equal(Number(perp.seed), 10_000);
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
  assert.equal(
    latest.accounts.some((a) => a.bot_id === OAC_PAPER_BOT_ID),
    false,
  );
  assert.deepEqual(history.series[DES].points, [
    { t: DESYATKA_EARN_RESET_FROM, equity: 10_000 },
  ]);
  assert.equal(history.series[DES].seed, 10_000);
  assert.equal(history.series[DES].currency, "USD");
  assert.deepEqual(history.series[RU].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.deepEqual(history.series[FORTS].points, [
    { t: WHO_PAYS_FIX1_RESET_FROM, equity: 1_000_000 },
  ]);
  assert.deepEqual(history.series[PERP].points, [
    { t: WHO_PAYS_PERP_FIX1_RESET_FROM, equity: 10_000 },
  ]);
  applyHistoryResets(history);
  assert.equal(history.series[DES].points.length, 1);
  assert.equal(history.series[RU].points.length, 1);
  assert.equal(history.series[PERP].points.length, 1);
});

test("sync-equity still applies feed resets before the next Pages write", () => {
  const src = readFileSync(join(root, "scripts/sync-equity.mjs"), "utf8");
  assert.match(src, /applyFeedResets\(latest\)/);
  assert.match(src, /mergeLatestIntoHistory/);
});
