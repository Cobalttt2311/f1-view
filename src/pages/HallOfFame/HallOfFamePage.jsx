import React, { useState, useEffect } from "react";
import { useAppStore } from "../../stores/useAppStore";
import { useServerSort } from "../../hooks/useServerSort";
import {
  useHallOfFameCards,
  useHallOfFameDetail,
  useHallOfFameRecordsTable,
} from "../../hooks/useHallOfFame";
import PageHeader from "../../components/common/PageHeader";
import F1Select from "../../components/common/F1Select";
import {
  CardGridSkeleton,
  TablePanelSkeleton,
} from "../../components/common/Skeleton";
import HallOfFameGrid from "../../components/HallOfFame/HallOfFameGrid";
import HallOfFameModal from "../../components/HallOfFame/HallOfFameModal";
import SeasonInsightsDataTable from "../../components/SeasonInsights/SeasonInsightsDataTable";
import {
  METRIC_TITLES,
  METRIC_DESCRIPTIONS,
  HISTORICAL_METRIC_OPTIONS,
} from "../../utils/seasonInsightsMetrics";

export default function HallOfFamePage() {
  const season = useAppStore((s) => s.season);
  const [activeMetric, setActiveMetric] = useState("world-champions");
  const [selectedChampionSlug, setSelectedChampionSlug] = useState(null);
  const tableSort = useServerSort(null, "asc");

  useEffect(() => {
    tableSort.resetSort(null, "asc");
  }, [activeMetric, season]);

  const isChampionsGrid = activeMetric === "world-champions";

  const { data: hofCards = [], isLoading: loadingHofCards } =
    useHallOfFameCards(isChampionsGrid);
  const { data: hofDetail, isLoading: loadingHofDetail } =
    useHallOfFameDetail(selectedChampionSlug);
  const { data: tableResp, isLoading: loadingTable } =
    useHallOfFameRecordsTable(
      activeMetric,
      season,
      tableSort.sortKey,
      tableSort.sortDir,
      !isChampionsGrid
    );

  const isLoading = isChampionsGrid ? loadingHofCards : loadingTable;

  return (
    <section id="view-analytics-master" className="content-view active">
      <PageHeader
        overline="LEGENDARY MILESTONES & RECORDS"
        title="Hall of Fame"
      />

      <div className="f1-analytics-toolbar">
        <div id="historical-metrics-container" className="analytics-picker-row">
          <span className="picker-overline"></span>
          <F1Select
            id="historical-metric-select"
            value={activeMetric}
            onChange={(val) => setActiveMetric(val)}
            options={HISTORICAL_METRIC_OPTIONS}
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
            isChampionsGrid ? (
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
          ) : isChampionsGrid ? (
            <HallOfFameGrid
              champions={hofCards}
              onSelectChampion={(ch) => setSelectedChampionSlug(ch.slug)}
            />
          ) : (
            <SeasonInsightsDataTable
              rows={tableResp?.rows || []}
              visibleColumns={tableResp?.columns || []}
              season={season}
              category="historical"
              sortKey={tableSort.sortKey}
              sortDir={tableSort.sortDir}
              onSort={tableSort.requestSort}
            />
          )}
        </div>
      </div>

      <HallOfFameModal
        isOpen={Boolean(selectedChampionSlug)}
        champion={hofDetail}
        isLoading={loadingHofDetail}
        onClose={() => setSelectedChampionSlug(null)}
      />
    </section>
  );
}
