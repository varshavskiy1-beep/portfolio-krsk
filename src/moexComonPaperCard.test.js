import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalCurrency } from "./cashCurrency.js";
import { lastEquityValue, resolveEquityPoints } from "./equityChartModel.js";
import {
  formatMoexComonPaperMark,
  hasMoexComonPaperAccountLine,
  moexComonPaperBookEquity,
  moexComonPaperDescription,
  moexComonPaperEquityLine,
  moexComonPaperFromStartPctLine,
  moexComonPaperHistoryPoints,
  moexComonPaperPureNavLine,
  visibleMoexComonPaperPositions,
} from "./moexComonPaperCard.js";
import { parsePortalHash, isBlockedStrategyRoute } from "./portalRoute.js";
import {
  MOEX_COMON_P1_ACCOUNT_ID,
  MOEX_COMON_P1_BOT_ID,
  MOEX_COMON_P1_CANON_ID,
  MOEX_COMON_P1_TITLE,
  MOEX_COMON_P3_ACCOUNT_ID,
  MOEX_COMON_P3_BOT_ID,
  MOEX_COMON_P3_CANON_ID,
  MOEX_COMON_P3_TITLE,
  OFFICE_SIGNALS_COMON_CNY_BOT_ID,
  RF_CONSERVATIVE_BOT_ID,
  accountIdBadge,
  cardSubtitle,
  cardTitle,
  chipLabel,
  hasAccountData,
  isHistoryOnlyRubPaper,
  isMoexComonP1,
  isMoexComonP3,
  isMoexComonPaper,
  isOfficeSignalsComonCny,
  isRfConservative,
  mergePortalAccounts,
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
    { bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USD", equity: "10000" },
    { bot_id: RF_CONSERVATIVE_BOT_ID, account_id: RF_CONSERVATIVE_BOT_ID, currency: "RUB", equity: "50000" },
    {
      bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID,
      account_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID,
      currency: "RUB",
      equity: "1000000",
    },
  ],
};

const P1_BOOK = {
  bot_id: "moex_comon_p1",
  account_id: "moex_comon_p1",
  canonical_id: "MOEX_Comon_P1_NonQual_1x",
  currency: "RUB",
  seed: "1000000",
  equity: "1000155.70",
  nav_pure_rub: "999751.70",
  nav_lqdt_rub: "1000155.70",
  cash: null,
  updated_utc: "2026-12-23T09:21:33Z",
  as_of: "2026-12-23",
  equity_curve: [{ t: "2026-12-23T08:05:00Z", equity: "1000155.70" }],
  positions: [
    { symbol: "USDRUBF", side: "long", qty: "2" },
    { symbol: "IMOEXF", side: "short", qty: "9" },
    { symbol: "RGBIF", side: "short", qty: "20" },
    { symbol: "SRH7", side: "short", qty: "6" },
    { symbol: "GZH7", side: "short", qty: "8" },
    { symbol: "VBH7", side: "short", qty: "10" },
  ],
  note: "Бумага. MOEX Comon P1, неквал, плечо 1.0×, старт 1 000 000 RUB. На карточке главное эквити — NAV с LQDT. Чистый NAV показан отдельно. AUM 100 млн ₽ — режим ёмкости Comon, не банк карточки. На биржу ордера не идут.",
};

const P3_BOOK = {
  bot_id: "moex_comon_p3",
  account_id: "moex_comon_p3",
  canonical_id: "MOEX_Comon_P3_Qual_15x",
  currency: "RUB",
  seed: "1000000",
  equity: "999783.27",
  nav_pure_rub: "999783.27",
  nav_lqdt_rub: "999783.27",
  cash: null,
  updated_utc: "2026-12-23T09:22:06Z",
  as_of: "2026-12-23",
  equity_curve: [{ t: "2026-12-23T08:05:00Z", equity: "999783.27" }],
  positions: [
    { symbol: "USDRUBF", side: "long", qty: "1" },
    { symbol: "IMOEXF", side: "short", qty: "9" },
    { symbol: "RGBIF", side: "short", qty: "16" },
    { symbol: "SRH7", side: "short", qty: "6" },
    { symbol: "GZH7", side: "short", qty: "7" },
    { symbol: "VBH7", side: "short", qty: "9" },
  ],
  note: "Бумага. MOEX Comon P3, квал, плечо 1.5×, старт 1 000 000 RUB. Слоты 11:00 и 17:00 МСК, утро — только первый транш TWAP. Главное эквити — NAV с LQDT. Чистый NAV показан отдельно. AUM 300 млн ₽ — режим ёмкости Comon, не банк карточки. На биржу ордера не идут.",
};

