# portfolio-krsk backtests — MANIFEST (2026-10-17, пакет 2)

Schema `backtest_equity.v1`, `backtests.json` sha256 1d72cc20…2268. Проверено portal `src/stitchEquity.js` (клон @8a3ecdd8): все 8 серий ok.

| key | валюта/старт | период | шов | источник | IS/WF | издержки | csv sha256 |
|---|---|---|---|---|---|---|---|
| oac_paper::oac_paper | USD 10 000 | 2024-10-24…2026-09-24 (481) | 1 д | WORK@0bc436a0 m1_nav_base.csv | параметры заданы заранее, весь период | 5 б.п. + проскальзывание 10/25 б.п., BOXX 2 б.п., Open t+1 | ff1f1735… |
| desyatka_earn_paper::desyatka_earn_paper | USD 10 000 | 2024-10-04…2026-12-01 (541) | 1 д | WORK PR #770 @567a1ba, engine 21fcf523, OCC | IS | 5 б.п. + 10 б.п., Open t+1 | b5f6366e… |
| three_robots_okx_nasdaq_1h::paper_block2 | USDT 10 000 | 2026-05-01…2026-10-14 (113) | 1 д | WORK@8967c62725 run_block2_livelike_backtest.py, перезапуск | IS до 09-08, OOS 09-08…10-14 | 3 б.п. на \|Δpos\|; funding нет (см. ниже) | b4e51ee5… |
| cycle_6040_paper::cycle_6040_paper | RUB 1 000 000 | 2016-09-29…2026-09-29 (3653) | 2 д | WORK@bc8e4c1f nav_replica.csv | IS | фонды 1,3%/0,9% год., комиссия 0,10% | 9f17a64a… |
| rf_conservative_comon::rf_conservative_comon | RUB 50 000 | 2019-09-30…2026-09-29 (1755) | 2 д | WORK@67c19d7f golden_account_50k.csv | IS | 6 б.п., целые паи | 9c06cacb… |
| rf_bonds_rate_cycle::rf_bonds_rate_cycle | RUB 300 000 | 2019-06-21…2026-10-09, недельно (378) | 0 д | WORK@a752acc replay бота = эталон | IS (половины: 10,6% / 15,6% CAGR) | 12 б.п. облигации, 5 б.п. юань | 0be637ef… |
| eth_okx_moex::eth_okx_moex | RUB 300 000 | 2025-11-18…2026-11-09 (327) | 1 д | WORK PR #770 @567a1ba, полная замена с исправлением комиссии ролла | IS | 2 б.п. на сторону, плечо 0,5 | 737d2d46… |
| cny_mom_h360::cny_mom_h360 | RUB 300 000 | 2022-08-15…2026-10-09 (1053) | 3 д | пересчёт по ТЗ и коду WORK@ed937322 на ISS (лента 718/718) | IS | 1,47 б.п. на сторону + шаг 0,001; LQDT | 9b6ffe13… |

## Предупреждения
- **rf_bonds_rate_cycle:** в history.json первая точка бумаги равна 2,441925 (NAV на 1 ₽), дальше идёт 300 909 ₽. stitchEquity продолжает бумагу от уровня бэктеста, поэтому после склейки бумага показывает ~9·10¹⁰ ₽. Данные бумаги не правились. Пока эту точку не уберут, карточку показывать нельзя.
- **paper_block2:** бумажная книга `quant/bots/three_robots_live/paper_okx.py` (ветка block2-already-aligned-side-7605) не списывает ни funding, ни комиссию. Ряд оставлен как есть: 3 б.п., без funding. Бэктест и бумага расходятся по издержкам.
- **eth_okx_moex:** дробные контракты, без ГО и LQDT (дисконт на хосте неизвестен); перевод в рубли через ход фьючерса в процентах.
- **cny_mom_h360:** часы выходных исключены, как в ленте прогрева бота: с ними знак 14.10 расходится с бумагой, без них бумага 13–16.10 повторяется с точностью ~0,2%. Пай LQDT учтён как доход на весь капитал.

