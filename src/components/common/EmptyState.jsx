import React from "react";

export default function EmptyState({ children, className = "" }) {
  return (
    <div className={`f1-empty-state ${className}`.trim()}>{children}</div>
  );
}