test("identifiers: two separate paper cards, RUB, titles, canon ids", () => {
  assert.equal(MOEX_COMON_P1_BOT_ID, "moex_comon_p1");
  assert.equal(MOEX_COMON_P1_ACCOUNT_ID, "moex_comon_p1");
  assert.equal(MOEX_COMON_P1_CANON_ID, "MOEX_Comon_P1_NonQual_1x");
  assert.equal(MOEX_COMON_P1_TITLE, "Комон Ансамбль трендов 1× (неквал)");
  assert.equal(MOEX_COMON_P3_BOT_ID, "moex_comon_p3");
  assert.equal(MOEX_COMON_P3_ACCOUNT_ID, "moex_comon_p3");
  assert.equal(MOEX_COMON_P3_CANON_ID, "MOEX_Comon_P3_Qual_15x");
  assert.equal(MOEX_COMON_P3_TITLE, "Комон Ансамбль трендов 1.5× (квал)");
  assert.equal(cardTitle({ bot_id: MOEX_COMON_P1_BOT_ID, account_id: MOEX_COMON_P1_ACCOUNT_ID }), MOEX_COMON_P1_TITLE);
  assert.equal(cardTitle({ bot_id: MOEX_COMON_P3_BOT_ID, account_id: MOEX_COMON_P3_ACCOUNT_ID }), MOEX_COMON_P3_TITLE);
  assert.equal(chipLabel(MOEX_COMON_P1_BOT_ID), MOEX_COMON_P1_TITLE);
  assert.equal(chipLabel(MOEX_COMON_P3_BOT_ID), MOEX_COMON_P3_TITLE);
  assert.equal(
    cardTitle({
      bot_id: MOEX_COMON_P1_BOT_ID,
      account_id: MOEX_COMON_P1_ACCOUNT_ID,
      display_name: "MOEX Comon P1 · неквал 1.0×",
    }),
    MOEX_COMON_P1_TITLE,
  );
  assert.equal(
    cardTitle({
      bot_id: MOEX_COMON_P3_BOT_ID,
      account_id: MOEX_COMON_P3_ACCOUNT_ID,
      display_name: "MOEX Comon P3 · квал 1.5×",
    }),
    MOEX_COMON_P3_TITLE,
  );
  assert.doesNotMatch(cardTitle({ bot_id: MOEX_COMON_P1_BOT_ID, account_id: MOEX_COMON_P1_ACCOUNT_ID }), /MOEX Comon P1/);
  assert.doesNotMatch(cardTitle({ bot_id: MOEX_COMON_P3_BOT_ID, account_id: MOEX_COMON_P3_ACCOUNT_ID }), /MOEX Comon P3/);
  assert.doesNotMatch(chipLabel(MOEX_COMON_P1_BOT_ID), /MOEX Comon P1 · неквал/);
  assert.doesNotMatch(chipLabel(MOEX_COMON_P3_BOT_ID), /MOEX Comon P3 · квал/);
  assert.equal(isMoexComonP1(P1_BOOK), true);
  assert.equal(isMoexComonP3(P1_BOOK), false);
  assert.equal(isMoexComonP3(P3_BOOK), true);
  assert.equal(isMoexComonP1(P3_BOOK), false);
  assert.equal(isMoexComonPaper(P1_BOOK), true);
  assert.equal(isRfConservative(P1_BOOK), false);
  assert.equal(isOfficeSignalsComonCny(P1_BOOK), false);
  assert.equal(parsePortalHash("#/s/moex_comon_p1").botId, "moex_comon_p1");
  assert.equal(parsePortalHash("#/s/moex_comon_p3").botId, "moex_comon_p3");
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_comon_p1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_comon_p3")), false);
});