## Нет серии
forts_adr ×2, young_bounce_combo, pump_radar — причины в отчёте пакета 2. Маяк ×4 — ряд с 2023-10-02, см. ниже.

## v6b1::v6b1 — честный пересчёт (2026-10-17)
- Файл: v6b1__v6b1.csv, sha256 d57d3b6629a5a8e9681e518d547887e006eced78f061d4e6fcce96f21ff47f00, 2020-02-04…2026-10-14, 2445 дн., USDT 10 000 → 14 119,72. Стык с paper (2026-10-15) 1 день, stitchEquity ok.
- Логика/параметры канона без изменений (build_radar_setups из кода бота @95b78e2975; PDH-пробой H1, стоп mid/0,995, TP 1,618, 48 ч; окно 10 д; фильтры alt и BTC EMA200). Сверка: без гейта получено 4524/4524 сделок research CSV, выход и raw совпали 1:1.
- Гейт против look-ahead: вход только на H1-баре, открывшемся ≥ day+40 ч (после закрытия сигнального D1 OKX в 16:00 UTC). В research 2242 из 4524 сделок шли раньше закрытия D1.
- Портфель как в pre-live: риск 1% от cash, ≤2 позиции, номинал ≤25% (иначе too_tight_stop), комиссия 6 б.п. на сторону, без фандинга. Equity по дням = cash + MTM на последнем H1 дня (UTC). Kill-switch не моделировался: в feeder он сбрасывается на каждом тике.
- Честно: CAGR 5,3%, MaxDD −33,8%, 1352 сделки, доля прибыльных 45%. Канон (тот же портфель без гейта): CAGR 145%, MaxDD −10,6%, 10 000 → 3,99 млн.
- IS/WF: до 2026-06-30 — IS (+27,2%, DD −29,1%); holdout 07-01…09-03: −0,5%; вне выборки 09-04…10-14: +11,5%.
- Расхождения с paper-ботом (не воспроизведены): бот берёт сетапы по D1 вместе с неподтверждённым баром, то есть может войти раньше закрытия D1 по частичному бару; вселенная бота — топ-60 по объёму за 24 ч, а здесь вся (495); EMA200 бот считает по 120 барам; qty без округления до лота.
- Скрипты и сделки лежат в v6b1_work/.

## who_pays (2026-10-17)

1 ряд, 4 отказа. WORK PR #535, ветка `cursor/who-pays-backtest-tester-5be6`, head `89e21d71`, SHA кода бумаги `79955364b62d7376142130e5815734a1b6830f14`. Записка: `docs/backtests/TESTER_NOTE_who_pays.md`. CSV: `who_pays__paper_crypto_perp.csv`, sha256 `10253a3d…17ff`.

| key | валюта/старт | период | шов | источник | IS/WF | издержки |
|---|---|---|---|---|---|---|
| who_pays::paper_crypto_perp | USDT 15 000 | 2026-08-19…2026-09-19 (32) | 0 д | WORK@89e21d71 | IS | 5 б.п. + проскальзывание 3 б.п. на сторону, фандинг по фактической ставке OKX |

Отказы (публичного архива ленты сделок и стакана нет):

- **paper_us_eq**, 25 000 USD: S3/S5 читают принты и верх стакана. Публичной ленты до 2026-09-19 нет.
- **paper_ru_eq**, 2 000 000 RUB: та же причина. История ISS «trades» по старым датам — дневные итоги, не принты.
- **paper_forts**, 1 500 000 RUB: та же причина.
- **paper_crypto_spot**, 15 000 USDT: S2 на спот не ставится, S3/S4/S5 без стакана и ленты сделок не считаются.

## mayak ×4 (2026-10-19)

