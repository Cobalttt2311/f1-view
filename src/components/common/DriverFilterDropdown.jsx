import React, { useState, useRef, useEffect } from "react";
import DriverBadge from "./DriverBadge";

export default function DriverFilterDropdown({
  items = [],
  filterLabel = "All",
  season = null,
  onToggle,
  onSelectAll,
  onClearAll,
  buttonPrefix = "Drivers",
  id,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div
      ref={containerRef}
      id={id}
      className={`driver-filter-dropdown-container ${isOpen ? "active" : ""}`}
    >
      <button
        type="button"
        className="f1-select driver-filter-btn"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        <span className="driver-filter-btn-left">
          <span>
            {buttonPrefix} ({filterLabel})
          </span>
        </span>
        <i
          className="fa-solid fa-chevron-down"
          style={{ fontSize: "10px", marginLeft: "6px" }}
        ></i>
      </button>

      <div
        className={`driver-filter-menu ${isOpen ? "active" : ""}`}
        style={{ display: isOpen ? "block" : "none" }}
      >
        <div className="filter-menu-header">
          <span>FILTER DRIVERS</span>
          <div className="filter-actions">
            <button
              type="button"
              className="btn-text-action"
              onClick={onSelectAll}
            >
              All
            </button>
            <button
              type="button"
              className="btn-text-action"
              onClick={onClearAll}
            >
              Clear
            </button>
          </div>
        </div>
        <div className="filter-checkbox-list">
          {items.map((item, idx) => (
            <label key={item.key} className="filter-checkbox-item">
              <input
                type="checkbox"
                checked={Boolean(item.checked)}
                onChange={() => onToggle(item, idx)}
              />
              <DriverBadge
                name={item.name}
                label={item.label}
                code={item.code}
                team={item.team}
                season={season}
                size={22}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
