/**
 * Карточка «Радар FORTS-15»: бумажный рублёвый счёт.
 * Эквити = NAV книги (cash + LQDT + unrealized VM). Номинал фьючерсов FORTS
 * к equity повторно не прибавляем. Пул радара меняется каждый месяц — allowlist
 * из 15 тикеров в таблицу не зашиваем.
 */

import { equityCurvePoints, hasEquityCurve } from "./equityCurve.js";
import { hasTimeOfDay, timedHistoryPoints } from "./ethOkxCard.js";
import { parseFeedNumber, RATE_CYCLE_OPENED_LINE } from "./rateCycleCard.js";
import {
  FORTS_RADAR_15_LOGIC,
  FORTS_RADAR_15_SERIES_KEY,
  isEmptyEquityField,
  isFortsRadar15,
} from "./strategyMeta.js";
import { displayNote, formatMoneyRu, positionHasField } from "./uiCopy.js";

export const FORTS_RADAR_OPENED_LINE = RATE_CYCLE_OPENED_LINE;

export const FORTS_RADAR_15_REGIMES = {
  LQDT_PARK: "LQDT_PARK",
  FORTS_ACTIVE: "FORTS_ACTIVE",
  HALTED: "HALTED",
};

const REGIME_LINE = {
  LQDT_PARK: "Режим LQDT_PARK: нет открытых фьючерсных позиций, капитал в LQDT и ~10% рубли.",
  FORTS_ACTIVE: "Режим FORTS_ACTIVE: открыты фьючерсные позиции FORTS поверх залога LQDT.",
  HALTED: "Режим HALTED: остановлен по защитному стопу или аварии.",
};

/** Стандартный срочный: код актива + буква месяца FORTS + 1–2 цифры года. */
const DATED_RFUD = /^[A-Z]{1,8}[FGHJKMNQUVXZ]\d{1,2}$/;
/** Вечные *F (SBERF, GAZPF, IMOEXF, GLDRUBF, …). */
const PERP_RFUD = /^[A-Z]{2,12}F$/;

export function normalizeFortsRadarSymbol(positionOrSymbol) {
  if (positionOrSymbol == null) return "";
  if (typeof positionOrSymbol === "string") return positionOrSymbol.trim().toUpperCase();
  return String(positionOrSymbol.symbol || positionOrSymbol.secid || positionOrSymbol.code || "")
    .trim()
    .toUpperCase();
}

export function isFortsRadarLqdtSymbol(symbol) {
  return normalizeFortsRadarSymbol(symbol) === "LQDT";
}

/** Динамический контракт MOEX FORTS RFUD, без закрытого списка из 15 тикеров. */
export function isFortsRadarFuturesSymbol(symbol) {
  const s = normalizeFortsRadarSymbol(symbol);
  if (!s || s === "LQDT") return false;
  return DATED_RFUD.test(s) || PERP_RFUD.test(s);
}

export function isFortsRadarPaperSymbol(symbol) {
  return isFortsRadarLqdtSymbol(symbol) || isFortsRadarFuturesSymbol(symbol);
}

function hasNonZeroQty(position) {
  const n = parseFeedNumber(position?.qty ?? position?.signed_qty);
  return n != null && n !== 0;
}

export function fortsRadarPositionSide(position) {
  const qty = parseFeedNumber(position?.qty ?? position?.signed_qty);
  const raw = String(position?.side || "").trim().toLowerCase();
  if (qty != null && qty < 0) return "short";
  if (raw === "short") return "short";
  if (raw === "long") return "long";
  if (qty != null && qty > 0) return "long";
  return raw;
}

function absQtyString(position) {
  const n = parseFeedNumber(position?.qty ?? position?.signed_qty);
  if (n == null) {
    const raw = position?.qty;
    return raw == null || raw === "" ? "" : String(raw);
  }
  return String(Math.abs(n));
}

export function fortsRadarMarkValue(position) {
  if (positionHasField(position, "mark")) return position.mark;
  if (positionHasField(position, "avg_px")) return position.avg_px;
  return null;
}