CODE_GO с 2023-10-02 по всем четырём счетам, раньше — NO-GO. WORK PR #536, код `0011df9cadced997cbaa5cfcb221080ca63ac952`, `quant/bots/mayak_cheap`, ops от 300 000 ₽; тестировщик подставил историю ставок НКЦ (ISS marketrates, с 2016-05-30) и ISSUESIZE по датам (ISS history totals). Архива LTM с датами публикации за 2016–2023 нет, поэтому до последней корзины 2023-09-29 ряд не честный.

С 2023-10-02 у всех четырёх 776 дней подряд режим HARD, весь счёт в LQDT, поэтому ряд одинаковый: 2023-10-02…2026-10-16, 776 дн., RUB 300 000 → 496 286,72, CAGR 18,00%, MaxDD −0,11%. sha256 у всех четырёх CSV `dce09bfb7ed8d9657f600f5b6e1fc3455927e57834ff741713ab15151b38cd26`. Издержек в пакете нет — на карточке строки об издержках нет. Полный пересчёт 2016–2026 (NOT_FOR_SPLICE) сюда не брали.

| key | файл |
|---|---|
| mayak_imoex_lowvol10::mayak_imoex_lowvol10 | mayak_imoex_lowvol10__mayak_imoex_lowvol10.csv |
| mayak_imoex_mom10::mayak_imoex_mom10 | mayak_imoex_mom10__mayak_imoex_mom10.csv |
| mayak_imoex_mom10_lev15::mayak_imoex_mom10_lev15 | mayak_imoex_mom10_lev15__mayak_imoex_mom10_lev15.csv |
| mayak_imoex_mom10_lev2::mayak_imoex_mom10_lev2 | mayak_imoex_mom10_lev2__mayak_imoex_mom10_lev2.csv |

## Кватро-360 и Трио-360 (2026-11-28)

Официальные дневные ряды исторического replay замороженного канона. `WORK@9e3ddffa93ce769b61a14269f717c302ec1ef7aa` — integer-lot replay of the frozen canon on the verification cache. NOTE/deploy commit `edbed54715067dec69dcc832d8ab3072be739ece`. Артефакты WORK PR #649, коммит `b6459c51`. Не `audit_equity_curves.parquet` и не движок weekend-hold `2d00c70`. Стартовый капитал 1 000 000 ₽; первая дневная точка ряда меньше старта — так в официальном CSV, точки не правили.

Шов с бумагой кабинета с 2026-11-27: 0 д (`GAP_DAYS=7`). Bundled `history.json` / `latest.json` не трогали (осенний fallback, не живая лента).

| key | валюта/старт | период | шов | источник | IS/WF | издержки | csv sha256 |
|---|---|---|---|---|---|---|---|
| moex_quad_360_carry_v1::paper_moex_quad_360_carry_v1 | RUB 1 000 000 | 2023-12-18…2026-11-27 (856) | 0 д | WORK@9e3ddff integer-lot frozen canon | IS (`backtest_in_sample_replay`) | CR / IMOEXF / GLDRUBF 2,31 б.п., EH 2,00 б.п., ОФЗ 5 б.п., порог 1,5%, овердрафт 1 дн. 23% | 4739a90f6a106a19a99166abb850464f35086c15a63743910824cb552d599ce1 |
| moex_trio_360_clean_v1::paper_moex_trio_360_clean_v1 | RUB 1 000 000 | 2022-06-27…2026-11-27 (1234) | 0 д | WORK@9e3ddff integer-lot frozen canon | IS (`backtest_in_sample_replay`) | фьючерсы 2,31 б.п., ОФЗ 8 б.п., порог 2,0% | 6bc8217c3036ec21113d56771c3b7ebae0f7202485d687a73f56d3cbdea0cf06 |

Официальные метрики CSV: Кватро CAGR +71,89%, MaxDD −9,85% (104 дн.), MAR 7,30, Sharpe 3,33, итог 4 899 083 ₽ (4899082.62). Трио CAGR +46,01%, MaxDD −10,51% (98 дн.), MAR 4,38, Sharpe 2,69, итог 5 366 329 ₽ (5366328.50; точное 5366328.5047).

