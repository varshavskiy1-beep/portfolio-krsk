import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GLOSSARY,
  NO_DATA,
  TEST_STATUS,
  TEST_STATUS_LABEL,
  authoredPassportIds,
  displayedBotIds,
  getPassport,
  hasAuthoredPassport,
  passportUiStrings,
  validateDisplayedPassports,
  validatePassport,
} from "./strategyPassport.js";
import { MAYAK_BOT_IDS, PORTAL_SHELLS, hasAccountData, isHiddenPortalId } from "./strategyMeta.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const latest = JSON.parse(readFileSync(join(root, "public/data/latest.json"), "utf8"));

const DISPLAYED = [
  "desyatka_earn_paper",
  "cycle_6040_paper",
  "rf_conservative_comon",
  "eth_okx_moex",
  "cny_mom_h360",
  "rf_bonds_rate_cycle",
  "mayak_imoex_lowvol10",
  "mayak_imoex_mom10",
  "mayak_imoex_mom10_lev15",
  "mayak_imoex_mom10_lev2",
  "office_signals_comon_cny",
  "moex_quad_360_carry_v1",
  "moex_trio_360_clean_v1",
  "moex_quad_360_oil_v1",
  "moex_curves_carry_sat_v1",
  "dc_lab_cnyrubf",
  "us_mma_cash_plus_v2",
  "moex_comon_p1",
  "moex_comon_p3",
];

test("cycle_6040_paper stays on the dashboard; snapshot row is used when present", () => {
  const row = (latest.accounts || []).find((a) => a.bot_id === "cycle_6040_paper");
  assert.equal(displayedBotIds(latest.accounts).includes("cycle_6040_paper"), true);
  if (row) {
    assert.equal(hasAccountData(row), true);
  } else {
    assert.equal(hasAccountData({ bot_id: "cycle_6040_paper", no_data: true }), false);
  }
});

test("cny_mom_h360 stays on the dashboard; snapshot row is used when present", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.equal(ids.includes("cny_mom_h360"), true);
  const row = (latest.accounts || []).find((a) => a.bot_id === "cny_mom_h360");
  if (row) {
    assert.equal(hasAccountData(row), true);
    assert.equal(row.currency, "RUB");
    assert.equal(Number(row.seed), 300000);
  } else {
    assert.equal(hasAccountData({ bot_id: "cny_mom_h360", no_data: true }), false);
  }
});

test("eth_okx_moex stays on the dashboard; snapshot row is used when present", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.equal(ids.includes("eth_okx_moex"), true);
  const row = (latest.accounts || []).find((a) => a.bot_id === "eth_okx_moex");
  if (row) {
    assert.equal(hasAccountData(row), true);
    assert.equal(row.currency, "RUB");
    assert.equal(Number(row.seed), 300000);
  } else {
    assert.equal(hasAccountData({ bot_id: "eth_okx_moex", no_data: true }), false);
  }
});

test("us_mma_cash_plus_v2 stays on the dashboard; absent snapshot → нет данных", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.equal(ids.includes("us_mma_cash_plus_v2"), true);
  const row = (latest.accounts || []).find((a) => a.bot_id === "us_mma_cash_plus_v2");
  if (!row) {
    assert.equal(hasAccountData({ bot_id: "us_mma_cash_plus_v2", no_data: true }), false);
  }
});

test("moex quatro/trio/oil stay on the dashboard; absent snapshot → нет данных", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.equal(ids.includes("moex_quad_360_carry_v1"), true);
  assert.equal(ids.includes("moex_trio_360_clean_v1"), true);
  assert.equal(ids.includes("moex_quad_360_oil_v1"), true);
  for (const botId of ["moex_quad_360_carry_v1", "moex_trio_360_clean_v1", "moex_quad_360_oil_v1"]) {
    const row = (latest.accounts || []).find((a) => a.bot_id === botId);
    if (!row) {
      assert.equal(hasAccountData({ bot_id: botId, no_data: true }), false);
    }
  }
});

test("office_signals_comon_cny stays on the dashboard; absent snapshot → нет данных", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.equal(ids.includes("office_signals_comon_cny"), true);
  const row = (latest.accounts || []).find((a) => a.bot_id === "office_signals_comon_cny");
  if (!row) {
    assert.equal(hasAccountData({ bot_id: "office_signals_comon_cny", no_data: true }), false);
  }
});

