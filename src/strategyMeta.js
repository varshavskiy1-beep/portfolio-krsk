/** Портальные стратегии: заголовки, paper-badge, shell без данных в equity-ro. */

export const ROBOT2_BOT_ID = "three_robots_okx_nasdaq_1h";
export const ROBOT2_ACCOUNT_ID = "paper_block2";

/** Снятый FORTS ADR adaptive: lookahead в час входа, кривая недостоверна. */
export const FORTS_ADR_ADAPTIVE_BOT_ID = "forts_adr_adaptive";
export const FORTS_ADR_ADAPTIVE_ACCOUNT_ID = "forts_adr_adaptive";
export const FORTS_ADR_ADAPTIVE_SERIES_KEY = `${FORTS_ADR_ADAPTIVE_BOT_ID}::${FORTS_ADR_ADAPTIVE_ACCOUNT_ID}`;

/** Снятый pump_radar: tester NO-GO, кривая недостоверна. */
export const PUMP_RADAR_BOT_ID = "pump_radar";
export const PUMP_RADAR_ACCOUNT_ID = "pump_radar";
export const PUMP_RADAR_SERIES_KEY = `${PUMP_RADAR_BOT_ID}::${PUMP_RADAR_ACCOUNT_ID}`;

/** Снятый FORTS ADR static: tester NO-GO, кривая недостоверна. */
export const FORTS_ADR_STATIC_BOT_ID = "forts_adr_static";
export const FORTS_ADR_STATIC_ACCOUNT_ID = "forts_adr_static";
export const FORTS_ADR_STATIC_SERIES_KEY = `${FORTS_ADR_STATIC_BOT_ID}::${FORTS_ADR_STATIC_ACCOUNT_ID}`;

/** Retired who_pays family: owner KILL after audit AUD05. */
export const WHO_PAYS_BOT_ID = "who_pays";
export const WHO_PAYS_US_EQ_ACCOUNT_ID = "paper_us_eq";
export const WHO_PAYS_US_EQ_SERIES_KEY = `${WHO_PAYS_BOT_ID}::${WHO_PAYS_US_EQ_ACCOUNT_ID}`;
export const WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID = "paper_crypto_spot";
export const WHO_PAYS_CRYPTO_SPOT_SERIES_KEY = `${WHO_PAYS_BOT_ID}::${WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID}`;
export const WHO_PAYS_RU_EQ_ACCOUNT_ID = "paper_ru_eq";
export const WHO_PAYS_FORTS_ACCOUNT_ID = "paper_forts";
export const WHO_PAYS_CRYPTO_PERP_ACCOUNT_ID = "paper_crypto_perp";
export const WHO_PAYS_RU_EQ_SERIES_KEY = `${WHO_PAYS_BOT_ID}::${WHO_PAYS_RU_EQ_ACCOUNT_ID}`;
export const WHO_PAYS_FORTS_SERIES_KEY = `${WHO_PAYS_BOT_ID}::${WHO_PAYS_FORTS_ACCOUNT_ID}`;
export const WHO_PAYS_CRYPTO_PERP_SERIES_KEY = `${WHO_PAYS_BOT_ID}::${WHO_PAYS_CRYPTO_PERP_ACCOUNT_ID}`;
/** Hash/feed aliases that must not resurrect the card. */
export const WHO_PAYS_ALIASES = [
  "who-pays",
  "who_pays_paper",
  "who-pays-paper",
  "who_pays_sensors",
  "who-pays-sensors",
];
export const WHO_PAYS_ACCOUNT_IDS = [
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_RU_EQ_ACCOUNT_ID,
  WHO_PAYS_FORTS_ACCOUNT_ID,
  WHO_PAYS_CRYPTO_PERP_ACCOUNT_ID,
];

/** Снятый v6b1: tester KILL paper-log honest retest 2026-11-23 (SHA 4c4f529…). */
export const V6B1_BOT_ID = "v6b1";
export const V6B1_ACCOUNT_ID = "v6b1";

/** Снятый young_bounce_combo: owner KILL 2026-12-01 (CAGR −31.8%, PF 0.07; tester PR #678). */
export const YOUNG_BOUNCE_BOT_ID = "young_bounce_combo";
export const YOUNG_BOUNCE_ACCOUNT_ID = "young_bounce_combo";
export const YOUNG_BOUNCE_SERIES_KEY = `${YOUNG_BOUNCE_BOT_ID}::${YOUNG_BOUNCE_ACCOUNT_ID}`;
/** Hash/feed aliases that must not resurrect the card. */
export const YOUNG_BOUNCE_ALIASES = ["young_bounce", "young-bounce", "young-bounce-combo"];

/** Снятый oac_paper: owner KILL 2026-12-02 (CAGR −48.8%, MaxDD −17.2%; tester PR #685). */
export const OAC_PAPER_BOT_ID = "oac_paper";
export const OAC_PAPER_ACCOUNT_ID = "oac_paper";
export const OAC_PAPER_SERIES_KEY = `${OAC_PAPER_BOT_ID}::${OAC_PAPER_ACCOUNT_ID}`;
/** Hash/feed aliases that must not resurrect the card. */
export const OAC_PAPER_ALIASES = ["oac-paper", "oac"];

/** Paper id на хосте: DESYATKA_EARN_PAPER. В кабинете — desyatka_earn_paper. Только бумага. */
export const DESYATKA_EARN_BOT_ID = "desyatka_earn_paper";
export const DESYATKA_EARN_ACCOUNT_ID = "desyatka_earn_paper";
export const DESYATKA_EARN_TITLE = "Десятка Earn";

/** Paper id: us_mma_cash_plus_v2. Только бумага, USD. Канон: US_MMA_CASH_PLUS_ETF_V2. Пока нет в accounts[] — «нет данных». */
export const US_MMA_CASH_PLUS_V2_BOT_ID = "us_mma_cash_plus_v2";
export const US_MMA_CASH_PLUS_V2_ACCOUNT_ID = "us_mma_cash_plus_v2";
export const US_MMA_CASH_PLUS_V2_TITLE = "Долларовый Щит ETF";
export const US_MMA_CASH_PLUS_V2_CANON_ID = "US_MMA_CASH_PLUS_ETF_V2";
export const US_MMA_CASH_PLUS_V2_CURRENCY = "USD";
export const US_MMA_CASH_PLUS_V2_LOGIC =
  "USD ETF Long-Only под Финам ЕДП ММА: BOXX/JAAA/SRLN + IAU/UUP тренд + DBMF, кредитный гейт VIX/HYG, старт $15 000. На биржу ордера не идут.";

/** Paper id: cycle_6040_paper. Только бумага, RUB. Пока нет в accounts[] — «нет данных». */
export const CYCLE_6040_BOT_ID = "cycle_6040_paper";
export const CYCLE_6040_ACCOUNT_ID = "cycle_6040_paper";
export const CYCLE_6040_TITLE = "Цикл 60/40";

/** Paper id: rf_conservative_comon. Только бумага, RUB. Канон в docs: RF_CONSERVATIVE_CANON_COMON_v1. Пока нет в accounts[] — «нет данных». */
export const RF_CONSERVATIVE_BOT_ID = "rf_conservative_comon";
export const RF_CONSERVATIVE_ACCOUNT_ID = "rf_conservative_comon";
export const RF_CONSERVATIVE_TITLE = "РФ Консерватив: облигации в цикле ЦБ + 10% акций";

/** Paper id: rf_bonds_rate_cycle. Бумажный рублёвый счёт. Канон: RF_BONDS_RATE_CYCLE_80_20_v1. Пока нет в accounts[] или equity пустой — «нет данных». */
export const RF_BONDS_RATE_CYCLE_BOT_ID = "rf_bonds_rate_cycle";
export const RF_BONDS_RATE_CYCLE_ACCOUNT_ID = "rf_bonds_rate_cycle";
export const RF_BONDS_RATE_CYCLE_TITLE = "Цикл ставки 80/20: дальние облигации и юань";
export const RF_BONDS_RATE_CYCLE_CANON_ID = "RF_BONDS_RATE_CYCLE_80_20_v1";
export const RF_BONDS_RATE_CYCLE_CURRENCY = "RUB";
export const RF_BONDS_RATE_CYCLE_LOGIC =
  "Бумага. Неделя по пятнице. Решение пятницы работает со следующей недели. 80% OBLG и 20% SBRB, сверху фьючерс CR на 20% капитала, пока цикл ставки включён. На биржу ордера не идут.";

