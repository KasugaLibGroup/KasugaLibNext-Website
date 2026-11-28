import { useEffect, useRef, useState } from "react";

const motionQuery = "(prefers-reduced-motion: reduce)";
const mediaBase = import.meta.env.BASE_URL + "media/";

export function NebulaBackground({ isZh, guideHref, onNavigate, children }) {
  const videoRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionQuery).matches);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(motionQuery);
    const onChange = (event) => {
      if (event.matches && videoRef.current) {
        videoRef.current.pause();
        setFinished(true);
      }
      setReducedMotion(event.matches);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const showVideo = !reducedMotion && !finished;
  const poster = mediaBase + "nebula.jpg";
  const controlLabel = playing
    ? (isZh ? "暂停演示" : "Pause demo")
    : (isZh ? "播放演示" : "Play demo");

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    video.play().catch(() => setPlaying(false));
  }

  return (
    <div className="nebula-feature">
      <div className="nebula-backdrop" aria-hidden="true">
        <img src={poster} alt="" width="960" height="540" />
        {showVideo && (
          <video
            ref={videoRef}
            src={mediaBase + "nebula.mp4"}
            poster={poster}
            width="960"
            height="540"
            autoPlay
            muted
            playsInline
            disablePictureInPicture
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setFinished(true)}
            onError={() => setFinished(true)}
          />
        )}
      </div>
      {children}
      <div className="container nebula-caption">
        <a className="btn" href={guideHref} onClick={(event) => onNavigate(event, guideHref)}>
          {isZh ? "Nebula 曲速飞行演示 ↗" : "Nebula warp flight demo ↗"}
        </a>
        {showVideo && (
          <button className="btn" type="button" onClick={togglePlayback}>
            {controlLabel}
          </button>
        )}
      </div>
    </div>
  );
}
