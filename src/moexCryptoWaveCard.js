/**
 * Карточка «Крипто-Волна MOEX»: бумажный рублёвый счёт.
 * Эквити = cash_rub + LQDT; номинал фьючерсов *USDF к капиталу не прибавляем.
 * Линия — history снимка, иначе серия history.json. TRXUSDF в таблицу не идёт.
 */

import {
  collapseHistoryByDay,
  ethOkxMarkValue,
  hasTimeOfDay,
  timedHistoryPoints,
} from "./ethOkxCard.js";
import { parseFeedNumber, RATE_CYCLE_OPENED_LINE } from "./rateCycleCard.js";
import {
  isEmptyEquityField,
  isMoexCryptoWave,
  MOEX_CRYPTO_WAVE_LOGIC,
  MOEX_CRYPTO_WAVE_SERIES_KEY,
} from "./strategyMeta.js";
import { displayNote, formatMoneyRu, positionHasField } from "./uiCopy.js";

export const MOEX_CRYPTO_WAVE_OPENED_LINE = RATE_CYCLE_OPENED_LINE;

export const MOEX_CRYPTO_WAVE_FALLBACK_NOTE = `Бумага. «Крипто-Волна MOEX», старт 500 000 ₽. ${MOEX_CRYPTO_WAVE_LOGIC}`;

export const MOEX_CRYPTO_WAVE_PAPER_SYMBOLS = ["LQDT", "BTCUSDF", "ETHUSDF", "SOLUSDF", "XRPUSDF"];

const PAPER_SYMBOLS = new Set(MOEX_CRYPTO_WAVE_PAPER_SYMBOLS);

export const MOEX_CRYPTO_WAVE_REGIMES = {
  LQDT_PARK: "LQDT_PARK",
  CRYPTO_LONG: "CRYPTO_LONG",
};

const REGIME_LINE = {
  LQDT_PARK: "Режим LQDT_PARK: все 4 слота 0/3, капитал в LQDT + 2% рубли.",
  CRYPTO_LONG: "Режим CRYPTO_LONG: открыты транши *USDF поверх залога LQDT.",
};

function hasNonZeroQty(position) {
  const n = parseFeedNumber(position?.qty);
  return n != null && n !== 0;
}

export function normalizeMoexCryptoWaveSymbol(symbol) {
  return String(symbol || "").trim().toUpperCase();
}

export function isMoexCryptoWavePaperSymbol(symbol) {
  const s = normalizeMoexCryptoWaveSymbol(symbol);
  return PAPER_SYMBOLS.has(s);
}

export function visibleMoexCryptoWavePositions(account) {
  const raw = Array.isArray(account?.positions) ? account.positions : [];
  if (!isMoexCryptoWave(account)) return raw;
  return raw.filter((p) => isMoexCryptoWavePaperSymbol(p?.symbol) && hasNonZeroQty(p));
}

/** Цифры карточки: объект есть и equity не пустой. */
export function hasMoexCryptoWaveAccountLine(account) {
  if (!isMoexCryptoWave(account)) return false;
  if (account.no_data) return false;
  return !isEmptyEquityField(account.equity);
}

