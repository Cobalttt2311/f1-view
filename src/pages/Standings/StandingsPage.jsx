import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import { useServerSort } from "../../hooks/useServerSort";
import {
  useDriversStandingsBoard,
  useConstructorsStandingsBoard,
} from "../../hooks/useStandings";
import PageHeader from "../../components/common/PageHeader";
import TabBar from "../../components/common/TabBar";
import {
  CardGridSkeleton,
  TablePanelSkeleton,
} from "../../components/common/Skeleton";
import DriverPodiumCard from "../../components/Standings/DriverPodiumCard";
import ConstructorPodiumCard from "../../components/Standings/ConstructorPodiumCard";
import DriverStandingsTable from "../../components/Standings/DriverStandingsTable";
import ConstructorStandingsTable from "../../components/Standings/ConstructorStandingsTable";

const STANDINGS_TABS = [
  { id: "drivers", label: "Drivers", elementId: "btn-standings-drivers" },
  {
    id: "constructors",
    label: "Constructors",
    elementId: "btn-standings-constructors",
  },
];

export default function StandingsPage() {
  const season = useAppStore((s) => s.season);
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [tab, setTab] = useState(
    tabParam === "constructors" ? "constructors" : "drivers"
  );

  useEffect(() => {
    if (tabParam === "constructors" || tabParam === "drivers") {
      setTab(tabParam);
    }
  }, [tabParam]);

  const dSort = useServerSort("championship_rank", "asc");
  const cSort = useServerSort("championship_rank", "asc");

  const { data: driversBoard, isLoading: loadingDrivers } =
    useDriversStandingsBoard(
      season,
      dSort.sortKey,
      dSort.sortDir,
      tab === "drivers"
    );

  const { data: constructorsBoard, isLoading: loadingConstructors } =
    useConstructorsStandingsBoard(
      season,
      cSort.sortKey,
      cSort.sortDir,
      tab === "constructors"
    );

  const top3Drivers = driversBoard?.podium || [];
  const driverRows = driversBoard?.items || [];
  const top3Constructors = constructorsBoard?.podium || [];
  const constructorRows = constructorsBoard?.items || [];

  const isLoading = tab === "drivers" ? loadingDrivers : loadingConstructors;

  return (
    <section id="view-standings" className="content-view active">
      <PageHeader
        overline={`${season} FIA FORMULA ONE WORLD CHAMPIONSHIP`}
        title="Championship Standings"
      />

      <TabBar
        tabs={STANDINGS_TABS}
        activeTab={tab}
        onChange={setTab}
        variant="segmented"
        className="f1-tabs-5050"
      />

      {isLoading ? (
        <>
          <CardGridSkeleton
            count={3}
            gridClass="standings-podium-grid"
            cardHeight={164}
          />
          <div className="f1-minimal-panel">
            <TablePanelSkeleton rows={8} cols={5} />
          </div>
        </>
      ) : (
        <>
          {tab === "drivers" && top3Drivers.length > 0 && (
            <div className="standings-podium-grid">
              {top3Drivers.map((d, idx) => (
                <DriverPodiumCard
                  key={`${season}-${d.driver_code || d.driver_name}`}
                  driver={d}
                  rank={d.championship_rank ?? idx + 1}
                  season={season}
                />
              ))}
            </div>
          )}

          {tab === "constructors" && top3Constructors.length > 0 && (
            <div className="standings-podium-grid">
              {top3Constructors.map((c, idx) => (
                <ConstructorPodiumCard
                  key={`${season}-${c.constructor_name}`}
                  constructorItem={c}
                  rank={c.championship_rank ?? idx + 1}
                  season={season}
                />
              ))}
            </div>
          )}

          <div className="f1-minimal-panel">
            <div className="table-responsive">
              {tab === "drivers" ? (
                <DriverStandingsTable
                  rows={driverRows}
                  season={season}
                  sortKey={dSort.sortKey}
                  sortDir={dSort.sortDir}
                  onSort={dSort.requestSort}
                />
              ) : (
                <ConstructorStandingsTable
                  rows={constructorRows}
                  season={season}
                  sortKey={cSort.sortKey}
                  sortDir={cSort.sortDir}
                  onSort={cSort.requestSort}
                />
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
