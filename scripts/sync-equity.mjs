#!/usr/bin/env node
/**
 * Pull equity-ro latest.json and append points into public/data/history.json.
 * An account with a non-empty equity_curve replaces its history series entirely
 * with that curve (equity → number). cny_mom_h360 with history_mode=replace
 * or generation=cny-journal-capital-v1 replaces the canonical journal tail
 * when the journal is non-empty, keeping the reviewed 12 Oct 300000 prefix
 * (198 UTC-Z points, cut strictly before 2026-10-23T06:21:01Z; empty replace
 * does not wipe a valid series; unknown future generation does not inherit v1
 * prefix). Other accounts stay append-only.
 * After SCP, remaps cash currency by venue / bot_id (OKX crypto → USDT, FORTS/RU → RUB, US_EQ → USD).
 * --local skips SCP and only remaps the existing public/data snapshot + history series currency.
 * --publish runs scripts/publish-equity-data.mjs (push data/og/share to gh-pages only).
 * Does not read or write public/data/backtests.json (stitched daily books are committed separately).
 * Does not commit to master; routine sync should use --publish for GitHub Pages.
 * Env: EQUITY_HOST (default 193.109.85.48), EQUITY_USER (equity-ro),
 *      EQUITY_KEY (path to private key), EQUITY_REMOTE (/var/lib/equity-ro/latest.json)
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyCanonicalCurrencies } from "../src/cashCurrency.js";
import { dropHiddenFeedRows, mergeLatestIntoHistory } from "../src/historyMerge.js";
import { applyFeedResets } from "../src/historyReset.js";
import { loadHistoryFile, writeJsonAtomic } from "../src/historyStore.js";
import { generateOgCover } from "./og-cover.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicData = path.join(root, "public", "data");
const latestPath = path.join(publicData, "latest.json");
const historyPath = path.join(publicData, "history.json");

const host = process.env.EQUITY_HOST || "193.109.85.48";
const user = process.env.EQUITY_USER || "equity-ro";
const key = process.env.EQUITY_KEY || `${process.env.HOME}/.ssh/macromonitor_equity_ro`;
const remote = process.env.EQUITY_REMOTE || "/var/lib/equity-ro/latest.json";

fs.mkdirSync(publicData, { recursive: true });

function scpLatest() {
  const r = spawnSync(
    "scp",
    ["-i", key, "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=accept-new", `${user}@${host}:${remote}`, latestPath],
    { encoding: "utf8" },
  );
  if (r.status !== 0) {
    throw new Error(`scp failed: ${r.stderr || r.stdout}`);
  }
}

function loadLatest(p) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch (e) {
    if (e && e.code === "ENOENT") throw new Error("latest.json missing");
    throw e;
  }
}

function appendHistory(latest) {
  const hist = mergeLatestIntoHistory(loadHistoryFile(historyPath), latest);
  writeJsonAtomic(historyPath, hist);
  return hist;
}

const skipScp = process.argv.includes("--local");
if (!skipScp) scpLatest();
const latest = loadLatest(latestPath);
if (!latest) throw new Error(skipScp ? "latest.json missing" : "latest.json missing after scp");
applyCanonicalCurrencies(latest);
dropHiddenFeedRows(latest);
applyFeedResets(latest);
writeJsonAtomic(latestPath, latest, { trailingNewline: true });
const hist = appendHistory(latest);
const n = Object.values(hist.series).reduce((s, x) => s + x.points.length, 0);
console.log(`ok latest=${latest.generated_at} series=${Object.keys(hist.series).length} points=${n}`);
generateOgCover({ latest, history: hist, root });

if (process.argv.includes("--publish")) {
  const publishScript = path.join(__dirname, "publish-equity-data.mjs");
  const pub = spawnSync("node", [publishScript], { stdio: "inherit" });
  if (pub.status !== 0) process.exit(pub.status ?? 1);
}
