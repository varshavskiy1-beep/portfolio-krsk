import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CYCLE_6040_ACCOUNT_ID,
  CYCLE_6040_BOT_ID,
  CYCLE_6040_TITLE,
  RF_CONSERVATIVE_ACCOUNT_ID,
  RF_CONSERVATIVE_BOT_ID,
  RF_CONSERVATIVE_TITLE,
  RF_BONDS_RATE_CYCLE_ACCOUNT_ID,
  RF_BONDS_RATE_CYCLE_BOT_ID,
  RF_BONDS_RATE_CYCLE_TITLE,
  CNY_MOM_H360_ACCOUNT_ID,
  CNY_MOM_H360_BOT_ID,
  CNY_MOM_H360_CANON_ID,
  CNY_MOM_H360_TITLE,
  ETH_OKX_MOEX_ACCOUNT_ID,
  ETH_OKX_MOEX_BOT_ID,
  ETH_OKX_MOEX_CANON_ID,
  ETH_OKX_MOEX_TITLE,
  OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID,
  OFFICE_SIGNALS_COMON_CNY_BOT_ID,
  OFFICE_SIGNALS_COMON_CNY_CANON_ID,
  OFFICE_SIGNALS_COMON_CNY_TITLE,
  MOEX_QUAD_360_ACCOUNT_ID,
  MOEX_QUAD_360_BOT_ID,
  MOEX_QUAD_360_CANON_ID,
  MOEX_QUAD_360_TITLE,
  MOEX_TRIO_360_ACCOUNT_ID,
  MOEX_TRIO_360_BOT_ID,
  MOEX_TRIO_360_CANON_ID,
  MOEX_TRIO_360_TITLE,
  MOEX_QUAD_360_OIL_ACCOUNT_ID,
  MOEX_QUAD_360_OIL_BOT_ID,
  MOEX_QUAD_360_OIL_CANON_ID,
  MOEX_QUAD_360_OIL_TITLE,
  DESYATKA_EARN_ACCOUNT_ID,
  DESYATKA_EARN_BOT_ID,
  DESYATKA_EARN_TITLE,
  US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
  US_MMA_CASH_PLUS_V2_BOT_ID,
  US_MMA_CASH_PLUS_V2_CANON_ID,
  US_MMA_CASH_PLUS_V2_TITLE,
  OAC_PAPER_ACCOUNT_ID,
  OAC_PAPER_ALIASES,
  OAC_PAPER_BOT_ID,
  FORTS_ADR_ADAPTIVE_ACCOUNT_ID,
  FORTS_ADR_ADAPTIVE_BOT_ID,
  ROBOT2_ACCOUNT_ID,
  ROBOT2_BOT_ID,
  YOUNG_BOUNCE_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
  accountIdBadge,
  accountSubtitle,
  cardSubtitle,
  cardTitle,
  chipLabel,
  displayTitle,
  formatUpdatedLine,
  hasAccountData,
  hasBoxxCash,
  isCycle6040,
  isDesyatkaEarn,
  isUsMmaCashPlusV2,
  isCnyMomH360,
  isEthOkxMoex,
  isMoexQuad360,
  isMoexQuad360Oil,
  isMoexTrio360,
  isOfficeSignalsComonCny,
  isRfBondsRateCycle,
  isRfConservative,
  isHiddenPortalAccount,
  isHiddenPortalId,
  isOacPaper,
  mergePortalAccounts,
  portalExcluded,
  showsBrakeBadge,
  showsDefenceBadge,
  showsFreeCash,
  showsPaperBadge,
  underTitleLabel,
} from "./strategyMeta.js";

test("portalExcluded drops outdated live OKX mark and retired robot 2", () => {
  const excluded = [
    { id: "three_robots_finam_live", reason: "live Finam" },
    { id: ROBOT2_BOT_ID, reason: "live OKX" },
    { id: "three_robots_okx_spcx_btc_4h", reason: "live OKX" },
    { id: DESYATKA_EARN_BOT_ID, reason: "live cluster" },
    { id: "us_mma_cash_plus_v2", reason: "live cluster" },
    { id: CYCLE_6040_BOT_ID, reason: "live cluster" },
    { id: RF_CONSERVATIVE_BOT_ID, reason: "live cluster" },
    { id: RF_BONDS_RATE_CYCLE_BOT_ID, reason: "live cluster" },
    { id: "cny_mom_h360", reason: "live cluster" },
    { id: "eth_okx_moex", reason: "live cluster" },
    { id: "office_signals_comon_cny", reason: "live cluster" },
    { id: "moex_quad_360_carry_v1", reason: "live cluster" },
    { id: "paper_moex_quad_360_carry_v1", reason: "live cluster" },
    { id: "moex_trio_360_clean_v1", reason: "live cluster" },
    { id: "paper_moex_trio_360_clean_v1", reason: "live cluster" },
    { id: "moex_quad_360_oil_v1", reason: "live cluster" },
    { id: "paper_moex_quad_360_oil_v1", reason: "live cluster" },
    { id: "mayak_imoex_lowvol10", reason: "live cluster" },
    { id: "mayak_imoex_mom10", reason: "live cluster" },
    { id: "mayak_imoex_mom10_lev15", reason: "live cluster" },
    { id: "mayak_imoex_mom10_lev2", reason: "live cluster" },
  ];
  const visible = portalExcluded(excluded);
  assert.deepEqual(
    visible.map((e) => e.id),
    ["three_robots_finam_live", "three_robots_okx_spcx_btc_4h"],
  );
});

test("Finam robot 1 and SPCX/BTC robot 3 stay unhidden", () => {
  assert.equal(isHiddenPortalId("three_robots_finam_live"), false);
  assert.equal(isHiddenPortalId("three_robots_okx_spcx_btc_4h"), false);
});