test("fixture without P1/P3: two shells show нет данных, no invented 1000000", () => {
  const merged = mergePortalAccounts(FEED_WITHOUT.accounts);
  const p1 = merged.find((a) => a.bot_id === MOEX_COMON_P1_BOT_ID);
  const p3 = merged.find((a) => a.bot_id === MOEX_COMON_P3_BOT_ID);
  assert.ok(p1);
  assert.ok(p3);
  assert.equal(p1.account_id, MOEX_COMON_P1_ACCOUNT_ID);
  assert.equal(p3.account_id, MOEX_COMON_P3_ACCOUNT_ID);
  for (const row of [p1, p3]) {
    assert.equal(row.no_data, true);
    assert.equal(hasAccountData(row), false);
    assert.equal(hasMoexComonPaperAccountLine(row), false);
    assert.equal(row.equity, undefined);
    assert.equal(row.seed, undefined);
    assert.equal(canonicalCurrency(row), "RUB");
    assert.equal(showsPaperBadge(row), true);
    assert.equal(underTitleLabel(row), null);
    assert.equal(moexComonPaperEquityLine(row), "");
    assert.equal(moexComonPaperPureNavLine(row), "");
    assert.equal(moexComonPaperFromStartPctLine(row), "");
    assert.equal(moexComonPaperBookEquity(row), null);
    assert.deepEqual(resolveEquityPoints(row, { series: {} }), []);
    assert.equal(isHistoryOnlyRubPaper(row), true);
    assert.doesNotMatch(JSON.stringify(row), /1000000|1 000 000|999751|1000155|999783/);
  }
  assert.equal(cardTitle(p1), MOEX_COMON_P1_TITLE);
  assert.equal(cardTitle(p3), MOEX_COMON_P3_TITLE);
  assert.equal(accountIdBadge(p1), MOEX_COMON_P1_CANON_ID);
  assert.equal(accountIdBadge(p3), MOEX_COMON_P3_CANON_ID);
  assert.match(cardSubtitle(p1), /старт 1 000 000 ₽/);
  assert.match(cardSubtitle(p3), /старт 1 000 000 ₽/);
  assert.match(cardSubtitle(p1), /AUM 100 млн ₽/);
  assert.match(cardSubtitle(p3), /AUM 300 млн ₽/);
  assert.doesNotMatch(cardSubtitle(p1), /\bseed\b/i);
  assert.doesNotMatch(cardSubtitle(p3), /\bseed\b/i);
  const rf = merged.find((a) => a.bot_id === RF_CONSERVATIVE_BOT_ID);
  const office = merged.find((a) => a.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID);
  assert.equal(rf.equity, "50000");
  assert.equal(office.equity, "1000000");
  assert.equal(isMoexComonPaper(rf), false);
  assert.equal(isMoexComonPaper(office), false);
});

test("published P1/P3 books: main equity is nav_lqdt_rub, pure NAV separate, chart by LQDT NAV", () => {
  const merged = mergePortalAccounts([...FEED_WITHOUT.accounts, P1_BOOK, P3_BOOK]);
  const p1 = merged.find((a) => a.bot_id === MOEX_COMON_P1_BOT_ID);
  const p3 = merged.find((a) => a.bot_id === MOEX_COMON_P3_BOT_ID);
  assert.equal(p1.no_data, undefined);
  assert.equal(p3.no_data, undefined);
  assert.equal(hasMoexComonPaperAccountLine(p1), true);
  assert.equal(hasMoexComonPaperAccountLine(p3), true);
  assert.equal(Number(p1.equity), 1000155.7);
  assert.equal(Number(p1.nav_lqdt_rub), 1000155.7);
  assert.equal(Number(p1.nav_pure_rub), 999751.7);
  assert.equal(moexComonPaperBookEquity(p1), 1000155.7);
  assert.match(moexComonPaperEquityLine(p1), /1\s?000\s?155,70 ₽/);
  assert.match(moexComonPaperPureNavLine(p1), /Чистый NAV: 999\s?751,70 ₽/);
  assert.doesNotMatch(moexComonPaperEquityLine(p1), /999\s?751/);
  assert.match(moexComonPaperEquityLine(p3), /999\s?783,27 ₽/);
  assert.match(moexComonPaperPureNavLine(p3), /Чистый NAV: 999\s?783,27 ₽/);
  assert.equal(lastEquityValue(p1), 1000155.7);
  const p1Points = resolveEquityPoints(p1, { series: {} });
  assert.equal(p1Points.length, 1);
  assert.equal(Number(p1Points[0].equity), 1000155.7);
  const p3Points = moexComonPaperHistoryPoints(p3, { series: {} });
  assert.equal(Number(p3Points[0].equity), 999783.27);
  assert.equal(canonicalCurrency(p1), "RUB");
  assert.equal(canonicalCurrency({ ...p1, currency: "USD" }), "RUB");
  assert.match(moexComonPaperFromStartPctLine(p1), /от старта/);
  assert.doesNotMatch(moexComonPaperFromStartPctLine(p1), /\bseed\b/i);
});

test("published books prefer nav_lqdt_rub even if equity field differs", () => {
  const skewed = { ...P1_BOOK, equity: "1", nav_lqdt_rub: "1000155.70" };
  const merged = mergePortalAccounts([skewed]);
  const p1 = merged.find((a) => a.bot_id === MOEX_COMON_P1_BOT_ID);
  assert.equal(Number(p1.equity), 1000155.7);
  assert.equal(moexComonPaperBookEquity(p1), 1000155.7);
  const curve = resolveEquityPoints(
    {
      ...p1,
      equity_curve: [{ t: "2026-12-23T08:05:00Z", equity: "1", nav_lqdt_rub: "1000155.70" }],
    },
    { series: {} },
  );
  assert.equal(Number(curve[0].equity), 1000155.7);
});

