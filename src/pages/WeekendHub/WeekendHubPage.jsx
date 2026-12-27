import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import { useServerSort } from "../../hooks/useServerSort";
import {
  useWeekendHeader,
  useWeekendRaceResults,
  useWeekendStartingGrid,
  useWeekendQualifying,
  useWeekendSprintQualifying,
  useWeekendSprintResults,
  useWeekendPitStops,
  useWeekendPractice,
} from "../../hooks/useWeekendHub";
import TabBar from "../../components/common/TabBar";
import { TablePanelSkeleton } from "../../components/common/Skeleton";
import WeekendHeroBanner from "../../components/WeekendHub/WeekendHeroBanner";
import RaceResultsTable from "../../components/WeekendHub/RaceResultsTable";
import StartingGridTable from "../../components/WeekendHub/StartingGridTable";
import QualifyingTable from "../../components/WeekendHub/QualifyingTable";
import SprintQualifyingTable from "../../components/WeekendHub/SprintQualifyingTable";
import SprintResultsTable from "../../components/WeekendHub/SprintResultsTable";
import PitStopsTable from "../../components/WeekendHub/PitStopsTable";
import PracticeResultsTable from "../../components/WeekendHub/PracticeResultsTable";

const EMPTY_ARRAY = [];

const VALID_TABS = [
  "race-results",
  "official-grid",
  "qualifying",
  "sprint-qualifying",
  "sprint-results",
  "pit-stops",
  "fp1",
  "fp2",
  "fp3",
];