test("retired robot 2 is not a portal shell and does not come back from the feed", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
    {
      bot_id: ROBOT2_BOT_ID,
      account_id: ROBOT2_ACCOUNT_ID,
      currency: "USDT",
      equity: "10306.11",
      seed: "10000",
    },
  ]);
  assert.equal(merged.some((a) => a.bot_id === ROBOT2_BOT_ID), false);
  assert.equal(merged.some((a) => a.account_id === ROBOT2_ACCOUNT_ID), false);
  assert.ok(merged.some((a) => a.bot_id === "eth_okx_moex"));
  assert.equal(isHiddenPortalId(ROBOT2_BOT_ID), true);
  assert.equal(isHiddenPortalId(ROBOT2_ACCOUNT_ID), true);
  assert.equal(
    isHiddenPortalAccount({ bot_id: ROBOT2_BOT_ID, account_id: ROBOT2_ACCOUNT_ID }),
    true,
  );
});

test("retired forts_adr_adaptive is not a portal shell and does not come back from the feed", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
    {
      bot_id: FORTS_ADR_ADAPTIVE_BOT_ID,
      account_id: FORTS_ADR_ADAPTIVE_ACCOUNT_ID,
      currency: "RUB",
      equity: "2249400",
      seed: "1500000",
    },
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "RUB", equity: "308800" },
  ]);
  assert.equal(merged.some((a) => a.bot_id === FORTS_ADR_ADAPTIVE_BOT_ID), false);
  assert.equal(merged.some((a) => a.account_id === FORTS_ADR_ADAPTIVE_ACCOUNT_ID), false);
  assert.ok(merged.some((a) => a.bot_id === "eth_okx_moex"));
  assert.ok(merged.some((a) => a.bot_id === "eth_okx_moex"));
  assert.equal(merged.some((a) => a.bot_id === "forts_adr_static"), false);
  assert.equal(merged.some((a) => a.bot_id === "pump_radar"), false);
  assert.equal(isHiddenPortalId(FORTS_ADR_ADAPTIVE_BOT_ID), true);
  assert.equal(isHiddenPortalId(FORTS_ADR_ADAPTIVE_ACCOUNT_ID), true);
  assert.equal(
    isHiddenPortalAccount({
      bot_id: FORTS_ADR_ADAPTIVE_BOT_ID,
      account_id: FORTS_ADR_ADAPTIVE_ACCOUNT_ID,
    }),
    true,
  );
});

test("paper badge is on every account card", () => {
  assert.equal(showsPaperBadge({ bot_id: "eth_okx_moex", account_id: "eth_okx_moex" }), true);
  assert.equal(showsPaperBadge({ bot_id: DESYATKA_EARN_BOT_ID, account_id: DESYATKA_EARN_ACCOUNT_ID }), true);
  assert.equal(showsPaperBadge(null), false);
});

test("retired young bounce is not a portal shell and does not come back from the feed", () => {
  const merged = mergePortalAccounts([
    {
      bot_id: YOUNG_BOUNCE_BOT_ID,
      account_id: YOUNG_BOUNCE_ACCOUNT_ID,
      currency: "USDT",
      equity: "9738.22",
      seed: "10000",
    },
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "RUB", equity: "308800" },
  ]);
  assert.equal(merged.some((a) => a.bot_id === YOUNG_BOUNCE_BOT_ID), false);
  assert.equal(merged.some((a) => a.account_id === YOUNG_BOUNCE_ACCOUNT_ID), false);
  assert.ok(merged.some((a) => a.bot_id === "eth_okx_moex"));
  assert.equal(isHiddenPortalId(YOUNG_BOUNCE_BOT_ID), true);
  assert.equal(isHiddenPortalId("young-bounce"), true);
  assert.equal(
    isHiddenPortalAccount({ bot_id: YOUNG_BOUNCE_BOT_ID, account_id: YOUNG_BOUNCE_ACCOUNT_ID }),
    true,
  );
  assert.doesNotMatch(
    displayTitle({ bot_id: YOUNG_BOUNCE_BOT_ID, account_id: YOUNG_BOUNCE_ACCOUNT_ID }),
    /Young Bounce Combo/,
  );
});

test("error + empty equity is no data, never treated as zero", () => {
  const emptySeries = {
    bot_id: DESYATKA_EARN_BOT_ID,
    account_id: DESYATKA_EARN_ACCOUNT_ID,
    currency: "USD",
    seed: "10000",
    error: "mark missing",
    equity: [],
    positions: [],
  };
  assert.equal(hasAccountData(emptySeries), false);
  assert.equal(hasAccountData({ ...emptySeries, equity: null, equity_curve: [] }), false);
  assert.equal(hasAccountData({ ...emptySeries, equity: undefined }), false);
  assert.equal(hasAccountData({ bot_id: DESYATKA_EARN_BOT_ID, error: "timeout" }), false);
});

test("error with equity series still has data", () => {
  assert.equal(
    hasAccountData({
      bot_id: DESYATKA_EARN_BOT_ID,
      account_id: DESYATKA_EARN_ACCOUNT_ID,
      error: "stale mark",
      equity: [{ t: "2026-09-22T00:00:00Z", equity: 10000 }],
    }),
    true,
  );
  assert.equal(
    hasAccountData({
      bot_id: DESYATKA_EARN_BOT_ID,
      account_id: DESYATKA_EARN_ACCOUNT_ID,
      error: "stale mark",
      equity: "10000",
    }),
    true,
  );
});

