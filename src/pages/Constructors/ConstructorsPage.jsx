import React, { useState } from "react";
import { useAppStore } from "../../stores/useAppStore";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useServerSort } from "../../hooks/useServerSort";
import {
  useSeasonConstructors,
  useConstructorsDirectory,
} from "../../hooks/useDirectory";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import EmptyState from "../../components/common/EmptyState";
import { CardGridSkeleton } from "../../components/common/Skeleton";
import ConstructorLiveryCard from "../../components/Constructors/ConstructorLiveryCard";
import ConstructorsArchiveTable from "../../components/Constructors/ConstructorsArchiveTable";

export default function ConstructorsPage({ mode = "grid" }) {
  const season = useAppStore((s) => s.season);
  const isArchiveMode = mode === "archive";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const sort = useServerSort("constructor_name", "asc");

  const { data: seasonTeams = [], isLoading: loadingSeasonTeams } =
    useSeasonConstructors(season, debouncedSearch, !isArchiveMode);

  const { data: dirData, isLoading: loadingDirectory } =
    useConstructorsDirectory(
      {
        search: debouncedSearch,
        sortBy: sort.sortKey,
        sortDir: sort.sortDir,
        page,
        limit: 15,
      },
      isArchiveMode
    );

  return (
    <section id="view-constructors-db" className="content-view active">
      <PageHeader
        overline={
          isArchiveMode
            ? "ALL-TIME FORMULA 1 TEAMS & CHASSIS ARCHIVE"
            : `${season} FORMULA 1 CONSTRUCTORS`
        }
        title={
          isArchiveMode ? "Constructors Directory" : `${season} Constructors`
        }
        actions={
          <SearchInput
            id="constructor-search-input"
            placeholder="Search constructor team or nationality..."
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
          {loadingSeasonTeams ? (
            <CardGridSkeleton
              count={6}
              gridClass="f1-constructors-editorial-grid"
              cardHeight={210}
            />
          ) : seasonTeams.length > 0 ? (
            <div className="f1-constructors-editorial-grid">
              {seasonTeams.map((team, idx) => (
                <ConstructorLiveryCard
                  key={`${season}-${team.constructor_name || idx}`}
                  teamItem={team}
                  teamDrivers={team.drivers || []}
                  season={season}
                />
              ))}
            </div>
          ) : (
            <EmptyState>No constructors found for {season}.</EmptyState>
          )}
        </div>
      )}

      {isArchiveMode && (
        <ConstructorsArchiveTable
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
        />
      )}
    </section>
  );
}
