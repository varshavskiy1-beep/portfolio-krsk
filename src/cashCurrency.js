/**
 * Каноническая валюта кэша/эквити по площадке, а не как пришло в equity-ro.
 * Venue важнее bot_id; если ни то ни другое не известно — оставляем значение фида.
 * Конвертации и сложения разных валют нет.
 */

import { validateLatest } from "./feedValidate.js";

export const VENUE_CURRENCY = {
  CRYPTO_SPOT: "USDT",
  CRYPTO_PERP: "USDT",
  FORTS: "RUB",
  RU_EQ: "RUB",
  US_EQ: "USD",
};

export const BOT_CURRENCY = {
  young_bounce_combo: "USDT",
  oac_paper: "USD",
  desyatka_earn_paper: "USD",
  us_mma_cash_plus_v2: "USD",
  cycle_6040_paper: "RUB",
  rf_conservative_comon: "RUB",
  rf_bonds_rate_cycle: "RUB",
  cny_mom_h360: "RUB",
  eth_okx_moex: "RUB",
  office_signals_comon_cny: "RUB",
  moex_quad_360_carry_v1: "RUB",
  moex_trio_360_clean_v1: "RUB",
  moex_quad_360_oil_v1: "RUB",
  moex_curves_carry_sat_v1: "RUB",
  dc_lab_cnyrubf: "RUB",
  paper_moex_quad_360_carry_v1: "RUB",
  paper_moex_trio_360_clean_v1: "RUB",
  paper_moex_quad_360_oil_v1: "RUB",
  paper_moex_curves_carry_sat_v1: "RUB",
  moex_comon_p1: "RUB",
  moex_comon_p3: "RUB",
  mayak_imoex_lowvol10: "RUB",
  mayak_imoex_mom10: "RUB",
  mayak_imoex_mom10_lev15: "RUB",
  mayak_imoex_mom10_lev2: "RUB",
};

/** Валюта карточки = инструмент: Десятка Earn — USD; Цикл 60/40 и РФ Консерватив — RUB. */
export const FORCE_CURRENCY = {
  young_bounce_combo: "USDT",
  oac_paper: "USD",
  desyatka_earn_paper: "USD",
  us_mma_cash_plus_v2: "USD",
  cycle_6040_paper: "RUB",
  rf_conservative_comon: "RUB",
  rf_bonds_rate_cycle: "RUB",
  cny_mom_h360: "RUB",
  eth_okx_moex: "RUB",
  office_signals_comon_cny: "RUB",
  moex_quad_360_carry_v1: "RUB",
  moex_trio_360_clean_v1: "RUB",
  moex_quad_360_oil_v1: "RUB",
  moex_curves_carry_sat_v1: "RUB",
  dc_lab_cnyrubf: "RUB",
  paper_moex_quad_360_carry_v1: "RUB",
  paper_moex_trio_360_clean_v1: "RUB",
  paper_moex_quad_360_oil_v1: "RUB",
  paper_moex_curves_carry_sat_v1: "RUB",
  moex_comon_p1: "RUB",
  moex_comon_p3: "RUB",
  mayak_imoex_lowvol10: "RUB",
  mayak_imoex_mom10: "RUB",
  mayak_imoex_mom10_lev15: "RUB",
  mayak_imoex_mom10_lev2: "RUB",
};

/** Fallback account_id → currency when venue is missing from the snapshot. */
export const ACCOUNT_CURRENCY = {
  paper_us_eq: "USD",
  paper_ru_eq: "RUB",
  paper_forts: "RUB",
  paper_crypto_spot: "USDT",
  paper_crypto_perp: "USDT",
  young_bounce_combo: "USDT",
  oac_paper: "USD",
  desyatka_earn_paper: "USD",
  us_mma_cash_plus_v2: "USD",
  cycle_6040_paper: "RUB",
  rf_conservative_comon: "RUB",
  rf_bonds_rate_cycle: "RUB",
  cny_mom_h360: "RUB",
  eth_okx_moex: "RUB",
  office_signals_comon_cny: "RUB",
  moex_quad_360_carry_v1: "RUB",
  moex_trio_360_clean_v1: "RUB",
  moex_quad_360_oil_v1: "RUB",
  moex_curves_carry_sat_v1: "RUB",
  dc_lab_cnyrubf: "RUB",
  paper_moex_quad_360_carry_v1: "RUB",
  paper_moex_trio_360_clean_v1: "RUB",
  paper_moex_quad_360_oil_v1: "RUB",
  paper_moex_curves_carry_sat_v1: "RUB",
  moex_comon_p1: "RUB",
  moex_comon_p3: "RUB",
  mayak_imoex_lowvol10: "RUB",
  mayak_imoex_mom10: "RUB",
  mayak_imoex_mom10_lev15: "RUB",
  mayak_imoex_mom10_lev2: "RUB",
};

export function canonicalCurrency(account) {
  if (!account) return undefined;
  const forced = FORCE_CURRENCY[account.bot_id] || FORCE_CURRENCY[account.account_id];
  if (forced) return forced;
  const byVenue = account.venue && VENUE_CURRENCY[account.venue];
  if (byVenue) return byVenue;
  const byBot = account.bot_id && BOT_CURRENCY[account.bot_id];
  if (byBot) return byBot;
  const byAccount = account.account_id && ACCOUNT_CURRENCY[account.account_id];
  if (byAccount) return byAccount;
  return account.currency;
}

export function applyCanonicalCurrencies(latest) {
  if (!latest) return latest;
  for (const a of latest.accounts || []) {
    const c = canonicalCurrency(a);
    if (c) a.currency = c;
  }
  return latest;
}

export function withCanonicalCurrency(account) {
  if (!account) return account;
  return { ...account, currency: canonicalCurrency(account) };
}

export function normalizeLatest(latest) {
  const checked = validateLatest(latest);
  if (!checked.ok) return null;
  return {
    ...checked.value,
    accounts: checked.value.accounts.map(withCanonicalCurrency),
  };
}

export function normalizeHistory(hist) {
  if (!hist?.series) return hist;
  const series = {};
  for (const [k, s] of Object.entries(hist.series)) {
    series[k] = { ...s, currency: canonicalCurrency(s) };
  }
  return { ...hist, series };
}
