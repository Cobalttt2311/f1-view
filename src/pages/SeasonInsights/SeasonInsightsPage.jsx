import React, { useState, useEffect } from "react";
import { useAppStore } from "../../stores/useAppStore";
import { useServerSort } from "../../hooks/useServerSort";
import {
  useTeammateH2H,
  useSeasonInsightsTable,
  useDriverFormBundle,
  usePointsProgressionBundle,
} from "../../hooks/useSeasonInsights";
import DriverFormChart from "../../components/charts/DriverFormChart";
import PointsProgressionChart from "../../components/charts/PointsProgressionChart";
import PageHeader from "../../components/common/PageHeader";
import F1Select from "../../components/common/F1Select";
import {
  CardGridSkeleton,
  ChartSkeleton,
  TablePanelSkeleton,
} from "../../components/common/Skeleton";
import TeammateBattlesGrid from "../../components/SeasonInsights/TeammateBattlesGrid";
import SeasonInsightsDataTable from "../../components/SeasonInsights/SeasonInsightsDataTable";
import {
  METRIC_TITLES,
  METRIC_DESCRIPTIONS,
  SEASONAL_METRIC_OPTIONS,
} from "../../utils/seasonInsightsMetrics";

export default function SeasonInsightsPage() {
  const season = useAppStore((s) => s.season);
  const [activeMetric, setActiveMetric] = useState("teammate-quali");
  const tableSort = useServerSort(null, "asc");

  useEffect(() => {
    tableSort.resetSort(null, "asc");
  }, [activeMetric, season]);

  const isDriverForm = activeMetric === "driver-form";
  const isPointsProg = activeMetric === "points-progression";
  const isTeammate = activeMetric === "teammate-quali";
  const isTableMetric = !isDriverForm && !isPointsProg && !isTeammate;

  const { data: driverFormBundle, isLoading: loadingDriverForm } =
    useDriverFormBundle(season, isDriverForm);
  const { data: pointsProgBundle, isLoading: loadingPointsProg } =
    usePointsProgressionBundle(season, isPointsProg);
  const { data: teammatePairs = [], isLoading: loadingTeammate } =
    useTeammateH2H(season, isTeammate);
  const { data: tableResp, isLoading: loadingTable } = useSeasonInsightsTable(
    activeMetric,
    season,
    tableSort.sortKey,
    tableSort.sortDir,
    isTableMetric
  );

  const isLoading =
    (isDriverForm && loadingDriverForm) ||
    (isPointsProg && loadingPointsProg) ||
    (isTeammate && loadingTeammate) ||
    (isTableMetric && loadingTable);

  return (
    <section id="view-analytics-master" className="content-view active">
      <PageHeader
        overline={`${season} TEAM & DRIVER INSIGHTS`}
        title="Season Insights"
      />

      <div className="f1-analytics-toolbar">
        <div id="seasonal-metrics-container" className="analytics-picker-row">
          <span className="picker-overline"></span>
          <F1Select
            id="seasonal-metric-select"
            value={activeMetric}
            onChange={(val) => setActiveMetric(val)}
            options={SEASONAL_METRIC_OPTIONS}
          />
        </div>
      </div>

      <div className="f1-minimal-panel">
        <div className="panel-header-bar">
          <div className="panel-title-group">
            <h3 className="panel-title" id="analytics-card-title">
              {METRIC_TITLES[activeMetric] ||
                activeMetric.replace(/-/g, " ").toUpperCase()}
            </h3>
            <p className="panel-subtitle-desc" id="analytics-card-desc">
              {METRIC_DESCRIPTIONS[activeMetric]}
            </p>
          </div>
        </div>

        <div>
          {isLoading ? (
            isDriverForm || isPointsProg ? (
              <ChartSkeleton />
            ) : isTeammate ? (
              <div className="p-3">
                <CardGridSkeleton
                  count={6}
                  gridClass="h2h-battles-grid"
                  cardHeight={120}
                />
              </div>
            ) : (
              <TablePanelSkeleton rows={8} cols={5} />
            )
          ) : isDriverForm ? (
            <div className="p-3">
              <DriverFormChart
                rawData={driverFormBundle?.rows || []}
                standingsData={driverFormBundle?.standings || []}
              />
            </div>
          ) : isPointsProg ? (
            <div className="p-3">
              <PointsProgressionChart
                rawData={pointsProgBundle?.rows || []}
                standingsData={pointsProgBundle?.standings || []}
              />
            </div>
          ) : isTeammate ? (
            <TeammateBattlesGrid
              teammatePairs={teammatePairs}
              season={season}
            />
          ) : (
            <SeasonInsightsDataTable
              rows={tableResp?.rows || []}
              visibleColumns={tableResp?.columns || []}
              season={season}
              category="seasonal"
              sortKey={tableSort.sortKey}
              sortDir={tableSort.sortDir}
              onSort={tableSort.requestSort}
            />
          )}
        </div>
      </div>
    </section>
  );
}
