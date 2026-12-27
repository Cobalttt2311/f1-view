import React from "react";
import Pagination from "../common/Pagination";
import TeamBadge from "../common/TeamBadge";
import SortableTh from "../common/SortableTh";
import { TableRowsSkeleton } from "../common/Skeleton";
import { CountryFlag } from "../../utils/flags";

export default function ConstructorsArchiveTable({
  isLoading,
  rows,
  totalItems,
  page,
  totalPages,
  onPageChange,
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <div className="f1-minimal-panel">
      <div className="panel-header-bar">
        <div>
          <h3 className="panel-title">All-Time Constructors Archive</h3>
          <p className="panel-subtitle">
            Complete historical constructor registry ({totalItems} teams)
          </p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="f1-minimal-table" id="constructors-directory-table">
          <thead>
            <tr>
              <SortableTh
                label="Constructor"
                columnKey="constructor_name"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={onSort}
              />
              <SortableTh
                label="Nationality"
                columnKey="constructor_nationality"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={onSort}
              />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableRowsSkeleton rows={10} cols={2} />
            ) : rows.length > 0 ? (
              rows.map((c, idx) => (
                <tr key={c.constructorId || c.constructor_name || idx}>
                  <td>
                    <TeamBadge
                      name={c.constructor_name}
                      wikiUrl={c.constructor_wiki_url}
                    />
                  </td>
                  <td>
                    <span className="cell-flag-inline">
                      <CountryFlag name={c.constructor_nationality} size={17} />
                      <span>{c.constructor_nationality || "—"}</span>
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className="table-state-cell">
                  No constructors found.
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
