import React from "react";
import Modal from "../common/Modal";
import WikiLink from "../common/WikiLink";
import DriverBadge from "../common/DriverBadge";
import TeamBadge from "../common/TeamBadge";
import EmptyState from "../common/EmptyState";
import { ProfileModalSkeleton } from "../common/Skeleton";
import { CountryFlag } from "../../utils/flags";
import { getCircuitTrackMap, getHeroImage } from "../../utils/f1Assets";

export default function CircuitDetailModal({
  isOpen,
  onClose,
  detail,
  isLoading,
}) {
  const winners = detail?.winners_history || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      hideHeader
      containerClassName="modal-sheet-circuit"
    >
      {isLoading ? (
        <ProfileModalSkeleton />
      ) : detail ? (
        (() => {
          const modalSvgUrl = getCircuitTrackMap(
            detail.circuit_name,
            detail.location,
            detail.country,
            detail.circuit_id
          );
          const modalHeroUrl = getHeroImage(
            detail.circuit_name,
            detail.location,
            detail.country,
            detail.circuit_id
          );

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
                <div
                  className="paddock-circuit-hero-scrim"
                  aria-hidden="true"
                />

                <div className="paddock-circuit-hero-inner">
                  <div className="paddock-circuit-hero-left">
                    <div className="paddock-driver-eyebrow">
                      <CountryFlag name={detail.country} size={16} />
                      <span>{detail.country || "Circuit"}</span>
                      {detail.location && (
                        <>
                          <span className="paddock-eyebrow-sep">·</span>
                          <span>{detail.location}</span>
                        </>
                      )}
                    </div>

                    <h3 className="paddock-circuit-title">
                      <WikiLink
                        text={detail.circuit_name}
                        url={detail.circuit_wiki_url}
                      />
                    </h3>

                    <div className="paddock-circuit-length-badge">
                      <strong>{detail.length_display}</strong>
                      {detail.length_display !== "—" && <span>km</span>}
                    </div>
                  </div>

                  <div className="paddock-circuit-hero-map">
                    {modalSvgUrl ? (
                      <img
                        src={modalSvgUrl}
                        alt={detail.circuit_name}
                        className="f1-circuit-modal-svg"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="circuit-card-svg-fallback">
                        <span>
                          {detail.location || detail.country || "Circuit"}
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
                    <dd>{detail.first_grand_prix ?? "—"}</dd>
                  </div>
                  <div className="paddock-meta-pair">
                    <dt>Races Held</dt>
                    <dd>{detail.number_of_gps ?? 0}</dd>
                  </div>
                  <div className="paddock-meta-pair is-wide">
                    <dt>Lap Record</dt>
                    <dd>
                      {detail.lap_record_time || "—"}
                      {detail.lap_record_driver && (
                        <span className="paddock-record-holder">
                          {" "}
                          · {detail.lap_record_driver}
                          {detail.lap_record_year
                            ? ` (${detail.lap_record_year})`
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

                  {winners.length > 0 ? (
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
                          {winners.map((h, i) => (
                            <tr key={i}>
                              <td className="cell-round">{h.year}</td>
                              <td>
                                <WikiLink
                                  text={h.grand_prix_name}
                                  url={h.race_wiki_url}
                                />
                              </td>
                              <td>
                                <DriverBadge
                                  name={h.winner_name}
                                  team={h.winning_team}
                                  season={h.year}
                                  wikiUrl={h.driver_wiki_url}
                                />
                              </td>
                              <td>
                                <TeamBadge
                                  name={h.winning_team}
                                  season={h.year}
                                  wikiUrl={h.constructor_wiki_url}
                                />
                              </td>
                              <td className="cell-tabular text-right">
                                {h.winning_time}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState>
                      No recorded Grand Prix winner history for this circuit.
                    </EmptyState>
                  )}
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        <EmptyState>No circuit details available.</EmptyState>
      )}
    </Modal>
  );
}
