import React from "react";
import Pagination from "../common/Pagination";
import DriverBadge from "../common/DriverBadge";
import SortableTh from "../common/SortableTh";
import { TableRowsSkeleton } from "../common/Skeleton";
import { CountryFlag } from "../../utils/flags";

export default function DriversArchiveTable({
  isLoading,
  rows,
  totalItems,
  page,
  totalPages,
  onPageChange,
  sortKey,
  sortDir,
  onSort,
  onSelectDriver,
}) {
  return (
    <div className="f1-minimal-panel">
      <div className="panel-header-bar">
        <div>
          <h3 className="panel-title">All-Time Drivers Archive</h3>
          <p className="panel-subtitle">
            Complete historical database ({totalItems} drivers)
          </p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="f1-minimal-table" id="drivers-directory-table">
          <thead>
            <tr>
              <SortableTh label="No." columnKey="permanent_number" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <SortableTh label="Driver" columnKey="full_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <SortableTh label="Nationality" columnKey="nationality" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableRowsSkeleton rows={10} cols={3} />
            ) : rows.length > 0 ? (
              rows.map((d, idx) => (
                <tr
                  key={d.driver_id || d.full_name || idx}
                  className="clickable-row"
                  onClick={() => onSelectDriver(d)}
                >
                  <td className="cell-tabular cell-muted">
                    {d.permanent_number || "—"}
                  </td>
                  <td>
                    <DriverBadge
                      name={d.full_name}
                      code={d.driver_code}
                      team=""
                      wikiUrl={d.driver_wiki_url}
                    />
                  </td>
                  <td>
                    <span className="cell-flag-inline">
                      <CountryFlag name={d.nationality} size={17} />
                      <span>{d.nationality || "—"}</span>
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="table-state-cell">
                  No drivers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </div>
  );
}
