/**
 * Retired who_pays::paper_crypto_spot (KILL CRYPTO_SPOT 2026-11-30):
 * stale feed/cache and a direct hash must not show the card, equity, %PnL,
 * OG or passport sleeve. Other who_pays books stay intact. paper_us_eq stays retired.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  passportUiStrings,
} from "./strategyPassport.js";
import {
  HIDDEN_PORTAL_IDS,
  WHO_PAYS_BOT_ID,
  WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
  WHO_PAYS_CRYPTO_SPOT_SERIES_KEY,
  WHO_PAYS_US_EQ_ACCOUNT_ID,
  isHiddenPortalAccount,
  isHiddenPortalId,
  isKnownPortalBot,
  mergePortalAccounts,
} from "./strategyMeta.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SPOT = WHO_PAYS_CRYPTO_SPOT_SERIES_KEY;
const RU = "who_pays::paper_ru_eq";
const FORTS = "who_pays::paper_forts";
const PERP = "who_pays::paper_crypto_perp";
const US = "who_pays::paper_us_eq";

function jsonResponse(body, ok = true) {
  return {
    ok,
    json: async () => body,
  };
}

function staleLatest() {
  return {
    generated_at: "2026-11-30T09:00:00Z",
    accounts: [
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
        venue: "CRYPTO_SPOT",
        currency: "USDT",
        equity: "12928.767515200005",
        seed: "15000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        venue: "RU_EQ",
        currency: "RUB",
        equity: "1798465.51",
        seed: "2000000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        venue: "FORTS",
        currency: "RUB",
        equity: "1465771.36",
        seed: "1500000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        venue: "CRYPTO_PERP",
        currency: "USDT",
        equity: "14871.18",
        seed: "15000",
      },
      {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_US_EQ_ACCOUNT_ID,
        venue: "US_EQ",
        currency: "USD",
        equity: "24197.63",
        seed: "25000",
      },
    ],
    manifest: [{ bot_id: WHO_PAYS_BOT_ID, logic: "who_pays" }],
  };
}

function staleHistory() {
  return {
    schema: "equity_history.v1",
    updated_at: "2026-11-30T09:00:00Z",
    series: {
      [SPOT]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
        currency: "USDT",
        seed: 15000,
        points: [
          { t: "2026-09-19T00:00:00Z", equity: 15000 },
          { t: "2026-11-30T08:00:00Z", equity: 12928.767515200005 },
        ],
      },
      [RU]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_ru_eq",
        currency: "RUB",
        seed: 2000000,
        points: [
          { t: "2026-09-19T00:00:00Z", equity: 2000000 },
          { t: "2026-11-30T08:00:00Z", equity: 1798465.51 },
        ],
      },
      [FORTS]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_forts",
        currency: "RUB",
        seed: 1500000,
        points: [
          { t: "2026-09-19T00:00:00Z", equity: 1500000 },
          { t: "2026-11-30T08:00:00Z", equity: 1465771.36 },
        ],
      },
      [PERP]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: "paper_crypto_perp",
        currency: "USDT",
        seed: 15000,
        points: [
          { t: "2026-09-19T00:00:00Z", equity: 15000 },
          { t: "2026-11-30T08:00:00Z", equity: 14871.18 },
        ],
      },
      [US]: {
        bot_id: WHO_PAYS_BOT_ID,
        account_id: WHO_PAYS_US_EQ_ACCOUNT_ID,
        currency: "USD",
        seed: 25000,
        points: [
          { t: "2026-09-19T00:00:00Z", equity: 25000 },
          { t: "2026-11-20T09:27:29Z", equity: 24197.63 },
        ],
      },
    },
  };
}

test("exclusion list names retired paper_crypto_spot account id only", () => {
  assert.equal(HIDDEN_PORTAL_IDS.has(WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID), true);
  assert.equal(isHiddenPortalId(WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID), true);
  assert.equal(isHiddenPortalId(WHO_PAYS_BOT_ID), false);
  assert.equal(isHiddenPortalId("paper_crypto_perp"), false);
  assert.equal(
    isHiddenPortalAccount({
      bot_id: WHO_PAYS_BOT_ID,
      account_id: WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID,
    }),
    true,
  );
  assert.equal(
    isHiddenPortalAccount({ bot_id: WHO_PAYS_BOT_ID, account_id: "paper_ru_eq" }),
    false,
  );
  assert.equal(
    isHiddenPortalAccount({ bot_id: WHO_PAYS_BOT_ID, account_id: "paper_forts" }),
    false,
  );
  assert.equal(
    isHiddenPortalAccount({ bot_id: WHO_PAYS_BOT_ID, account_id: "paper_crypto_perp" }),
    false,
  );
  assert.equal(
    isDroppedEquitySeries(SPOT, staleHistory().series[SPOT]),
    true,
  );
  assert.equal(isDroppedEquitySeries(RU, staleHistory().series[RU]), false);
  assert.equal(isDroppedEquitySeries(PERP, staleHistory().series[PERP]), false);
});

test("stale feed: paper_crypto_spot dropped; remaining who_pays stay; paper_us_eq stays gone", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);
  dropHiddenFeedRows(latest);

  const cards = mergePortalAccounts(latest.accounts);
  assert.equal(
    cards.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
  assert.equal(
    cards.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID),
    false,
  );
  assert.equal(cards.some((a) => a.account_id === "paper_ru_eq"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_forts"), true);
  assert.equal(cards.some((a) => a.account_id === "paper_crypto_perp"), true);
  assert.equal(displayedBotIds(latest.accounts).includes(WHO_PAYS_BOT_ID), true);
  assert.equal(hist.series[SPOT], undefined);
  assert.equal(hist.series[US], undefined);
  assert.ok(hist.series[RU]);
  assert.ok(hist.series[FORTS]);
  assert.ok(hist.series[PERP]);
  assert.equal(hist.series[RU].points.at(-1).equity, 1_000_000);
  assert.equal(hist.series[FORTS].points.at(-1).equity, 1_000_000);
  assert.ok(hist.series[PERP]);
  assert.equal(hist.series[PERP].points.at(-1).equity, 10_000);
  assert.equal(
    latest.accounts.find((a) => a.account_id === "paper_crypto_perp")?.venue,
    "CRYPTO_PERP",
  );

  const winner = pickOgWinner(cards, hist);
  if (winner?.account) {
    assert.notEqual(winner.account.account_id, WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID);
    assert.notEqual(winner.account.account_id, WHO_PAYS_US_EQ_ACCOUNT_ID);
  }
});

test("direct hash #/s/paper_crypto_spot is blocked; CRYPTO_SPOT is not a portal bot", () => {
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_crypto_spot")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/PAPER_CRYPTO_SPOT")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_crypto_spot/")), true);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/who_pays")), false);
  assert.equal(isBlockedStrategyRoute(parsePortalHash("#/s/paper_crypto_perp")), false);
  assert.equal(isKnownPortalBot("CRYPTO_SPOT"), false);
  assert.equal(isKnownPortalBot("crypto_spot"), false);
  assert.equal(isKnownPortalBot(WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID), false);
});

test("incoming account_id on a later sync still cannot recreate the series", () => {
  const hist = { schema: "equity_history.v1", series: {} };
  mergeLatestIntoHistory(hist, staleLatest());
  assert.equal(hist.series[SPOT], undefined);
  assert.equal(hist.series[US], undefined);
  assert.ok(hist.series[RU]);
  assert.ok(hist.series[FORTS]);
  assert.ok(hist.series[PERP]);
});

test("publisher sanitize drops paper_crypto_spot from gh-pages payloads and keeps neighbors", () => {
  const latest = staleLatest();
  const hist = staleHistory();
  sanitizeCabinetSnapshot(latest, hist);
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
  assert.equal(hist.series[SPOT], undefined);
  const perp = latest.accounts.find((a) => a.account_id === "paper_crypto_perp");
  assert.ok(perp);
  assert.equal(perp.venue, "CRYPTO_PERP");
  assert.equal(Number(latest.accounts.find((a) => a.account_id === "paper_ru_eq").equity), 1_000_000);
  assert.equal(Number(latest.accounts.find((a) => a.account_id === "paper_forts").equity), 1_000_000);
});

test("stale live JSON cache: fetchCabinetSnapshot never returns paper_crypto_spot", async () => {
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
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
      false,
    );
    assert.equal(
      snap.latest.accounts.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID),
      false,
    );
    assert.equal(snap.history.series[SPOT], undefined);
    assert.ok(snap.latest.accounts.some((a) => a.account_id === "paper_ru_eq"));
    assert.ok(snap.latest.accounts.some((a) => a.account_id === "paper_forts"));
    assert.ok(snap.latest.accounts.some((a) => a.account_id === "paper_crypto_perp"));
    assert.ok(snap.history.series[RU]);
    assert.ok(snap.history.series[PERP]);
  } finally {
    globalThis.fetch = prev;
  }
});

test("tracked latest.json / history.json have no paper_crypto_spot; remaining who_pays stay", () => {
  const latestText = readFileSync(join(root, "public/data/latest.json"), "utf8");
  const historyText = readFileSync(join(root, "public/data/history.json"), "utf8");
  assert.equal(latestText.includes("paper_crypto_spot"), false);
  assert.equal(historyText.includes("paper_crypto_spot"), false);
  assert.equal(latestText.includes("CRYPTO_SPOT"), false);
  assert.equal(historyText.includes('"who_pays::paper_crypto_spot"'), false);
  const latest = JSON.parse(latestText);
  const history = JSON.parse(historyText);
  assert.ok(latest.accounts.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_ru_eq"));
  assert.ok(latest.accounts.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_forts"));
  assert.ok(latest.accounts.some((a) => a.bot_id === WHO_PAYS_BOT_ID && a.account_id === "paper_crypto_perp"));
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_US_EQ_ACCOUNT_ID),
    false,
  );
  assert.ok(history.series[RU]);
  assert.ok(history.series[FORTS]);
  assert.ok(history.series[PERP]);
  assert.equal(history.series[SPOT], undefined);
  assert.equal(history.series[US], undefined);
  dropHiddenFeedRows(latest);
  assert.equal(
    latest.accounts.some((a) => a.account_id === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
});

test("authored who_pays passport: three wallets, no CRYPTO_SPOT sleeve, US kill stays", () => {
  const who = getPassport(WHO_PAYS_BOT_ID);
  assert.equal(who.accounts.length, 3);
  assert.equal(
    who.accounts.some((a) => a.accountId === WHO_PAYS_CRYPTO_SPOT_ACCOUNT_ID),
    false,
  );
  assert.equal(
    who.accounts.some((a) => a.accountId === WHO_PAYS_US_EQ_ACCOUNT_ID),
    false,
  );
  assert.deepEqual(
    who.accounts.map((a) => a.accountId),
    ["paper_ru_eq", "paper_forts", "paper_crypto_perp"],
  );
  assert.equal(
    who.accounts.some((a) => a.venue === "CRYPTO_SPOT"),
    false,
  );
  assert.equal(
    who.accounts.some((a) => a.venue === "CRYPTO_PERP"),
    true,
  );

  const text = passportUiStrings(WHO_PAYS_BOT_ID).join("\n");
  assert.doesNotMatch(text, /Четыре счёта/);
  assert.doesNotMatch(text, /четырёх счетов/);
  assert.doesNotMatch(text, /крипто-спот и крипто-перпетуалы/);
  assert.match(text, /Три счёта, валюты не суммируются/);
  assert.match(text, /KILL CRYPTO_SPOT/);
  assert.match(text, /KILL S5×US_EQ/);
  assert.match(text, /CRYPTO_PERP/);
});
