import React from "react";
import EmptyState from "../common/EmptyState";

export default function HallOfFameGrid({ champions, onSelectChampion }) {
  if (!champions || champions.length === 0) {
    return (
      <EmptyState>
        No World Champions Hall of Fame data available yet.
      </EmptyState>
    );
  }

  return (
    <div className="p-3">
      <div className="hof-champions-grid">
        {champions.map((ch) => (
          <article
            key={ch.slug}
            className="hof-champion-card"
            onClick={() => onSelectChampion(ch)}
          >
            <div className="hof-card-img-wrap">
              {ch.image_path ? (
                <img
                  src={ch.image_path}
                  alt={ch.driver_name}
                  className="hof-card-img"
                  loading="lazy"
                />
              ) : (
                <div className="hof-card-img-fallback">
                  <i className="fa-solid fa-trophy"></i>
                </div>
              )}
            </div>

            <div className="hof-card-body">
              <h4 className="hof-card-name">{ch.driver_name}</h4>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
