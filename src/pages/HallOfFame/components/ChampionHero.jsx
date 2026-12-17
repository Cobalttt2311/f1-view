import React from "react";
import { CountryFlag } from "../../../utils/flags";

export default function ChampionHero({ champion, profile, stints }) {
  const name = profile?.full_name || champion.driver_name;
  const number = profile?.permanent_number;
  const code = profile?.driver_code;
  const teams = stints.length
    ? [...new Set(stints.map((s) => s.team))].join(" · ")
    : profile?.teams_driven_for;

  return (
    <div className="hof-hero">
      <div className="hof-hero-photo">
        {champion.image_path ? (
          <img src={champion.image_path} alt={name} />
        ) : (
          <div className="hof-card-img-fallback">
            <i className="fa-solid fa-trophy"></i>
          </div>
        )}
        <span className="hof-hero-badge">
          <i className="fa-solid fa-crown"></i> {champion.titles_count}× WORLD
          CHAMPION
        </span>
      </div>

      <div className="hof-hero-info">
        <span className="page-overline">
          {champion.nationality && (
            <CountryFlag name={champion.nationality} size={14} />
          )}{" "}
          {champion.nationality}
          {profile?.birth_date ? ` · Born ${profile.birth_date}` : ""}
        </span>
        <h2 className="hof-hero-name">{name}</h2>

        <div className="hof-hero-tags">
          {number ? <span className="hof-tag">#{number}</span> : null}
          {code ? <span className="hof-tag">{code}</span> : null}
          {profile?.seasons_active ? (
            <span className="hof-tag">
              <i className="fa-regular fa-calendar"></i>{" "}
              {profile.seasons_active}
            </span>
          ) : null}
        </div>

        <div className="hof-hero-years">
          {champion.years.map((y) => (
            <span key={y} className="hof-year-chip">
              <i className="fa-solid fa-star"></i> {y}
            </span>
          ))}
        </div>

        {teams ? <p className="hof-hero-teams">{teams}</p> : null}

        <div className="hof-hero-links">
          {champion.driver_wiki_url && (
            <a href={champion.driver_wiki_url} target="_blank" rel="noreferrer">
              <i className="fa-brands fa-wikipedia-w"></i> Wikipedia
            </a>
          )}
          {champion.source_url && (
            <a href={champion.source_url} target="_blank" rel="noreferrer">
              <i className="fa-solid fa-arrow-up-right-from-square"></i> Source
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
