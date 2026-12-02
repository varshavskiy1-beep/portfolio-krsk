import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalCurrency } from "./cashCurrency.js";
import { buildSeries, lastEquityValue, resolveEquityPoints } from "./equityChartModel.js";
import {
  formatMoexCryptoWaveEquity,
  formatMoexCryptoWaveMark,
  hasMoexCryptoWaveAccountLine,
  moexCryptoWaveCashLine,
  moexCryptoWaveDescription,
  moexCryptoWaveEquityLine,
  moexCryptoWaveFallbackNote,
  moexCryptoWaveFromStartPctLine,
  moexCryptoWaveHistoryPoints,
  moexCryptoWaveOpenedLine,
  moexCryptoWavePositionSide,
  moexCryptoWaveRegimeLine,
  visibleMoexCryptoWavePositions,
} from "./moexCryptoWaveCard.js";
import { isBlockedStrategyRoute, parsePortalHash } from "./portalRoute.js";
import {
  CNY_MOM_H360_BOT_ID,
  CNY_MOM_H360_TITLE,
  ETH_OKX_MOEX_BOT_ID,
  ETH_OKX_MOEX_TITLE,
  MOEX_CRYPTO_WAVE_ACCOUNT_ID,
  MOEX_CRYPTO_WAVE_BOT_ID,
  MOEX_CRYPTO_WAVE_CANON_ID,
  MOEX_CRYPTO_WAVE_CURRENCY,
  MOEX_CRYPTO_WAVE_LOGIC,
  MOEX_CRYPTO_WAVE_TITLE,
  OFFICE_SIGNALS_COMON_CNY_BOT_ID,
  OFFICE_SIGNALS_COMON_CNY_TITLE,
  accountIdBadge,
  cardSubtitle,
  cardTitle,
  chipLabel,
  hasAccountData,
  isCnyMomH360,
  isEthOkxMoex,
  isHiddenPortalId,
  isHistoryOnlyRubPaper,
  isMoexCryptoWave,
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
    { bot_id: CNY_MOM_H360_BOT_ID, account_id: CNY_MOM_H360_BOT_ID, currency: "RUB", equity: "300000" },
    { bot_id: ETH_OKX_MOEX_BOT_ID, account_id: ETH_OKX_MOEX_BOT_ID, currency: "RUB", equity: "300000" },
    { bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID, account_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID, currency: "RUB", equity: "1000000" },
  ],
};

const PARK_BOOK = {
  bot_id: MOEX_CRYPTO_WAVE_BOT_ID,
  account_id: MOEX_CRYPTO_WAVE_ACCOUNT_ID,
  canonical_id: MOEX_CRYPTO_WAVE_CANON_ID,
  currency: "RUB",
  seed: "500000",
  equity: "499951.01",
  cash: "10001.84",
  updated_utc: "2026-12-02T17:06:27Z",
  as_of: "2026-12-02",
  regime: "LQDT_PARK",
  positions: [
    { symbol: "LQDT", side: "long", qty: "228138", avg_px: "2.1476", mark: "2.1476" },
  ],
  history: [{ t: "2026-12-02", equity: 499951.01 }],
  note: "Бумага. «Крипто-Волна MOEX», старт 500000 RUB. На биржу ордера не идут.",
};

const CRYPTO_LONG_BOOK = {
  ...PARK_BOOK,
  equity: "501250.50",
  cash: "9800.25",
  regime: "CRYPTO_LONG",
  positions: [
    { symbol: "LQDT", side: "long", qty: "210000", avg_px: "2.1476", mark: "2.1500" },
    { symbol: "BTCUSDF", side: "long", qty: "2", avg_px: "89000", mark: "90125.5" },
    { symbol: "ETHUSDF", side: "long", qty: "8", avg_px: "3100", mark: "3125" },
    { symbol: "SOLUSDF", side: "long", qty: "20", avg_px: "140", mark: "142.25" },
    { symbol: "XRPUSDF", side: "long", qty: "100", avg_px: "2.10" },
    { symbol: "TRXUSDF", side: "long", qty: "50", mark: "0.28" },
    { symbol: "BTCUSDF", side: "long", qty: "0", mark: "90125.5" },
  ],
  history: [
    { t: "2026-12-02", equity: "499951.01" },
    { t: "2026-12-03", equity: "501250.50" },
  ],
};

