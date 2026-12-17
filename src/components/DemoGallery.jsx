import { useRef } from "react";
import { Link } from "react-router-dom";
import { SHOWCASE_DEMOS } from "../data/showcase.mjs";

export function DemoGallery({ lang }) {
  const track = useRef(null);
  const isZh = lang === "zh";

  function move(direction) {
    const list = track.current;
    const [first, second] = list.children;
    const step = second.offsetLeft - first.offsetLeft;
    const last = list.children.length - 1;
    const index = Math.round(list.scrollLeft / step);
    const next = (index + direction + last + 1) % (last + 1);
    list.scrollTo({ left: next * step });
  }

  return (
    <section className="demo-gallery" aria-labelledby="demo-heading">
      <h2 id="demo-heading">
        {isZh ? <>让光穿过薄雾，让方块挣脱重力。<br />在 Minecraft 里构建动态场景。</> :
          <>Let light cut through fog and blocks defy gravity.<br />Build dynamic scenes in Minecraft.</>}
      </h2>
      <div className="demo-track" ref={track} id="demo-track">
        {SHOWCASE_DEMOS.map((demo) => (
          <Link className="demo-slide" key={demo.id} to={`${isZh ? "" : "/en"}/docs/${demo.guide}`}>
            <img src={`/media/${demo.id}.jpg`} width={demo.width} height={demo.height} alt="" loading="lazy" />
            <h3>{demo[lang].title}</h3>
            <p>{demo[lang].description}</p>
            <span>{demo[lang].link} <span aria-hidden="true">↗</span></span>
          </Link>
        ))}
      </div>
      <div className="demo-navigation">
        <button type="button" aria-controls="demo-track" aria-label={isZh ? "上一个演示" : "Previous demo"} onClick={() => move(-1)}>←</button>
        <button type="button" aria-controls="demo-track" aria-label={isZh ? "下一个演示" : "Next demo"} onClick={() => move(1)}>→</button>
      </div>
    </section>
  );
}
