import { test } from "node:test";
import assert from "node:assert/strict";
import { applyCanonicalCurrencies, canonicalCurrency, normalizeLatest } from "./cashCurrency.js";

test("venue wins over bot_id and feed", () => {
  assert.equal(
    canonicalCurrency({ bot_id: "who_pays", account_id: "paper_us_eq", venue: "US_EQ", currency: "RUB" }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "who_pays",
      account_id: "paper_crypto_spot",
      venue: "CRYPTO_SPOT",
      currency: "USD",
    }),
    "USDT",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "who_pays", account_id: "paper_ru_eq", venue: "RU_EQ", currency: "USD" }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "who_pays", account_id: "paper_forts", venue: "FORTS", currency: "USD" }),
    "RUB",
  );
});

test("bot_id maps crypto and FORTS when venue is missing", () => {
  assert.equal(canonicalCurrency({ bot_id: "young_bounce_combo", account_id: "young_bounce_combo", currency: "USD" }), "USDT");
  assert.equal(
    canonicalCurrency({ bot_id: "who_pays", account_id: "paper_forts", venue: "FORTS", currency: "USDT" }),
    "RUB",
  );
});

test("currency chips: Young Bounce under USDT, retired OAC mapping and Десятка under USD", () => {
  const accounts = [
    { bot_id: "young_bounce_combo", account_id: "young_bounce_combo", currency: "USDT" },
    { bot_id: "young_bounce_combo", account_id: "young_bounce_combo", currency: "USD", equity: "10000" },
    { bot_id: "oac_paper", account_id: "oac_paper", currency: "USD", equity: "10000" },
    { bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USDT", equity: "10000" },
    { bot_id: "us_mma_cash_plus_v2", account_id: "us_mma_cash_plus_v2", currency: "USDT", equity: "15000" },
    { bot_id: "cycle_6040_paper", account_id: "cycle_6040_paper", currency: "USD", equity: "1000000" },
    { bot_id: "rf_conservative_comon", account_id: "rf_conservative_comon", currency: "USD", equity: "50000" },
    { bot_id: "rf_bonds_rate_cycle", account_id: "rf_bonds_rate_cycle", currency: "RUB", equity: "1" },
    { bot_id: "cny_mom_h360", account_id: "cny_mom_h360", currency: "USD", equity: "1" },
    { bot_id: "eth_okx_moex", account_id: "eth_okx_moex", currency: "USD", equity: "1" },
    { bot_id: "office_signals_comon_cny", account_id: "office_signals_comon_cny", currency: "USD", equity: "1" },
    { bot_id: "moex_quad_360_carry_v1", account_id: "paper_moex_quad_360_carry_v1", currency: "USD", equity: "1" },
    { bot_id: "moex_trio_360_clean_v1", account_id: "paper_moex_trio_360_clean_v1", currency: "USDT", equity: "1" },
    { bot_id: "moex_quad_360_oil_v1", account_id: "paper_moex_quad_360_oil_v1", currency: "USD", equity: "1" },
    { bot_id: "moex_curves_carry_sat_v1", account_id: "paper_moex_curves_carry_sat_v1", currency: "USD", equity: "1" },
    { bot_id: "dc_lab_cnyrubf", account_id: "dc_lab_cnyrubf", currency: "USD", equity: "1" },
    { bot_id: "mayak_imoex_lowvol10", account_id: "mayak_imoex_lowvol10", currency: "USD", equity: "1" },
    { bot_id: "mayak_imoex_mom10", account_id: "mayak_imoex_mom10", currency: "USDT", equity: "1" },
    { bot_id: "mayak_imoex_mom10_lev15", account_id: "mayak_imoex_mom10_lev15", currency: "USD", equity: "1" },
    { bot_id: "mayak_imoex_mom10_lev2", account_id: "mayak_imoex_mom10_lev2", currency: "USDT", equity: "1" },
    { bot_id: "who_pays", account_id: "paper_us_eq", venue: "US_EQ", currency: "USD" },
  ];
  const usd = accounts.filter((a) => canonicalCurrency(a) === "USD");
  const usdt = accounts.filter((a) => canonicalCurrency(a) === "USDT");
  const rub = accounts.filter((a) => canonicalCurrency(a) === "RUB");
  assert.deepEqual(
    usd.map((a) => a.account_id),
    ["oac_paper", "desyatka_earn_paper", "us_mma_cash_plus_v2", "paper_us_eq"],
  );
  assert.deepEqual(
    usdt.map((a) => a.account_id),
    ["young_bounce_combo", "young_bounce_combo"],
  );
  assert.deepEqual(
    rub.map((a) => a.account_id),
    [
      "cycle_6040_paper",
      "rf_conservative_comon",
      "rf_bonds_rate_cycle",
      "cny_mom_h360",
      "eth_okx_moex",
      "office_signals_comon_cny",
      "paper_moex_quad_360_carry_v1",
      "paper_moex_trio_360_clean_v1",
      "paper_moex_quad_360_oil_v1",
      "paper_moex_curves_carry_sat_v1",
      "dc_lab_cnyrubf",
      "mayak_imoex_lowvol10",
      "mayak_imoex_mom10",
      "mayak_imoex_mom10_lev15",
      "mayak_imoex_mom10_lev2",
    ],
  );
});

test("young bounce is always USDT and never remapped to USD/RUB", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "young_bounce_combo",
      account_id: "young_bounce_combo",
      currency: "USD",
    }),
    "USDT",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "young_bounce_combo",
      account_id: "young_bounce_combo",
      venue: "CRYPTO_SPOT",
      currency: "USD",
    }),
    "USDT",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "young_bounce_combo", account_id: "x", currency: "RUB" }),
    "USDT",
  );
});