export default function WeekendHubPage() {
  const season = useAppStore((s) => s.season);
  const [searchParams] = useSearchParams();
  const roundParam = Number(searchParams.get("round"));
  const tabParam = searchParams.get("tab");

  const [selectedRound, setSelectedRound] = useState(
    roundParam > 0 ? roundParam : 1
  );
  const [activeTab, setActiveTab] = useState(
    VALID_TABS.includes(tabParam) ? tabParam : "race-results"
  );

  useEffect(() => {
    if (roundParam > 0) setSelectedRound(roundParam);
  }, [roundParam]);

  useEffect(() => {
    if (tabParam && VALID_TABS.includes(tabParam)) setActiveTab(tabParam);
  }, [tabParam]);

  const { data: headerData } = useWeekendHeader(season, selectedRound);
  const races = headerData?.rounds_options ?? EMPTY_ARRAY;
  const selectedRace = headerData?.active_race || {};
  const availableTabs = headerData?.available_tabs ?? EMPTY_ARRAY;
  const availableTabsKey = availableTabs.map((t) => t.id).join(",");
  const currentRound = selectedRace.round || selectedRound;

  // Auto-fallback to race-results if active tab is unavailable for selected season/round
  useEffect(() => {
    if (
      availableTabs.length > 0 &&
      !availableTabs.some((t) => t.id === activeTab)
    ) {
      setActiveTab("race-results");
    }
  }, [availableTabsKey, activeTab]);

  // Server-side sort states (no client-side sorting)
  const rrSort = useServerSort("finish_position");
  const sgSort = useServerSort("starting_grid_position");
  const qSort = useServerSort("quali_rank");
  const sqSort = useServerSort("position");
  const spSort = useServerSort("finish_position");
  const pSort = useServerSort("stop_number");
  const fpSort = useServerSort("position");

  const activeFpSession =
    activeTab === "fp1" || activeTab === "fp2" || activeTab === "fp3"
      ? activeTab.toUpperCase()
      : null;

  const { data: raceResults = [], isLoading: loadingResults } =
    useWeekendRaceResults(
      season,
      currentRound,
      rrSort.sortKey,
      rrSort.sortDir,
      activeTab === "race-results"
    );

  const { data: startingGrid = [], isLoading: loadingGrid } =
    useWeekendStartingGrid(
      season,
      currentRound,
      sgSort.sortKey,
      sgSort.sortDir,
      activeTab === "official-grid"
    );

  const { data: qualifying = [], isLoading: loadingQuali } =
    useWeekendQualifying(
      season,
      currentRound,
      qSort.sortKey,
      qSort.sortDir,
      activeTab === "qualifying"
    );

  const { data: sprintQualifying = [], isLoading: loadingSprintQuali } =
    useWeekendSprintQualifying(
      season,
      currentRound,
      sqSort.sortKey,
      sqSort.sortDir,
      activeTab === "sprint-qualifying"
    );

  const { data: sprintResults = [], isLoading: loadingSprint } =
    useWeekendSprintResults(
      season,
      currentRound,
      spSort.sortKey,
      spSort.sortDir,
      activeTab === "sprint-results"
    );

  const { data: pitStops = [], isLoading: loadingPit } = useWeekendPitStops(
    season,
    currentRound,
    pSort.sortKey,
    pSort.sortDir,
    activeTab === "pit-stops"
  );

  const { data: practiceRows = [], isLoading: loadingPractice } =
    useWeekendPractice(
      season,
      currentRound,
      activeFpSession,
      fpSort.sortKey,
      fpSort.sortDir,
      Boolean(activeFpSession)
    );

  const isLoading =
    (activeTab === "race-results" && loadingResults) ||
    (activeTab === "official-grid" && loadingGrid) ||
    (activeTab === "qualifying" && loadingQuali) ||
    (activeTab === "sprint-qualifying" && loadingSprintQuali) ||
    (activeTab === "sprint-results" && loadingSprint) ||
    (activeTab === "pit-stops" && loadingPit) ||
    (Boolean(activeFpSession) && loadingPractice);

  return (
    <section id="view-weekend-hub" className="content-view active">
      <WeekendHeroBanner
        season={season}
        currentRound={currentRound}
        selectedRace={selectedRace}
        races={races}
        onSelectRound={setSelectedRound}
      />

      <TabBar
        tabs={availableTabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="minimal-bar"
      />

      <div className="f1-minimal-panel">
        {isLoading ? (
          <TablePanelSkeleton rows={10} cols={6} />
        ) : (
          <div className="table-responsive">
            {activeTab === "race-results" && (
              <RaceResultsTable
                rows={raceResults}
                season={season}
                sortKey={rrSort.sortKey}
                sortDir={rrSort.sortDir}
                onSort={rrSort.requestSort}
              />
            )}

            {activeTab === "official-grid" && (
              <StartingGridTable
                rows={startingGrid}
                season={season}
                sortKey={sgSort.sortKey}
                sortDir={sgSort.sortDir}
                onSort={sgSort.requestSort}
              />
            )}

            {activeTab === "qualifying" && (
              <QualifyingTable
                rows={qualifying}
                season={season}
                sortKey={qSort.sortKey}
                sortDir={qSort.sortDir}
                onSort={qSort.requestSort}
              />
            )}

            {activeTab === "sprint-qualifying" && (
              <SprintQualifyingTable
                rows={sprintQualifying}
                season={season}
                sortKey={sqSort.sortKey}
                sortDir={sqSort.sortDir}
                onSort={sqSort.requestSort}
              />
            )}

            {activeTab === "sprint-results" && (
              <SprintResultsTable
                rows={sprintResults}
                season={season}
                sortKey={spSort.sortKey}
                sortDir={spSort.sortDir}
                onSort={spSort.requestSort}
              />
            )}

            {activeTab === "pit-stops" && (
              <PitStopsTable
                rows={pitStops}
                season={season}
                sortKey={pSort.sortKey}
                sortDir={pSort.sortDir}
                onSort={pSort.requestSort}
              />
            )}

            {activeFpSession && (
              <PracticeResultsTable
                rows={practiceRows}
                season={season}
                activeFpSession={activeFpSession}
                sortKey={fpSort.sortKey}
                sortDir={fpSort.sortDir}
                onSort={fpSort.requestSort}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