test("retired oac paper is not a portal shell and does not come back from the feed", () => {
  const merged = mergePortalAccounts([
    {
      bot_id: OAC_PAPER_BOT_ID,
      account_id: OAC_PAPER_ACCOUNT_ID,
      currency: "USD",
      equity: "9444.13",
      seed: "10000",
    },
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "RUB", equity: "308800" },
  ]);
  assert.equal(merged.some((a) => a.bot_id === OAC_PAPER_BOT_ID), false);
  assert.equal(merged.some((a) => a.account_id === OAC_PAPER_ACCOUNT_ID), false);
  assert.ok(merged.some((a) => a.bot_id === "eth_okx_moex"));
  assert.equal(isHiddenPortalId(OAC_PAPER_BOT_ID), true);
  assert.equal(isHiddenPortalId("oac-paper"), true);
  assert.equal(isHiddenPortalId("oac"), true);
  for (const alias of OAC_PAPER_ALIASES) {
    assert.equal(isHiddenPortalId(alias), true, alias);
  }
  assert.equal(
    isHiddenPortalAccount({ bot_id: OAC_PAPER_BOT_ID, account_id: OAC_PAPER_ACCOUNT_ID }),
    true,
  );
  assert.doesNotMatch(
    displayTitle({ bot_id: OAC_PAPER_BOT_ID, account_id: OAC_PAPER_ACCOUNT_ID }),
    /Ядро внимания/,
  );
});

test("defence badge, updated line and boxx helper stay generic", () => {
  const account = {
    bot_id: DESYATKA_EARN_BOT_ID,
    account_id: DESYATKA_EARN_ACCOUNT_ID,
    as_of: "2026-09-24",
    updated_utc: "2026-09-25T14:34:39Z",
    defence: true,
    boxx_usd: "125.5",
  };
  assert.equal(showsDefenceBadge(account), true);
  assert.equal(showsDefenceBadge({ defence: false }), false);
  assert.match(formatUpdatedLine(account), /сессия 2026-09-24/);
  assert.match(formatUpdatedLine(account), /обновлено 2026-09-25T14:34:39Z/);
  assert.equal(hasBoxxCash(account), true);
  assert.equal(isOacPaper({ bot_id: OAC_PAPER_BOT_ID, account_id: OAC_PAPER_ACCOUNT_ID }), true);
  assert.equal(isOacPaper(account), false);
});

test("cardTitle never shows raw retired oac_paper ids or Ядро внимания", () => {
  assert.doesNotMatch(
    cardTitle({ bot_id: OAC_PAPER_BOT_ID, account_id: OAC_PAPER_ACCOUNT_ID }),
    /Ядро внимания/,
  );
  assert.doesNotMatch(
    displayTitle({ bot_id: OAC_PAPER_BOT_ID, account_id: OAC_PAPER_ACCOUNT_ID }),
    /Ядро внимания/,
  );
  assert.doesNotMatch(chipLabel(OAC_PAPER_BOT_ID), /Ядро внимания/);
  assert.doesNotMatch(chipLabel("grail_b20_3x"), /Grail B20/);
  assert.doesNotMatch(
    cardTitle({ bot_id: YOUNG_BOUNCE_BOT_ID, account_id: YOUNG_BOUNCE_ACCOUNT_ID }),
    /Young Bounce Combo/,
  );
});

test("displayTitle maps desyatka earn ids to Десятка Earn", () => {
  assert.equal(
    displayTitle({ bot_id: DESYATKA_EARN_BOT_ID, account_id: DESYATKA_EARN_ACCOUNT_ID }),
    DESYATKA_EARN_TITLE,
  );
  assert.equal(cardTitle({ bot_id: DESYATKA_EARN_BOT_ID, account_id: DESYATKA_EARN_ACCOUNT_ID }), DESYATKA_EARN_TITLE);
  assert.equal(chipLabel(DESYATKA_EARN_BOT_ID), DESYATKA_EARN_TITLE);
});

test("mergePortalAccounts adds desyatka earn shell when absent", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, DESYATKA_EARN_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "USD");
  assert.equal(row.seed, "10000");
  assert.equal(hasAccountData(row), false);
  assert.equal(isDesyatkaEarn(row), true);
  assert.equal(cardSubtitle(row), "акции США, старт 10 000 USD. На биржу ордера не идут.");
  assert.doesNotMatch(cardSubtitle(row), /\$100|100 000|100000|\$10 000/);
  assert.equal(accountIdBadge(row), DESYATKA_EARN_ACCOUNT_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsFreeCash(row), false);
});