/** Paper id: cny_mom_h360. Бумажный рублёвый счёт. Канон: CNY_MOM_H360_LEV25. Пока нет в accounts[] или equity пустой — «нет данных». */
export const CNY_MOM_H360_BOT_ID = "cny_mom_h360";
export const CNY_MOM_H360_ACCOUNT_ID = "cny_mom_h360";
export const CNY_MOM_H360_SERIES_KEY = `${CNY_MOM_H360_BOT_ID}::${CNY_MOM_H360_ACCOUNT_ID}`;
export const CNY_MOM_H360_TITLE = "Юань 360";
export const CNY_MOM_H360_CANON_ID = "CNY_MOM_H360_LEV25";
export const CNY_MOM_H360_CURRENCY = "RUB";
export const CNY_MOM_H360_LOGIC =
  "Бумага, старт 300 000 ₽ в паях LQDT. Раз в час смотрит 360 часовых закрытий фьючерса юаня. Номинал фьючерса 2,5 капитала, когда задан дисконт пая. Пока дисконта нет, фьючерс не открывается. На биржу ордера не идут.";

/** Paper id: eth_okx_moex. Бумажный рублёвый счёт. Канон: ETH_OKX_SIGNAL_MOEX_FUT_30D_L05. Пока нет в accounts[] или equity пустой — «нет данных». */
export const ETH_OKX_MOEX_BOT_ID = "eth_okx_moex";
export const ETH_OKX_MOEX_ACCOUNT_ID = "eth_okx_moex";
export const ETH_OKX_MOEX_TITLE = "ETH по сигналу OKX";
export const ETH_OKX_MOEX_CANON_ID = "ETH_OKX_SIGNAL_MOEX_FUT_30D_L05";
export const ETH_OKX_MOEX_CURRENCY = "RUB";
export const ETH_OKX_MOEX_LOGIC =
  "Бумага: старт 300 000 ₽. Раз в час смотрит 720 закрытых часов ETH-USDT-SWAP на OKX и держит фьючерс ETH на Мосбирже, номинал — половина рублей. На биржу ордера не идут. На Автоследование не выводится.";

/** Paper id: office_signals_comon_cny. Бумажный рублёвый счёт. Канон: OFFICE_SIGNALS_lowbeta250_8_mxi_sma40_comon_cny. Пока нет в accounts[] или equity пустой — «нет данных». */
export const OFFICE_SIGNALS_COMON_CNY_BOT_ID = "office_signals_comon_cny";
export const OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID = "office_signals_comon_cny";
export const OFFICE_SIGNALS_COMON_CNY_SERIES_KEY = `${OFFICE_SIGNALS_COMON_CNY_BOT_ID}::${OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID}`;
export const OFFICE_SIGNALS_COMON_CNY_TITLE = "Сигналы Офиса · Comon + Юань 360";
export const OFFICE_SIGNALS_COMON_CNY_CANON_ID = "OFFICE_SIGNALS_lowbeta250_8_mxi_sma40_comon_cny";
export const OFFICE_SIGNALS_COMON_CNY_CURRENCY = "RUB";
export const OFFICE_SIGNALS_COMON_CNY_LOGIC =
  "РФ, акции MOEX + фьючерс MXI, парковка FMMM и юань CR 1,0×, старт 1 000 000 ₽. На биржу ордера не идут.";

/** Paper id: moex_quad_360_carry_v1 / paper_moex_quad_360_carry_v1. Бумага, RUB. Канон: MOEX_QUAD_360_CARRY_v1. Пока нет в accounts[] — «нет данных». */
export const MOEX_QUAD_360_BOT_ID = "moex_quad_360_carry_v1";
export const MOEX_QUAD_360_ACCOUNT_ID = "paper_moex_quad_360_carry_v1";
export const MOEX_QUAD_360_SERIES_KEY = `${MOEX_QUAD_360_BOT_ID}::${MOEX_QUAD_360_ACCOUNT_ID}`;
export const MOEX_QUAD_360_TITLE = "Кватро-360 Ставка и Крипта";
export const MOEX_QUAD_360_CANON_ID = "MOEX_QUAD_360_CARRY_v1";
export const MOEX_QUAD_360_CURRENCY = "RUB";
export const MOEX_QUAD_360_LOGIC =
  "MOEX FORTS ЕДП, 4 фьючерса (CR, IMOEXF, GLDRUBF, EH) под 100% залог ближних ОФЗ ≤ 1 г., старт 1 000 000 ₽. На биржу ордера не идут.";

/** Paper id: moex_trio_360_clean_v1 / paper_moex_trio_360_clean_v1. Бумага, RUB. Канон: MOEX_TRIO_360_CLEAN_v1. Пока нет в accounts[] — «нет данных». */
export const MOEX_TRIO_360_BOT_ID = "moex_trio_360_clean_v1";
export const MOEX_TRIO_360_ACCOUNT_ID = "paper_moex_trio_360_clean_v1";
export const MOEX_TRIO_360_SERIES_KEY = `${MOEX_TRIO_360_BOT_ID}::${MOEX_TRIO_360_ACCOUNT_ID}`;
export const MOEX_TRIO_360_TITLE = "Трио-360 · Всепогодный";
export const MOEX_TRIO_360_CANON_ID = "MOEX_TRIO_360_CLEAN_v1";
export const MOEX_TRIO_360_CURRENCY = "RUB";
export const MOEX_TRIO_360_LOGIC =
  "MOEX FORTS ЕДП, 3 фьючерса (CR, MXI, GLDRUBF) под 100% залог ближних ОФЗ ≤ 1 г., без внешних фидов, старт 1 000 000 ₽. На биржу ордера не идут.";

/** Paper id: moex_quad_360_oil_v1 / paper_moex_quad_360_oil_v1. Бумага, RUB. Канон: MOEX_QUAD_360_OIL_v1. Пока нет в accounts[] — «нет данных». */
export const MOEX_QUAD_360_OIL_BOT_ID = "moex_quad_360_oil_v1";
export const MOEX_QUAD_360_OIL_ACCOUNT_ID = "paper_moex_quad_360_oil_v1";
export const MOEX_QUAD_360_OIL_SERIES_KEY = `${MOEX_QUAD_360_OIL_BOT_ID}::${MOEX_QUAD_360_OIL_ACCOUNT_ID}`;
export const MOEX_QUAD_360_OIL_TITLE = "Кватро-360 + Нефть + Золото BFLY";
export const MOEX_QUAD_360_OIL_CANON_ID = "MOEX_QUAD_360_OIL_v1";
export const MOEX_QUAD_360_OIL_CURRENCY = "RUB";
export const MOEX_QUAD_360_OIL_LOGIC =
  "MOEX FORTS ЕДП, 6 рукавов (CR, IMOEXF, GLDRUBF, EH, BR BFLY+VIX20, GOLDM BFLY) под 100% залог ближних ОФЗ ≤ 1 г., старт 1 000 000 ₽. На биржу ордера не идут.";

/** Paper id: moex_curves_carry_sat_v1 / paper_moex_curves_carry_sat_v1. Бумага, RUB. Канон: MOEX_CURVES_CARRY_SAT_v1. */
export const MOEX_CURVES_CARRY_BOT_ID = "moex_curves_carry_sat_v1";
export const MOEX_CURVES_CARRY_ACCOUNT_ID = "paper_moex_curves_carry_sat_v1";
export const MOEX_CURVES_CARRY_SERIES_KEY = `${MOEX_CURVES_CARRY_BOT_ID}::${MOEX_CURVES_CARRY_ACCOUNT_ID}`;
export const MOEX_CURVES_CARRY_TITLE = "Спутник «MOEX Кривые и Кэрри»";
export const MOEX_CURVES_CARRY_CANON_ID = "MOEX_CURVES_CARRY_SAT_v1";
export const MOEX_CURVES_CARRY_CURRENCY = "RUB";
export const MOEX_CURVES_CARRY_LOGIC =
  "MOEX FORTS ЕДП, 4 рукава (NGM carry, GOLDM BFLY, RF_CS_DIV 3L/3S, UCNY carry×DXY60) под 100% залог ближних ОФЗ ≤ 1 г., старт 1 000 000 ₽. На биржу ордера не идут.";

