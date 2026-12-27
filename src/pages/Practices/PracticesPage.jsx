import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import { usePracticesView } from "../../hooks/useCalendar";
import PageHeader from "../../components/common/PageHeader";
import F1Select from "../../components/common/F1Select";
import EmptyState from "../../components/common/EmptyState";
import { CardGridSkeleton } from "../../components/common/Skeleton";
import PracticeVenueCard from "../../components/Practices/PracticeVenueCard";
import PracticeTimetablePanel from "../../components/Practices/PracticeTimetablePanel";

export default function PracticesPage() {
  const season = useAppStore((s) => s.season);
  const timezone = useAppStore((s) => s.timezone);
  const navigate = useNavigate();
  const [selectedRound, setSelectedRound] = useState(1);

  const { data, isLoading } = usePracticesView(season, selectedRound, timezone);
  const races = data?.rounds_options || [];
  const practiceData = data?.practice || null;

  return (
    <section id="view-practices" className="content-view active">
      <PageHeader
        overline={`${season} SESSION TIMETABLE`}
        title="Free Practice Schedule (FP1, FP2, FP3)"
        actions={
          <F1Select
            id="practice-round-select"
            value={selectedRound}
            onChange={(val) => setSelectedRound(Number(val))}
            options={races.map((r) => ({
              value: r.round,
              label: r.grand_prix_name,
            }))}
          />
        }
      />

      {isLoading ? (
        <CardGridSkeleton
          count={2}
          gridClass="f1-practice-split-grid"
          cardHeight={280}
        />
      ) : practiceData ? (
        <div className="f1-practice-split-grid" id="practice-content-card">
          <PracticeVenueCard
            practiceData={practiceData}
            selectedRound={selectedRound}
            season={season}
            onInspectWeekendHub={(round) =>
              navigate(`/weekend-hub?round=${round}`)
            }
          />

          <PracticeTimetablePanel
            practiceData={practiceData}
            timezone={timezone}
          />
        </div>
      ) : (
        <EmptyState>
          No practice schedule found for Round {selectedRound}.
        </EmptyState>
      )}
    </section>
  );
}