test("published desyatka cash book is live, not нет данных", () => {
  const published = {
    bot_id: DESYATKA_EARN_BOT_ID,
    account_id: DESYATKA_EARN_ACCOUNT_ID,
    currency: "USD",
    equity: "10000.0",
    seed: "10000",
    cash: "10000.0",
    positions: [],
    as_of: "2026-09-29",
    next_rebalance: "2026-10-06",
    updated_utc: "2026-09-30T04:00:00Z",
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === DESYATKA_EARN_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(rows[0].equity, "10000.0");
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(showsFreeCash(rows[0]), true);
  assert.match(formatUpdatedLine(rows[0]), /сессия 2026-09-29/);
  assert.match(formatUpdatedLine(rows[0]), /обновлено 2026-09-30T04:00:00Z/);
  assert.match(formatUpdatedLine(rows[0]), /ребаланс 2026-10-06/);
});

test("desyatka earn error + empty equity is no data, never zero", () => {
  assert.equal(
    hasAccountData({
      bot_id: DESYATKA_EARN_BOT_ID,
      account_id: DESYATKA_EARN_ACCOUNT_ID,
      error: "ledger_missing",
      equity: [],
      seed: "10000",
    }),
    false,
  );
  assert.equal(
    hasAccountData({
      bot_id: DESYATKA_EARN_BOT_ID,
      account_id: DESYATKA_EARN_ACCOUNT_ID,
      error: "no_equity_yet",
      equity: null,
      seed: "10000",
    }),
    false,
  );
});

test("formatUpdatedLine skips missing next_rebalance", () => {
  assert.equal(formatUpdatedLine({ updated_utc: "2026-09-30T00:00:00Z" }), "обновлено 2026-09-30T00:00:00Z");
  assert.doesNotMatch(formatUpdatedLine({ as_of: "2026-09-29" }), /ребаланс/);
});

test("desyatka helpers: subtitle, cash, badge", () => {
  const account = {
    bot_id: DESYATKA_EARN_BOT_ID,
    account_id: DESYATKA_EARN_ACCOUNT_ID,
    cash: "0",
  };
  assert.match(accountSubtitle(account), /акции США/);
  assert.equal(showsPaperBadge(account), true);
  assert.equal(showsFreeCash(account), true);
  assert.equal(showsFreeCash({ bot_id: OAC_PAPER_BOT_ID, cash: "10" }), false);
  assert.equal(isDesyatkaEarn(account), true);
});

test("portal bots: id in badge, not under title", () => {
  const de = { bot_id: DESYATKA_EARN_BOT_ID, account_id: DESYATKA_EARN_ACCOUNT_ID };
  assert.equal(accountIdBadge(de), DESYATKA_EARN_ACCOUNT_ID);
  assert.equal(underTitleLabel(de), null);
  const usMma = { bot_id: US_MMA_CASH_PLUS_V2_BOT_ID, account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID };
  assert.equal(accountIdBadge(usMma), US_MMA_CASH_PLUS_V2_CANON_ID);
  assert.equal(underTitleLabel(usMma), null);
  const eth = { bot_id: ETH_OKX_MOEX_BOT_ID, account_id: ETH_OKX_MOEX_ACCOUNT_ID };
  assert.equal(accountIdBadge(eth), ETH_OKX_MOEX_CANON_ID);
  assert.equal(underTitleLabel(eth), null);
  const cyc = { bot_id: CYCLE_6040_BOT_ID, account_id: CYCLE_6040_ACCOUNT_ID };
  assert.equal(accountIdBadge(cyc), CYCLE_6040_ACCOUNT_ID);
  assert.equal(underTitleLabel(cyc), null);
  const rfc = { bot_id: RF_CONSERVATIVE_BOT_ID, account_id: RF_CONSERVATIVE_ACCOUNT_ID };
  assert.equal(accountIdBadge(rfc), RF_CONSERVATIVE_ACCOUNT_ID);
  assert.equal(underTitleLabel(rfc), null);
  const mayak = { bot_id: "mayak_imoex_mom10", account_id: "mayak_imoex_mom10" };
  assert.equal(accountIdBadge(mayak), "mayak_imoex_mom10");
  assert.equal(underTitleLabel(mayak), null);
});

test("decommissioned grail_b20_3x is hidden from portal accounts", () => {
  assert.equal(isHiddenPortalId("grail_b20_3x"), true);
  assert.equal(isHiddenPortalId("GRAIL_B20_3X"), true);
  assert.equal(isHiddenPortalAccount({ bot_id: "grail_b20_3x", account_id: "grail_b20_3x" }), true);
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
    { bot_id: "grail_b20_3x", account_id: "grail_b20_3x", currency: "USDT", equity: "24440" },
  ]);
  assert.equal(merged.some((a) => a.bot_id === "grail_b20_3x"), false);
  assert.equal(merged.some((a) => a.account_id === "grail_b20_3x"), false);
  assert.ok(merged.some((a) => a.bot_id === "eth_okx_moex"));
  assert.doesNotMatch(cardTitle({ bot_id: "grail_b20_3x", account_id: "grail_b20_3x" }), /Grail B20/);
  assert.equal(cardSubtitle({ bot_id: "grail_b20_3x", account_id: "grail_b20_3x" }), "");
});

test("non-portal bot still shows account id under title when title differs", () => {
  assert.equal(underTitleLabel({ bot_id: "eth_okx_moex", account_id: "eth_okx_moex" }), null);
  assert.equal(underTitleLabel({ bot_id: "who_pays", account_id: "paper_us_eq" }), "who_pays");
});

test("displayTitle maps cycle 60/40 ids to Цикл 60/40", () => {
  assert.equal(
    displayTitle({ bot_id: CYCLE_6040_BOT_ID, account_id: CYCLE_6040_ACCOUNT_ID }),
    CYCLE_6040_TITLE,
  );
  assert.equal(cardTitle({ bot_id: CYCLE_6040_BOT_ID, account_id: CYCLE_6040_ACCOUNT_ID }), CYCLE_6040_TITLE);
  assert.equal(chipLabel(CYCLE_6040_BOT_ID), CYCLE_6040_TITLE);
  assert.doesNotMatch(cardTitle({ bot_id: CYCLE_6040_BOT_ID, account_id: CYCLE_6040_ACCOUNT_ID }), /cycle_6040/);
});

test("mergePortalAccounts adds cycle 60/40 shell when absent — нет данных, not invented seed", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === CYCLE_6040_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, CYCLE_6040_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "RUB");
  assert.equal(hasAccountData(row), false);
  assert.equal(isCycle6040(row), true);
  assert.equal(cardSubtitle(row), "РФ, DIVD/SBLB/LQDT, старт 1 000 000 ₽. На биржу ордера не идут.");
  assert.equal(accountIdBadge(row), CYCLE_6040_ACCOUNT_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsBrakeBadge(row), false);
  assert.equal(showsPaperBadge(row), true);
});

