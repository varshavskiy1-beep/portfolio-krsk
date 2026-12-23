import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import AccountBadges from "./AccountBadges.jsx";
import EquityChart from "./EquityChart.jsx";
import FeedStatus from "./FeedStatus.jsx";
import MayakDetails, { MayakFromStart } from "./MayakDetails.jsx";
import PositionsTable from "./PositionsTable.jsx";
import RateCycleDetails from "./RateCycleDetails.jsx";
import { canonicalCurrency } from "./cashCurrency.js";
import { initialChartMode, persistChartMode } from "./chartPrefs.js";
import { lastEquityValue, resolveChartBase, resolveEquityPoints } from "./equityChartModel.js";
import { cardUpdatedLine } from "./mayakCard.js";
import {
  cnyMomDescription,
  cnyMomFromStartPctLine,
  hasCnyMomAccountLine,
} from "./cnyMomCard.js";
import {
  ethOkxDescription,
  ethOkxEquityLine,
  ethOkxFromStartPctLine,
  hasEthOkxAccountLine,
} from "./ethOkxCard.js";
import {
  hasMoexComonPaperAccountLine,
  moexComonPaperChartMoneyLabel,
  moexComonPaperDescription,
  moexComonPaperEquityLine,
  moexComonPaperFromStartPctLine,
  moexComonPaperPureNavLine,
} from "./moexComonPaperCard.js";
import {
  hasMoexMulti360AccountLine,
  moexMulti360ChartMoneyLabel,
  moexMulti360Description,
  moexMulti360EquityLine,
  moexMulti360FromStartPctLine,
} from "./moexMulti360Card.js";
import {
  hasOfficeSignalsAccountLine,
  officeSignalsDescription,
  officeSignalsEquityLine,
  officeSignalsFromStartPctLine,
} from "./officeSignalsComonCnyCard.js";
import {
  chartMoneyLabel,
  fromStartPctLine,
  hasRateCycleAccountLine,
  rateCycleDescription,
} from "./rateCycleCard.js";
import StitchedCharts from "./StitchedCharts.jsx";
import { stitchPaperPoints } from "./stitchEquity.js";
import StrategyNotFound from "./StrategyNotFound.jsx";
import StrategyPassport from "./StrategyPassport.jsx";

const OfficeSignalsReplaySection = lazy(() => import("./OfficeSignalsReplaySection.jsx"));
import { getPassport } from "./strategyPassport.js";
import {
  cardSubtitle,
  cardTitle,
  chipLabel,
  hasAccountData,
  hasBoxxCash,
  isCnyMomH360,
  isEthOkxMoex,
  isHiddenPortalId,
  isHistoryOnlyRubPaper,
  isMoexComonPaper,
  isMoexCurvesCarrySat,
  isMoexMulti360,
  isOfficeSignalsComonCny,
  isKnownPortalBot,
  isMayak,
  isRfBondsRateCycle,
  mergePortalAccounts,
  showsFreeCash,
  underTitleLabel,
} from "./strategyMeta.js";
import { displayNote, fromCapitalLine } from "./uiCopy.js";

const fmt = (n, currency) => {
  if (n == null || Number.isNaN(n)) return "—";
  try {
    return new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: currency === "RUB" ? 0 : 2,
    }).format(n);
  } catch {
    return String(n);
  }
};
const num = (v) => (v == null || v === "" ? null : Number(v));

