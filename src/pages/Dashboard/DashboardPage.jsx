import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import {
  useDashboardSpotlight,
  useDashboardSchedule,
  useDashboardTopDrivers,
  useDashboardTopConstructor,
} from "../../hooks/useDashboard";
import DashboardHeroSpotlight from "../../components/Dashboard/DashboardHeroSpotlight";
import DashboardDriverCard from "../../components/Dashboard/DashboardDriverCard";
import DashboardConstructorCard from "../../components/Dashboard/DashboardConstructorCard";
import DashboardTablesSection from "../../components/Dashboard/DashboardTablesSection";

export default function DashboardPage() {
  const season = useAppStore((s) => s.season);
  const navigate = useNavigate();

  const { data: targetRace } = useDashboardSpotlight(season);
  const { data: races = [], isLoading: loadingRaces } =
    useDashboardSchedule(season);
  const { data: topDrivers = [], isLoading: loadingDrivers } =
    useDashboardTopDrivers(season, 5);
  const { data: topConstructor } = useDashboardTopConstructor(season);

  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    mins: 0,
    secs: 0,
  });

  // Pure UI countdown ticker from backend-computed target_timestamp_utc_ms
  useEffect(() => {
    const targetTime = targetRace?.target_timestamp_utc_ms;
    if (!targetTime || targetRace?.is_live_now || targetRace?.is_past_season) {
      setCountdown({ days: 0, hours: 0, mins: 0, secs: 0 });
      return;
    }

    const getParts = () => {
      const diff = targetTime - Date.now();
      if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0 };
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / 1000 / 60) % 60),
        secs: Math.floor((diff / 1000) % 60),
      };
    };

    let rafId = null;
    let startTime = null;
    const duration = 550;
    const initialTarget = getParts();

    const animateIntro = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      if (progress >= 1) {
        setCountdown(getParts());
        return;
      }
      setCountdown({
        days: Math.round(initialTarget.days * eased),
        hours: Math.round(initialTarget.hours * eased),
        mins: Math.round(initialTarget.mins * eased),
        secs: Math.round(initialTarget.secs * eased),
      });
      rafId = requestAnimationFrame(animateIntro);
    };

    rafId = requestAnimationFrame(animateIntro);
    const interval = setInterval(() => setCountdown(getParts()), 1000);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearInterval(interval);
    };
  }, [
    targetRace?.target_timestamp_utc_ms,
    targetRace?.is_live_now,
    targetRace?.is_past_season,
  ]);

  return (
    <section id="view-dashboard" className="content-view active">
      <DashboardHeroSpotlight
        season={season}
        targetRace={targetRace}
        isLiveNow={Boolean(targetRace?.is_live_now)}
        isPastSeason={Boolean(targetRace?.is_past_season)}
        countdown={countdown}
        onOpenWeekendHub={(round) => navigate(`/weekend-hub?round=${round}`)}
        onOpenCalendar={() => navigate("/calendar")}
      />

      <div className="dash-leaders-strip">
        {[0, 1, 2].map((idx) => (
          <DashboardDriverCard
            key={topDrivers[idx]?.driver_name || `top-driver-${idx}`}
            driver={topDrivers[idx]}
            rank={idx + 1}
            season={season}
            onClick={() => navigate("/standings")}
          />
        ))}

        <DashboardConstructorCard
          constructorLeader={topConstructor}
          season={season}
          onClick={() => navigate("/standings?tab=constructors")}
        />
      </div>

      <DashboardTablesSection
        season={season}
        races={races}
        drivers={topDrivers}
        loadingRaces={loadingRaces}
        loadingDrivers={loadingDrivers}
        onSelectRound={(round) => navigate(`/weekend-hub?round=${round}`)}
        onOpenCalendar={() => navigate("/calendar")}
        onOpenStandings={() => navigate("/standings")}
      />
    </section>
  );
}
