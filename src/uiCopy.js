/**
 * Пользовательские подписи. Слово seed в интерфейсе не показываем:
 * это стартовый / начальный капитал счёта. Поле JSON `seed` не трогаем.
 */

import {
  MOEX_COMON_P1_TITLE,
  MOEX_COMON_P3_TITLE,
  MOEX_CURVES_CARRY_TITLE,
  MOEX_QUAD_360_OIL_TITLE,
} from "./strategyMeta.js";

export function formatMoneyRu(n, currency) {
  if (n == null || Number.isNaN(n)) return "—";
  try {
    return new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: currency === "RUB" ? 0 : 2,
    }).format(n);
  } catch {
    return String(n);
  }
}

/** «от начального капитала 1 500 000» + опционально дельта. */
export function fromCapitalLine({ seed, currency, delta, pct }) {
  const seedTxt = formatMoneyRu(seed, currency);
  let line = `от начального капитала ${seedTxt}`;
  if (delta == null || Number.isNaN(delta)) return line;
  const sign = delta >= 0 ? "+" : "";
  const pctPart =
    pct != null && !Number.isNaN(pct)
      ? ` (${pct >= 0 ? "+" : "−"}${new Intl.NumberFormat("ru-RU", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(Math.abs(pct))}%)`
      : "";
  return `${line}: ${sign}${formatMoneyRu(delta, currency)}${pctPart}`;
}

/** Счета, где фид ещё пишет USD, а карточка должна показывать USDT. */
const USDT_ACCOUNT_COPY_IDS = new Set([
  "young_bounce_combo",
]);

function isUsdtAccountCopy(account) {
  if (!account) return false;
  if (typeof account === "string") return USDT_ACCOUNT_COPY_IDS.has(account);
  return USDT_ACCOUNT_COPY_IDS.has(account.bot_id) || USDT_ACCOUNT_COPY_IDS.has(account.account_id);
}

/** В текстах фида про валюту счёта: retired USDT-счета → USDT; USD-счета не трогаем. */
export function rewriteAccountCurrencyCopy(text, account) {
  if (text == null || text === "") return "";
  const raw = String(text);
  if (!isUsdtAccountCopy(account)) return raw;
  return raw.replace(/\$\s?(?=\d)/g, "").replace(/\bUSD\b/g, "USDT");
}

const OIL_TITLE_PLACEHOLDER = "\u0000OIL_TITLE\u0000";
const OIL_FEED_NAME_LEGACY = [
  "Кватро-360 + Нефть (BFLY+VIX20)",
  "Кватро + нефть",
  "Кватро-360 + Нефть",
];

/** Старые имена нефти из ленты → текущий заголовок. Уже верное имя и «как у Кватро-360» не трогаем. JSON не меняем. */
export function rewriteMoexQuad360OilVisibleName(text) {
  let out = String(text ?? "");
  out = out.split(MOEX_QUAD_360_OIL_TITLE).join(OIL_TITLE_PLACEHOLDER);
  for (const legacy of OIL_FEED_NAME_LEGACY) {
    out = out.split(legacy).join(OIL_TITLE_PLACEHOLDER);
  }
  return out.split(OIL_TITLE_PLACEHOLDER).join(MOEX_QUAD_360_OIL_TITLE);
}

const CURVES_TITLE_PLACEHOLDER = "\u0000CURVES_TITLE\u0000";
const CURVES_FEED_NAME_LEGACY = [
  "«MOEX Кривые и Кэрри» (SAT-A)",
  "MOEX Кривые и Кэрри (SAT-A)",
  "«MOEX Кривые и Кэрри»",
  "MOEX Кривые и Кэрри",
];

/** Старое имя спутника из ленты → «Спутник «MOEX Кривые и Кэрри»». JSON не меняем. */
export function rewriteCurvesCarryVisibleName(text) {
  let out = String(text ?? "");
  out = out.split(MOEX_CURVES_CARRY_TITLE).join(CURVES_TITLE_PLACEHOLDER);
  for (const legacy of CURVES_FEED_NAME_LEGACY) {
    out = out.split(legacy).join(CURVES_TITLE_PLACEHOLDER);
  }
  return out.split(CURVES_TITLE_PLACEHOLDER).join(MOEX_CURVES_CARRY_TITLE);
}

const COMON_P1_TITLE_PLACEHOLDER = "\u0000COMON_P1_TITLE\u0000";
const COMON_P3_TITLE_PLACEHOLDER = "\u0000COMON_P3_TITLE\u0000";
const COMON_P1_FEED_NAME_LEGACY = [
  "MOEX Comon P1 · неквал 1.0×",
  "MOEX Comon P1",
];
const COMON_P3_FEED_NAME_LEGACY = [
  "MOEX Comon P3 · квал 1.5×",
  "MOEX Comon P3",
];

/** Старые имена P1/P3 из ленты → утверждённые видимые заголовки. JSON не меняем. */
export function rewriteMoexComonPaperVisibleName(text) {
  let out = String(text ?? "");
  out = out.split(MOEX_COMON_P1_TITLE).join(COMON_P1_TITLE_PLACEHOLDER);
  out = out.split(MOEX_COMON_P3_TITLE).join(COMON_P3_TITLE_PLACEHOLDER);
  for (const legacy of COMON_P1_FEED_NAME_LEGACY) {
    out = out.split(legacy).join(COMON_P1_TITLE_PLACEHOLDER);
  }
  for (const legacy of COMON_P3_FEED_NAME_LEGACY) {
    out = out.split(legacy).join(COMON_P3_TITLE_PLACEHOLDER);
  }
  return out
    .split(COMON_P1_TITLE_PLACEHOLDER)
    .join(MOEX_COMON_P1_TITLE)
    .split(COMON_P3_TITLE_PLACEHOLDER)
    .join(MOEX_COMON_P3_TITLE);
}

/** Технические note из снимка: seed → «начальный капитал», без сырых id; валюта — по инструменту. */
export function displayNote(note, account) {
  if (note == null || note === "") return "";
  const cleaned = String(note)
    .replace(/\bseed\b/gi, "начальный капитал")
    .replace(/\bmir_caps\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return rewriteMoexComonPaperVisibleName(
    rewriteCurvesCarryVisibleName(
      rewriteMoexQuad360OilVisibleName(rewriteAccountCurrencyCopy(cleaned, account)),
    ),
  );
}

/** Паттерны позиций: короткие русские подписи, значение не врём. */
export const PATTERN_LABEL = {
  crash: "обвал",
  listing_dump: "дамп листинга",
};

export function patternLabel(pattern) {
  if (pattern == null || pattern === "") return "—";
  return PATTERN_LABEL[pattern] || String(pattern);
}

export function sideLabel(side) {
  if (side === "long") return "лонг";
  if (side === "short") return "шорт";
  return side == null || side === "" ? "—" : String(side);
}

export function positionHasField(position, field) {
  if (!position) return false;
  const v = position[field];
  return v != null && v !== "";
}
