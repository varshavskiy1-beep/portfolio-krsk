/**
 * Retired Who-Pays / «Кто платит» (owner KILL after audit AUD05):
 * stale feed/cache and a direct hash must not show the card, equity, %PnL,
 * OG or passport. Other books stay intact. Ids remain only in exclusion lists
 * and these tests.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { EQUITY_LIVE_DATA_BASE } from "./equityLiveData.js";
import { fetchCabinetSnapshot } from "./loadFeed.js";
import {
  dropHiddenFeedRows,
  isDroppedEquitySeries,
  mergeLatestIntoHistory,
  sanitizeCabinetSnapshot,
} from "./historyMerge.js";
import { pickOgWinner } from "./ogWinner.js";
import { isBlockedStrategyRoute, parsePortalHash } from "./portalRoute.js";
import {
  displayedBotIds,
  getPassport,
  hasAuthoredPassport,
} from "./strategyPassport.js";
import {
  FORTS_ADR_ADAPTIVE_BOT_ID,
  FORTS_ADR_STATIC_BOT_ID,
  HIDDEN_PORTAL_IDS,
  OAC_PAPER_BOT_ID,
  PUMP_RADAR_BOT_ID,
  ROBOT2_ACCOUNT_ID,
  V6B1_BOT_ID,
  WHO_PAYS_ACCOUNT_IDS,
  WHO_PAYS_ALIASES,
  WHO_PAYS_BOT_ID,
  WHO_PAYS_CRYPTO_PERP_ACCOUNT_ID,
  WHO_PAYS_CRYPTO_PERP_SERIES_KEY,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_FORTS_ACCOUNT_ID,
  WHO_PAYS_FORTS_SERIES_KEY,
  WHO_PAYS_RU_EQ_ACCOUNT_ID,
  WHO_PAYS_RU_EQ_SERIES_KEY,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
  isHiddenPortalAccount,
  isHiddenPortalId,
  mergePortalAccounts,
} from "./strategyMeta.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = WHO_PAYS_BOT_ID;
const RU = WHO_PAYS_RU_EQ_SERIES_KEY;
const FORTS = WHO_PAYS_FORTS_SERIES_KEY;
const PERP = WHO_PAYS_CRYPTO_PERP_SERIES_KEY;
const ETH = "eth_okx_moex::eth_okx_moex";
const DES = "desyatka_earn_paper::desyatka_earn_paper";
const CNY = "cny_mom_h360::cny_mom_h360";
const PREVIOUSLY_RETIRED = [
  ROBOT2_ACCOUNT_ID,
  PUMP_RADAR_BOT_ID,
  FORTS_ADR_STATIC_BOT_ID,
  FORTS_ADR_ADAPTIVE_BOT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  V6B1_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
  OAC_PAPER_BOT_ID,
];

function jsonResponse(body, ok = true) {
  return {
    ok,
    json: async () => body,
  };
}

function staleLatest() {
  return {
    generated_at: "2026-12-28T06:00:00Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_RU_EQ_ACCOUNT_ID,
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000",
        seed: "1000000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_FORTS_ACCOUNT_ID,
        venue: "FORTS",
        currency: "RUB",
        equity: "1000000",
        seed: "1000000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_CRYPTO_PERP_ACCOUNT_ID,
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "10000",
        seed: "10000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_US_EQ_ACCOUNT_ID,
        venue: "US_EQ",
        currency: "USD",
        equity: "25000",
        seed: "25000",
      },
      {
        bot_id: "desyatka_earn_paper",
        account_id: "desyatka_earn_paper",
        currency: "USD",
        equity: "10000",
        seed: "10000",
        updated_utc: "2026-12-02T07:16:06Z",
      },
      {
        bot_id: "eth_okx_moex",
        account_id: "eth_okx_moex",
        currency: "RUB",
        equity: "308800.21",
        seed: "300000",
      },
    ],
    manifest: [
      { bot_id: WHO_PAYS_BOT_ID, logic: "who_pays" },
      { bot_id: "desyatka_earn_paper", logic: "ok" },
      { bot_id: "eth_okx_moex", logic: "ok" },
    ],
  };
}

function staleHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-12-28T06:00:00Z",
    series: {
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_RU_EQ_ACCOUNT_ID,
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: "2026-11-30T09:38:00Z", equity: 1_000_000 }],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_FORTS_ACCOUNT_ID,
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: "2026-11-30T09:38:00Z", equity: 1_000_000 }],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_CRYPTO_PERP_ACCOUNT_ID,
        currency: "USDT",
        seed: 10_000,
        points: [{ t: "2026-11-30T12:10:00Z", equity: 10_000 }],
      },
      [DES]: {
        bot_id: "desyatka_earn_paper",
        account_id: "desyatka_earn_paper",
        currency: "USD",
        seed: 10000,
        points: [{ t: "2026-12-02T07:16:06Z", equity: 10000 }],
      },
      [ETH]: {
        bot_id: "eth_okx_moex",
        account_id: "eth_okx_moex",
        currency: "RUB",
        seed: 300000,
        points: [{ t: "2026-10-13T00:00:00Z", equity: 308800.21 }],
      },
    },
  };
}

test("exclusion list names retired who_pays bot, accounts and aliases", () => {
  assert.equal(HIDDEN_PORTAL_IDS.has(WHO_PAYS_BOT_ID), true);
  for (const alias of WHO_PAYS_ALIASES) {
    assert.equal(HIDDEN_PORTAL_IDS.has(alias), true, alias);
    assert.equal(isHiddenPortalId(alias), true, alias);
  }
  for (const id of WHO_PAYS_ACCOUNT_IDS) {
    assert.equal(HIDDEN_PORTAL_IDS.has(id), true, id);
    assert.equal(isHiddenPortalId(id), true, id);
  }
  assert.equal(isHiddenPortalId(WHO_PAYS_BOT_ID), true);
  assert.equal(isHiddenPortalId("WHO_PAYS"), true);
  assert.equal(isHiddenPortalId("who-pays"), true);
  assert.equal(
    isHiddenPortalAccount({ bot_id: WHO_PAYS_BOT_ID, account_id: WHO_PAYS_RU_EQ_ACCOUNT_ID }),
    true,
  );
  assert.equal(isDroppedEquitySeries(RU, staleHistory().series[RU]), true);
  assert.equal(isDroppedEquitySeries(FORTS, staleHistory().series[FORTS]), true);
  assert.equal(isDroppedEquitySeries(PERP, staleHistory().series[PERP]), true);
  assert.equal(isDroppedEquitySeries(ETH, staleHistory().series[ETH]), false);
  assert.equal(isDroppedEquitySeries(DES, staleHistory().series[DES]), false);
  for (const id of PREVIOUSLY_RETIRED) {
    assert.equal(isHiddenPortalId(id), true, id);
  }
});

test("stale feed + history: who_pays card/OG/passport gone; neighbors stay", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  const ethFirst = hist.series[ETH].points[0].equity;
  const desFirst = hist.series[DES].points[0].equity;

  sanitizeCabinetSnapshot(latest, hist);
  dropHiddenFeedRows(latest);

  const cards = mergePortalAccounts(latest.accounts);
  assert.equal(cards.some((a) => a.bot_id === TARGET), false);
  assert.equal(displayedBotIds(latest.accounts).includes(TARGET), false);
  assert.ok(cards.some((a) => a.bot_id === "desyatka_earn_paper"));
  assert.ok(cards.some((a) => a.bot_id === "eth_okx_moex"));
  assert.equal(hist.series[RU], undefined);
  assert.equal(hist.series[FORTS], undefined);
  assert.equal(hist.series[PERP], undefined);
  assert.equal(hist.series[ETH].points[0].equity, ethFirst);
  assert.equal(hist.series[DES].points[0].equity, desFirst);

  const winner = pickOgWinner(cards, hist);
  if (winner?.account) {
    assert.notEqual(winner.account.bot_id, TARGET);
    assert.doesNotMatch(winner.key, /who_pays|who-pays/);
  }

  assert.equal(hasAuthoredPassport(TARGET), false);
  const stub = getPassport(TARGET);
  assert.equal(stub.hidden, true);
  assert.equal(stub.authored, false);
  assert.doesNotMatch(stub.title, /кошелька/);
  assert.doesNotMatch(stub.title, /Кто платит/);
});

test("direct hashes #/s/who_pays and aliases are blocked", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/who_pays")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/WHO_PAYS")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/who_pays/")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/who-pays")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/who_pays_paper")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/who_pays_sensors")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_ru_eq")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_forts")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_crypto_perp")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/eth_okx_moex")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/desyatka_earn_paper")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/moex_quad_360_oil_v1")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/forts_radar_15")), false);
});

test("incoming bot_id on a later sync still cannot recreate the series", () => {
  const hist = { schema: "equity_history.v1", series: {} };
  mergeLatestIntoHistory(hist, staleLatest());
  assert.equal(hist.series[RU], undefined);
  assert.equal(hist.series[FORTS], undefined);
  assert.equal(hist.series[PERP], undefined);
  assert.ok(hist.series[ETH]);
  assert.ok(hist.series[DES]);
});

test("publisher sanitize drops who_pays from gh-pages payloads and keeps neighbors", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  const ethAcc = JSON.stringify(latest.accounts.find((a) => a.bot_id === "eth_okx_moex"));
  const desAcc = JSON.stringify(latest.accounts.find((a) => a.bot_id === "desyatka_earn_paper"));
  sanitizeCabinetSnapshot(latest, hist);
  assert.equal(latest.accounts.some((a) => a.bot_id === TARGET), false);
  assert.equal(latest.manifest.some((m) => m.bot_id === TARGET), false);
  assert.equal(hist.series[RU], undefined);
  assert.equal(hist.series[PERP], undefined);
  assert.equal(JSON.stringify(latest.accounts.find((a) => a.bot_id === "eth_okx_moex")), ethAcc);
  assert.equal(JSON.stringify(latest.accounts.find((a) => a.bot_id === "desyatka_earn_paper")), desAcc);
});

test("stale live JSON cache: fetchCabinetSnapshot never returns who_pays", async () => {
  const prev = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.includes("latest.json") || u.startsWith(EQUITY_LIVE_DATA_BASE)) {
        if (u.includes("history")) return jsonResponse(staleHistory());
        return jsonResponse(staleLatest());
      }
      if (u.includes("history.json")) return jsonResponse(staleHistory());
      return jsonResponse({}, false);
    };
    const snap = await fetchCabinetSnapshot();
    assert.equal(snap.latest.accounts.some((a) => a.bot_id === TARGET), false);
    assert.equal(snap.history.series[RU], undefined);
    assert.equal(snap.history.series[PERP], undefined);
    assert.ok(snap.latest.accounts.some((a) => a.bot_id === "eth_okx_moex"));
    assert.ok(snap.latest.accounts.some((a) => a.bot_id === "desyatka_earn_paper"));
    assert.ok(snap.history.series[ETH]);
    assert.ok(snap.history.series[DES]);
  } finally {
    globalThis.fetch = prev;
  }
});

test("tracked latest.json / history.json / backtests.json have no who_pays; neighbors remain", () => {
  const latestText = readFileSync(join(root, "public/data/latest.json"), "utf8");
  const historyText = readFileSync(join(root, "public/data/history.json"), "utf8");
  const backtestsText = readFileSync(join(root, "public/data/backtests.json"), "utf8");
  for (const needle of ["who_pays", "who-pays", "Who Pays", "who_pays_paper", "who_pays_sensors"]) {
    assert.equal(latestText.includes(needle), false, needle);
    assert.equal(historyText.includes(needle), false, needle);
    assert.equal(backtestsText.includes(needle), false, needle);
  }
  const latest = JSON.parse(latestText);
  const history = JSON.parse(historyText);
  assert.ok(latest.accounts.some((a) => a.bot_id === "eth_okx_moex"));
  assert.ok(latest.accounts.some((a) => a.bot_id === "desyatka_earn_paper"));
  assert.ok(history.series[ETH]);
  assert.ok(history.series[DES]);
  assert.ok(history.series[CNY]);
  assert.equal(history.series[RU], undefined);
  assert.equal(history.series[FORTS], undefined);
  assert.equal(history.series[PERP], undefined);
  assert.equal(history.series[CNY].points[0].t, "2026-10-12T11:07:00Z");
  assert.equal(history.series[CNY].points[0].equity, 300000);
  dropHiddenFeedRows(latest);
  assert.equal(latest.accounts.some((a) => a.bot_id === TARGET), false);
  for (const id of PREVIOUSLY_RETIRED) {
    assert.equal(latest.accounts.some((a) => a.bot_id === id || a.account_id === id), false, id);
  }
});

test("non-test UI modules do not render Who Pays / Кто платит title", () => {
  const srcDir = join(root, "src");
  const files = readdirSync(srcDir).filter((f) => /\.(js|jsx)$/.test(f) && !f.endsWith(".test.js"));
  for (const f of files) {
    const text = readFileSync(join(srcDir, f), "utf8");
    assert.doesNotMatch(text, /Кто платит/, f);
    assert.doesNotMatch(text, /Who Pays/, f);
    assert.doesNotMatch(text, /Три отдельных «кошелька»/, f);
  }
  const index = readFileSync(join(root, "index.html"), "utf8");
  const share = readFileSync(join(root, "public/share.html"), "utf8");
  assert.doesNotMatch(index, /who_pays/);
  assert.doesNotMatch(index, /Кто платит/);
  assert.doesNotMatch(share, /who_pays/);
  assert.doesNotMatch(share, /Кто платит/);
});
