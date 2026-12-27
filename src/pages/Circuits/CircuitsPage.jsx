import React, { useState } from "react";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useCircuitsDirectory, useCircuitDetail } from "../../hooks/useDirectory";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import { CardGridSkeleton } from "../../components/common/Skeleton";
import FeaturedCircuitCard from "../../components/Circuits/FeaturedCircuitCard";
import CircuitDetailModal from "../../components/Circuits/CircuitDetailModal";

export default function CircuitsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [selectedCircuitId, setSelectedCircuitId] = useState(null);

  const { data: dirData, isLoading } = useCircuitsDirectory({
    search: debouncedSearch,
    page,
    limit: 12,
  });

  const { data: circuitDetail, isLoading: loadingDetail } =
    useCircuitDetail(selectedCircuitId);

  const circuits = dirData?.items || [];

  return (
    <section id="view-circuits-db" className="content-view active">
      <PageHeader
        overline="WORLD GRAND PRIX VENUES & WINNERS"
        title="Circuits Directory & Historical Winners"
        actions={
          <SearchInput
            id="circuit-search-input"
            placeholder="Search circuit name, city, or country..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        }
      />

      {isLoading ? (
        <CardGridSkeleton
          count={9}
          gridClass="f1-circuits-featured-grid mb-4"
          cardHeight={240}
        />
      ) : circuits.length > 0 ? (
        <>
          <div className="f1-circuits-featured-grid mb-4">
            {circuits.map((c) => (
              <FeaturedCircuitCard
                key={c.circuit_id || c.circuit_name}
                circuit={c}
                onSelect={() => setSelectedCircuitId(c.circuit_id)}
              />
            ))}
          </div>

          <Pagination
            page={dirData?.page || page}
            totalPages={dirData?.total_pages || 1}
            totalItems={dirData?.total_items || 0}
            onPageChange={setPage}
          />
        </>
      ) : (
        <EmptyState>No circuits found.</EmptyState>
      )}

      <CircuitDetailModal
        isOpen={Boolean(selectedCircuitId)}
        onClose={() => setSelectedCircuitId(null)}
        detail={circuitDetail}
        isLoading={loadingDetail}
      />
    </section>
  );
}
