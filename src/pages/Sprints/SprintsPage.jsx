import React from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../../stores/useAppStore";
import { useSprintsView } from "../../hooks/useCalendar";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { CardGridSkeleton } from "../../components/common/Skeleton";
import SprintFeatureCard from "../../components/Sprints/SprintFeatureCard";
import SprintScheduleTable from "../../components/Sprints/SprintScheduleTable";

export default function SprintsPage() {
  const season = useAppStore((s) => s.season);
  const timezone = useAppStore((s) => s.timezone);
  const navigate = useNavigate();

  const { data: sprints = [], isLoading } = useSprintsView(season, timezone);

  const handleOpenSprint = (round) =>
    navigate(`/weekend-hub?round=${round}&tab=sprint-results`);

  return (
    <section id="view-sprints" className="content-view active">
      <PageHeader
        overline={`${season} FIA FORMULA 1 SPRINT CALENDAR`}
        title="Dedicated Sprint Race Weekends"
        actions={
          <span className="f1-minimal-pill">
            {sprints.length} SPRINT EVENTS
          </span>
        }
      />

      {isLoading ? (
        <CardGridSkeleton
          count={4}
          gridClass="f1-sprints-cards-grid mb-4"
          cardHeight={190}
        />
      ) : sprints.length > 0 ? (
        <>
          <div className="f1-sprints-cards-grid mb-4">
            {sprints.map((s) => (
              <SprintFeatureCard
                key={s.round}
                sprint={s}
                onSelectSprint={handleOpenSprint}
              />
            ))}
          </div>

          <SprintScheduleTable
            sprints={sprints}
            timezone={timezone}
            onSelectSprint={handleOpenSprint}
          />
        </>
      ) : (
        <EmptyState>No sprint race weekends scheduled for {season}.</EmptyState>
      )}
    </section>
  );
}
