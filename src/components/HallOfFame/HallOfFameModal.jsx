import React, { useState, useEffect, useRef } from "react";
import Modal from "../common/Modal";
import { ProfileModalSkeleton } from "../common/Skeleton";
import { CountryFlag } from "../../utils/flags";

export default function HallOfFameModal({
  isOpen,
  champion,
  isLoading,
  onClose,
}) {
  const [hofReadProgress, setHofReadProgress] = useState(0);
  const hofScrollRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setHofReadProgress(0);
    if (hofScrollRef.current) {
      hofScrollRef.current.scrollTop = 0;
    }
  }, [isOpen, champion?.slug]);

  const handleHofScroll = (e) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setHofReadProgress(100);
      return;
    }
    setHofReadProgress(
      Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100))
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      hideHeader
      containerClassName="modal-sheet-hof"
    >
      {isLoading ? (
        <ProfileModalSkeleton />
      ) : champion ? (
        <article className="paddock-hof-sheet">
          <div className="paddock-hof-progress-track" aria-hidden="true">
            <div
              className="paddock-hof-progress-fill"
              style={{ width: `${hofReadProgress}%` }}
            />
          </div>

          <div
            ref={hofScrollRef}
            className="paddock-hof-scroll"
            onScroll={handleHofScroll}
          >
            {champion.image_path && (
              <div className="paddock-hof-hero">
                <img src={champion.image_path} alt={champion.driver_name} />
                <div className="paddock-hof-hero-fade" aria-hidden="true" />
              </div>
            )}

            <div className="paddock-hof-body">
              <div className="paddock-hof-eyebrow">
                <span>Hall of Fame</span>
                {champion.nationality && (
                  <>
                    <span className="paddock-eyebrow-sep">·</span>
                    <span className="paddock-hof-nation">
                      <CountryFlag name={champion.nationality} size={15} />
                      <span>{champion.nationality}</span>
                    </span>
                  </>
                )}
              </div>

              <h3 className="paddock-hof-name">{champion.driver_name}</h3>

              <p className="paddock-hof-bio">{champion.bio}</p>
            </div>
          </div>
        </article>
      ) : null}
    </Modal>
  );
}