## Кватро-360 + Нефть v1.1 (2026-12-14)

Дневной integer-lot replay того же счёта `moex_quad_360_oil_v1` после апгрейда GOLD_BFLY1. `WORK@378d90826b25a4ffa69f88e46c9f9632ad6a8c09`, окно 2023-12-18…2026-12-11, 756 дн., старт 1 000 000 ₽. Первая точка ряда меньше старта — так в официальном CSV. Шов с живой бумагой с 2026-12-12: 1 д (`GAP_DAYS=7`). Живая `equity_curve` остаётся форвардом; этот CSV — префикс до шва. `latest.json` / `history.json` не правились.

| key | валюта/старт | период | шов | источник | IS/WF | издержки | csv sha256 |
|---|---|---|---|---|---|---|---|
| moex_quad_360_oil_v1::paper_moex_quad_360_oil_v1 | RUB 1 000 000 | 2023-12-18…2026-12-11 (756) | 1 д | WORK@378d908 integer-lot replay v1.1 | IS (`backtest_in_sample_replay`) | CR / IMOEXF / GLDRUBF / BR 2,31 б.п., EH 2,00 б.п., ОФЗ 5 б.п., порог 1,5% | 89362242cc7caf26486cd2ed04caa99a0b168767a7a7c8ac21a6f42e66e52317 |

Официальные метрики replay (не итог CSV как CAGR): 100% ОФЗ брутто CAGR +84,38%, MaxDD −7,17%, Sharpe 4,24, нарушений ГО 0, MinCov 2,07×. Целые лоты CAGR +83,79%, MaxDD −7,25%, Sharpe 4,22, MinCov 2,10×. Последняя точка ряда 6 146 780,46 ₽.

## MOEX Кривые и Кэрри (SAT-A, 2026-12-15)

Дневной integer-lot replay нового счёта `moex_curves_carry_sat_v1`. `WORK@4c6648bcc02ffddd6f0828f6c1aa61087e768dcc`, окно 2023-03-01…2026-12-11, 960 дн., старт 1 000 000 ₽. Шов с живой бумагой с 2026-12-15: 4 д (`GAP_DAYS=7`). Живая `equity_curve` — форвард; CSV — префикс до шва. `latest.json` / `history.json` не правились.

| key | валюта/старт | период | шов | источник | IS/WF | издержки | csv sha256 |
|---|---|---|---|---|---|---|---|
| moex_curves_carry_sat_v1::paper_moex_curves_carry_sat_v1 | RUB 1 000 000 | 2023-03-01…2026-12-11 (960) | 4 д | WORK@4c6648b integer-lot replay | IS (`backtest_in_sample_replay`) | комиссии рукавов и ребаланс ОФЗ внутри ряда целых лотов | 261b070823546d0304cea617fe2b72dcd0da96d80e5f747fb1c12e99adc4ca8f |

Официальные метрики replay: OFZ 100% брутто CAGR +36,04%, MaxDD −10,01%, Sharpe 2,269, нарушений ГО 0. Целые лоты CAGR +35,61%, MaxDD −9,90%, Sharpe 2,286. Последняя точка ряда 3 163 511,71 ₽.

## Аудированные ряды для склейки (2026-12-20)

Источник: WORK PR #770, HEAD `567a1ba56feb548ff3d8dccbf5f901df401b0f0d`, отчёт `docs/releases/TESTER_PORTAL_BACKTEST_EQUITY_20261220.md`. Повторный аудит: CODE_GO. `GAP_DAYS=7` не менялся. `latest.json` / `history.json` не правились. Ряды who_pays не публиковались и не продлевались.

