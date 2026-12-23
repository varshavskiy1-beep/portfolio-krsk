import { visibleCnyMomPositions } from "./cnyMomCard.js";
import { formatEthOkxMark, visibleEthOkxPositions } from "./ethOkxCard.js";
import { emptyPositionsHint } from "./mayakCard.js";
import {
  formatMoexComonPaperMark,
  moexComonPaperPositionSide,
  visibleMoexComonPaperPositions,
} from "./moexComonPaperCard.js";
import {
  formatMoexMulti360Mark,
  moexMulti360PositionSide,
  visibleMoexMulti360Positions,
} from "./moexMulti360Card.js";
import {
  formatOfficeSignalsMark,
  officeSignalsPositionSide,
  visibleOfficeSignalsPositions,
} from "./officeSignalsComonCnyCard.js";
import { visibleRateCyclePositions } from "./rateCycleCard.js";
import {
  isCnyMomH360,
  isEthOkxMoex,
  isMayak,
  isMoexComonPaper,
  isMoexMulti360,
  isOfficeSignalsComonCny,
  isRfBondsRateCycle,
} from "./strategyMeta.js";
import { formatMoneyRu, patternLabel, positionHasField, sideLabel } from "./uiCopy.js";

/**
 * Таблица позиций. mark, pattern, value_usd и value_rub — только если есть хотя бы у одной строки.
 * compact: карточка на главной (без стопа, без текста «позиций нет»).
 * desyatka_earn_paper: тикер, сторона, qty строкой, avg_px и/или value_usd если есть.
 * cycle_6040_paper: DIVD|SBLB|LQDT, long, qty строкой, avg_px и/или value_rub если есть.
 * rf_conservative_comon: SBMX|SBRB|LQDT, long, qty строкой, avg_px и/или value_rub если есть.
 * Маяк: тикер, лонг, qty строкой; цен нет — колонку не рисуем; пустой стакан в hard/protect не ошибка.
 * Цикл ставки 80/20: только OBLG/SBRB/CR; индексы отфильтрованы; пустая таблица нейтральная.
 * Юань 360: LQDT и CR с qty ≠ 0; индексы отфильтрованы.
 * ETH по сигналу OKX: qty ≠ 0; цена — текущая отметка, не вход; LQDT не выдумываем.
 * Сигналы Офиса: акции TQBR, MM*, CR*, FMMM/LQDT с qty ≠ 0; IMOEXF скрыт; номинал фьючерса не суммируется.
 * Кватро/Трио/Кватро+Нефть: залог ОФЗ + фьючерсы CR/IMOEXF/GLDRUBF/EH/BR/GN/MM с qty ≠ 0; шорт штатен.
 * SAT-A: ОФЗ, NGM/GN/UCNY и ноги акций RF_CS_DIV с qty ≠ 0; шорт штатен.
 * MOEX Comon P1/P3: контракты с qty ≠ 0; avg_px и mark могут отсутствовать.
 */
export default function PositionsTable({ positions, compact = false, botId, account }) {
  const acc = account || { bot_id: botId };
  const mayak = isMayak(acc);
  const rateCycle = isRfBondsRateCycle(acc);
  const cnyMom = isCnyMomH360(acc);
  const ethOkx = isEthOkxMoex(acc);
  const officeSignals = isOfficeSignalsComonCny(acc);
  const moexMulti = isMoexMulti360(acc);
  const moexComon = isMoexComonPaper(acc);
  const paperBook = rateCycle || cnyMom || ethOkx || officeSignals || moexMulti || moexComon;
  const markBook = ethOkx || officeSignals || moexMulti || moexComon;
  const rows = rateCycle
    ? visibleRateCyclePositions({ ...acc, positions: positions || acc.positions })
    : cnyMom
      ? visibleCnyMomPositions({ ...acc, positions: positions || acc.positions })
      : ethOkx
        ? visibleEthOkxPositions({ ...acc, positions: positions || acc.positions })
        : officeSignals
          ? visibleOfficeSignalsPositions({ ...acc, positions: positions || acc.positions })
          : moexMulti
            ? visibleMoexMulti360Positions({ ...acc, positions: positions || acc.positions })
            : moexComon
              ? visibleMoexComonPaperPositions({ ...acc, positions: positions || acc.positions })
              : positions;
  if (!rows?.length) {
    if (paperBook) {
      return (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{compact ? "Позиция" : "Инструмент"}</th>
                <th>Сторона</th>
                <th>Кол-во</th>
                <th>{markBook ? "Цена (отметка)" : compact ? "Цена" : "Цена пая / контракта"}</th>
              </tr>
            </thead>
            <tbody />
          </table>
        </div>
      );
    }
    if (mayak) {
      const hint = emptyPositionsHint(acc);
      if (compact && hint !== "в деньгах (LQDT)") return null;
      return <p className="muted">{hint}</p>;
    }
    return compact ? null : <p className="muted">Открытых позиций сейчас нет.</p>;
  }

  const showMark = markBook ? false : rows.some((p) => positionHasField(p, "mark"));
  const showPattern = rows.some((p) => positionHasField(p, "pattern"));
  const showValueUsd = markBook ? false : rows.some((p) => positionHasField(p, "value_usd"));
  const showValueRub = markBook ? false : rows.some((p) => positionHasField(p, "value_rub"));
  const showAvgPx = mayak ? rows.some((p) => positionHasField(p, "avg_px")) : true;
  const showStop = compact ? false : mayak || moexComon ? rows.some((p) => positionHasField(p, "stop_px")) : true;
  const priceHead = markBook
    ? "Цена (отметка)"
    : paperBook
      ? compact
        ? "Цена"
        : "Цена пая / контракта"
      : compact
        ? "Цена"
        : "Цена входа";
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>{compact ? "Позиция" : "Инструмент"}</th>
            <th>Сторона</th>
            <th>Кол-во</th>
            {showAvgPx ? <th>{priceHead}</th> : null}
            {showValueUsd ? <th>Стоимость, $</th> : null}
            {showValueRub ? <th>Стоимость, ₽</th> : null}
            {showMark ? <th>Рынок</th> : null}
            {showPattern ? <th>Паттерн</th> : null}
            {showStop ? <th>Стоп</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((p, i) => (
            <tr key={p.position_id || `${p.symbol}-${i}`}>
              <td>{p.symbol}</td>
              <td>
                {sideLabel(
                  officeSignals
                    ? officeSignalsPositionSide(p)
                    : moexMulti
                      ? moexMulti360PositionSide(p)
                      : moexComon
                        ? moexComonPaperPositionSide(p)
                        : p.side,
                )}
              </td>
              <td>{p.qty == null || p.qty === "" ? "" : String(p.qty)}</td>
              {showAvgPx ? (
                <td>
                  {ethOkx
                    ? formatEthOkxMark(p)
                    : officeSignals
                      ? formatOfficeSignalsMark(p)
                      : moexMulti
                        ? formatMoexMulti360Mark(p)
                        : moexComon
                          ? formatMoexComonPaperMark(p)
                          : (p.avg_px ?? "—")}
                </td>
              ) : null}
              {showValueUsd ? (
                <td>{formatMoneyRu(Number(p.value_usd), "USD")}</td>
              ) : null}
              {showValueRub ? (
                <td>{formatMoneyRu(Number(p.value_rub), "RUB")}</td>
              ) : null}
              {showMark ? <td>{p.mark ?? "—"}</td> : null}
              {showPattern ? <td>{patternLabel(p.pattern)}</td> : null}
              {showStop ? <td>{p.stop_px ?? "—"}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
