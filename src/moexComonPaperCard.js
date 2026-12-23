/**
 * Карточки «Комон Ансамбль трендов 1× (неквал)» и «Комон Ансамбль трендов 1.5× (квал)».
 * Два отдельных бумажных рублёвых счёта. Главное эквити — NAV с LQDT.
 * Чистый NAV показывается отдельно. Номинал фьючерсов к эквити не прибавляем.
 * Пока id нет в accounts[] — «нет данных», без подстановки стартового банка.
 */

import { equityCurvePoints, hasEquityCurve } from "./equityCurve.js";
import { hasTimeOfDay, timedHistoryPoints } from "./ethOkxCard.js";
import { formatPctRu, parseFeedNumber, RATE_CYCLE_OPENED_LINE } from "./rateCycleCard.js";
import {
  isEmptyEquityField,
  isMoexComonP1,
  isMoexComonP3,
  isMoexComonPaper,
  MOEX_COMON_P1_LOGIC,
  MOEX_COMON_P1_TITLE,
  MOEX_COMON_P3_LOGIC,
  MOEX_COMON_P3_TITLE,
  withMoexComonPaperAliases,
} from "./strategyMeta.js";
import { displayNote, formatMoneyRu, positionHasField } from "./uiCopy.js";

export const MOEX_COMON_PAPER_OPENED_LINE = RATE_CYCLE_OPENED_LINE;

function aliased(account) {
  return withMoexComonPaperAliases(account);
}

function hasNonZeroQty(position) {
  const n = parseFeedNumber(position?.qty ?? position?.signed_qty);
  return n != null && n !== 0;
}

export function normalizeMoexComonPaperSymbol(positionOrSymbol) {
  if (positionOrSymbol == null) return "";
  if (typeof positionOrSymbol === "string") return positionOrSymbol.trim().toUpperCase();
  return String(positionOrSymbol.symbol || positionOrSymbol.secid || positionOrSymbol.code || "")
    .trim()
    .toUpperCase();
}

export function moexComonPaperPositionSide(position) {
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

export function moexComonPaperMarkValue(position) {
  if (positionHasField(position, "mark")) return position.mark;
  if (positionHasField(position, "avg_px")) return position.avg_px;
  return null;
}

export function formatMoexComonPaperMark(position) {
  const raw = moexComonPaperMarkValue(position);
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
    symbol: normalizeMoexComonPaperSymbol(position),
    side: moexComonPaperPositionSide(position),
    qty: absQtyString(position),
    mark: moexComonPaperMarkValue(position),
  };
}

/** Контракты с qty ≠ 0. Нулевые скрыты. avg_px и mark могут отсутствовать. */
export function visibleMoexComonPaperPositions(account) {
  const acc = aliased(account);
  const raw = Array.isArray(acc?.positions) ? acc.positions : [];
  if (!isMoexComonPaper(acc)) return raw;
  const rows = [];
  for (const p of raw) {
    if (!hasNonZeroQty(p)) continue;
    rows.push(displayPosition(p));
  }
  return rows;
}

/** Главное эквити: nav_lqdt_rub, иначе поле equity снимка. */
export function moexComonPaperBookEquity(account) {
  const acc = aliased(account);
  if (!isMoexComonPaper(acc) || acc.no_data) return null;
  const lqdt = parseFeedNumber(acc.nav_lqdt_rub);
  if (lqdt != null) return lqdt;
  return parseFeedNumber(acc.equity);
}

export function moexComonPaperPureNav(account) {
  const acc = aliased(account);
  if (!hasMoexComonPaperAccountLine(acc)) return null;
  return parseFeedNumber(acc.nav_pure_rub);
}

/** Цифры карточки: объект есть и NAV с LQDT / equity не пустой. */
export function hasMoexComonPaperAccountLine(account) {
  const acc = aliased(account);
  if (!isMoexComonPaper(acc)) return false;
  if (acc.no_data) return false;
  if (!isEmptyEquityField(acc.nav_lqdt_rub)) return true;
  return !isEmptyEquityField(acc.equity);
}

