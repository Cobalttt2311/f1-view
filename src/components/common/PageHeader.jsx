import React from "react";

export default function PageHeader({ overline, title, actions = null }) {
  return (
    <div className="f1-page-header">
      <div>
        {overline && <span className="page-overline">{overline}</span>}
        <h2 className="page-main-title">{title}</h2>
      </div>
      {actions && <div className="header-action-group">{actions}</div>}
    </div>
  );
}