test("published cycle 60/40 cash book is live, not нет данных", () => {
  const published = {
    bot_id: CYCLE_6040_BOT_ID,
    account_id: CYCLE_6040_ACCOUNT_ID,
    currency: "RUB",
    equity: "1000000",
    seed: "1000000",
    cash: "1000000",
    positions: [],
    as_of: "2026-10-01",
    planned_fill: "2026-10-02",
    braked: false,
    updated_utc: "2026-10-01T04:00:00Z",
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === CYCLE_6040_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(rows[0].equity, "1000000");
  assert.equal(hasAccountData(rows[0]), true);
  assert.match(formatUpdatedLine(rows[0]), /сессия 2026-10-01/);
  assert.match(formatUpdatedLine(rows[0]), /обновлено 2026-10-01T04:00:00Z/);
  assert.match(formatUpdatedLine(rows[0]), /план 2026-10-02/);
  assert.equal(showsBrakeBadge(rows[0]), false);
});

test("cycle 60/40 error + empty equity is no data, never zero", () => {
  assert.equal(
    hasAccountData({
      bot_id: CYCLE_6040_BOT_ID,
      account_id: CYCLE_6040_ACCOUNT_ID,
      error: "ledger_missing",
      equity: [],
      seed: "1000000",
    }),
    false,
  );
  assert.equal(
    hasAccountData({
      bot_id: CYCLE_6040_BOT_ID,
      account_id: CYCLE_6040_ACCOUNT_ID,
      error: "no_equity_yet",
      equity: null,
      seed: "1000000",
    }),
    false,
  );
});

test("cycle 60/40 helpers: subtitle, planned_fill, braked badge", () => {
  const account = {
    bot_id: CYCLE_6040_BOT_ID,
    account_id: CYCLE_6040_ACCOUNT_ID,
    as_of: "2026-10-01",
    updated_utc: "2026-10-01T12:00:00Z",
    planned_fill: "2026-10-02",
    braked: true,
  };
  assert.match(accountSubtitle(account), /DIVD\/SBLB\/LQDT/);
  assert.equal(showsPaperBadge(account), true);
  assert.equal(showsBrakeBadge(account), true);
  assert.equal(showsBrakeBadge({ braked: false }), false);
  assert.equal(showsBrakeBadge({}), false);
  assert.equal(isCycle6040(account), true);
  assert.match(formatUpdatedLine(account), /план 2026-10-02/);
  assert.doesNotMatch(formatUpdatedLine({ as_of: "2026-10-01" }), /план/);
});

test("displayTitle maps rf conservative ids to full card title", () => {
  assert.equal(
    displayTitle({ bot_id: RF_CONSERVATIVE_BOT_ID, account_id: RF_CONSERVATIVE_ACCOUNT_ID }),
    RF_CONSERVATIVE_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: RF_CONSERVATIVE_BOT_ID, account_id: RF_CONSERVATIVE_ACCOUNT_ID }),
    RF_CONSERVATIVE_TITLE,
  );
  assert.equal(chipLabel(RF_CONSERVATIVE_BOT_ID), RF_CONSERVATIVE_TITLE);
  assert.doesNotMatch(
    cardTitle({ bot_id: RF_CONSERVATIVE_BOT_ID, account_id: RF_CONSERVATIVE_ACCOUNT_ID }),
    /rf_conservative/,
  );
  assert.doesNotMatch(RF_CONSERVATIVE_TITLE, /Цикл 60\/40|DIVD|SBLB|1 000 000/);
});

test("mergePortalAccounts adds rf conservative shell when absent — нет данных, not invented seed", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === RF_CONSERVATIVE_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, RF_CONSERVATIVE_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "RUB");
  assert.equal(hasAccountData(row), false);
  assert.equal(isRfConservative(row), true);
  assert.equal(isCycle6040(row), false);
  assert.equal(cardSubtitle(row), "РФ, SBMX/SBRB/LQDT, старт 50 000 ₽. На биржу ордера не идут.");
  assert.doesNotMatch(cardSubtitle(row), /DIVD|SBLB|1 000 000/);
  assert.equal(accountIdBadge(row), RF_CONSERVATIVE_ACCOUNT_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsPaperBadge(row), true);
  assert.notEqual(row.equity, "50000");
  assert.notEqual(row.equity, 50000);
  assert.notEqual(row.equity, "0");
});

test("published rf conservative cash book is live, not нет данных", () => {
  const published = {
    bot_id: RF_CONSERVATIVE_BOT_ID,
    account_id: RF_CONSERVATIVE_ACCOUNT_ID,
    currency: "RUB",
    equity: "50000",
    seed: "50000",
    cash: "50000",
    positions: [],
    as_of: "2026-10-01",
    updated_utc: "2026-10-01T04:00:00Z",
    note: "Бумага. «РФ Консерватив» Comon, SBMX/SBRB/LQDT, старт 50000 RUB. На биржу ордера не идут.",
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === RF_CONSERVATIVE_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(rows[0].equity, "50000");
  assert.equal(hasAccountData(rows[0]), true);
  assert.match(formatUpdatedLine(rows[0]), /сессия 2026-10-01/);
  assert.match(formatUpdatedLine(rows[0]), /обновлено 2026-10-01T04:00:00Z/);
});

test("rf conservative error + empty equity is no data, never zero", () => {
  assert.equal(
    hasAccountData({
      bot_id: RF_CONSERVATIVE_BOT_ID,
      account_id: RF_CONSERVATIVE_ACCOUNT_ID,
      error: "ledger_missing",
      equity: [],
      seed: "50000",
    }),
    false,
  );
  assert.equal(
    hasAccountData({
      bot_id: RF_CONSERVATIVE_BOT_ID,
      account_id: RF_CONSERVATIVE_ACCOUNT_ID,
      error: "no_equity_yet",
      equity: null,
      seed: "50000",
    }),
    false,
  );
});

test("rf conservative helpers: subtitle, paper badge, not cycle 60/40", () => {
  const account = {
    bot_id: RF_CONSERVATIVE_BOT_ID,
    account_id: RF_CONSERVATIVE_ACCOUNT_ID,
    as_of: "2026-10-01",
    updated_utc: "2026-10-01T12:00:00Z",
  };
  assert.match(accountSubtitle(account), /SBMX\/SBRB\/LQDT/);
  assert.doesNotMatch(accountSubtitle(account), /DIVD|SBLB/);
  assert.equal(showsPaperBadge(account), true);
  assert.equal(isRfConservative(account), true);
  assert.equal(isCycle6040(account), false);
});

test("mergePortalAccounts adds four separate Mayak shells when absent — нет данных, seed not hardcoded", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const ids = [
    "mayak_imoex_lowvol10",
    "mayak_imoex_mom10",
    "mayak_imoex_mom10_lev15",
    "mayak_imoex_mom10_lev2",
  ];
  const rows = ids.map((id) => merged.find((a) => a.bot_id === id));
  assert.equal(rows.filter(Boolean).length, 4);
  for (const row of rows) {
    assert.equal(row.no_data, true);
    assert.equal(row.currency, "RUB");
    assert.equal(hasAccountData(row), false);
    assert.equal(row.seed, undefined);
    assert.equal(row.equity, undefined);
    assert.equal(accountIdBadge(row), row.account_id);
    assert.equal(underTitleLabel(row), null);
  }
  assert.equal(cardTitle(rows[0]), "Маяк Low Vol");
  assert.equal(cardTitle(rows[1]), "Маяк Momentum");
  assert.equal(cardTitle(rows[2]), "Маяк Momentum ×1,5");
  assert.equal(cardTitle(rows[3]), "Маяк Momentum ×2");
});

