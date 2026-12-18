import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { F1Api, toArray } from "../../api/client";
import { useSeason } from "../../context/SeasonContext";
import { normalizeName, enrichChampion } from "../../utils/championHelpers";

const RECENT_KEY = "f1_view_recent_searches";
const MAX_RECENT = 5;

const STATIC_PAGES = [
  { id: "page-dashboard", title: "Dashboard", subtitle: "/dashboard", to: "/dashboard", icon: "fa-solid fa-gauge-high" },
  { id: "page-calendar", title: "Race Calendar", subtitle: "/calendar", to: "/calendar", icon: "fa-regular fa-calendar-days" },
  { id: "page-weekend", title: "Weekend Hub", subtitle: "/weekend-hub", to: "/weekend-hub", icon: "fa-solid fa-flag-checkered" },
  { id: "page-standings", title: "Championship Standings", subtitle: "/standings", to: "/standings", icon: "fa-solid fa-trophy" },
  { id: "page-drivers", title: "Drivers Grid", subtitle: "/drivers", to: "/drivers", icon: "fa-solid fa-helmet-safety" },
  { id: "page-drivers-dir", title: "Drivers Directory", subtitle: "/drivers-directory", to: "/drivers-directory", icon: "fa-solid fa-users" },
  { id: "page-constructors", title: "Constructors Grid", subtitle: "/constructors", to: "/constructors", icon: "fa-solid fa-car" },
  { id: "page-constructors-dir", title: "Constructors Directory", subtitle: "/constructors-directory", to: "/constructors-directory", icon: "fa-solid fa-warehouse" },
  { id: "page-circuits", title: "Circuits Directory", subtitle: "/circuits", to: "/circuits", icon: "fa-solid fa-road" },
  { id: "page-race-analytics", title: "Race Analytics", subtitle: "/race-analytics", to: "/race-analytics", icon: "fa-solid fa-chart-line" },
  { id: "page-season-insights", title: "Season Insights", subtitle: "/season-insights", to: "/season-insights", icon: "fa-solid fa-chart-column" },
  { id: "page-hof", title: "Hall of Fame", subtitle: "/hall-of-fame", to: "/hall-of-fame", icon: "fa-solid fa-crown" },
  { id: "page-records", title: "All-Time Records", subtitle: "/records", to: "/records", icon: "fa-solid fa-medal" },
];

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "pages", label: "Pages" },
  { key: "champions", label: "Champions" },
  { key: "races", label: "Races" },
  { key: "drivers", label: "Drivers" },
  { key: "constructors", label: "Teams" },
  { key: "circuits", label: "Circuits" },
];

function loadRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecent(item) {
  try {
    const current = loadRecent().filter((x) => x.id !== item.id);
    const next = [{ id: item.id, title: item.title, subtitle: item.subtitle, to: item.to, icon: item.icon }, ...current].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export default function CommandSearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { season } = useSeason();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recent, setRecent] = useState([]);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Lazy-fetch datasets only when modal is opened
  const { data: champions = [] } = useQuery({
    queryKey: ["hallOfFame"],
    queryFn: async () => toArray(await F1Api.getHallOfFame()).map(enrichChampion),
    enabled: isOpen,
    staleTime: Infinity,
  });

  const { data: races = [] } = useQuery({
    queryKey: ["raceCalendar", season],
    queryFn: async () => toArray(await F1Api.getRaceCalendar(season)),
    enabled: isOpen,
    staleTime: Infinity,
  });

  const { data: drivers = [] } = useQuery({
    queryKey: ["driversAll"],
    queryFn: async () => toArray(await F1Api.getDrivers()),
    enabled: isOpen,
    staleTime: Infinity,
  });

  const { data: constructors = [] } = useQuery({
    queryKey: ["constructorsAll"],
    queryFn: async () => toArray(await F1Api.getConstructors()),
    enabled: isOpen,
    staleTime: Infinity,
  });

  const { data: circuits = [] } = useQuery({
    queryKey: ["circuitsAll"],
    queryFn: async () => toArray(await F1Api.getCircuits()),
    enabled: isOpen,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setCategory("all");
      setActiveIndex(0);
      setRecent(loadRecent());
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const sections = useMemo(() => {
    const q = normalizeName(query);
    const limit = category === "all" ? 5 : 15;
    const out = [];

    if (!q && category === "all" && recent.length > 0) {
      out.push({ key: "recent", label: "Recent", items: recent });
    }

    if (category === "all" || category === "pages") {
      const items = STATIC_PAGES.filter(
        (p) => !q || normalizeName(p.title).includes(q) || normalizeName(p.subtitle).includes(q),
      ).slice(0, limit);
      if (items.length) out.push({ key: "pages", label: "Pages", items });
    }

    if (category === "all" || category === "champions") {
      const items = champions
        .filter((c) => !q || normalizeName(c.driver_name).includes(q) || normalizeName(c.nationality).includes(q))
        .slice(0, limit)
        .map((c) => ({
          id: `hof-${c.slug}`,
          title: c.driver_name,
          subtitle: `${c.titles_count}× WDC${c.nationality ? ` · ${c.nationality}` : ""}`,
          to: `/hall-of-fame/${c.slug}`,
          icon: "fa-solid fa-crown",
          gold: true,
        }));
      if (items.length) out.push({ key: "champions", label: "Hall of Fame Champions", items });
    }

    if (category === "all" || category === "races") {
      const items = races
        .filter(
          (r) =>
            !q ||
            normalizeName(r.grand_prix_name).includes(q) ||
            normalizeName(r.circuit_name).includes(q) ||
            normalizeName(r.country).includes(q),
        )
        .slice(0, limit)
        .map((r) => ({
          id: `race-${season}-${r.round}`,
          title: r.grand_prix_name,
          subtitle: `Round ${r.round} · ${r.circuit_name || r.country || season}`,
          to: "/weekend-hub",
          icon: "fa-solid fa-flag-checkered",
        }));
      if (items.length) out.push({ key: "races", label: `${season} Grands Prix`, items });
    }

    if (category === "all" || category === "drivers") {
      const items = drivers
        .filter(
          (d) =>
            !q ||
            normalizeName(d.full_name || d.driver_name).includes(q) ||
            normalizeName(d.driver_code).includes(q) ||
            normalizeName(d.nationality).includes(q),
        )
        .slice(0, limit)
        .map((d) => {
          const name = d.full_name || d.driver_name;
          return {
            id: `drv-${d.driverId || d.driver_id || name}`,
            title: name,
            subtitle: [d.driver_code, d.permanent_number ? `#${d.permanent_number}` : null, d.nationality]
              .filter(Boolean)
              .join(" · "),
            to: `/drivers-directory?q=${encodeURIComponent(name)}`,
            icon: "fa-solid fa-helmet-safety",
          };
        });
      if (items.length) out.push({ key: "drivers", label: "Drivers", items });
    }

    if (category === "all" || category === "constructors") {
      const items = constructors
        .filter((c) => !q || normalizeName(c.name || c.constructor_name).includes(q) || normalizeName(c.nationality).includes(q))
        .slice(0, limit)
        .map((c) => {
          const name = c.name || c.constructor_name;
          return {
            id: `con-${c.constructorId || c.constructor_id || name}`,
            title: name,
            subtitle: c.nationality || "Constructor",
            to: `/constructors-directory?q=${encodeURIComponent(name)}`,
            icon: "fa-solid fa-car",
          };
        });
      if (items.length) out.push({ key: "constructors", label: "Constructors", items });
    }

    if (category === "all" || category === "circuits") {
      const items = circuits
        .filter(
          (c) =>
            !q ||
            normalizeName(c.circuit_name || c.name).includes(q) ||
            normalizeName(c.location).includes(q) ||
            normalizeName(c.country).includes(q),
        )
        .slice(0, limit)
        .map((c) => {
          const name = c.circuit_name || c.name;
          return {
            id: `cir-${c.circuitId || c.circuit_id || name}`,
            title: name,
            subtitle: [c.location, c.country].filter(Boolean).join(", "),
            to: `/circuits?q=${encodeURIComponent(name)}`,
            icon: "fa-solid fa-road",
          };
        });
      if (items.length) out.push({ key: "circuits", label: "Circuits", items });
    }

    return out;
  }, [query, category, recent, champions, races, drivers, constructors, circuits, season]);

  const flatItems = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category]);

  const handleSelect = (item) => {
    if (!item) return;
    saveRecent(item);
    onClose();
    navigate(item.to);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (flatItems.length ? (prev + 1) % flatItems.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (flatItems.length ? (prev - 1 + flatItems.length) % flatItems.length : 0));
    } else if (e.key === "Enter" && flatItems[activeIndex]) {
      e.preventDefault();
      handleSelect(flatItems[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!isOpen) return null;

  let runningIdx = -1;

  return (
    <div className="f1-cmd-overlay" onClick={onClose}>
      <div className="f1-cmd-modal" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="f1-cmd-input-row">
          <i className="fa-solid fa-magnifying-glass f1-cmd-search-icon"></i>
          <input
            ref={inputRef}
            type="text"
            className="f1-cmd-input"
            placeholder="Search drivers, teams, circuits, champions, or pages..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="f1-cmd-esc" onClick={onClose}>
            ESC
          </button>
        </div>

        <div className="f1-cmd-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`f1-cmd-chip ${category === c.key ? "active" : ""}`}
              onClick={() => setCategory(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="f1-cmd-results" ref={listRef}>
          {flatItems.length === 0 ? (
            <div className="f1-cmd-empty">No matching results found.</div>
          ) : (
            sections.map((sec) => (
              <div key={sec.key} className="f1-cmd-section">
                <div className="f1-cmd-section-title">{sec.label}</div>
                {sec.items.map((item) => {
                  runningIdx += 1;
                  const idx = runningIdx;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={`${sec.key}-${item.id}`}
                      type="button"
                      data-idx={idx}
                      className={`f1-cmd-item ${isActive ? "active" : ""}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                    >
                      <i className={`${item.icon} f1-cmd-item-icon ${item.gold ? "is-gold" : ""}`}></i>
                      <div className="f1-cmd-item-text">
                        <strong>{item.title}</strong>
                        {item.subtitle && <span>{item.subtitle}</span>}
                      </div>
                      <i className="fa-solid fa-arrow-turn-down fa-rotate-90 f1-cmd-enter-icon"></i>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="f1-cmd-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>ESC</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}
