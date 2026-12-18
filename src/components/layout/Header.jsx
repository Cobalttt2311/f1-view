import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTimezone } from "../../context/TimezoneContext";
import { F1Api } from "../../api/client";
import { NAME } from "../../utils/helper";
import CustomSeasonDropdown from "./CustomSeasonDropdown";
import CommandSearchModal from "../common/CommandSearchModal";

const NAV_GROUPS = [
  {
    id: "racing",
    label: "Racing",
    items: [
      { to: "/calendar", label: "Race Calendar", icon: "fa-regular fa-calendar-days" },
      { to: "/weekend-hub", label: "Weekend Hub", icon: "fa-solid fa-flag-checkered" },
      { to: "/standings", label: "Standings", icon: "fa-solid fa-trophy" },
    ],
  },
  {
    id: "grid",
    label: "Grid & Archive",
    items: [
      { to: "/drivers", label: "Drivers", icon: "fa-solid fa-helmet-safety" },
      { to: "/drivers-directory", label: "Drivers Directory", icon: "fa-solid fa-users" },
      { to: "/constructors", label: "Constructors", icon: "fa-solid fa-car" },
      { to: "/constructors-directory", label: "Constructors Directory", icon: "fa-solid fa-warehouse" },
      { to: "/circuits", label: "Circuits Directory", icon: "fa-solid fa-road" },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    items: [
      { to: "/race-analytics", label: "Race Analytics", icon: "fa-solid fa-chart-line" },
      { to: "/season-insights", label: "Season Insights", icon: "fa-solid fa-chart-column" },
    ],
  },
  {
    id: "legacy",
    label: "Legacy",
    items: [
      { to: "/hall-of-fame", label: "Hall of Fame", icon: "fa-solid fa-crown" },
      { to: "/records", label: "Records", icon: "fa-solid fa-medal" },
    ],
  },
];

const DRAWER_SECTIONS = [
  {
    id: "overview",
    label: "Overview",
    items: [{ to: "/dashboard", label: "Dashboard", icon: "fa-solid fa-gauge-high" }],
  },
  ...NAV_GROUPS,
];

function isRouteActive(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Header() {
  const { timezone, setTimezone } = useTimezone();
  const [showSyncPopover, setShowSyncPopover] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);
  const location = useLocation();

  // Close drawer & dropdowns automatically on route change
  useEffect(() => {
    setIsDrawerOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Close on Escape key or outside click, and toggle Command Search on Ctrl+K / Cmd+K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        setIsDrawerOpen(false);
        setOpenDropdown(null);
        return;
      }
      if (e.key === "Escape") {
        setIsDrawerOpen(false);
        setOpenDropdown(null);
      }
    };
    const onClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  // Fetch Last Database Sync Metadata
  const { data: syncMeta } = useQuery({
    queryKey: ["lastSync"],
    queryFn: async () => {
      const res = await F1Api.getLastSync();
      return res?.data || res;
    },
  });

  const lastSyncStr =
    timezone === "WIB"
      ? syncMeta?.last_synced_at_wib ||
        syncMeta?.last_synced_at_utc ||
        "Up to date"
      : syncMeta?.last_synced_at_utc ||
        syncMeta?.last_synced_at_wib ||
        "Up to date";

  return (
    <>
      <header className="f1-header">
        <div className="header-left">
          <Link to="/dashboard" className="header-brand" title="Go to Dashboard">
            <img
              src="/assets/common/logo.png"
              alt="Tifosi Logo"
              className="brand-logo-img"
            />
            <span className="brand-slash-divider" aria-hidden="true" />
            <div className="brand-title">
              <h1 className="brand-logo-text">{NAME.APP_NAME}</h1>
            </div>
          </Link>

          {/* Horizontal Top Navigation Bar with Grouped Dropdowns */}
          <nav className="f1-top-nav" ref={navRef} aria-label="Primary Navigation">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `f1-top-nav-link ${isActive ? "active" : ""}`
              }
            >
              Dashboard
            </NavLink>

            {NAV_GROUPS.map((group) => {
              const isOpen = openDropdown === group.id;
              const isGroupActive = group.items.some((item) =>
                isRouteActive(location.pathname, item.to),
              );
              return (
                <div
                  key={group.id}
                  className={`f1-nav-dropdown ${isOpen ? "open" : ""}`}
                  onMouseEnter={() => setOpenDropdown(group.id)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    className={`f1-top-nav-link f1-nav-dropdown-trigger ${
                      isGroupActive ? "active" : ""
                    }`}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenDropdown((prev) => (prev === group.id ? null : group.id))
                    }
                  >
                    <span>{group.label}</span>
                    <i
                      className={`fa-solid fa-chevron-down f1-nav-caret ${
                        isOpen ? "rotated" : ""
                      }`}
                    ></i>
                  </button>

                  {isOpen && (
                    <div className="f1-nav-dropdown-menu" role="menu">
                      {group.items.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setOpenDropdown(null)}
                          className={({ isActive }) =>
                            `f1-nav-dropdown-item ${
                              isActive || isRouteActive(location.pathname, item.to)
                                ? "active"
                                : ""
                            }`
                          }
                        >
                          <i className={item.icon}></i>
                          <span>{item.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right: Precision Control Cluster + Slide-Over Drawer Toggle */}
        <div className="header-controls">
          {/* 0. Global Command Search Trigger (Ctrl+K) */}
          <button
            id="global-search-trigger-btn"
            type="button"
            className="header-ctrl-pill f1-cmd-trigger"
            onClick={() => setIsSearchOpen(true)}
            title="Quick Search (Ctrl+K)"
            aria-label="Quick Search"
          >
            <i className="fa-solid fa-magnifying-glass"></i>
            <span className="f1-cmd-trigger-text">Search</span>
            <kbd className="f1-cmd-trigger-kbd">Ctrl K</kbd>
          </button>

          {/* 1. Sync Status Pill */}
          <div
            className={`header-ctrl-pill sync-pill ${showSyncPopover ? "active" : ""}`}
            id="last-update-container"
            onClick={() => setShowSyncPopover((prev) => !prev)}
            onMouseEnter={() => setShowSyncPopover(true)}
            onMouseLeave={() => setShowSyncPopover(false)}
          >
            <span className="sync-dot-wrapper" id="sync-status-dot">
              <span className="sync-dot-core"></span>
              <span className="sync-dot-ring"></span>
            </span>
            <span className="sync-pill-prefix">Synced:</span>
            <span className="sync-pill-time" id="last-update-display">
              {lastSyncStr}
            </span>

            {/* Hover Details Popover */}
            <div
              className="sync-details-popover"
              id="sync-details-popover"
              style={{ display: showSyncPopover ? "block" : "none" }}
            >
              <div className="popover-header">
                <span className="popover-title-dot"></span>
                <span>Database Sync</span>
                <span className="popover-status-tag" id="popover-sync-status">
                  {syncMeta?.status || "ONLINE"}
                </span>
              </div>
              <div className="popover-body">
                <div className="popover-row">
                  <span className="popover-label">WIB (UTC+7)</span>
                  <span className="popover-val" id="popover-sync-wib">
                    {syncMeta?.last_synced_at_wib || "Up to date"}
                  </span>
                </div>
                <div className="popover-row">
                  <span className="popover-label">UTC</span>
                  <span className="popover-val" id="popover-sync-utc">
                    {syncMeta?.last_synced_at_utc || "Up to date"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Season Dropdown Pill */}
          <CustomSeasonDropdown />

          {/* 3. Segmented Timezone Switcher [WIB | UTC] */}
          <div
            className="header-ctrl-pill tz-segmented-pill"
            role="group"
            aria-label="Timezone Switcher"
          >
            <button
              id="tz-btn-wib"
              type="button"
              className={`tz-seg-btn ${timezone === "WIB" ? "active" : ""}`}
              onClick={() => setTimezone("WIB")}
              title="Western Indonesian Time (UTC+7)"
            >
              WIB
            </button>
            <span className="tz-seg-divider" aria-hidden="true"></span>
            <button
              id="tz-btn-utc"
              type="button"
              className={`tz-seg-btn ${timezone === "UTC" ? "active" : ""}`}
              onClick={() => setTimezone("UTC")}
              title="Coordinated Universal Time"
            >
              UTC
            </button>
          </div>

          {/* 4. Right Drawer Toggle Button (≡) */}
          <button
            id="nav-drawer-toggle-btn"
            type="button"
            className="f1-drawer-toggle-btn"
            onClick={() => setIsDrawerOpen((prev) => !prev)}
            aria-label="Open Navigation Menu"
            title="Menu"
          >
            <i className={`fa-solid ${isDrawerOpen ? "fa-xmark" : "fa-bars"}`}></i>
          </button>
        </div>
      </header>

      {/* Right Slide-Over Navigation Drawer (Grouped) */}
      {isDrawerOpen && (
        <div
          className="f1-drawer-backdrop"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}
      <aside
        className={`f1-right-drawer ${isDrawerOpen ? "open" : ""}`}
        aria-label="Full Navigation Menu"
      >
        <div className="f1-drawer-header">
          <span className="f1-drawer-brand">Navigation</span>
          <button
            type="button"
            className="f1-drawer-close-btn"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close Menu"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <nav className="f1-drawer-links">
          {DRAWER_SECTIONS.map((section) => (
            <div key={section.id} className="f1-drawer-group">
              <div className="f1-drawer-group-title">{section.label}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsDrawerOpen(false)}
                  className={({ isActive }) =>
                    `f1-drawer-link-item ${
                      isActive || isRouteActive(location.pathname, item.to)
                        ? "active"
                        : ""
                    }`
                  }
                >
                  <i className={item.icon}></i>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <CommandSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
