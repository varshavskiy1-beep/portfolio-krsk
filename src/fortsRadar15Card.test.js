import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalCurrency } from "./cashCurrency.js";
import { buildSeries, lastEquityValue, resolveEquityPoints, seedPriceLineSpec } from "./equityChartModel.js";
import {
  formatFortsRadarEquity,
  formatFortsRadarMark,
  fortsRadarBookEquity,
  fortsRadarCashLine,
  fortsRadarChartMoneyLabel,
  fortsRadarDescription,
  fortsRadarEquityLine,
  fortsRadarFallbackNote,
  fortsRadarFromStartPctLine,
  fortsRadarHistoryPoints,
  fortsRadarOpenedLine,
  fortsRadarPositionSide,
  fortsRadarRegimeLine,
  hasFortsRadarAccountLine,
  isFortsRadarFuturesSymbol,
  isFortsRadarLqdtSymbol,
  isFortsRadarPaperSymbol,
  visibleFortsRadarPositions,
} from "./fortsRadar15Card.js";
import { parsePortalHash, isBlockedStrategyRoute } from "./portalRoute.js";
import {
  ETH_OKX_MOEX_BOT_ID,
  ETH_OKX_MOEX_TITLE,
  FORTS_ADR_ADAPTIVE_BOT_ID,
  FORTS_ADR_STATIC_BOT_ID,
  FORTS_RADAR_15_ACCOUNT_ID,
  FORTS_RADAR_15_BOT_ID,
  FORTS_RADAR_15_CANON_ID,
  FORTS_RADAR_15_CURRENCY,
  FORTS_RADAR_15_LOGIC,
  FORTS_RADAR_15_TITLE,
  OFFICE_SIGNALS_COMON_CNY_BOT_ID,
  PUMP_RADAR_BOT_ID,
  V6B1_BOT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  accountIdBadge,
  cardSubtitle,
  cardTitle,
  chipLabel,
  hasAccountData,
  isEthOkxMoex,
  isFortsRadar15,
  isHiddenPortalId,
  isHistoryOnlyRubPaper,
  isMoexMulti360,
  isOfficeSignalsComonCny,
  mergePortalAccounts,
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

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const latest = JSON.parse(readFileSync(join(root, "public/data/latest.json"), "utf8"));

const FEED_WITHOUT = {
  accounts: [
    { bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USDT", equity: "10000" },
    { bot_id: ETH_OKX_MOEX_BOT_ID, account_id: ETH_OKX_MOEX_BOT_ID, currency: "RUB", equity: "300000" },
    { bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID, account_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID, currency: "RUB", equity: "1000000" },
  ],
};

const PARK_BOOK = {
  bot_id: FORTS_RADAR_15_BOT_ID,
  account_id: FORTS_RADAR_15_ACCOUNT_ID,
  canonical_id: FORTS_RADAR_15_CANON_ID,
  currency: "RUB",
  seed: "3000000",
  equity: "2999730.03",
  cash: "300001.17",
  updated_utc: "2026-12-03T09:04:26Z",
  as_of: "2026-12-03",
  regime: "LQDT_PARK",
  positions: [
    { symbol: "LQDT", side: "long", qty: "1256623", avg_px: "2.1484", mark: "2.1484" },
  ],
  history: [{ t: "2026-12-03", equity: 2999730.03 }],
};

const ACTIVE_BOOK = {
  ...PARK_BOOK,
  equity: "3012500.50",
  cash: "280010.40",
  regime: "FORTS_ACTIVE",
  positions: [
    { symbol: "LQDT", side: "long", qty: "1100000", avg_px: "2.1484", mark: "2.1500" },
    { symbol: "ALZ6", side: "long", qty: "9", avg_px: "72.1", mark: "73.4" },
    { symbol: "GZZ6", side: "short", qty: "6", avg_px: "128.0", mark: "126.5" },
    { symbol: "BRH7", side: "long", qty: "3", mark: "78.2" },
    { symbol: "SBERF", side: "short", qty: "-12", mark: "310.5" },
    { symbol: "NGZ6", side: "long", qty: "0", mark: "11.1" },
    { symbol: "IDLE", side: "long", qty: "5", mark: "1" },
  ],
  history: [
    { t: "2026-12-03T09:04:26Z", equity: 2999730.03 },
    { t: "2026-12-03T10:20:00Z", equity: 3012500.5 },
  ],
};

const HALTED_BOOK = {
  ...PARK_BOOK,
  equity: "2940000.00",
  cash: "2940000.00",
  regime: "HALTED",
  positions: [],
  history: [
    { t: "2026-12-03", equity: 2999730.03 },
    { t: "2026-12-04", equity: 2940000 },
  ],
};

const STARTING_POOL_ASSETS = [
  "ALRS",
  "CHMFM",
  "COCOA",
  "GAZR",
  "HYDR",
  "MAGN",
  "MGNT",
  "MTLR",
  "NLMK",
  "ORANGE",
  "PLZLM",
  "RUAL",
  "SGZH",
  "VKCO",
  "WUSH",
];

test("fixture without forts_radar_15 object: shell shows нет данных, no invented 3000000", () => {
  const merged = mergePortalAccounts(FEED_WITHOUT.accounts);
  const row = merged.find((a) => a.bot_id === FORTS_RADAR_15_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, FORTS_RADAR_15_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(hasAccountData(row), false);
  assert.equal(hasFortsRadarAccountLine(row), false);
  assert.equal(row.equity, undefined);
  assert.equal(row.seed, undefined);
  assert.equal(canonicalCurrency(row), "RUB");
  assert.equal(FORTS_RADAR_15_CURRENCY, "RUB");
  assert.equal(cardTitle(row), FORTS_RADAR_15_TITLE);
  assert.equal(chipLabel(FORTS_RADAR_15_BOT_ID), FORTS_RADAR_15_TITLE);
  assert.equal(showsPaperBadge(row), true);
  assert.equal(accountIdBadge(row), FORTS_RADAR_15_CANON_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(fortsRadarFromStartPctLine(row), "");
  assert.equal(fortsRadarEquityLine(row), "");
  assert.equal(fortsRadarCashLine(row), "");
  assert.equal(fortsRadarRegimeLine(row), "");
  assert.deepEqual(resolveEquityPoints(row, { series: {} }), []);
  assert.equal(cardSubtitle(row), FORTS_RADAR_15_LOGIC);
  assert.doesNotMatch(cardSubtitle(row), /\bseed\b/i);
  assert.doesNotMatch(cardSubtitle(row), /Live|брокер/i);
  assert.equal(isFortsRadar15(row), true);
  assert.equal(isHistoryOnlyRubPaper(row), true);
  assert.equal(isEthOkxMoex(row), false);
  assert.equal(isOfficeSignalsComonCny(row), false);
  assert.equal(isMoexMulti360(row), false);
  assert.equal(isFortsRadar15({ bot_id: "who_pays", account_id: "paper_forts" }), false);
  assert.equal(isFortsRadar15({ bot_id: FORTS_ADR_STATIC_BOT_ID, account_id: FORTS_ADR_STATIC_BOT_ID }), false);
  assert.equal(isFortsRadar15({ bot_id: FORTS_ADR_ADAPTIVE_BOT_ID, account_id: FORTS_ADR_ADAPTIVE_BOT_ID }), false);
});

test("LQDT_PARK live snapshot: equity and cash in ₽, −0,01% from start, LQDT only", () => {
  const merged = mergePortalAccounts([...FEED_WITHOUT.accounts, PARK_BOOK]);
  const row = merged.find((a) => a.bot_id === FORTS_RADAR_15_BOT_ID);
  assert.equal(hasAccountData(row), true);
  assert.equal(hasFortsRadarAccountLine(row), true);
  assert.equal(canonicalCurrency(row), "RUB");
  assert.equal(Number(row.seed), 3000000);
  assert.equal(lastEquityValue(row), 2999730.03);
  assert.equal(fortsRadarBookEquity(row), 2999730.03);
  assert.match(formatFortsRadarEquity(row.equity), /2\s?999\s?730,03/);
  assert.match(fortsRadarEquityLine(row), /2\s?999\s?730,03 ₽/);
  assert.match(fortsRadarCashLine(row), /кэш: 300\s?001,17 ₽/);
  assert.equal(fortsRadarFromStartPctLine(row), "−0,01% от старта");
  assert.doesNotMatch(fortsRadarFromStartPctLine(row), /seed|\./i);
  assert.match(fortsRadarRegimeLine(row), /LQDT_PARK/);
  assert.match(fortsRadarRegimeLine(row), /LQDT/);
  assert.doesNotMatch(fortsRadarRegimeLine(row), /FORTS_ACTIVE|HALTED/);
  const visible = visibleFortsRadarPositions(row).map((p) => `${p.symbol}:${p.side}:${p.qty}`);
  assert.deepEqual(visible, ["LQDT:long:1256623"]);
  assert.match(formatFortsRadarMark(row.positions[0]), /2,1484|2.1484/);
  assert.equal(showsFreeCash(row), false);
  assert.equal(fortsRadarChartMoneyLabel(), "₽");
  assert.equal(fortsRadarOpenedLine(row), "Счёт только открыт, история копится.");
  const notional = 1256623 * 2.1484;
  assert.notEqual(lastEquityValue(row), 2999730.03 + notional);
  const points = resolveEquityPoints(row, { series: {} });
  assert.equal(points.length, 1);
  assert.equal(Number(points[0].equity), 2999730.03);
  const pct = buildSeries(points, 3000000, "pct");
  assert.equal(pct.length, 1);
  assert.ok(pct[0].value < 0);
  assert.deepEqual(seedPriceLineSpec(3000000, "money"), { price: 3000000, title: "начальный капитал" });
});

test("FORTS_ACTIVE: dynamic long/short FORTS + LQDT, no 15-ticker allowlist, qty 0 hidden", () => {
  const visible = visibleFortsRadarPositions(ACTIVE_BOOK);
  assert.deepEqual(
    visible.map((p) => `${p.symbol}:${p.side}:${p.qty}`),
    ["LQDT:long:1100000", "ALZ6:long:9", "GZZ6:short:6", "BRH7:long:3", "SBERF:short:12"],
  );
  assert.equal(visible.some((p) => p.symbol === "NGZ6"), false);
  assert.equal(visible.some((p) => p.symbol === "IDLE"), false);
  assert.equal(isFortsRadarLqdtSymbol("LQDT"), true);
  assert.equal(isFortsRadarFuturesSymbol("BRH7"), true);
  assert.equal(isFortsRadarFuturesSymbol("SBERF"), true);
  assert.equal(isFortsRadarFuturesSymbol("NGZ6"), true);
  assert.equal(isFortsRadarPaperSymbol("IDLE"), false);
  for (const asset of STARTING_POOL_ASSETS) {
    assert.equal(isFortsRadarFuturesSymbol(asset), false, `${asset} is an asset code, not a contract filter`);
  }
  assert.equal(isFortsRadarFuturesSymbol("BRH7"), true);
  assert.equal(STARTING_POOL_ASSETS.includes("BRH7"), false);
  assert.equal(STARTING_POOL_ASSETS.includes("SBERF"), false);
  assert.equal(fortsRadarPositionSide(visible.find((p) => p.symbol === "GZZ6")), "short");
  assert.equal(fortsRadarPositionSide(visible.find((p) => p.symbol === "SBERF")), "short");
  assert.equal(fortsRadarPositionSide(visible.find((p) => p.symbol === "ALZ6")), "long");
  assert.match(formatFortsRadarMark(visible.find((p) => p.symbol === "BRH7")), /78,2|78.2/);
  assert.match(fortsRadarRegimeLine(ACTIVE_BOOK), /FORTS_ACTIVE/);
  assert.match(fortsRadarEquityLine(ACTIVE_BOOK), /3\s?012\s?500,50 ₽/);
  assert.equal(fortsRadarFromStartPctLine(ACTIVE_BOOK), "+0,42% от старта");
  const futuresNotional = 9 * 73.4 + 6 * 126.5 + 3 * 78.2 + 12 * 310.5;
  assert.equal(lastEquityValue(ACTIVE_BOOK), 3012500.5);
  assert.notEqual(lastEquityValue(ACTIVE_BOOK), 3012500.5 + futuresNotional);
  const points = fortsRadarHistoryPoints(ACTIVE_BOOK);
  assert.equal(points.length, 2);
  assert.equal(fortsRadarOpenedLine(ACTIVE_BOOK, points), "");
});

test("HALTED regime is shown; empty positions stay empty", () => {
  assert.match(fortsRadarRegimeLine(HALTED_BOOK), /HALTED/);
  assert.match(fortsRadarRegimeLine(HALTED_BOOK), /стоп|авари/);
  assert.deepEqual(visibleFortsRadarPositions(HALTED_BOOK), []);
  assert.match(fortsRadarEquityLine(HALTED_BOOK), /2\s?940\s?000,00 ₽/);
  assert.equal(fortsRadarFromStartPctLine(HALTED_BOOK), "−2,00% от старта");
  assert.equal(fortsRadarOpenedLine(HALTED_BOOK), "");
});

test("history.series fallback when snapshot curve is empty; live history wins over stale series", () => {
  const noCurve = { ...PARK_BOOK, history: [] };
  const stored = {
    series: {
      "forts_radar_15::forts_radar_15": {
        points: [{ t: "2026-12-03T09:04:26Z", equity: 2999730.03 }],
      },
    },
  };
  const fromStore = fortsRadarHistoryPoints(noCurve, stored);
  assert.equal(fromStore.length, 1);
  assert.equal(Number(fromStore[0].equity), 2999730.03);
  const stale = {
    series: {
      "forts_radar_15::forts_radar_15": {
        points: [{ t: "2020-01-01T00:00:00Z", equity: 5000000 }],
      },
    },
  };
  const live = resolveEquityPoints(PARK_BOOK, stale);
  assert.equal(live.length, 1);
  assert.equal(Number(live[0].equity), 2999730.03);
  assert.ok(live.every((p) => Number(p.equity) !== 5000000));
  const shell = {
    bot_id: FORTS_RADAR_15_BOT_ID,
    account_id: FORTS_RADAR_15_ACCOUNT_ID,
    currency: "RUB",
    no_data: true,
  };
  assert.deepEqual(resolveEquityPoints(shell, stored), []);
});

test("empty equity is нет данных even if the object exists", () => {
  const published = { ...PARK_BOOK, equity: null, history: [], error: "ledger_missing" };
  const merged = mergePortalAccounts([...FEED_WITHOUT.accounts, published]);
  const row = merged.find((a) => a.bot_id === FORTS_RADAR_15_BOT_ID);
  assert.equal(hasFortsRadarAccountLine(row), false);
  assert.equal(fortsRadarFromStartPctLine(row), "");
  assert.equal(fortsRadarCashLine(row), "");
  assert.deepEqual(fortsRadarHistoryPoints(row), []);
});

test("empty note uses fallback copy without seed; currency forced to RUB", () => {
  const noNote = { ...PARK_BOOK, note: "", currency: "USD" };
  assert.equal(fortsRadarDescription(noNote), fortsRadarFallbackNote(noNote));
  assert.match(fortsRadarDescription(noNote), /старт 3\s?000\s?000 ₽/);
  assert.match(fortsRadarDescription(noNote), /Long\+Short/);
  assert.match(fortsRadarDescription(noNote), /На биржу ордера не идут/);
  assert.doesNotMatch(fortsRadarDescription(noNote), /\bseed\b|\/var\/lib|sqlite/i);
  assert.equal(canonicalCurrency({ bot_id: FORTS_RADAR_15_BOT_ID, account_id: FORTS_RADAR_15_ACCOUNT_ID, currency: "USD" }), "RUB");
  assert.equal(
    canonicalCurrency({
      bot_id: FORTS_RADAR_15_BOT_ID,
      account_id: FORTS_RADAR_15_ACCOUNT_ID,
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
});

test("direct route #/s/forts_radar_15 is not blocked; retired FORTS ADR stays hidden", () => {
  const route = parsePortalHash("#/s/forts_radar_15");
  assert.equal(route.name, "strategy");
  assert.equal(route.botId, FORTS_RADAR_15_BOT_ID);
  assert.equal(isBlockedStrategyRoute(route), false);
  assert.equal(isHiddenPortalId(FORTS_RADAR_15_BOT_ID), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/forts_adr_static")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/forts_adr_adaptive")), true);
  assert.equal(isHiddenPortalId(FORTS_ADR_STATIC_BOT_ID), true);
  assert.equal(isHiddenPortalId(FORTS_ADR_ADAPTIVE_BOT_ID), true);
});

test("authored passport validates with zero errors and no seed in UI", () => {
  assert.equal(hasAuthoredPassport(FORTS_RADAR_15_BOT_ID), true);
  const p = getPassport(FORTS_RADAR_15_BOT_ID);
  assert.equal(p.authored, true);
  assert.equal(p.title, FORTS_RADAR_15_TITLE);
  assert.equal(p.accounts[0].currency, "RUB");
  assert.deepEqual(validatePassport(p), []);
  const text = [
    ...p.essence.paragraphs,
    ...p.decisionSteps,
    ...p.parameters.map((r) => `${r.name} ${r.value} ${r.meaning}`),
    ...p.risk.paragraphs,
    ...p.risk.items,
  ].join("\n");
  assert.match(text, /Long\+Short/);
  assert.match(text, /физическ/);
  assert.match(text, /Топ-15/);
  assert.match(text, /50 млн/);
  assert.match(text, /Graceful Exit/);
  assert.match(text, /SMA\(60\)/);
  assert.match(text, /Wilder PSAR/);
  assert.match(text, /1,5×/);
  assert.match(text, /LQDT@TQBR/);
  assert.match(text, /19:20/);
  assert.match(text, /19:40/);
  assert.match(text, /CAGR \+52,7%/);
  assert.match(text, /MaxDD −5,6%/);
  assert.match(text, /MAR 9,43/);
  assert.match(text, /Sharpe 3,18/);
  assert.match(text, /CAGR \+32,8%/);
  assert.match(text, /MaxDD −8,0%/);
  assert.match(text, /40\/40/);
  assert.match(text, /19\/19/);
  assert.match(text, /\+6,17%/);
  assert.match(text, /\+4,98%/);
  assert.match(text, /22,46%/);
  assert.match(text, /b403eaa/);
  assert.match(text, /не кривая кабинета/);
  assert.match(text, /не live/);
  assert.match(text, /ALRS/);
  assert.match(text, /не фильтр/);
  assert.doesNotMatch(text, /\bseed\b/i);
  assert.match(text, /не режим Long-Only|не Long-Only/);
  for (const s of passportUiStrings(FORTS_RADAR_15_BOT_ID)) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /\/var\/lib|sqlite/, s);
  }
  assert.equal(p.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(p.parameters.find((r) => r.name === "Начальный капитал").value, "нет данных");
  assert.equal(p.testing.status, "needs_data");
  assert.equal(p.testing.walkForward, null);
  assert.equal(p.testing.backtest, null);
  const live = getPassport(FORTS_RADAR_15_BOT_ID, "", PARK_BOOK);
  assert.equal(live.parameters.find((r) => r.name === "Начальный капитал").known, true);
  assert.match(live.parameters.find((r) => r.name === "Начальный капитал").value, /3\s?000\s?000\s?₽/);
  assert.doesNotMatch(live.parameters.find((r) => r.name === "Начальный капитал").value, /\bseed\b/i);
});

test("neighbor RUB cards stay separate; retired ids stay hidden; who_pays paper_forts is not this card", () => {
  const merged = mergePortalAccounts(FEED_WITHOUT.accounts);
  assert.equal(cardTitle(merged.find((a) => a.bot_id === ETH_OKX_MOEX_BOT_ID)), ETH_OKX_MOEX_TITLE);
  assert.equal(isFortsRadar15(merged.find((a) => a.bot_id === ETH_OKX_MOEX_BOT_ID)), false);
  assert.equal(isFortsRadar15({ bot_id: "who_pays", account_id: "paper_forts" }), false);
  for (const id of [
    V6B1_BOT_ID,
    WHO_PAYS_US_EQ_ACCOUNT_ID,
    "paper_crypto_spot",
    PUMP_RADAR_BOT_ID,
    FORTS_ADR_ADAPTIVE_BOT_ID,
    FORTS_ADR_STATIC_BOT_ID,
    "paper_block2",
  ]) {
    assert.equal(isHiddenPortalId(id), true, id);
  }
  const row = (latest.accounts || []).find((a) => a.bot_id === FORTS_RADAR_15_BOT_ID);
  if (!row) {
    assert.equal(hasAccountData({ bot_id: FORTS_RADAR_15_BOT_ID, no_data: true }), false);
  }
});
