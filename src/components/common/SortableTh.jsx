import React from "react";

export default function SortableTh({
  label,
  columnKey,
  sortKey,
  sortDir,
  onSort,
  className = "",
}) {
  const sortStateClass =
    sortKey === columnKey ? `sort-${sortDir}` : "sortable";
  return (
    <th
      className={`${sortStateClass} ${className}`.trim()}
      onClick={() => onSort(columnKey)}
    >
      {label} <span className="sort-icon"></span>
    </th>
  );
}