| key | валюта/старт | период | шов | источник | csv sha256 |
|---|---|---|---|---|---|
| desyatka_earn_paper::desyatka_earn_paper | USD 10 000 | 2024-10-04…2026-12-01 (541) | 1 д до 2026-12-02 | engine 21fcf523, OCC | b5f6366e0a96ff9941e38943d623b804cd61dbdc351b9c81af235aa58812773c |
| eth_okx_moex::eth_okx_moex | RUB 300 000 | 2025-11-18…2026-11-09 (327) | 1 д до 2026-11-10 | полная замена, комиссия ролла в час ролла | 737d2d46e307ad01cceaf373b0e90703aa5c657da9011c80326b01fca0abd65f |
| office_signals_comon_cny::office_signals_comon_cny | RUB 1 000 000 | 2022-09-06…2026-11-23 (1073) | 1 д до 2026-11-24 | `--cny-roll-days 1` | b37abf34b2a569c7a055a3d4a4cb54fb17e40f479cc9bc147bec14896732787d |
| moex_crypto_wave::moex_crypto_wave | RUB 500 000 | 2026-09-22…2026-12-01 (50) | 1 д до 2026-12-02 | paper replay canon_4 | b3417da710f274e5d7ec910a52f598c18a0198fcf1ea59fd4f6a502416613d6a |
| forts_radar_15::forts_radar_15 | RUB 3 000 000 | 2026-04-15…2026-12-02 (163) | 1 д до 2026-12-03 | paper engine | d9b867c6a83fd400a4c2c11e140fafcb5e9e8e1e2ec970309288bc82204a5c79 |
| us_mma_cash_plus_v2::us_mma_cash_plus_v2 | USD 15 000 | 2023-01-03…2026-12-04 (985) | 3 д до 2026-12-07 | PaperEngine, целые паи | 2ef61322a89c9d1736d242d3e82e52934e2ca48b6f739203154386e25f527377 |

Допущения radar: `specs_by_ac` на 20.12.2026 применены ретроспективно; вечный IMOEXF не сопоставлен с IMOEX; у WHEAT меньше 4h-баров. Десятка: бэктест на OCC, живая бумага при ключе — Unusual Whales. ETH: бумага с 10.11.2026 на другом движке (целые контракты, LQDT).

## DC Lab CNYRUBF 2.5× (2026-12-23)

Дневной paper forts-replay канона `DC_LAB_H1_CNYRUBF_D20_L25` на вечном фьючерсе MOEX FORTS `CNYRUBF`. `CODE_SHA = fbe93e548de784405fa55a6abfa9aae0276ee660` (WORK PR #819). Окно `2022-05-01…2026-12-22`, 1178 точек (seed 2022-05-01 + 1177 торг. дней ISS), старт 300 000 ₽. L=2.5× (потолок 3.0×), Donchian D1/H1 `days=20`, `hard=3.2%`, трейлинг `arm=3.0%` / `dailyATR(14)×1.0`, издержки `12 bps RT` + фактический `SWAPRATE` MOEX. Метрики: trades=63, mc=0, final=1 955 412,87 ₽, CAGR 49,84%, MaxDD −28,01%. Шов с живой бумагой с 2026-12-01 (`GAP_DAYS=7`): CSV — префикс до `firstPaperDate`. `latest.json` / `history.json` не правились.

| key | валюта/старт | период | шов | источник | IS/WF | издержки | csv sha256 |
|---|---|---|---|---|---|---|---|
| dc_lab_cnyrubf::dc_lab_cnyrubf | RUB 300 000 | 2022-05-01…2026-12-22 (1178) | до 2026-12-01 | WORK@fbe93e54 paper forts replay | IS (`backtest_in_sample_replay`) | 12 б.п. RT + SWAPRATE MOEX | 3ade0424ca2784c47ae1934554f27653fdc35816b28eb8f47c4cac59e4042b88 |

Файл: `dc_lab_cnyrubf__dc_lab_cnyrubf.csv`.