test("six positions without avg_px/mark; zero qty filtered; missing prices are dashes", () => {
  const withZero = {
    ...P1_BOOK,
    positions: [...P1_BOOK.positions, { symbol: "GLDRUBF", side: "long", qty: "0" }],
  };
  const rows = visibleMoexComonPaperPositions(withZero);
  assert.equal(rows.length, 6);
  assert.deepEqual(
    rows.map((p) => p.symbol),
    ["USDRUBF", "IMOEXF", "RGBIF", "SRH7", "GZH7", "VBH7"],
  );
  assert.equal(rows[0].side, "long");
  assert.equal(rows[1].side, "short");
  assert.equal(rows[0].qty, "2");
  for (const p of rows) {
    assert.equal(p.avg_px, undefined);
    assert.equal(p.mark, null);
    assert.equal(formatMoexComonPaperMark(p), "—");
    assert.doesNotMatch(formatMoexComonPaperMark(p), /NaN/i);
  }
  const p3rows = visibleMoexComonPaperPositions(P3_BOOK);
  assert.equal(p3rows.length, 6);
});

test("empty equity on published object is нет данных, bank is not substituted", () => {
  const empty = { ...P1_BOOK, equity: "", nav_lqdt_rub: "", nav_pure_rub: "" };
  const merged = mergePortalAccounts([empty]);
  const p1 = merged.find((a) => a.bot_id === MOEX_COMON_P1_BOT_ID);
  assert.equal(hasMoexComonPaperAccountLine(p1), false);
  assert.equal(moexComonPaperEquityLine(p1), "");
  assert.deepEqual(resolveEquityPoints(p1, { series: {} }), []);
});

test("authored passports validate with 0 errors and never say seed", () => {
  for (const botId of [MOEX_COMON_P1_BOT_ID, MOEX_COMON_P3_BOT_ID]) {
    assert.equal(hasAuthoredPassport(botId), true);
    const passport = getPassport(botId);
    assert.deepEqual(validatePassport(passport), []);
    const text = passportUiStrings(botId).join("\n");
    assert.doesNotMatch(text, /\bseed\b/i);
    assert.match(text, /1 000 000/);
    assert.match(text, /NAV с LQDT/);
    assert.match(text, /нет данных/);
    assert.doesNotMatch(text, /MOEX Comon P1 · неквал 1\.0×|MOEX Comon P3 · квал 1\.5×/);
    assert.doesNotMatch(text, /rf_conservative_comon.*=|office_signals_comon_cny.*=/);
  }
  const p1 = getPassport(MOEX_COMON_P1_BOT_ID, "", { bot_id: MOEX_COMON_P1_BOT_ID, no_data: true });
  assert.equal(p1.parameters.find((r) => r.name === "Начальный капитал").value, "нет данных");
  const live = getPassport(MOEX_COMON_P1_BOT_ID, "", P1_BOOK);
  assert.match(live.parameters.find((r) => r.name === "Начальный капитал").value, /1\s?000\s?000/);
  assert.equal(getPassport(MOEX_COMON_P1_BOT_ID).title, MOEX_COMON_P1_TITLE);
  assert.equal(getPassport(MOEX_COMON_P3_BOT_ID).title, MOEX_COMON_P3_TITLE);
});

test("feed note with old visible name is rewritten; contract ids stay", () => {
  const shown = moexComonPaperDescription({
    ...P1_BOOK,
    note: "Бумага. MOEX Comon P1 · неквал 1.0×, старт 1 000 000 RUB.",
  });
  assert.match(shown, /Комон Ансамбль трендов 1× \(неквал\)/);
  assert.doesNotMatch(shown, /MOEX Comon P1 · неквал 1\.0×/);
  assert.equal(P1_BOOK.bot_id, "moex_comon_p1");
  assert.equal(P1_BOOK.account_id, "moex_comon_p1");
  assert.equal(P1_BOOK.canonical_id, "MOEX_Comon_P1_NonQual_1x");
  assert.equal(parsePortalHash("#/s/moex_comon_p1").botId, "moex_comon_p1");
});

test("bundled latest.json still has no P1/P3 objects; shells stay нет данных", () => {
  assert.equal(
    (latest.accounts || []).some((a) => a.bot_id === MOEX_COMON_P1_BOT_ID || a.bot_id === MOEX_COMON_P3_BOT_ID),
    false,
  );
  const merged = mergePortalAccounts(latest.accounts);
  const p1 = merged.find((a) => a.bot_id === MOEX_COMON_P1_BOT_ID);
  const p3 = merged.find((a) => a.bot_id === MOEX_COMON_P3_BOT_ID);
  assert.equal(p1.no_data, true);
  assert.equal(p3.no_data, true);
  assert.equal(hasAccountData(p1), false);
  assert.equal(hasAccountData(p3), false);
});
