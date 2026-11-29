import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const motionQuery = "(prefers-reduced-motion: reduce)";
const mediaBase = import.meta.env.BASE_URL + "media/";

export function ShowcaseBackground({ lang, children }) {
  const videoRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionQuery).matches);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const isZh = lang === "zh";
  const showVideo = !reducedMotion && !failed;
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
            autoPlay
            muted
            playsInline
            disablePictureInPicture
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
        ) : <img src={poster} alt="" width="960" height="540" />}
      </div>
      {children}
      <div className="container showcase-caption">
        <Link className="btn" to={isZh ? "/showcase" : "/en/showcase"}>
          {isZh ? "观看能力演示" : "Watch the demos"}
        </Link>
        {showVideo && (
          <button className="btn" type="button" onClick={togglePlayback}>
            {playing ? (isZh ? "暂停背景" : "Pause background") : (isZh ? "播放背景" : "Play background")}
          </button>
        )}
      </div>
    </div>
  );
}