test("published Mayak object replaces the shell and keeps seed from the feed", () => {
  const published = {
    bot_id: "mayak_imoex_lowvol10",
    account_id: "mayak_imoex_lowvol10",
    currency: "RUB",
    equity: "120000",
    seed: "110000",
    positions: [],
    regime: "hard",
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === "mayak_imoex_lowvol10");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(rows[0].seed, "110000");
  assert.equal(rows[0].equity, "120000");
});

test("displayTitle maps rate-cycle ids to full card title", () => {
  assert.equal(
    displayTitle({ bot_id: RF_BONDS_RATE_CYCLE_BOT_ID, account_id: RF_BONDS_RATE_CYCLE_ACCOUNT_ID }),
    RF_BONDS_RATE_CYCLE_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: RF_BONDS_RATE_CYCLE_BOT_ID, account_id: RF_BONDS_RATE_CYCLE_ACCOUNT_ID }),
    RF_BONDS_RATE_CYCLE_TITLE,
  );
  assert.equal(chipLabel(RF_BONDS_RATE_CYCLE_BOT_ID), RF_BONDS_RATE_CYCLE_TITLE);
  assert.doesNotMatch(RF_BONDS_RATE_CYCLE_TITLE, /РФ Консерватив|Цикл 60\/40|50 000|₽/);
});

test("mergePortalAccounts adds rate-cycle shell when absent — нет данных, seed not hardcoded", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, RF_BONDS_RATE_CYCLE_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "RUB");
  assert.equal(row.seed, undefined);
  assert.equal(hasAccountData(row), false);
  assert.equal(isRfBondsRateCycle(row), true);
  assert.equal(isRfConservative(row), false);
  assert.equal(accountIdBadge(row), RF_BONDS_RATE_CYCLE_ACCOUNT_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsPaperBadge(row), true);
  assert.notEqual(row.equity, "1");
  assert.notEqual(row.equity, 1);
  assert.notEqual(row.equity, "2.4419");
});

test("published rate-cycle book replaces the shell and keeps seed from the feed", () => {
  const published = {
    bot_id: RF_BONDS_RATE_CYCLE_BOT_ID,
    account_id: RF_BONDS_RATE_CYCLE_ACCOUNT_ID,
    currency: "RUB",
    equity: "300000.0",
    seed: "300000",
    positions: [{ symbol: "OBLG", side: "long", qty: "1136", avg_px: "211.1" }],
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(rows[0].seed, "300000");
  assert.equal(rows[0].equity, "300000.0");
});

test("displayTitle maps yuan-360 ids to Юань 360", () => {
  assert.equal(
    displayTitle({ bot_id: CNY_MOM_H360_BOT_ID, account_id: CNY_MOM_H360_ACCOUNT_ID }),
    CNY_MOM_H360_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: CNY_MOM_H360_BOT_ID, account_id: CNY_MOM_H360_ACCOUNT_ID }),
    CNY_MOM_H360_TITLE,
  );
  assert.equal(chipLabel(CNY_MOM_H360_BOT_ID), CNY_MOM_H360_TITLE);
  assert.doesNotMatch(CNY_MOM_H360_TITLE, /Цикл ставки 80\/20|РФ Консерватив|Цикл 60\/40|₽/);
});

test("mergePortalAccounts adds yuan-360 shell when absent — нет данных, seed not hardcoded", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === CNY_MOM_H360_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, CNY_MOM_H360_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "RUB");
  assert.equal(row.seed, undefined);
  assert.equal(hasAccountData(row), false);
  assert.equal(isCnyMomH360(row), true);
  assert.equal(isRfBondsRateCycle(row), false);
  assert.equal(accountIdBadge(row), CNY_MOM_H360_CANON_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsPaperBadge(row), true);
});

test("published yuan-360 book replaces the shell and keeps seed from the feed", () => {
  const published = {
    bot_id: CNY_MOM_H360_BOT_ID,
    account_id: CNY_MOM_H360_ACCOUNT_ID,
    currency: "RUB",
    equity: "300000.0",
    seed: "300000",
    positions: [{ symbol: "LQDT", side: "long", qty: "142429", avg_px: "2.1063" }],
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === CNY_MOM_H360_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(rows[0].seed, "300000");
  assert.equal(rows[0].equity, "300000.0");
});

test("displayTitle maps eth-okx ids to ETH по сигналу OKX", () => {
  assert.equal(
    displayTitle({ bot_id: ETH_OKX_MOEX_BOT_ID, account_id: ETH_OKX_MOEX_ACCOUNT_ID }),
    ETH_OKX_MOEX_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: ETH_OKX_MOEX_BOT_ID, account_id: ETH_OKX_MOEX_ACCOUNT_ID }),
    ETH_OKX_MOEX_TITLE,
  );
  assert.equal(chipLabel(ETH_OKX_MOEX_BOT_ID), ETH_OKX_MOEX_TITLE);
  assert.doesNotMatch(ETH_OKX_MOEX_TITLE, /Цикл ставки 80\/20|Юань 360|РФ Консерватив|Цикл 60\/40|₽/);
});

