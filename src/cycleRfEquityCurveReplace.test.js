/**
 * November 2026 ISS SSL outage (iss.moex.com): gh-pages history.json kept a
 * flat 1 017 331.51 ₽ shelf on «Цикл 60/40» (21 Nov–3 Dec) and ~20 15-minute
 * retry duplicates on «РФ Консерватив» (24–25 Nov). The host now publishes a
 * full daily equity_curve; mergeLatestIntoHistory must replace the series, and
 * stitchEquity must join a 2026-09-29 backtest with gap = 1. Neighbor books stay.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { equityCurvePoints, hasEquityCurve } from "./equityCurve.js";
import { mergeLatestIntoHistory } from "./historyMerge.js";
import {
  CYCLE_6040_ACCOUNT_ID,
  CYCLE_6040_BOT_ID,
  RF_CONSERVATIVE_ACCOUNT_ID,
  RF_CONSERVATIVE_BOT_ID,
} from "./strategyMeta.js";
import { stitchCaption, stitchEquity, stitchPaperPoints } from "./stitchEquity.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CYCLE = `${CYCLE_6040_BOT_ID}::${CYCLE_6040_ACCOUNT_ID}`;
const RF = `${RF_CONSERVATIVE_BOT_ID}::${RF_CONSERVATIVE_ACCOUNT_ID}`;
const MAYAK = "mayak_imoex_mom10::mayak_imoex_mom10";
const CYCLE_SHELF = 1_017_331.51;
const CYCLE_CLOSE = 1_021_183.05;
const RF_RETRY_EQUITY = 52_868.12; // ~+2.70% vs 23 Nov 51 478.41
const RF_NOV23 = 51_478.41;
const RF_NOV24 = 51_482.48;
const RF_NOV25 = 51_333.74;
const RF_DEC02 = 51_426.21;
const MAYAK_POINTS = [{ t: "2026-10-16T16:26:35Z", equity: 301_113.437381043 }];

const CYCLE_CURVE = JSON.parse(
  readFileSync(join(root, "src/fixtures/cycle_6040_paper.equity_curve.json"), "utf8"),
);
const RF_CURVE = JSON.parse(
  readFileSync(join(root, "src/fixtures/rf_conservative_comon.equity_curve.json"), "utf8"),
);

function loadDayEquity(points, day) {
  const row = points.filter((p) => String(p.t).startsWith(day)).at(-1);
  return row?.equity;
}

function cycleSslShelfPoints() {
  const pts = [
    { t: "2026-10-01T04:30:54Z", equity: 1_000_000 },
    { t: "2026-10-24T04:30:49Z", equity: 1_006_775.4322350587 },
    { t: "2026-11-20T16:00:00Z", equity: CYCLE_SHELF },
  ];
  for (const day of [
    "2026-11-21",
    "2026-11-22",
    "2026-11-23",
    "2026-11-24",
    "2026-11-25",
    "2026-11-26",
    "2026-11-27",
    "2026-11-28",
    "2026-11-29",
    "2026-11-30",
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
  ]) {
    pts.push({ t: `${day}T16:00:00Z`, equity: CYCLE_SHELF });
  }
  pts.push({ t: "2026-12-03T10:30:16Z", equity: CYCLE_SHELF });
  return pts;
}

function rfRetryDuplicates() {
  const pts = [
    { t: "2026-10-01T05:04:13Z", equity: 50_000 },
    { t: "2026-10-23T04:30:45Z", equity: 50_974.192241599994 },
    { t: "2026-11-23T16:00:00Z", equity: RF_NOV23 },
  ];
  for (const day of ["2026-11-24", "2026-11-25"]) {
    for (let slot = 0; slot < 10; slot += 1) {
      const minutes = 4 * 60 + 30 + slot * 15;
      const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
      const mm = String(minutes % 60).padStart(2, "0");
      pts.push({ t: `${day}T${hh}:${mm}:00Z`, equity: RF_RETRY_EQUITY });
    }
  }
  return pts;
}

function cycleAccount() {
  return {
    bot_id: CYCLE_6040_BOT_ID,
    account_id: CYCLE_6040_ACCOUNT_ID,
    currency: "RUB",
    seed: "1000000",
    equity: "1021183.05",
    updated_utc: "2026-12-03T10:30:16Z",
    positions: [{ symbol: "LQDT", side: "long", qty: "475499.0", avg_px: "2.1476", mark: "2.1476" }],
    equity_curve: CYCLE_CURVE,
  };
}

function rfAccount() {
  return {
    bot_id: RF_CONSERVATIVE_BOT_ID,
    account_id: RF_CONSERVATIVE_ACCOUNT_ID,
    currency: "RUB",
    seed: "50000",
    equity: "51426.21",
    updated_utc: "2026-12-03T04:30:42Z",
    positions: [
      { symbol: "SBRB", side: "long", qty: "2399", avg_px: "19.291", mark: "19.291" },
      { symbol: "LQDT", side: "long", qty: "2350", avg_px: "2.1476", mark: "2.1476" },
    ],
    equity_curve: RF_CURVE,
  };
}

function staleHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-12-03T10:30:16Z",
    series: {
      [CYCLE]: {
        bot_id: CYCLE_6040_BOT_ID,
        account_id: CYCLE_6040_ACCOUNT_ID,
        currency: "RUB",
        seed: 1_000_000,
        points: cycleSslShelfPoints(),
      },
      [RF]: {
        bot_id: RF_CONSERVATIVE_BOT_ID,
        account_id: RF_CONSERVATIVE_ACCOUNT_ID,
        currency: "RUB",
        seed: 50_000,
        points: rfRetryDuplicates(),
      },
      [MAYAK]: {
        bot_id: "mayak_imoex_mom10",
        account_id: "mayak_imoex_mom10",
        currency: "RUB",
        seed: 300_000,
        points: MAYAK_POINTS.map((p) => ({ ...p })),
      },
    },
  };
}

function hostLatest() {
  return {
    generated_at: "2026-12-03T10:30:16Z",
    accounts: [
      cycleAccount(),
      rfAccount(),
      {
        bot_id: "mayak_imoex_mom10",
        account_id: "mayak_imoex_mom10",
        currency: "RUB",
        seed: "300000",
        equity: "301113.437381043",
        updated_utc: "2026-10-16T16:26:35Z",
      },
    ],
  };
}

function mergeHostIntoStaleHistory() {
  const hist = staleHistory();
  mergeLatestIntoHistory(hist, hostLatest());
  return hist;
}

function backtestEndingSep29(lastEquity) {
  return [
    { t: "2026-09-28", equity: lastEquity * 0.99 },
    { t: "2026-09-29", equity: lastEquity },
  ];
}

function gapDays(st) {
  return Math.round(
    (Date.parse(`${st.paperStart}T00:00:00Z`) - Date.parse(`${st.joinDay}T00:00:00Z`)) / 86_400_000,
  );
}

function assertSeamlessSep29(st, label) {
  assert.equal(st.ok, true, label);
  assert.equal(st.joinDay, "2026-09-29", label);
  assert.equal(st.paperStart, "2026-09-30", label);
  assert.equal(gapDays(st), 1, label);
  assert.equal(stitchCaption(st), "", label);
  const paperRows = st.daily.filter((row) => row.segment === "paper");
  const before = st.daily.filter((row) => row.day < st.paperStart).at(-1);
  assert.equal(before.day, "2026-09-29", label);
  assert.equal(before.segment, "backtest", label);
  assert.equal(paperRows[0].day, "2026-09-30", label);
  assert.ok(Math.abs(paperRows[0].eq - before.eq) < 1e-6, label);
  const days = st.daily.map((row) => row.day);
  assert.equal(new Set(days).size, days.length, `${label} duplicate days`);
  assert.deepEqual(days, [...days].sort(), `${label} unsorted days`);
}

test("host fixtures: 64 / 45 daily closes, 16:00Z, from 2026-09-30 to 2026-12-02", () => {
  assert.equal(CYCLE_CURVE.length, 64);
  assert.equal(RF_CURVE.length, 45);
  assert.equal(CYCLE_CURVE[0].t, "2026-09-30T16:00:00Z");
  assert.equal(CYCLE_CURVE[0].equity, "1000000.00");
  assert.equal(CYCLE_CURVE.at(-1).t, "2026-12-02T16:00:00Z");
  assert.equal(CYCLE_CURVE.at(-1).equity, "1021183.05");
  assert.equal(RF_CURVE[0].t, "2026-09-30T16:00:00Z");
  assert.equal(RF_CURVE[0].equity, "49970.09");
  assert.equal(RF_CURVE.at(-1).t, "2026-12-02T16:00:00Z");
  assert.equal(RF_CURVE.at(-1).equity, "51426.21");
  assert.ok(CYCLE_CURVE.every((p) => p.t.endsWith("T16:00:00Z")));
  assert.ok(RF_CURVE.every((p) => p.t.endsWith("T16:00:00Z")));
  assert.equal(hasEquityCurve(cycleAccount()), true);
  assert.equal(hasEquityCurve(rfAccount()), true);
  assert.equal(hasEquityCurve({ equity_curve: [] }), false);
});

test("mergeLatestIntoHistory: SSL shelf and 15-min retries are replaced by server equity_curve", () => {
  const retries = rfRetryDuplicates().filter((p) => p.equity === RF_RETRY_EQUITY);
  assert.equal(retries.length, 20);
  assert.ok(retries.every((p) => p.t.startsWith("2026-11-24") || p.t.startsWith("2026-11-25")));

  const hist = mergeHostIntoStaleHistory();
  const cycle = hist.series[CYCLE].points;
  const rf = hist.series[RF].points;

  assert.deepEqual(cycle, equityCurvePoints(cycleAccount()));
  assert.equal(cycle.length, 64);
  assert.equal(cycle[0].t, "2026-09-30T16:00:00Z");
  assert.equal(cycle[0].equity, 1_000_000);
  assert.equal(cycle.at(-1).t, "2026-12-02T16:00:00Z");
  assert.equal(cycle.at(-1).equity, CYCLE_CLOSE);
  assert.equal(hist.series[CYCLE].currency, "RUB");
  assert.equal(hist.series[CYCLE].seed, 1_000_000);
  assert.equal(
    cycle.some((p) => p.t.startsWith("2026-12-03") || p.t.includes("T04:30") || p.t.includes("T10:30")),
    false,
  );
  const afterWeekend = cycle.filter((p) => p.t > "2026-11-22T16:00:00Z");
  assert.ok(afterWeekend.length > 0);
  assert.ok(afterWeekend.every((p) => p.equity !== CYCLE_SHELF));
  assert.ok(afterWeekend.some((p) => p.equity > CYCLE_SHELF));
  assert.equal(loadDayEquity(cycle, "2026-11-23"), 1_017_711.91);

  assert.deepEqual(rf, equityCurvePoints(rfAccount()));
  assert.equal(rf.length, 45);
  assert.equal(rf[0].t, "2026-09-30T16:00:00Z");
  assert.equal(rf[0].equity, 49_970.09);
  assert.equal(loadDayEquity(rf, "2026-11-23"), RF_NOV23);
  assert.equal(loadDayEquity(rf, "2026-11-24"), RF_NOV24);
  assert.equal(loadDayEquity(rf, "2026-11-25"), RF_NOV25);
  assert.equal(loadDayEquity(rf, "2026-12-02"), RF_DEC02);
  assert.equal(hist.series[RF].currency, "RUB");
  assert.equal(hist.series[RF].seed, 50_000);
  assert.equal(
    rf.some((p) => p.equity === RF_RETRY_EQUITY || /T0[4-6]:/.test(p.t) || p.t.startsWith("2026-10-01T05")),
    false,
  );
  assert.ok(rf.every((p) => p.t.endsWith("T16:00:00Z")));

  assert.deepEqual(hist.series[MAYAK].points, MAYAK_POINTS);
  assert.equal(hist.series[MAYAK].seed, 300_000);
});

test("stitchEquity: both RUB paper books join a 2026-09-29 backtest with gap = 1", () => {
  const hist = mergeHostIntoStaleHistory();
  const stale = staleHistory();
  const cases = [
    [cycleAccount(), CYCLE, 1_000_000],
    [rfAccount(), RF, 50_000],
  ];
  for (const [acc, key, joinEq] of cases) {
    const bt = backtestEndingSep29(joinEq);
    assert.equal(bt.at(-1).t, "2026-09-29");
    assert.equal(hist.series[key].points[0].t, "2026-09-30T16:00:00Z");
    assertSeamlessSep29(stitchEquity(bt, hist.series[key].points), `${key} merged`);
    assertSeamlessSep29(stitchEquity(bt, stitchPaperPoints(acc, null, stale)), `${key} feed`);
  }
});