export function formatMoexComonPaperEquity(equity) {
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

export function moexComonPaperEquityLine(account) {
  if (!hasMoexComonPaperAccountLine(account)) return "";
  const equity = moexComonPaperBookEquity(account);
  if (equity == null) return "";
  return `${formatMoexComonPaperEquity(equity)} ₽`;
}

/** Отдельная строка чистого NAV. Не подменяет главное эквити. */
export function moexComonPaperPureNavLine(account) {
  if (!hasMoexComonPaperAccountLine(account)) return "";
  const pure = moexComonPaperPureNav(account);
  if (pure == null) return "";
  return `Чистый NAV: ${formatMoexComonPaperEquity(pure)} ₽`;
}

export function moexComonPaperFallbackNote(account) {
  const acc = aliased(account);
  const startCapital = parseFeedNumber(acc?.seed);
  const start = startCapital != null ? formatMoneyRu(startCapital, "RUB") : "1 000 000";
  if (isMoexComonP3(acc)) {
    return `Бумага. ${MOEX_COMON_P3_TITLE}, старт ${start} ₽. ${MOEX_COMON_P3_LOGIC}`;
  }
  return `Бумага. ${MOEX_COMON_P1_TITLE}, старт ${start} ₽. ${MOEX_COMON_P1_LOGIC}`;
}

export function moexComonPaperDescription(account) {
  const note = String(account?.note || "").trim();
  if (note) return displayNote(note, account);
  return moexComonPaperFallbackNote(account);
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

function curvePointEquity(point) {
  if (point == null) return null;
  if (point.nav_lqdt_rub != null && point.nav_lqdt_rub !== "") return point.nav_lqdt_rub;
  return point.equity;
}

function lqdtCurvePoints(account) {
  if (!hasEquityCurve(account)) return [];
  const mapped = (account.equity_curve || []).map((p) => ({
    ...p,
    t: p?.t ?? p?.time,
    equity: curvePointEquity(p),
  }));
  return equityCurvePoints({ equity_curve: mapped });
}

export function moexComonPaperSnapshotPoints(account) {
  const acc = aliased(account);
  if (!isMoexComonPaper(acc)) return [];
  const curve = lqdtCurvePoints(acc);
  if (curve.length) return curve;
  return hourlyOrRawPoints(acc.history);
}

export function moexComonPaperStoredPoints(account, history) {
  const acc = aliased(account);
  if (!isMoexComonPaper(acc)) return [];
  const keys = [`${acc.bot_id}::${acc.account_id}`];
  if (isMoexComonP1(acc)) keys.push("moex_comon_p1::moex_comon_p1");
  if (isMoexComonP3(acc)) keys.push("moex_comon_p3::moex_comon_p3");
  for (const key of keys) {
    const pts = history?.series?.[key]?.points;
    const rows = hourlyOrRawPoints(
      (Array.isArray(pts) ? pts : []).map((p) => ({
        ...p,
        equity: curvePointEquity(p),
      })),
    );
    if (rows.length) return rows;
  }
  return [];
}

/**
 * Кривая карточки: equity_curve по nav_lqdt_rub, иначе history снимка / history.json.
 * Номинал фьючерсов в ряд не входит. Research-цифры не подставляем.
 */
export function moexComonPaperHistoryPoints(account, history) {
  if (!hasMoexComonPaperAccountLine(account)) return [];
  const snap = moexComonPaperSnapshotPoints(account);
  if (snap.length) return snap;
  return moexComonPaperStoredPoints(account, history);
}

export function moexComonPaperOpenedLine(account, chartPoints) {
  if (!hasMoexComonPaperAccountLine(account)) return "";
  if (Array.isArray(chartPoints)) {
    return chartPoints.length <= 1 ? MOEX_COMON_PAPER_OPENED_LINE : "";
  }
  return moexComonPaperHistoryPoints(account).length <= 1 ? MOEX_COMON_PAPER_OPENED_LINE : "";
}

export function moexComonPaperFromStartPctLine(account) {
  if (!hasMoexComonPaperAccountLine(account)) return "";
  const acc = aliased(account);
  const seed = parseFeedNumber(acc.seed);
  const equity = moexComonPaperBookEquity(acc);
  if (seed == null || equity == null || seed === 0) return "";
  const pct = ((equity - seed) / seed) * 100;
  const abs = formatPctRu(Math.abs(pct), 2);
  if (abs == null) return "";
  const sign = pct >= 0 ? "+" : "−";
  return `${sign}${abs}% от старта`;
}

export function moexComonPaperChartMoneyLabel() {
  return "₽";
}
