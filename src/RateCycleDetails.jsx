import { cnyMomOpenedLine } from "./cnyMomCard.js";
import { ethOkxOpenedLine } from "./ethOkxCard.js";
import { fortsRadarCashLine, fortsRadarOpenedLine, fortsRadarRegimeLine } from "./fortsRadar15Card.js";
import { historyResetLine } from "./historyReset.js";
import { moexMulti360CollateralLine, moexMulti360OpenedLine } from "./moexMulti360Card.js";
import { officeSignalsOpenedLine, officeSignalsRegimeLine } from "./officeSignalsComonCnyCard.js";
import { rateCycleOpenedLine } from "./rateCycleCard.js";
import {
  isCnyMomH360,
  isEthOkxMoex,
  isFortsRadar15,
  isMoexMulti360,
  isOfficeSignalsComonCny,
  isRfBondsRateCycle,
} from "./strategyMeta.js";

/** Подпись «счёт только открыт» / «счёт обнулён», пока в history один день. */
export default function RateCycleDetails({ account, historyPoints }) {
  const opened = isRfBondsRateCycle(account)
    ? rateCycleOpenedLine(account)
    : isCnyMomH360(account)
      ? cnyMomOpenedLine(account, historyPoints)
      : isEthOkxMoex(account)
        ? ethOkxOpenedLine(account)
        : isOfficeSignalsComonCny(account)
          ? officeSignalsOpenedLine(account)
          : isMoexMulti360(account)
            ? moexMulti360OpenedLine(account, historyPoints)
            : isFortsRadar15(account)
              ? fortsRadarOpenedLine(account, historyPoints)
              : historyResetLine(account, historyPoints);
  const regime = isOfficeSignalsComonCny(account)
    ? officeSignalsRegimeLine(account)
    : isFortsRadar15(account)
      ? fortsRadarRegimeLine(account)
      : "";
  const cash = isFortsRadar15(account) ? fortsRadarCashLine(account) : "";
  const collateral = isMoexMulti360(account) ? moexMulti360CollateralLine(account) : "";
  if (!opened && !regime && !collateral && !cash) return null;
  return (
    <>
      {regime ? <div className="updated rate-cycle-opened">{regime}</div> : null}
      {cash ? <div className="updated rate-cycle-opened">{cash}</div> : null}
      {collateral ? <div className="updated rate-cycle-opened">{collateral}</div> : null}
      {opened ? <div className="updated rate-cycle-opened">{opened}</div> : null}
    </>
  );
}
