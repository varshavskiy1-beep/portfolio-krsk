import { test } from "node:test";
import assert from "node:assert/strict";
import { FORTS_ADR_ADAPTIVE_SERIES_KEY } from "./strategyMeta.js";
import {
  HISTORY_RESETS,
  PAPER_BLOCK2_SERIES_KEY,
  RATE_CYCLE_RESET_EQUITY,
  RATE_CYCLE_RESET_FROM,
  RATE_CYCLE_SERIES_KEY,
  V6B1_RESET_FROM,
  V6B1_RESET_LINE,
  V6B1_SERIES_KEY,
  applyHistoryResets,
  filterResetPoints,
  historyResetLine,
  isBeforeReset,
  robot2ResetLine,
  shouldAppendHistoryPoint,
} from "./historyReset.js";

const V6B1_OLD = [
  { t: "2026-09-19T03:58:23Z", equity: 9994 },
  { t: "2026-10-15T15:02:44Z", equity: 8106.48 },
  { t: "2026-10-15T17:27:12Z", equity: 10000 },
];

test("retired paper_block2 has no history cutoff and is not reseeded", () => {
  assert.equal(HISTORY_RESETS[PAPER_BLOCK2_SERIES_KEY], undefined);
  const old = [
    { t: "2026-09-21T14:11:01Z", equity: 10000 },
    { t: "2026-10-14T19:09:46Z", equity: 8475.67 },
    { t: "2026-10-15T08:57:31Z", equity: 10000 },
  ];
  assert.deepEqual(filterResetPoints(PAPER_BLOCK2_SERIES_KEY, old), old);
  assert.equal(shouldAppendHistoryPoint(PAPER_BLOCK2_SERIES_KEY, "2026-10-14T19:09:46Z"), true);
  const hist = {
    series: {
      [PAPER_BLOCK2_SERIES_KEY]: {
        bot_id: "three_robots_okx_nasdaq_1h",
        account_id: "paper_block2",
        points: old,
      },
    },
  };
  applyHistoryResets(hist);
  assert.deepEqual(hist.series[PAPER_BLOCK2_SERIES_KEY].points, old);
  const empty = { series: {} };
  applyHistoryResets(empty);
  assert.equal(empty.series[PAPER_BLOCK2_SERIES_KEY], undefined);
  assert.equal(
    robot2ResetLine({ bot_id: "three_robots_okx_nasdaq_1h", account_id: "paper_block2" }, old),
    "",
  );
});

test("v6b1 cutoff drops pre-reset all-cash book and keeps 10000", () => {
  const kept = filterResetPoints(V6B1_SERIES_KEY, V6B1_OLD);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].t, V6B1_RESET_FROM);
  assert.equal(kept[0].equity, 10000);
  assert.equal(isBeforeReset("2026-10-15T15:02:44Z", V6B1_RESET_FROM), true);
  assert.equal(isBeforeReset(V6B1_RESET_FROM, V6B1_RESET_FROM), false);
});

test("applyHistoryResets removes old v6b1 trade and seeds 10000 if empty", () => {
  const hist = {
    series: {
      [V6B1_SERIES_KEY]: {
        bot_id: "v6b1",
        account_id: "v6b1",
        currency: "USDT",
        seed: 10000,
        points: V6B1_OLD,
      },
      "cycle_6040_paper::cycle_6040_paper": {
        bot_id: "cycle_6040_paper",
        account_id: "cycle_6040_paper",
        points: [{ t: "2026-01-01", equity: 9000 }],
      },
    },
  };
  const report = applyHistoryResets(hist);
  assert.equal(report.find((r) => r.key === PAPER_BLOCK2_SERIES_KEY), undefined);
  const v6 = report.find((r) => r.key === V6B1_SERIES_KEY);
  assert.equal(v6.removed, 2);
  assert.equal(v6.kept, 1);
  assert.deepEqual(hist.series[V6B1_SERIES_KEY].points, [
    { t: V6B1_RESET_FROM, equity: 10000 },
  ]);
  assert.equal(hist.series["cycle_6040_paper::cycle_6040_paper"].points.length, 1);
  assert.equal(hist.series["cycle_6040_paper::cycle_6040_paper"].points[0].equity, 9000);

  const empty = { series: {} };
  applyHistoryResets(empty);
  assert.equal(empty.series[PAPER_BLOCK2_SERIES_KEY], undefined);
  assert.equal(empty.series[V6B1_SERIES_KEY].points[0].equity, 10000);
  assert.equal(empty.series[V6B1_SERIES_KEY].points[0].t, V6B1_RESET_FROM);
});

