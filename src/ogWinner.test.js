import { test } from "node:test";
import assert from "node:assert/strict";
import {
  OG_METHOD,
  pickOgWinner,
  resolveSeed,
  scoreAccount,
  formatSignedMoney,
  formatPct,
  ogCacheBust,
  ogDescription,
  ogImageHref,
} from "./ogWinner.js";

function acc(partial) {
  return { bot_id: "bot", account_id: "acc", currency: "USDT", ...partial };
}

test("seed falls back to series seed then first history equity", () => {
  assert.equal(resolveSeed({ seed: "10000" }, { seed: 1, points: [{ equity: 2 }] }), 10000);
  assert.equal(resolveSeed({}, { seed: 777, points: [{ equity: 2 }] }), 777);
  assert.equal(resolveSeed({ seed: null }, { seed: null, points: [{ equity: 15000 }] }), 15000);
  assert.equal(resolveSeed({}, { points: [{ equity: null }, { equity: 42 }] }), 42);
  assert.equal(resolveSeed({}, { points: [] }), null);
});

test("skips accounts without numeric equity or positive seed", () => {
  assert.equal(scoreAccount(acc({ equity: null, seed: 100 }), { points: [] }), null);
  assert.equal(scoreAccount(acc({ equity: 100, seed: 0 }), { points: [] }), null);
  assert.equal(scoreAccount(acc({ equity: 100, seed: -1 }), { points: [] }), null);
});

test("picks max percent return, not mixed-currency money", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "rub_big", account_id: "rub_big", currency: "RUB", equity: 1510000, seed: 1500000 }),
      acc({ bot_id: "usdt_lead", account_id: "usdt_lead", currency: "USDT", equity: 14515, seed: 10000 }),
      acc({ bot_id: "usdt_small", account_id: "usdt_small", currency: "USDT", equity: 10508, seed: 10000 }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "usdt_lead::usdt_lead");
  assert.equal(winner.currency, "USDT");
  assert.ok(winner.pct > 0.4);
});

test("P05: 10% USD beats 0.2% RUB even when RUB pnl is larger in nominal units", () => {
  const accounts = [
    { bot_id: "usd", account_id: "usd", currency: "USD", seed: 10000, equity: 11000 },
    { bot_id: "rub", account_id: "rub", currency: "RUB", seed: 1000000, equity: 1002000 },
  ];
  const winner = pickOgWinner({ accounts }, { series: {} });
  assert.equal(winner.currency, "USD");
  assert.equal(winner.pct, 0.1);
});

test("current-style data: high-pct USDT beats smaller USD and zero RUB", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "usdt_lead", account_id: "usdt_lead", currency: "USDT", equity: 14515.61, seed: 10000 }),
      acc({ bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USD", equity: 10508.47, seed: 10000 }),
      acc({ bot_id: "cycle_6040_paper", account_id: "cycle_6040_paper", currency: "RUB", equity: 1500000, seed: 1500000 }),
      acc({
        bot_id: "young_bounce_combo",
        account_id: "young_bounce_combo",
        currency: "USDT",
        equity: 15027.05,
        seed: null,
      }),
    ],
  };
  const history = {
    series: {
      "young_bounce_combo::young_bounce_combo": { seed: null, points: [{ equity: 15000 }, { equity: 15027.05 }] },
    },
  };
  const winner = pickOgWinner(latest, history);
  assert.equal(winner.key, "usdt_lead::usdt_lead");
  assert.ok(winner.pnl > 4500);
  assert.equal(winner.currency, "USDT");
});

test("decommissioned grail_b20_3x is skipped even with larger paper pnl", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USDT", equity: 11359.56, seed: 10000 }),
      acc({ bot_id: "grail_b20_3x", account_id: "grail_b20_3x", currency: "USDT", equity: 24440.08, seed: 10000 }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "desyatka_earn_paper::desyatka_earn_paper");
  assert.doesNotMatch(winner.key, /grail/i);
});

test("retired forts_adr_adaptive is skipped even with larger paper pnl", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USDT", equity: 11359.56, seed: 10000 }),
      acc({
        bot_id: "forts_adr_adaptive",
        account_id: "forts_adr_adaptive",
        currency: "RUB",
        equity: 2249400,
        seed: 1500000,
      }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "desyatka_earn_paper::desyatka_earn_paper");
  assert.doesNotMatch(winner.key, /forts_adr_adaptive/);
  assert.equal(ogDescription(winner).includes("forts_adr_adaptive"), false);
});

