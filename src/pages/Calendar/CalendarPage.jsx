import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import {
  useCalendarRounds,
  useCalendarRoundDetail,
} from "../../hooks/useCalendar";
import EmptyState from "../../components/common/EmptyState";
import { CalendarSplitSkeleton, ChartSkeleton } from "../../components/common/Skeleton";
import CalendarRoundList from "../../components/Calendar/CalendarRoundList";
import CalendarRoundDetail from "../../components/Calendar/CalendarRoundDetail";
import { getCircuitTrackMap } from "../../utils/f1Assets";

export default function CalendarPage() {
  const season = useAppStore((s) => s.season);
  const timezone = useAppStore((s) => s.timezone);
  const navigate = useNavigate();

  const [selectedRound, setSelectedRound] = useState(null);

  const { data: roundsResp, isLoading } = useCalendarRounds(season);
  const races = roundsResp?.rounds || [];
  const nextSession = roundsResp?.next_session || null;

  useEffect(() => {
    if (roundsResp?.default_round) {
      setSelectedRound(roundsResp.default_round);
    } else if (races.length > 0) {
      setSelectedRound(races[0].round);
    }
  }, [season, roundsResp?.default_round]);

  const activeRoundNo = selectedRound || roundsResp?.default_round || races[0]?.round;
  const { data: activeRace, isLoading: loadingDetail } = useCalendarRoundDetail(
    season,
    activeRoundNo,
    timezone
  );

  // Pure UI countdown ticker from backend-computed next_session.timestamp_utc_ms
  const [countdownParts, setCountdownParts] = useState(null);
  useEffect(() => {
    const targetTime = nextSession?.timestamp_utc_ms;
    if (!targetTime) {
      setCountdownParts(null);
      return;
    }
    const getParts = () => {
      const diff = targetTime - Date.now();
      if (diff <= 0) return null;
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / 1000 / 60) % 60),
        secs: Math.floor((diff / 1000) % 60),
      };
    };

    const initialParts = getParts();
    if (!initialParts) {
      setCountdownParts(null);
      return;
    }

    let rafId = null;
    let startTime = null;
    const duration = 550;

    const animateIntro = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      if (progress >= 1) {
        setCountdownParts(getParts());
        return;
      }
      setCountdownParts({
        days: Math.round(initialParts.days * eased),
        hours: Math.round(initialParts.hours * eased),
        mins: Math.round(initialParts.mins * eased),
        secs: Math.round(initialParts.secs * eased),
      });
      rafId = requestAnimationFrame(animateIntro);
    };

    rafId = requestAnimationFrame(animateIntro);
    const timer = setInterval(() => setCountdownParts(getParts()), 1000);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearInterval(timer);
    };
  }, [nextSession?.timestamp_utc_ms]);

  const nextRaceSvgUrl = nextSession
    ? getCircuitTrackMap(
        nextSession.circuit_name,
        nextSession.grand_prix_name,
        nextSession.location,
        nextSession.country
      )
    : null;

  return (
    <section id="view-calendar" className="content-view active">
      {isLoading ? (
        <CalendarSplitSkeleton />
      ) : races.length > 0 ? (
        <div className="f1-calendar-split-layout" id="calendar-container">
          <CalendarRoundList
            season={season}
            races={races}
            selectedRound={activeRoundNo}
            nextSession={nextSession}
            countdownParts={countdownParts}
            nextRaceSvgUrl={nextRaceSvgUrl}
            onSelectRound={setSelectedRound}
          />

          {loadingDetail ? (
            <div className="cal-split-right">
              <ChartSkeleton />
            </div>
          ) : (
            <CalendarRoundDetail
              season={season}
              activeRace={activeRace}
              onOpenWeekendHub={(round) =>
                navigate(`/weekend-hub?round=${round}`)
              }
              onOpenRaceAnalytics={(round) =>
                navigate(`/race-analytics?round=${round}`)
              }
            />
          )}
        </div>
      ) : (
        <EmptyState>No races found for season {season}.</EmptyState>
      )}
    </section>
  );
}