test("oac paper is always USD and never remapped to USDT/RUB", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "oac_paper",
      account_id: "oac_paper",
      currency: "USD",
    }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "oac_paper",
      account_id: "oac_paper",
      venue: "US_EQ",
      currency: "RUB",
    }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "oac_paper", account_id: "x", currency: "USDT" }),
    "USD",
  );
});

test("us mma cash plus v2 is always USD and never remapped to USDT/RUB", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "us_mma_cash_plus_v2",
      account_id: "us_mma_cash_plus_v2",
      currency: "USDT",
    }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "us_mma_cash_plus_v2",
      account_id: "us_mma_cash_plus_v2",
      venue: "US_EQ",
      currency: "RUB",
    }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "us_mma_cash_plus_v2", account_id: "x", currency: "RUB" }),
    "USD",
  );
});

test("desyatka earn is always USD and never remapped to USDT/RUB", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "desyatka_earn_paper",
      account_id: "desyatka_earn_paper",
      currency: "USD",
    }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "desyatka_earn_paper",
      account_id: "desyatka_earn_paper",
      venue: "US_EQ",
      currency: "RUB",
    }),
    "USD",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "desyatka_earn_paper", account_id: "x", currency: "USDT" }),
    "USD",
  );
});

test("cycle 60/40 is always RUB and never remapped to USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "cycle_6040_paper",
      account_id: "cycle_6040_paper",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "cycle_6040_paper",
      account_id: "cycle_6040_paper",
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "cycle_6040_paper", account_id: "x", currency: "USDT" }),
    "RUB",
  );
});

test("mayak paper accounts are always RUB and never remapped to USD/USDT", () => {
  for (const id of [
    "mayak_imoex_lowvol10",
    "mayak_imoex_mom10",
    "mayak_imoex_mom10_lev15",
    "mayak_imoex_mom10_lev2",
  ]) {
    assert.equal(canonicalCurrency({ bot_id: id, account_id: id, currency: "USD" }), "RUB");
    assert.equal(
      canonicalCurrency({ bot_id: id, account_id: id, venue: "US_EQ", currency: "USDT" }),
      "RUB",
    );
    assert.equal(canonicalCurrency({ bot_id: id, account_id: "x", currency: "USDT" }), "RUB");
  }
});

test("eth okx moex is always RUB and never remapped to USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "eth_okx_moex",
      account_id: "eth_okx_moex",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "eth_okx_moex",
      account_id: "eth_okx_moex",
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
});

