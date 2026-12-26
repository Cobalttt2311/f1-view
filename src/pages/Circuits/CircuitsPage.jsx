import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { F1Api, toArray } from "../../api/client";
import WikiLink from "../../components/common/WikiLink";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import DriverBadge from "../../components/common/DriverBadge";
import TeamBadge from "../../components/common/TeamBadge";
import {
  CardGridSkeleton,
  TablePanelSkeleton,
} from "../../components/common/Skeleton";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

function FeaturedCircuitCard({ circuit, onSelect }) {
  const [svgFailed, setSvgFailed] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);

  const svgUrl = getCircuitTrackMap(
    circuit.circuit_name,
    circuit.location,
    circuit.country,
    circuit.circuitId
  );
  const heroUrl = getHeroImage(
    circuit.circuit_name,
    circuit.location,
    circuit.country,
    circuit.circuitId
  );

  return (
    <div
      className="f1-circuit-visual-card"
      onClick={onSelect}
      style={{
        backgroundImage:
          heroUrl && !heroFailed
            ? `linear-gradient(180deg, rgba(10,11,16,0.72) 0%, rgba(10,11,16,0.94) 100%), url("${heroUrl}")`
            : "linear-gradient(135deg, #13151f 0%, #0b0c12 100%)",
      }}
    >
      {heroUrl && (
        <img
          src={heroUrl}
          alt=""
          style={{ display: "none" }}
          onError={() => setHeroFailed(true)}
        />
      )}

      <div className="circuit-card-top">
        <div className="circuit-country-tag">
          <CountryFlag name={circuit.country} size={18} />
          <span>{circuit.country || "-"}</span>
        </div>
        {circuit.altitude_meters !== undefined &&
          circuit.altitude_meters !== null && (
            <span className="f1-minimal-pill">
              ALT {circuit.altitude_meters}M
            </span>
          )}
      </div>

      <div className="circuit-card-svg-stage">
        {svgUrl && !svgFailed ? (
          <img
            src={svgUrl}
            alt={circuit.circuit_name}
            className="circuit-card-svg"
            loading="lazy"
            onError={() => setSvgFailed(true)}
          />
        ) : (
          <div className="circuit-card-svg-fallback">
            <span>{circuit.location || circuit.country || "CIRCUIT"}</span>
          </div>
        )}
      </div>

      <div className="circuit-card-bottom">
        <div>
          <h4 className="circuit-card-title">{circuit.circuit_name}</h4>
          <span className="circuit-card-loc">
            {[circuit.location, circuit.country].filter(Boolean).join(", ")}
          </span>
        </div>
        <span className="circuit-card-cta">
          Past Winners <i className="fa-solid fa-arrow-right"></i>
        </span>
      </div>
    </div>
  );
}