export function formatFortsRadarMark(position) {
  const raw = fortsRadarMarkValue(position);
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

function displayPosition(position) {
  return {
    ...position,
    symbol: normalizeFortsRadarSymbol(position),
    side: isFortsRadarLqdtSymbol(position) ? "long" : fortsRadarPositionSide(position),
    qty: absQtyString(position),
    mark: fortsRadarMarkValue(position),
  };
}

/** LQDT (long) и любые динамические FORTS long/short; qty === 0 скрыты. */
export function visibleFortsRadarPositions(account) {
  const raw = Array.isArray(account?.positions) ? account.positions : [];
  if (!isFortsRadar15(account)) return raw;
  const rows = [];
  for (const p of raw) {
    if (!hasNonZeroQty(p)) continue;
    if (!isFortsRadarPaperSymbol(p)) continue;
    rows.push(displayPosition(p));
  }
  return rows;
}

/** Цифры карточки: объект есть и equity не пустой. */
export function hasFortsRadarAccountLine(account) {
  if (!isFortsRadar15(account)) return false;
  if (account.no_data) return false;
  return !isEmptyEquityField(account.equity);
}

export function formatFortsRadarEquity(equity) {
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

export function fortsRadarEquityLine(account) {
  if (!hasFortsRadarAccountLine(account)) return "";
  return `${formatFortsRadarEquity(account.equity)} ₽`;
}

export function fortsRadarCashLine(account) {
  if (!hasFortsRadarAccountLine(account)) return "";
  const n = parseFeedNumber(account.cash);
  if (n == null) return "";
  return `кэш: ${formatFortsRadarEquity(n)} ₽`;
}

export function fortsRadarFallbackNote(account) {
  const seed = parseFeedNumber(account?.seed);
  const start = seed != null ? formatMoneyRu(seed, "RUB") : "3 000 000";
  return `Бумага. «Радар FORTS-15», старт ${start} ₽. ${FORTS_RADAR_15_LOGIC}`;
}

export function fortsRadarDescription(account) {
  const note = String(account?.note || "").trim();
  if (note) return displayNote(note, account);
  return fortsRadarFallbackNote(account);
}

function validCurvePoints(rows) {
  return (Array.isArray(rows) ? rows : []).filter(
    (p) => p && (p.t || p.time) && p.equity != null && p.equity !== "",
  );
}

function hourlyOrRawPoints(rows) {
  const raw = validCurvePoints(rows);
  if (!raw.length) return [];
  if (raw.every(hasTimeOfDay)) return timedHistoryPoints(raw);
  const timed = timedHistoryPoints(raw.filter(hasTimeOfDay));
  if (timed.length) return timed;
  return raw;
}

export function fortsRadarSnapshotPoints(account) {
  if (!isFortsRadar15(account)) return [];
  if (hasEquityCurve(account)) {
    const curve = equityCurvePoints(account);
    if (curve.length) return curve;
  }
  return hourlyOrRawPoints(account.history);
}

export function fortsRadarStoredPoints(account, history) {
  if (!isFortsRadar15(account)) return [];
  const keys = [FORTS_RADAR_15_SERIES_KEY, `${account.bot_id}::${account.account_id}`];
  const seen = new Set();
  for (const key of keys) {
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const pts = history?.series?.[key]?.points;
    const rows = hourlyOrRawPoints(pts);
    if (rows.length) return rows;
  }
  return [];
}

/**
 * Бумажная кривая: equity_curve / history снимка, иначе history.series.
 * Номинал фьючерсов в ряд не входит.
 */
export function fortsRadarHistoryPoints(account, history) {
  if (!hasFortsRadarAccountLine(account)) return [];
  const snap = fortsRadarSnapshotPoints(account);
  if (snap.length) return snap;
  return fortsRadarStoredPoints(account, history);
}

export function fortsRadarOpenedLine(account, chartPoints) {
  if (!hasFortsRadarAccountLine(account)) return "";
  if (Array.isArray(chartPoints)) {
    return chartPoints.length <= 1 ? FORTS_RADAR_OPENED_LINE : "";
  }
  return fortsRadarHistoryPoints(account).length <= 1 ? FORTS_RADAR_OPENED_LINE : "";
}

export function fortsRadarRegimeLine(account) {
  if (!hasFortsRadarAccountLine(account)) return "";
  const r = String(account.regime || "").trim();
  if (!r) return "";
  return REGIME_LINE[r] || `Режим ${r}.`;
}

export function fortsRadarFromStartPctLine(account) {
  if (!hasFortsRadarAccountLine(account)) return "";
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

export function fortsRadarChartMoneyLabel() {
  return "₽";
}

export function fortsRadarBookEquity(account) {
  if (!hasFortsRadarAccountLine(account)) return null;
  return parseFeedNumber(account.equity);
}
