import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SHOWCASE_DEMOS } from "../data/showcase.mjs";

const motionQuery = "(prefers-reduced-motion: reduce)";
const mediaBase = import.meta.env.BASE_URL + "media/";

export function ShowcaseBackground({ lang, children }) {
  const videoRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionQuery).matches);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [failed, setFailed] = useState(false);
  const isZh = lang === "zh";
  const showVideo = !failed;
  const poster = mediaBase + "showcase-reel.jpg";

  useEffect(() => {
    const query = window.matchMedia(motionQuery);
    const onChange = (event) => {
      if (event.matches) {
        videoRef.current?.pause();
        setPlaying(false);
      }
      setReducedMotion(event.matches);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function selectChapter(index) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = SHOWCASE_DEMOS[index].reelStart;
    setChapter(index);
    video.play().catch(() => setPlaying(false));
  }

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    if (video.ended) video.currentTime = 0;
    video.play().catch(() => setPlaying(false));
  }

  return (
    <div className="showcase-feature">
      <div className="showcase-backdrop" aria-hidden="true">
        {showVideo ? (
          <video
            ref={videoRef}
            src={mediaBase + "showcase-reel.mp4"}
            poster={poster}
            width="960"
            height="540"
            autoPlay={!reducedMotion}
            preload={reducedMotion ? "none" : "metadata"}
            muted
            playsInline
            disablePictureInPicture
            onTimeUpdate={(event) => {
              const time = event.currentTarget.currentTime;
              setChapter(SHOWCASE_DEMOS.findLastIndex((demo) => demo.reelStart <= time));
            }}
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
        ) : <img src={poster} alt="" width="960" height="540" />}
      </div>
      {children}
      <div className="container showcase-caption">
        {showVideo && (
          <div className="reel-controls" role="group" aria-label={isZh ? "演示片段" : "Demo chapters"}>
            <button
              type="button"
              className="reel-toggle"
              aria-label={playing ? (isZh ? "暂停背景" : "Pause background") : (isZh ? "播放背景" : "Play background")}
              onClick={togglePlayback}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M3 1l11 7-11 7z"} />
              </svg>
            </button>
            {SHOWCASE_DEMOS.map((demo, index) => (
              <button
                key={demo.id}
                className="reel-chapter"
                type="button"
                aria-current={index === chapter ? "true" : undefined}
                onClick={() => selectChapter(index)}
              >
                <span className="reel-number">{String(index + 1).padStart(2, "0")}</span>
                {" "}<span className="reel-title">{demo[lang].title}</span>
              </button>
            ))}
          </div>
        )}
        <Link className="reel-link" to={isZh ? "/showcase" : "/en/showcase"}>
          {isZh ? "全部演示" : "All demos"}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>
        </Link>
      </div>
    </div>
  );
}
