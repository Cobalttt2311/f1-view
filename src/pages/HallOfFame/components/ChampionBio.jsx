import React, { useState } from "react";

export default function ChampionBio({ bio }) {
  const [open, setOpen] = useState(false);
  if (!bio) return <div className="f1-empty-state">No biography available.</div>;
  const long = bio.length > 700;
  return (
    <div>
      <p className={`hof-bio-text ${long && !open ? "is-clamped" : ""}`}>{bio}</p>
      {long && (
        <button
          type="button"
          className="btn-text-action hof-bio-toggle"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