test("rf_bonds_rate_cycle stays on the dashboard; absent snapshot → нет данных", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.equal(ids.includes("rf_bonds_rate_cycle"), true);
  const row = (latest.accounts || []).find((a) => a.bot_id === "rf_bonds_rate_cycle");
  if (!row) {
    assert.equal(hasAccountData({ bot_id: "rf_bonds_rate_cycle", no_data: true }), false);
  }
});

test("rf_conservative_comon stays on the dashboard; snapshot row is used when present", () => {
  const row = (latest.accounts || []).find((a) => a.bot_id === "rf_conservative_comon");
  assert.equal(displayedBotIds(latest.accounts).includes("rf_conservative_comon"), true);
  if (row) {
    assert.equal(hasAccountData(row), true);
  } else {
    assert.equal(hasAccountData({ bot_id: "rf_conservative_comon", no_data: true }), false);
  }
});

test("desyatka in latest.json is a live cash book, not нет данных and not 100000", () => {
  const row = (latest.accounts || []).find((a) => a.bot_id === "desyatka_earn_paper");
  assert.ok(row, "desyatka_earn_paper must be in equity_ro latest.json");
  assert.equal(hasAccountData(row), true);
  assert.equal(Number(row.seed), 10000);
  assert.notEqual(Number(row.equity), 100000);
  assert.notEqual(Number(row.seed), 100000);
});

test("mayak cards stay on the dashboard; absent snapshot → нет данных", () => {
  const ids = displayedBotIds(latest.accounts);
  for (const botId of MAYAK_BOT_IDS) {
    assert.equal(ids.includes(botId), true, botId);
    const row = (latest.accounts || []).find((a) => a.bot_id === botId || a.account_id === botId);
    if (!row) {
      assert.equal(hasAccountData({ bot_id: botId, no_data: true }), false);
    }
  }
});

test("latest.json accounts + shells match expected dashboard strategies", () => {
  const ids = displayedBotIds(latest.accounts);
  assert.deepEqual(ids, DISPLAYED);
  for (const shell of PORTAL_SHELLS) {
    assert.ok(ids.includes(shell.bot_id), shell.bot_id);
  }
});

test("every displayed strategy has an authored passport", () => {
  for (const botId of displayedBotIds(latest.accounts)) {
    assert.equal(hasAuthoredPassport(botId), true, botId);
  }
  const report = validateDisplayedPassports(latest.accounts);
  for (const row of report) {
    assert.deepEqual(row.errors, [], `${row.botId}: ${row.errors.join("; ")}`);
    assert.equal(row.ok, true, row.botId);
  }
});

test("authored passports cover exactly the displayed set", () => {
  assert.deepEqual(authoredPassportIds().sort(), [...DISPLAYED].sort());
});

test("unknown values are the exact phrase нет данных", () => {
  for (const botId of DISPLAYED) {
    const p = getPassport(botId);
    for (const row of p.parameters) {
      if (!row.known) assert.equal(row.value, NO_DATA, `${botId} / ${row.name}`);
      if (row.value === NO_DATA) assert.equal(row.known, false, `${botId} / ${row.name}`);
    }
  }
});

test("UI copy never contains the word seed", () => {
  for (const botId of DISPLAYED) {
    for (const s of passportUiStrings(botId)) {
      assert.doesNotMatch(s, /\bseed\b/i, `${botId}: ${s}`);
    }
  }
  for (const g of GLOSSARY) {
    assert.doesNotMatch(g.term, /\bseed\b/i);
    assert.doesNotMatch(g.meaning, /\bseed\b/i);
  }
});

test("testing section is needs_data unless a real book pack is present", () => {
  for (const botId of DISPLAYED) {
    const t = getPassport(botId).testing;
    assert.equal(t.walkForward, null);
    assert.equal(t.overlay, null);
    assert.ok(t.missing.length >= 8, botId);
    assert.equal(t.status, TEST_STATUS.NEEDS_DATA);
    assert.equal(t.statusLabel, TEST_STATUS_LABEL[TEST_STATUS.NEEDS_DATA]);
    assert.equal(t.backtest, null);
    assert.match(t.disclaimer, /не бэктест и не walk-forward/i);
  }
});

test("unknown bot gets a stub passport, not invented facts", () => {
  const p = getPassport("brand_new_bot");
  assert.equal(p.authored, false);
  assert.equal(p.title, "brand_new_bot");
  assert.ok(p.parameters.every((row) => row.value === NO_DATA || row.known === true));
  const unknown = p.parameters.filter((row) => !row.known);
  assert.ok(unknown.length >= 8);
  assert.equal(p.testing.status, TEST_STATUS.NEEDS_DATA);
  const errors = validatePassport(p);
  assert.deepEqual(errors, []);
});

