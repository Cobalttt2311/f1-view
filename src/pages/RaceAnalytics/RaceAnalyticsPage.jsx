import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import { useRaceAnalyticsStore } from "../../stores/useRaceAnalyticsStore";
import {
  useRaceAnalyticsRounds,
  useQualifyingMeta,
  useQualifyingComparison,
  useTyreStrategy,
  useLaptimeRecords,
} from "../../hooks/useRaceAnalytics";
import EmptyState from "../../components/common/EmptyState";
import TabBar from "../../components/common/TabBar";
import { ChartSkeleton } from "../../components/common/Skeleton";
import RaceAnalyticsHeroBanner from "../../components/RaceAnalytics/RaceAnalyticsHeroBanner";
import LapChartTab from "../../components/RaceAnalytics/LapChartTab";
import QualifyingAnalysisTab from "../../components/RaceAnalytics/QualifyingAnalysisTab";
import TyreStrategyTab from "../../components/RaceAnalytics/TyreStrategyTab";
import LaptimeRecordsTab from "../../components/RaceAnalytics/LaptimeRecordsTab";
import { getHeroImage } from "../../utils/f1Assets";
import { getPointAtTime } from "../../utils/raceAnalyticsHelpers";

const EMPTY_ARRAY = [];

const RACE_ANALYTICS_TABS = [
  { id: "lap-chart", label: "Lap Chart" },
  { id: "lap-telemetry", label: "Qualifying Analysis" },
  { id: "stints", label: "Tyre Strategy" },
  { id: "sectors", label: "Laptime Records" },
];

