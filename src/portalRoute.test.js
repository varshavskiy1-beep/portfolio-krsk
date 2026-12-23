import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isBlockedStrategyRoute, parsePortalHash } from "./portalRoute.js";
import { getPassport, hasAuthoredPassport, passportUiStrings } from "./strategyPassport.js";
import { isHiddenPortalId, normalizePortalId } from "./strategyMeta.js";

test("hash #/s/grail_b20_3x is a blocked strategy route", () => {
  const route = parsePortalHash("#/s/grail_b20_3x");
  assert.equal(route.name, "strategy");
  assert.equal(route.botId, "grail_b20_3x");
  assert.equal(isBlockedStrategyRoute(route), true);
  assert.equal(isHiddenPortalId(route.botId), true);
});

test("hash #/s/forts_adr_adaptive is a blocked strategy route", () => {
  const route = parsePortalHash("#/s/forts_adr_adaptive");
  assert.equal(route.name, "strategy");
  assert.equal(route.botId, "forts_adr_adaptive");
  assert.equal(isBlockedStrategyRoute(route), true);
  assert.equal(isHiddenPortalId("forts_adr_adaptive"), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/FORTS_ADR_ADAPTIVE")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/forts_adr_adaptive/")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/eth_okx_moex")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/office_signals_comon_cny")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_quad_360_carry_v1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_trio_360_clean_v1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_quad_360_oil_v1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_curves_carry_sat_v1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/dc_lab_cnyrubf")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_comon_p1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_comon_p3")), false);
});

test("hash #/s/pump_radar and #/s/forts_adr_static are blocked strategy routes", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/pump_radar")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/PUMP_RADAR")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/forts_adr_static")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/FORTS_ADR_STATIC")), true);
  assert.equal(isHiddenPortalId("pump_radar"), true);
  assert.equal(isHiddenPortalId("forts_adr_static"), true);
});

test("hash #/s/three_robots_okx_nasdaq_1h is a blocked strategy route", () => {
  const route = parsePortalHash("#/s/three_robots_okx_nasdaq_1h");
  assert.equal(route.name, "strategy");
  assert.equal(route.botId, "three_robots_okx_nasdaq_1h");
  assert.equal(isBlockedStrategyRoute(route), true);
  assert.equal(isHiddenPortalId("three_robots_okx_nasdaq_1h"), true);
  assert.equal(isHiddenPortalId("paper_block2"), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_block2")), true);
});

test("hidden id is recognized after decode, case and trailing junk", () => {
  assert.equal(isHiddenPortalId("GRAIL_B20_3X"), true);
  assert.equal(isHiddenPortalId("grail_b20_3x/"), true);
  assert.equal(isHiddenPortalId("grail_b20_3x?x=1"), true);
  assert.equal(isHiddenPortalId(normalizePortalId("grail%5Fb20%5F3x")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/GRAIL_B20_3X")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#s/grail_b20_3x/")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/eth_okx_moex")), false);
});

test("hash #/s/v6b1 is a blocked strategy route", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/v6b1")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/V6B1")), true);
  assert.equal(isHiddenPortalId("v6b1"), true);
});

test("hash #/s/young_bounce_combo and aliases are blocked strategy routes", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/young_bounce_combo")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/YOUNG_BOUNCE_COMBO")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/young-bounce")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/young_bounce")), true);
  assert.equal(isHiddenPortalId("young_bounce_combo"), true);
  assert.equal(isHiddenPortalId("young-bounce"), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/desyatka_earn_paper")), false);
});

test("hash #/s/oac_paper and aliases are blocked strategy routes", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac_paper")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/OAC_PAPER")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac-paper")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac_paper/")), true);
  assert.equal(isHiddenPortalId("oac_paper"), true);
  assert.equal(isHiddenPortalId("oac-paper"), true);
  assert.equal(isHiddenPortalId("oac"), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/desyatka_earn_paper")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/eth_okx_moex")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/us_mma_cash_plus_v2")), false);
});

test("blocked hash has no authored passport and no Grail title", () => {
  assert.equal(hasAuthoredPassport("grail_b20_3x"), false);
  const p = getPassport("grail_b20_3x", "не должен попасть в UI");
  assert.equal(p.hidden, true);
  assert.equal(p.authored, false);
  assert.equal(p.title, "");
  assert.doesNotMatch(p.title, /Grail B20/);
  for (const s of passportUiStrings("grail_b20_3x")) {
    assert.doesNotMatch(s, /Grail B20/);
    assert.doesNotMatch(s, /\bGrail\b/);
  }
});

test("source UI modules have no Grail B20 copy that can render", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)));
  const files = readdirSync(root).filter(
    (f) => /\.(js|jsx)$/.test(f) && !f.endsWith(".test.js"),
  );
  for (const f of files) {
    const text = readFileSync(join(root, f), "utf8");
    assert.doesNotMatch(text, /Grail B20/, f);
    assert.doesNotMatch(text, /Grail B20 · плечо 3×/, f);
  }
});