function LimitsTable({ limits }) {
  if (!limits?.length) return null;
  return (
    <>
      <h3 className="subhead">Лимитки (ещё не позиция)</h3>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Тикер</th>
              <th>Цена лимита</th>
              <th>Нотионал</th>
            </tr>
          </thead>
          <tbody>
            {limits.map((l) => (
              <tr key={l.id || l.symbol}>
                <td>{l.symbol}</td>
                <td>{l.limit}</td>
                <td>{l.notional}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function AccountBlock({ a, points, history, backtests, generatedAt }) {
  const [mode, setMode] = useState(initialChartMode);
  const [fs, setFs] = useState(false);
  const currency = canonicalCurrency(a);
  const title = cardTitle(a);
  const subtitle = cardSubtitle(a);
  const idUnderTitle = underTitleLabel(a);
  const hasData = hasAccountData(a);
  const historyCard = isHistoryOnlyRubPaper(a);
  const showLine = isRfBondsRateCycle(a)
    ? hasRateCycleAccountLine(a)
    : isCnyMomH360(a)
      ? hasCnyMomAccountLine(a)
      : isEthOkxMoex(a)
        ? hasEthOkxAccountLine(a)
        : isOfficeSignalsComonCny(a)
          ? hasOfficeSignalsAccountLine(a)
          : isMoexMulti360(a)
            ? hasMoexMulti360AccountLine(a)
            : isMoexComonPaper(a)
              ? hasMoexComonPaperAccountLine(a)
              : hasData;
  const fromStart = isRfBondsRateCycle(a)
    ? fromStartPctLine(a)
    : isCnyMomH360(a)
      ? cnyMomFromStartPctLine(a)
      : isEthOkxMoex(a)
        ? ethOkxFromStartPctLine(a)
        : isOfficeSignalsComonCny(a)
          ? officeSignalsFromStartPctLine(a)
          : isMoexMulti360(a)
            ? moexMulti360FromStartPctLine(a)
            : isMoexComonPaper(a)
              ? moexComonPaperFromStartPctLine(a)
              : "";
  const noteText = isRfBondsRateCycle(a)
    ? rateCycleDescription(a)
    : isCnyMomH360(a)
      ? cnyMomDescription(a)
      : isEthOkxMoex(a)
        ? ethOkxDescription(a)
        : isOfficeSignalsComonCny(a)
          ? officeSignalsDescription(a)
          : isMoexMulti360(a)
            ? moexMulti360Description(a)
            : isMoexComonPaper(a)
              ? moexComonPaperDescription(a)
              : "";
  const pureNavLine = isMoexComonPaper(a) && showLine ? moexComonPaperPureNavLine(a) : "";
  const equity = showLine ? lastEquityValue(a) : null;
  const seed = showLine ? num(a.seed) : null;
  const delta = equity != null && seed != null ? equity - seed : null;
  const pct = delta != null && seed ? (delta / seed) * 100 : null;
  const chartBase = showLine ? resolveChartBase(a, points, backtests) : { base: null, caption: null };

  useEffect(() => {
    if (!fs) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setFs(false);
    };
    const y = window.scrollY;
    const root = document.documentElement;
    root.classList.add("chart-fs-open");
    document.body.classList.add("chart-fs-open");
    document.body.style.top = `-${y}px`;
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("chart-fs-open");
      document.body.classList.remove("chart-fs-open");
      document.body.style.top = "";
      window.removeEventListener("keydown", onKey);
      window.scrollTo(0, y);
    };
  }, [fs]);

  return (
    <section className="card strategy-account">
      <div className="row">
        <strong>{title}</strong>
        <AccountBadges account={a} currency={currency} />
      </div>
      {subtitle ? <div className="account-subtitle">{subtitle}</div> : null}
      <MayakDetails account={a} hasData={hasData} />
      {idUnderTitle ? <div className="bot-label">{idUnderTitle}</div> : null}
      <div className="equity">
        {!showLine
          ? "нет данных"
          : equity == null
            ? "нет переоценки"
            : historyCard
              ? isEthOkxMoex(a)
                ? ethOkxEquityLine(a)
                : isOfficeSignalsComonCny(a)
                  ? officeSignalsEquityLine(a)
                  : isMoexMulti360(a)
                    ? moexMulti360EquityLine(a)
                    : isMoexComonPaper(a)
                      ? moexComonPaperEquityLine(a)
                      : `${fmt(equity, "RUB")} ₽`
              : `${fmt(equity, currency)} ${currency}`}
      </div>
      {pureNavLine ? <div className="updated">{pureNavLine}</div> : null}
      {showLine && seed != null && historyCard && fromStart ? (
        <div className={`delta ${delta >= 0 ? "pos" : "neg"}`}>{fromStart}</div>
      ) : null}
      <RateCycleDetails account={a} historyPoints={points} />
      {showLine && seed != null && delta != null && !isMayak(a) && !historyCard ? (
        <div className={`delta ${delta >= 0 ? "pos" : "neg"}`}>
          {fromCapitalLine({ seed, currency, delta, pct })}
        </div>
      ) : null}
      {showLine && cardUpdatedLine(a) ? (
        <div className="updated">{cardUpdatedLine(a)}</div>
      ) : null}
      {showLine && hasBoxxCash(a) ? (
        <div className="updated">
          BOXX (кэш): {fmt(num(a.boxx_usd), currency)} {currency}
        </div>
      ) : null}
      {showLine && showsFreeCash(a) ? (
        <div className="updated">
          кэш: {fmt(num(a.cash), currency)} {currency}
        </div>
      ) : null}

      <h3 className="subhead">График эквити</h3>
      <div className={`chart-panel ${fs ? "chart-panel-fs" : ""}`}>
        <div className="chart-toolbar">
          <button
            type="button"
            className={`chip tiny ${mode === "money" ? "active" : ""}`}
            onClick={() => {
              setMode("money");
              persistChartMode("money");
            }}
          >
            {isMoexMulti360(a)
              ? moexMulti360ChartMoneyLabel()
              : isMoexComonPaper(a)
                ? moexComonPaperChartMoneyLabel()
                : chartMoneyLabel(a)}
          </button>
          <button
            type="button"
            className={`chip tiny ${mode === "pct" ? "active" : ""}`}
            onClick={() => {
              setMode("pct");
              persistChartMode("pct");
            }}
          >
            В %
          </button>
          <button type="button" className="chip tiny accent" onClick={() => setFs((v) => !v)}>
            {fs ? "Свернуть" : "На весь экран"}
          </button>
          {fs ? (
            <span className="chart-hint">
              <span className="hint-esc">Esc — закрыть</span>
              <span className="hint-rotate">Поверните телефон</span>
            </span>
          ) : null}
        </div>
        <EquityChart
          key={fs ? "fs" : "norm"}
          points={points}
          seed={chartBase.base}
          currency={currency}
          mode={mode}
          fill={fs}
          height={280}
          priceDigits={
            isEthOkxMoex(a) || isOfficeSignalsComonCny(a) || isMoexMulti360(a) || isMoexComonPaper(a)
              ? 2
              : undefined
          }
          baseCaption={mode === "pct" ? chartBase.caption : null}
        />
      </div>
      <StitchedCharts
        account={a}
        paperPoints={stitchPaperPoints(a, points, history)}
        backtests={backtests}
        generatedAt={generatedAt}
      />
      <MayakFromStart account={a} hasData={hasData} />

      <h3 className="subhead">Открытые позиции</h3>
      {historyCard ? (
        <>
          <PositionsTable positions={a.positions || []} botId={a.bot_id} account={a} />
          {showLine ? <LimitsTable limits={a.pending_limits || []} /> : null}
        </>
      ) : hasData ? (
        <>
          <PositionsTable positions={a.positions || []} botId={a.bot_id} account={a} />
          <LimitsTable limits={a.pending_limits || []} />
        </>
      ) : (
        <p className="muted">нет данных</p>
      )}
      {historyCard && showLine ? (
        <p className="note">{noteText}</p>
      ) : hasData && a.note ? (
        <p className="note">{displayNote(a.note, a)}</p>
      ) : null}
    </section>
  );
}

export default function StrategyPage({
  botId,
  data,
  history,
  backtests,
  fetchedAt,
  feedSource,
  loadError,
  onRetry,
  onBack,
}) {
  const accounts = useMemo(
    () => mergePortalAccounts(data?.accounts || []).filter((a) => a.bot_id === botId),
    [data, botId],
  );
  const logic =
    (data?.manifest || []).find((m) => m.bot_id === botId && !isHiddenPortalId(m.bot_id))
      ?.logic || "";
  const pointsFor = (a) => resolveEquityPoints(a, history);

  if (isHiddenPortalId(botId) || (!accounts.length && !isKnownPortalBot(botId))) {
    return <StrategyNotFound onBack={onBack} />;
  }

  const passport = getPassport(botId, logic);
  const pageTitle = chipLabel(botId);

  return (
    <div className="wrap strategy-page">
      <button type="button" className="chip back-chip" onClick={onBack}>
        ← Все стратегии
      </button>
      <header>
        <h1>{pageTitle}</h1>
        {pageTitle !== botId && !isMoexCurvesCarrySat(botId) && !isMoexComonPaper(botId) ? (
          <p className="strategy-title">{botId}</p>
        ) : null}
        {pageTitle === botId && passport.title !== botId ? (
          <p className="strategy-title">{passport.title}</p>
        ) : null}
        <FeedStatus
          generatedAt={data.generated_at}
          fetchedAt={fetchedAt}
          source={feedSource}
          error={loadError}
          onRetry={onRetry}
        />
      </header>

      <StrategyPassport
        botId={botId}
        logic={logic}
        generatedAt={data.generated_at}
        account={accounts[0] || null}
      />

      {isOfficeSignalsComonCny({ bot_id: botId }) ? (
        <Suspense fallback={<p className="muted">Загрузка исторического replay…</p>}>
          <OfficeSignalsReplaySection />
        </Suspense>
      ) : null}

      {accounts.map((a) => (
        <AccountBlock
          key={`${a.bot_id}-${a.account_id}`}
          a={a}
          points={pointsFor(a)}
          history={history}
          backtests={backtests}
          generatedAt={data.generated_at}
        />
      ))}
    </div>
  );
}