export function formatMoexCryptoWaveEquity(equity) {
  const n = parseFeedNumber(equity);
  if (n == null) return "—";
  try {
    return new Intl.NumberFormat("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return n.toFixed(2).replace(".", ",");
  }
}

export function moexCryptoWaveEquityLine(account) {
  if (!hasMoexCryptoWaveAccountLine(account)) return "";
  return `${formatMoexCryptoWaveEquity(account.equity)} ₽`;
}

export function moexCryptoWaveFallbackNote(account) {
  const seed = parseFeedNumber(account?.seed);
  if (seed == null) return MOEX_CRYPTO_WAVE_FALLBACK_NOTE;
  const start = formatMoneyRu(seed, "RUB");
  return `Бумага. «Крипто-Волна MOEX», старт ${start} ₽. ${MOEX_CRYPTO_WAVE_LOGIC}`;
}

export function moexCryptoWaveDescription(account) {
  const note = String(account?.note || "").trim();
  if (note) return displayNote(note, account);
  return moexCryptoWaveFallbackNote(account);
}

function validHistoryRows(history) {
  return (Array.isArray(history) ? history : []).filter(
    (p) => p && (p.t || p.time) && p.equity != null && p.equity !== "",
  );
}

function snapshotOrTimedPoints(rows) {
  const raw = validHistoryRows(rows);
  if (!raw.length) return [];
  if (raw.every(hasTimeOfDay)) return timedHistoryPoints(raw);
  return collapseHistoryByDay(raw);
}

export function moexCryptoWaveStoredPoints(account, history) {
  if (!isMoexCryptoWave(account)) return [];
  const keys = [
    `${account.bot_id}::${account.account_id}`,
    MOEX_CRYPTO_WAVE_SERIES_KEY,
  ];
  const seen = new Set();
  for (const key of keys) {
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const pts = snapshotOrTimedPoints(history?.series?.[key]?.points);
    if (pts.length) return pts;
  }
  return [];
}

/**
 * Линия карточки: history снимка, иначе серия history.json.
 * Номинал фьючерсов *USDF в ряд не входит.
 */
export function moexCryptoWaveHistoryPoints(account, history) {
  if (!isMoexCryptoWave(account) || !hasMoexCryptoWaveAccountLine(account)) return [];
  const snap = snapshotOrTimedPoints(account.history);
  if (snap.length) return snap;
  return moexCryptoWaveStoredPoints(account, history);
}

export function moexCryptoWaveOpenedLine(account, chartPoints) {
  if (!hasMoexCryptoWaveAccountLine(account)) return "";
  if (Array.isArray(chartPoints)) {
    return chartPoints.length <= 1 ? MOEX_CRYPTO_WAVE_OPENED_LINE : "";
  }
  return moexCryptoWaveHistoryPoints(account).length <= 1 ? MOEX_CRYPTO_WAVE_OPENED_LINE : "";
}

export function moexCryptoWaveRegimeLine(account) {
  if (!hasMoexCryptoWaveAccountLine(account)) return "";
  const r = String(account.regime || "").trim();
  if (!r) return "";
  return REGIME_LINE[r] || `Режим ${r}.`;
}

export function moexCryptoWaveFromStartPctLine(account) {
  if (!hasMoexCryptoWaveAccountLine(account)) return "";
  const seed = parseFeedNumber(account.seed);
  const equity = parseFeedNumber(account.equity);
  if (seed == null || equity == null || seed === 0) return "";
  const pct = ((equity - seed) / seed) * 100;
  const abs = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(pct));
  const sign = pct >= 0 ? "+" : "−";
  return `${sign}${abs}% от старта`;
}

/** Текущая отметка, иначе цена входа. */
export function moexCryptoWaveMarkValue(position) {
  if (positionHasField(position, "mark")) return position.mark;
  if (positionHasField(position, "avg_px")) return position.avg_px;
  return ethOkxMarkValue(position);
}

export function formatMoexCryptoWaveMark(position) {
  const raw = moexCryptoWaveMarkValue(position);
  const n = parseFeedNumber(raw);
  if (n == null) return raw == null || raw === "" ? "—" : String(raw);
  try {
    return new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: 4,
    }).format(n);
  } catch {
    return String(raw).replace(".", ",");
  }
}

/** Кэш бумажной книги (рублёвый буфер), не свободные деньги для вывода. */
export function moexCryptoWaveCashLine(account) {
  if (!hasMoexCryptoWaveAccountLine(account)) return "";
  const n = parseFeedNumber(account.cash);
  if (n == null) return "";
  return `кэш: ${formatMoexCryptoWaveEquity(n)} ₽`;
}

export function moexCryptoWavePositionSide(position) {
  const qty = parseFeedNumber(position?.qty);
  const raw = String(position?.side || "").trim().toLowerCase();
  if (raw === "long") return "long";
  if (qty != null && qty > 0) return "long";
  if (raw === "short") return "short";
  if (qty != null && qty < 0) return "short";
  return raw;
}