test("sync must not append points earlier than reset_from", () => {
  assert.equal(shouldAppendHistoryPoint(V6B1_SERIES_KEY, "2026-10-15T15:02:44Z"), false);
  assert.equal(shouldAppendHistoryPoint(V6B1_SERIES_KEY, V6B1_RESET_FROM), true);
  assert.equal(shouldAppendHistoryPoint(V6B1_SERIES_KEY, "2026-10-15T17:40:00Z"), true);
  assert.equal(shouldAppendHistoryPoint("cycle_6040_paper::cycle_6040_paper", "2026-01-01T00:00:00Z"), true);
  assert.equal(shouldAppendHistoryPoint("desyatka_earn_paper::desyatka_earn_paper", "2026-01-01T00:00:00Z"), false);
});

test("reset caption shows while the new book has one calendar day", () => {
  const v6 = { bot_id: "v6b1", account_id: "v6b1" };
  assert.equal(historyResetLine(v6, V6B1_OLD), V6B1_RESET_LINE);
  assert.equal(
    historyResetLine(v6, [
      { t: V6B1_RESET_FROM, equity: 10000 },
      { t: "2026-10-16T09:00:00Z", equity: 10010 },
    ]),
    "",
  );
  assert.equal(historyResetLine({ bot_id: "cycle_6040_paper", account_id: "cycle_6040_paper" }, V6B1_OLD), "");
});

test("HISTORY_RESETS lists v6b1, rate-cycle and desyatka earn, not paper_block2, forts_adr_adaptive or retired who_pays", () => {
  assert.deepEqual(
    Object.keys(HISTORY_RESETS).sort(),
    [
      RATE_CYCLE_SERIES_KEY,
      V6B1_SERIES_KEY,
      "desyatka_earn_paper::desyatka_earn_paper",
    ].sort(),
  );
  assert.equal(HISTORY_RESETS[FORTS_ADR_ADAPTIVE_SERIES_KEY], undefined);
  assert.equal(HISTORY_RESETS["who_pays::paper_ru_eq"], undefined);
  assert.equal(HISTORY_RESETS["who_pays::paper_forts"], undefined);
  assert.equal(HISTORY_RESETS["who_pays::paper_crypto_perp"], undefined);
});

test("rf_bonds_rate_cycle cutoff drops wealth-index 2.44 and keeps the first ruble print", () => {
  const badT = "2026-10-09T09:37:15Z";
  const mixed = [
    { t: badT, equity: 2.441925306087005 },
    { t: RATE_CYCLE_RESET_FROM, equity: RATE_CYCLE_RESET_EQUITY },
    { t: "2026-10-17T01:01:54Z", equity: 300909.56 },
  ];
  const kept = filterResetPoints(RATE_CYCLE_SERIES_KEY, mixed);
  assert.equal(kept.length, 2);
  assert.equal(kept[0].t, RATE_CYCLE_RESET_FROM);
  assert.equal(kept[0].equity, 300000);
  assert.equal(kept.every((p) => p.equity > 1000), true);
  assert.equal(RATE_CYCLE_RESET_FROM, "2026-10-10T08:13:19Z");
  assert.equal(isBeforeReset(badT, RATE_CYCLE_RESET_FROM), true);
  assert.equal(isBeforeReset(RATE_CYCLE_RESET_FROM, RATE_CYCLE_RESET_FROM), false);
  assert.equal(shouldAppendHistoryPoint(RATE_CYCLE_SERIES_KEY, badT), false);
  assert.equal(shouldAppendHistoryPoint(RATE_CYCLE_SERIES_KEY, RATE_CYCLE_RESET_FROM), true);

  // Cutoff is the timestamp, not an equity threshold: 300000 before reset_from drops;
  // a tiny print on/after reset_from is kept.
  const byDate = filterResetPoints(RATE_CYCLE_SERIES_KEY, [
    { t: badT, equity: 300000 },
    { t: RATE_CYCLE_RESET_FROM, equity: 2.441925306087005 },
  ]);
  assert.equal(byDate.length, 1);
  assert.equal(byDate[0].t, RATE_CYCLE_RESET_FROM);
  assert.equal(byDate[0].equity, 2.441925306087005);

  const hist = {
    series: {
      [RATE_CYCLE_SERIES_KEY]: {
        bot_id: "rf_bonds_rate_cycle",
        account_id: "rf_bonds_rate_cycle",
        points: mixed,
      },
    },
  };
  applyHistoryResets(hist);
  assert.equal(hist.series[RATE_CYCLE_SERIES_KEY].points[0].equity, 300000);
  assert.equal(
    hist.series[RATE_CYCLE_SERIES_KEY].points.some((p) => p.equity < 10),
    false,
  );
});