export default function RaceAnalyticsPage() {
  const season = useAppStore((s) => s.season);
  const [searchParams] = useSearchParams();
  const roundParam = Number(searchParams.get("round"));
  const [selectedRound, setSelectedRound] = useState(
    roundParam > 0 ? roundParam : 1
  );

  useEffect(() => {
    if (roundParam > 0) setSelectedRound(roundParam);
  }, [roundParam]);

  // Zustand UI & playback controls state
  const activeTab = useRaceAnalyticsStore((s) => s.activeTab);
  const setActiveTab = useRaceAnalyticsStore((s) => s.setActiveTab);
  const stintSession = useRaceAnalyticsStore((s) => s.stintSession);
  const setStintSession = useRaceAnalyticsStore((s) => s.setStintSession);
  const sectorSession = useRaceAnalyticsStore((s) => s.sectorSession);
  const setSectorSession = useRaceAnalyticsStore((s) => s.setSectorSession);
  const lapChartFilter = useRaceAnalyticsStore((s) => s.lapChartFilter);
  const setLapChartFilter = useRaceAnalyticsStore((s) => s.setLapChartFilter);
  const qualiSortDir = useRaceAnalyticsStore((s) => s.qualiSortDir);
  const toggleQualiSortDir = useRaceAnalyticsStore((s) => s.toggleQualiSortDir);
  const selectedDrivers = useRaceAnalyticsStore((s) => s.selectedDrivers);
  const setSelectedDrivers = useRaceAnalyticsStore((s) => s.setSelectedDrivers);
  const isPlaying = useRaceAnalyticsStore((s) => s.isPlaying);
  const setIsPlaying = useRaceAnalyticsStore((s) => s.setIsPlaying);
  const playbackSpeed = useRaceAnalyticsStore((s) => s.playbackSpeed);
  const setPlaybackSpeed = useRaceAnalyticsStore((s) => s.setPlaybackSpeed);
  const hasRunStarted = useRaceAnalyticsStore((s) => s.hasRunStarted);
  const setHasRunStarted = useRaceAnalyticsStore((s) => s.setHasRunStarted);

  // High-frequency animation clock kept local so store subscribers don't re-render at 60fps
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef(null);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsPickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // 1. Unified Rounds Query (v2)
  const { data: roundsResp, isLoading: loadingRounds } =
    useRaceAnalyticsRounds(season);
  const hasFastF1 = Boolean(roundsResp?.has_fastf1);
  const roundOptions = roundsResp?.rounds ?? EMPTY_ARRAY;
  const hasAnyRounds = roundOptions.length > 0;
  const roundOptionsKey = roundOptions.map((r) => r.round).join(",");

  useEffect(() => {
    if (roundOptions.length > 0) {
      const exists = roundOptions.some(
        (r) => Number(r.round) === Number(selectedRound)
      );
      if (!exists) setSelectedRound(Number(roundOptions[0].round));
    }
  }, [roundOptionsKey, season]);

  const activeRoundObj = useMemo(
    () =>
      roundOptions.find((r) => Number(r.round) === Number(selectedRound)) ||
      roundOptions[0] ||
      {},
    [roundOptions, selectedRound]
  );

  const heroBgUrl = activeRoundObj?.circuit_name
    ? getHeroImage(
        activeRoundObj.circuit_name,
        activeRoundObj.grand_prix_name,
        activeRoundObj.location,
        activeRoundObj.country,
        activeRoundObj.circuit_id
      )
    : "/assets/hero/dashboard_hero.jpg";

  // 2. Qualifying Meta (Weather + Driver Options + Timing Tower — server computed)
  const {
    data: qualiMeta,
    isLoading: loadingMeta,
    isFetching: fetchingMeta,
  } = useQualifyingMeta(
    season,
    selectedRound,
    qualiSortDir,
    hasFastF1 && Boolean(selectedRound)
  );
  const weather = qualiMeta?.weather || null;
  const driverOptions = qualiMeta?.driver_options ?? EMPTY_ARRAY;
  const driverOptionsKey = driverOptions.map((d) => d.driver_code).join(",");

  // Default to Top 2 fastest drivers whenever season/round/options actually change
  useEffect(() => {
    if (driverOptions.length > 0) {
      const defaults = driverOptions.slice(0, 2).map((d) => d.driver_code);
      setSelectedDrivers(defaults);
    } else {
      setSelectedDrivers(EMPTY_ARRAY);
    }
  }, [season, selectedRound, driverOptionsKey]);

  const driversParam = selectedDrivers.join(",");

  // 3. Qualifying Comparison (Breakdown %, Delta, Corner Zones, Track Map SVG — server computed!)
  const {
    data: comparison,
    isLoading: loadingComp,
    isFetching: fetchingComp,
  } = useQualifyingComparison(
    season,
    selectedRound,
    driversParam,
    hasFastF1 && activeTab === "lap-telemetry" && Boolean(driversParam)
  );

  const maxTimeMs = comparison?.max_time_ms || 0;
  const maxDist = comparison?.max_dist || 0;
  const primaryDriver = comparison?.drivers?.[0] || null;
  const currentPrimaryPoint = getPointAtTime(
    primaryDriver?.points || [],
    currentTimeMs
  );
  const currentDist = currentPrimaryPoint?.d ?? maxDist;

  useEffect(() => {
    setIsPlaying(false);
    setHasRunStarted(maxTimeMs > 0);
    setCurrentTimeMs(maxTimeMs);
    lastFrameRef.current = null;
  }, [season, selectedRound, driversParam, maxTimeMs]);

  useEffect(() => {
    if (!isPlaying || maxTimeMs <= 0) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const tick = (now) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const deltaMs = now - lastFrameRef.current;
      lastFrameRef.current = now;

      setCurrentTimeMs((prev) => {
        const next = prev + deltaMs * playbackSpeed * 3.2;
        if (next >= maxTimeMs) {
          setIsPlaying(false);
          return maxTimeMs;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackSpeed, maxTimeMs]);

  // 4. Tyre Strategy (v2 single request)
  const { data: strategyData, isLoading: loadingStints } = useTyreStrategy(
    season,
    selectedRound,
    stintSession,
    hasFastF1 && activeTab === "stints"
  );

  // 5. Laptime Records (v2 single request)
  const { data: laptimeData, isLoading: loadingSectors } = useLaptimeRecords(
    season,
    selectedRound,
    sectorSession,
    hasFastF1 && activeTab === "sectors"
  );

  useEffect(() => {
    setLapChartFilter(null);
  }, [season, selectedRound, sectorSession]);

  const toggleDriverCode = (code) => {
    setSelectedDrivers((prev) => {
      if (prev.includes(code)) {
        return prev.length <= 1 ? prev : prev.filter((c) => c !== code);
      }
      return [...prev, code];
    });
  };

  const applyDriverPreset = (mode) => {
    if (!driverOptions.length) return;
    if (mode === "top2")
      setSelectedDrivers(driverOptions.slice(0, 2).map((d) => d.driver_code));
    else if (mode === "top3")
      setSelectedDrivers(driverOptions.slice(0, 3).map((d) => d.driver_code));
    else if (mode === "top5")
      setSelectedDrivers(driverOptions.slice(0, 5).map((d) => d.driver_code));
    else if (mode === "all")
      setSelectedDrivers(driverOptions.map((d) => d.driver_code));
  };

  return (
    <section id="view-telemetry" className="content-view active">
      <RaceAnalyticsHeroBanner
        heroBgUrl={heroBgUrl}
        hasAnyRounds={hasAnyRounds}
        activeRoundObj={activeRoundObj}
        selectedRound={selectedRound}
        onSelectRound={setSelectedRound}
        roundOptions={roundOptions}
        weather={weather}
      />

      {loadingRounds ? (
        <ChartSkeleton />
      ) : !hasAnyRounds ? (
        <div className="f1-minimal-panel p-4">
          <EmptyState>No data available.</EmptyState>
        </div>
      ) : (
        <>
          <div className="telemetry-top-meta">
            <TabBar
              tabs={RACE_ANALYTICS_TABS}
              activeTab={activeTab}
              onChange={setActiveTab}
              variant="minimal"
              className="mb-0"
            />
          </div>

          {activeTab === "lap-chart" && (
            <LapChartTab embedded roundOverride={selectedRound} />
          )}

          {activeTab !== "lap-chart" && !loadingRounds && !hasFastF1 && (
            <div className="f1-minimal-panel p-4">
              <EmptyState>No data available.</EmptyState>
            </div>
          )}

          {activeTab === "lap-telemetry" && (hasFastF1 || loadingRounds) && (
            <QualifyingAnalysisTab
              season={season}
              selectedRound={selectedRound}
              activeRoundObj={activeRoundObj}
              driverOptions={driverOptions}
              selectedDrivers={selectedDrivers}
              isPickerOpen={isPickerOpen}
              setIsPickerOpen={setIsPickerOpen}
              pickerRef={pickerRef}
              applyDriverPreset={applyDriverPreset}
              toggleDriverCode={toggleDriverCode}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              hasRunStarted={hasRunStarted}
              setHasRunStarted={setHasRunStarted}
              currentTimeMs={currentTimeMs}
              setCurrentTimeMs={setCurrentTimeMs}
              playbackSpeed={playbackSpeed}
              setPlaybackSpeed={setPlaybackSpeed}
              currentDist={currentDist}
              isLoadingBoard={
                loadingRounds ||
                loadingMeta ||
                fetchingMeta ||
                loadingComp ||
                fetchingComp ||
                (driverOptions.length > 0 && selectedDrivers.length === 0)
              }
              comparison={comparison}
              timingTowerRows={qualiMeta?.timing_tower || []}
              showTyreCol={Boolean(qualiMeta?.show_tyre_col)}
              showLapsCol={Boolean(qualiMeta?.show_laps_col)}
              qualiSortDir={qualiSortDir}
              onToggleQualiSort={toggleQualiSortDir}
            />
          )}

          {activeTab === "stints" && (hasFastF1 || loadingRounds) && (
            <TyreStrategyTab
              season={season}
              selectedRound={selectedRound}
              stintSession={stintSession}
              onChangeStintSession={setStintSession}
              loadingStints={loadingStints}
              strategy={strategyData}
            />
          )}

          {activeTab === "sectors" && (hasFastF1 || loadingRounds) && (
            <LaptimeRecordsTab
              season={season}
              selectedRound={selectedRound}
              sectorSession={sectorSession}
              onChangeSectorSession={setSectorSession}
              loadingSectors={loadingSectors}
              lapData={laptimeData}
              lapChartFilter={lapChartFilter}
              onChangeLapChartFilter={setLapChartFilter}
            />
          )}
        </>
      )}
    </section>
  );
}