test("fixture without moex-crypto-wave object: shell shows нет данных, no invented 500000", () => {
  const merged = mergePortalAccounts(FEED_WITHOUT.accounts);
  const row = merged.find((a) => a.bot_id === MOEX_CRYPTO_WAVE_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, MOEX_CRYPTO_WAVE_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(hasAccountData(row), false);
  assert.equal(hasMoexCryptoWaveAccountLine(row), false);
  assert.equal(row.equity, undefined);
  assert.equal(row.seed, undefined);
  assert.equal(canonicalCurrency(row), "RUB");
  assert.equal(MOEX_CRYPTO_WAVE_CURRENCY, "RUB");
  assert.equal(cardTitle(row), MOEX_CRYPTO_WAVE_TITLE);
  assert.equal(chipLabel(MOEX_CRYPTO_WAVE_BOT_ID), MOEX_CRYPTO_WAVE_TITLE);
  assert.equal(showsPaperBadge(row), true);
  assert.equal(accountIdBadge(row), MOEX_CRYPTO_WAVE_CANON_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(moexCryptoWaveFromStartPctLine(row), "");
  assert.equal(moexCryptoWaveEquityLine(row), "");
  assert.equal(moexCryptoWaveRegimeLine(row), "");
  assert.equal(moexCryptoWaveCashLine(row), "");
  assert.deepEqual(resolveEquityPoints(row, { series: {} }), []);
  assert.doesNotMatch(cardTitle(row), /Сигналы Офиса|ETH по сигналу OKX|Кватро-360|Юань 360/);
  assert.equal(cardSubtitle(row), MOEX_CRYPTO_WAVE_LOGIC);
  assert.doesNotMatch(cardSubtitle(row), /\bseed\b/i);
  assert.match(cardSubtitle(row), /Long-Only 0,50×/);
  assert.match(cardSubtitle(row), /старт 500 000 ₽/);
  assert.equal(isMoexCryptoWave(row), true);
  assert.equal(isHistoryOnlyRubPaper(row), true);
  assert.equal(isCnyMomH360(row), false);
  assert.equal(isEthOkxMoex(row), false);
  assert.equal(isOfficeSignalsComonCny(row), false);
  assert.equal(isMoexMulti360(row), false);
});

test("LQDT_PARK live snapshot: 499 951,01 ₽, LQDT only, −0,01% from start", () => {
  const merged = mergePortalAccounts([...FEED_WITHOUT.accounts, PARK_BOOK]);
  const row = merged.find((a) => a.bot_id === MOEX_CRYPTO_WAVE_BOT_ID);
  assert.equal(hasAccountData(row), true);
  assert.equal(hasMoexCryptoWaveAccountLine(row), true);
  assert.equal(canonicalCurrency(row), "RUB");
  assert.equal(Number(row.seed), 500000);
  assert.equal(lastEquityValue(row), 499951.01);
  assert.match(formatMoexCryptoWaveEquity(row.equity), /499\s?951,01/);
  assert.match(moexCryptoWaveEquityLine(row), /499\s?951,01 ₽/);
  assert.equal(moexCryptoWaveFromStartPctLine(row), "−0,01% от старта");
  assert.doesNotMatch(moexCryptoWaveFromStartPctLine(row), /seed|\./i);
  assert.match(moexCryptoWaveRegimeLine(row), /LQDT_PARK/);
  assert.match(moexCryptoWaveRegimeLine(row), /все 4 слота 0\/3/);
  assert.match(moexCryptoWaveCashLine(row), /кэш: 10\s?001,84 ₽/);
  const visible = visibleMoexCryptoWavePositions(row).map((p) => `${p.symbol}:${p.side}:${p.qty}`);
  assert.deepEqual(visible, ["LQDT:long:228138"]);
  assert.match(formatMoexCryptoWaveMark(row.positions[0]), /2,1476/);
  assert.equal(showsFreeCash(row), false);
  assert.match(moexCryptoWaveDescription(row), /Крипто-Волна MOEX/);
  assert.doesNotMatch(moexCryptoWaveDescription(row), /\bseed\b/i);
  assert.equal(moexCryptoWaveOpenedLine(row), "Счёт только открыт, история копится.");
  const points = resolveEquityPoints(row, {
    series: {
      "moex_crypto_wave::moex_crypto_wave": {
        points: [{ t: "2026-12-02T17:06:27Z", equity: 499951.01 }],
      },
    },
  });
  assert.equal(points.length, 1);
  assert.equal(points[0].t, "2026-12-02");
  assert.equal(Number(points[0].equity), 499951.01);
  const series = buildSeries(points, 500000, "pct");
  assert.equal(series.length, 1);
  assert.ok(Math.abs(series[0].value + 0.009798) < 1e-6);
});

test("CRYPTO_LONG fixture: four *USDF + LQDT, TRXUSDF and qty 0 hidden", () => {
  const visible = visibleMoexCryptoWavePositions(CRYPTO_LONG_BOOK).map((p) => p.symbol);
  assert.deepEqual(visible, ["LQDT", "BTCUSDF", "ETHUSDF", "SOLUSDF", "XRPUSDF"]);
  assert.equal(visible.includes("TRXUSDF"), false);
  assert.match(moexCryptoWaveRegimeLine(CRYPTO_LONG_BOOK), /CRYPTO_LONG/);
  assert.match(moexCryptoWaveRegimeLine(CRYPTO_LONG_BOOK), /транши \*USDF/);
  assert.match(moexCryptoWaveEquityLine(CRYPTO_LONG_BOOK), /501\s?250,50 ₽/);
  assert.equal(moexCryptoWaveFromStartPctLine(CRYPTO_LONG_BOOK), "+0,25% от старта");
  assert.equal(moexCryptoWaveOpenedLine(CRYPTO_LONG_BOOK), "");
  assert.match(formatMoexCryptoWaveMark(CRYPTO_LONG_BOOK.positions[1]), /90\s?125,5/);
  const xrp = CRYPTO_LONG_BOOK.positions.find((p) => p.symbol === "XRPUSDF");
  assert.match(formatMoexCryptoWaveMark(xrp), /2,1/);
  const points = moexCryptoWaveHistoryPoints(CRYPTO_LONG_BOOK);
  assert.equal(points.length, 2);
  assert.equal(
    moexCryptoWavePositionSide(CRYPTO_LONG_BOOK.positions.find((p) => p.symbol === "BTCUSDF")),
    "long",
  );
});

test("futures notional is not added to equity; cash is book buffer not free money", () => {
  const withNotional = {
    ...PARK_BOOK,
    positions: [
      {
        symbol: "LQDT",
        side: "long",
        qty: "228138",
        avg_px: "2.1476",
        mark: "2.1476",
      },
      {
        symbol: "BTCUSDF",
        side: "long",
        qty: "2",
        mark: "90125.5",
        value_rub: String(2 * 90125.5),
      },
    ],
  };
  assert.equal(lastEquityValue(withNotional), 499951.01);
  assert.notEqual(lastEquityValue(withNotional), 499951.01 + 2 * 90125.5);
  assert.equal(showsFreeCash(withNotional), false);
  assert.match(moexCryptoWaveCashLine(withNotional), /10\s?001,84 ₽/);
});

test("empty equity is нет данных even if the object exists", () => {
  const published = { ...PARK_BOOK, equity: null, history: [], error: "ledger_missing" };
  const merged = mergePortalAccounts([...FEED_WITHOUT.accounts, published]);
  const row = merged.find((a) => a.bot_id === MOEX_CRYPTO_WAVE_BOT_ID);
  assert.equal(hasMoexCryptoWaveAccountLine(row), false);
  assert.equal(moexCryptoWaveFromStartPctLine(row), "");
  assert.deepEqual(moexCryptoWaveHistoryPoints(row), []);
  assert.equal(moexCryptoWaveCashLine(row), "");
  assert.equal(moexCryptoWaveRegimeLine(row), "");
});

test("empty note uses fallback copy without seed", () => {
  const noNote = { ...PARK_BOOK, note: "" };
  assert.equal(moexCryptoWaveDescription(noNote), moexCryptoWaveFallbackNote(noNote));
  assert.match(moexCryptoWaveDescription(noNote), /старт 500\s?000 ₽/);
  assert.match(moexCryptoWaveDescription(noNote), /Long-Only 0,50×/);
  assert.match(moexCryptoWaveDescription(noNote), /На биржу ордера не идут/);
  assert.doesNotMatch(moexCryptoWaveDescription(noNote), /\bseed\b|\/var\/lib|sqlite/i);
});

test("office, ETH and yuan stay separate RUB cards", () => {
  const merged = mergePortalAccounts(FEED_WITHOUT.accounts);
  const office = merged.find((a) => a.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID);
  const eth = merged.find((a) => a.bot_id === ETH_OKX_MOEX_BOT_ID);
  const cny = merged.find((a) => a.bot_id === CNY_MOM_H360_BOT_ID);
  assert.equal(isMoexCryptoWave(office), false);
  assert.equal(isMoexCryptoWave(eth), false);
  assert.equal(isMoexCryptoWave(cny), false);
  assert.equal(moexCryptoWaveFromStartPctLine(office), "");
  assert.equal(cardTitle(office), OFFICE_SIGNALS_COMON_CNY_TITLE);
  assert.equal(cardTitle(eth), ETH_OKX_MOEX_TITLE);
  assert.equal(cardTitle(cny), CNY_MOM_H360_TITLE);
});

test("direct route #/s/moex_crypto_wave is not blocked", () => {
  const route = parsePortalHash("#/s/moex_crypto_wave");
  assert.equal(route.name, "strategy");
  assert.equal(route.botId, MOEX_CRYPTO_WAVE_BOT_ID);
  assert.equal(isBlockedStrategyRoute(route), false);
  assert.equal(isHiddenPortalId(MOEX_CRYPTO_WAVE_BOT_ID), false);
});

test("authored passport validates with zero errors and no seed in UI", () => {
  assert.equal(hasAuthoredPassport(MOEX_CRYPTO_WAVE_BOT_ID), true);
  const p = getPassport(MOEX_CRYPTO_WAVE_BOT_ID);
  assert.equal(p.authored, true);
  assert.equal(p.title, MOEX_CRYPTO_WAVE_TITLE);
  assert.equal(p.accounts[0].currency, "RUB");
  assert.deepEqual(validatePassport(p), []);
  const text = [
    ...p.essence.paragraphs,
    ...p.decisionSteps,
    ...p.parameters.map((r) => `${r.name} ${r.value} ${r.meaning}`),
    ...p.risk.paragraphs,
    ...p.risk.items,
  ].join("\n");
  assert.match(text, /BTCUSDF 35%/);
  assert.match(text, /ETHUSDF 30%/);
  assert.match(text, /SOLUSDF 20%/);
  assert.match(text, /XRPUSDF 15%/);
  assert.match(text, /TRXUSDF исключён/);
  assert.match(text, /Long-Only/);
  assert.match(text, /SMA\(60\)/);
  assert.match(text, /EMA\(10\)/);
  assert.match(text, /Wilder PSAR/);
  assert.match(text, /1Dutc/);
  assert.match(text, /SMA43/);
  assert.match(text, /0,50×/);
  assert.match(text, /EQUITY_VOL_TARGETING_OVERLAY_v1/);
  assert.match(text, /shift\(1\)/);
  assert.match(text, /\+15,0%/);
  assert.match(text, /10:25/);
  assert.match(text, /20:30/);
  assert.match(text, /LQDT@TQBR/);
  assert.match(text, /CAGR \+25,05%/);
  assert.match(text, /MaxDD −8,89%/);
  assert.match(text, /MAR 2,82/);
  assert.match(text, /Sharpe 2,27/);
  assert.match(text, /7\/7 лет/);
  assert.match(text, /\+20,72%/);
  assert.match(text, /MaxDD −3,11%/);
  assert.match(text, /\+1,53%/);
  assert.match(text, /MaxDD −0,98%/);
  assert.match(text, /макс\. ГО 3,01%/);
  assert.match(text, /исторический replay/);
  assert.match(text, /не live/);
  assert.match(text, /ENABLE_EXCHANGE_ORDERS=0/);
  assert.doesNotMatch(text, /\bseed\b/i);
  assert.doesNotMatch(text, /шорт BTCUSDF|шорты \*USDF/i);
  for (const s of passportUiStrings(MOEX_CRYPTO_WAVE_BOT_ID)) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /\/var\/lib|sqlite/, s);
  }
  assert.equal(p.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(p.parameters.find((r) => r.name === "Начальный капитал").value, "нет данных");
  assert.equal(p.testing.status, "needs_data");
  assert.equal(p.testing.backtest, null);
});

test("live snapshot fills начальный капитал without the word seed", () => {
  const live = getPassport(MOEX_CRYPTO_WAVE_BOT_ID, "", PARK_BOOK);
  assert.equal(live.parameters.find((r) => r.name === "Начальный капитал").known, true);
  assert.match(live.parameters.find((r) => r.name === "Начальный капитал").value, /500\s?000\s?₽/);
  assert.doesNotMatch(live.parameters.find((r) => r.name === "Начальный капитал").value, /\bseed\b/i);
});

test("bundled latest.json does not invent a 0 ₽ book for the shell", () => {
  const row = (latest.accounts || []).find((a) => a.bot_id === MOEX_CRYPTO_WAVE_BOT_ID);
  if (!row) {
    assert.equal(hasAccountData({ bot_id: MOEX_CRYPTO_WAVE_BOT_ID, no_data: true }), false);
  } else {
    assert.equal(hasAccountData(row), true);
    assert.equal(row.currency, "RUB");
  }
});

test("empty snapshot history falls back to history.json series", () => {
  const noHist = { ...PARK_BOOK, history: [] };
  const points = resolveEquityPoints(noHist, {
    series: {
      "moex_crypto_wave::moex_crypto_wave": {
        points: [{ t: "2026-12-02T17:06:27Z", equity: 499951.01 }],
      },
    },
  });
  assert.equal(points.length, 1);
  assert.equal(points[0].t, "2026-12-02T17:06:27Z");
  assert.equal(Number(points[0].equity), 499951.01);
});
