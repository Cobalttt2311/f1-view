import React, { useState } from "react";
import { useAppStore } from "../../stores/useAppStore";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useServerSort } from "../../hooks/useServerSort";
import {
  useSeasonDrivers,
  useDriversDirectory,
  useDriverProfile,
} from "../../hooks/useDirectory";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import EmptyState from "../../components/common/EmptyState";
import { CardGridSkeleton } from "../../components/common/Skeleton";
import EditorialDriverCard from "../../components/Drivers/EditorialDriverCard";
import DriversArchiveTable from "../../components/Drivers/DriversArchiveTable";
import DriverProfileModal from "../../components/Drivers/DriverProfileModal";

export default function DriversPage({ mode = "grid" }) {
  const season = useAppStore((s) => s.season);
  const isArchiveMode = mode === "archive";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const sort = useServerSort("full_name", "asc");

  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [isSeasonContext, setIsSeasonContext] = useState(false);

  const { data: seasonDrivers = [], isLoading: loadingSeasonDrivers } =
    useSeasonDrivers(season, debouncedSearch, !isArchiveMode);

  const { data: dirData, isLoading: loadingDirectory } = useDriversDirectory(
    {
      search: debouncedSearch,
      sortBy: sort.sortKey,
      sortDir: sort.sortDir,
      page,
      limit: 15,
    },
    isArchiveMode
  );

  const { data: activeProfile, isLoading: loadingProfile } = useDriverProfile(
    selectedDriverId,
    isSeasonContext ? season : null
  );

  const handleOpenDriverProfile = (driverId, fromSeasonGrid = false) => {
    if (!driverId) return;
    setIsSeasonContext(Boolean(fromSeasonGrid));
    setSelectedDriverId(driverId);
  };

  const handleCloseModal = () => {
    setSelectedDriverId(null);
    setIsSeasonContext(false);
  };

  return (
    <section id="view-drivers-db" className="content-view active">
      <PageHeader
        overline={
          isArchiveMode
            ? "ALL-TIME FORMULA 1 DRIVER ARCHIVE"
            : `${season} OFFICIAL F1 DRIVER LINEUP`
        }
        title={isArchiveMode ? "Drivers Directory" : `${season} Drivers`}
        actions={
          <SearchInput
            id="driver-search-input"
            placeholder="Search driver, team, or nationality..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        }
      />

      {!isArchiveMode && (
        <div className="mb-4">
          {loadingSeasonDrivers ? (
            <CardGridSkeleton
              count={8}
              gridClass="f1-drivers-editorial-grid"
              cardHeight={164}
            />
          ) : seasonDrivers.length > 0 ? (
            <div className="f1-drivers-editorial-grid">
              {seasonDrivers.map((d) => (
                <EditorialDriverCard
                  key={d.driver_id || d.driver_code || d.driver_name}
                  driver={d}
                  season={season}
                  onSelect={() => handleOpenDriverProfile(d.driver_id, true)}
                />
              ))}
            </div>
          ) : (
            <EmptyState>No drivers found for {season}.</EmptyState>
          )}
        </div>
      )}

      {isArchiveMode && (
        <DriversArchiveTable
          isLoading={loadingDirectory}
          rows={dirData?.items || []}
          totalItems={dirData?.total_items || 0}
          page={dirData?.page || page}
          totalPages={dirData?.total_pages || 1}
          onPageChange={setPage}
          sortKey={sort.sortKey}
          sortDir={sort.sortDir}
          onSort={(col) => {
            sort.requestSort(col);
            setPage(1);
          }}
          onSelectDriver={(d) => handleOpenDriverProfile(d.driver_id, false)}
        />
      )}

      <DriverProfileModal
        isOpen={Boolean(selectedDriverId)}
        onClose={handleCloseModal}
        loadingProfile={loadingProfile}
        activeProfile={activeProfile}
        isSeasonContext={isSeasonContext}
        season={season}
      />
    </section>
  );
}