test("moex multi-360 paper books are always RUB and never remapped to USD/USDT", () => {
  for (const row of [
    { bot_id: "moex_quad_360_carry_v1", account_id: "paper_moex_quad_360_carry_v1" },
    { bot_id: "moex_trio_360_clean_v1", account_id: "paper_moex_trio_360_clean_v1" },
    { bot_id: "moex_quad_360_oil_v1", account_id: "paper_moex_quad_360_oil_v1" },
    { bot_id: "moex_curves_carry_sat_v1", account_id: "paper_moex_curves_carry_sat_v1" },
  ]) {
    assert.equal(canonicalCurrency({ ...row, currency: "USD" }), "RUB");
    assert.equal(canonicalCurrency({ ...row, venue: "US_EQ", currency: "USDT" }), "RUB");
  }
});

test("dc_lab_cnyrubf is always RUB and never remapped to USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "dc_lab_cnyrubf",
      account_id: "dc_lab_cnyrubf",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "dc_lab_cnyrubf",
      account_id: "dc_lab_cnyrubf",
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
});

test("moex comon paper P1/P3 books are always RUB and never remapped to USD/USDT", () => {
  for (const row of [
    { bot_id: "moex_comon_p1", account_id: "moex_comon_p1" },
    { bot_id: "moex_comon_p3", account_id: "moex_comon_p3" },
  ]) {
    assert.equal(canonicalCurrency({ ...row, currency: "USD" }), "RUB");
    assert.equal(canonicalCurrency({ ...row, venue: "US_EQ", currency: "USDT" }), "RUB");
  }
});

test("office signals comon cny is always RUB and never remapped to USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "office_signals_comon_cny",
      account_id: "office_signals_comon_cny",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "office_signals_comon_cny",
      account_id: "office_signals_comon_cny",
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
});

test("yuan 360 is always RUB and never remapped to USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "cny_mom_h360",
      account_id: "cny_mom_h360",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "cny_mom_h360",
      account_id: "cny_mom_h360",
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
});

test("rate-cycle 80/20 is always RUB and never remapped to индекс/USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "rf_bonds_rate_cycle",
      account_id: "rf_bonds_rate_cycle",
      currency: "индекс",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "rf_bonds_rate_cycle",
      account_id: "rf_bonds_rate_cycle",
      venue: "RU_EQ",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "rf_bonds_rate_cycle", account_id: "x", currency: "USDT" }),
    "RUB",
  );
});

test("rf conservative is always RUB and never remapped to USD/USDT", () => {
  assert.equal(
    canonicalCurrency({
      bot_id: "rf_conservative_comon",
      account_id: "rf_conservative_comon",
      currency: "USD",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({
      bot_id: "rf_conservative_comon",
      account_id: "rf_conservative_comon",
      venue: "US_EQ",
      currency: "USDT",
    }),
    "RUB",
  );
  assert.equal(
    canonicalCurrency({ bot_id: "rf_conservative_comon", account_id: "x", currency: "USDT" }),
    "RUB",
  );
});

test("unknown bot keeps feed currency", () => {
  assert.equal(canonicalCurrency({ bot_id: "new_bot", account_id: "x", currency: "EUR" }), "EUR");
});

test("P01: null account and non-array accounts are rejected at the JSON boundary", () => {
  assert.equal(normalizeLatest({ accounts: [null] }), null);
  assert.equal(normalizeLatest({ accounts: {} }), null);
  assert.equal(normalizeLatest(null), null);
  const ok = normalizeLatest({
    generated_at: "2026-10-17T10:00:00Z",
    accounts: [{ bot_id: "young_bounce_combo", account_id: "young_bounce_combo", currency: "USD" }],
  });
  assert.equal(ok.accounts.length, 1);
  assert.equal(ok.accounts[0].currency, "USDT");
  assert.equal(ok.accounts[0].bot_id, "young_bounce_combo");
});

test("applyCanonicalCurrencies rewrites accounts in place", () => {
  const latest = {
    accounts: [
      { bot_id: "young_bounce_combo", account_id: "young_bounce_combo", currency: "USD" },
      { bot_id: "who_pays", account_id: "paper_us_eq", venue: "US_EQ", currency: "USD" },
    ],
  };
  applyCanonicalCurrencies(latest);
  assert.equal(latest.accounts[0].currency, "USDT");
  assert.equal(latest.accounts[1].currency, "USD");
});