test("mergePortalAccounts adds eth-okx shell when absent — нет данных, seed not hardcoded", () => {
  const merged = mergePortalAccounts([
    { bot_id: DESYATKA_EARN_BOT_ID, account_id: DESYATKA_EARN_ACCOUNT_ID, currency: "USD", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === ETH_OKX_MOEX_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, ETH_OKX_MOEX_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "RUB");
  assert.equal(row.seed, undefined);
  assert.equal(hasAccountData(row), false);
  assert.equal(isEthOkxMoex(row), true);
  assert.equal(isCnyMomH360(row), false);
  assert.equal(isRfBondsRateCycle(row), false);
  assert.equal(accountIdBadge(row), ETH_OKX_MOEX_CANON_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsPaperBadge(row), true);
});

test("published eth-okx book replaces the shell and keeps seed from the feed", () => {
  const published = {
    bot_id: ETH_OKX_MOEX_BOT_ID,
    account_id: ETH_OKX_MOEX_ACCOUNT_ID,
    currency: "RUB",
    equity: "299970.19681904",
    seed: "300000",
    positions: [{ symbol: "EHV6", side: "short", qty: "70", mark: "2536.7" }],
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === ETH_OKX_MOEX_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(rows[0].seed, "300000");
  assert.equal(rows[0].equity, "299970.19681904");
});

test("displayTitle maps office-signals ids to Сигналы Офиса · Comon + Юань 360", () => {
  assert.equal(
    displayTitle({ bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID, account_id: OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID }),
    OFFICE_SIGNALS_COMON_CNY_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID, account_id: OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID }),
    OFFICE_SIGNALS_COMON_CNY_TITLE,
  );
  assert.equal(chipLabel(OFFICE_SIGNALS_COMON_CNY_BOT_ID), OFFICE_SIGNALS_COMON_CNY_TITLE);
  assert.doesNotMatch(OFFICE_SIGNALS_COMON_CNY_TITLE, /Цикл ставки 80\/20|ETH по сигналу OKX|РФ Консерватив|Цикл 60\/40/);
});

test("mergePortalAccounts adds office-signals shell when absent — нет данных, seed not hardcoded", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "RUB");
  assert.equal(row.seed, undefined);
  assert.equal(hasAccountData(row), false);
  assert.equal(isOfficeSignalsComonCny(row), true);
  assert.equal(isCnyMomH360(row), false);
  assert.equal(isEthOkxMoex(row), false);
  assert.equal(isRfBondsRateCycle(row), false);
  assert.equal(accountIdBadge(row), OFFICE_SIGNALS_COMON_CNY_CANON_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsPaperBadge(row), true);
});

test("published office-signals book replaces the shell and keeps seed from the feed", () => {
  const published = {
    bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID,
    account_id: OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID,
    currency: "RUB",
    equity: "1000000.00",
    seed: "1000000",
    positions: [{ symbol: "FMMM", side: "long", qty: "71000", avg_px: "14" }],
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(rows[0].seed, "1000000");
  assert.equal(rows[0].equity, "1000000.00");
});

test("displayTitle maps quatro/trio ids to card titles", () => {
  assert.equal(
    displayTitle({ bot_id: MOEX_QUAD_360_BOT_ID, account_id: MOEX_QUAD_360_ACCOUNT_ID }),
    MOEX_QUAD_360_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: MOEX_TRIO_360_BOT_ID, account_id: MOEX_TRIO_360_ACCOUNT_ID }),
    MOEX_TRIO_360_TITLE,
  );
  assert.equal(chipLabel(MOEX_QUAD_360_BOT_ID), MOEX_QUAD_360_TITLE);
  assert.equal(chipLabel(MOEX_TRIO_360_BOT_ID), MOEX_TRIO_360_TITLE);
  assert.doesNotMatch(MOEX_QUAD_360_TITLE, /Трио-360|Юань 360|Сигналы Офиса/);
  assert.doesNotMatch(MOEX_TRIO_360_TITLE, /Кватро-360|Юань 360|Сигналы Офиса/);
  assert.equal(
    displayTitle({ bot_id: MOEX_QUAD_360_OIL_BOT_ID, account_id: MOEX_QUAD_360_OIL_ACCOUNT_ID }),
    MOEX_QUAD_360_OIL_TITLE,
  );
  assert.equal(chipLabel(MOEX_QUAD_360_OIL_BOT_ID), MOEX_QUAD_360_OIL_TITLE);
  assert.equal(MOEX_QUAD_360_OIL_TITLE, "Кватро + нефть");
  assert.equal(cardSubtitle({ bot_id: MOEX_QUAD_360_OIL_BOT_ID, account_id: MOEX_QUAD_360_OIL_ACCOUNT_ID }).includes("5 рукавов"), true);
  assert.doesNotMatch(MOEX_QUAD_360_OIL_TITLE, /Трио-360|Ставка и Крипта|Кватро-360|BFLY\+VIX20|Нефть/);
});

test("mergePortalAccounts adds quatro/trio shells when absent — нет данных, seed not hardcoded", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const quad = merged.find((a) => a.bot_id === MOEX_QUAD_360_BOT_ID);
  const trio = merged.find((a) => a.bot_id === MOEX_TRIO_360_BOT_ID);
  const oil = merged.find((a) => a.bot_id === MOEX_QUAD_360_OIL_BOT_ID);
  assert.ok(quad);
  assert.ok(trio);
  assert.ok(oil);
  assert.equal(quad.account_id, MOEX_QUAD_360_ACCOUNT_ID);
  assert.equal(trio.account_id, MOEX_TRIO_360_ACCOUNT_ID);
  assert.equal(oil.account_id, MOEX_QUAD_360_OIL_ACCOUNT_ID);
  for (const row of [quad, trio, oil]) {
    assert.equal(row.no_data, true);
    assert.equal(row.currency, "RUB");
    assert.equal(row.seed, undefined);
    assert.equal(hasAccountData(row), false);
    assert.equal(underTitleLabel(row), null);
    assert.equal(showsPaperBadge(row), true);
  }
  assert.equal(isMoexQuad360(quad), true);
  assert.equal(isMoexTrio360(trio), true);
  assert.equal(isMoexQuad360Oil(oil), true);
  assert.equal(isMoexQuad360(oil), false);
  assert.equal(isMoexTrio360(oil), false);
  assert.equal(isMoexQuad360Oil(quad), false);
  assert.equal(isMoexQuad360(trio), false);
  assert.equal(accountIdBadge(quad), MOEX_QUAD_360_CANON_ID);
  assert.equal(accountIdBadge(trio), MOEX_TRIO_360_CANON_ID);
  assert.equal(accountIdBadge(oil), MOEX_QUAD_360_OIL_CANON_ID);
});

