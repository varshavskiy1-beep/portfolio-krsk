/**
 * Retired oac_paper / «Ядро внимания» (KILL 2026-12-02, CAGR −48.8%, MaxDD −17.2%,
 * total −11.71%; tester PR #685 / WORK PR #686): stale feed/cache and a direct
 * hash must not show the card, equity, %PnL, OG or passport. Other books stay
 * intact. Ids remain only in exclusion lists and these tests.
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
  OAC_PAPER_ACCOUNT_ID,
  OAC_PAPER_ALIASES,
  OAC_PAPER_BOT_ID,
  OAC_PAPER_SERIES_KEY,
  PUMP_RADAR_BOT_ID,
  ROBOT2_ACCOUNT_ID,
  V6B1_BOT_ID,
  WHO_PAYS_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
  isHiddenPortalAccount,
  isHiddenPortalId,
  mergePortalAccounts,
} from "./strategyMeta.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = OAC_PAPER_BOT_ID;
const OAC = OAC_PAPER_SERIES_KEY;
const ETH = "eth_okx_moex::eth_okx_moex";
const DES = "desyatka_earn_paper::desyatka_earn_paper";
const CNY = "cny_mom_h360::cny_mom_h360";
const RU = "who_pays::paper_ru_eq";
const FORTS = "who_pays::paper_forts";
const PERP = "who_pays::paper_crypto_perp";
const PREVIOUSLY_RETIRED = [
  ROBOT2_ACCOUNT_ID,
  PUMP_RADAR_BOT_ID,
  FORTS_ADR_STATIC_BOT_ID,
  FORTS_ADR_ADAPTIVE_BOT_ID,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  V6B1_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  YOUNG_BOUNCE_BOT_ID,
];

function jsonResponse(body, ok = true) {
  return {
    ok,
    json: async () => body,
  };
}

function staleLatest() {
  return {
    generated_at: "2026-12-02T06:00:00Z",
    accounts: [
      {
        bot_id: OAC_PAPER_BOT_ID,
        account_id: OAC_PAPER_ACCOUNT_ID,
        currency: "USD",
        equity: "8829",
        seed: "10000",
      },
      {
        bot_id: "desyatka_earn_paper",
        account_id: "desyatka_earn_paper",
        currency: "USD",
        equity: "9105.823",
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
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1000000",
        seed: "1000000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "1000000",
        seed: "1000000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "10000",
        seed: "10000",
      },
    ],
    manifest: [
      { bot_id: OAC_PAPER_BOT_ID, logic: "retired" },
      { bot_id: "desyatka_earn_paper", logic: "ok" },
      { bot_id: "eth_okx_moex", logic: "ok" },
      { bot_id: WHO_PAYS_BOT_ID, logic: "ok" },
    ],
  };
}

function staleHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-12-02T06:00:00Z",
    series: {
      [OAC]: {
        bot_id: OAC_PAPER_BOT_ID,
        account_id: OAC_PAPER_ACCOUNT_ID,
        currency: "USD",
        seed: 10000,
        points: [
          { t: "2026-09-25T14:34:39Z", equity: 10000 },
          { t: "2026-10-24T03:45:14Z", equity: 9444.13 },
        ],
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
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: "2026-11-30T09:38:00Z", equity: 1_000_000 }],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: 1_000_000,
        points: [{ t: "2026-11-30T09:38:00Z", equity: 1_000_000 }],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: 10_000,
        points: [{ t: "2026-11-30T12:10:00Z", equity: 10_000 }],
      },
    },
  };
}

test("exclusion list names retired oac paper bot, account and aliases", () => {
  assert.equal(HIDDEN_PORTAL_IDS.has(OAC_PAPER_BOT_ID), true);
  assert.equal(HIDDEN_PORTAL_IDS.has(OAC_PAPER_ACCOUNT_ID), true);
  for (const alias of OAC_PAPER_ALIASES) {
    assert.equal(HIDDEN_PORTAL_IDS.has(alias), true, alias);
    assert.equal(isHiddenPortalId(alias), true, alias);
  }
  assert.equal(isHiddenPortalId(OAC_PAPER_BOT_ID), true);
  assert.equal(isHiddenPortalId("OAC_PAPER"), true);
  assert.equal(isHiddenPortalId("oac"), true);
  assert.equal(
    isHiddenPortalAccount({ bot_id: OAC_PAPER_BOT_ID, account_id: OAC_PAPER_ACCOUNT_ID }),
    true,
  );
  assert.equal(
    isDroppedEquitySeries(OAC, staleHistory().series[OAC]),
    true,
  );
  assert.equal(isDroppedEquitySeries(ETH, staleHistory().series[ETH]), false);
  assert.equal(isDroppedEquitySeries(DES, staleHistory().series[DES]), false);
  for (const id of PREVIOUSLY_RETIRED) {
    assert.equal(isHiddenPortalId(id), true, id);
  }
});

test("stale feed + history: oac paper card/OG/passport gone; neighbors stay", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  const ethFirst = hist.series[ETH].points[0].equity;
  const desFirst = hist.series[DES].points[0].equity;

  sanitizeCabinetSnapshot(latest, hist);
  dropHiddenFeedRows(latest);

  const cards = mergePortalAccounts(latest.accounts);
  assert.equal(cards.some((a) => a.bot_id === TARGET || a.account_id === TARGET), false);
  assert.equal(displayedBotIds(latest.accounts).includes(TARGET), false);
  assert.ok(cards.some((a) => a.bot_id === "desyatka_earn_paper"));
  assert.ok(cards.some((a) => a.bot_id === "eth_okx_moex"));
  assert.ok(cards.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_ru_eq"));
  assert.ok(cards.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_forts"));
  assert.ok(cards.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_crypto_perp"));
  assert.equal(hist.series[OAC], undefined);
  assert.equal(hist.series[ETH].points[0].equity, ethFirst);
  assert.equal(hist.series[DES].points[0].equity, desFirst);

  const winner = pickOgWinner(cards, hist);
  if (winner?.account) {
    assert.notEqual(winner.account.bot_id, TARGET);
    assert.doesNotMatch(winner.key, /oac_paper|oac-paper/);
  }

  assert.equal(hasAuthoredPassport(TARGET), false);
  const stub = getPassport(TARGET);
  assert.equal(stub.hidden, true);
  assert.equal(stub.authored, false);
  assert.doesNotMatch(stub.title, /Ядро внимания/);
});

test("direct hashes #/s/oac_paper, #/s/oac-paper and #/s/oac are blocked", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac_paper")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/OAC_PAPER")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac_paper/")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac-paper")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/oac")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/eth_okx_moex")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/desyatka_earn_paper")), false);
});

test("incoming bot_id on a later sync still cannot recreate the series", () => {
  const hist = { schema: "equity_history.v1", series: {} };
  mergeLatestIntoHistory(hist, staleLatest());
  assert.equal(hist.series[OAC], undefined);
  assert.ok(hist.series[ETH]);
  assert.ok(hist.series[DES]);
  assert.ok(hist.series[RU]);
  assert.ok(hist.series[PERP]);
});

test("publisher sanitize drops oac paper from gh-pages payloads and keeps neighbors", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  const ethAcc = JSON.stringify(latest.accounts.find((a) => a.bot_id === "eth_okx_moex"));
  const desAcc = JSON.stringify(latest.accounts.find((a) => a.bot_id === "desyatka_earn_paper"));
  sanitizeCabinetSnapshot(latest, hist);
  assert.equal(latest.accounts.some((a) => a.bot_id === TARGET), false);
  assert.equal(latest.manifest.some((m) => m.bot_id === TARGET), false);
  assert.equal(hist.series[OAC], undefined);
  assert.equal(JSON.stringify(latest.accounts.find((a) => a.bot_id === "eth_okx_moex")), ethAcc);
  assert.equal(JSON.stringify(latest.accounts.find((a) => a.bot_id === "desyatka_earn_paper")), desAcc);
});

test("stale live JSON cache: fetchCabinetSnapshot never returns oac paper", async () => {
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
    assert.equal(snap.history.series[OAC], undefined);
    assert.ok(snap.latest.accounts.some((a) => a.bot_id === "eth_okx_moex"));
    assert.ok(snap.latest.accounts.some((a) => a.bot_id === "desyatka_earn_paper"));
    assert.ok(snap.history.series[ETH]);
    assert.ok(snap.history.series[DES]);
  } finally {
    globalThis.fetch = prev;
  }
});

test("tracked latest.json / history.json / backtests.json have no oac paper; neighbors remain", () => {
  const latestText = readFileSync(join(root, "public/data/latest.json"), "utf8");
  const historyText = readFileSync(join(root, "public/data/history.json"), "utf8");
  const backtestsText = readFileSync(join(root, "public/data/backtests.json"), "utf8");
  for (const needle of ["oac_paper", "oac-paper", "Ядро внимания", "OPT_TOP20_member_persist_or_guard"]) {
    assert.equal(latestText.includes(needle), false, needle);
    assert.equal(historyText.includes(needle), false, needle);
    assert.equal(backtestsText.includes(needle), false, needle);
  }
  const latest = JSON.parse(latestText);
  const history = JSON.parse(historyText);
  assert.ok(latest.accounts.some((a) => a.bot_id === "eth_okx_moex"));
  assert.ok(latest.accounts.some((a) => a.bot_id === "desyatka_earn_paper"));
  assert.ok(latest.accounts.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_ru_eq"));
  assert.ok(latest.accounts.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_forts"));
  assert.ok(latest.accounts.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_crypto_perp"));
  assert.ok(history.series[ETH]);
  assert.ok(history.series[DES]);
  assert.ok(history.series[CNY]);
  assert.equal(history.series[OAC], undefined);
  assert.equal(history.series[RU].points[0].t, "2026-11-30T09:38:00Z");
  assert.equal(history.series[RU].points[0].equity, 1_000_000);
  assert.equal(history.series[FORTS].points[0].t, "2026-11-30T09:38:00Z");
  assert.equal(history.series[FORTS].points[0].equity, 1_000_000);
  assert.equal(history.series[PERP].points[0].t, "2026-11-30T12:10:00Z");
  assert.equal(history.series[PERP].points[0].equity, 10_000);
  assert.equal(history.series[CNY].points[0].t, "2026-10-12T11:07:00Z");
  assert.equal(history.series[CNY].points[0].equity, 300000);
  dropHiddenFeedRows(latest);
  assert.equal(latest.accounts.some((a) => a.bot_id === TARGET), false);
  for (const id of PREVIOUSLY_RETIRED) {
    assert.equal(latest.accounts.some((a) => a.bot_id === id || a.account_id === id), false, id);
  }
});

test("non-test UI modules do not render Ядро внимания title", () => {
  const srcDir = join(root, "src");
  const files = readdirSync(srcDir).filter((f) => /\.(js|jsx)$/.test(f) && !f.endsWith(".test.js"));
  for (const f of files) {
    const text = readFileSync(join(srcDir, f), "utf8");
    assert.doesNotMatch(text, /Ядро внимания/, f);
  }
  const index = readFileSync(join(root, "index.html"), "utf8");
  const share = readFileSync(join(root, "public/share.html"), "utf8");
  assert.doesNotMatch(index, /oac_paper/);
  assert.doesNotMatch(index, /Ядро внимания/);
  assert.doesNotMatch(share, /oac_paper/);
  assert.doesNotMatch(share, /Ядро внимания/);
});