/** Paper id: dc_lab_cnyrubf. Бумага, RUB. Канон: DC_LAB_H1_CNYRUBF_D20_L25. Вечный фьючерс CNYRUBF. */
export const DC_LAB_CNYRUBF_BOT_ID = "dc_lab_cnyrubf";
export const DC_LAB_CNYRUBF_ACCOUNT_ID = "dc_lab_cnyrubf";
export const DC_LAB_CNYRUBF_SERIES_KEY = `${DC_LAB_CNYRUBF_BOT_ID}::${DC_LAB_CNYRUBF_ACCOUNT_ID}`;
export const DC_LAB_CNYRUBF_TITLE = "Юань DC Lab 2.5× (CNYRUBF)";
export const DC_LAB_CNYRUBF_CANON_ID = "DC_LAB_H1_CNYRUBF_D20_L25";
export const DC_LAB_CNYRUBF_CURRENCY = "RUB";
export const DC_LAB_CNYRUBF_LOGIC =
  "MOEX FORTS, вечный фьючерс CNYRUBF, Donchian D1/H1 days=20, плечо 2,5× (потолок 3,0×), старт 300 000 ₽. На биржу ордера не идут.";

/**
 * Бумажные счета MOEX Comon P1 / P3. Две отдельные карточки.
 * Стартовый банк 1 000 000 ₽. AUM 100 / 300 млн ₽ — режим ёмкости, не банк карточки.
 * Пока id нет в accounts[] — «нет данных».
 */
export const MOEX_COMON_P1_BOT_ID = "moex_comon_p1";
export const MOEX_COMON_P1_ACCOUNT_ID = "moex_comon_p1";
export const MOEX_COMON_P1_SERIES_KEY = `${MOEX_COMON_P1_BOT_ID}::${MOEX_COMON_P1_ACCOUNT_ID}`;
export const MOEX_COMON_P1_TITLE = "Комон Ансамбль трендов 1× (неквал)";
export const MOEX_COMON_P1_CANON_ID = "MOEX_Comon_P1_NonQual_1x";
export const MOEX_COMON_P1_CURRENCY = "RUB";
export const MOEX_COMON_P1_LOGIC =
  "Бумага. Комон Ансамбль трендов 1× (неквал), плечо 1.0×, старт 1 000 000 ₽. Слот 11:00 МСК. Главное эквити — NAV с LQDT. AUM 100 млн ₽ — режим ёмкости Comon, не банк карточки. На биржу ордера не идут.";

export const MOEX_COMON_P3_BOT_ID = "moex_comon_p3";
export const MOEX_COMON_P3_ACCOUNT_ID = "moex_comon_p3";
export const MOEX_COMON_P3_SERIES_KEY = `${MOEX_COMON_P3_BOT_ID}::${MOEX_COMON_P3_ACCOUNT_ID}`;
export const MOEX_COMON_P3_TITLE = "Комон Ансамбль трендов 1.5× (квал)";
export const MOEX_COMON_P3_CANON_ID = "MOEX_Comon_P3_Qual_15x";
export const MOEX_COMON_P3_CURRENCY = "RUB";
export const MOEX_COMON_P3_LOGIC =
  "Бумага. Комон Ансамбль трендов 1.5× (квал), плечо 1.5×, старт 1 000 000 ₽. Слоты 11:00 и 17:00 МСК, утро — только первый транш TWAP. Главное эквити — NAV с LQDT. AUM 300 млн ₽ — режим ёмкости Comon, не банк карточки. На биржу ордера не идут.";

export const MOEX_COMON_PAPER_ACCOUNTS = [
  {
    bot_id: MOEX_COMON_P1_BOT_ID,
    account_id: MOEX_COMON_P1_ACCOUNT_ID,
    canonical_id: MOEX_COMON_P1_CANON_ID,
    title: MOEX_COMON_P1_TITLE,
    subtitle: MOEX_COMON_P1_LOGIC,
    leverageBadge: "плечо 1.0×",
    currency: MOEX_COMON_P1_CURRENCY,
  },
  {
    bot_id: MOEX_COMON_P3_BOT_ID,
    account_id: MOEX_COMON_P3_ACCOUNT_ID,
    canonical_id: MOEX_COMON_P3_CANON_ID,
    title: MOEX_COMON_P3_TITLE,
    subtitle: MOEX_COMON_P3_LOGIC,
    leverageBadge: "плечо 1.5×",
    currency: MOEX_COMON_P3_CURRENCY,
  },
];

/**
 * Семейство бумажных счетов «Маяк». Четыре отдельные карточки.
 * Стартовый капитал не зашит: только поле seed из accounts[] снимка.
 */
export const MAYAK_COMMON_LOGIC =
  "РФ, бумага. Акции из списка Автоследования с P/E ниже рынка, корзина из 10 бумаг раз в месяц, у каждой бумаги трейлинг по EMA100. Если ключевая ставка выше 12% и реальная выше 6 п.п. (режим HARD) или индекс Мосбиржи ниже EMA100 — всё в LQDT. Решение по close D, сделка на open D+1. На биржу ордера не идут.";

export const MAYAK_ACCOUNTS = [
  {
    bot_id: "mayak_imoex_lowvol10",
    account_id: "mayak_imoex_lowvol10",
    title: "Маяк Low Vol",
    subtitle: "РФ, акции MOEX и LQDT, без плеча. На биржу ордера не идут.",
    blurb: "10 самых спокойных бумаг, до 10% на бумагу.",
    leverageBadge: null,
    leverageLabel: "без плеча",
    maxNamePct: "10%",
    maxGrossPct: "100%",
  },
  {
    bot_id: "mayak_imoex_mom10",
    account_id: "mayak_imoex_mom10",
    title: "Маяк Momentum",
    subtitle: "РФ, акции MOEX и LQDT, без плеча. На биржу ордера не идут.",
    blurb: "10 самых растущих за 120 дней, до 10% на бумагу.",
    leverageBadge: null,
    leverageLabel: "без плеча",
    maxNamePct: "10%",
    maxGrossPct: "100%",
  },
  {
    bot_id: "mayak_imoex_mom10_lev15",
    account_id: "mayak_imoex_mom10_lev15",
    title: "Маяк Momentum ×1,5",
    subtitle: "РФ, акции MOEX и LQDT, плечо 1,5. На биржу ордера не идут.",
    blurb: "до 15% на бумагу, всего до 150%.",
    leverageBadge: "плечо 1,5",
    leverageLabel: "плечо 1,5",
    maxNamePct: "15%",
    maxGrossPct: "150%",
  },
  {
    bot_id: "mayak_imoex_mom10_lev2",
    account_id: "mayak_imoex_mom10_lev2",
    title: "Маяк Momentum ×2",
    subtitle: "РФ, акции MOEX и LQDT, плечо 2. На биржу ордера не идут.",
    blurb: "до 20% на бумагу, всего до 200%.",
    leverageBadge: "плечо 2",
    leverageLabel: "плечо 2",
    maxNamePct: "20%",
    maxGrossPct: "200%",
  },
];

export const MAYAK_BOT_IDS = MAYAK_ACCOUNTS.map((s) => s.bot_id);

const MAYAK_BY_ID = new Map();
for (const spec of MAYAK_ACCOUNTS) {
  MAYAK_BY_ID.set(spec.bot_id, spec);
  MAYAK_BY_ID.set(spec.account_id, spec);
}

/** Спека карточки Маяка по bot_id / account_id (как у cycle_6040_paper / rf_conservative_comon). */
export function mayakSpec(accountOrId) {
  if (accountOrId == null || accountOrId === "") return null;
  if (typeof accountOrId === "string") return MAYAK_BY_ID.get(accountOrId) || null;
  return MAYAK_BY_ID.get(accountOrId.bot_id) || MAYAK_BY_ID.get(accountOrId.account_id) || null;
}

export function isMayak(accountOrId) {
  return Boolean(mayakSpec(accountOrId));
}

/** Снятые стратегии: не рисуем карточку, чип, паспорт и OG, даже если id ещё в снимке. */
export const HIDDEN_PORTAL_IDS = new Set([
  "grail_b20_3x",
  ROBOT2_BOT_ID,
  ROBOT2_ACCOUNT_ID,
  FORTS_ADR_ADAPTIVE_BOT_ID,
  FORTS_ADR_ADAPTIVE_ACCOUNT_ID,
  PUMP_RADAR_BOT_ID,
  PUMP_RADAR_ACCOUNT_ID,
  FORTS_ADR_STATIC_BOT_ID,
  FORTS_ADR_STATIC_ACCOUNT_ID,
  WHO_PAYS_BOT_ID,
  ...WHO_PAYS_ALIASES,
  ...WHO_PAYS_ACCOUNT_IDS,
  V6B1_BOT_ID,
  V6B1_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
  YOUNG_BOUNCE_ACCOUNT_ID,
  ...YOUNG_BOUNCE_ALIASES,
  OAC_PAPER_BOT_ID,
  OAC_PAPER_ACCOUNT_ID,
  ...OAC_PAPER_ALIASES,
]);

