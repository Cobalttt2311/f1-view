import React, { useState, useMemo, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSeason } from "../../context/SeasonContext";
import { F1Api, toArray } from "../../api/client";
import DriverFormChart from "../../components/charts/DriverFormChart";
import PointsProgressionChart from "../../components/charts/PointsProgressionChart";
import WikiLink from "../../components/common/WikiLink";
import Modal from "../../components/common/Modal";
import { CountryFlag } from "../../utils/flags";
import DriverBadge from "../../components/common/DriverBadge";
import TeamBadge from "../../components/common/TeamBadge";
import { useTableSort } from "../../utils/useTableSort";
import F1Select from "../../components/common/F1Select";
import {
  CardGridSkeleton,
  ChartSkeleton,
  TablePanelSkeleton,
} from "../../components/common/Skeleton";
import { getTeamColor } from "../../utils/teamColors";
import {
  DEFAULT_DRIVER_SILHOUETTE,
  getDriverHeadshot,
  getTeamLogo,
} from "../../utils/f1Assets";

const METRIC_TITLES = {
  "world-champions": "World Champions Hall of Fame",
  "biggest-movers": "Greatest Comebacks & Positions Gained",
  "pit-stops-eff": "Pit Stop Efficiency & Duration",
  "teammate-quali": "Teammate Qualifying Head-to-Head",
  "driver-form": "Driver Rolling Form",
  "points-progression": "Cumulative Season Points Trajectory",
  "pole-to-win": "Pole-to-Win Conversion Rate",
  "dnf-circuits": "High DNF & Incident-Prone Circuits",
  "deep-grid-wins": "Victories from Deepest Grid Slots",
  "most-laps-led": "All-Time Laps Led",
  "fastest-speeds": "Fastest Race Speed Traps",
  "all-time-winners": "All-Time Grand Prix Winners",
  "constructor-one-twos": "Constructor 1–2 Finishes",
  "youngest-winners": "Youngest Grand Prix Winners",
  "circuit-masters": "King of the Circuit",
};

function formatAnalyticsColumn(key) {
  return String(key || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/\bDnf\b/g, "DNF")
    .replace(/\bGp\b/g, "GP")
    .replace(/\bKph\b/g, "km/h")
    .replace(/\bPct\b/g, "%");
}

const METRIC_DESCRIPTIONS = {
  "world-champions":
    "Formula 1 World Drivers' Champions across history with editorial biographies and championship years.",
  "biggest-movers":
    "Drivers who gained the most positions from their starting grid slot to the checkered flag.",
  "pit-stops-eff":
    "Average pit stop duration and efficiency per constructor across the selected season.",
  "teammate-quali":
    "Head-to-head qualifying battle comparing teammates driving the same car.",
  "driver-form":
    "5-race moving average tracking the average points scored across each driver's last 5 Grands Prix.",
  "points-progression":
    "Cumulative championship points trajectory round-by-round throughout the season.",
  "pole-to-win":
    "Percentage of pole-position qualifiers who converted P1 on the grid into a Grand Prix victory.",
  "dnf-circuits":
    "Circuits with the highest historical retirement (Did Not Finish) rates.",
  "deep-grid-wins":
    "Rare Grand Prix victories achieved after starting from P10 or further back on the grid.",
  "most-laps-led":
    "All-time drivers who have led the most race laps in P1 across Formula 1 history.",
  "fastest-speeds":
    "Highest recorded race speed-trap velocities in Formula 1 history.",
  "all-time-winners":
    "Drivers with the most Grand Prix victories in Formula 1 history.",
  "constructor-one-twos":
    "Constructors that achieved the most 1st and 2nd place finishes in the same race.",
  "youngest-winners":
    "The youngest drivers ever to win a Formula 1 World Championship Grand Prix.",
  "circuit-masters":
    "Drivers with the most victories at a single specific circuit.",
};

