import React, { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "tifosi_intro_seen";

export default function OnboardingIntro() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);

  const dismiss = () => {
    if (exiting) return;
    setExiting(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setTimeout(() => setVisible(false), 600);
  };

  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, exiting]);

  const toggleMute = () => {
    if (!videoRef.current) return;
    const next = !muted;
    videoRef.current.muted = next;
    setMuted(next);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setProgress(Math.min(100, (v.currentTime / v.duration) * 100));
  };

  if (!visible) return null;

  return (
    <div
      className={`f1-intro-overlay ${exiting ? "is-exiting" : ""}`}
      role="dialog"
      aria-label="F1 2026 Intro"
    >
      <video
        ref={videoRef}
        className="f1-intro-video"
        src="/assets/videos/intro.mp4"
        autoPlay
        muted={muted}
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={dismiss}
        onError={dismiss}
      />

      <div className="f1-intro-vignette" aria-hidden="true" />

      <div className="f1-intro-hud-top">
        <div className="f1-intro-brand">
          <span className="f1-intro-dot" />
          <span>TIFOSI // F1 2026</span>
        </div>
      </div>

      <div className="f1-intro-hud-bottom">
        <div className="f1-intro-progress-wrap">
          <div
            className="f1-intro-progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="f1-intro-actions">
          <button
            type="button"
            className="f1-intro-btn"
            onClick={toggleMute}
            aria-label={muted ? "Unmute Audio" : "Mute Audio"}
            title={muted ? "Unmute" : "Mute"}
          >
            <i className={`fa-solid ${muted ? "fa-volume-xmark" : "fa-volume-high"}`} />
          </button>

          <button
            type="button"
            className="f1-intro-btn f1-intro-skip"
            onClick={dismiss}
          >
            <span>Skip Intro</span>
            <i className="fa-solid fa-forward-step" />
          </button>
        </div>
      </div>
    </div>
  );
}