test("retired oac_paper has no passport, card or dashboard id", () => {
  assert.equal(hasAuthoredPassport("oac_paper"), false);
  assert.equal(authoredPassportIds().includes("oac_paper"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("oac_paper"), false);
  assert.equal(isHiddenPortalId("oac_paper"), true);
  assert.equal(isHiddenPortalId("oac-paper"), true);
  assert.equal(isHiddenPortalId("oac"), true);
  const stub = getPassport("oac_paper");
  assert.equal(stub.authored, false);
  assert.equal(stub.hidden, true);
  assert.doesNotMatch(stub.title, /Ядро внимания/);
  for (const s of passportUiStrings("oac_paper")) {
    assert.doesNotMatch(s, /oac_paper/);
    assert.doesNotMatch(s, /Ядро внимания/);
  }
});

test("retired young_bounce_combo has no passport, card or dashboard id", () => {
  assert.equal(hasAuthoredPassport("young_bounce_combo"), false);
  assert.equal(authoredPassportIds().includes("young_bounce_combo"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("young_bounce_combo"), false);
  assert.equal(isHiddenPortalId("young_bounce_combo"), true);
  assert.equal(isHiddenPortalId("young-bounce"), true);
  const stub = getPassport("young_bounce_combo");
  assert.equal(stub.authored, false);
  assert.equal(stub.hidden, true);
  assert.doesNotMatch(stub.title, /Young Bounce/);
  for (const s of passportUiStrings("young_bounce_combo")) {
    assert.doesNotMatch(s, /young_bounce/);
    assert.doesNotMatch(s, /Young Bounce/);
  }
});

test("retired v6b1 has no passport, card or dashboard id", () => {
  assert.equal(hasAuthoredPassport("v6b1"), false);
  assert.equal(authoredPassportIds().includes("v6b1"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("v6b1"), false);
  assert.equal(isHiddenPortalId("v6b1"), true);
  const stub = getPassport("v6b1");
  assert.equal(stub.authored, false);
  assert.equal(stub.hidden, true);
  assert.doesNotMatch(stub.title, /Ловит сильный день/);
  for (const s of passportUiStrings("v6b1")) {
    assert.doesNotMatch(s, /v6b1/);
    assert.doesNotMatch(s, /Ловит сильный/);
  }
});

test("validatePassport rejects invented test blocks and seed in copy", () => {
  const base = getPassport("eth_okx_moex");
  const withWf = {
    ...base,
    testing: { ...base.testing, walkForward: { windows: 3 } },
  };
  assert.ok(validatePassport(withWf).some((e) => /walkForward/.test(e)));

  const withSeed = {
    ...base,
    essence: { paragraphs: ["начальный seed 10000"] },
  };
  assert.ok(validatePassport(withSeed).some((e) => /seed/.test(e)));

  const badUnknown = {
    ...base,
    parameters: [...base.parameters, { name: "X", value: "кажется 2%", meaning: "", known: false }],
  };
  assert.ok(validatePassport(badUnknown).some((e) => /нет данных/.test(e)));
});

test("manifest bot_ids all have passports", () => {
  const fromManifest = (latest.manifest || [])
    .map((m) => m.bot_id)
    .filter((id) => !isHiddenPortalId(id));
  for (const botId of fromManifest) {
    assert.equal(hasAuthoredPassport(botId), true, botId);
  }
});

test("decommissioned grail_b20_3x has no authored passport and is not displayed", () => {
  assert.equal(hasAuthoredPassport("grail_b20_3x"), false);
  assert.equal(authoredPassportIds().includes("grail_b20_3x"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("grail_b20_3x"), false);
  const stub = getPassport("grail_b20_3x");
  assert.equal(stub.authored, false);
  assert.doesNotMatch(stub.title, /Grail B20/);
});

test("retired forts_adr_adaptive has no passport, card or dashboard id", () => {
  assert.equal(hasAuthoredPassport("forts_adr_adaptive"), false);
  assert.equal(authoredPassportIds().includes("forts_adr_adaptive"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("forts_adr_adaptive"), false);
  assert.equal(isHiddenPortalId("forts_adr_adaptive"), true);
  const stub = getPassport("forts_adr_adaptive");
  assert.equal(stub.authored, false);
  assert.equal(stub.hidden, true);
  assert.doesNotMatch(stub.title, /FORTS: сам выбирает ширину коридора/);
  for (const s of passportUiStrings("forts_adr_adaptive")) {
    assert.doesNotMatch(s, /forts_adr_adaptive/);
    assert.doesNotMatch(s, /сам выбирает ширину/);
  }
});

test("retired paper_block2 / robot 2 has no passport, card or dashboard id", () => {
  assert.equal(hasAuthoredPassport("three_robots_okx_nasdaq_1h"), false);
  assert.equal(authoredPassportIds().includes("three_robots_okx_nasdaq_1h"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("three_robots_okx_nasdaq_1h"), false);
  assert.equal(isHiddenPortalId("three_robots_okx_nasdaq_1h"), true);
  assert.equal(isHiddenPortalId("paper_block2"), true);
  const stub = getPassport("three_robots_okx_nasdaq_1h");
  assert.equal(stub.authored, false);
  assert.equal(stub.hidden, true);
  assert.doesNotMatch(stub.title, /Робот 2/);
  assert.doesNotMatch(stub.title, /MSTR\/TSLA\/SPCX/);
  for (const s of passportUiStrings("three_robots_okx_nasdaq_1h")) {
    assert.doesNotMatch(s, /paper_block2/);
    assert.doesNotMatch(s, /Робот 2/);
  }
});

test("retired who_pays has no passport, card or dashboard id", () => {
  assert.equal(hasAuthoredPassport("who_pays"), false);
  assert.equal(authoredPassportIds().includes("who_pays"), false);
  assert.equal(displayedBotIds(latest.accounts).includes("who_pays"), false);
  assert.equal(isHiddenPortalId("who_pays"), true);
  assert.equal(isHiddenPortalId("who-pays"), true);
  const stub = getPassport("who_pays");
  assert.equal(stub.authored, false);
  assert.equal(stub.hidden, true);
  assert.doesNotMatch(stub.title, /кошелька/);
  for (const s of passportUiStrings("who_pays")) {
    assert.doesNotMatch(s, /who_pays/);
    assert.doesNotMatch(s, /Кто платит/);
  }
});

test("known facts stay tied to snapshot or pack, not invented numbers", () => {
  const de = getPassport("desyatka_earn_paper");
  assert.equal(de.title, "Десятка Earn");
  assert.match(de.parameters.find((r) => r.name === "Начальный капитал").value, /10 000 USD/);
  assert.equal(
    de.parameters.find((r) => r.name === "Рынок").meaning,
    "акции США, старт 10 000 USD. На биржу ордера не идут.",
  );
  assert.doesNotMatch(de.essence.paragraphs.join("\n"), /100 000|100000|\$100/);
  for (const s of passportUiStrings("desyatka_earn_paper")) {
    assert.doesNotMatch(s, /100 000|100000|\$100 000/, s);
  }
  assert.match(de.parameters.find((r) => r.name === "Комиссия").value, /5 б\.п\./);
  assert.match(de.parameters.find((r) => r.name === "Проскальзывание").value, /10 б\.п\./);
  assert.doesNotMatch(de.essence.paragraphs.join("\n"), /\bseed\b/i);

  const cyc = getPassport("cycle_6040_paper");
  assert.equal(cyc.title, "Цикл 60/40");
  assert.match(cyc.parameters.find((r) => r.name === "Начальный капитал").value, /1 000 000 RUB/);
  assert.equal(
    cyc.parameters.find((r) => r.name === "Рынок").meaning,
    "РФ, DIVD/SBLB/LQDT, старт 1 000 000 ₽. На биржу ордера не идут.",
  );
  assert.match(cyc.parameters.find((r) => r.name === "Стоп по model").value, /−6%/);
  assert.match(cyc.essence.paragraphs.join("\n"), /cycle_53477/);
  assert.doesNotMatch(cyc.essence.paragraphs.join("\n"), /\bseed\b/i);
  assert.doesNotMatch(cyc.essence.paragraphs.join("\n"), /10 000 USD|10000 USD/);

  const rfc = getPassport("rf_conservative_comon");
  assert.equal(rfc.title, "РФ Консерватив: облигации в цикле ЦБ + 10% акций");
  assert.match(rfc.parameters.find((r) => r.name === "Начальный капитал").value, /50 000 RUB/);
  assert.equal(
    rfc.parameters.find((r) => r.name === "Рынок").meaning,
    "РФ, SBMX/SBRB/LQDT, старт 50 000 ₽. На биржу ордера не идут.",
  );
  assert.match(rfc.parameters.find((r) => r.name === "Канон (документация)").value, /RF_CONSERVATIVE_CANON_COMON_v1/);
  assert.match(rfc.parameters.find((r) => r.name === "Инструменты").value, /SBMX, SBRB, LQDT/);
  assert.doesNotMatch(rfc.parameters.find((r) => r.name === "Инструменты").value, /DIVD|SBLB/);
  assert.match(rfc.essence.paragraphs.join("\n"), /90% — облигации SBRB/);
  assert.match(rfc.essence.paragraphs.join("\n"), /ENABLE_EXCHANGE_ORDERS=0/);
  assert.doesNotMatch(rfc.essence.paragraphs.join("\n"), /\bseed\b/i);
  assert.doesNotMatch(rfc.essence.paragraphs.join("\n"), /1 000 000|DIVD|SBLB|cycle_53477/);
  for (const s of passportUiStrings("rf_conservative_comon")) {
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /счёт Finam|номер счёта Finam|Finam account/i, s);
  }

  const cny = getPassport("cny_mom_h360");
  assert.equal(cny.title, "Юань 360");
  assert.equal(cny.accounts[0].currency, "RUB");
  assert.equal(cny.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(cny.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(cny.parameters.find((r) => r.name === "Канон (документация)").value, /CNY_MOM_H360_LEV25/);
  assert.match(cny.parameters.find((r) => r.name === "Инструменты").value, /LQDT, CR/);
  assert.doesNotMatch(cny.parameters.find((r) => r.name === "Инструменты").value, /RUCBTR5YNS|RUCBITR1Y|CNYRUB|OBLG|SBRB/);
  assert.match(cny.essence.paragraphs.join("\n"), /рублёвый счёт/);
  assert.match(cny.essence.paragraphs.join("\n"), /LQDT/);
  assert.doesNotMatch(cny.essence.paragraphs.join("\n"), /индекс богатства|RUCBTR5YNS|CNYRUB|Цикл ставки 80\/20/);
  assert.doesNotMatch(cny.essence.paragraphs.join("\n"), /\bseed\b/i);
  for (const s of passportUiStrings("cny_mom_h360")) {
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /RUCBTR5YNS|RUCBITR1Y|CNYRUB_TOM/, s);
  }
  const liveCny = getPassport("cny_mom_h360", "", {
    bot_id: "cny_mom_h360",
    account_id: "cny_mom_h360",
    seed: "300000",
    equity: "316776.40",
    positions: [
      { symbol: "LQDT", side: "long", qty: "142045" },
      { symbol: "CRZ6", side: "short", qty: "-63" },
    ],
  });
  assert.equal(liveCny.parameters.find((r) => r.name === "Начальный капитал").known, true);
  assert.match(liveCny.parameters.find((r) => r.name === "Начальный капитал").value, /300\s?000/);
  assert.match(liveCny.essence.paragraphs.join("\n"), /CRZ6 short -63/);
  assert.doesNotMatch(liveCny.essence.paragraphs.join("\n"), /фьючерс не открывается/);

  const eth = getPassport("eth_okx_moex");
  assert.equal(eth.title, "ETH по сигналу OKX");
  assert.equal(eth.accounts[0].currency, "RUB");
  assert.equal(eth.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(eth.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(eth.parameters.find((r) => r.name === "Канон (документация)").value, /ETH_OKX_SIGNAL_MOEX_FUT_30D_L05/);
  assert.match(eth.parameters.find((r) => r.name === "Инструменты").value, /EHV6/);
  assert.doesNotMatch(eth.parameters.find((r) => r.name === "Инструменты").value, /LQDT|OBLG|SBRB|CNYRUB/);
  assert.match(eth.essence.paragraphs.join("\n"), /рублёвый счёт/);
  assert.match(eth.essence.paragraphs.join("\n"), /фьючерс ETH/);
  assert.doesNotMatch(eth.essence.paragraphs.join("\n"), /индекс богатства|Цикл ставки 80\/20|Юань 360|2,046839/);
  assert.doesNotMatch(eth.essence.paragraphs.join("\n"), /\bseed\b/i);
  for (const s of passportUiStrings("eth_okx_moex")) {
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /\/var\/lib|sqlite|2,046839/, s);
  }

  const office = getPassport("office_signals_comon_cny");
  assert.equal(office.title, "Сигналы Офиса · Comon + Юань 360");
  assert.equal(office.accounts[0].currency, "RUB");
  assert.equal(office.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(office.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(
    office.parameters.find((r) => r.name === "Канон (документация)").value,
    /OFFICE_SIGNALS_lowbeta250_8_mxi_sma40_comon_cny/,
  );
  assert.match(office.essence.paragraphs.join("\n"), /STOCKS_MXI/);
  assert.match(office.essence.paragraphs.join("\n"), /исторический replay/);
  assert.match(office.essence.paragraphs.join("\n"), /\+65,95%/);
  assert.match(office.essence.paragraphs.join("\n"), /\+50,29%/);
  assert.match(office.essence.paragraphs.join("\n"), /лонг или шорт/);
  assert.match(office.essence.paragraphs.join("\n"), /прокси-фьючерс Si/);
  assert.match(office.essence.paragraphs.join("\n"), /replay_roll0/);
  assert.match(office.parameters.find((r) => r.name === "Фильтр фандинга F2/F1").value, /≥ 10%/);
  assert.match(office.parameters.find((r) => r.name === "Политика выходных CR (wknd_hold)").value, /переносится/);
  assert.doesNotMatch(office.essence.paragraphs.join("\n"), /\bseed\b/i);
  assert.doesNotMatch(office.essence.paragraphs.join("\n"), /Цикл ставки 80\/20|ETH по сигналу OKX/);
  for (const s of passportUiStrings("office_signals_comon_cny")) {
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /\/var\/lib|sqlite/, s);
  }

  const quad = getPassport("moex_quad_360_carry_v1");
  assert.equal(quad.title, "Кватро-360 Ставка и Крипта");
  assert.equal(quad.accounts[0].currency, "RUB");
  assert.equal(quad.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(quad.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(quad.parameters.find((r) => r.name === "Канон (документация)").value, /MOEX_QUAD_360_CARRY_v1/);
  assert.match(quad.essence.paragraphs.join("\n"), /ENABLE_EXCHANGE_ORDERS=0/);
  assert.match(quad.parameters.find((r) => r.name.startsWith("Проверенный replay")).value, /\+71,89%/);
  assert.doesNotMatch(quad.essence.paragraphs.join("\n"), /\bseed\b/i);
  for (const s of passportUiStrings("moex_quad_360_carry_v1")) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
  }
  const liveQuad = getPassport("moex_quad_360_carry_v1", "", {
    bot_id: "moex_quad_360_carry_v1",
    account_id: "paper_moex_quad_360_carry_v1",
    seed: "1000000",
    equity: "999705.16",
  });
  assert.equal(liveQuad.parameters.find((r) => r.name === "Начальный капитал").known, true);
  assert.match(liveQuad.parameters.find((r) => r.name === "Начальный капитал").value, /1\s?000\s?000\s?₽/);
  assert.doesNotMatch(liveQuad.parameters.find((r) => r.name === "Начальный капитал").value, /\bseed\b/i);

  const usMma = getPassport("us_mma_cash_plus_v2");
  assert.equal(usMma.title, "Долларовый Щит ETF");
  assert.equal(usMma.accounts[0].currency, "USD");
  assert.match(usMma.parameters.find((r) => r.name === "Начальный капитал").value, /15 000 USD/);
  assert.match(usMma.parameters.find((r) => r.name === "Канон (документация)").value, /US_MMA_CASH_PLUS_ETF_V2/);
  assert.match(usMma.parameters.find((r) => r.name === "Инструменты").value, /BOXX@BATS/);
  assert.match(usMma.essence.paragraphs.join("\n"), /ENABLE_EXCHANGE_ORDERS=0/);
  assert.match(usMma.essence.paragraphs.join("\n"), /\+2\.87%/);
  assert.doesNotMatch(usMma.essence.paragraphs.join("\n"), /\bseed\b/i);
  for (const s of passportUiStrings("us_mma_cash_plus_v2")) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
  }

  const trio = getPassport("moex_trio_360_clean_v1");
  assert.equal(trio.title, "Трио-360 · Всепогодный");
  assert.equal(trio.accounts[0].currency, "RUB");
  assert.equal(trio.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(trio.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(trio.parameters.find((r) => r.name === "Канон (документация)").value, /MOEX_TRIO_360_CLEAN_v1/);
  assert.match(trio.essence.paragraphs.join("\n"), /мини-фьючерс/);
  assert.match(trio.parameters.find((r) => r.name.startsWith("Проверенный replay")).value, /\+46,01%/);
  assert.doesNotMatch(trio.essence.paragraphs.join("\n"), /\bseed\b/i);
  for (const s of passportUiStrings("moex_trio_360_clean_v1")) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
  }
  const liveTrio = getPassport("moex_trio_360_clean_v1", "", {
    bot_id: "moex_trio_360_clean_v1",
    account_id: "paper_moex_trio_360_clean_v1",
    seed: "1000000",
    equity: "999734.12",
  });
  assert.equal(liveTrio.parameters.find((r) => r.name === "Начальный капитал").known, true);
  assert.match(liveTrio.parameters.find((r) => r.name === "Начальный капитал").value, /1\s?000\s?000\s?₽/);
  assert.doesNotMatch(liveTrio.parameters.find((r) => r.name === "Начальный капитал").value, /\bseed\b/i);

  const oil = getPassport("moex_quad_360_oil_v1");
  assert.equal(oil.title, "Кватро-360 + Нефть + Золото BFLY");
  assert.equal(oil.accounts[0].currency, "RUB");
  assert.equal(oil.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(oil.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(oil.parameters.find((r) => r.name === "Канон (документация)").value, /MOEX_QUAD_360_OIL_v1/);
  assert.match(oil.essence.paragraphs.join("\n"), /BR_CURVE_BFLY_VIX20/);
  assert.match(oil.essence.paragraphs.join("\n"), /10:00 МСК/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Проверенный replay")).value, /\+84,38%/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Проверенный replay")).value, /−7,17%/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Проверенный replay")).value, /4,24/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Проверенный replay")).meaning, /\+83,79%/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Replay после НДФЛ")).value, /\+73,38%/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Replay после НДФЛ")).meaning, /\+76,11%/);
  assert.match(oil.parameters.find((r) => r.name.startsWith("Replay после НДФЛ")).meaning, /\+60,59%/);
  assert.match(oil.parameters.find((r) => r.name === "Инструменты (6 рукавов)").value, /GOLD_BFLY1/);
  assert.match(oil.parameters.find((r) => r.name === "Канон (документация)").meaning, /378d908/);
  assert.doesNotMatch(oil.essence.paragraphs.join("\n"), /\bseed\b/i);
  assert.doesNotMatch(oil.essence.paragraphs.join("\n"), /\+71,89%|\+46,01%/);
  for (const s of passportUiStrings("moex_quad_360_oil_v1")) {
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /включить ордера/, s);
  }
  assert.deepEqual(validatePassport(oil), []);
  const liveOil = getPassport("moex_quad_360_oil_v1", "", {
    bot_id: "moex_quad_360_oil_v1",
    account_id: "paper_moex_quad_360_oil_v1",
    seed: "1000000",
    equity: "1000000.00",
  });
  assert.equal(liveOil.parameters.find((r) => r.name === "Начальный капитал").known, true);
  assert.match(liveOil.parameters.find((r) => r.name === "Начальный капитал").value, /1\s?000\s?000\s?₽/);
  assert.doesNotMatch(liveOil.parameters.find((r) => r.name === "Начальный капитал").value, /\bseed\b/i);

  const rbc = getPassport("rf_bonds_rate_cycle");
  assert.equal(rbc.title, "Цикл ставки 80/20: дальние облигации и юань");
  assert.equal(rbc.accounts[0].currency, "RUB");
  assert.equal(rbc.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(rbc.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.match(rbc.parameters.find((r) => r.name === "Канон (документация)").value, /RF_BONDS_RATE_CYCLE_80_20_v1/);
  assert.match(rbc.parameters.find((r) => r.name === "Инструменты").value, /OBLG, SBRB, CR/);
  assert.doesNotMatch(rbc.parameters.find((r) => r.name === "Инструменты").value, /RUCBTR5YNS|RUCBITR1Y|CNYRUB/);
  assert.match(rbc.essence.paragraphs.join("\n"), /рублёвый счёт/);
  assert.match(rbc.essence.paragraphs.join("\n"), /OBLG/);
  assert.doesNotMatch(rbc.essence.paragraphs.join("\n"), /индекс богатства|история, не живой счёт|RUCBTR5YNS|CNYRUB/);
  assert.doesNotMatch(rbc.essence.paragraphs.join("\n"), /\bseed\b/i);
  assert.doesNotMatch(rbc.essence.paragraphs.join("\n"), /50 000|1 000 000|SBMX|DIVD|\/var\/lib|sqlite/);
  for (const s of passportUiStrings("rf_bonds_rate_cycle")) {
    assert.doesNotMatch(s, /включить ордера/, s);
    assert.doesNotMatch(s, /\bseed\b/i, s);
    assert.doesNotMatch(s, /RUCBTR5YNS|RUCBITR1Y|CNYRUB_TOM/, s);
  }

  const lowvol = getPassport("mayak_imoex_lowvol10");
  assert.equal(lowvol.title, "Маяк Low Vol");
  assert.equal(lowvol.parameters.find((r) => r.name === "Начальный капитал").known, false);
  assert.equal(lowvol.parameters.find((r) => r.name === "Начальный капитал").value, NO_DATA);
  assert.equal(lowvol.parameters.find((r) => r.name === "Бэктест").value, NO_DATA);
  assert.match(lowvol.essence.paragraphs.join("\n"), /Автоследования/);
  assert.match(lowvol.essence.paragraphs.join("\n"), /19:15 МСК/);
  assert.doesNotMatch(lowvol.essence.paragraphs.join("\n"), /\bseed\b/i);
  assert.doesNotMatch(lowvol.essence.paragraphs.join("\n"), /\/var\/lib|equity-ro/);
  const lev = getPassport("mayak_imoex_mom10_lev15");
  assert.equal(lev.title, "Маяк Momentum ×1,5");
  assert.match(lev.parameters.find((r) => r.name === "Плечо").value, /1,5/);
  assert.match(lev.risk.paragraphs.join("\n"), /заём/);
  for (const botId of MAYAK_BOT_IDS) {
    for (const s of passportUiStrings(botId)) {
      assert.doesNotMatch(s, /\bseed\b/i, `${botId}: ${s}`);
      assert.doesNotMatch(s, /включить ордера/, s);
      assert.doesNotMatch(s, /\/var\/lib/, s);
    }
  }
});

test("displayed passport UI has no Grail / grail_b20_3x copy", () => {
  for (const botId of displayedBotIds(latest.accounts)) {
    const text = [botId, ...passportUiStrings(botId)].join("\n");
    assert.doesNotMatch(text, /grail_b20_3x/i, botId);
    assert.doesNotMatch(text, /Grail B20/, botId);
    assert.doesNotMatch(text, /\bGrail\b/, botId);
    assert.doesNotMatch(text, /paper_block2/, botId);
    assert.doesNotMatch(text, /three_robots_okx_nasdaq_1h/, botId);
    assert.doesNotMatch(text, /Робот 2/, botId);
    assert.doesNotMatch(text, /forts_adr_adaptive/, botId);
    assert.doesNotMatch(text, /сам выбирает ширину/, botId);
    assert.doesNotMatch(text, /pump_radar/, botId);
    assert.doesNotMatch(text, /forts_adr_static/, botId);
    assert.doesNotMatch(text, /фиксированный коридор/, botId);
    assert.doesNotMatch(text, /Радар резких движений/, botId);
    assert.doesNotMatch(text, /oac_paper/, botId);
    assert.doesNotMatch(text, /Ядро внимания/, botId);
    assert.doesNotMatch(text, /who_pays/, botId);
    assert.doesNotMatch(text, /Кто платит/, botId);
  }
});

test("retired pump_radar and forts_adr_static have no passport, card or dashboard id", () => {
  for (const id of ["pump_radar", "forts_adr_static"]) {
    assert.equal(hasAuthoredPassport(id), false, id);
    assert.equal(authoredPassportIds().includes(id), false, id);
    assert.equal(displayedBotIds(latest.accounts).includes(id), false, id);
    assert.equal(isHiddenPortalId(id), true, id);
    const stub = getPassport(id);
    assert.equal(stub.authored, false, id);
    assert.equal(stub.hidden, true, id);
  }
  assert.doesNotMatch(getPassport("forts_adr_static").title, /фиксированный коридор/);
  assert.doesNotMatch(getPassport("pump_radar").title, /Радар резких/);
});

test("forts_adr_*: no old English note words anywhere in site code", () => {
  for (const f of ["strategyPassport.js", "stitchEquity.js", "uiCopy.js", "App.jsx", "StrategyPage.jsx", "StitchedCharts.jsx"]) {
    const src = readFileSync(join(root, "src", f), "utf8");
    assert.ok(!/eod_flat|overnight|jsonl|\bfills\b|pnl_pct/i.test(src), f);
  }
  assert.equal(
    latest.accounts.some((x) => x.bot_id === "forts_adr_adaptive" || x.account_id === "forts_adr_adaptive"),
    false,
  );
  assert.equal(latest.accounts.some((x) => x.bot_id === "forts_adr_static" || x.bot_id === "pump_radar"), false);
});