test("published quatro/trio books replace the shells and keep seed from the feed", () => {
  const published = [
    {
      bot_id: MOEX_QUAD_360_BOT_ID,
      account_id: MOEX_QUAD_360_ACCOUNT_ID,
      currency: "RUB",
      equity: "999705.16",
      seed: "1000000",
    },
    {
      bot_id: MOEX_TRIO_360_BOT_ID,
      account_id: MOEX_TRIO_360_ACCOUNT_ID,
      currency: "RUB",
      equity: "999734.12",
      seed: "1000000",
    },
  ];
  const merged = mergePortalAccounts([
    ...published,
    {
      bot_id: MOEX_QUAD_360_OIL_BOT_ID,
      account_id: MOEX_QUAD_360_OIL_ACCOUNT_ID,
      currency: "RUB",
      equity: "1000000.00",
      seed: "1000000",
    },
  ]);
  const quad = merged.filter((a) => a.bot_id === MOEX_QUAD_360_BOT_ID);
  const trio = merged.filter((a) => a.bot_id === MOEX_TRIO_360_BOT_ID);
  const oil = merged.filter((a) => a.bot_id === MOEX_QUAD_360_OIL_BOT_ID);
  assert.equal(quad.length, 1);
  assert.equal(trio.length, 1);
  assert.equal(oil.length, 1);
  assert.equal(oil[0].no_data, undefined);
  assert.equal(oil[0].equity, "1000000.00");
  assert.equal(hasAccountData(oil[0]), true);
  assert.equal(quad[0].no_data, undefined);
  assert.equal(hasAccountData(quad[0]), true);
  assert.equal(quad[0].seed, "1000000");
  assert.equal(quad[0].equity, "999705.16");
  assert.equal(trio[0].equity, "999734.12");
});

test("displayTitle maps us_mma_cash_plus_v2 ids to Долларовый Щит ETF", () => {
  assert.equal(
    displayTitle({ bot_id: US_MMA_CASH_PLUS_V2_BOT_ID, account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID }),
    US_MMA_CASH_PLUS_V2_TITLE,
  );
  assert.equal(
    cardTitle({ bot_id: US_MMA_CASH_PLUS_V2_BOT_ID, account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID }),
    US_MMA_CASH_PLUS_V2_TITLE,
  );
  assert.equal(chipLabel(US_MMA_CASH_PLUS_V2_BOT_ID), US_MMA_CASH_PLUS_V2_TITLE);
  assert.doesNotMatch(US_MMA_CASH_PLUS_V2_TITLE, /Десятка Earn|Цикл 60\/40|Live/);
});

test("mergePortalAccounts adds us_mma_cash_plus_v2 shell when absent — нет данных, not $0", () => {
  const merged = mergePortalAccounts([
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USDT", equity: "10000" },
  ]);
  const row = merged.find((a) => a.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID);
  assert.ok(row);
  assert.equal(row.account_id, US_MMA_CASH_PLUS_V2_ACCOUNT_ID);
  assert.equal(row.no_data, true);
  assert.equal(row.currency, "USD");
  assert.equal(row.seed, "15000");
  assert.equal(hasAccountData(row), false);
  assert.equal(isUsMmaCashPlusV2(row), true);
  assert.equal(isDesyatkaEarn(row), false);
  assert.equal(
    cardSubtitle(row),
    "USD ETF Long-Only под Финам ЕДП ММА: BOXX/JAAA/SRLN + IAU/UUP тренд + DBMF, кредитный гейт VIX/HYG, старт $15 000. На биржу ордера не идут.",
  );
  assert.doesNotMatch(cardSubtitle(row), /\bseed\b/i);
  assert.equal(accountIdBadge(row), US_MMA_CASH_PLUS_V2_CANON_ID);
  assert.equal(underTitleLabel(row), null);
  assert.equal(showsPaperBadge(row), true);
  assert.equal(showsFreeCash(row), false);
  assert.notEqual(row.equity, "0");
  assert.notEqual(row.equity, 0);
  assert.equal(row.equity, undefined);
});

test("published us_mma_cash_plus_v2 book replaces the shell and stays USD", () => {
  const published = {
    bot_id: US_MMA_CASH_PLUS_V2_BOT_ID,
    account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
    currency: "USD",
    equity: "15025",
    seed: "15000",
    cash: "120.5",
    positions: [{ symbol: "BOXX@BATS", side: "long", qty: "100", avg_px: "110.2", mark: "110.4" }],
  };
  const merged = mergePortalAccounts([published]);
  const rows = merged.filter((a) => a.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].no_data, undefined);
  assert.equal(hasAccountData(rows[0]), true);
  assert.equal(rows[0].equity, "15025");
  assert.equal(showsFreeCash(rows[0]), true);
});

test("us_mma_cash_plus_v2 error + empty equity is no data, never zero", () => {
  assert.equal(
    hasAccountData({
      bot_id: US_MMA_CASH_PLUS_V2_BOT_ID,
      account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
      error: "ledger_missing",
      equity: [],
      seed: "15000",
    }),
    false,
  );
});