export default function AnalyticsPage({ mode = "season" }) {
  const { season } = useSeason();
  const category = mode === "hall-of-fame" ? "historical" : "seasonal";
  const [seasonalMetric, setSeasonalMetric] = useState("teammate-quali");
  const [historicalMetric, setHistoricalMetric] = useState("world-champions");
  const [selectedChampion, setSelectedChampion] = useState(null);
  const [hofReadProgress, setHofReadProgress] = useState(0);
  const hofScrollRef = useRef(null);

  const { data: seasonalData = [], isLoading: loadingSeasonal } = useQuery({
    queryKey: ["seasonalAnalytics", season, seasonalMetric],
    queryFn: async () => {
      let res;
      if (seasonalMetric === "biggest-movers")
        res = await F1Api.getBiggestMovers(season);
      else if (seasonalMetric === "pit-stops-eff")
        res = await F1Api.getPitStopEfficiency(season);
      else if (seasonalMetric === "teammate-quali")
        res = await F1Api.getTeammateQualifying(season);
      else if (seasonalMetric === "driver-form")
        res = await F1Api.getDriverForm(season);
      else if (seasonalMetric === "points-progression")
        res = await F1Api.getPointsProgression(season);
      return toArray(res);
    },
    enabled: category === "seasonal",
  });

  const { data: historicalData = [], isLoading: loadingHistorical } = useQuery({
    queryKey: ["historicalAnalytics", historicalMetric],
    queryFn: async () => {
      let res;
      if (historicalMetric === "world-champions")
        res = await F1Api.getHallOfFame();
      else if (historicalMetric === "pole-to-win")
        res = await F1Api.getPoleToWinRate();
      else if (historicalMetric === "dnf-circuits")
        res = await F1Api.getHighDnfCircuits();
      else if (historicalMetric === "deep-grid-wins")
        res = await F1Api.getDeepGridWins();
      else if (historicalMetric === "most-laps-led")
        res = await F1Api.getMostLapsLed();
      else if (historicalMetric === "fastest-speeds")
        res = await F1Api.getFastestSpeeds();
      else if (historicalMetric === "constructor-one-twos")
        res = await F1Api.getConstructorOneTwos();
      else if (historicalMetric === "youngest-winners")
        res = await F1Api.getYoungestWinners();
      else if (historicalMetric === "circuit-masters")
        res = await F1Api.getCircuitMasters();
      else res = await F1Api.getAllTimeWinners();
      return toArray(res);
    },
    enabled: category === "historical",
  });

  const isLoading =
    category === "seasonal" ? loadingSeasonal : loadingHistorical;
  const rawCurrent = category === "seasonal" ? seasonalData : historicalData;
  const rawList = Array.isArray(rawCurrent) ? rawCurrent : [];
  const currentData = useMemo(() => {
    if (category === "historical" && historicalMetric === "pole-to-win") {
      return [...rawList].sort(
        (a, b) =>
          Number(b?.pole_to_win_percentage ?? 0) -
          Number(a?.pole_to_win_percentage ?? 0)
      );
    }
    return rawList;
  }, [rawList, category, historicalMetric]);

  const visibleColumns = useMemo(() => {
    if (!currentData.length || !currentData[0]) return [];
    return Object.keys(currentData[0]).filter(
      (k) => !k.toLowerCase().includes("wiki_url")
    );
  }, [currentData]);

  const { sortedData, sortKey, sortDir, requestSort } = useTableSort(
    currentData,
    null
  );

  useEffect(() => {
    if (!selectedChampion) return;
    setHofReadProgress(0);
    if (hofScrollRef.current) {
      hofScrollRef.current.scrollTop = 0;
    }
  }, [selectedChampion]);

  const handleHofScroll = (e) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setHofReadProgress(100);
      return;
    }
    setHofReadProgress(Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100)));
  };

  // Normalize teammate battles whether backend returns per-driver rows or paired rows
  const teammatePairs = useMemo(() => {
    const list = Array.isArray(seasonalData) ? seasonalData : [];
    if (list.length === 0) return [];

    // Check if already paired (driver_1 / driver_2)
    if (list[0] && (list[0].driver_1 || list[0].driver_2)) {
      return list.map((t) => {
        let d1Wins = Number(t.driver_1_wins ?? 0);
        let d2Wins = Number(t.driver_2_wins ?? 0);
        if (!d1Wins && !d2Wins && t.h2h_score) {
          const parts = String(t.h2h_score).split("-");
          if (parts.length === 2) {
            d1Wins = parseInt(parts[0].trim(), 10) || 0;
            d2Wins = parseInt(parts[1].trim(), 10) || 0;
          }
        }
        return {
          team_name: t.team_name,
          driver_1: t.driver_1,
          driver_2: t.driver_2,
          d1Wins,
          d2Wins,
          meta: t.avg_gap ? `AVG GAP: ${t.avg_gap}s` : null,
        };
      });
    }

    // Group per-driver rows ({ team_name, driver_name, outqualified_teammate_count, total_sessions_entered })
    const byTeam = Object.create(null);
    list.forEach((row) => {
      if (!row || !row.team_name) return;
      if (!byTeam[row.team_name]) byTeam[row.team_name] = [];
      byTeam[row.team_name].push(row);
    });

    return Object.entries(byTeam).map(([teamName, drivers]) => {
      const d1 = drivers[0] || {};
      const d2 = drivers[1] || {};
      const d1Wins = Number(d1.outqualified_teammate_count ?? 0);
      const d2Wins = Number(d2.outqualified_teammate_count ?? 0);
      const h2hTotal = d1Wins + d2Wins;
      return {
        team_name: teamName,
        driver_1: d1.driver_name || "-",
        driver_2: d2.driver_name || "Teammate",
        d1Wins,
        d2Wins,
        meta: h2hTotal > 0 ? `${h2hTotal} H2H SESSIONS` : null,
      };
    });
  }, [seasonalData]);

  const renderTeammateBattles = () => {
    if (teammatePairs.length === 0) {
      return (
        <div className="f1-empty-state">
          No teammate qualifying battle data for {season}.
        </div>
      );
    }

    return (
      <div className="p-3">
        <div className="h2h-battles-grid">
          {teammatePairs.map((t, idx) => {
            const teamColor = getTeamColor(t.team_name);
            const total = t.d1Wins + t.d2Wins || 1;
            const d1Pct = Math.round((t.d1Wins / total) * 100);
            const logoUrl = getTeamLogo(t.team_name, season);

            const splitName = (fullName) => {
              const parts = String(fullName || "-").trim().split(/\s+/);
              if (parts.length <= 1) return { first: "", last: parts[0] || "-" };
              return {
                first: parts.slice(0, -1).join(" "),
                last: parts[parts.length - 1],
              };
            };

            const d1 = splitName(t.driver_1);
            const d2 = splitName(t.driver_2);
            const d1Photo = getDriverHeadshot(t.driver_1, null, season);
            const d2Photo = getDriverHeadshot(t.driver_2, null, season);

            return (
              <div
                key={idx}
                className="h2h-faceoff-card"
                style={{
                  borderColor: `${teamColor}44`,
                  background: `radial-gradient(circle at 18% 55%, ${teamColor}22 0%, transparent 45%), radial-gradient(circle at 82% 55%, ${teamColor}22 0%, transparent 45%), #0c0d12`,
                }}
              >
                {/* Top Team Bar */}
                <div className="h2h-fo-top">
                  <span className="h2h-fo-team">
                    {logoUrl && (
                      <img
                        src={logoUrl}
                        alt={t.team_name}
                        className="h2h-fo-team-logo"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                    <span>{t.team_name}</span>
                  </span>
                  <span className="h2h-fo-sessions">
                    {t.meta || "QUALI H2H"}
                  </span>
                </div>

                {/* Face-Off Body */}
                <div className="h2h-fo-stage">
                  {/* Left Driver */}
                  <div className="h2h-fo-side h2h-fo-left">
                    <div className="h2h-fo-portrait">
                      <img
                        src={d1Photo || DEFAULT_DRIVER_SILHOUETTE}
                        alt={t.driver_1}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_DRIVER_SILHOUETTE;
                        }}
                      />
                      <div className="h2h-fo-name-overlay">
                        {d1.first && (
                          <span className="h2h-fo-first">{d1.first}</span>
                        )}
                        <span
                          className="h2h-fo-last"
                          style={{ color: teamColor }}
                        >
                          {d1.last}
                        </span>
                      </div>
                    </div>
                    <div className="h2h-fo-score-box">
                      <span
                        className={`h2h-fo-score ${t.d1Wins >= t.d2Wins ? "is-lead" : ""}`}
                      >
                        {t.d1Wins}
                      </span>
                      <span className="h2h-fo-wins-lbl">WINS</span>
                    </div>
                  </div>

                  {/* Center Red Split */}
                  <div className="h2h-fo-center-divider">
                    <span className="h2h-fo-red-bar" />
                    <span className="h2h-fo-vs-tag">H2H</span>
                    <span className="h2h-fo-red-bar" />
                  </div>

                  {/* Right Driver */}
                  <div className="h2h-fo-side h2h-fo-right">
                    <div className="h2h-fo-score-box">
                      <span
                        className={`h2h-fo-score ${t.d2Wins >= t.d1Wins ? "is-lead" : ""}`}
                      >
                        {t.d2Wins}
                      </span>
                      <span className="h2h-fo-wins-lbl">WINS</span>
                    </div>
                    <div className="h2h-fo-portrait">
                      <img
                        src={d2Photo || DEFAULT_DRIVER_SILHOUETTE}
                        alt={t.driver_2}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_DRIVER_SILHOUETTE;
                        }}
                      />
                      <div className="h2h-fo-name-overlay">
                        {d2.first && (
                          <span className="h2h-fo-first">{d2.first}</span>
                        )}
                        <span
                          className="h2h-fo-last"
                          style={{ color: teamColor }}
                        >
                          {d2.last}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Split Progress */}
                <div className="h2h-fo-bottom-track">
                  <div
                    className="h2h-fo-bottom-fill"
                    style={{
                      width: `${d1Pct}%`,
                      backgroundColor: teamColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section id="view-analytics-master" className="content-view active">
      <div className="f1-page-header">
        <div>
          <span className="page-overline">
            {category === "seasonal"
              ? `${season} TEAM & DRIVER INSIGHTS`
              : "LEGENDARY MILESTONES & RECORDS"}
          </span>
          <h2 className="page-main-title">
            {category === "seasonal" ? "Season Insights" : "Hall of Fame"}
          </h2>
        </div>
      </div>

      {/* METRIC SELECTOR BAR */}
      <div className="f1-analytics-toolbar">
        {category === "seasonal" ? (
          <div
            id="seasonal-metrics-container"
            className="analytics-picker-row"
          >
            <span className="picker-overline"></span>
            <F1Select
              id="seasonal-metric-select"
              value={seasonalMetric}
              onChange={(val) => setSeasonalMetric(val)}
              options={[
                {
                  value: "teammate-quali",
                  label: "Teammate H2H",
                },
                {
                  value: "points-progression",
                  label: "Points Trajectory",
                },
                {
                  value: "driver-form",
                  label: "Driver Rolling Form",
                },
                {
                  value: "pit-stops-eff",
                  label: "Pit Stop Efficiency",
                },
                {
                  value: "biggest-movers",
                  label: "Biggest Movers",
                },
              ]}
            />
          </div>
        ) : (
          <div
            id="historical-metrics-container"
            className="analytics-picker-row"
          >
            <span className="picker-overline"></span>
            <F1Select
              id="historical-metric-select"
              value={historicalMetric}
              onChange={(val) => setHistoricalMetric(val)}
              options={[
                {
                  value: "world-champions",
                  label: "World Champions Hall of Fame",
                },
                {
                  value: "all-time-winners",
                  label: "All-Time Grand Prix Winners",
                },
                {
                  value: "circuit-masters",
                  label: "King of the Circuit",
                },
                {
                  value: "youngest-winners",
                  label: "Youngest Race Winners in F1 History",
                },
                {
                  value: "fastest-speeds",
                  label: "Fastest Race Speed Traps Recorded in History",
                },
                {
                  value: "pole-to-win",
                  label: "Pole-to-Win Conversion Rate",
                },
                {
                  value: "most-laps-led",
                  label: "All-Time Laps Led",
                },
                {
                  value: "deep-grid-wins",
                  label: "Miracle Wins from Deepest Grid",
                },
                {
                  value: "dnf-circuits",
                  label: "High DNF & Incident-Prone Tracks",
                },
                {
                  value: "constructor-one-twos",
                  label: "Constructor 1-2 Finishes in History",
                },
              ]}
            />
          </div>
        )}
      </div>

      {/* ANALYTICS CONTENT PANEL */}
      <div className="f1-minimal-panel">
        <div className="panel-header-bar">
          <div className="panel-title-group">
            <h3 className="panel-title" id="analytics-card-title">
              {METRIC_TITLES[
                category === "seasonal" ? seasonalMetric : historicalMetric
              ] ||
                (category === "seasonal"
                  ? seasonalMetric.replace(/-/g, " ").toUpperCase()
                  : historicalMetric.replace(/-/g, " ").toUpperCase())}
            </h3>
            <p className="panel-subtitle-desc" id="analytics-card-desc">
              {
                METRIC_DESCRIPTIONS[
                category === "seasonal" ? seasonalMetric : historicalMetric
                ]
              }
            </p>
          </div>
        </div>

        <div>
          {isLoading ? (
            category === "seasonal" &&
              (seasonalMetric === "driver-form" ||
                seasonalMetric === "points-progression") ? (
              <ChartSkeleton />
            ) : category === "seasonal" &&
              seasonalMetric === "teammate-quali" ? (
              <div className="p-3">
                <CardGridSkeleton
                  count={6}
                  gridClass="h2h-battles-grid"
                  cardHeight={120}
                />
              </div>
            ) : category === "historical" &&
              historicalMetric === "world-champions" ? (
              <div className="p-3">
                <CardGridSkeleton
                  count={6}
                  gridClass="hof-champions-grid"
                  cardHeight={280}
                />
              </div>
            ) : (
              <TablePanelSkeleton rows={8} cols={5} />
            )
          ) : category === "seasonal" && seasonalMetric === "driver-form" ? (
            <div className="p-3">
              <DriverFormChart rawData={currentData} />
            </div>
          ) : category === "seasonal" &&
            seasonalMetric === "points-progression" ? (
            <div className="p-3">
              <PointsProgressionChart rawData={currentData} />
            </div>
          ) : category === "seasonal" && seasonalMetric === "teammate-quali" ? (
            renderTeammateBattles()
          ) : category === "historical" &&
            historicalMetric === "world-champions" ? (
            currentData.length > 0 ? (
              <div className="p-3">
                <div className="hof-champions-grid">
                  {currentData.map((ch) => (
                    <article
                      key={ch.slug}
                      className="hof-champion-card"
                      onClick={() => setSelectedChampion(ch)}
                    >
                      <div className="hof-card-img-wrap">
                        {ch.image_path ? (
                          <img
                            src={ch.image_path}
                            alt={ch.driver_name}
                            className="hof-card-img"
                            loading="lazy"
                          />
                        ) : (
                          <div className="hof-card-img-fallback">
                            <i className="fa-solid fa-trophy"></i>
                          </div>
                        )}
                      </div>

                      <div className="hof-card-body">
                        <h4 className="hof-card-name">{ch.driver_name}</h4>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="f1-empty-state">
                No World Champions Hall of Fame data available yet.
              </div>
            )
          ) : Array.isArray(sortedData) &&
            sortedData.length > 0 &&
            visibleColumns.length > 0 ? (
            <div className="table-responsive">
              <table className="f1-minimal-table">
                <thead>
                  <tr>
                    {visibleColumns.map((key) => (
                      <th
                        key={key}
                        className={
                          sortKey === key ? `sort-${sortDir}` : "sortable"
                        }
                        onClick={() => requestSort(key)}
                      >
                        {formatAnalyticsColumn(key)}{" "}
                        <span className="sort-icon"></span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedData.slice(0, 50).map((row, idx) => (
                    <tr key={idx}>
                      {visibleColumns.map((k, colIdx) => {
                        const val = row[k];
                        const keyLower = k.toLowerCase();
                        const isYearOrSeason =
                          keyLower.includes("year") ||
                          keyLower.includes("season") ||
                          (typeof val === "number" &&
                            Number.isInteger(val) &&
                            val >= 1900 &&
                            val <= 2100);

                        const isDriverCol =
                          (keyLower === "driver" ||
                            keyLower === "driver_name" ||
                            keyLower === "winner" ||
                            keyLower === "winner_name") &&
                          typeof val === "string";

                        const isTeamCol =
                          (keyLower === "team" ||
                            keyLower === "team_name" ||
                            keyLower === "constructor" ||
                            keyLower === "constructor_name") &&
                          typeof val === "string";

                        const isRaceCol =
                          (keyLower === "grand_prix" ||
                            keyLower === "grand_prix_name" ||
                            keyLower === "race_name") &&
                          typeof val === "string";

                        const isCircuitCol =
                          (keyLower === "circuit" ||
                            keyLower === "circuit_name") &&
                          typeof val === "string";

                        return (
                          <td
                            key={colIdx}
                            className={
                              typeof val === "number" ? "cell-tabular" : ""
                            }
                          >
                            {isDriverCol ? (
                              <DriverBadge
                                name={val}
                                team={
                                  row.team_name ||
                                  row.constructor_name ||
                                  row.team ||
                                  ""
                                }
                                season={row.year || row.season || season}
                                wikiUrl={row.driver_wiki_url}
                              />
                            ) : isTeamCol ? (
                              <TeamBadge
                                name={val}
                                season={row.year || row.season || (category === "seasonal" ? season : null)}
                                wikiUrl={row.constructor_wiki_url}
                              />
                            ) : isRaceCol ? (
                              <WikiLink text={val} url={row.race_wiki_url} />
                            ) : isCircuitCol ? (
                              <WikiLink text={val} url={row.circuit_wiki_url} />
                            ) : keyLower.includes("nationality") ||
                              keyLower.includes("country") ? (
                              <span>
                                <CountryFlag name={val} size={18} />
                                {String(val ?? "-")}
                              </span>
                            ) : typeof val === "number" ? (
                              isYearOrSeason ? (
                                <strong>{val}</strong>
                              ) : Number.isInteger(val) ? (
                                val.toLocaleString()
                              ) : (
                                val.toFixed(2)
                              )
                            ) : (
                              String(val ?? "-")
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="f1-empty-state">
              No telemetry analytics recorded for this metric.
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={!!selectedChampion}
        onClose={() => setSelectedChampion(null)}
        hideHeader
        containerClassName="modal-sheet-hof"
      >
        {selectedChampion && (
          <article className="paddock-hof-sheet">
            <div className="paddock-hof-progress-track" aria-hidden="true">
              <div
                className="paddock-hof-progress-fill"
                style={{ width: `${hofReadProgress}%` }}
              />
            </div>

            <div
              ref={hofScrollRef}
              className="paddock-hof-scroll"
              onScroll={handleHofScroll}
            >
              {selectedChampion.image_path && (
                <div className="paddock-hof-hero">
                  <img
                    src={selectedChampion.image_path}
                    alt={selectedChampion.driver_name}
                  />
                  <div className="paddock-hof-hero-fade" aria-hidden="true" />
                </div>
              )}

              <div className="paddock-hof-body">
                <div className="paddock-hof-eyebrow">
                  <span>Hall of Fame</span>
                  {selectedChampion.nationality && (
                    <>
                      <span className="paddock-eyebrow-sep">·</span>
                      <span className="paddock-hof-nation">
                        <CountryFlag
                          name={selectedChampion.nationality}
                          size={15}
                        />
                        <span>{selectedChampion.nationality}</span>
                      </span>
                    </>
                  )}
                </div>

                <h3 className="paddock-hof-name">
                  {selectedChampion.driver_name}
                </h3>

                <p className="paddock-hof-bio">{selectedChampion.bio}</p>
              </div>
            </div>
          </article>
        )}
      </Modal>
    </section>
  );
}