export default function CircuitsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 12;

  const [selectedCircuit, setSelectedCircuit] = useState(null);

  const { data: circuits = [], isLoading } = useQuery({
    queryKey: ["circuits"],
    queryFn: async () => {
      const res = await F1Api.getCircuits();
      return toArray(res);
    },
  });

  const { data: winnersHistory = [], isLoading: loadingHistory } = useQuery({
    queryKey: ["circuitHistory", selectedCircuit?.id],
    queryFn: async () => {
      if (!selectedCircuit?.id) return [];
      const res = await F1Api.getCircuitHistory(selectedCircuit.id);
      return toArray(res);
    },
    enabled: !!selectedCircuit?.id,
  });

  const safeCircuits = Array.isArray(circuits) ? circuits : [];
  const safeWinnersHistory = Array.isArray(winnersHistory)
    ? winnersHistory
    : [];

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return safeCircuits.filter(
      (c) =>
        (c?.circuit_name && c.circuit_name.toLowerCase().includes(q)) ||
        (c?.country && c.country.toLowerCase().includes(q)) ||
        (c?.location && c.location.toLowerCase().includes(q))
    );
  }, [safeCircuits, search]);

  const sortedCircuits = useMemo(() => {
    return [...filtered].sort((a, b) =>
      String(a?.circuit_name || "").localeCompare(String(b?.circuit_name || ""))
    );
  }, [filtered]);

  const totalPages = Math.ceil(sortedCircuits.length / itemsPerPage) || 1;
  const safePage = Math.min(Math.max(1, page), totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return sortedCircuits.slice(start, start + itemsPerPage);
  }, [sortedCircuits, safePage]);

  const openCircuitWinners = (c) => {
    setSelectedCircuit({
      id: c.circuitId || c.circuit_id || c.id,
      name: c.circuit_name,
      country: c.country,
      location: c.location,
      circuitRef: c.circuitRef,
      altitude_meters: c.altitude_meters,
      circuit_wiki_url: c.circuit_wiki_url,
      first_grand_prix: c.first_grand_prix,
      number_of_gps: c.number_of_gps,
      length_km: c.length_km,
      lap_record_time: c.lap_record_time,
      lap_record_driver: c.lap_record_driver,
      lap_record_year: c.lap_record_year,
    });
  };

  return (
    <section id="view-circuits-db" className="content-view active">
      <div className="f1-page-header">
        <div>
          <span className="page-overline">WORLD GRAND PRIX VENUES & WINNERS</span>
          <h2 className="page-main-title">
            Circuits Directory & Historical Winners
          </h2>
        </div>

        <div className="header-action-group">
          <input
            type="text"
            id="circuit-search-input"
            className="f1-minimal-search"
            placeholder="Search circuit name, city, or country..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* CIRCUITS VISUAL CARD GRID + PAGINATION */}
      {isLoading ? (
        <CardGridSkeleton
          count={9}
          gridClass="f1-circuits-featured-grid mb-4"
          cardHeight={240}
        />
      ) : paginated.length > 0 ? (
        <>
          <div className="f1-circuits-featured-grid mb-4">
            {paginated.map((c) => (
              <FeaturedCircuitCard
                key={c.circuitId || c.circuit_name}
                circuit={c}
                onSelect={() => openCircuitWinners(c)}
              />
            ))}
          </div>

          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </>
      ) : (
        <div className="f1-empty-state">No circuits found.</div>
      )}

      {/* CIRCUIT DETAIL & PAST GRAND PRIX WINNERS MODAL */}
      <Modal
        isOpen={!!selectedCircuit}
        onClose={() => setSelectedCircuit(null)}
        hideHeader
        containerClassName="modal-sheet-circuit"
      >
        {selectedCircuit && (() => {
          const modalSvgUrl = getCircuitTrackMap(
            selectedCircuit.name,
            selectedCircuit.location,
            selectedCircuit.country,
            selectedCircuit.id
          );
          const modalHeroUrl = getHeroImage(
            selectedCircuit.name,
            selectedCircuit.location,
            selectedCircuit.country,
            selectedCircuit.id
          );
          const lengthText =
            selectedCircuit.length_km !== undefined &&
            selectedCircuit.length_km !== null
              ? Number(selectedCircuit.length_km).toFixed(3)
              : "—";

          return (
            <div className="paddock-circuit-sheet">
              <div
                className="paddock-circuit-hero"
                style={{
                  backgroundImage: modalHeroUrl
                    ? `url("${modalHeroUrl}")`
                    : undefined,
                }}
              >
                <div className="paddock-circuit-hero-scrim" aria-hidden="true" />

                <div className="paddock-circuit-hero-inner">
                  <div className="paddock-circuit-hero-left">
                    <div className="paddock-driver-eyebrow">
                      <CountryFlag name={selectedCircuit.country} size={16} />
                      <span>{selectedCircuit.country || "Circuit"}</span>
                      {selectedCircuit.location && (
                        <>
                          <span className="paddock-eyebrow-sep">·</span>
                          <span>{selectedCircuit.location}</span>
                        </>
                      )}
                    </div>

                    <h3 className="paddock-circuit-title">
                      <WikiLink
                        text={selectedCircuit.name}
                        url={selectedCircuit.circuit_wiki_url}
                      />
                    </h3>

                    <div className="paddock-circuit-length-badge">
                      <strong>{lengthText}</strong>
                      {lengthText !== "—" && <span>km</span>}
                    </div>
                  </div>

                  <div className="paddock-circuit-hero-map">
                    {modalSvgUrl ? (
                      <img
                        src={modalSvgUrl}
                        alt={selectedCircuit.name}
                        className="f1-circuit-modal-svg"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="circuit-card-svg-fallback">
                        <span>
                          {selectedCircuit.location ||
                            selectedCircuit.country ||
                            "Circuit"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="paddock-circuit-body">
                <dl className="paddock-circuit-specs">
                  <div className="paddock-meta-pair">
                    <dt>First Grand Prix</dt>
                    <dd>{selectedCircuit.first_grand_prix ?? "—"}</dd>
                  </div>
                  <div className="paddock-meta-pair">
                    <dt>Races Held</dt>
                    <dd>{selectedCircuit.number_of_gps ?? 0}</dd>
                  </div>
                  <div className="paddock-meta-pair is-wide">
                    <dt>Lap Record</dt>
                    <dd>
                      {selectedCircuit.lap_record_time || "—"}
                      {selectedCircuit.lap_record_driver && (
                        <span className="paddock-record-holder">
                          {" "}
                          · {selectedCircuit.lap_record_driver}
                          {selectedCircuit.lap_record_year
                            ? ` (${selectedCircuit.lap_record_year})`
                            : ""}
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="paddock-circuit-winners-wrap">
                  <span className="paddock-section-kicker">
                    Past Grand Prix Winners
                  </span>

                  {loadingHistory ? (
                    <TablePanelSkeleton rows={6} cols={5} />
                  ) : safeWinnersHistory.length > 0 ? (
                    <div
                      className="table-responsive"
                      style={{ maxHeight: "380px" }}
                    >
                      <table className="f1-minimal-table">
                        <thead>
                          <tr>
                            <th>Season</th>
                            <th>Grand Prix</th>
                            <th>Winner</th>
                            <th>Team</th>
                            <th className="text-right">Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {safeWinnersHistory.map((h, i) => {
                            const winnerName =
                              h.winner_name || h.driver_name || h.winner || "—";
                            const teamName =
                              h.winning_team ||
                              h.constructor_name ||
                              h.team ||
                              "—";
                            return (
                              <tr key={i}>
                                <td className="cell-round">{h.year}</td>
                                <td>
                                  <WikiLink
                                    text={h.grand_prix_name || h.race_name}
                                    url={h.race_wiki_url}
                                  />
                                </td>
                                <td>
                                  <DriverBadge
                                    name={winnerName}
                                    team={teamName}
                                    season={h.year}
                                    wikiUrl={h.driver_wiki_url}
                                  />
                                </td>
                                <td>
                                  <TeamBadge
                                    name={teamName}
                                    season={h.year}
                                    wikiUrl={h.constructor_wiki_url}
                                  />
                                </td>
                                <td className="cell-tabular text-right">
                                  {h.winning_time ||
                                    h.time ||
                                    h.race_time ||
                                    "—"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="f1-empty-state">
                      No recorded Grand Prix winner history for this circuit.
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </section>
  );
}
