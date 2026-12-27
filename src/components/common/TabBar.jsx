import React from "react";

export default function TabBar({
  tabs = [],
  activeTab,
  onChange,
  variant = "minimal", // "minimal" | "minimal-bar" | "segmented"
  className = "",
}) {
  const containerClass =
    variant === "segmented"
      ? "f1-segmented-tabs"
      : variant === "minimal-bar"
        ? "f1-minimal-tabs-bar"
        : "f1-minimal-tabs";

  const btnClass = variant === "segmented" ? "seg-tab-btn" : "f1-minimal-tab";

  return (
    <div className={`${containerClass} ${className}`.trim()}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          id={tab.elementId}
          className={`${btnClass} ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
