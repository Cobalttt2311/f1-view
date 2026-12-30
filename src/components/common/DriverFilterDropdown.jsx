import React, { useState, useRef, useEffect } from "react";
import DriverBadge from "./DriverBadge";

export default function DriverFilterDropdown({
  items = [],
  filterLabel = "All",
  season = null,
  onToggle,
  onSelectAll,
  onClearAll,
  presets = null,
  title = "FILTER DRIVERS",
  buttonPrefix = "Drivers",
  iconClassName = null,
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
          {iconClassName && <i className={iconClassName}></i>}
          <span>
            {buttonPrefix} ({filterLabel})
          </span>
        </span>
        <i
          className={`fa-solid fa-chevron-${isOpen ? "up" : "down"}`}
          style={{ fontSize: "10px", marginLeft: "6px" }}
        ></i>
      </button>

      {isOpen && (
        <div className="driver-filter-menu active">
          <div className="filter-menu-header">
            <span>{title}</span>
            <div className="filter-actions">
              {Array.isArray(presets) && presets.length > 0 ? (
                presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="btn-text-action"
                    onClick={p.onClick}
                  >
                    {p.label}
                  </button>
                ))
              ) : (
                <>
                  {onSelectAll && (
                    <button
                      type="button"
                      className="btn-text-action"
                      onClick={onSelectAll}
                    >
                      All
                    </button>
                  )}
                  {onClearAll && (
                    <button
                      type="button"
                      className="btn-text-action"
                      onClick={onClearAll}
                    >
                      Clear
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="filter-checkbox-list">
            {items.map((item, idx) => {
              const checked = Boolean(item.checked);
              return (
                <label
                  key={item.key}
                  className={`filter-checkbox-item ${checked ? "is-checked" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(item, idx)}
                  />
                  {item.position && (
                    <span className="filter-checkbox-pos">{item.position}</span>
                  )}
                  <DriverBadge
                    name={item.name}
                    code={item.code}
                    team={item.team}
                    season={season}
                    size={22}
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
