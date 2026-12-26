import React from "react";

export default function WikiLink({ text, url, extraClass = "" }) {
  if (!text) return null;
  if (!url) return <span>{text}</span>;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`wiki-link ${extraClass}`.trim()}
      title={`Open ${text} on Wikipedia`}
    >
      <span className="wiki-link-text">{text}</span>
      <span className="wiki-arrow" aria-hidden="true">
        &#8599;
      </span>
    </a>
  );
}
