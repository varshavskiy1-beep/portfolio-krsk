import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalCurrency } from "./cashCurrency.js";
import { lastEquityValue, resolveEquityPoints } from "./equityChartModel.js";
import { isBlockedStrategyRoute, parsePortalHash } from "./portalRoute.js";
import {
  PAPER_NOT_LIVE_EXCLUDED,
  PORTAL_SHELLS,
  US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
  US_MMA_CASH_PLUS_V2_BOT_ID,
  US_MMA_CASH_PLUS_V2_CANON_ID,
  US_MMA_CASH_PLUS_V2_CURRENCY,
  US_MMA_CASH_PLUS_V2_LOGIC,
  US_MMA_CASH_PLUS_V2_TITLE,
  accountIdBadge,
  cardSubtitle,
  cardTitle,
  chipLabel,
  displayTitle,
  hasAccountData,
  isUsMmaCashPlusV2,
  mergePortalAccounts,
  portalExcluded,
  showsFreeCash,
  showsPaperBadge,
  underTitleLabel,
} from "./strategyMeta.js";
import {
  getPassport,
  hasAuthoredPassport,
  passportUiStrings,
  validatePassport,
} from "./strategyPassport.js";
import { displayNote } from "./uiCopy.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const latest = JSON.parse(readFileSync(join(root, "public/data/latest.json"), "utf8"));

const SUBTITLE =
  "USD ETF Long-Only под Финам ЕДП ММА: BOXX/JAAA/SRLN + IAU/UUP тренд + DBMF, кредитный гейт VIX/HYG, старт $15 000. На биржу ордера не идут.";

const SHELL_ACC = {
  bot_id: US_MMA_CASH_PLUS_V2_BOT_ID,
  account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
};

const PUBLISHED = {
  bot_id: US_MMA_CASH_PLUS_V2_BOT_ID,
  account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
  currency: "USD",
  seed: "15000",
  equity: "15025",
  cash: "120.5",
  as_of: "2026-12-04",
  updated_utc: "2026-12-04T21:00:00Z",
  positions: [
    { symbol: "BOXX@BATS", side: "long", qty: "100", avg_px: "110.2", mark: "110.4" },
    { symbol: "JAAA@ARCX", side: "long", qty: "50", avg_px: "50.1", mark: "50.2" },
  ],
  equity_curve: [
    { t: "2026-12-03", equity: 15010 },
    { t: "2026-12-04", equity: 15025 },
  ],
  note: "Бумага. «Долларовый Щит ETF», US ETF ЕДП ММА, старт 15000 USD. На биржу ордера не идут.",
};

test("identifiers: title, badge, subtitle, USD, route", () => {
  assert.equal(US_MMA_CASH_PLUS_V2_BOT_ID, "us_mma_cash_plus_v2");
  assert.equal(US_MMA_CASH_PLUS_V2_ACCOUNT_ID, "us_mma_cash_plus_v2");
  assert.equal(US_MMA_CASH_PLUS_V2_CANON_ID, "US_MMA_CASH_PLUS_ETF_V2");
  assert.equal(US_MMA_CASH_PLUS_V2_TITLE, "Долларовый Щит ETF");
  assert.equal(US_MMA_CASH_PLUS_V2_CURRENCY, "USD");
  assert.equal(US_MMA_CASH_PLUS_V2_LOGIC, SUBTITLE);
  assert.equal(displayTitle(SHELL_ACC), US_MMA_CASH_PLUS_V2_TITLE);
  assert.equal(cardTitle(SHELL_ACC), US_MMA_CASH_PLUS_V2_TITLE);
  assert.equal(chipLabel(US_MMA_CASH_PLUS_V2_BOT_ID), US_MMA_CASH_PLUS_V2_TITLE);
  assert.equal(cardSubtitle(SHELL_ACC), SUBTITLE);
  assert.equal(accountIdBadge(SHELL_ACC), US_MMA_CASH_PLUS_V2_CANON_ID);
  assert.equal(underTitleLabel(SHELL_ACC), null);
  assert.equal(showsPaperBadge(SHELL_ACC), true);
  assert.equal(canonicalCurrency(SHELL_ACC), "USD");
  const route = parsePortalHash("#/s/us_mma_cash_plus_v2");
  assert.equal(route.name, "strategy");
  assert.equal(route.botId, US_MMA_CASH_PLUS_V2_BOT_ID);
  assert.equal(isBlockedStrategyRoute(route), false);
});

test("shell is on the dashboard as нет данных until the feed has the account", () => {
  assert.equal(
    (latest.accounts || []).some(
      (a) => a.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID || a.account_id === US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
    ),
    false,
  );
  const merged = mergePortalAccounts(latest.accounts);
  const rows = merged.filter((a) => a.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID);
  assert.equal(rows.length, 1);
  const row = rows[0];
  assert.equal(row.account_id, US_MMA_CASH_PLUS_V2_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "USD");
  assert.equal(row.seed, "15000");
  assert.equal(row.equity, undefined);
  assert.notEqual(row.equity, 0);
  assert.notEqual(row.equity, "0");
  assert.equal(hasAccountData(row), false);
  assert.equal(isUsMmaCashPlusV2(row), true);
  assert.equal(showsFreeCash(row), false);
  assert.deepEqual(resolveEquityPoints(row, { series: {} }), []);
  assert.equal(lastEquityValue(row), null);
  assert.equal(PAPER_NOT_LIVE_EXCLUDED.has(US_MMA_CASH_PLUS_V2_BOT_ID), true);
  assert.ok(PORTAL_SHELLS.some((s) => s.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID));
  assert.equal(
    portalExcluded([{ id: US_MMA_CASH_PLUS_V2_BOT_ID, reason: "live cluster" }]).length,
    0,
  );
});