/** Нормализация bot_id из hash/фида: trim, decode, без query и хвостового /. */
export function normalizePortalId(id) {
  if (id == null || id === "") return "";
  let s = String(id).trim();
  try {
    s = decodeURIComponent(s);
  } catch {
    /* оставляем как есть */
  }
  return s.split(/[?#]/)[0].replace(/\/+$/, "").trim();
}

export const BOT_TITLE = {
  [DESYATKA_EARN_BOT_ID]: DESYATKA_EARN_TITLE,
  [US_MMA_CASH_PLUS_V2_BOT_ID]: US_MMA_CASH_PLUS_V2_TITLE,
  [CYCLE_6040_BOT_ID]: CYCLE_6040_TITLE,
  [RF_CONSERVATIVE_BOT_ID]: RF_CONSERVATIVE_TITLE,
  [RF_BONDS_RATE_CYCLE_BOT_ID]: RF_BONDS_RATE_CYCLE_TITLE,
  [CNY_MOM_H360_BOT_ID]: CNY_MOM_H360_TITLE,
  [ETH_OKX_MOEX_BOT_ID]: ETH_OKX_MOEX_TITLE,
  [OFFICE_SIGNALS_COMON_CNY_BOT_ID]: OFFICE_SIGNALS_COMON_CNY_TITLE,
  [MOEX_QUAD_360_BOT_ID]: MOEX_QUAD_360_TITLE,
  [MOEX_TRIO_360_BOT_ID]: MOEX_TRIO_360_TITLE,
  [MOEX_QUAD_360_OIL_BOT_ID]: MOEX_QUAD_360_OIL_TITLE,
  [MOEX_CURVES_CARRY_BOT_ID]: MOEX_CURVES_CARRY_TITLE,
  [DC_LAB_CNYRUBF_BOT_ID]: DC_LAB_CNYRUBF_TITLE,
  [MOEX_COMON_P1_BOT_ID]: MOEX_COMON_P1_TITLE,
  [MOEX_COMON_P3_BOT_ID]: MOEX_COMON_P3_TITLE,
  ...Object.fromEntries(MAYAK_ACCOUNTS.map((s) => [s.bot_id, s.title])),
};

export const ACCOUNT_TITLE = {
  [DESYATKA_EARN_ACCOUNT_ID]: DESYATKA_EARN_TITLE,
  [US_MMA_CASH_PLUS_V2_ACCOUNT_ID]: US_MMA_CASH_PLUS_V2_TITLE,
  [CYCLE_6040_ACCOUNT_ID]: CYCLE_6040_TITLE,
  [RF_CONSERVATIVE_ACCOUNT_ID]: RF_CONSERVATIVE_TITLE,
  [RF_BONDS_RATE_CYCLE_ACCOUNT_ID]: RF_BONDS_RATE_CYCLE_TITLE,
  [CNY_MOM_H360_ACCOUNT_ID]: CNY_MOM_H360_TITLE,
  [ETH_OKX_MOEX_ACCOUNT_ID]: ETH_OKX_MOEX_TITLE,
  [OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID]: OFFICE_SIGNALS_COMON_CNY_TITLE,
  [MOEX_QUAD_360_ACCOUNT_ID]: MOEX_QUAD_360_TITLE,
  [MOEX_QUAD_360_BOT_ID]: MOEX_QUAD_360_TITLE,
  [MOEX_TRIO_360_ACCOUNT_ID]: MOEX_TRIO_360_TITLE,
  [MOEX_TRIO_360_BOT_ID]: MOEX_TRIO_360_TITLE,
  [MOEX_QUAD_360_OIL_ACCOUNT_ID]: MOEX_QUAD_360_OIL_TITLE,
  [MOEX_QUAD_360_OIL_BOT_ID]: MOEX_QUAD_360_OIL_TITLE,
  [MOEX_CURVES_CARRY_ACCOUNT_ID]: MOEX_CURVES_CARRY_TITLE,
  [MOEX_CURVES_CARRY_BOT_ID]: MOEX_CURVES_CARRY_TITLE,
  [DC_LAB_CNYRUBF_ACCOUNT_ID]: DC_LAB_CNYRUBF_TITLE,
  [DC_LAB_CNYRUBF_BOT_ID]: DC_LAB_CNYRUBF_TITLE,
  [MOEX_COMON_P1_ACCOUNT_ID]: MOEX_COMON_P1_TITLE,
  [MOEX_COMON_P1_BOT_ID]: MOEX_COMON_P1_TITLE,
  [MOEX_COMON_P3_ACCOUNT_ID]: MOEX_COMON_P3_TITLE,
  [MOEX_COMON_P3_BOT_ID]: MOEX_COMON_P3_TITLE,
  ...Object.fromEntries(MAYAK_ACCOUNTS.map((s) => [s.account_id, s.title])),
};

/** Подзаголовок на карточке (только для отдельных paper-ботов). */
export const ACCOUNT_SUBTITLE = {
  /** Формат как у эквити: «10 000 USD», без знака $ вплотную к цифрам. */
  [DESYATKA_EARN_BOT_ID]: "акции США, старт 10 000 USD. На биржу ордера не идут.",
  [US_MMA_CASH_PLUS_V2_BOT_ID]: US_MMA_CASH_PLUS_V2_LOGIC,
  [CYCLE_6040_BOT_ID]: "РФ, DIVD/SBLB/LQDT, старт 1 000 000 ₽. На биржу ордера не идут.",
  [RF_CONSERVATIVE_BOT_ID]: "РФ, SBMX/SBRB/LQDT, старт 50 000 ₽. На биржу ордера не идут.",
  [RF_BONDS_RATE_CYCLE_BOT_ID]:
    "РФ, OBLG/SBRB и фьючерс CR. На биржу ордера не идут.",
  [CNY_MOM_H360_BOT_ID]: "РФ, паи LQDT и фьючерс CR. На биржу ордера не идут.",
  [ETH_OKX_MOEX_BOT_ID]: "РФ, фьючерс ETH на Мосбирже. На биржу ордера не идут.",
  [OFFICE_SIGNALS_COMON_CNY_BOT_ID]: OFFICE_SIGNALS_COMON_CNY_LOGIC,
  [MOEX_QUAD_360_BOT_ID]: MOEX_QUAD_360_LOGIC,
  [MOEX_TRIO_360_BOT_ID]: MOEX_TRIO_360_LOGIC,
  [MOEX_QUAD_360_OIL_BOT_ID]: MOEX_QUAD_360_OIL_LOGIC,
  [MOEX_CURVES_CARRY_BOT_ID]: MOEX_CURVES_CARRY_LOGIC,
  [DC_LAB_CNYRUBF_BOT_ID]: DC_LAB_CNYRUBF_LOGIC,
  [MOEX_COMON_P1_BOT_ID]: MOEX_COMON_P1_LOGIC,
  [MOEX_COMON_P3_BOT_ID]: MOEX_COMON_P3_LOGIC,
  ...Object.fromEntries(MAYAK_ACCOUNTS.map((s) => [s.bot_id, s.subtitle])),
};

/** Устаревшая пометка live OKX в excluded — на портале не показываем как live. */
export const PAPER_NOT_LIVE_EXCLUDED = new Set([
  ROBOT2_BOT_ID,
  DESYATKA_EARN_BOT_ID,
  US_MMA_CASH_PLUS_V2_BOT_ID,
  CYCLE_6040_BOT_ID,
  RF_CONSERVATIVE_BOT_ID,
  RF_BONDS_RATE_CYCLE_BOT_ID,
  CNY_MOM_H360_BOT_ID,
  ETH_OKX_MOEX_BOT_ID,
  OFFICE_SIGNALS_COMON_CNY_BOT_ID,
  MOEX_QUAD_360_BOT_ID,
  MOEX_QUAD_360_ACCOUNT_ID,
  MOEX_TRIO_360_BOT_ID,
  MOEX_TRIO_360_ACCOUNT_ID,
  MOEX_QUAD_360_OIL_BOT_ID,
  MOEX_QUAD_360_OIL_ACCOUNT_ID,
  MOEX_CURVES_CARRY_BOT_ID,
  MOEX_CURVES_CARRY_ACCOUNT_ID,
  DC_LAB_CNYRUBF_BOT_ID,
  DC_LAB_CNYRUBF_ACCOUNT_ID,
  MOEX_COMON_P1_BOT_ID,
  MOEX_COMON_P1_ACCOUNT_ID,
  MOEX_COMON_P3_BOT_ID,
  MOEX_COMON_P3_ACCOUNT_ID,
  ...MAYAK_BOT_IDS,
]);

/** Карточки, которые должны быть на главной даже до публикации счёта в equity-ro. */
export const PORTAL_SHELLS = [
  {
    bot_id: DESYATKA_EARN_BOT_ID,
    account_id: DESYATKA_EARN_ACCOUNT_ID,
    currency: "USD",
    seed: "10000",
  },
  {
    bot_id: CYCLE_6040_BOT_ID,
    account_id: CYCLE_6040_ACCOUNT_ID,
    currency: "RUB",
    seed: "1000000",
  },
  {
    bot_id: RF_CONSERVATIVE_BOT_ID,
    account_id: RF_CONSERVATIVE_ACCOUNT_ID,
    currency: "RUB",
    seed: "50000",
  },
  {
    bot_id: RF_BONDS_RATE_CYCLE_BOT_ID,
    account_id: RF_BONDS_RATE_CYCLE_ACCOUNT_ID,
    currency: RF_BONDS_RATE_CYCLE_CURRENCY,
  },
  {
    bot_id: CNY_MOM_H360_BOT_ID,
    account_id: CNY_MOM_H360_ACCOUNT_ID,
    currency: CNY_MOM_H360_CURRENCY,
  },
  {
    bot_id: ETH_OKX_MOEX_BOT_ID,
    account_id: ETH_OKX_MOEX_ACCOUNT_ID,
    currency: ETH_OKX_MOEX_CURRENCY,
  },
  {
    bot_id: OFFICE_SIGNALS_COMON_CNY_BOT_ID,
    account_id: OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID,
    currency: OFFICE_SIGNALS_COMON_CNY_CURRENCY,
  },
  ...MAYAK_ACCOUNTS.map((s) => ({
    bot_id: s.bot_id,
    account_id: s.account_id,
    currency: "RUB",
  })),
  {
    bot_id: MOEX_QUAD_360_BOT_ID,
    account_id: MOEX_QUAD_360_ACCOUNT_ID,
    currency: MOEX_QUAD_360_CURRENCY,
  },
  {
    bot_id: MOEX_TRIO_360_BOT_ID,
    account_id: MOEX_TRIO_360_ACCOUNT_ID,
    currency: MOEX_TRIO_360_CURRENCY,
  },
  {
    bot_id: MOEX_QUAD_360_OIL_BOT_ID,
    account_id: MOEX_QUAD_360_OIL_ACCOUNT_ID,
    currency: MOEX_QUAD_360_OIL_CURRENCY,
  },
  {
    bot_id: MOEX_CURVES_CARRY_BOT_ID,
    account_id: MOEX_CURVES_CARRY_ACCOUNT_ID,
    currency: MOEX_CURVES_CARRY_CURRENCY,
  },
  {
    bot_id: DC_LAB_CNYRUBF_BOT_ID,
    account_id: DC_LAB_CNYRUBF_ACCOUNT_ID,
    currency: DC_LAB_CNYRUBF_CURRENCY,
    seed: "300000",
  },
  {
    bot_id: US_MMA_CASH_PLUS_V2_BOT_ID,
    account_id: US_MMA_CASH_PLUS_V2_ACCOUNT_ID,
    currency: US_MMA_CASH_PLUS_V2_CURRENCY,
    seed: "15000",
  },
  {
    bot_id: MOEX_COMON_P1_BOT_ID,
    account_id: MOEX_COMON_P1_ACCOUNT_ID,
    currency: MOEX_COMON_P1_CURRENCY,
  },
  {
    bot_id: MOEX_COMON_P3_BOT_ID,
    account_id: MOEX_COMON_P3_ACCOUNT_ID,
    currency: MOEX_COMON_P3_CURRENCY,
  },
];

export function accountKey(a) {
  return `${a.bot_id}::${a.account_id}`;
}

export function portalExcluded(excluded = []) {
  return excluded.filter((e) => !PAPER_NOT_LIVE_EXCLUDED.has(e.id) && !isHiddenPortalId(e.id));
}

export function displayTitle(account) {
  if (!account) return "";
  const mayak = mayakSpec(account);
  if (mayak) return mayak.title;
  if (account.bot_id === DESYATKA_EARN_BOT_ID || account.account_id === DESYATKA_EARN_ACCOUNT_ID) {
    return DESYATKA_EARN_TITLE;
  }
  if (isUsMmaCashPlusV2(account)) return US_MMA_CASH_PLUS_V2_TITLE;
  if (account.bot_id === CYCLE_6040_BOT_ID || account.account_id === CYCLE_6040_ACCOUNT_ID) {
    return CYCLE_6040_TITLE;
  }
  if (account.bot_id === RF_CONSERVATIVE_BOT_ID || account.account_id === RF_CONSERVATIVE_ACCOUNT_ID) {
    return RF_CONSERVATIVE_TITLE;
  }
  if (account.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID || account.account_id === RF_BONDS_RATE_CYCLE_ACCOUNT_ID) {
    return RF_BONDS_RATE_CYCLE_TITLE;
  }
  if (account.bot_id === CNY_MOM_H360_BOT_ID || account.account_id === CNY_MOM_H360_ACCOUNT_ID) {
    return CNY_MOM_H360_TITLE;
  }
  if (account.bot_id === ETH_OKX_MOEX_BOT_ID || account.account_id === ETH_OKX_MOEX_ACCOUNT_ID) {
    return ETH_OKX_MOEX_TITLE;
  }
  if (
    account.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID ||
    account.account_id === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID
  ) {
    return OFFICE_SIGNALS_COMON_CNY_TITLE;
  }
  if (isMoexQuad360(account)) return MOEX_QUAD_360_TITLE;
  if (isMoexTrio360(account)) return MOEX_TRIO_360_TITLE;
  if (isMoexQuad360Oil(account)) return MOEX_QUAD_360_OIL_TITLE;
  if (isMoexCurvesCarrySat(account)) return MOEX_CURVES_CARRY_TITLE;
  if (isDcLabCnyrubf(account)) return DC_LAB_CNYRUBF_TITLE;
  if (isMoexComonP1(account)) return MOEX_COMON_P1_TITLE;
  if (isMoexComonP3(account)) return MOEX_COMON_P3_TITLE;
  return (
    ACCOUNT_TITLE[account.account_id] ||
    BOT_TITLE[account.bot_id] ||
    account.account_id ||
    account.bot_id ||
    ""
  );
}

/** Заголовок карточки: displayTitle + страховка для portal-ботов. */
export function cardTitle(account) {
  const mayak = mayakSpec(account);
  if (mayak) return mayak.title;
  const title = displayTitle(account);
  if (account?.bot_id === DESYATKA_EARN_BOT_ID || account?.account_id === DESYATKA_EARN_ACCOUNT_ID) {
    return title === DESYATKA_EARN_ACCOUNT_ID || title === DESYATKA_EARN_BOT_ID
      ? DESYATKA_EARN_TITLE
      : title;
  }
  if (isUsMmaCashPlusV2(account)) {
    return title === US_MMA_CASH_PLUS_V2_ACCOUNT_ID || title === US_MMA_CASH_PLUS_V2_BOT_ID
      ? US_MMA_CASH_PLUS_V2_TITLE
      : title;
  }
  if (account?.bot_id === CYCLE_6040_BOT_ID || account?.account_id === CYCLE_6040_ACCOUNT_ID) {
    return title === CYCLE_6040_ACCOUNT_ID || title === CYCLE_6040_BOT_ID
      ? CYCLE_6040_TITLE
      : title;
  }
  if (account?.bot_id === RF_CONSERVATIVE_BOT_ID || account?.account_id === RF_CONSERVATIVE_ACCOUNT_ID) {
    return title === RF_CONSERVATIVE_ACCOUNT_ID || title === RF_CONSERVATIVE_BOT_ID
      ? RF_CONSERVATIVE_TITLE
      : title;
  }
  if (account?.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID || account?.account_id === RF_BONDS_RATE_CYCLE_ACCOUNT_ID) {
    return title === RF_BONDS_RATE_CYCLE_ACCOUNT_ID || title === RF_BONDS_RATE_CYCLE_BOT_ID
      ? RF_BONDS_RATE_CYCLE_TITLE
      : title;
  }
  if (account?.bot_id === CNY_MOM_H360_BOT_ID || account?.account_id === CNY_MOM_H360_ACCOUNT_ID) {
    return title === CNY_MOM_H360_ACCOUNT_ID || title === CNY_MOM_H360_BOT_ID
      ? CNY_MOM_H360_TITLE
      : title;
  }
  if (account?.bot_id === ETH_OKX_MOEX_BOT_ID || account?.account_id === ETH_OKX_MOEX_ACCOUNT_ID) {
    return title === ETH_OKX_MOEX_ACCOUNT_ID || title === ETH_OKX_MOEX_BOT_ID
      ? ETH_OKX_MOEX_TITLE
      : title;
  }
  if (
    account?.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID ||
    account?.account_id === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID
  ) {
    return title === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID || title === OFFICE_SIGNALS_COMON_CNY_BOT_ID
      ? OFFICE_SIGNALS_COMON_CNY_TITLE
      : title;
  }
  if (isMoexQuad360(account)) {
    return title === MOEX_QUAD_360_ACCOUNT_ID || title === MOEX_QUAD_360_BOT_ID
      ? MOEX_QUAD_360_TITLE
      : title;
  }
  if (isMoexTrio360(account)) {
    return title === MOEX_TRIO_360_ACCOUNT_ID || title === MOEX_TRIO_360_BOT_ID
      ? MOEX_TRIO_360_TITLE
      : title;
  }
  if (isMoexQuad360Oil(account)) {
    return title === MOEX_QUAD_360_OIL_ACCOUNT_ID || title === MOEX_QUAD_360_OIL_BOT_ID
      ? MOEX_QUAD_360_OIL_TITLE
      : title;
  }
  if (isMoexCurvesCarrySat(account)) {
    return title === MOEX_CURVES_CARRY_ACCOUNT_ID || title === MOEX_CURVES_CARRY_BOT_ID
      ? MOEX_CURVES_CARRY_TITLE
      : title;
  }
  if (isDcLabCnyrubf(account)) {
    return title === DC_LAB_CNYRUBF_ACCOUNT_ID || title === DC_LAB_CNYRUBF_BOT_ID
      ? DC_LAB_CNYRUBF_TITLE
      : title;
  }
  if (isMoexComonP1(account)) return MOEX_COMON_P1_TITLE;
  if (isMoexComonP3(account)) return MOEX_COMON_P3_TITLE;
  return title;
}

export function chipLabel(botId) {
  const mayak = mayakSpec(botId);
  if (mayak) return mayak.title;
  if (botId === DESYATKA_EARN_BOT_ID) return DESYATKA_EARN_TITLE;
  if (botId === US_MMA_CASH_PLUS_V2_BOT_ID) return US_MMA_CASH_PLUS_V2_TITLE;
  if (botId === CYCLE_6040_BOT_ID) return CYCLE_6040_TITLE;
  if (botId === RF_CONSERVATIVE_BOT_ID) return RF_CONSERVATIVE_TITLE;
  if (botId === RF_BONDS_RATE_CYCLE_BOT_ID) return RF_BONDS_RATE_CYCLE_TITLE;
  if (botId === CNY_MOM_H360_BOT_ID) return CNY_MOM_H360_TITLE;
  if (botId === ETH_OKX_MOEX_BOT_ID) return ETH_OKX_MOEX_TITLE;
  if (botId === OFFICE_SIGNALS_COMON_CNY_BOT_ID) return OFFICE_SIGNALS_COMON_CNY_TITLE;
  if (botId === MOEX_QUAD_360_BOT_ID) return MOEX_QUAD_360_TITLE;
  if (botId === MOEX_TRIO_360_BOT_ID) return MOEX_TRIO_360_TITLE;
  if (botId === MOEX_QUAD_360_OIL_BOT_ID) return MOEX_QUAD_360_OIL_TITLE;
  if (botId === MOEX_CURVES_CARRY_BOT_ID) return MOEX_CURVES_CARRY_TITLE;
  if (botId === DC_LAB_CNYRUBF_BOT_ID) return DC_LAB_CNYRUBF_TITLE;
  if (botId === MOEX_COMON_P1_BOT_ID) return MOEX_COMON_P1_TITLE;
  if (botId === MOEX_COMON_P3_BOT_ID) return MOEX_COMON_P3_TITLE;
  return BOT_TITLE[botId] || botId;
}

export function showsPaperBadge(account) {
  return Boolean(account);
}

export function accountSubtitle(account) {
  if (!account) return "";
  const mayak = mayakSpec(account);
  if (mayak) return mayak.subtitle;
  if (account.bot_id === DESYATKA_EARN_BOT_ID || account.account_id === DESYATKA_EARN_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[DESYATKA_EARN_BOT_ID];
  }
  if (isUsMmaCashPlusV2(account)) return ACCOUNT_SUBTITLE[US_MMA_CASH_PLUS_V2_BOT_ID];
  if (account.bot_id === CYCLE_6040_BOT_ID || account.account_id === CYCLE_6040_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[CYCLE_6040_BOT_ID];
  }
  if (account.bot_id === RF_CONSERVATIVE_BOT_ID || account.account_id === RF_CONSERVATIVE_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[RF_CONSERVATIVE_BOT_ID];
  }
  if (account.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID || account.account_id === RF_BONDS_RATE_CYCLE_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[RF_BONDS_RATE_CYCLE_BOT_ID];
  }
  if (account.bot_id === CNY_MOM_H360_BOT_ID || account.account_id === CNY_MOM_H360_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[CNY_MOM_H360_BOT_ID];
  }
  if (account.bot_id === ETH_OKX_MOEX_BOT_ID || account.account_id === ETH_OKX_MOEX_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[ETH_OKX_MOEX_BOT_ID];
  }
  if (
    account.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID ||
    account.account_id === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID
  ) {
    return ACCOUNT_SUBTITLE[OFFICE_SIGNALS_COMON_CNY_BOT_ID];
  }
  if (isMoexQuad360(account)) return ACCOUNT_SUBTITLE[MOEX_QUAD_360_BOT_ID];
  if (isMoexTrio360(account)) return ACCOUNT_SUBTITLE[MOEX_TRIO_360_BOT_ID];
  if (isMoexQuad360Oil(account)) return ACCOUNT_SUBTITLE[MOEX_QUAD_360_OIL_BOT_ID];
  if (isMoexCurvesCarrySat(account)) return ACCOUNT_SUBTITLE[MOEX_CURVES_CARRY_BOT_ID];
  if (isDcLabCnyrubf(account)) return ACCOUNT_SUBTITLE[DC_LAB_CNYRUBF_BOT_ID];
  if (isMoexComonP1(account)) return ACCOUNT_SUBTITLE[MOEX_COMON_P1_BOT_ID];
  if (isMoexComonP3(account)) return ACCOUNT_SUBTITLE[MOEX_COMON_P3_BOT_ID];
  return ACCOUNT_SUBTITLE[account.bot_id] || ACCOUNT_SUBTITLE[account.account_id] || "";
}

/** Подзаголовок карточки (обязателен для Десятки, Цикла 60/40, РФ Консерватив и Маяка даже при пустом фиде). */
export function cardSubtitle(account) {
  const mayak = mayakSpec(account);
  if (mayak) return mayak.subtitle;
  const subtitle = accountSubtitle(account);
  if (subtitle) return subtitle;
  if (account?.bot_id === DESYATKA_EARN_BOT_ID || account?.account_id === DESYATKA_EARN_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[DESYATKA_EARN_BOT_ID];
  }
  if (isUsMmaCashPlusV2(account)) return ACCOUNT_SUBTITLE[US_MMA_CASH_PLUS_V2_BOT_ID];
  if (account?.bot_id === CYCLE_6040_BOT_ID || account?.account_id === CYCLE_6040_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[CYCLE_6040_BOT_ID];
  }
  if (account?.bot_id === RF_CONSERVATIVE_BOT_ID || account?.account_id === RF_CONSERVATIVE_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[RF_CONSERVATIVE_BOT_ID];
  }
  if (account?.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID || account?.account_id === RF_BONDS_RATE_CYCLE_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[RF_BONDS_RATE_CYCLE_BOT_ID];
  }
  if (account?.bot_id === CNY_MOM_H360_BOT_ID || account?.account_id === CNY_MOM_H360_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[CNY_MOM_H360_BOT_ID];
  }
  if (account?.bot_id === ETH_OKX_MOEX_BOT_ID || account?.account_id === ETH_OKX_MOEX_ACCOUNT_ID) {
    return ACCOUNT_SUBTITLE[ETH_OKX_MOEX_BOT_ID];
  }
  if (
    account?.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID ||
    account?.account_id === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID
  ) {
    return ACCOUNT_SUBTITLE[OFFICE_SIGNALS_COMON_CNY_BOT_ID];
  }
  if (isMoexQuad360(account)) return ACCOUNT_SUBTITLE[MOEX_QUAD_360_BOT_ID];
  if (isMoexTrio360(account)) return ACCOUNT_SUBTITLE[MOEX_TRIO_360_BOT_ID];
  if (isMoexQuad360Oil(account)) return ACCOUNT_SUBTITLE[MOEX_QUAD_360_OIL_BOT_ID];
  if (isMoexCurvesCarrySat(account)) return ACCOUNT_SUBTITLE[MOEX_CURVES_CARRY_BOT_ID];
  if (isDcLabCnyrubf(account)) return ACCOUNT_SUBTITLE[DC_LAB_CNYRUBF_BOT_ID];
  if (isMoexComonP1(account)) return ACCOUNT_SUBTITLE[MOEX_COMON_P1_BOT_ID];
  if (isMoexComonP3(account)) return ACCOUNT_SUBTITLE[MOEX_COMON_P3_BOT_ID];
  return "";
}

/** Пояснение на карточке Маяка (отдельная строка под подзаголовком). */
export function cardBlurb(account) {
  return mayakSpec(account)?.blurb || "";
}

export function leverageBadge(account) {
  return mayakSpec(account)?.leverageBadge || moexComonPaperSpec(account)?.leverageBadge || null;
}

/** id счёта в бейджах для известных portal-ботов (не под заголовком). */
export function accountIdBadge(account) {
  if (!account?.account_id) return null;
  const mayak = mayakSpec(account);
  if (mayak) return mayak.account_id;
  if (account.bot_id === DESYATKA_EARN_BOT_ID || account.account_id === DESYATKA_EARN_ACCOUNT_ID) {
    return DESYATKA_EARN_ACCOUNT_ID;
  }
  if (isUsMmaCashPlusV2(account)) return US_MMA_CASH_PLUS_V2_CANON_ID;
  if (account.bot_id === CYCLE_6040_BOT_ID || account.account_id === CYCLE_6040_ACCOUNT_ID) {
    return CYCLE_6040_ACCOUNT_ID;
  }
  if (account.bot_id === RF_CONSERVATIVE_BOT_ID || account.account_id === RF_CONSERVATIVE_ACCOUNT_ID) {
    return RF_CONSERVATIVE_ACCOUNT_ID;
  }
  if (account.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID || account.account_id === RF_BONDS_RATE_CYCLE_ACCOUNT_ID) {
    return RF_BONDS_RATE_CYCLE_ACCOUNT_ID;
  }
  if (account.bot_id === CNY_MOM_H360_BOT_ID || account.account_id === CNY_MOM_H360_ACCOUNT_ID) {
    return CNY_MOM_H360_CANON_ID;
  }
  if (account.bot_id === ETH_OKX_MOEX_BOT_ID || account.account_id === ETH_OKX_MOEX_ACCOUNT_ID) {
    return ETH_OKX_MOEX_CANON_ID;
  }
  if (
    account.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID ||
    account.account_id === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID
  ) {
    return OFFICE_SIGNALS_COMON_CNY_CANON_ID;
  }
  if (isMoexQuad360(account)) return MOEX_QUAD_360_CANON_ID;
  if (isMoexTrio360(account)) return MOEX_TRIO_360_CANON_ID;
  if (isMoexQuad360Oil(account)) return MOEX_QUAD_360_OIL_CANON_ID;
  if (isMoexCurvesCarrySat(account)) return MOEX_CURVES_CARRY_CANON_ID;
  if (isDcLabCnyrubf(account)) return DC_LAB_CNYRUBF_CANON_ID;
  if (isMoexComonP1(account)) return MOEX_COMON_P1_CANON_ID;
  if (isMoexComonP3(account)) return MOEX_COMON_P3_CANON_ID;
  if (isKnownPortalBot(account.bot_id)) return account.account_id;
  return null;
}

/** Сырую строку id под заголовком не показываем для portal-ботов. */
export function underTitleLabel(account) {
  if (!account) return null;
  if (isKnownPortalBot(account.bot_id)) return null;
  const title = cardTitle(account);
  if (title !== account.account_id) return account.account_id;
  if (account.bot_id && account.bot_id !== account.account_id && title === account.account_id) {
    return account.bot_id;
  }
  return null;
}

export function showsDefenceBadge(account) {
  return account?.defence === true;
}

export function formatUpdatedLine(account) {
  if (!account) return "";
  const parts = [];
  if (account.as_of) parts.push(`сессия ${account.as_of}`);
  if (account.updated_utc) parts.push(`обновлено ${account.updated_utc}`);
  if (account.next_rebalance) parts.push(`ребаланс ${account.next_rebalance}`);
  if (account.planned_fill) parts.push(`план ${account.planned_fill}`);
  return parts.join(" · ");
}

export function hasBoxxCash(account) {
  return account?.boxx_usd != null && account.boxx_usd !== "";
}

export function isOacPaper(account) {
  return account?.bot_id === OAC_PAPER_BOT_ID || account?.account_id === OAC_PAPER_ACCOUNT_ID;
}

export function isDesyatkaEarn(account) {
  return (
    account?.bot_id === DESYATKA_EARN_BOT_ID || account?.account_id === DESYATKA_EARN_ACCOUNT_ID
  );
}

export function isUsMmaCashPlusV2(accountOrId) {
  if (accountOrId == null || accountOrId === "") return false;
  if (typeof accountOrId === "string") {
    return (
      accountOrId === US_MMA_CASH_PLUS_V2_BOT_ID || accountOrId === US_MMA_CASH_PLUS_V2_ACCOUNT_ID
    );
  }
  return (
    accountOrId.bot_id === US_MMA_CASH_PLUS_V2_BOT_ID ||
    accountOrId.account_id === US_MMA_CASH_PLUS_V2_ACCOUNT_ID
  );
}

export function isCycle6040(account) {
  return account?.bot_id === CYCLE_6040_BOT_ID || account?.account_id === CYCLE_6040_ACCOUNT_ID;
}

export function isRfConservative(account) {
  return (
    account?.bot_id === RF_CONSERVATIVE_BOT_ID || account?.account_id === RF_CONSERVATIVE_ACCOUNT_ID
  );
}

export function isRfBondsRateCycle(account) {
  return (
    account?.bot_id === RF_BONDS_RATE_CYCLE_BOT_ID ||
    account?.account_id === RF_BONDS_RATE_CYCLE_ACCOUNT_ID
  );
}

export function isCnyMomH360(account) {
  return account?.bot_id === CNY_MOM_H360_BOT_ID || account?.account_id === CNY_MOM_H360_ACCOUNT_ID;
}

export function isEthOkxMoex(account) {
  return account?.bot_id === ETH_OKX_MOEX_BOT_ID || account?.account_id === ETH_OKX_MOEX_ACCOUNT_ID;
}

export function isOfficeSignalsComonCny(account) {
  return (
    account?.bot_id === OFFICE_SIGNALS_COMON_CNY_BOT_ID ||
    account?.account_id === OFFICE_SIGNALS_COMON_CNY_ACCOUNT_ID
  );
}

function moexId(accountOrId) {
  if (accountOrId == null || accountOrId === "") return "";
  if (typeof accountOrId === "string") return accountOrId;
  return accountOrId.bot_id || accountOrId.account_id || "";
}

/** Кватро-360: bot_id или account_id (нативный paper_… и упрощённый exporter). */
export function isMoexQuad360(accountOrId) {
  const bot = typeof accountOrId === "string" ? "" : accountOrId?.bot_id;
  const acc = typeof accountOrId === "string" ? accountOrId : accountOrId?.account_id;
  const id = moexId(accountOrId);
  return (
    bot === MOEX_QUAD_360_BOT_ID ||
    acc === MOEX_QUAD_360_ACCOUNT_ID ||
    acc === MOEX_QUAD_360_BOT_ID ||
    id === MOEX_QUAD_360_BOT_ID ||
    id === MOEX_QUAD_360_ACCOUNT_ID
  );
}

/** Трио-360: bot_id или account_id (нативный paper_… и упрощённый exporter). */
export function isMoexTrio360(accountOrId) {
  const bot = typeof accountOrId === "string" ? "" : accountOrId?.bot_id;
  const acc = typeof accountOrId === "string" ? accountOrId : accountOrId?.account_id;
  const id = moexId(accountOrId);
  return (
    bot === MOEX_TRIO_360_BOT_ID ||
    acc === MOEX_TRIO_360_ACCOUNT_ID ||
    acc === MOEX_TRIO_360_BOT_ID ||
    id === MOEX_TRIO_360_BOT_ID ||
    id === MOEX_TRIO_360_ACCOUNT_ID
  );
}

/** Кватро-360 + Нефть + Золото BFLY: bot_id или account_id (нативный paper_… и упрощённый exporter). */
export function isMoexQuad360Oil(accountOrId) {
  const bot = typeof accountOrId === "string" ? "" : accountOrId?.bot_id;
  const acc = typeof accountOrId === "string" ? accountOrId : accountOrId?.account_id;
  const id = moexId(accountOrId);
  return (
    bot === MOEX_QUAD_360_OIL_BOT_ID ||
    acc === MOEX_QUAD_360_OIL_ACCOUNT_ID ||
    acc === MOEX_QUAD_360_OIL_BOT_ID ||
    id === MOEX_QUAD_360_OIL_BOT_ID ||
    id === MOEX_QUAD_360_OIL_ACCOUNT_ID
  );
}

/** MOEX Кривые и Кэрри (SAT-A): bot_id или account_id. */
export function isMoexCurvesCarrySat(accountOrId) {
  const bot = typeof accountOrId === "string" ? "" : accountOrId?.bot_id;
  const acc = typeof accountOrId === "string" ? accountOrId : accountOrId?.account_id;
  const id = moexId(accountOrId);
  return (
    bot === MOEX_CURVES_CARRY_BOT_ID ||
    acc === MOEX_CURVES_CARRY_ACCOUNT_ID ||
    acc === MOEX_CURVES_CARRY_BOT_ID ||
    id === MOEX_CURVES_CARRY_BOT_ID ||
    id === MOEX_CURVES_CARRY_ACCOUNT_ID
  );
}

/** Юань DC Lab CNYRUBF 2.5×: bot_id или account_id. */
export function isDcLabCnyrubf(accountOrId) {
  if (accountOrId == null || accountOrId === "") return false;
  if (typeof accountOrId === "string") {
    return accountOrId === DC_LAB_CNYRUBF_BOT_ID || accountOrId === DC_LAB_CNYRUBF_ACCOUNT_ID;
  }
  return (
    accountOrId.bot_id === DC_LAB_CNYRUBF_BOT_ID ||
    accountOrId.account_id === DC_LAB_CNYRUBF_ACCOUNT_ID
  );
}

export function isMoexMulti360(accountOrId) {
  return (
    isMoexQuad360(accountOrId) ||
    isMoexTrio360(accountOrId) ||
    isMoexQuad360Oil(accountOrId) ||
    isMoexCurvesCarrySat(accountOrId)
  );
}

const MOEX_COMON_PAPER_BY_ID = new Map();
for (const spec of MOEX_COMON_PAPER_ACCOUNTS) {
  MOEX_COMON_PAPER_BY_ID.set(spec.bot_id, spec);
  MOEX_COMON_PAPER_BY_ID.set(spec.account_id, spec);
  MOEX_COMON_PAPER_BY_ID.set(spec.canonical_id, spec);
}

export function moexComonPaperSpec(accountOrId) {
  if (accountOrId == null || accountOrId === "") return null;
  if (typeof accountOrId === "string") return MOEX_COMON_PAPER_BY_ID.get(accountOrId) || null;
  return (
    MOEX_COMON_PAPER_BY_ID.get(accountOrId.bot_id) ||
    MOEX_COMON_PAPER_BY_ID.get(accountOrId.account_id) ||
    MOEX_COMON_PAPER_BY_ID.get(accountOrId.canonical_id) ||
    null
  );
}

export function isMoexComonP1(accountOrId) {
  return moexComonPaperSpec(accountOrId)?.bot_id === MOEX_COMON_P1_BOT_ID;
}

export function isMoexComonP3(accountOrId) {
  return moexComonPaperSpec(accountOrId)?.bot_id === MOEX_COMON_P3_BOT_ID;
}

export function isMoexComonPaper(accountOrId) {
  return Boolean(moexComonPaperSpec(accountOrId));
}

/**
 * Главное эквити карточки — NAV с LQDT. Поле equity снимка не используем,
 * если есть nav_lqdt_rub. Стартовый банк вместо эквити не подставляем.
 */
export function withMoexComonPaperAliases(account) {
  if (!account || !isMoexComonPaper(account)) return account;
  const next = { ...account };
  if (account.nav_lqdt_rub != null && account.nav_lqdt_rub !== "") {
    next.equity = account.nav_lqdt_rub;
  }
  if (next.currency == null || next.currency === "") next.currency = "RUB";
  return next;
}

/** seed/cash/updated_utc из синонимов снимка; equity не подменяем. */
export function withMoexMulti360Aliases(account) {
  if (!account || !isMoexMulti360(account)) return account;
  const seedMissing = account.seed == null || account.seed === "";
  const cashMissing = account.cash == null || account.cash === "";
  const updMissing = account.updated_utc == null || account.updated_utc === "";
  if (!seedMissing && !cashMissing && !updMissing) return account;
  const next = { ...account };
  if (seedMissing && account.seed_capital != null && account.seed_capital !== "") {
    next.seed = account.seed_capital;
  }
  if (cashMissing && account.cash_rub != null && account.cash_rub !== "") {
    next.cash = account.cash_rub;
  }
  if (updMissing && account.updated_at_utc != null && account.updated_at_utc !== "") {
    next.updated_utc = account.updated_at_utc;
  }
  return next;
}

/** Цикл 80/20, Юань 360, ETH по сигналу OKX, Сигналы Офиса, MOEX Multi-360, DC Lab CNYRUBF и Comon: линия из снимка, суммы в ₽. */
export function isHistoryOnlyRubPaper(account) {
  return (
    isRfBondsRateCycle(account) ||
    isCnyMomH360(account) ||
    isEthOkxMoex(account) ||
    isOfficeSignalsComonCny(account) ||
    isMoexMulti360(account) ||
    isDcLabCnyrubf(account) ||
    isMoexComonPaper(account)
  );
}

/** Стоп по model (−6%): бейдж «стоп», только если фид прислал braked=true. */
export function showsBrakeBadge(account) {
  return account?.braked === true;
}

/** Свободный USD на книге earn; теневые sit / earn_boxx / qqq не сюда. */
export function showsFreeCash(account) {
  if (!isDesyatkaEarn(account) && !isUsMmaCashPlusV2(account)) return false;
  return account?.cash != null && account.cash !== "";
}

export function isHiddenPortalId(id) {
  const n = normalizePortalId(id).toLowerCase();
  return Boolean(n) && HIDDEN_PORTAL_IDS.has(n);
}

export function isHiddenPortalAccount(account) {
  if (!account) return false;
  return isHiddenPortalId(account.bot_id) || isHiddenPortalId(account.account_id);
}

export function isKnownPortalBot(botId) {
  if (isHiddenPortalId(botId)) return false;
  return Boolean(BOT_TITLE[botId]) || PORTAL_SHELLS.some((s) => s.bot_id === botId);
}

/** Добавляет shell-карточки для стратегий, которых ещё нет в accounts[]. */
export function mergePortalAccounts(accounts = []) {
  const visible = (accounts || [])
    .filter(
      (a) =>
        a &&
        typeof a === "object" &&
        !Array.isArray(a) &&
        typeof a.bot_id === "string" &&
        a.bot_id.trim() !== "" &&
        typeof a.account_id === "string" &&
        a.account_id.trim() !== "" &&
        !isHiddenPortalAccount(a),
    )
    .map(withMoexMulti360Aliases)
    .map(withMoexComonPaperAliases);
  const present = new Set(visible.map(accountKey));
  const merged = [...visible];
  for (const shell of PORTAL_SHELLS) {
    const key = accountKey(shell);
    if (present.has(key)) continue;
    if (isMoexQuad360(shell) && visible.some(isMoexQuad360)) continue;
    if (isMoexTrio360(shell) && visible.some(isMoexTrio360)) continue;
    if (isMoexQuad360Oil(shell) && visible.some(isMoexQuad360Oil)) continue;
    if (isMoexCurvesCarrySat(shell) && visible.some(isMoexCurvesCarrySat)) continue;
    const row = {
      bot_id: shell.bot_id,
      account_id: shell.account_id,
      currency: shell.currency,
      no_data: true,
    };
    if (shell.seed != null && shell.seed !== "") row.seed = shell.seed;
    merged.push(row);
  }
  return merged;
}

/** Пустое поле equity / equity_curve: нет числа и нет ряда точек. */
export function isEmptyEquityField(value) {
  if (value == null || value === "") return true;
  if (Array.isArray(value)) return value.length === 0;
  const n = Number(value);
  return !Number.isFinite(n);
}

/**
 * Есть что показать: не shell и не «error + пустой ряд equity».
 * Пустой ряд при error → «нет данных», никогда не ноль.
 */
export function hasAccountData(account) {
  if (account == null || account.no_data) return false;
  if (
    account.error &&
    isEmptyEquityField(account.equity) &&
    isEmptyEquityField(account.equity_curve)
  ) {
    return false;
  }
  return true;
}