test("retired pump_radar and forts_adr_static are skipped even with larger paper pnl", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USDT", equity: 11359.56, seed: 10000 }),
      acc({ bot_id: "pump_radar", account_id: "pump_radar", currency: "USDT", equity: 24440.08, seed: 10000 }),
      acc({
        bot_id: "forts_adr_static",
        account_id: "forts_adr_static",
        currency: "RUB",
        equity: 2249000,
        seed: 1500000,
      }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "desyatka_earn_paper::desyatka_earn_paper");
  assert.doesNotMatch(winner.key, /pump_radar/);
  assert.doesNotMatch(winner.key, /forts_adr_static/);
  assert.equal(ogDescription(winner).includes("pump_radar"), false);
});

test("retired paper_block2 is skipped even with larger paper pnl", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USDT", equity: 11359.56, seed: 10000 }),
      acc({
        bot_id: "three_robots_okx_nasdaq_1h",
        account_id: "paper_block2",
        currency: "USDT",
        equity: 24440.08,
        seed: 10000,
      }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "desyatka_earn_paper::desyatka_earn_paper");
  assert.doesNotMatch(winner.key, /paper_block2/);
  assert.doesNotMatch(winner.key, /three_robots_okx_nasdaq_1h/);
});

test("account without seed uses first history point", () => {
  const latest = {
    accounts: [acc({ bot_id: "cycle_6040_paper", account_id: "cycle_6040_paper", currency: "RUB", equity: 2000000, seed: null })],
  };
  const history = {
    series: {
      "cycle_6040_paper::cycle_6040_paper": { seed: null, points: [{ t: "a", equity: 2000000 }, { t: "b", equity: 2000000 }] },
    },
  };
  const winner = pickOgWinner(latest, history);
  assert.equal(winner.seed, 2000000);
  assert.equal(winner.pnl, 0);
});

test("retired who_pays is skipped even with larger paper pnl", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "desyatka_earn_paper", account_id: "desyatka_earn_paper", currency: "USD", equity: 11359.56, seed: 10000 }),
      acc({ bot_id: "who_pays", account_id: "paper_crypto_perp", currency: "USDT", equity: 24440.08, seed: 10000 }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "desyatka_earn_paper::desyatka_earn_paper");
  assert.doesNotMatch(winner.key, /who_pays/);
});

test("same-currency percent ranking still prefers the higher return", () => {
  const latest = {
    accounts: [
      acc({ bot_id: "a", account_id: "a", currency: "USDT", equity: 11000, seed: 10000 }),
      acc({ bot_id: "b", account_id: "b", currency: "USDT", equity: 2100, seed: 1100 }),
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "b::b");
  assert.equal(winner.pnl, 1000);
});

test("formats money and description with regular spaces and ASCII digits", () => {
  assert.equal(formatSignedMoney(4515.61, "USDT"), "+4 516");
  assert.equal(formatPct(0.451561), "+45,16");
  const desc = ogDescription({
    account: { bot_id: "usdt_lead", account_id: "usdt_lead" },
    pnl: 4515.61,
    pct: 0.451561,
    currency: "USDT",
    key: "usdt_lead::usdt_lead",
  });
  assert.equal(
    desc,
    `usdt_lead: +4 516 USDT (+45,16%) с запуска. ${OG_METHOD}`,
  );
  assert.match(desc, /процентах/);
  assert.equal(/[\u00a0\u202f\u2007\u2009]/.test(desc), false);
});

test("og cache-bust is YYYYMMDDHHMM UTC without colons", () => {
  assert.equal(ogCacheBust("2026-09-20T08:45:43Z"), "202609200845");
  assert.match(ogCacheBust("not-a-date"), /^\d{12}$/);
});

test("stale bundled CNY 335539 is not the OG winner", () => {
  const latest = {
    accounts: [
      {
        bot_id: "desyatka_earn_paper",
        account_id: "desyatka_earn_paper",
        currency: "USDT",
        seed: "10000",
        equity: "10365.1588802",
      },
      {
        bot_id: "cny_mom_h360",
        account_id: "cny_mom_h360",
        currency: "RUB",
        seed: "300000",
        equity: "335539.3734402401",
        updated_utc: "2026-10-24T05:21:02Z",
        as_of: "2026-10-24",
      },
    ],
  };
  const winner = pickOgWinner(latest, { series: {} });
  assert.equal(winner.key, "desyatka_earn_paper::desyatka_earn_paper");
  assert.doesNotMatch(ogDescription(winner), /11,85|35 539|335539/);
});

test("og:image prefers JPEG path without encoded ISO timestamps", () => {
  const href = ogImageHref("2026-09-20T08:45:43Z");
  assert.equal(
    href,
    "https://varshavskiy1-beep.github.io/portfolio-krsk/og-cover.jpg?v=202609200845",
  );
  assert.equal(href.includes("%3A"), false);
  assert.equal(href.includes("T08"), false);
  assert.equal(
    ogImageHref("2026-09-20T08:45:43Z", { cacheBust: false }),
    "https://varshavskiy1-beep.github.io/portfolio-krsk/og-cover.jpg",
  );
});