test("empty / error equity is нет данных, never $0", () => {
  assert.equal(
    hasAccountData({
      ...SHELL_ACC,
      error: "ledger_missing",
      equity: [],
      equity_curve: [],
      seed: "15000",
    }),
    false,
  );
  assert.equal(
    hasAccountData({
      ...SHELL_ACC,
      error: "no_equity_yet",
      equity: null,
      seed: "15000",
    }),
    false,
  );
  assert.equal(hasAccountData({ ...SHELL_ACC, no_data: true, seed: "15000" }), false);
  assert.deepEqual(
    resolveEquityPoints(
      { ...SHELL_ACC, error: "timeout", equity: [], seed: "15000" },
      { series: {} },
    ),
    [],
  );
  assert.equal(lastEquityValue({ ...SHELL_ACC, error: "timeout", equity: [] }), null);
});

test("published equity_ro.v1 book replaces the shell and stays USD", () => {
  const merged = mergePortalAccounts([PUBLISHED]);
  const rows = merged.filter((a) => a.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID);
  assert.equal(rows.length, 1);
  const row = rows[0];
  assert.equal(row.no_data, undefined);
  assert.equal(hasAccountData(row), true);
  assert.equal(row.equity, "15025");
  assert.equal(row.cash, "120.5");
  assert.equal(row.seed, "15000");
  assert.equal(canonicalCurrency(row), "USD");
  assert.equal(canonicalCurrency({ ...row, currency: "USDT" }), "USD");
  assert.equal(canonicalCurrency({ ...row, venue: "US_EQ", currency: "RUB" }), "USD");
  assert.equal(showsFreeCash(row), true);
  assert.equal(lastEquityValue(row), 15025);
  const pts = resolveEquityPoints(row, null);
  assert.deepEqual(pts, PUBLISHED.equity_curve);
  assert.equal(row.positions[0].avg_px, "110.2");
  assert.equal(row.positions[0].mark, "110.4");
  assert.equal(displayNote(row.note, row), row.note);
  assert.doesNotMatch(displayNote(row.note, row), /\bseed\b/i);
});

test("authored passport: long-only paper USD, weights, gate, metrics, no seed word", () => {
  assert.equal(hasAuthoredPassport(US_MMA_CASH_PLUS_V2_BOT_ID), true);
  const p = getPassport(US_MMA_CASH_PLUS_V2_BOT_ID);
  assert.equal(p.authored, true);
  assert.equal(p.title, US_MMA_CASH_PLUS_V2_TITLE);
  assert.equal(p.accounts[0].currency, "USD");
  assert.deepEqual(validatePassport(p), []);
  const text = [p.essence.paragraphs.join("\n"), p.decisionSteps.join("\n")].join("\n");
  assert.match(text, /Long-Only/);
  assert.match(text, /0% маржи/);
  assert.match(text, /0% шортов/);
  assert.match(text, /Sell-first → Buy/);
  assert.match(text, /целые паи/);
  assert.match(text, /JAAA core 30%/);
  assert.match(text, /gated 25%/);
  assert.match(text, /SRLN gated 10%/);
  assert.match(text, /IAU\/UUP trend 10%/);
  assert.match(text, /35\/65/);
  assert.match(text, /DBMF 10%/);
  assert.match(text, /BOXX 15–60%/);
  assert.match(text, /VIX≤19/);
  assert.match(text, /HYG≥SMA60/);
  assert.match(text, /VIX≥27/);
  assert.match(text, /0\.98×SMA60/);
  assert.match(text, /SMA150/);
  assert.match(text, /deadband 1\.5%/);
  assert.match(text, /fee cushion 0\.2%/);
  assert.match(text, /\$8000/);
  assert.match(text, /12 б\.п\./);
  assert.match(text, /BOXX@BATS/);
  assert.match(text, /JAAA@ARCX/);
  assert.match(text, /SRLN@ARCX/);
  assert.match(text, /IAU@ARCX/);
  assert.match(text, /UUP@ARCX/);
  assert.match(text, /DBMF@ARCX/);
  assert.match(text, /@MISX/);
  assert.match(text, /@RUSX/);
  assert.match(text, /SGOV@ARCX/);
  assert.match(text, /\+2\.87%/);
  assert.match(text, /−2\.24%/);
  assert.match(text, /\+4\.79%/);
  assert.match(text, /−1\.86%/);
  assert.match(text, /\+5\.98%/);
  assert.match(text, /−1\.92%/);
  assert.match(text, /\$15 025/);
  assert.match(text, /\+2\.5%/);
  assert.match(text, /−0\.49%/);
  assert.match(p.essence.paragraphs.join("\n"), /нет данных/);
  assert.match(p.essence.paragraphs.join("\n"), /ENABLE_EXCHANGE_ORDERS=0/);
  const seedRow = p.parameters.find((r) => r.name === "Начальный капитал");
  assert.equal(seedRow.known, true);
  assert.match(seedRow.value, /15 000 USD/);
  assert.equal(p.parameters.find((r) => r.name === "Канон (документация)").value, US_MMA_CASH_PLUS_V2_CANON_ID);
  assert.equal(p.parameters.find((r) => r.name === "Валюта счёта").value, "USD");
  assert.match(p.parameters.find((r) => r.name === "Комиссия").value, /12 б\.п\./);
  assert.doesNotMatch(p.essence.paragraphs.join("\n"), /\bseed\b/i);
  for (const s of passportUiStrings(US_MMA_CASH_PLUS_V2_BOT_ID)) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
  }
});
